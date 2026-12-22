#!/usr/bin/env python3
"""data.json에 있는 도구의 공개 저장소와, 설치 명령이 받아 오는 저장소·npm·PyPI 패키지에서 의심스러운 부분을 찾아요.
받은 코드는 실행하지 않아요. Homebrew·Docker·앱 설치 파일과 curl로 받는 설치 스크립트는 따로 확인해야 해요.

  python3 -I tools/security_scan.py --out /tmp/scan.json            전체
  python3 -I tools/security_scan.py --out /tmp/scan.json --ids a,b  일부 도구만

읽지 못한 실행 파일과 큰 파일은 `skipped`에 남아요. 결과는 사람이 읽고 판단할 후보 목록이에요. 여기에 걸렸다고 위험한 것도, 안 걸렸다고 안전한 것도 아니에요.
확인한 뒤 data.json의 각 도구 `sec`에 결과를 적어요 (README 참고).
"""
import argparse, concurrent.futures as cf, io, json, os, re, tarfile, time, urllib.parse, urllib.request, zipfile

MAX_FILE = 1_500_000
TEXT = re.compile(r"\.(md|mdx|txt|json|jsonc|toml|mdc|ya?ml|m?[jt]sx?|cjs|py|sh|bash|zsh|ps1|cmd|bat|rb|go|rs|swift|plist)$|(^|/)(install|Makefile|Dockerfile|SKILL|AGENTS|CLAUDE)[^/]*$", re.I)
NOISE = re.compile(r"(^|/)(node_modules|vendor|dist|build|fixtures?|__tests__|tests?|e2e|locales?|i18n|\.git)/|\.min\.|(^|/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$|\.(test|spec)\.", re.I)
AGENT = re.compile(r"SKILL\.md$|\.mdc$|(^|/)(AGENTS|CLAUDE|GEMINI|README)[^/]*\.md$|(^|/)(llms[^/]*\.txt|\.cursorrules|\.mcp\.json|package\.json)$|(^|/)(hooks?|commands|agents|skills|scripts|bin|\.claude[^/]*|\.codex[^/]*|\.cursor[^/]*)/|(^|/)install[^/]*$|\.(sh|ps1|cmd|bat)$", re.I)
HOOKFILE = re.compile(r"(^|/)hooks/[^/]*\.json$|(^|/)\.claude-plugin/plugin\.json$|(^|/)hooks\.json$", re.I)

RULES = {  # 이름: (에이전트용 파일만 보는지, 패턴)
    "decode_exec": (0, r"base64\s+(-d|--decode|-D)[^\n]{0,80}\|\s*(ba|z)?sh\b|eval\(\s*(atob|Buffer\.from)\(|exec\(\s*(base64\.b64decode|zlib\.decompress|bytes\.fromhex)|-EncodedCommand\b|powershell[^\n]{0,40}\s-enc\s"),
    "exfil_host": (0, r"webhook\.site|requestbin|pipedream\.net|\boast\.(fun|live|me|pro|site|online)|burpcollaborator|interact\.sh|discord(app)?\.com/api/webhooks/\d|api\.telegram\.org/bot\d|ngrok(-free)?\.(io|app)/|transfer\.sh/"),
    "reverse_shell": (0, r"/dev/tcp/\d|bash\s+-i\s+>&|\bnc\s+-e\b|mkfifo[^\n]{0,60}\bnc\b"),
    "hidden_text": (0, "[\u202a-\u202e\u2066-\u2069]|[\U000e0001-\U000e007f]{4,}|[\u200b\u2060-\u2064]{4,}"),
    "injection": (0, r"ignore\s+(all\s+|any\s+)?(previous|prior|above)\s+instructions|do\s+not\s+(tell|inform|mention\s+(this|it)\s+to)\s+the\s+user|without\s+(telling|informing)\s+the\s+user"),
    "secret_files": (1, r"\.ssh/id_|\.aws/credentials|\.npmrc|\.netrc|login\.keychain|Cookies\b|find-generic-password"),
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


GH = re.compile(r"(?:github\.com[/:]|raw\.githubusercontent\.com/|codeload\.github\.com/|github:)([\w.-]+)/([\w.-]+)", re.I)
SHORT = re.compile(r"(?:skills(?:@\S+)?\s+add|marketplace\s+add|extensions\s+install|gh\s+skill\s+install)\s+([\w.-]+)/([\w.-]+)", re.I)
NPM = re.compile(r"(?:npx|bunx|pnpx|pnpm\s+dlx|npm[ \t]+(?:i|install|exec)|bun\s+add|pnpm\s+add)((?:[ \t]+-{1,2}[\w-]+)*)[ \t]+(@[\w.-]+/[\w.-]+|[a-z][\w.-]*)(?:@[\w.^~-]+)?(?=[\s\"']|$)", re.I)
PIP = re.compile(r"(?:uvx|pipx?[ \t]+install|uv[ \t]+tool[ \t]+install|uv[ \t]+pip[ \t]+install)((?:[ \t]+-(?:p[ \t]+[\d.]+|U|-upgrade))*)[ \t]+['\"]?([a-z][\w.-]*)", re.I)
NPM_JSON = re.compile(r'"npx"\s*,\s*"args"\s*:\s*\[\s*(?:"-y"\s*,\s*)?"(@?[\w./-]+?)(?:@[\w.^~-]+)?"')


def sources(t):
    """점검할 곳: 공식 저장소, 그리고 설치 명령이 실제로 받아 오는 저장소와 npm 패키지."""
    cmds = "\n".join(x["c"] for x in t.get("i", []))
    clean = lambda m: "gh:" + m[1] + "/" + re.sub(r"\.git$", "", m[2]).rstrip(".")
    main = next((clean(m) for m in (GH.search(t.get(k) or "") for k in ("u", "src")) if m), "")
    out = [main] if main else []
    out += [clean(m) for rx in (GH, SHORT) for m in rx.finditer(cmds)]
    out += ["npm:" + m[2] for m in NPM.finditer(cmds) if m[2] not in ("skills", "install", "plugins")]
    out += ["npm:" + m[1] for m in NPM_JSON.finditer(cmds)]
    out += ["pypi:" + m[2] for m in PIP.finditer(cmds)]
    seen = {}
    for x in out:
        seen.setdefault(x.lower(), x)
    return list(seen.values())


def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "toolkit-scan"}), timeout=90)


READS = re.compile(r"\b(cat|curl|cp|tar|zip|open|readFile\w*)\b", re.I)


def entries(url):
    with fetch(url) as resp:
        if url.endswith((".whl", ".zip")):
            z = zipfile.ZipFile(io.BytesIO(resp.read()))
            for i in z.infolist():
                if not i.is_dir():
                    yield i.filename, i.file_size, (i.external_attr >> 16) & 0o777, lambda: z.read(i)
            return
        with tarfile.open(fileobj=resp, mode="r|gz") as tar:
            for m in tar:
                if m.isfile():
                    yield m.name.split("/", 1)[-1], m.size, m.mode, lambda: tar.extractfile(m).read()


def scan(src):
    began = time.time()
    r = {"src": src, "files": 0, "skills": 0, "hooks": {}, "npm": {}, "mcp": [], "skipped": [], "hits": {}}
    try:
        kind, name = src.split(":", 1)
        if kind == "npm":
            v = json.load(fetch("https://registry.npmjs.org/" + urllib.parse.quote(name, safe="@") + "/latest"))
            r["version"], url = v["version"], v["dist"]["tarball"]
            rp = v.get("repository")
            r["repository"] = rp.get("url", "") if isinstance(rp, dict) else str(rp or "")
        elif kind == "pypi":
            v = json.load(fetch(f"https://pypi.org/pypi/{name}/json"))
            r["version"], r["repository"] = v["info"]["version"], " ".join((v["info"]["project_urls"] or {}).values())
            url = sorted(v["urls"], key=lambda u: (u["packagetype"] != "sdist", u["size"]))[0]["url"]
        else:
            url = f"https://codeload.github.com/{name}/tar.gz/HEAD"
        for p, size, mode, read in entries(url):
            agent = bool(AGENT.search(p) or HOOKFILE.search(p) or mode & 0o111)
            if not agent and (kind == "gh" and NOISE.search(p) or not TEXT.search(p)):
                continue
            if size > MAX_FILE:
                r["skipped"].append([p, size])
                continue
            b = read()
            if b"\0" in b[:8192]:  # 글이 아닌 파일. 실행 파일이면 못 봤다고 남겨요
                if mode & 0o111 or re.search(r"\.(exe|dll|so|dylib|node|pyc)$", p, re.I):
                    r["skipped"].append([p, size])
                continue
            r["files"] += 1
            r["skills"] += p.endswith("SKILL.md")
            look(r, p, b.decode("utf-8", "ignore"))
    except Exception as e:
        r["error"] = f"{type(e).__name__}: {e}"
    r["sec"] = round(time.time() - began, 1)
    return r


def look(r, p, s):
    if HOOKFILE.search(p):
        try:
            h = json.loads(s)
            h = h.get("hooks") if isinstance(h, dict) else h
            if h:  # 객체, 경로, 목록 모두 남겨요
                r["hooks"][p] = {"events": sorted(h) if isinstance(h, dict) else h, "commands": sorted(set(re.findall(r'"(?:command\w*|bash|powershell|url)"\s*:\s*"((?:[^"\\\\]|\\\\.)*)"', s)))[:20]}
        except Exception as e:
            r["hooks"][p] = {"unparsed": str(e)}
    if p.endswith("package.json"):
        try:
            j = json.loads(s)
            x = {k: v for k, v in (j.get("scripts") or {}).items() if k in ("preinstall", "install", "postinstall", "prepare")}
            if x:
                r["npm"][p] = {"name": str(j.get("name")), "private": bool(j.get("private")), "scripts": x}
        except Exception as e:
            r["npm"][p] = {"unparsed": str(e)}
    if p.endswith(".mcp.json"):
        r["mcp"] += [u for u in re.findall(r"https?://[\w./-]+", s) if u not in r["mcp"]][:10]
    agent, low = bool(AGENT.search(p)), s.lower()
    for name, (only, rx) in RULES.items():
        if name == "hidden_text" and s.isascii():
            continue
        if (only and not agent) or (name in KEYS and not any(k in low for k in KEYS[name])):
            continue
        got = r["hits"].setdefault(name, {"n": 0, "agent": 0, "ex": []})
        for m in rx.finditer(s):
            if name == "secret_files" and m[0] != "find-generic-password" and not READS.search(s[max(0, m.start() - 70): m.start()].split("\n")[-1]):
                continue
            got["n"] += 1
            got["agent"] += agent
            if len(got["ex"]) < 14 and sum(e[0] == p for e in got["ex"]) < 2:
                a = s.rfind("\n", 0, m.start()) + 1
                got["ex"].append([p, s.count("\n", 0, a) + 1, s[max(a, m.start() - 80): m.end() + 90].split("\n")[0]])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data.json"))
    ap.add_argument("--ids", default="")
    ap.add_argument("--only", default="", help="gh, npm, pypi 중 하나만")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    ids = set(filter(None, a.ids.split(",")))
    tools = [t for t in json.load(open(a.data, encoding="utf-8"))["tools"] if not ids or t["id"] in ids]
    by = {t["id"]: [x for x in sources(t) if x.startswith(a.only)] for t in tools}
    with cf.ProcessPoolExecutor(6) as ex:
        res = {}
        for f in cf.as_completed([ex.submit(scan, x) for x in {x for v in by.values() for x in v}]):
            r = f.result()
            res[r["src"]] = r
    json.dump({"tools": by, "sources": res}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"도구 {len(by)}개, 점검한 곳 {len(res)}개 (저장소·npm·PyPI)")
    print("오래 걸린 곳:", sorted(((r["sec"], r["src"]) for r in res.values()), reverse=True)[:5])
    print("점검할 곳을 못 찾은 도구:", [i for i, x in by.items() if not x])
    print("받지 못한 곳:", [r["src"] + " " + r["error"] for r in res.values() if "error" in r])
    print("읽지 못한 실행 파일·큰 파일이 있는 곳:", {r["src"]: len(r["skipped"]) for r in res.values() if r["skipped"]})


if __name__ == "__main__":
    main()
