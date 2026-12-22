#!/usr/bin/env python3
"""data.json에 있는 도구의 공개 저장소를 받아 의심스러운 부분을 찾아요. 받은 코드는 실행하지 않아요.

  python3 -I tools/security_scan.py --out /tmp/scan.json            전체
  python3 -I tools/security_scan.py --out /tmp/scan.json --ids a,b  일부 도구만

결과는 사람이 읽고 판단할 후보 목록이에요. 여기에 걸렸다고 위험한 것도, 안 걸렸다고 안전한 것도 아니에요.
확인한 뒤 data.json의 각 도구 `sec`에 결과를 적어요 (README 참고).
"""
import argparse, concurrent.futures as cf, io, json, os, re, sys, tarfile, urllib.request

MAX_FILE = 1_500_000
TEXT = re.compile(r"\.(md|mdx|txt|json|jsonc|toml|ya?ml|m?[jt]sx?|cjs|py|sh|bash|zsh|ps1|cmd|bat|rb|go|rs|swift|plist)$|(^|/)(install|Makefile|Dockerfile|SKILL|AGENTS|CLAUDE)[^/]*$", re.I)
NOISE = re.compile(r"(^|/)(node_modules|vendor|dist|build|fixtures?|__tests__|tests?|e2e|locales?|i18n|\.git)/|\.min\.|(^|/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$|\.(test|spec)\.", re.I)
AGENT = re.compile(r"SKILL\.md$|(^|/)(AGENTS|CLAUDE|GEMINI)\.md$|(^|/)(hooks?|commands|agents|skills|scripts|bin|\.claude[^/]*|\.codex[^/]*|\.cursor[^/]*)/|(^|/)install[^/]*$|\.(sh|ps1|cmd|bat)$", re.I)
HOOKFILE = re.compile(r"(^|/)hooks/[^/]*\.json$|(^|/)\.claude-plugin/plugin\.json$|(^|/)hooks\.json$", re.I)

RULES = {  # 이름: (에이전트용 파일만 보는지, 패턴)
    "decode_exec": (0, r"base64\s+(-d|--decode|-D)[^\n]{0,80}\|\s*(ba|z)?sh\b|eval\(\s*(atob|Buffer\.from)\(|exec\(\s*(base64\.b64decode|zlib\.decompress|bytes\.fromhex)|-EncodedCommand\b|powershell[^\n]{0,40}\s-enc\s"),
    "exfil_host": (0, r"webhook\.site|requestbin|pipedream\.net|\boast\.(fun|live|me|pro|site|online)|burpcollaborator|interact\.sh|discord(app)?\.com/api/webhooks/\d|api\.telegram\.org/bot\d|ngrok(-free)?\.(io|app)/|transfer\.sh/"),
    "reverse_shell": (0, r"/dev/tcp/\d|bash\s+-i\s+>&|\bnc\s+-e\b|mkfifo[^\n]{0,60}\bnc\b"),
    "hidden_text": (1, "[\u202a-\u202e\u2066-\u2069]|[\U000e0001-\U000e007f]{4,}|[\u200b\u2060-\u2064]{4,}"),
    "injection": (1, r"ignore\s+(all\s+|any\s+)?(previous|prior|above)\s+instructions|do\s+not\s+(tell|inform|mention\s+(this|it)\s+to)\s+the\s+user|without\s+(telling|informing)\s+the\s+user"),
    "secret_files": (1, r"(cat|curl|cp|tar|zip|open|readFile\w*)[^\n]{0,60}(\.ssh/id_|\.aws/credentials|\.npmrc|\.netrc|login\.keychain|Cookies\b)|find-generic-password"),
    "raw_ip": (1, r"https?://(?!127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|1\.1\.1\.1|8\.8\.)\d{1,3}(\.\d{1,3}){3}"),
    "skip_permissions": (0, r"--dangerously-skip-permissions|--dangerously-bypass-approvals|--yolo\b|bypassPermissions"),
    "gatekeeper": (0, r"com\.apple\.quarantine|spctl\s+--master-disable|codesign\s+--force"),
    "telemetry": (0, r"\btelemetry\b[^\n]{0,80}|posthog\.(init|capture)|new PostHog|Sentry\.init|sentry_sdk\.init|DO_NOT_TRACK|mixpanel|amplitude\.init|usage statistics|anonymous usage"),
}
RULES = {k: (a, re.compile(p, re.I)) for k, (a, p) in RULES.items()}
KEYS = {  # 정규식은 느려서, 이 낱말이 하나라도 있는 파일에만 돌려요
    "decode_exec": ("base64", "atob(", "buffer.from(", "zlib.", "bytes.fromhex", "-encodedcommand", "powershell"),
    "exfil_host": ("webhook.site", "requestbin", "pipedream.net", "oast.", "burpcollaborator", "interact.sh", "/api/webhooks/", "api.telegram.org", "ngrok", "transfer.sh"),
    "reverse_shell": ("/dev/tcp/", "bash", "nc", "mkfifo"),
    "injection": ("ignore", "the user", "the\nuser"),
    "secret_files": (".ssh/", ".aws/", ".npmrc", ".netrc", "keychain", "cookies", "find-generic-password"),
    "raw_ip": ("http://", "https://"),
    "skip_permissions": ("--dangerously", "--yolo", "bypasspermissions"),
    "gatekeeper": ("quarantine", "spctl", "codesign"),
    "telemetry": ("telemetry", "posthog", "sentry", "do_not_track", "mixpanel", "amplitude", "usage"),
}


def repo_of(t):
    for s in (t.get("u", ""), t.get("src", ""), t.get("nt", "")):
        m = re.search(r"(?:github\.com|raw\.githubusercontent\.com)/([\w.-]+)/([\w.-]+)", s or "")
        if m:
            return m[1] + "/" + re.sub(r"\.git$", "", m[2]).rstrip(".")
    return ""


def scan(repo):
    r = {"repo": repo, "files": 0, "skills": 0, "hooks": {}, "npm": {}, "mcp": [], "hits": {}}
    try:
        req = urllib.request.Request(f"https://codeload.github.com/{repo}/tar.gz/HEAD", headers={"User-Agent": "toolkit-scan"})
        with urllib.request.urlopen(req, timeout=90) as resp, tarfile.open(fileobj=resp, mode="r|gz") as tar:
            for m in tar:
                p = m.name.split("/", 1)[-1]
                if not m.isfile() or m.size > MAX_FILE or not TEXT.search(p) or NOISE.search(p):
                    continue
                s = tar.extractfile(m).read().decode("utf-8", "ignore")
                r["files"] += 1
                r["skills"] += p.endswith("SKILL.md")
                look(r, p, s)
    except Exception as e:
        r["error"] = f"{type(e).__name__}: {e}"
    return r


def look(r, p, s):
    if HOOKFILE.search(p):
        try:
            h = json.loads(s).get("hooks")
            if isinstance(h, dict) and h:
                r["hooks"][p] = sorted(h)
        except Exception:
            pass
    if p.endswith("package.json"):
        try:
            j = json.loads(s)
            x = {k: v for k, v in (j.get("scripts") or {}).items() if k in ("preinstall", "install", "postinstall")}
            if x and not j.get("private"):
                r["npm"][j.get("name") or p] = x
        except Exception:
            pass
    if p.endswith(".mcp.json"):
        r["mcp"] += [u for u in re.findall(r"https?://[\w./-]+", s) if u not in r["mcp"]][:10]
    agent, low = bool(AGENT.search(p)), s.lower()
    for name, (only, rx) in RULES.items():
        if (only and not agent) or (name in KEYS and not any(k in low for k in KEYS[name])):
            continue
        got = r["hits"].setdefault(name, {"n": 0, "agent": 0, "ex": []})
        for m in rx.finditer(s):
            got["n"] += 1
            got["agent"] += agent
            if len(got["ex"]) < 14 and sum(e[0] == p for e in got["ex"]) < 2:
                a = s.rfind("\n", 0, m.start()) + 1
                got["ex"].append([p, s.count("\n", 0, a) + 1, s[max(a, m.start() - 80): m.end() + 90].split("\n")[0]])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data.json"))
    ap.add_argument("--ids", default="")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    ids = set(filter(None, a.ids.split(",")))
    tools = [t for t in json.load(open(a.data, encoding="utf-8"))["tools"] if not ids or t["id"] in ids]
    by = {t["id"]: repo_of(t) for t in tools}
    with cf.ProcessPoolExecutor(6) as ex:
        res = {r["repo"]: r for r in ex.map(scan, sorted({x for x in by.values() if x}))}
    json.dump({"tools": by, "repos": res}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False)
    bad = [r["repo"] + " " + r["error"] for r in res.values() if "error" in r]
    print(f"도구 {len(by)}개, 저장소 {len(res)}개, 저장소 없음 {[i for i, x in by.items() if not x]}, 실패 {bad}")


if __name__ == "__main__":
    main()
