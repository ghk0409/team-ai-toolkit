#!/usr/bin/env node
// 후기 이슈 하나를 reviews.json에 넣거나 빼요. AI를 부르지 않아요. .github/workflows/reviews.yml이 불러요.
//   라벨 "후기 공개"를 붙임 → 읽고 확인해서 넣기, 라벨을 뗌 → 빼기
// 이슈 글은 남이 쓴 글이라, 정해진 칸만 글자로 읽고 링크·연락처가 있으면 올리지 않아요.
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const KEEP = { "계속 쓰고 있어요": "keep", "가끔 써요": "some", "안 맞아서 그만 썼어요": "stop" };
export const MAX = 120;
const one = (s) => String(s ?? "").replace(/<!--[\s\S]*?-->/g, " ").replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, " ").replace(/\s+/g, " ").trim();

// "---" 아래는 다른 프로그램이 붙인 꼬리말이라 읽지 않아요
export function parse(body) {
  const f = {};
  for (const part of String(body || "").replace(/\r/g, "").split(/^---$/m)[0].split(/^### +/m).slice(1)) {
    const i = part.indexOf("\n");
    if (i > 0) f[one(part.slice(0, i))] ??= one(part.slice(i));
  }
  return f;
}

// tools: data.json의 도구. "_test"는 사이트에 없는 이름이라 시험용으로만 써요
export function review(issue, tools, today) {
  const f = parse(issue.body), id = (f["도구"] || "").replace(/^.*\(([\w-]+)\)$/, "$1");
  const bad = [];
  if (id !== "_test" && !tools.some((t) => t.id === id)) bad.push(`"도구" 칸의 이름을 툴킷에서 찾지 못했어요. 도구 화면의 "한 줄 남기기"로 다시 만들어 주세요.`);
  if (!KEEP[f["써 본 결과"]]) bad.push(`"써 본 결과"는 ${Object.keys(KEEP).join(", ")} 중 하나여야 해요.`);
  const x = f["한 줄 후기"] || "", by = f["이름"] || "";
  if (x.length < 5 || x.length > MAX) bad.push(`"한 줄 후기"는 5자에서 ${MAX}자까지예요. 지금은 ${x.length}자예요.`);
  if (by.length > 20) bad.push(`"이름"은 20자까지예요.`);
  if (/https?:|www\.|\S+@\S+\.\S+|\d{2,4}[-. ]\d{3,4}[-. ]\d{4}/i.test(x + " " + by)) bad.push("링크, 메일 주소, 전화번호는 넣을 수 없어요.");
  return bad.length ? { bad } : { row: { t: id, k: KEEP[f["써 본 결과"]], x, ...(by ? { by } : {}), d: today, i: issue.number } };
}

// 하루 날짜는 한국 시간으로
const kst = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ev = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  const file = new URL("../../reviews.json", import.meta.url);
  const store = JSON.parse(readFileSync(file, "utf8"));
  const rest = store.reviews.filter((r) => r.i !== ev.issue.number);
  let ok = true, say;
  if (ev.action === "unlabeled") {
    say = store.reviews.length === rest.length ? "" : "라벨을 떼서 사이트에서 내렸어요.";
    store.reviews = rest;
  } else {
    const { row, bad } = review(ev.issue, JSON.parse(readFileSync(new URL("../../data.json", import.meta.url), "utf8")).tools, kst());
    if (row) { store.reviews = [row, ...rest]; say = `사이트에 올렸어요. 몇 분 뒤에 보여요. 내리려면 "후기 공개" 라벨을 떼세요.`; }
    else { ok = false; say = `아직 올리지 않았어요. 고친 다음 라벨을 다시 붙여 주세요.\n\n- ${bad.join("\n- ")}`; }
  }
  if (ok) writeFileSync(file, JSON.stringify(store, null, 1) + "\n");
  writeFileSync(process.env.SAY_FILE, say);
  appendFileSync(process.env.GITHUB_OUTPUT, `ok=${ok}\nsay=${!!say}\n`);
  console.log(ok ? "처리했어요" : "올리지 않았어요", "| 후기", store.reviews.length, "개");
}
