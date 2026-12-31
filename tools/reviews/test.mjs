// node tools/reviews/test.mjs : 후기 읽기 규칙 시험
import assert from "node:assert/strict";
import { review } from "./publish.mjs";
const T = [{ id: "superpowers" }, { id: "frontend-design" }];
const mk = (o = {}) => ({ number: 7, body: Object.entries({ "도구": "Superpowers (superpowers)", "써 본 결과": "가끔 써요", "한 줄 후기": "시험용 문장이에요", "이름": "", ...o }).map(([k, v]) => `### ${k}\n\n${v}`).join("\n\n") });
const go = (o) => review(mk(o), T, "2026-12-31");
assert.deepEqual(go().row, { t: "superpowers", k: "some", x: "시험용 문장이에요", d: "2026-12-31", i: 7 });
assert.equal(go({ "도구": "frontend-design (frontend-design)", "이름": "시험" }).row.by, "시험");
assert.equal(review({ number: 1, body: mk().body.replace(/\n/g, "\r\n") }, T, "x").row.x, "시험용 문장이에요");
assert.equal(go({ "한 줄 후기": "두 줄로\n쓴 시험 문장" }).row.x, "두 줄로 쓴 시험 문장");
assert.equal(go({ "한 줄 후기": "<!-- 안내 --> 숨은 글을 지운 문장" }).row.x, "숨은 글을 지운 문장");
assert.equal(review({ number: 1, body: mk({ "이름": "시험" }).body + "\n\n---\n_꼬리말 https://a.b_" }, T, "x").row.by, "시험");
for (const o of [{ "도구": "없는 도구 (nope)" }, { "써 본 결과": "최고" }, { "한 줄 후기": "" }, { "한 줄 후기": "가".repeat(121) }, { "한 줄 후기": "여기 보세요 https://a.b" }, { "한 줄 후기": "연락은 a@b.co 로요" }, { "한 줄 후기": "전화 010-1234-5678" }, { "이름": "가".repeat(21) }]) assert.ok(go(o).bad?.length, JSON.stringify(o));
assert.ok(review({ number: 1, body: null }, T, "x").bad.length >= 3);
console.log("모두 통과했어요");
