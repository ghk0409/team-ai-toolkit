// 도구별 설치 시험. 열쇠는 data.json의 도구 id, 배열 순서는 그 도구의 설치 명령(i[]) 순서와 같아요.
// run: 실제로 돌린 명령(대화형 `/plugin …`은 같은 일을 하는 터미널 명령 `claude plugin …`으로), check: 정말 들어갔는지 보는 확인.
import fs from "node:fs";
import path from "node:path";
import { checkPlugin, checkSkills, mcpStdio, mcpHttp, tail } from "./lib.mjs";

const plug = (id, src) => ({ run: [...(src ? [`claude plugin marketplace add ${src}`] : []), `claude plugin install ${id}`], check: (P) => checkPlugin(P, id) });
// 마켓플레이스 등록과 설치가 두 줄로 나뉘어 있으면 등록 줄은 다음 줄과 함께 시험해요
const next = { with: "next" };
const skills = (args, want, o) => ({ run: [`npx skills add ${args} -y`], check: (P) => checkSkills(P, want, o), note: "-y로 묻는 단계를 건너뜀" });
const cc = " -a claude-code";
const ver = (P, c) => { const r = P.sh(c, { t: 120 }); return { ok: r.rc === 0 && /\d+\.\d+/.test(r.out), version: tail(r.out.trim(), 200) }; };

export const CASES = {
  superpowers: [plug("superpowers@claude-plugins-official"), next, plug("superpowers@superpowers-marketplace", "obra/superpowers-marketplace")],
  mattpocock: [plug("mattpocock-skills@claude-plugins-official"), { run: ["npx skills@latest add mattpocock/skills -a cursor -y"], check: (P) => checkSkills(P, [], { claude: false }), note: "<agent> 자리에 cursor를 넣고 -y로 묻는 단계를 건너뜀" }],
  speckit: [
    { run: ["uv tool install specify-cli"], check: (P) => ({ ...ver(P, "specify --version || specify version"), from: tail(P.sh("uv tool list; ls ~/.local/share/uv/tools/specify-cli/lib/python*/site-packages | grep -i specify; cat ~/.local/share/uv/tools/specify-cli/lib/python*/site-packages/specify_cli*/METADATA | head -30").out, 1500) }) },
    { prep: ["uv tool install specify-cli"], run: ["specify init my-project --integration copilot"], pty: true, check: (P) => { const d = path.join(P.cwd, "my-project"); const f = P.sh("find my-project -type f | head -60").out; return { ok: fs.existsSync(path.join(d, ".specify")) && /speckit/.test(f), files: f }; } },
  ],
  uiuxpromax: [next, plug("ui-ux-pro-max@ui-ux-pro-max-skill", "nextlevelbuilder/ui-ux-pro-max-skill"),
    { run: ["npm install -g ui-ux-pro-max-cli", "uipro init --ai claude"], check: (P) => ({ ...checkSkills(P, ["ui-ux-pro-max"]), cli: ver(P, "uipro --version") }) }],
  taste: [skills('https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"' + cc, ["design-taste-frontend"]), next, plug("taste-skill@taste-skill", "Leonxlnx/taste-skill")],
  impeccable: [
    { run: ["npx impeccable install"], pty: true, setup: (P) => fs.mkdirSync(path.join(P.cwd, ".claude"), { recursive: true }), check: (P) => ({ ...checkSkills(P, ["impeccable"]), settings: P.sh("cat .claude/settings*.json | head -c 1500").out }), note: "빈 프로젝트에서 물음마다 기본값(Enter)을 고름" },
    { ...plug("impeccable@impeccable", "pbakaus/impeccable"), note: "등록한 뒤 /plugin 화면 대신 터미널 명령으로 설치" }],
  "frontend-design": [plug("frontend-design@claude-plugins-official"), next, plug("example-skills@anthropic-agent-skills", "anthropics/skills")],
  planningfiles: [skills("OthmanAdi/planning-with-files --skill planning-with-files -g" + cc, ["planning-with-files"]), next, plug("planning-with-files@planning-with-files", "OthmanAdi/planning-with-files")],
  karpathy: [next, plug("andrej-karpathy-skills@karpathy-skills", "forrestchang/andrej-karpathy-skills"),
    { run: ["curl -o CLAUDE.md https://raw.githubusercontent.com/forrestchang/andrej-karpathy-skills/main/CLAUDE.md"], check: (P) => { const t = fs.readFileSync(path.join(P.cwd, "CLAUDE.md"), "utf8"); return { ok: t.length > 500 && t.startsWith("#"), bytes: t.length, head: t.slice(0, 200) }; } }],
  chromedevtools: [next, { ...plug("chrome-devtools-mcp@chrome-devtools-plugins", "ChromeDevTools/chrome-devtools-mcp") },
    { run: [], check: (P) => mcpStdio(P, "npx", ["-y", "chrome-devtools-mcp@latest"]), note: "설정의 command와 args를 그대로 띄움" }],
  playwright: [{ run: ["claude mcp add playwright npx @playwright/mcp@latest"], check: (P) => { const o = P.sh("claude mcp list", { t: 120 }).out; return { ok: /playwright:.*(✓|✔) Connected/.test(o), list: o }; } },
    { run: [], check: (P) => mcpStdio(P, "npx", ["@playwright/mcp@latest"]), note: "설정의 command와 args를 그대로 띄움" }],
  context7: [{ run: ["npx ctx7 setup"], pty: true, t: 60, anyExit: true, check: (P, r) => ({ ...ver(P, "npx ctx7 --version"), needs: "login", asked: /log ?in|sign ?in|authenticat|browser/i.test(r.at(-1).out), docs: tail(P.sh('npx ctx7 library react "useEffect cleanup"', { t: 60 }).out, 500), skills: checkSkills(P, []).names }), note: "기본값(Enter)을 고름" },
    { run: ["claude mcp add --transport http context7 https://mcp.context7.com/mcp"], check: async (P) => { const o = P.sh("claude mcp list", { t: 120 }).out; return { ...(await mcpHttp("https://mcp.context7.com/mcp")), connected: /(✓|✔) Connected/.test(o), list: o }; }, note: "주소를 Claude Code에 등록해서 시험" }],
  hyperframes: [skills("heygen-com/hyperframes" + cc, []), next, plug("hyperframes@hyperframes", "heygen-com/hyperframes")],
  remotion: [skills("remotion-dev/skills" + cc, []),
    { prep: ["npx create-video@latest --yes --blank my-video", "cd my-video && npm install"], run: ["cd my-video && npx remotion skills add"], pty: true, check: (P) => { const Q = { ...P, cwd: path.join(P.cwd, "my-video") }; return checkSkills(Q, [], { claude: false }); }, note: "빈 Remotion 프로젝트를 먼저 만들고 기본값(Enter)을 고름" },
    { run: ["SHELL=/bin/true npx create-video@latest --skills"], pty: true, t: 400, check: (P) => { const d = [".", ...fs.readdirSync(P.cwd)].find((x) => fs.existsSync(path.join(P.cwd, x, "package.json"))); if (!d) return { ok: false, why: "프로젝트 폴더가 없음" }; const c = checkSkills({ ...P, cwd: path.join(P.cwd, d) }, [], { claude: false }); return { ...c, project: d, remotion: P.sh(`grep remotion ${d}/package.json`).out }; }, note: "기본값(Enter)을 고름. 끝나면 프로젝트 폴더에서 셸을 열어 줘서, 시험에서는 바로 닫히게 함" }],
  anthropicskills: [next, plug("document-skills@anthropic-agent-skills", "anthropics/skills"), plug("example-skills@anthropic-agent-skills", "anthropics/skills")],
  markitdown: [{ prep: ["python3 -m venv venv"], run: [". venv/bin/activate && pip install 'markitdown[all]'"], t: 600, check: (P) => { fs.writeFileSync(path.join(P.cwd, "a.html"), "<h1>Hello</h1><table><tr><th>a</th></tr><tr><td>1</td></tr></table>"); const r = P.sh("venv/bin/markitdown a.html"); return { ok: r.rc === 0 && /# Hello/.test(r.out), version: P.sh("venv/bin/markitdown --version").out.trim(), out: r.out, bare: tail(P.sh("pip install --dry-run 'markitdown[all]'").out, 300) }; }, note: "가상환경(venv) 안에서 설치" }],
  knowledgework: [next, plug("sales@knowledge-work-plugins", "anthropics/knowledge-work-plugins")],
  marketingskills: [{ run: ["claude plugin marketplace add coreyhaines31/marketingskills", "claude plugin install marketing-skills"], check: (P) => checkPlugin(P, "marketing-skills@marketingskills") }, { run: ["npx skills add coreyhaines31/marketingskills --all"], check: (P) => checkSkills(P, ["copywriting"]) }, skills("coreyhaines31/marketingskills --skill cro copywriting" + cc, ["cro", "copywriting"])],
  wshobson: [plug("python-development@claude-code-workflows", "wshobson/agents"), skills("wshobson/agents --skill python-testing-patterns" + cc, ["python-testing-patterns"])],
  githubmcp: [
    { run: [`claude mcp add-json github '{"type":"http","url":"https://api.githubcopilot.com/mcp","headers":{"Authorization":"Bearer YOUR_GITHUB_PAT"}}'`], check: async (P) => { const m = await mcpHttp("https://api.githubcopilot.com/mcp"); const o = P.sh("claude mcp list", { t: 120 }).out; return { ok: /github:/.test(o) && (m.ok || m.status === 401), needs: "login", list: o, server: m }; }, note: "토큰 자리에는 예시 글자를 그대로 둠" },
    { run: [`claude mcp add --transport http github https://api.githubcopilot.com/mcp -H "Authorization: Bearer YOUR_GITHUB_PAT"`], check: (P) => { const o = P.sh("claude mcp list", { t: 120 }).out; return { ok: /github:/.test(o), needs: "login", list: o }; }, note: "토큰 자리에는 예시 글자를 그대로 둠. 2.1.0 이하가 아니라 최신 Claude Code에서 시험" },
    { run: ["claude mcp add github -e GITHUB_PERSONAL_ACCESS_TOKEN=YOUR_GITHUB_PAT -- docker run -i --rm -e GITHUB_PERSONAL_ACCESS_TOKEN ghcr.io/github/github-mcp-server"], check: async (P) => { P.sh("docker pull -q ghcr.io/github/github-mcp-server", { t: 200 }); const m = await mcpStdio(P, "docker", ["run", "-i", "--rm", "-e", "GITHUB_PERSONAL_ACCESS_TOKEN", "ghcr.io/github/github-mcp-server"], { GITHUB_PERSONAL_ACCESS_TOKEN: "YOUR_GITHUB_PAT" }); return { ...m, needs: "login", list: P.sh("claude mcp list", { t: 120 }).out }; }, note: "토큰 자리에는 예시 글자를 그대로 둠" }],
  ccusage: ["npx ccusage@latest", "bunx ccusage"].map((c) => ({ run: [], check: (P) => {
    // 사용 기록이 있어야 표가 나와서, 지어낸 기록 한 줄로 계산되는지 봐요
    const d = path.join(P.home, ".claude/projects/demo"); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, "a.jsonl"), JSON.stringify({ timestamp: "2026-12-28T01:00:00.000Z", sessionId: "s1", requestId: "r1", version: "2.1.0", message: { id: "m1", model: "claude-sonnet-4-5-20250929", usage: { input_tokens: 1234, output_tokens: 567, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } }) + "\n");
    const r = P.sh(c, { t: 120 }); return { ok: r.rc === 0 && /1,?234/.test(r.out), version: P.sh(`${c} --version`, { t: 60 }).out.trim(), out: tail(r.out, 900) };
  }, note: "지어낸 사용 기록 한 줄로 표가 나오는지 확인" })),
  codereview: [{ ...plug("code-review@claude-plugins-official"), needs: "login", note: "리뷰를 돌리려면 GitHub CLI 로그인이 필요해 설치까지만 확인" }],
  securityguidance: [{ run: ["claude plugin install security-guidance@claude-plugins-official"], check: (P) => {
    const c = checkPlugin(P, "security-guidance@claude-plugins-official");
    // 로그인 없이 되는 위험 코드 알림이 실제로 뜨는지 봐요
    const f = path.join(P.cwd, "a.py"), body = "import pickle\ndata = pickle.load(open('x', 'rb'))\n"; fs.writeFileSync(f, body);
    const root = P.sh("ls -d ~/.claude/plugins/cache/claude-plugins-official/security-guidance/*").out.trim();
    const h = P.sh(`CLAUDE_PLUGIN_ROOT="${root}" CLAUDE_PROJECT_DIR="${P.cwd}" bash "${root}/hooks/sg-python.sh" "${root}/hooks/security_reminder_hook.py"`, { t: 60, input: JSON.stringify({ hook_event_name: "PostToolUse", session_id: "install-check", cwd: P.cwd, tool_name: "Write", tool_input: { file_path: f, content: body }, tool_response: {} }) });
    return { ...c, ok: c.ok && /pickle/i.test(h.out), warning: tail(h.out, 700), rc: h.rc };
  } }],
  trailofbits: [{ ...plug("static-analysis@trailofbits", "trailofbits/skills"), note: "묶음에서 static-analysis 하나를 골라 시험" },
    { run: ["codex plugin marketplace add trailofbits/skills", "codex plugin add static-analysis@trailofbits"], codex: true, check: (P) => { const r = P.sh("codex plugin list"); return { ok: r.rc === 0 && /static-analysis@trailofbits +installed/.test(r.out) && fs.existsSync(path.join(P.home, ".codex")), list: tail(r.out.split("\n").filter((l) => /static-analysis@/i.test(l)).join("\n"), 800), files: P.sh("find ~/.codex -path '*static-analysis*' -name SKILL.md | head").out, config: P.sh("cat ~/.codex/config.toml").out }; }, note: "<plugin-name> 자리에 static-analysis를 넣음" }],
  awesomedesignmd: [],
  infisical: [
    { run: ["brew install infisical/get-cli/infisical"], t: 600, check: (P) => ({ ...ver(P, "infisical --version"), needs: "login", scan: scan(P) }) },
    { run: ["npm install -g @infisical/cli"], check: (P) => ({ ...ver(P, "infisical --version"), needs: "login", scan: scan(P) }) },
    { run: ['git clone https://github.com/Infisical/infisical && cd "$(basename $_ .git)" && cp .env.example .env && docker compose -f docker-compose.prod.yml up -d'], t: 900, check: async (P) => { let s; for (let i = 0; i < 40; i++) { s = P.sh("curl -s -o /dev/null -w '%{http_code}' http://localhost:80/api/status").out.trim(); if (s === "200") break; await new Promise((r) => setTimeout(r, 5000)); } return { ok: s === "200", http: s, ps: tail(P.sh("cd infisical && docker compose -f docker-compose.prod.yml ps").out, 1200), logs: s === "200" ? undefined : tail(P.sh("cd infisical && docker compose -f docker-compose.prod.yml logs --tail 30").out, 2500) }; }, note: "끝나지 않는 명령이라 -d를 붙여 뒤에서 띄움" }],
  uipatternatlas: [{ run: ["claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp"], check: async (P) => { const o = P.sh("claude mcp list", { t: 120 }).out; const m = await mcpHttp("https://ui-pattern-atlas.pages.dev/mcp"); return { ...m, ok: m.ok && /(✓|✔) Connected/.test(o), list: o }; } }],
  appledesign: [skills("dickwu/apple-design-skill" + cc, ["apple-design"]), plug("apple-design@apple-design-skill", "dickwu/apple-design-skill"),
    { run: ["codex plugin marketplace add dickwu/apple-design-skill", "codex plugin add apple-design@apple-design-skill"], codex: true, check: (P) => { const r = P.sh("codex plugin list"); return { ok: r.rc === 0 && /apple-design@apple-design-skill +installed/.test(r.out), list: tail(r.out.split("\n").filter((l) => /apple-design@/i.test(l)).join("\n"), 800), files: P.sh("find ~/.codex -path '*apple-design*' -name SKILL.md | head").out, config: P.sh("cat ~/.codex/config.toml").out }; } }],
  modernweb: [plug("modern-web-guidance@googlechrome", "GoogleChrome/modern-web-guidance"),
    { run: ["npx modern-web-guidance@latest install"], pty: true, check: (P) => ({ ...checkSkills(P, ["modern-web-guidance"], { claude: false }), search: tail(P.sh('npx modern-web-guidance@latest search "animate a dialog modal backdrop"', { t: 120 }).out, 500) }), note: "기본값(Enter)을 고름" },
    skills("GoogleChrome/modern-web-guidance" + cc, ["modern-web-guidance"])],
  skillscli: [skills("https://github.com/vercel-labs/skills --skill find-skills" + cc, ["find-skills"]), skills("vercel-labs/agent-skills --skill web-design-guidelines" + cc, ["web-design-guidelines"])],
};

/** 로그인 없이 되는 기능(시크릿 스캔)이 도는지 */
function scan(P) {
  P.sh("git init -q s && cd s && git config user.email t@example.com && git config user.name t && echo hello > a.txt && git add . && git commit -qm a");
  const r = P.sh("cd s && infisical scan --verbose", { t: 90 }); return { rc: r.rc, out: tail(r.out, 400) };
}
