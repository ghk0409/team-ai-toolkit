#!/usr/bin/env node
// 플러그인과 스킬을 켜 두기만 해도 대화마다 실리는 토큰을 재서 tokens.json에 적어요.
// Claude Code의 `claude plugin details`가 알려 주는 추정치를 그대로 써요. 로그인도 AI 호출도 필요 없어요.
// 받은 저장소의 코드는 실행하지 않아요. 스킬 설명이 든 파일만 받아서 세요.
//   node tools/token-cost/measure.mjs            전부 재고 tokens.json 쓰기
//   node tools/token-cost/measure.mjs id id ...  그 도구만 재서 화면에 보여 주기
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const run = promisify(execFile);
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.join(HERE, "../..");
const OUT = path.join(ROOT, "tokens.json");
const targets = JSON.parse(fs.readFileSync(path.join(HERE, "targets.json"), "utf8"));
const only = process.argv.slice(2);
const work = fs.mkdtempSync(path.join(os.tmpdir(), "tok-")), home = path.join(work, "home");
fs.mkdirSync(home);
// 시크릿이 있어도 넘기지 않게, 꼭 필요한 환경 변수만 골라 줘요
const env = { PATH: process.env.PATH, HOME: home, GIT_TERMINAL_PROMPT: "0", GIT_LFS_SKIP_SMUDGE: "1", DISABLE_AUTOUPDATER: "1", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1" };
for (const k of ["HTTPS_PROXY", "https_proxy", "NO_PROXY", "no_proxy", "SSL_CERT_FILE", "NODE_EXTRA_CA_CERTS", "GIT_SSL_CAINFO"]) if (process.env[k]) env[k] = process.env[k];
const sh = (c, a, o = {}) => run(c, a, { env, maxBuffer: 1 << 26, timeout: 180000, ...o });

const clones = new Map();
const NEED = ["SKILL.md", "plugin.json", "marketplace.json", "*hooks*.json", ".mcp.json", ".lsp.json", "**/agents/**/*.md", "**/commands/**/*.md", "settings.json"];
const clone = (repo, ref) => {
  const key = repo + "@" + (ref || "");
  if (!clones.has(key)) clones.set(key, (async () => {
    const d = path.join(work, key.replace(/[^\w.-]/g, "_"));
    await sh("git", ["clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", ...(ref ? ["--branch", ref] : []), "https://github.com/" + repo, d]);
    await sh("git", ["-C", d, "sparse-checkout", "set", "--no-cone", ...NEED]);
    await sh("git", ["-C", d, "checkout", "-q"]);
    return d;
  })());
  return clones.get(key);
};
const json = f => JSON.parse(fs.readFileSync(f, "utf8"));
const has = f => fs.existsSync(f);
const inside = (base, p) => { const f = path.resolve(base, p); if (f !== base && !f.startsWith(base + path.sep)) throw new Error("저장소 밖을 가리켜요: " + p); return f; };
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === ".git" || e.name === "node_modules") continue; const f = path.join(d, e.name); if (e.isDirectory()) walk(f, out); else if (e.name === "SKILL.md") out.push(d); } return out; };

async function details(dir, name) {
  const { stdout } = await sh("claude", ["--plugin-dir", dir, "plugin", "details", name], { cwd: home, timeout: 90000 });
  const num = re => { const m = re.exec(stdout); return m ? +m[1].replace(/,/g, "") : null; };
  const n = num(/Always-on:\s+[~<]*\s*([\d,]+)/);
  if (n === null) throw new Error("값을 못 읽었어요");
  return { n, s: num(/Skills \((\d+)\)/) || 0, a: num(/Agents \((\d+)\)/) || 0, h: num(/Hooks \((\d+)\)/) || 0, m: num(/MCP servers \((\d+)\)/) || 0 };
}
// 플러그인이 아닌 스킬 폴더는 빈 플러그인으로 감싸서 같은 방법으로 재요
async function wrap(id, dirs, root) {
  if (!dirs.length) throw new Error("스킬을 못 찾았어요");
  const w = path.join(work, "wrap-" + id), name = "w-" + id.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  fs.mkdirSync(path.join(w, ".claude-plugin"), { recursive: true });
  fs.writeFileSync(path.join(w, ".claude-plugin/plugin.json"), JSON.stringify({ name, version: "1.0.0", description: "x" }));
  for (const d of dirs) {
    const k = path.join(w, "skills", d === root ? id : path.basename(d));
    if (has(k)) continue;
    fs.mkdirSync(k, { recursive: true });
    fs.copyFileSync(path.join(d, "SKILL.md"), path.join(k, "SKILL.md"));
  }
  return details(w, name);
}
async function measure(id, t) {
  const root = await clone(t.repo, t.ref), base = t.dir ? inside(root, t.dir) : root;
  if (Array.isArray(t.plugin)) { // 묶음 여러 개를 함께 깔 때는 더해요
    const sum = { n: 0, s: 0, a: 0, h: 0, m: 0 };
    for (const q of t.plugin) { const r = await measure(id + "-" + q, { ...t, plugin: q }); for (const k in sum) sum[k] += r[k]; }
    return sum;
  }
  if (t.plugin !== undefined) {
    let src = base, entry = {};
    const mp = path.join(base, ".claude-plugin/marketplace.json");
    if (has(mp)) {
      entry = json(mp).plugins.find(p => p.name === t.plugin);
      if (!entry) throw new Error("마켓플레이스에 " + t.plugin + "이 없어요");
      if (typeof entry.source === "string") src = inside(base, entry.source);
      else if (entry.source) { // 같은 저장소를 주소로 적은 곳도 있어요
        const to = String(entry.source.repo || entry.source.url || entry.source.package || "").replace(/^https:\/\/github\.com\//, "").replace(/\.git$/, "");
        if (to.toLowerCase() !== t.repo.toLowerCase()) throw new Error("플러그인이 다른 곳에 있어요: " + to);
        src = inside(entry.source.ref ? await clone(t.repo, entry.source.ref) : root, entry.source.path || ".");
      }
    }
    const pj = path.join(src, ".claude-plugin/plugin.json");
    if (has(pj) && !entry.skills) return details(src, json(pj).name);
    return wrap(id, [entry.skills || "./skills"].flat().flatMap(s => { const d = inside(src, s); return has(path.join(d, "SKILL.md")) ? [d] : has(d) ? walk(d) : []; }), src);
  }
  let all = walk(base);
  if (Array.isArray(t.skills)) {
    const pick = t.skills.map(n => all.find(d => path.basename(d) === n || new RegExp(`^name:\\s*["']?${n}["']?\\s*$`, "m").test(fs.readFileSync(path.join(d, "SKILL.md"), "utf8"))));
    if (pick.some(x => !x)) throw new Error("없어진 스킬이 있어요: " + t.skills.filter((_, i) => !pick[i]).join(", "));
    all = pick;
  } else {
    const at = s => all.filter(d => (path.relative(base, d) + "/").startsWith(s));
    all = t.skills === "top" ? all.filter(d => path.relative(base, d).split("/").length <= 1) : [at("skills/"), all.filter(d => d.includes("/.claude/skills/"))].find(x => x.length) || all;
  }
  return wrap(id, all, base);
}

const cli = (await sh("claude", ["--version"])).stdout.trim().split(" ")[0];
const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const old = has(OUT) ? json(OUT) : { tools: {} };
const ids = only.length ? only : Object.keys(targets), tools = {}, bad = [];
let i = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (i < ids.length) {
    const id = ids[i++], t = targets[id];
    let r, err;
    for (let k = 0; k < 2 && !r; k++) try { r = await measure(id, t); } catch (e) { err = String(e.stderr || e.message || e).trim().split("\n").pop().slice(0, 160); clones.delete(t.repo + "@" + (t.ref || "")); fs.rmSync(path.join(work, (t.repo + "@" + (t.ref || "")).replace(/[^\w.-]/g, "_") + ""), { recursive: true, force: true }); fs.rmSync(path.join(work, "wrap-" + id), { recursive: true, force: true }); }
    if (r) tools[id] = { ...r, w: t.w, ...(t.p ? { p: t.p } : {}), ...(t.x ? { x: t.x } : {}) };
    else { bad.push([id, err]); if (old.tools[id]) tools[id] = { ...old.tools[id], d: old.tools[id].d || old.date }; }
  }
}));
fs.rmSync(work, { recursive: true, force: true });
const line = id => { const v = tools[id], o = old.tools[id]; return `${id}\t${v.n}\t스킬 ${v.s} 에이전트 ${v.a} 훅 ${v.h} MCP ${v.m}${o && o.n !== v.n ? `\t(전에는 ${o.n})` : ""}`; };
for (const id of ids) if (tools[id] && !bad.some(b => b[0] === id)) console.log(line(id));
for (const [id, e] of bad) console.log(`못 쟀어요: ${id} (${e})`);
console.log(`Claude Code ${cli} · ${ids.length - bad.length}/${ids.length}개를 쟀어요`);
if (!only.length) {
  if (bad.length > ids.length / 4) { console.error("너무 많이 실패해서 저장하지 않았어요"); process.exit(1); }
  fs.writeFileSync(OUT, `{"date":"${today}","cli":"${cli}","tools":{\n${Object.keys(targets).filter(k => tools[k]).map(k => JSON.stringify(k) + ":" + JSON.stringify(tools[k])).join(",\n")}\n}}\n`);
}
