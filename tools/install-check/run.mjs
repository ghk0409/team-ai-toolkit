#!/usr/bin/env node
// 도구 하나의 설치 명령을 실제로 돌려 보고 결과를 JSON으로 남겨요.
// 쓰기: node run.mjs --list | node run.mjs <도구 id> [방법 번호…]   (버려도 되는 컴퓨터에서만 돌리세요)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CASES } from "./cases.mjs";
import { place, tail, ROOT } from "./lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(HERE, "../../data.json"), "utf8"));
const [id, ...only] = process.argv.slice(2);
if (id === "--list") {
  const want = (only[0] || "").split(/[\s,]+/).filter(Boolean);
  console.log(JSON.stringify(Object.keys(CASES).filter((k) => CASES[k].length && (!want.length || want.includes(k)))));
  process.exit();
}
const tool = data.tools.find((t) => t.id === id), cases = CASES[id];
if (!tool || !cases) throw new Error(`모르는 도구: ${id}`);
if (cases.length !== tool.i.length) throw new Error(`${id}: 설치 명령은 ${tool.i.length}개인데 시험은 ${cases.length}개예요`);

async function once(c, name) {
  const P = place(name), log = [];
  const step = async (cmd, o) => { const r = o.pty ? await P.pty(cmd, o) : P.sh(cmd, o); log.push({ cmd, rc: r.rc, timedOut: r.timedOut || undefined, keys: r.keys, out: tail(r.out, 2500) }); return r; };
  try {
    c.setup?.(P);
    for (const cmd of c.prep || []) await step(cmd, { t: 400 });
    const rs = [];
    for (const cmd of c.run) rs.push(await step(cmd, { t: c.t || 240, pty: c.pty }));
    const ran = c.anyExit || rs.every((r) => r.rc === 0);
    const check = await c.check(P, rs);
    return { ok: ran && !!check.ok, ran, check, log };
  } catch (e) { return { ok: false, ran: false, check: { why: String(e?.stack || e).slice(0, 600) }, log }; }
}

const base = place("versions");
const out = { id, n: tool.n, at: new Date().toISOString(), os: base.sh("if [ -f /etc/os-release ]; then . /etc/os-release; echo $PRETTY_NAME $(uname -m); else echo macOS $(sw_vers -productVersion) $(uname -m); fi").out.trim(), claude: base.sh("claude --version 2>/dev/null").out.trim(), node: process.version, routes: [] };
for (const [i, c] of cases.entries()) {
  if (only.length && !only.includes(String(i))) continue;
  const r = { i, l: tool.i[i].l, listed: tool.i[i].c };
  if (c.with === "next") { out.routes.push({ ...r, with: "next" }); continue; }
  const tries = [];
  // 실패하면 새 홈 폴더에서 한 번만 더 해 봐요
  for (let k = 0; k < 2; k++) { tries.push(await once(c, `${id}-${i}-${k}`)); if (tries.at(-1).ok) break; }
  const last = tries.at(-1);
  out.routes.push({ ...r, run: c.run, note: c.note, needs: c.needs || last.check.needs, result: last.ok ? (c.needs || last.check.needs || "ok") : "fail", tries });
  console.log(`== ${id} [${i}] ${tool.i[i].l}: ${out.routes.at(-1).result} (${tries.length}번)`);
}
fs.mkdirSync(ROOT, { recursive: true });
fs.writeFileSync(path.join(ROOT, `${id}.json`), JSON.stringify(out, null, 1));
// 로그가 토큰처럼 보이는 글자를 가려서 base64로 남겨요
console.log("RESULT_BEGIN\n" + Buffer.from(JSON.stringify(out)).toString("base64").replace(/.{1,2000}/g, "$&\n") + "RESULT_END");
