# 팀 AI 툴킷

에이전트(Claude Code, Codex, Gemini CLI, Cursor 등)에 붙여 쓰는 스킬·플러그인·MCP와 오픈소스 앱, 디자인·개발 용어를 팀이 함께 참고하도록 정리한 정적 웹페이지예요. 저장해 둔 게시물을 출발점으로 삼되, 도구마다 공식 저장소나 문서에서 설치·사용 명령을 확인하고 팀 추천 / 상황별 / 지켜보기 등급을 매겼어요.

## 들어 있는 것

| 화면 | 내용 |
| --- | --- |
| 홈 | 영역 고르기(기획·문서, 디자인, 개발·품질, AI·에이전트, 마케팅·콘텐츠), 서비스 만들기 순서, 최근 추가, "이럴 땐 이걸", 팀 기본 스택 |
| 영역 화면 (`#@영역`) | 그 영역의 주제 선반(3~6개 타일), 지금 흐름, 먼저 깔 도구, 최근 추가. 도구·용어·비교·스택 화면도 그 영역만 보여요. 검색은 모든 영역에서 돼요 |
| 주제 화면 (`#@영역/s/주제`, `#@영역/s/주제/세부`) | 한 주제의 도구, "에이전트에게 이렇게 말해요"(용어 묶음), "찾아 쓰는 자료"(팔레트·글꼴 등), 이럴 땐 이걸, 겹치는 도구 비교, 지금 흐름을 한 화면에 모아요 |
| 도구 | 도구 목록과 분류·등급·에이전트·형태 필터, 설치·사용 명령 복사 |
| 스택 구조 | 작업 방식부터 운영까지 층으로 나눈 도구 지도, 기획부터 검증까지 5단계 |
| 비교 | 역할이 겹치는 도구 묶음과 고르는 기준 |
| 용어 사전 | 디자인·모션·화면 배치·전환·개발 안전 용어와 움직이는 예시, UI Pattern Atlas 패턴 사전 전체(630개)와 미리보기 |
| 선정 기준 (`#posts`) | 등급 기준, 뺀 항목과 이유, 참고한 자료와 라이선스 |

## 파일 구성

```
index.html        페이지 뼈대
app.js            화면 전환·필터·검색·복사·미리보기·링크 등록 창
styles.css        페이지 스타일
demos.js/.css     용어 사전의 움직이는 예시
data.json         도구·게시물·뺀 항목·출처 데이터
terms.json        분류·등급·스택 층과 용어 사전 데이터
insights.json     트렌드·사례·방법론 인사이트 카드 (기준 시점·다시 확인할 때·출처 신뢰도 포함)
tokens.json       켜 두면 드는 토큰 (매달 스크립트가 다시 써요. 직접 고치지 않아요)
atlas.json        UI Pattern Atlas 패턴 목록 (tools/extract_atlas.py로 생성)
pv/               패턴 미리보기 묶음 (tools/pv-build로 생성, MIT)
ex/               도구 상세 패널의 적용 예시 (열 때만 불러와요)
  examples.json   도구별 예시 데이터 (직접 그림·공식 이미지·입력→출력·바로 열기)
  ex.js/.css      예시를 그리는 코드
  img/            공식 README에서 복사한 데모 이미지 (출처는 img/CREDITS.md)
tools/            데이터·미리보기를 다시 만드는 스크립트
  freshness/      매달 도는 도구 정보 점검 (아래 "매달 자동 점검")
  install-check/  도구를 빈 컴퓨터에 설치해 보는 시험과 결과 (아래 "설치 시험")
```

## 로컬에서 열기

`index.html`이 `data.json`, `terms.json`, `pv/`를 불러오기 때문에 파일을 더블클릭하면 열리지 않아요. 폴더에서 간단한 서버를 띄워 주세요.

```bash
python3 -m http.server 8000
```

그다음 브라우저에서 http://localhost:8000 을 열면 돼요.

## GitHub Pages로 배포하기

1. 저장소의 **Settings → Pages**로 가요.
2. **Build and deployment**의 Source를 **Deploy from a branch**로 두고, Branch를 `main`, 폴더를 `/ (root)`로 고른 뒤 **Save**를 눌러요.
3. 1~2분 뒤 `https://<계정>.github.io/team-ai-toolkit/` 에서 열려요.

빌드 단계가 없는 정적 파일이라 `.nojekyll`만 두고 바로 배포돼요.

## 데이터 고치기

데이터는 이 저장소 한 곳에만 있어요. 페이지와 [팀 AI 툴킷 MCP](https://github.com/ghk0409/team-ai-toolkit-mcp)가 모두 이 저장소 `main` 브랜치의 `data.json`, `terms.json`, `atlas.json`, `tokens.json`, `reviews.json`을 읽어요. 그래서 여기만 고쳐서 올리면 페이지와 MCP에 함께 반영돼요.

### data.json: 도구와 게시물

새 도구는 기존 항목을 복사해서 고치면 돼요.

- `posts[]`: 내용을 모은 게시물 (`n` 번호, `u` 주소, `t` 제목, `f` 형식). 화면에는 보이지 않고, 새 링크가 들어올 때 중복을 거르는 데만 써요. 인사이트 카드에만 원문 링크 하나가 보여요.
- `tools[]`: 도구 (`id`, `n` 이름, `d` 한 줄 설명, `u` 공식 주소, `k` 형태, `cats` 분류, `layer` 스택 층, `p` 출처 게시물 번호, `tier` 등급 `pick`/`use`/`watch`, `ag` 지원 에이전트, `i` 설치 명령, `us` 사용 예, `w` 고를 때, `c` 주의할 점, `alt` 대안). `k`·`cats`·`layer`·`tier` 값은 `terms.json`의 `meta`에 있는 이름을 써요.
- `sec`(도구마다): 보안 점검 결과. `r` 결과(`ok` 의심스러운 점 없음, `warn` 확인할 점 있음, `none` 점검 안 함), `d` 점검한 날짜, `t` 쓰는 사람이 알아야 할 점 한두 문장(없으면 생략). 새 도구는 `python3 -I tools/security_scan.py --ids 도구id --out 결과.json`으로 후보를 뽑아 직접 읽어 보고 적어요. 공식 저장소뿐 아니라 설치 명령이 받는 저장소·npm·PyPI 패키지도 함께 봐요. 받은 코드를 실행하지는 않아요.
- `ck`(도구마다): 명령과 설명을 공식 자료와 맞춰 본 날짜
- `ins`(도구마다): 설치 시험 결과. `r` 결과(`ok` 설치되고 켜짐, `login` 설치는 되지만 핵심 기능에 로그인이나 키가 필요, `fail` 안 됨, `skip` 시험할 설치 명령이 없음), `d` 시험한 날짜, `t` 무엇을 확인했는지 한두 문장, `os` 공통 환경과 다를 때만. 시험하지 않은 도구에는 넣지 않아요. 설치 명령(`i[]`)마다 `v`에 `ok`·`login`·`fail`을 적어요. 명령을 고치면 그 명령의 `v`를 지우거나 다시 시험해요.
- `installCheck`: 설치 시험을 한 컴퓨터(`os`)와 Claude Code·Node 버전
- `excluded[]`: 뺀 항목과 이유
- `areas`(도구마다): 이 도구가 보일 영역 id 목록(`plan`, `design`, `dev`, `ai`, `growth`). 여러 개를 넣으면 영역마다 나와요.
- `tp`(도구마다): 영역별 주제. `{"design":"screen/name","dev":"build"}`처럼 `areas`의 영역마다 하나씩 넣어요. 세부 주제가 있는 주제는 `주제/세부`로 써요.
- `guide.decide[]`: "이럴 땐 이걸" 한 줄. `[상황, 먼저 볼 도구 id, [대안 id], 이유, 영역 id]` 순서예요. 홈에서는 영역마다 나눠 보여 주고, MCP도 같은 줄을 읽어요.
- `guide.compare[]`: 비교 묶음. `[이름, 고르는 기준, [도구 id]]`
- `newFrom`: 홈의 "최근 추가"에 보일 게시물 시작 번호

설치·사용 명령은 게시물 글이 아니라 각 프로젝트의 공식 README나 문서에서 가져오는 걸 원칙으로 해요.

### terms.json: 분류와 용어 사전

- `meta.areas`: 랜딩에서 고르는 영역(id·이름·색·설명). 새 영역은 여기에 한 줄 넣고 도구의 `areas`와 묶음의 `areas`에 id를 달면 랜딩과 영역 화면이 자동으로 생겨요.
- `meta.areas[].topics`: 영역 안의 주제(id·이름·설명, 필요하면 `subs` 세부 주제). 한 주제가 40개를 넘으면 세부 주제로 나눠요. `k`에는 그 주제를 찾을 때 쓸 만한 평소 말을 띄어쓰기로 적어요. 검색어와 글자가 똑같이 맞는 도구가 없을 때, 이 말과 도구 설명으로 가까운 주제와 도구를 골라 보여 줘요. 용어 묶음(`meta.groups`)에도 `tp`를 달고, `kind`는 `word`(말하는 법)·`check`(체크리스트)·`ref`(찾아 쓰는 자료) 중 하나예요.
- `meta.cats`, `meta.kinds`, `meta.tiers`, `meta.layers`: 도구 분류(이름·색), 형태, 등급, 스택 층. 새 분류를 만들 땐 여기에 먼저 넣어요.
- `meta.groups`: 용어 사전의 묶음과 순서. `view`가 보여 주는 방식을 정해요 (`table` 표, `fx` 배치·전환·글자, `core` 자주 쓰는 화면, `motion` 앱 속 모션, `diag` 정리 그림, `safety` 개발 안전 용어, `list` 예시 없이 뜻·요청 문장만 보여 주는 목록). 각 묶음의 `areas`는 이 묶음이 보일 영역 id 목록이에요. 새 묶음은 `view: "list"`와 `post`(출처 게시물 번호), `note`(묶음 설명)로 넣으면 페이지가 알아서 그려요.
- `meta.checks`: 여러 묶음을 합친 점검표. 지금은 "화면 점검" 하나이고, MCP의 `search_terms`와 화면 점검 스킬이 같이 읽어요.
- `terms[]`: 용어 하나에 한 줄.
  - 공통: `key`(움직이는 예시와 이어지는 이름), `name`, `group`(위 묶음 이름과 같게), `meaning`, `prompt`(복사되는 요청 문장), `post`(출처 게시물 주소), `atlas`(UI Pattern Atlas 패턴 이름, 없으면 빈 값)
  - 묶음에 따라: `extra`·`detail`(표의 세 번째 칸), `en`·`ko`(영어·한국어 이름), `tools`(관련 도구 `id`)

움직이는 예시는 `demos.js`에 `key` 이름으로 들어 있어요. 예시가 없는 용어도 넣을 수 있고, 그때는 예시 칸만 비어 보여요.

### 매달 자동 점검

매달 5일 오전 9시 23분(한국 시간)에 GitHub Actions가 `tools/freshness/check.mjs`를 돌려요. AI를 부르지 않는 스크립트라 토큰을 쓰지 않아요. GitHub 사정으로 조금 늦게 시작할 수 있어요.

- **보는 것:** 설치·사용 명령이 공식 문서에 아직 있는지, 플러그인이 마켓에 남아 있는지, 라이선스, 저장소 이전·보관·삭제, npm·PyPI 지원 종료, 설치 스크립트 주소, README 앞부분의 종료 안내, 웹서비스의 접속과 가격 표시
- **알리는 법:** 지난번(`tools/freshness/state.json`)과 달라진 게 있을 때만 이슈를 하나 만들어요. 없으면 아무것도 만들지 않아요
- **고치기:** `data.json`은 건드리지 않아요. Claude에게 "이번 점검 이슈 보고 고쳐 줘"라고 하세요
- **못 보는 것:** 설명 문구가 아직 맞는지, 명령이 실제로 설치되는지(아래 "설치 시험"에서 봐요), 문서에서 처음부터 못 찾은 명령, 스크립트를 막는 사이트
- **바로 돌리기:** Actions → 도구 정보 점검 → Run workflow. 내 컴퓨터에서는 `node tools/freshness/check.mjs`가 결과만 보여 줘요

### 켜 두면 드는 토큰 (tokens.json)과 새 도구 후보

매달 5일 오전 9시 53분(한국 시간)에 GitHub Actions(`.github/workflows/monthly.yml`)가 두 가지를 해요. 둘 다 AI를 부르지 않아서 토큰을 쓰지 않아요.

- **토큰 재기:** `tools/token-cost/measure.mjs`가 플러그인과 스킬의 설명 파일만 받아서, Claude Code의 `claude plugin details`가 알려 주는 추정치를 `tokens.json`에 적어요. 로그인하지 않고, 받은 코드는 실행하지 않아요. 사이트와 MCP가 이 파일을 읽어요
- **무엇을 재는지:** `tools/token-cost/targets.json`에 도구마다 저장소와 플러그인(`plugin`)이나 스킬(`skills`), 무엇을 잰 숫자인지(`w`)를 적어요. 큰 모음은 일부만 잰 것(`p: "part"`)과 다 깔았을 때(`p: "max"`)를 나눠요. 새 플러그인이나 스킬을 넣을 때 여기에도 한 줄 넣어 주세요. 없으면 화면에 "안 쟀어요"로 나와요
- **숫자에 없는 것:** 훅과 MCP 서버의 몫, 스킬을 실제로 부를 때 드는 양
- **새 도구 후보:** `tools/new-tools/find.mjs`가 최근 넉 달 안에 생겨 별 3,000개를 넘긴 저장소 중 툴킷에 없는 것을 스무 개까지 이슈로 알려요. 새 후보가 없으면 이슈도 없어요. 알린 것은 `seen.json`에 적어 두고 다시 알리지 않아요. 툴킷에는 아무것도 넣지 않아요
- **내 컴퓨터에서:** `node tools/token-cost/measure.mjs superpowers`나 `node tools/new-tools/find.mjs`는 결과만 보여 줘요

"내 조합" 화면의 설치 명령은 `app.js`의 `setCmd`가 `i[]`에서 만들어요. 그대로는 안 되는 도구만 `SETX`에 따로 적어 뒀어요. 팀 기본 스택의 명령은 아래 한 줄 설치와 맞춰요.

### 팀원 후기 (reviews.json)

도구 화면의 "한 줄 남기기"로 받은 후기예요. 사이트 관리자가 확인한 것만 실려요. AI를 부르지 않아요.

- **GitHub로 온 후기:** 이슈를 읽어 보고 괜찮으면 `후기 공개` 라벨을 붙여요. `.github/workflows/reviews.yml`이 `reviews.json`에 넣고 이슈를 닫아요. 저장소 주인이 붙인 라벨에만 움직여요.
- **메신저로 온 후기:** 받은 글을 그대로 새 이슈에 붙여 넣고 `후기 공개` 라벨을 붙여요.
- **내리기:** 이슈에서 라벨을 떼면 사이트에서도 빠져요.
- **안 올라가는 글:** 링크·메일 주소·전화번호가 있거나 120자를 넘으면 올리지 않고 이유를 댓글로 적어요. 회사나 고객 이름 같은 내용은 스크립트가 알 수 없으니 라벨을 붙이기 전에 직접 봐 주세요.
- **시험:** `node tools/reviews/test.mjs`

### 설치 시험

팀 추천 도구의 설치 명령을 GitHub Actions의 빈 컴퓨터에서 실제로 돌려 봐요. 예약은 없고, Actions → 설치 시험 → Run workflow를 눌렀을 때만 돌아요. 도구 id를 적으면 그 도구만 시험해요.

- **안전:** 남이 만든 설치 프로그램을 돌리는 곳이라 권한과 시크릿을 주지 않고, 도구마다 새 가상 컴퓨터를 써요. 내 컴퓨터에서는 `run.mjs`를 돌리지 마세요
- **"설치 확인됨" 기준:** 명령이 끝나는 것만으로는 부족하고, 정말 들어갔는지까지 봐요. 플러그인은 설치 목록에 있고 새 Claude Code 세션이 읽어 들이는지, 스킬은 파일이 있고 세션에 보이는지, MCP는 서버가 기능 목록을 답하는지, CLI는 버전이나 결과를 내는지 봐요
- **실패:** 새 홈 폴더에서 한 번 더 해 보고도 안 되면 실패로 적어요
- **바꿔 돌린 것:** `/plugin …`은 같은 일을 하는 터미널 명령 `claude plugin …`으로, 묻는 단계는 `-y`나 기본값(Enter)으로 넘겼어요. 실제로 돌린 명령은 `tools/install-check/results.json`에 있어요
- **못 보는 것:** 로그인한 뒤의 기능, 에이전트가 실제로 일을 잘하는지, Mac·Windows에서의 설치(Infisical의 Homebrew 명령만 Mac에서 시험했어요)
- **결과 올리기:** 시험은 `data.json`을 고치지 않아요. 로그의 결과를 읽고 `ins`와 `v`를 직접 적어요

### 팀 기본 스택 한 번에 설치

홈의 "팀 기본 스택" 위에 있는 명령(`npx -y github:ghk0409/team-ai-toolkit-mcp setup`)은 MCP 저장소의 `lib/setup.mjs`예요. `data.json`의 `guide.base`를 바꾸면 그 파일의 `BASE`와 이 페이지 `app.js`의 `ONEGO` 안내도 함께 고쳐요. 자세한 설명과 시험 방법은 [MCP 저장소 README](https://github.com/ghk0409/team-ai-toolkit-mcp#readme)에 있어요.

## 인사이트 추가하기

`insights.json`의 `items`에 카드를 더하면 인사이트 화면과 영역 홈의 "지금 흐름" 띠에 나와요.

- `kind`: `trend`(트렌드) · `case`(사례) · `method`(방법론)
- `areas`: 보여 줄 영역 (`plan`, `design`, `dev`, `ai`, `growth`)
- `asOf`, `recheck`: 기준 시점과 다시 확인할 때 (`2027-12` 형식). `recheck`가 지나면 카드에 "다시 확인할 때예요"가 떠요.
- `trust`: `high`(공식 자료로 확인) · `mid`(여러 출처에서 반복) · `low`(출처 미확인)와 `trustNote`
- `points`(트렌드·방법론) 또는 `steps`(사례), 관련 `tools`(도구 id) · `terms`(용어 묶음 이름) · `cand`(아직 없는 도구 후보)

MCP는 `data.json`·`terms.json`·`atlas.json`·`tokens.json`만 읽어서 이 파일을 더해도 그대로 돌아가요.

## UI Pattern Atlas 목록과 미리보기 다시 만들기

[UI Pattern Atlas](https://github.com/ydj515/ui-pattern-atlas)(MIT)가 늘어나면 아래 순서로 다시 뽑을 수 있어요.

```bash
# 1) Atlas 저장소를 받아요
git clone --depth 1 https://github.com/ydj515/ui-pattern-atlas tools/pv-build/atlas

# 2) 패턴 목록(atlas.json)을 다시 뽑아요. Atlas 코드는 실행하지 않고 글자만 읽어요.
python3 -I tools/extract_atlas.py tools/pv-build/atlas atlas.json

# 3) 미리보기 묶음을 다시 만들어요
cd tools/pv-build
npm install
python3 gen.py
node build.mjs
npx @tailwindcss/cli -i pv.css -o out/pv.css --minify
cp out/* ../../pv/
```

`tools/pv-build/atlas`, `node_modules`, `entries`, `out`은 `.gitignore`로 빠져 있어요.

## 참고

- 페이지 오른쪽 아래의 게시물 링크 등록 창은 Claude 아티팩트에서 쓰기 권한이 있는 사람(관리자)에게만 입력창이 보여요. 보기 전용 공개 링크, GitHub Pages, 로컬에서는 입력창과 대기 목록이 모두 숨겨지고 "새 게시물 링크는 관리자에게 요청해 주세요" 안내만 보여요. 아티팩트의 저장 데이터(inbox)도 관리자 이상만 읽고 쓰도록 규칙을 걸어 뒀어요.
- 용어 사전의 예시 요청 문장과 움직이는 예시는 직접 작성했어요.
- 도구 상세 패널의 '예시 · 직접 그림'과 '예시 · 입력 → 출력'은 각 README를 바탕으로 직접 만든 예시예요. 실제 결과와 다를 수 있어요. 새 도구를 넣을 때는 `ex/examples.json`의 `tools`에 같은 id로 항목을 더하면 돼요. 항목이 없으면 예시 칸이 비어 보여요.
- 깃허브 별 수 같은 숫자는 정리 시점의 대략값이에요.

## 라이선스

- `pv/`의 미리보기 묶음과 `atlas.json`은 ydj515의 UI Pattern Atlas(MIT)에서 만들었어요. 원문 라이선스는 `pv/LICENSE-ui-pattern-atlas`에 있어요.
- 디자인 토큰은 dickwu의 apple-design-skill(MIT)을 참고했어요.
- `ex/img/`의 데모 이미지는 각 프로젝트 README에서 라이선스가 허용하는 것만 복사했어요. 파일별 원본과 라이선스는 `ex/img/CREDITS.md`에 있고, 저작권은 원래 프로젝트에 있어요.
- 그 밖의 자세한 내용은 `THIRD_PARTY_NOTICES.md`를 봐 주세요.
