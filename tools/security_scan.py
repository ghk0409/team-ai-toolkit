#!/usr/bin/env python3
"""data.json에 있는 도구의 공개 저장소와, 설치 명령이 받아 오는 저장소·npm·PyPI 패키지에서 의심스러운 부분을 찾아요.
받은 코드는 실행하지 않아요. Homebrew·Docker·앱 설치 파일과 curl로 받는 설치 스크립트는 따로 확인해야 해요.

  python3 -I tools/security_scan.py --out /tmp/scan.json            전체
  python3 -I tools/security_scan.py --out /tmp/scan.json --ids a,b  일부 도구만

읽지 못한 실행 파일과 큰 파일은 `skipped`에 남아요. 결과는 사람이 읽고 판단할 후보 목록이에요. 여기에 걸렸다고 위험한 것도, 안 걸렸다고 안전한 것도 아니에요.
확인한 뒤 data.json의 각 도구 `sec`에 결과를 적어요 (README 참고).
"""
import argparse, concurrent.futures as cf, io, json, os, re, shlex, tarfile, time, urllib.error, urllib.parse, urllib.request, zipfile

MAX_FILE = 1_500_000
MAX_ZIP = 300_000_000
TEXT = re.compile(r"\.(md|mdx|txt|json|jsonc|toml|mdc|ya?ml|m?[jt]sx?|cjs|py|sh|bash|zsh|ps1|cmd|bat|rb|go|rs|swift|plist)$|(^|/)(install|Makefile|Dockerfile|SKILL|AGENTS|CLAUDE)[^/]*$", re.I)
NOISE = re.compile(r"(^|/)(node_modules|vendor|dist|build|fixtures?|__tests__|tests?|e2e|locales?|i18n|\.git)/|\.min\.|(^|/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$|\.(test|spec)\.", re.I)
AGENT = re.compile(r"SKILL\.md$|\.mdc$|(^|/)(AGENTS|CLAUDE|GEMINI|README)[^/]*\.md$|(^|/)(llms[^/]*\.txt|\.cursorrules|\.mcp\.json|package\.json)$|(^|/)(hooks?|commands|agents|skills|scripts|bin|\.claude[^/]*|\.codex[^/]*|\.cursor[^/]*)/|(^|/)install[^/]*$|\.(sh|ps1|cmd|bat)$", re.I)
MEDIA = re.compile(r"\.(png|jpe?g|gif|webp|ico|icns|avif|mp[34]|m4a|wav|ogg|webm|mov|woff2?|ttf|otf|pdf)$", re.I)
ARCHIVE = re.compile(r"\.(zip|t?gz|bz2|xz|7z|rar|jar|whl|dmg|pkg|msi)$", re.I)
MAGIC = re.compile(rb"\x89PNG|\xff\xd8\xff|GIF8|RIFF....(WEBP|WAVE)|\0\0[\1\2]\0|icns|....ftyp|ID3|\xff[\xe0-\xff]|OggS|\x1a\x45\xdf\xa3|....(moov|mdat|wide|free)|wOF[F2]|\x00\x01\x00\x00|OTTO|true\x00|ttcf|%PDF", re.S)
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
RUN = {"npx": "npm", "bunx": "npm", "pnpx": "npm", "uvx": "pypi"}  # 바로 실행: 첫 패키지 하나
ADD = {("npm", "i"): "npm", ("npm", "install"): "npm", ("npm", "exec"): "npm", ("npm", "add"): "npm", ("pnpm", "add"): "npm", ("pnpm", "dlx"): "npm",
       ("yarn", "add"): "npm", ("yarn", "dlx"): "npm", ("bun", "add"): "npm", ("bun", "x"): "npm", ("pip", "install"): "pypi", ("pip3", "install"): "pypi",
       ("pipx", "install"): "pypi", ("pipx", "run"): "pypi", ("tool", "install"): "pypi", ("uv", "add"): "pypi"}
VALUE = {"-p", "--python", "-r", "--requirement", "-e", "--editable", "--registry", "--index-url", "-i", "--prefix", "-c", "--call"}  # 뒤에 값이 오는 옵션
SPEC = {"npm": re.compile(r"(@[\w.-]+/[\w.-]+|[a-z0-9][\w.-]*)(?:@([\w.^~*-]+))?$", re.I), "pypi": re.compile(r"([a-z0-9][\w.-]*)(?:\[[\w,.-]*\])?(?:(?:==|@)([\w.]+)|[<>=~!].*)?$", re.I)}


INSTALLER = re.compile(r"(?<![\w./@-])(?:[\w./~-]*/)?(npx|bunx|pnpx|uvx|npm|pnpm|yarn|bun|pipx?|pip3|uv)(?![\w-])")


def packages(cmd):
    """설치 명령에 적힌 npm·PyPI 패키지를 모두 찾아요. (패키지 목록, 해석하지 못한 부분)을 돌려줘요."""
    out, odd, lines = [], [], []

    def conf(x):  # 어디에 있든 command와 args가 있는 설정을 찾아요
        if isinstance(x, dict):
            c, a = x.get("command"), x.get("args") or []
            if c:
                c = c if isinstance(c, list) else [c]
                lines.append([*map(str, c), *map(str, a)])
            for v in x.values():
                conf(v)
        elif isinstance(x, list):
            for v in x:
                conf(v)

    try:
        conf(json.loads(cmd))
    except ValueError:
        for line in re.sub(r"`|\$\(", " ; ", cmd.replace("\\\n", " ")).split("\n"):
            try:
                lex = shlex.shlex(line, posix=True, punctuation_chars=";&|()")
                lex.whitespace_split = True
                lines.append(list(lex))
            except ValueError:
                lines.append(line.split())
    for tok in list(lines):
        for a in tok:
            if re.search(r"\s", a) and INSTALLER.search(a) and a != cmd:  # sh -c "npx ..." 처럼 안에 든 명령
                x, y = packages(a)
                out += x
                odd += y
    lines = [[re.sub(r"\.(cmd|exe)$", "", t.rsplit("/", 1)[-1]) if INSTALLER.fullmatch(re.sub(r"\.(cmd|exe)$", "", t.rsplit("/", 1)[-1])) else t for t in tok] for tok in lines]
    seen = len(out) + len(odd)
    hits = 0
    for tok in lines:
        n = 0
        while n < len(tok):
            one, kind = tok[n] in RUN, RUN.get(tok[n]) or ADD.get(tuple(tok[n:n + 2]))
            if not kind:
                n += 1
                continue
            start, found = n, 0
            n += 1 if one else 2
            one = one or tok[n - 1] in ("exec", "dlx", "x", "run")
            while n < len(tok) and not re.fullmatch(r"[;&|()]+", tok[n]):
                a = tok[n]
                n += 1
                named = re.match(r"(?:--package|--from|--with)(?:=(.+))?$", a) or (kind == "npm" and one and a == "-p")
                if named:
                    a = (named[1] if named is not True and named.lastindex else None) or (tok[n] if n < len(tok) else "")
                    n += a == (tok[n] if n < len(tok) else None)
                elif a in VALUE:
                    n += 1
                    continue
                elif a.startswith("-"):
                    continue
                if one and found and not named:
                    break
                m = SPEC[kind].match(a)
                if m:
                    found += 1
                    if m[1] not in ("skills", "plugins"):  # 설치 도구 자체는 따로 등록돼 있어요
                        out.append(f"{kind}:{m[1]}" + (f"@{m[2]}" if m[2] and m[2] != "latest" else ""))
                elif not GH.search(a) and a not in (".", "./"):
                    odd.append(a)
                if one:
                    break
            hits += 1
            if not found and one:
                odd.append(" ".join(tok[start:n]))
    if not hits and len(out) + len(odd) == seen == 0 and INSTALLER.search(cmd):
        odd.append(cmd[:120])  # 설치 도구 이름은 있는데 해석하지 못했어요
    return out, odd


def sources(t):
    """점검할 곳: 공식 저장소, 그리고 설치 명령이 실제로 받아 오는 저장소와 npm 패키지."""
    cmds = "\n".join(x["c"] for x in t.get("i", []))
    clean = lambda m: "gh:" + m[1] + "/" + re.sub(r"\.git$", "", m[2]).rstrip(".")
    main = next((clean(m) for m in (GH.search(t.get(k) or "") for k in ("u", "src")) if m), "")
    out = [main] if main else []
    out += [clean(m) for rx in (GH, SHORT) for m in rx.finditer(cmds)]
    out += [x for i in t.get("i", []) for x in packages(i["c"])[0]]
    seen = {}
    for x in out:
        seen.setdefault(x.lower(), x)
    return list(seen.values())


def fetch(url):
    for wait in (5, 15, 30, 0):  # 요청이 몰려 거절되면(429) 잠시 뒤 다시 받아요
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "toolkit-scan"}), timeout=90)
        except urllib.error.HTTPError as e:
            if e.code != 429 or not wait:
                raise
            time.sleep(wait)


READS = re.compile(r"\b(cat|curl|cp|tar|zip|open|readFile\w*)\b", re.I)


def entries(url):
    with fetch(url) as resp:
        if url.endswith((".whl", ".zip")):
            raw = resp.read(MAX_ZIP + 1)
            if len(raw) > MAX_ZIP:
                raise ValueError("압축 파일이 너무 커요")
            z = zipfile.ZipFile(io.BytesIO(raw))
            for i in z.infolist():
                if not i.is_dir():
                    yield i.filename, i.file_size, (i.external_attr >> 16) & 0o777, lambda: z.open(i).read(MAX_FILE + 1)
            return
        with tarfile.open(fileobj=resp, mode="r|gz") as tar:
            for m in tar:
                if m.isfile():
                    yield m.name.split("/", 1)[-1], m.size, m.mode, lambda: tar.extractfile(m).read()


def scan(src):
    began = time.time()
    r = {"src": src, "files": 0, "skills": 0, "hooks": {}, "npm": {}, "mcp": [], "skipped": [], "nul": [], "odd_media": [], "hits": {}}
    try:
        kind, name = src.split(":", 1)
        m = re.match(r"(.+?)@([^@/]+)$", name) if kind != "gh" else None
        name, ver = (m[1], m[2]) if m else (name, "")
        if kind == "npm":
            v = json.load(fetch("https://registry.npmjs.org/" + urllib.parse.quote(name, safe="@") + "/" + (ver if re.match(r"[\w.-]+$", ver) else "latest")))
            r["version"], urls = v["version"], [v["dist"]["tarball"]]
            rp = v.get("repository")
            r["repository"] = rp.get("url", "") if isinstance(rp, dict) else str(rp or "")
        elif kind == "pypi":
            v = json.load(fetch(f"https://pypi.org/pypi/{name}/{ver + '/' if ver else ''}json"))
            r["version"], r["repository"] = v["info"]["version"], " ".join((v["info"]["project_urls"] or {}).values())
            # 실제로 설치되는 것은 wheel이라, 소스와 wheel을 모두 봐요
            urls = [u["url"] for u in v["urls"] if u["size"] <= MAX_ZIP]
            r["skipped"] += [[u["filename"], u["size"]] for u in v["urls"] if u["size"] > MAX_ZIP]
        else:
            urls = [f"https://codeload.github.com/{name}/tar.gz/HEAD"]
        for p, size, mode, read in (e for u in urls for e in entries(u)):
            agent = bool(AGENT.search(p) or HOOKFILE.search(p) or mode & 0o111)
            if not agent and (kind == "gh" and NOISE.search(p) or not (TEXT.search(p) or MEDIA.search(p) or ARCHIVE.search(p))):
                continue
            media = MEDIA.search(p) and not mode & 0o111
            if size > MAX_FILE and not media:
                r["skipped"].append([p, size])
                continue
            b = read()
            if media:
                head = b[:1024]
                binary = b"\0" in head or sum(c > 127 for c in head) > len(head) // 10
                if not (MAGIC.match(b) and binary):  # 이름이나 첫 글자만 그림·소리인 파일. Git LFS 안내 글은 괜찮아요
                    if not b.startswith(b"version https://git-lfs"):
                        r["odd_media"].append(p)
                else:
                    continue
            if len(b) > MAX_FILE:  # 적힌 크기와 실제 크기가 다르거나, 이름만 그림인 큰 파일
                r["skipped"].append([p, len(b)])
                continue
            text = b.decode("utf-8", "ignore")
            if b"\0" in b:
                bom = b[:2] in (b"\xff\xfe", b"\xfe\xff")
                known = TEXT.search(p) or HOOKFILE.search(p)
                if not known or (b.count(b"\0") > len(b) // 4 and not bom):
                    r["skipped"].append([p, size])
                    continue
                r["nul"].append(p)  # 글 파일의 NUL은 검사를 피하려는 것일 수 있어, 지우고도 읽어 봐요
                text = b.replace(b"\0", b"").decode("utf-8", "ignore")
                if bom:
                    text += "\n" + b.decode("utf-16", "ignore")
            r["files"] += 1
            r["skills"] += p.endswith("SKILL.md")
            look(r, p, text)
    except Exception as e:
        r["error"] = f"{type(e).__name__}: {e}"
    r["sec"] = round(time.time() - began, 1)
    return r


def commands(x):
    if isinstance(x, dict):
        for k, v in x.items():
            if isinstance(v, str) and re.match(r"command|bash$|powershell$|url$", k):
                yield v
            else:
                yield from commands(v)
    elif isinstance(x, list):
        for v in x:
            yield from commands(v)


def look(r, p, s):
    if HOOKFILE.search(p):
        try:
            h = json.loads(s)
            h = h.get("hooks") if isinstance(h, dict) else h
            if h:  # 객체, 경로, 목록 모두 남겨요
                r["hooks"][p] = {"events": sorted(h) if isinstance(h, dict) else h, "commands": sorted(set(commands(h)))}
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
        jobs = {ex.submit(scan, x): x for x in {x for v in by.values() for x in v}}
        for f in cf.as_completed(jobs):
            try:
                res[jobs[f]] = f.result()
            except Exception as e:  # 한 곳이 실패해도 나머지 결과는 남겨요
                res[jobs[f]] = {"src": jobs[f], "error": f"{type(e).__name__}: {e}", "sec": 0, "skipped": [], "nul": [], "odd_media": []}
    json.dump({"tools": by, "sources": res}, open(a.out, "w", encoding="utf-8"), ensure_ascii=False)
    print(f"도구 {len(by)}개, 점검한 곳 {len(res)}개 (저장소·npm·PyPI)")
    print("오래 걸린 곳:", sorted(((r["sec"], r["src"]) for r in res.values()), reverse=True)[:5])
    print("해석하지 못한 설치 명령:", {t["id"]: o for t in tools if (o := [y for i in t.get("i", []) for y in packages(i["c"])[1]])})
    print("글 파일에 NUL이 섞인 곳:", {r["src"]: r["nul"][:3] for r in res.values() if r["nul"]})
    print("이름만 그림·소리인 파일:", {r["src"]: r["odd_media"][:3] for r in res.values() if r["odd_media"]})
    print("점검할 곳을 못 찾은 도구:", [i for i, x in by.items() if not x])
    print("받지 못한 곳:", [r["src"] + " " + r["error"] for r in res.values() if "error" in r])
    print("읽지 못한 실행 파일·큰 파일이 있는 곳:", {r["src"]: len(r["skipped"]) for r in res.values() if r["skipped"]})


if __name__ == "__main__":
    main()
