// 권한 없는 작업이 넘긴 tokens.json이 정해 둔 모양인지 봐요. 글은 targets.json에 적힌 것과 같아야 해요.
import { readFileSync } from "node:fs";
const J = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const got = J("../../tokens.json"), want = J("targets.json"), bad = [];
if (!/^\d{4}-\d\d-\d\d$/.test(got.date) || !/^\d+\.\d+\.\d+$/.test(got.cli)) bad.push("날짜나 버전");
for (const [id, v] of Object.entries(got.tools)) {
  const t = want[id];
  if (!t || v.w !== t.w || v.p !== t.p || v.x !== t.x || ["n", "s", "a", "h", "m"].some((k) => !Number.isInteger(v[k]) || v[k] < 0 || v[k] > 1e6) || (v.d && !/^\d{4}-\d\d-\d\d$/.test(v.d)) || Object.keys(v).some((k) => !"nsahmwpxd".includes(k))) bad.push(id);
}
if (Object.keys(got.tools).length < Object.keys(want).length * 0.75) bad.push("개수");
if (bad.length) { console.error("모양이 이상해서 저장하지 않아요: " + bad.join(", ")); process.exit(1); }
console.log(`${Object.keys(got.tools).length}개를 확인했어요`);
