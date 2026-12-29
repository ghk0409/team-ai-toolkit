// 설치 시험 도우미. 도구마다 새 가상 컴퓨터, 방법마다 새 홈 폴더에서 돌려요. 토큰·로그인 정보는 넘기지 않아요.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const ROOT = "/tmp/install-check";
const NODE_DIR = path.dirname(process.execPath);
const clean = (s) => s.replace(/\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07]*\x07|\x1b[()][A-Z0-9]|\r/g, "").replace(/[\u2800-\u28ff]/g, "");

export function place(name) {
  const dir = path.join(ROOT, name), home = path.join(dir, "home"), cwd = path.join(dir, "project");
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(cwd, { recursive: true });
  // CI 변수를 넘기지 않아 팀원이 터미널에서 칠 때와 비슷하게 해요. 사용 통계는 꺼요.
  const env = {
    HOME: home, USER: os.userInfo().username, SHELL: "/bin/bash", LANG: "C.UTF-8", TERM: "xterm-256color",
    PATH: [`${home}/.npm-global/bin`, `${home}/.local/bin`, `${home}/.bun/bin`, "/opt/install-check/bin", NODE_DIR, "/opt/homebrew/bin", "/home/linuxbrew/.linuxbrew/bin", "/usr/local/bin", "/usr/bin", "/bin", "/snap/bin"].join(":"),
    NPM_CONFIG_PREFIX: `${home}/.npm-global`, npm_config_yes: "true", npm_config_update_notifier: "false",
    DO_NOT_TRACK: "1", DISABLE_TELEMETRY: "1", HYPERFRAMES_NO_TELEMETRY: "1", HOMEBREW_NO_ANALYTICS: "1", HOMEBREW_NO_AUTO_UPDATE: "1",
  };
  const sh = (cmd, o = {}) => {
    const r = spawnSync("bash", ["-c", cmd], { cwd: o.cwd || cwd, env, input: o.input ?? "", encoding: "utf8", timeout: (o.t || 240) * 1000, maxBuffer: 64e6, killSignal: "SIGKILL" });
    const out = clean((r.stdout || "") + (r.stderr || ""));
    return { cmd, rc: r.status, timedOut: r.error?.code === "ETIMEDOUT", stdout: r.stdout || "", out };
  };
  // 물어보는 설치기: 가짜 터미널에서 정해진 키를 차례로 눌러요 (기본은 Enter만)
  const pty = (cmd, o = {}) => new Promise((res) => {
    const p = spawn("script", ["-qfec", `stty cols 160 rows 50; ${cmd}`, "/dev/null"], { cwd: o.cwd || cwd, env: { ...env, COLUMNS: "160", LINES: "50" }, detached: true });
    let out = "", quiet = Date.now(), n = 0, done = false;
    const keys = o.keys || [];
    const grab = (d) => { out += d; quiet = Date.now(); };
    p.stdout.on("data", grab); p.stderr.on("data", grab); p.stdin.on("error", () => {});
    const end = (rc, timedOut) => { if (done) return; done = true; clearInterval(iv); clearTimeout(to); res({ cmd, rc, timedOut, keys: n, out: clean(out) }); };
    const iv = setInterval(() => { if (Date.now() - quiet > (o.quiet || 4000) && n < (o.max ?? 12)) { p.stdin.write(keys[n] ?? "\r"); n++; quiet = Date.now(); } }, 500);
    const to = setTimeout(() => { try { process.kill(-p.pid, "SIGKILL"); } catch {} end(null, true); }, (o.t || 180) * 1000);
    p.on("close", (rc) => end(rc, false));
  });
  return { dir, home, cwd, env, sh, pty };
}

export const tail = (s, n = 1500) => (s.length > n ? "…" + s.slice(-n) : s);

/** 로그인 없이 새 세션을 열어 Claude Code가 실제로 읽어 들인 플러그인·스킬·MCP 목록을 봐요. AI 호출은 로그인이 없어 일어나지 않아요. */
export function session(P) {
  const r = P.sh("claude -p hi --output-format stream-json --verbose --include-hook-events", { t: 120 });
  const ev = r.stdout.split("\n").flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const init = ev.find((e) => e.subtype === "init") || {};
  const hooks = ev.filter((e) => e.subtype === "hook_response").map((e) => ({ name: e.hook_name || e.hook_event, exit: e.exit_code ?? null, outcome: e.outcome, err: (e.stderr || "").slice(0, 300) }));
  const res = ev.find((e) => e.type === "result");
  return { opened: !!init.session_id, plugins: (init.plugins || []).filter((p) => p.path !== "builtin"), skills: init.skills || [], commands: init.slash_commands || [], agents: init.agents || [], mcp: init.mcp_servers || [], errors: init.plugin_errors || [], hooks, end: res?.result, raw: init.session_id ? undefined : tail(r.out) };
}

/** 플러그인이 목록에 있고, 켜져 있고, 새 세션이 그 플러그인을 읽어 들이는지 */
export function checkPlugin(P, id) {
  const l = P.sh("claude plugin list --json");
  let list = []; try { list = JSON.parse(l.stdout); } catch {}
  const p = list.find((x) => x.id === id);
  const [name, mk] = id.split("@");
  if (!p) return { ok: false, why: "플러그인 목록에 없음", list: list.map((x) => x.id).filter((x) => !x.endsWith("@builtin")), raw: tail(l.out, 400) };
  const s = session(P);
  const count = (d) => { try { return fs.readdirSync(path.join(p.installPath, d)).length; } catch { return 0; } };
  const mine = (a) => a.filter((x) => String(x).startsWith(name + ":")).length;
  const loaded = s.plugins.some((x) => x.source === id || x.name === name);
  const commit = P.sh(`git -C "${P.home}/.claude/plugins/marketplaces/${mk}" rev-parse --short HEAD`).stdout.trim();
  const mcp = P.sh("claude mcp list", { t: 120 }).out.split("\n").filter((x) => x.includes(`plugin:${name}:`));
  const bad = s.errors.length || p.errors?.length;
  return { ok: !!(p.enabled && fs.existsSync(p.installPath) && loaded && !bad), version: p.version, commit, enabled: p.enabled, loaded, listErrors: p.errors, sessionErrors: s.errors,
    skills: mine(s.skills), commands: mine(s.commands), agents: mine(s.agents), files: { skills: count("skills"), commands: count("commands"), agents: count("agents"), hooks: count("hooks") }, mcp, hooks: s.hooks, end: s.end, raw: s.raw };
}

export function findSkills(P) {
  const seen = {};
  for (const base of [P.cwd, P.home]) for (const d of [".claude/skills", ".agents/skills", ".cursor/skills", ".codex/skills"]) {
    const dir = path.join(base, d);
    if (!fs.existsSync(dir)) continue;
    for (const n of fs.readdirSync(dir)) {
      const f = path.join(dir, n, "SKILL.md");
      if (!fs.existsSync(f)) continue;
      const t = fs.readFileSync(f, "utf8");
      const m = t.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      (seen[n] ||= { front: !!(m && /^name:/m.test(m[1]) && /^description:/m.test(m[1])), at: [] }).at.push((base === P.home ? "~/" : "./") + d);
    }
  }
  return seen;
}

/** 스킬 파일이 있고 머리말이 맞고, (Claude Code용이면) 새 세션이 그 스킬을 읽어 들이는지 */
export function checkSkills(P, want = [], { claude = true } = {}) {
  const found = findSkills(P), names = Object.keys(found);
  const missing = want.filter((w) => !names.includes(w)), broken = names.filter((n) => !found[n].front);
  const o = { ok: names.length > 0 && !missing.length && !broken.length, count: names.length, names: names.slice(0, 60), missing, broken, at: [...new Set(names.flatMap((n) => found[n].at))] };
  if (claude) {
    const s = session(P), inS = new Set([...s.skills, ...s.commands]);
    o.loaded = names.filter((n) => inS.has(n)).length;
    o.notLoaded = names.filter((n) => !inS.has(n));
    o.hooks = s.hooks; o.raw = s.raw;
    o.ok = o.ok && (want.length ? want : names).some((n) => inS.has(n));
  }
  return o;
}

/** stdio MCP 서버를 띄워 인사(initialize)하고 기능 목록을 받아요 */
export const mcpStdio = (P, command, args, env = {}, t = 120) => new Promise((res) => {
  const p = spawn(command, args, { cwd: P.cwd, env: { ...P.env, ...env }, detached: true });
  let buf = "", err = "", info, done = false;
  const end = (o) => { if (done) return; done = true; clearTimeout(to); try { process.kill(-p.pid, "SIGKILL"); } catch {} res({ ...o, info, err: tail(clean(err), 600) }); };
  const to = setTimeout(() => end({ ok: false, why: "시간 초과" }), t * 1000);
  const send = (m) => p.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...m }) + "\n");
  p.stdin.on("error", () => {}); p.on("error", (e) => end({ ok: false, why: String(e) }));
  p.stderr.on("data", (d) => (err += d)); p.on("close", (rc) => end({ ok: false, why: `서버가 꺼짐 (${rc})` }));
  p.stdout.on("data", (d) => {
    buf += d; let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i); buf = buf.slice(i + 1);
      let m; try { m = JSON.parse(line); } catch { continue; }
      if (m.id === 1) { if (m.error) return end({ ok: false, why: JSON.stringify(m.error).slice(0, 300) }); info = m.result.serverInfo; send({ method: "notifications/initialized" }); send({ id: 2, method: "tools/list", params: {} }); }
      if (m.id === 2) return end(m.error ? { ok: false, why: JSON.stringify(m.error).slice(0, 300) } : { ok: m.result.tools.length > 0, tools: m.result.tools.length, names: m.result.tools.slice(0, 8).map((x) => x.name) });
    }
  });
  send({ id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "install-check", version: "1" } } });
});

export async function mcpHttp(url, headers = {}) {
  let sid;
  const call = async (m) => {
    const r = await fetch(url, { method: "POST", signal: AbortSignal.timeout(30000), headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-06-18", ...(sid ? { "mcp-session-id": sid } : {}), ...headers }, body: JSON.stringify({ jsonrpc: "2.0", ...m }) });
    sid ||= r.headers.get("mcp-session-id");
    const t = await r.text();
    const d = t.trim().startsWith("{") ? t : t.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5)).pop();
    return { status: r.status, auth: r.headers.get("www-authenticate"), body: d ? JSON.parse(d) : null, text: t.slice(0, 200) };
  };
  try {
    const a = await call({ id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "install-check", version: "1" } } });
    if (!a.body?.result) return { ok: false, status: a.status, auth: a.auth, why: a.text };
    await call({ method: "notifications/initialized" }).catch(() => {});
    const b = await call({ id: 2, method: "tools/list", params: {} });
    const tools = b.body?.result?.tools || [];
    return { ok: tools.length > 0, status: b.status, info: a.body.result.serverInfo, tools: tools.length, names: tools.slice(0, 8).map((x) => x.name) };
  } catch (e) { return { ok: false, why: String(e).slice(0, 300) }; }
}
