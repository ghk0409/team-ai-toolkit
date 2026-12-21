/* Agent toolkit page. Data lives in data.json (tools, posts, excluded, guide, credits). */
{
const CATS=[["design","디자인","#ff2d55"],["dev","개발 워크플로","#007aff"],["research","컨텍스트·리서치","#30b0c7"],["marketing","마케팅","#ff9500"],["office","문서·오피스","#34c759"],["video","영상","#ff6b35"],["agents","서브에이전트·팀 봇","#5856d6"],["auto","운영·자동화","#32ade6"],["security","보안","#ff3b30"],["local","로컬 모델","#a2845e"],["sites","디자인 리소스(웹)","#af52de"],["apps","오픈소스 앱","#00a693"]];
const CAT=Object.fromEntries(CATS.map(c=>[c[0],{l:c[1],c:c[2]}]));
const KINDS={plugin:"플러그인",skill:"스킬",mcp:"MCP",cli:"CLI",app:"앱",library:"라이브러리",site:"웹서비스","model-runtime":"로컬 모델 실행"};
const TIERS={pick:"팀 추천",use:"상황별",watch:"지켜보기"};
const AGS=["Claude Code","Codex","Gemini CLI","Cursor","GitHub Copilot","OpenCode","Windsurf"];
const AGSHORT={"Claude Code":"Claude Code","Codex":"Codex","Gemini CLI":"Gemini CLI","Cursor":"Cursor","GitHub Copilot":"Copilot","OpenCode":"OpenCode","Windsurf":"Windsurf","Claude.ai(앱)":"Claude 앱","여러 에이전트(skills CLI)":"skills CLI","모든 MCP 클라이언트":"MCP 공통","독립 실행(에이전트 무관)":"단독 실행"};
const LAYERS=[
 ["ops","운영·비용","토큰 비용, 여러 에이전트 동시 실행, 자동화 연결","#32ade6"],
 ["security","검증·보안","리뷰, 보안 경고·감사, 비밀키 관리","#ff3b30"],
 ["agents","역할 확장·팀 봇","서브에이전트 모음, 슬랙·메신저에서 일하는 봇","#5856d6"],
 ["domain","도메인 스킬","디자인·마케팅·문서·영상처럼 일의 결과물을 만드는 스킬","#ff2d55"],
 ["context","컨텍스트·연결","최신 문서, 코드 이해, 기억, 브라우저·깃허브·웹 연결(MCP)","#30b0c7"],
 ["flow","작업 방식","계획→구현→검증 순서, 규칙 파일, 할 일 쪼개기","#007aff"],
 ["local","모델·런타임","에이전트 본체와 로컬 모델 실행","#a2845e"],
 ["sites","외부 리소스","레퍼런스·이미지·모션 같은 웹 서비스","#af52de"],
 ["apps","팀 앱(에이전트 밖)","에이전트 없이 팀이 바로 쓰는 오픈소스 앱. 유료 SaaS를 대신해요","#00a693"]];
const DOMAINS=[["design","디자인"],["marketing","마케팅"],["office","문서·오피스"],["video","영상"]];
/* design term -> UI Pattern Atlas slug (https://ui-pattern-atlas.pages.dev/patterns/<slug>) */
const ATLAS={"Sliding indicator":"bottom-tab-bar","Glow accent":"bottom-tab-bar","Icon morph":"micro-interaction","Label reveal":"bottom-tab-bar","Press feedback":"interaction-states","Safe area padding":"safe-area",
"Crosshair":"line-chart","Tooltip":"tooltip","Legend toggle":"cross-filtering","Brush & zoom":"chart-brushing","Drill-down":"chart-drilldown","Delta indicator":"kpi-card","Sparkline":"sparkline",
"Morph":"loading-button","Rolling numbers":"count-up","Staggering":"stagger","Anticipation":"spring","Shared element transition":"shared-element-transition",
"스피너":"spinner","스켈레톤":"skeleton","시머":"skeleton","펄스":"delayed-spinner","당겨서 새로고침":"pull-to-refresh","무한 스크롤":"infinite-scroll",
"타이핑 인디케이터":"typing-indicator","점 로딩":"thinking-indicator","페이지 인디케이터":"page-indicator","알림 배지":"unread-count","닷":"notification-dot","라이브 배지":"status-dot",
"진행 바":"progress-bar","무한 진행":"top-loading-bar","단계 표시":"stepper","원형 진행":"progress-ring","스크롤 진행 바":"scroll-progress","버튼 로딩":"loading-button",
"체크 그리기":"success-checkmark","체크박스":"checkbox","컨페티":"confetti","토스트":"toast","스낵바":"snackbar","흔들기":"shake-on-error",
"좋아요 버튼":"like-button","더블 탭 좋아요":"double-tap","북마크":"wishlist-bookmark","별점":"star-rating","숫자 롤링":"count-up","찜 버튼":"wishlist-bookmark",
"스위치":"switch","세그먼트":"segmented-control","라디오":"radio-group","칩":"filter-chip","탭 인디케이터":"tabs","스테퍼":"number-stepper",
"모달 대화상자":"modal-dialog","바텀 시트":"bottom-sheet","드롭다운 메뉴":"dropdown-menu","아코디언":"accordion","빈 화면":"empty-state","커맨드 팔레트":"command-palette",
"플로차트":"flowchart","마인드맵":"mind-map","스윔레인":"swimlane-diagram","간트 차트":"gantt-chart","2×2 매트릭스":"two-by-two-matrix","피시본":"fishbone-diagram","트리맵":"treemap","생키 다이어그램":"sankey-diagram",
"Hero section":"hero-section","Bento grid":"bento-grid","Split screen":"split-view","Card grid":"card-grid","Sidebar layout":"sidebar-layout","Magazine layout":"magazine-layout","Dashboard":"dashboard-layout","Z-pattern":"z-pattern","Full bleed":"full-bleed",
"Push":"page-transition","Modal present":"modal-dialog","Fade through":"fade","Shared element":"shared-element-transition","Card expand":"expand-collapse-motion","Zoom":"zoom-transition","Stagger in":"stagger","Tab switch":"tabs","Sheet expand":"bottom-sheet",
"Typewriter":"typewriter","Count up":"count-up","Highlight":"animated-highlight","Scramble":"text-scramble","Blur in":"blur-in"};
const atlasUrl=k=>ATLAS[k]?"https://ui-pattern-atlas.pages.dev/patterns/"+ATLAS[k]:"";
const STEPS=[
["다듬기","prompt-master","promptmaster","대충 쓴 한 줄 요청을 구체적인 요청문으로.","할 일 앱을 만들고 싶어. 이 요청을 코딩 에이전트에 줄 구체적인 프롬프트로 다듬어 줘.","#0866ff"],
["캐묻기","grill-me","mattpocock","만들기 전에 에이전트가 먼저 질문해요.","/grill-me 할 일 앱을 만들려고 해. 만들기 전에 필요한 걸 나한테 먼저 물어봐 줘.","#19c3a0"],
["지도 그리기","archify","archify","사용자·화면·저장·알림 덩어리로 구조도.","Use Archify to diagram this to-do app: users, screens, storage and notifications.","#e0a000"],
["나눠 만들기","Spec Kit","speckit","설계서 → 계획 → 할 일 목록으로 쪼개기.","/speckit-specify 할 일 앱: 목록·추가·완료 화면 3개, 기기에 저장, 마감 알림","#ff7a45"],
["확인하기","gstack","gstack","실제 브라우저로 띄워 확인하고 리뷰.","/review","#ff5c8a"]];
const TERMS=[
{t:"앱 하단 탭바(GNB) 용어 6",p:3,cols:["용어","하는 일","게시물 수치"],rows:[["Sliding indicator","선택 표시가 탭 사이를 미끄러지듯 이동","300~400ms, 살짝 튀는 스프링"],["Glow accent","선택한 탭 뒤에 은은한 빛","블러 20~32px, 투명도 20~30%"],["Icon morph","선 아이콘이 채워진 아이콘으로","확대 1.05~1.15배, 200ms"],["Label reveal","선택한 탭만 이름이 펼쳐짐","너비 전환 250~350ms"],["Press feedback","누르는 순간 살짝 작아졌다 복귀","0.95배, 복귀 150~200ms"],["Safe area padding","탭바를 홈 바 위로 띄움","하단 여백 12px 추가"]],ask:r=>`하단 탭바에 ${r[0]}를 넣어 줘. ${r[1]}. (${r[2]})`},
{t:"대시보드 그래프 용어 7",p:4,cols:["용어","하는 일","예시 요청 요지"],rows:[["Crosshair","마우스를 따라 기준선, 날짜와 값을 정확히","라인 차트에 크로스헤어와 값 라벨"],["Tooltip","막대에 올리면 상세 수치","툴팁에 전일 대비 증감"],["Legend toggle","범례를 누르면 선이 켜고 꺼짐","범례 클릭으로 토글"],["Brush & zoom","구간을 드래그하면 그 구간만 확대","미니 차트로 구간 확대"],["Drill-down","막대를 누르면 상세 차트로","월별 막대에서 일별로"],["Delta indicator","숫자 옆 오르내림 화살표, 비교 기간 필수","KPI 카드에 델타와 비교 기간"],["Sparkline","KPI 숫자 아래 축 없는 작은 추세선","최근 7일 스파크라인"]],ask:r=>`대시보드에 ${r[0]}를 넣어 줘: ${r[2]}.`},
{t:"모션 용어 5",p:7,cols:["용어","하는 일","예시 장면"],rows:[["Morph","버튼이 그대로 로딩 스피너로 변함","결제 버튼"],["Rolling numbers","바뀌는 숫자가 슬롯머신처럼 굴러감","가격 변경"],["Staggering","목록이 차례로 하나씩 등장","상품 목록"],["Anticipation","움직이기 전 살짝 움츠리는 예비 동작","보내기 버튼"],["Shared element transition","목록 사진이 상세 화면까지 그대로 커짐","사진 목록"]],ask:r=>`${r[2]}에 ${r[0]} 모션을 넣어 줘. ${r[1]}.`}];
const MOTION=[["불러오는 중",["스피너","스켈레톤","시머","펄스","당겨서 새로고침","무한 스크롤"]],["상태 알림",["타이핑 인디케이터","점 로딩","페이지 인디케이터","알림 배지","닷","라이브 배지"]],["진행 표시",["진행 바","무한 진행","단계 표시","원형 진행","스크롤 진행 바","버튼 로딩"]],["결과 피드백",["체크 그리기","체크박스","컨페티","토스트","스낵바","흔들기"]],["반응",["좋아요 버튼","더블 탭 좋아요","북마크","별점","숫자 롤링","찜 버튼"]],["선택 컨트롤",["스위치","세그먼트","라디오","칩","탭 인디케이터","스테퍼"]]];
const CORE=[["모달 대화상자","Modal Dialog","결정이나 짧은 입력을 받는 동안 뒤 화면을 막는 창"],["바텀 시트","Bottom Sheet","아래에서 올라와 몇 가지 선택지를 보여 주는 패널"],["드롭다운 메뉴","Dropdown Menu","버튼을 누르면 펼쳐지는 동작 목록"],["아코디언","Accordion","제목을 누르면 내용이 펼쳐지고 접히는 목록"],["빈 화면","Empty State","보여 줄 내용이 없을 때 이유와 다음 행동을 알려 주는 화면"],["커맨드 팔레트","Command Palette","단축키로 열어 검색해서 명령을 실행하는 창"]];

/* glossary added from posts 25, 28, 29, 19. [key(en), ko, what it does, demo key] */
const LAYOUT=[["Hero section","히어로","첫 화면 맨 위에 큰 제목·한 줄 설명·버튼을 크게"],["Bento grid","벤토 그리드","크기가 다른 칸을 도시락처럼 맞춰 채우기"],["Split screen","스플릿","화면을 좌우 반으로 나눠 한쪽은 이미지, 한쪽은 글"],["Card grid","카드 그리드","같은 모양 카드를 격자로 반복"],["Sidebar layout","사이드바 레이아웃","왼쪽 세로 메뉴와 오른쪽 본문"],["Magazine layout","매거진","큰 제목·큰 이미지와 여러 단 글을 잡지처럼"],["Dashboard","대시보드","숫자 카드와 차트를 읽는 순서대로"],["Z-pattern","Z 패턴","시선이 왼쪽 위→오른쪽 위→왼쪽 아래→오른쪽 아래로 흐르게"],["Full bleed","풀블리드","이미지나 배경을 화면 끝까지 꽉 채우기"]];
const TRANS=[["Push","푸시","새 화면이 옆에서 밀고 들어와요"],["Modal present","모달 등장","아래에서 올라와 지금 화면을 덮어요"],["Fade through","페이드 스루","앞 화면이 사라진 뒤 새 화면이 나타나요"],["Shared element","공유 요소","누른 사진이 다음 화면까지 이어지며 커져요","Shared element transition"],["Card expand","카드 확장","카드가 그대로 커져서 화면이 돼요"],["Zoom","줌","아이콘 자리에서 화면이 커져 나와요"],["Stagger in","순차 등장","요소가 짧은 간격으로 하나씩 나타나요","Staggering"],["Tab switch","탭 전환","아래 탭을 누르면 화면이 옆으로 바뀌어요"],["Sheet expand","시트 확장","아래 시트를 끌어올리면 전체 화면이 돼요"]];
const TEXTFX=[["Typewriter","타이핑","한 글자씩 쳐져요"],["Count up","카운트 업","숫자가 쭉 올라가다 멈춰요"],["Highlight","하이라이트","핵심 구절에 형광펜이 칠해져요"],["Scramble","스크램블","섞여 있던 글자가 맞춰져요"],["Blur in","블러 인","흐릿하던 글자가 뚜렷해져요"]];
/* vibe-coding safety terms (post 19). [ko, en, meaning, check prompt, related tool ids] */
const SAFETY=[
["컨텍스트 열화","Context rot","대화가 길어질수록 에이전트가 앞에서 정한 규칙을 흐리게 기억하는 현상","지금까지 정한 규칙과 결정을 짧게 정리해 줘. 새 세션에서 이 정리로 이어 갈게.",["planningfiles","claudemem"]],
["하네스","Harness","에이전트를 감싸서 쓸 수 있는 도구·규칙·권한·실행 환경을 정해 주는 틀","이 프로젝트에서 네가 쓸 수 있는 도구와 권한, 따르는 규칙 파일을 목록으로 보여 줘.",["superpowers","ecc"]],
["휴먼 인 더 루프","Human-in-the-loop","결제·삭제·배포처럼 되돌리기 어려운 단계 앞에서 사람이 확인하고 승인하는 구조","배포·삭제·결제처럼 되돌리기 어려운 작업은 실행 전에 나한테 먼저 물어봐.",[]],
["가드레일","Guardrails","에이전트가 넘으면 안 되는 선을 규칙·권한·자동 검사로 막아 두는 것","이 저장소에 에이전트가 하면 안 되는 일을 규칙 파일로 정리해 줘.",["securityguidance"]],
["API 키 노출","API key exposure","비밀키가 코드·깃 기록·프런트엔드에 들어가 남이 볼 수 있게 되는 것","코드, 깃 기록, 프런트엔드 번들에 API 키나 비밀번호가 들어 있는지 점검해 줘.",["infisical","securityguidance"]],
["환경 변수","Environment variables","비밀키와 설정을 코드 밖(.env 등)에 두고 불러 쓰는 방식. .env는 깃에 올리지 않아요","비밀키를 전부 환경 변수로 옮기고, .env가 .gitignore에 들어 있는지 확인해 줘.",["infisical"]],
["입력 검증","Input validation","사용자가 넣은 값을 서버에서 형식·길이·종류로 확인해 거르는 것","사용자 입력을 받는 곳마다 서버에서 검증하는지 점검하고 빠진 곳을 고쳐 줘.",["trailofbits"]],
["인가","Authorization","로그인한 사람이 이 데이터에 접근해도 되는지 확인하는 것. 누구인지 확인하는 인증과 달라요","API마다 다른 사람의 데이터에 접근할 수 없게 권한 확인을 하는지 점검해 줘.",["cfsecurity","trailofbits"]],
["속도 제한","Rate limiting","짧은 시간에 너무 많은 요청이 오면 막아서 남용과 비용 폭탄을 막는 것","로그인·결제·AI 호출 API에 속도 제한이 있는지 보고 없으면 추가해 줘.",[]],
["최소 권한","Least privilege","사람·에이전트·키에 꼭 필요한 권한만 주는 원칙","이 프로젝트의 API 키와 서비스 계정이 필요 이상 권한을 갖고 있지 않은지 점검해 줘.",["securityguidance"]],
["테스트 코드","Test code","기능이 기대대로 동작하는지 자동으로 확인하는 코드","이번에 만든 기능에 테스트 코드를 붙이고, 실패하는 경우도 하나 넣어 줘.",["superpowers"]],
["회귀","Regression","새로 고친 뒤 원래 되던 기능이 다시 깨지는 것. 테스트로 잡아요","이번 변경 전후로 전체 테스트를 돌려서 깨진 기능이 없는지 확인해 줘.",["codereview"]]];

const DIAG=[["플로차트","일의 순서와 갈림길"],["마인드맵","한 주제에서 생각을 가지처럼"],["스윔레인","사람·팀별로 칸을 나눈 흐름"],["간트 차트","일정과 기간"],["2×2 매트릭스","두 기준으로 네 칸 분류"],["피시본","문제의 원인 찾기"],["트리맵","전체 중 각 부분의 크기"],["생키 다이어그램","양이 어디서 어디로 흐르는지"]];


const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>/^https:\/\//.test(u||"")?u:"";
const ro=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c<0||c>11171||c%28===0||c%28===8?"로":"으로";};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const CP=[];
const cpBtn=(text,cls="cp",label="복사")=>{CP.push(text);return `<button type="button" class="${cls}" data-c="${CP.length-1}">${esc(label)}</button>`;};
const risky=c=>/\|\s*(ba)?sh\b|\|\s*iex\b/.test(c);
const cmdHtml=x=>`<div class="cmd">${x.l?`<div class="l">${esc(x.l)}</div>`:""}<div class="row2"><pre><code>${esc(x.c)}</code></pre>${cpBtn(x.c)}</div>${risky(x.c)?'<p class="caution">스크립트를 바로 실행하는 명령이에요. 공식 주소인지, 내용이 무엇인지 먼저 확인하세요.</p>':""}</div>`;
const starFmt=n=>n?`${n>=10000?(Math.round(n/1000)/10)+"만":n.toLocaleString("ko-KR")}`:"";
const initial=n=>{const m=n.match(/[A-Za-z0-9가-힣]/);return m?m[0].toUpperCase():"·";};
const tierB=t=>`<span class="tier ${t}">${TIERS[t]}</span>`;
const colorOf=t=>CAT[t.cats[0]]?.c||"#8e8e93";
const ico=(t,cls="")=>`<span class="ico ${cls}" aria-hidden="true" style="--c:${colorOf(t)}">${esc(initial(t.n))}</span>`;
const CHEV='<svg class="chev" viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5 6.5 6.5 1.5 11.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let T=[],BY={},POSTS=[],EXCL=[],G={},CRED=[],state={cat:"all",kind:"all",tier:"all",ag:"all",q:"",vt:"list",role:0};
try{const s=JSON.parse(localStorage.getItem("skillsref")||"{}");for(const k of["cat","kind","tier","ag","vt"])if(s[k])state[k]=s[k];}catch(e){}
const save=()=>{try{localStorage.setItem("skillsref",JSON.stringify({cat:state.cat,kind:state.kind,tier:state.tier,ag:state.ag,vt:state.vt}));}catch(e){}};
const agOK=(t,a)=>a==="all"||t.ag.includes(a)||t.ag.includes("모든 MCP 클라이언트")||t.ag.includes("여러 에이전트(skills CLI)");

/* toast + copy */
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),1500);};
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-c]");if(!b)return;
 e.stopPropagation();e.preventDefault();
 const text=CP[+b.dataset.c],swap=b.tagName==="BUTTON"&&!b.classList.contains("mt");
 const ok=()=>{b.classList.add("done");const o=b.textContent;if(swap)b.textContent="복사됨";toast("복사했어요");setTimeout(()=>{b.classList.remove("done");if(swap)b.textContent=o;},1300);};
 const fail=()=>{const pre=b.parentElement.querySelector("pre,code");if(pre){const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);toast("선택해 뒀어요. Ctrl/⌘+C로 복사하세요");}else toast("복사가 막혔어요: "+text.slice(0,40));};
 try{navigator.clipboard.writeText(text).then(ok,fail);}catch(err){fail();}
},true);
document.addEventListener("click",e=>{if(e.target.closest("a[href^='http']"))return;const a=e.target.closest("[data-tool]");if(a){e.preventDefault();openTool(a.dataset.tool);}});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-tool][tabindex],.trow[tabindex],.tile[tabindex]")){e.preventDefault();e.target.click();}});
/* pointer spotlight for tiles */
document.addEventListener("pointermove",e=>{const c=e.target.closest?.(".tile,.bt");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px");},{passive:true});

const roll=(el,to)=>{const from=+el.dataset.v||0;el.dataset.v=to;if(reduce||from===to){el.textContent=to;return;}const t0=performance.now(),d=700;const f=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);};
/* segmented control thumb */
const segThumb=seg=>{const b=seg.querySelector('[aria-pressed="true"]'),th=seg.querySelector(".thumb");if(!b||!th)return;th.style.width=b.offsetWidth+"px";th.style.transform=`translateX(${b.offsetLeft-2}px)`;th.style.left="2px";};

/* tools */
const agChips=(t,max=3)=>{const hit=state.ag!=="all"?state.ag:null;const list=[...t.ag].sort((a,b)=>(a===hit?-1:b===hit?1:0));return `<div class="ags">${list.slice(0,max).map(a=>`<span class="ag${a===hit?" hit":""}">${esc(AGSHORT[a]||a)}</span>`).join("")}${list.length>max?`<span class="ag">+${list.length-max}</span>`:""}</div>`;};
const firstCmd=t=>t.i[0]?.c||t.us[0]?.c||"";
const trow=t=>{const fc=firstCmd(t);return `<div class="row trow" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${esc(t.n)} 자세히" style="--c:${colorOf(t)}">${ico(t)}<div class="nm"><b>${esc(t.n)}</b><span>${esc(t.d)}</span></div>${agChips(t,2)}${tierB(t.tier)}${fc?cpBtn(fc,"rcp",t.i[0]?"설치 복사":"복사"):"<span></span>"}${CHEV}</div>`;};
const tile=(t,i)=>{const fc=firstCmd(t);return `<article class="tile" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${esc(t.n)} 자세히" style="--c:${colorOf(t)};--i:${Math.min(i,18)}"><div class="hd">${ico(t)}<h4>${esc(t.n)}</h4>${tierB(t.tier)}</div><p>${esc(t.d)}</p>${agChips(t,4)}${fc?`<div class="q"><code>${esc(fc.split("\n")[0])}</code>${cpBtn(fc)}</div>`:""}</article>`;};
const tchip=id=>{const t=BY[id];if(!t)return "";return `<button type="button" class="tchip ${t.tier}" data-tool="${esc(id)}" style="--c:${colorOf(t)}"><i></i>${esc(t.n)}</button>`;};

const match=t=>{
 if(state.kind!=="all"&&t.k!==state.kind)return false;
 if(state.tier!=="all"&&t.tier!==state.tier)return false;
 if(!agOK(t,state.ag))return false;
 if(!state.q)return state.cat==="all"||t.cats.includes(state.cat);
 const h=[t.n,t.d,t.s,t.a,t.id,t.w,t.cats.map(c=>CAT[c]?.l).join(" "),KINDS[t.k],t.ag.join(" "),TIERS[t.tier]].join(" ").toLowerCase();
 return state.q.toLowerCase().split(/\s+/).every(w=>h.includes(w));
};
const tierRank={pick:0,use:1,watch:2};
const sortT=a=>a.sort((x,y)=>tierRank[x.tier]-tierRank[y.tier]);
const renderChips=()=>{
 const pool=T.filter(t=>(state.kind==="all"||t.k===state.kind)&&(state.tier==="all"||t.tier===state.tier)&&agOK(t,state.ag)&&(!state.q||match(t)));
 $("#cats").innerHTML='<span class="thumb"></span>'+[["all","전체",""],...CATS].map(([k,l,c])=>{const n=k==="all"?pool.length:pool.filter(t=>t.cats.includes(k)).length;return `<button type="button" data-cat="${k}" aria-pressed="${state.cat===k}">${c?`<i style="background:${c}"></i>`:""}${l}<small>${n}</small></button>`;}).join("");
 const ks=["all",...Object.keys(KINDS).filter(k=>T.some(t=>t.k===k))];
 $("#kind").innerHTML=ks.map(k=>`<option value="${k}"${state.kind===k?" selected":""}>${k==="all"?"모든 형태":KINDS[k]}</option>`).join("");
 $("#tierSel").innerHTML=["all","pick","use","watch"].map(k=>`<option value="${k}"${state.tier===k?" selected":""}>${k==="all"?"모든 등급":TIERS[k]+" "+T.filter(t=>t.tier===k).length}</option>`).join("");
 $("#agSel").innerHTML=["all",...AGS].map(k=>`<option value="${k}"${state.ag===k?" selected":""}>${k==="all"?"모든 에이전트":k}</option>`).join("");
 document.querySelectorAll("[data-vt]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.vt===state.vt));
 requestAnimationFrame(()=>segThumb($("#cats")));
};
const render=()=>{
 const vis=T.filter(match);
 const cnt=$("#count");cnt.innerHTML=`<b data-v="${cnt.querySelector("b")?.dataset.v||0}">0</b>개`;roll(cnt.querySelector("b"),vis.length);
 $("#agnote").textContent=state.ag!=="all"?`${state.ag}: README가 이름을 밝힌 도구와, 모든 MCP 클라이언트·skills CLI로 쓸 수 있는 도구를 함께 보여 줘요.`:"";
 const qn=$("#qnote");qn.hidden=!state.q;qn.textContent=state.q?`전체 분류에서 "${state.q}" 검색 결과예요. 검색어를 지우면 고른 분류로 돌아가요.`:"";
 let i=0;
 const body=g=>state.vt==="grid"?`<div class="tiles">${g.map(t=>tile(t,i++)).join("")}</div>`:`<div class="group rise">${g.map(trow).join("")}</div>`;
 if(!vis.length)$("#list").innerHTML='<p class="empty">조건에 맞는 도구가 없어요. 등급·에이전트·검색어를 바꿔 보세요.</p>';
 else if(state.cat==="all"||state.q)$("#list").innerHTML=CATS.map(([k,l,c])=>{const g=sortT(vis.filter(t=>t.cats[0]===k));return g.length?`<div class="grp"><i style="background:${c}"></i><h3>${l}</h3><span>${g.length}</span></div>${body(g)}`:"";}).join("");
 else $("#list").innerHTML=body(sortT(vis));
 net.highlight(state.cat,vis);
};

/* drawer (sheet) */
let lastFocus=null;
const openTool=(id,push=true)=>{
 const t=BY[id];if(!t)return;
 lastFocus=document.activeElement;
 const post=t.p.length?t.p.map(n=>{const p=POSTS[n-1];return p?`<a href="${esc(safeUrl(p.u))}" target="_blank" rel="noopener">게시물 ${n} · ${esc(p.a)}</a>`:"";}).join(""):"";
 const u=safeUrl(t.u),src=safeUrl(t.src);
 const kv=[["형태",KINDS[t.k]||t.k],["분류",t.cats.map(k=>CAT[k]?.l).join(", ")],["별",t.st?starFmt(t.st)+" (대략)":""],["라이선스",t.li],["필요",t.rq],["출처",t.p.length?"":"게시물 밖에서 직접 추가 ("+(t.added||"")+")"]].filter(r=>r[1]);
 const d=$("#drawer");
 d.innerHTML=`<div class="grab"></div><div class="dhd"><button type="button" class="x" id="dx" aria-label="닫기">×</button>${ico(t,"lg")}<h3 id="d-title">${esc(t.n)}</h3><div class="tags">${tierB(t.tier)}</div><p>${esc(t.d)}</p></div>
 <div class="dbody">
 <div class="why"><b>이럴 때 고르세요</b><p>${esc(t.w)}</p>${t.c?`<b style="margin-top:10px">주의</b><p class="cw">${esc(t.c)}</p>`:""}${t.mn?`<p class="cw" style="margin-top:6px">${esc(t.mn)}</p>`:""}</div>
 ${t.alt.length?`<h5>대안·비슷한 도구</h5><div class="chips">${t.alt.map(tchip).join("")}</div>`:""}
 <h5>지원 에이전트 (공식 README 기준)</h5>${t.ag.length?`<div class="ags">${t.ag.map(a=>`<span class="ag">${esc(AGSHORT[a]||a)}</span>`).join("")}</div>`:"<p>확인하지 못했어요</p>"}
 ${t.agb?`<p class="foot" style="margin-top:6px">${esc(t.agb)}</p>`:""}
 ${t.i.length?`<h5>설치</h5>${t.i.map(cmdHtml).join("")}`:""}
 ${t.us.length?`<h5>${t.k==="site"?"쓰는 법":"사용"}</h5>${t.us.map(cmdHtml).join("")}`:""}
 <h5>정보</h5><dl class="kv">${kv.map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl>
 ${t.nt?`<h5>참고</h5><p style="color:var(--label2);font-size:15px">${esc(t.nt)}</p>`:""}
 <h5>링크</h5><div class="dlinks">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${u.includes("github.com")?"공식 저장소":"공식 사이트"} ↗</a>`:""}${src&&src!==u?`<a href="${esc(src)}" target="_blank" rel="noopener">확인한 문서 ↗</a>`:""}${post}</div>
 </div>`;
 $("#scrim").classList.add("on");d.classList.add("on");d.querySelector(".dbody").scrollTop=0;
 setTimeout(()=>$("#dx")?.focus(),60);
 if(push&&view==="tools")try{history.replaceState(null,"","#t-"+id);}catch(e){}
};
const closeTool=quiet=>{const was=$("#drawer").classList.contains("on");$("#drawer").classList.remove("on");$("#scrim").classList.remove("on");if(quiet===true||!was)return;if(view==="tools"&&location.hash.startsWith("#t-"))try{history.replaceState(null,"","#"+state.cat);}catch(e){}lastFocus?.focus?.();};
$("#scrim").addEventListener("click",()=>closeTool());
$("#drawer").addEventListener("click",e=>{if(e.target.closest("#dx"))closeTool();});
addEventListener("keydown",e=>{
 if(e.key==="Escape"&&$("#drawer").classList.contains("on"))closeTool();
 if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$("#q").focus();}
});
$("#list").addEventListener("click",e=>{const c=e.target.closest(".trow,.tile");if(c)openTool(c.dataset.id);});

/* home */
const renderRole=()=>{
 const r=G.roles[state.role]||G.roles[0];
 $("#roleSeg").innerHTML='<span class="thumb"></span>'+G.roles.map((x,i)=>`<button type="button" data-role="${i}" aria-pressed="${i===state.role}">${esc(x[0])}</button>`).join("");
 $("#rolebox").innerHTML=`<div class="chips">${r.slice(1).map(tchip).join("")}</div>`;
 requestAnimationFrame(()=>segThumb($("#roleSeg")));
};
/* landing: section index, ticker, recent additions */
const ixio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");ixio.unobserve(e.target);}}),{rootMargin:"0px 0px -8% 0px"});
const renderLanding=()=>{
 const D=window.DEMOS||{};
 const live=k=>`<div class="dm sm" aria-hidden="true">${D[k]||""}</div>`;
 const tools=T.filter(t=>!t.cats.includes("apps")),apps=T.filter(t=>t.cats.includes("apps"));
 const nTerms=TERMS.reduce((a,g)=>a+g.rows.length,0)+LAYOUT.length+TRANS.length+TEXTFX.length+MOTION.reduce((a,g)=>a+g[1].length,0)+CORE.length+DIAG.length+SAFETY.length;
 const cc=c=>T.filter(t=>t.cats.includes(c)).length;
 const rows=[
  ["#all","에이전트 도구","Claude Code, Codex, Gemini CLI, Cursor에 붙이는 스킬·플러그인·MCP. 분류를 누르면 바로 그 목록으로 가요.",tools.length,"#007aff",`<div class="ixcats">${CATS.filter(c=>c[0]!=="apps").map(([k,l,c])=>`<a href="#${k}" style="--c:${c}"><i></i>${esc(l)}<small>${cc(k)}</small></a>`).join("")}</div>`],
  ["#apps","오픈소스 앱","에이전트 밖에서 팀이 바로 쓰는 앱. Notion, Loom, Intercom 같은 유료 툴 대신 쓰는 것들이에요.",apps.length,"#00a693",`<div class="ixapps">${apps.slice(0,8).map(t=>`<span data-tool="${esc(t.id)}">${esc(t.n.replace(/ \(.*\)$/,""))}</span>`).join("")}</div>`],
  ["#terms","용어 사전","\"깔끔하게\" 대신 정확한 이름으로 시키기. 화면 배치·전환·모션·개발 안전 용어와 UI 패턴 "+((G0&&G0.atlasCount)||630)+"개.",nTerms,"#ff2d55",`<div class="ixdemo">${live("Sliding indicator")}${live("Typewriter")}${live("Push")}</div>`],
  ["#stack","스택 구조","작업 방식부터 운영까지 층으로 나눈 도구 지도와, 기획부터 검증까지 5단계.",LAYERS.length,"#5856d6",`<div class="ixstack">${LAYERS.map(([k,l,,c],i)=>`<i style="--c:${c};--w:${30+((i*37)%60)}%;--i:${i}" title="${esc(l)}"></i>`).join("")}</div>`],
  ["#compare","비교","역할이 겹치는 도구끼리 묶고, 묶음마다 고르는 기준을 한 줄로.",G.compare.length,"#ff9500",`<div class="ixcmp">${G.compare.slice(0,6).map(g=>`<span>${esc(g[0])}</span>`).join("")}</div>`],
  ["#posts","출처·기준","읽은 게시물, 등급 기준, 뺀 도구와 그 이유.",POSTS.length,"#8e8e93",`<p class="ixnote">게시물 ${POSTS.length}개 · 뺀 항목 ${EXCL.length}개 · ${esc(UPD)} 갱신</p>`]];
 $("#idx").innerHTML=rows.map(([h,t,d,n,c,pv],i)=>`<li class="ix" style="--c:${c};--i:${i}"><a class="ixa" href="${h}"><span class="no">${String(i+1).padStart(2,"0")}</span><span class="ixt"><b>${esc(t)}</b><span>${esc(d)}</span></span><span class="ixn" data-n="${n}">${n}</span><span class="arr" aria-hidden="true">→</span></a><div class="ixp">${pv}</div></li>`).join("");
 document.querySelectorAll("#idx .ix").forEach(el=>ixio.observe(el));
 document.querySelectorAll("#idx .dm").forEach(el=>dmio.observe(el));
 const tk=sortT([...T]).slice(0,40).map(t=>`<span data-tool="${esc(t.id)}" style="--c:${colorOf(t)}"><i></i>${esc(t.n)}</span>`).join("");
 $("#ticker").innerHTML=tk+tk;
 const newest=T.filter(t=>t.added===UPD||t.p.some(p=>p>=NEWFROM)).sort((a,b)=>Math.max(...b.p,0)-Math.max(...a.p,0)||tierRank[a.tier]-tierRank[b.tier]);
 $("#newsub").textContent=`게시물 ${NEWFROM}~${POSTS.length}번에서 새로 들어오거나 다시 언급된 도구 ${newest.length}개예요. 새 게시물이 오면 여기부터 바뀌어요.`;
 $("#newlist").innerHTML=newest.slice(0,10).map(trow).join("")+(newest.length>10?`<a class="row more2" href="#all">나머지 ${newest.length-10}개는 도구 화면에서 보기 ›</a>`:"");
 $("#upd").textContent=UPD.replace(/^(\d+)-(\d+)-(\d+)$/,(m,y,mo,d)=>`${y}.${+mo}.${+d}`);
 $("#s-posts").textContent=POSTS.length;
};
$("#newlist").addEventListener("click",e=>{if(e.target.closest(".cp,.rcp,a"))return;const c=e.target.closest(".trow");if(c)openTool(c.dataset.id);});
document.addEventListener("click",e=>{const a=e.target.closest("[data-scroll]");if(a){e.preventDefault();document.getElementById(a.dataset.scroll)?.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});}});
document.addEventListener("pointermove",e=>{const r=e.target.closest&&e.target.closest(".ix");if(!r)return;const b=r.getBoundingClientRect();r.style.setProperty("--mx",(e.clientX-b.left)+"px");r.style.setProperty("--my",(e.clientY-b.top)+"px");},{passive:true});
const renderHome=()=>{
 $("#decide").innerHTML=G.decide.map(([q,pick,alts,why],i)=>{const t=BY[pick];return `<div class="row qa noicon rise" style="--i:${i}" data-tool="${esc(pick)}" tabindex="0" role="button"><div><h3>${esc(q)}</h3><p>${esc(why)}</p></div><div class="ans">${ico(t)}<div><b>${esc(t.n)}</b>${alts.length?`<span class="alt">대안 · ${alts.map(a=>esc(BY[a]?.n||a)).join(", ")}</span>`:""}</div></div>${CHEV}</div>`;}).join("");
 $("#base").innerHTML=`<div class="bt intro"><div class="big">${G.base.length}</div><div><h3 style="font-size:24px;margin:0 0 8px">누구나 먼저 깔아 둘 것</h3><p>지원 에이전트가 넓고, 공식이거나 널리 쓰이고, 설치가 단순한 것으로 골랐어요. 타일을 누르면 설치 명령이 열려요.</p></div></div>`+
  G.base.map((id,i)=>{const t=BY[id];return `<div class="bt rise" style="--c:${colorOf(t)};--i:${i+2}" data-tool="${esc(id)}" tabindex="0" role="button">${ico(t)}<h3>${esc(t.n)}</h3><p>${esc(t.w)}</p></div>`;}).join("");
 renderRole();
 $("#prin").innerHTML=G.principles.map(([h,p])=>`<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join("");
};
$("#roleSeg").addEventListener("click",e=>{const b=e.target.closest("[data-role]");if(!b)return;state.role=+b.dataset.role;renderRole();});

/* stack */
const renderStack=()=>{
 const byLayer=l=>sortT(T.filter(t=>t.layer===l));
 $("#layers").innerHTML=LAYERS.map(([k,l,desc,c])=>{
  let body;
  if(k==="domain")body=DOMAINS.map(([d,dl])=>`<p class="s2">${dl}</p><div class="chips">${byLayer(d).map(t=>tchip(t.id)).join("")}</div>`).join("");
  else if(k==="local")body=`<p class="s2">에이전트 본체 (이 페이지의 도구들이 붙는 곳)</p><div class="chips">${AGS.map(a=>`<span class="ag" style="font-size:13.5px;padding:5px 11px;border-radius:999px">${a}</span>`).join("")}</div><p class="s2">로컬 모델 실행</p><div class="chips">${byLayer("local").map(t=>tchip(t.id)).join("")}</div>`;
  else body=`<div class="chips">${byLayer(k).map(t=>tchip(t.id)).join("")}</div>`;
  return `<div class="lyr" style="--lc:${c}"><div><h3><i></i>${l}</h3><p>${desc}</p></div><div>${body}</div></div>`;}).join("");
 $("#steps").innerHTML=STEPS.map(([h,tool,id,p,ex,c],i)=>`<li style="--c:${c}"><div class="n">${i+1}</div><h3>${esc(h)}</h3><p><a href="#" data-tool="${id}">${esc(tool)}</a> · ${esc(p)}</p>${cmdHtml({l:"예시 요청",c:ex})}</li>`).join("");
};

/* compare */
const renderCompare=()=>{
 $("#cmp").innerHTML=G.compare.map(([h,verdict,ids])=>`<div class="cmpg"><h2>${esc(h)}</h2><p class="verdict">${esc(verdict)}</p><div class="tbl scroll"><table class="stack"><thead><tr><th>도구</th><th>등급</th><th>이럴 때</th><th>주의</th><th>지원 에이전트</th></tr></thead><tbody>${ids.map(id=>{const t=BY[id];const n=t.ag.filter(a=>AGS.includes(a)).length;return `<tr><td><a data-tool="${esc(id)}" href="#">${esc(t.n)}</a></td><td>${tierB(t.tier)}</td><td>${esc(t.w)}</td><td>${esc(t.c||"—")}</td><td>${n?`코딩 에이전트 ${n}종`:esc(t.ag.map(a=>AGSHORT[a]||a).join(", ")||"—")}</td></tr>`;}).join("")}</tbody></table></div></div>`).join("");
};

/* posts, credits, excluded */
const renderPosts=()=>{
 $("#plist").innerHTML=POSTS.map(p=>`<a class="row" href="${esc(safeUrl(p.u))}" target="_blank" rel="noopener"><span class="ico">${p.n}</span><div><b>${esc(p.t)}${p.n>=NEWFROM?'<em class="newb">새로 추가</em>':""}</b><span>${esc(p.a)} · ${esc(p.f)}${p.locked?" · 로그인 필요":""}</span></div>${CHEV}</a>`).join("");
 $("#excl").innerHTML=EXCL.map(x=>`<li><b>${esc(x.n)}</b><span>${esc(x.r)} (게시물 ${x.p.join(", ")})</span></li>`).join("");
 $("#credits").innerHTML=CRED.map(c=>`<li><b><a href="${esc(safeUrl(c.u))}" target="_blank" rel="noopener">${esc(c.n)} ↗</a><br><span class="foot">${esc(c.l)}</span></b><span>${esc(c.what)}</span></li>`).join("");
};

/* terms with demos */
const dmio=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("play",e.isIntersecting)),{rootMargin:"60px"});
const atl=k=>{const u=atlasUrl(k);return u?`<a href="${u}" target="_blank" rel="noopener">Atlas에서 보기 ↗</a>`:"";};
const renderTerms=()=>{
 const D=window.DEMOS||{};
 const demo=(k,sm)=>`<div class="dm${sm?" sm":""}" aria-hidden="true">${D[k]||""}</div>`;
 const fxGrid=(rows,ask)=>`<div class="tgrid">${rows.map(([en,ko,w,dk])=>`<div class="tc">${demo(dk||en)}<h4>${esc(ko)} <span class="en">${esc(en)}</span></h4><p>${esc(w)}</p><div class="acts">${cpBtn(ask(en,ko,w),"",'요청 문장 복사')}${atl(en)}</div></div>`).join("")}</div>`;
 const src=n=>{const p=POSTS[n-1]||{};return `<a href="${esc(safeUrl(p.u))}" target="_blank" rel="noopener">게시물 ${n}</a> · ${esc(p.a||"")}`;};
 const groups=[...TERMS.map((g,gi)=>({id:"tg"+gi,t:g.t.replace(/ \d+$/,""),html:`<p class="src">${src(g.p)}</p><div class="tgrid">${g.rows.map(r=>`<div class="tc">${demo(r[0])}<h4>${esc(r[0])}</h4><p>${esc(r[1])}</p><span class="num">${esc(g.cols[2])}: ${esc(r[2])}</span><div class="acts">${cpBtn(g.ask(r),"",'요청 문장 복사')}${atl(r[0])}</div></div>`).join("")}</div>`})),
  {id:"tgl",t:"화면 배치",html:`<p class="src">${src(25)}. "깔끔하게 배치해 줘" 대신 배치 이름으로 말하면 매번 같은 화면이 나와요. 게시물 예시: "맨 위는 히어로로 크게, 아래는 카드 그리드 3열로 만들어 줘"</p>${fxGrid(LAYOUT,(en,ko,w)=>`이 페이지 배치를 ${ko}(${en}) 방식으로 잡아 줘. ${w}.`)}`},
  {id:"tgt",t:"화면 전환",html:`<p class="src">${src(29)}. 영상에서 이름만 나온 항목의 설명은 UI Pattern Atlas 기준으로 제가 보탰어요.</p>${fxGrid(TRANS,(en,ko,w)=>`이 화면으로 넘어갈 때 ${ko}(${en}) 전환을 써 줘. ${w}.`)}`},
  {id:"tgx",t:"글자 등장",html:`<p class="src">${src(28)}. 게시물은 9가지인데 영상에서 이름을 읽은 5가지만 옮겼어요. 나머지는 패턴 사전 전체에서 "글자"로 찾아보세요.</p>${fxGrid(TEXTFX,(en,ko,w)=>`이 제목이 나타날 때 ${ko}(${en}) 효과를 넣어 줘. ${w}.`)}`},
  {id:"tgc",t:"자주 쓰는 화면",html:`<p class="src">팀에서 자주 쓰는 화면 패턴이에요. 이름과 설명은 UI Pattern Atlas 기준이에요.</p><div class="tgrid">${CORE.map(([k,en,dsc])=>`<div class="tc">${demo(k)}<h4>${esc(k)} <span style="color:var(--label3);font-weight:500;font-size:14px">${esc(en)}</span></h4><p>${esc(dsc)}</p><div class="acts">${cpBtn(`이 화면에 ${k}(${en})${ro(en)} 넣어 줘.`.replace(/\)(로|으로) /,")를 "),"","요청 문장 복사")}${atl(k)}</div></div>`).join("")}</div>`},
  {id:"tg3",t:"앱 속 모션",html:`<p class="src">${src(18)}. 예시를 누르면 요청 문장이 복사돼요.</p>${MOTION.map(([g,ns])=>`<p class="msub">${g}</p><div class="mgrid">${ns.map(n=>{CP.push(`이 화면에 ${n} 모션을 넣어 줘.`);return `<div class="mt"><button type="button" class="mt" data-c="${CP.length-1}" aria-label="${esc(n)} 요청 문장 복사" style="width:100%">${demo(n,true)}</button><b>${esc(n)}</b>${atl(n).replace("Atlas에서 보기","Atlas").replace("<a ",'<a class="al" ')}</div>`;}).join("")}</div>`).join("")}`},
  {id:"tg4",t:"정리 그림",html:`<p class="src">${src(15)}. "정리해 줘" 대신 그림 이름으로 시키라는 내용이에요. 게시물 예시: "이 회의 내용 스윔레인으로 그려 줘"</p><div class="mgrid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr))">${DIAG.map(([n,w])=>{CP.push(`이 내용을 ${n}${ro(n)} 그려 줘.`);return `<div class="mt"><button type="button" class="mt" data-c="${CP.length-1}" aria-label="${esc(n)} 요청 문장 복사" style="width:100%">${demo(n)}</button><b>${esc(n)}</b><small>${esc(w)}</small>${atl(n).replace("<a ",'<a class="al" ')}</div>`;}).join("")}</div>`},
  {id:"tgs",t:"개발 안전 용어",html:`<p class="src">${src(19)}. AI가 만든 코드는 "돌아간다"에서 끝내지 말고 키 노출·권한·입력 검증부터 확인하라는 내용이에요. 뜻과 점검 요청 문장은 제가 썼어요.</p><ol class="sfl">${SAFETY.map(([ko,en,m,ask,rel],i)=>`<li><div class="h"><b>${esc(ko)}</b><span>${esc(en)}</span></div><p>${esc(m)}</p><div class="acts">${cpBtn(ask,"",'점검 요청 복사')}${rel.filter(id=>BY[id]).map(id=>`<a href="#t-${esc(id)}" data-tool="${esc(id)}">${esc(BY[id].n)}</a>`).join("")}</div></li>`).join("")}</ol>`},
  {id:"tgall",t:"패턴 사전 전체",html:`<p class="src">UI Pattern Atlas(MIT)의 등록 패턴 전체를 이름·한 줄 설명·분류·원본 코드 경로로 옮겨 왔어요. 사이트가 닫혀도 프로젝트 폴더의 백업(backups/ui-pattern-atlas)에서 코드를 찾을 수 있어요.</p>
   <div class="afil"><label for="aq" class="sr">패턴 검색</label><input id="aq" type="search" placeholder="패턴 검색: 확인 창, 토글, toast" autocomplete="off"><label for="acat" class="sr">분류</label><select id="acat" class="fsel"></select><div class="segc" id="akind" role="group" aria-label="종류"><span class="thumb"></span><button type="button" data-k="all" aria-pressed="true">전체</button><button type="button" data-k="pattern" aria-pressed="false">UI 패턴</button><button type="button" data-k="concept" aria-pressed="false">UX 개념</button></div><span class="count" id="acount"></span></div>
   <div class="group" id="alist"><p class="empty">패턴 사전을 불러오는 중이에요…</p></div><div style="text-align:center;margin-top:14px"><button type="button" class="rcp" id="amore" hidden>더 보기</button></div>`}];
 $("#tnav").innerHTML='<span class="thumb"></span>'+groups.map((g,i)=>`<button type="button" data-jump="${g.id}" aria-pressed="${i===0}">${esc(g.t)}</button>`).join("");
 $("#termbox").innerHTML=groups.map(g=>`<div class="tgrp" id="${g.id}"><h3>${esc(g.t)}</h3>${g.html}</div>`).join("");
 document.querySelectorAll(".dm").forEach(el=>dmio.observe(el));
 requestAnimationFrame(()=>segThumb($("#tnav")));
};
/* full Atlas catalog list */
let AT=null,aState={q:"",cat:"all",k:"all",n:60};
const DEMO_SLUGS=new Set(Object.values(ATLAS));
const atlasHref=it=>"https://ui-pattern-atlas.pages.dev/"+(it.kind==="concept"?"concepts/":"patterns/")+it.slug;
const loadAtlas=()=>{if(AT)return;AT={items:[],cats:[]};fetch("atlas.json").then(r=>r.json()).then(d=>{AT=d;window.__ATLAS=d;const cm=Object.fromEntries(d.cats.map(c=>[c.id,c.ko]));AT.cm=cm;
 $("#acat").innerHTML='<option value="all">모든 분류</option>'+d.cats.map(c=>`<option value="${esc(c.id)}">${esc(c.ko)} (${d.items.filter(i=>i.cat===c.id).length})</option>`).join("");
 renderAtlas();}).catch(()=>{$("#alist").innerHTML='<p class="empty">패턴 사전을 불러오지 못했어요.</p>';});};
const renderAtlas=()=>{
 if(!AT||!AT.items.length)return;
 const q=aState.q.toLowerCase();
 const vis=AT.items.filter(it=>(aState.cat==="all"||it.cat===aState.cat)&&(aState.k==="all"||it.kind===aState.k)&&(!q||[it.name,it.ko,it.sum,it.en,it.slug,(it.al||[]).join(" "),AT.cm[it.cat]].join(" ").toLowerCase().includes(q)));
 $("#acount").textContent=`${vis.length}개`;
 $("#alist").innerHTML=vis.length?vis.slice(0,aState.n).map(it=>{CP.push(it.files.join("\n"));const fi=CP.length-1;CP.push(`이 화면에 ${it.ko}(${it.name}) 패턴을 써 줘. ${it.sum}`);const ri=CP.length-1;
  return `<div class="row arow noicon" data-pv="${esc(it.slug)}" tabindex="0" role="button" aria-label="${esc(it.ko)} 미리보기 열기"><div class="nm"><b>${esc(it.ko)} <span>${esc(it.name)}</span>${DEMO_SLUGS.has(it.slug)?'<em>직접 그린 예시도 있음</em>':""}${it.kind==="concept"?'<em class="cn">UX 개념</em>':""}</b><p>${esc(it.sum)}</p><small>${esc(AT.cm[it.cat]||it.cat)} · ${esc(it.files[0]||"")}</small></div><div class="aact"><a href="${atlasHref(it)}" target="_blank" rel="noopener">Atlas ↗</a><button type="button" class="rcp" data-c="${ri}">요청 복사</button><button type="button" class="rcp" data-c="${fi}">코드 경로</button></div></div>`;}).join(""):'<p class="empty">맞는 패턴이 없어요.</p>';
 $("#amore").hidden=vis.length<=aState.n;$("#amore").textContent=`더 보기 (${vis.length-aState.n}개 남음)`;
};
document.addEventListener("input",e=>{if(e.target.id==="aq"){clearTimeout(e.target._t);e.target._t=setTimeout(()=>{aState.q=e.target.value.trim();aState.n=60;renderAtlas();},150);}});
document.addEventListener("change",e=>{if(e.target.id==="acat"){aState.cat=e.target.value;aState.n=60;renderAtlas();}});
document.addEventListener("click",e=>{const b=e.target.closest("#akind [data-k]");if(b){aState.k=b.dataset.k;aState.n=60;$("#akind").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));segThumb($("#akind"));renderAtlas();}if(e.target.closest("#amore")){aState.n+=60;renderAtlas();}});
$("#tnav").addEventListener("click",e=>{const b=e.target.closest("[data-jump]");if(!b)return;$("#tnav").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));segThumb($("#tnav"));const el=document.getElementById(b.dataset.jump);el&&el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});});
/* network canvas (home hero) */
const net=(()=>{
 const cv=$("#net"),tip=$("#tip"),ctx=cv.getContext("2d");
 let W=0,H=0,nodes=[],links=[],active="all",visIds=null,mouse={x:-999,y:-999},hover=null,running=false,raf=0;const t0=performance.now();
 const centers=()=>{const n=CATS.length,wide=W>760;return CATS.map((c,i)=>{const a=i/n*Math.PI*2-.6;return {x:wide?W*.62+Math.cos(a)*W*.26:W*.5+Math.cos(a)*W*.38,y:H*.5+Math.sin(a)*H*.34};});};
 const build=()=>{
  const C=centers();
  nodes=T.map(t=>{const k=Math.max(0,CATS.findIndex(c=>c[0]===t.cats[0]));const ce=C[k];const r=Math.sqrt(Math.random())*Math.min(W,H)*.11+8,a=Math.random()*6.283;
   const sz=(t.tier==="pick"?4.2:t.tier==="use"?3:2.2)+Math.max(0,Math.min(2,Math.log10(t.st||1000)-3.5));
   return {t,k,x:ce.x+Math.cos(a)*r,y:ce.y+Math.sin(a)*r,hx:ce.x+Math.cos(a)*r,hy:ce.y+Math.sin(a)*r,ph:Math.random()*6.283,sp:.35+Math.random()*.5,sz,c:CATS[k][2]};});
  links=[];
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i].t,b=nodes[j].t;if(a.alt.includes(b.id)||b.alt.includes(a.id)||(a.p.some(p=>b.p.includes(p))&&nodes[i].k===nodes[j].k&&Math.random()<.5))links.push([i,j]);}
 };
 const isDark=()=>{const th=document.documentElement.dataset.theme;return th?th==="dark":matchMedia("(prefers-color-scheme: dark)").matches;};
 const isOn=n=>(active==="all"||n.t.cats.includes(active))&&(!visIds||visIds.has(n.t.id));
 const draw=now=>{
  if(!W)return;const tt=(now-t0)/1000;ctx.clearRect(0,0,W,H);const dark=isDark();
  for(const n of nodes){let tx=n.hx+Math.sin(tt*n.sp+n.ph)*6,ty=n.hy+Math.cos(tt*n.sp*.8+n.ph)*5;const mx=tx-mouse.x,my=ty-mouse.y,d2=mx*mx+my*my;if(d2<9000){const f=(9000-d2)/9000*18,d=Math.sqrt(d2)||1;tx+=mx/d*f;ty+=my/d*f;}n.x+=(tx-n.x)*(reduce?1:.08);n.y+=(ty-n.y)*(reduce?1:.08);}
  ctx.lineWidth=1;
  for(const [i,j] of links){const a=nodes[i],b=nodes[j],on=isOn(a)&&isOn(b);ctx.strokeStyle=on?a.c:(dark?"#ffffff":"#0c1222");ctx.globalAlpha=on?(active==="all"?.18:.4):.035;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  for(const n of nodes){const on=isOn(n);if(on){ctx.fillStyle=n.c;ctx.globalAlpha=n.t.tier==="pick"?.24:.14;ctx.beginPath();ctx.arc(n.x,n.y,n.sz*2.6+(n===hover?6:0),0,6.283);ctx.fill();}
   ctx.globalAlpha=on?1:.12;ctx.fillStyle=on?n.c:"#8a93a8";ctx.beginPath();ctx.arc(n.x,n.y,n.sz+(n===hover?2.5:0),0,6.283);ctx.fill();}
  ctx.globalAlpha=1;
  if(hover){tip.textContent=hover.t.n+" · "+TIERS[hover.t.tier];tip.style.left=hover.x+"px";tip.style.top=(hover.y-hover.sz-4)+"px";tip.style.opacity=1;}else tip.style.opacity=0;
 };
 const loop=now=>{draw(now);if(running)raf=requestAnimationFrame(loop);};
 const start=()=>{if(reduce||running)return;running=true;raf=requestAnimationFrame(loop);};
 const stop=()=>{running=false;cancelAnimationFrame(raf);};
 const size=()=>{const r=cv.getBoundingClientRect();const dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;if(!W)return;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);if(T.length)build();draw(performance.now());};
 const io=new IntersectionObserver(es=>{es[0].isIntersecting&&!document.hidden?start():stop();});io.observe(cv);
 document.addEventListener("visibilitychange",()=>{document.hidden?stop():start();});
 const ros=new ResizeObserver(size);ros.observe(cv);
 const pick=(x,y)=>{let best=null,bd=196;for(const n of nodes){if(!isOn(n))continue;const d=(n.x-x)**2+(n.y-y)**2;if(d<bd){bd=d;best=n;}}return best;};
 const hero=cv.parentElement;
 hero.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;hover=pick(mouse.x,mouse.y);hero.style.cursor=hover?"pointer":"";if(reduce)draw(performance.now());});
 hero.addEventListener("pointerleave",()=>{mouse.x=mouse.y=-999;hover=null;if(reduce)draw(performance.now());});
 hero.addEventListener("click",e=>{if(e.target.closest(".copy,.stats"))return;if(hover)openTool(hover.t.id);});
 return {init:size,highlight(cat,vis){active=cat;visIds=state.q?new Set(vis.map(t=>t.id)):null;if(reduce||!running)draw(performance.now());}};
})();


/* views (hash routing) */
const VIEWS=["home","stack","compare","terms","posts"];
let view="home",UPD="",NEWFROM=1,G0=null;
const showView=v=>{
 const changed=v!==view;view=v;
 document.querySelectorAll(".view").forEach(el=>el.hidden=el.id!=="v-"+v);
 document.querySelectorAll("nav a[data-v]").forEach(a=>{if(a.dataset.v===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 if(changed)scrollTo(0,0);
 if(v==="terms"){loadAtlas();requestAnimationFrame(()=>{segThumb($("#tnav"));segThumb($("#akind"));});}
 if(v==="home")requestAnimationFrame(()=>segThumb($("#roleSeg")));
};
const route=()=>{
 const h=decodeURIComponent(location.hash.slice(1));
 if(h.startsWith("t-")){const t=BY[h.slice(2)];if(t){if(!t.cats.includes(state.cat)&&state.cat!=="all")state.cat=t.cats[0];showView("tools");renderChips();render();openTool(t.id,false);return;}}
 closeTool(true);
 if(!h||VIEWS.includes(h)){showView(h||"home");if((h||"home")==="home")net.init();return;}
 const cat=h==="all"||CAT[h]?h:"all";
 const prev=view;state.cat=cat;save();showView("tools");document.querySelectorAll(".nav-tools").forEach(a=>a.href="#"+cat);renderChips();render();
 if(prev==="tools"&&$("#tools").getBoundingClientRect().top<0)$("#tools").scrollIntoView();
};
addEventListener("hashchange",route);

/* events */
$("#cats").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(!b)return;if(state.q){state.q="";$("#q").value="";}if(location.hash==="#"+b.dataset.cat)route();else location.hash=b.dataset.cat;});
for(const [id,key] of [["#kind","kind"],["#tierSel","tier"],["#agSel","ag"]])$(id).addEventListener("change",e=>{state[key]=e.target.value;save();renderChips();render();});
document.querySelectorAll("[data-vt]").forEach(b=>b.addEventListener("click",()=>{state.vt=b.dataset.vt;save();renderChips();render();}));
let qt;$("#q").addEventListener("input",e=>{clearTimeout(qt);qt=setTimeout(()=>{state.q=e.target.value.trim();if(view!=="tools"){location.hash=state.cat;return;}renderChips();render();},160);});
const segRO=new ResizeObserver(()=>{segThumb($("#cats"));segThumb($("#roleSeg"));segThumb($("#tnav"));});
segRO.observe(document.body);
const edge=el=>{if(!el)return;const m=el.scrollWidth-el.clientWidth;el.classList.toggle("fade-r",m>2&&el.scrollLeft<m-2);el.classList.toggle("fade-l",el.scrollLeft>2);};
for(const id of ["#cats","#tnav","#roleSeg"]){const el=$(id);if(el){el.addEventListener("scroll",()=>edge(el),{passive:true});new ResizeObserver(()=>edge(el)).observe(el);}}
addEventListener("hashchange",()=>setTimeout(()=>["#cats","#tnav","#roleSeg"].forEach(i=>edge($(i))),60));

addEventListener("claude:export",e=>e.detail.setRows("#list",T.map(t=>({"이름":t.n,"등급":TIERS[t.tier],"분류":t.cats.map(c=>CAT[c]?.l).join(", "),"형태":KINDS[t.k]||t.k,"하는 일":t.d,"이럴 때":t.w,"주의":t.c,"지원 에이전트":t.ag.join(", "),"설치":t.i.map(x=>x.l+": "+x.c).join("\n"),"사용":t.us.map(x=>x.l+": "+x.c).join("\n"),"공식 출처":t.u,"게시물":t.p.join(", ")}))));

fetch("data.json").then(r=>r.json()).then(d=>{
 UPD=d.updated||"";NEWFROM=d.newFrom||1;G0=d;T=d.tools;POSTS=d.posts;EXCL=d.excluded||[];G=d.guide||{};CRED=d.credits||[];BY=Object.fromEntries(T.map(t=>[t.id,t]));
 roll($("#s-n"),T.length);roll($("#s-p"),T.filter(t=>t.tier==="pick").length);roll($("#s-a"),AGS.filter(a=>T.some(t=>t.ag.includes(a))).length);roll($("#s-at"),d.atlasCount||630);
 renderLanding();renderHome();renderStack();renderCompare();renderPosts();renderTerms();
 route();
}).catch(err=>{console.error(err);$("#list").innerHTML='<p class="empty">도구 목록을 불러오지 못했어요. 페이지를 새로 고쳐 보세요.</p>';});
}

/* ===== post link inbox (db collection "inbox"): floating panel on every view ===== */
{
const $=s=>document.querySelector(s);
const fab=$("#fab"),box=$("#inbox"),ta=$("#ibText"),addB=$("#ibAdd"),msg=$("#ibMsg"),list=$("#ibList"),cnt=$("#ibCount"),det=$("#ibDetect"),fabn=$("#fabn"),sendB=$("#ibSend"),sendMsg=$("#ibSendMsg");
let db=null,items=[],readOnly=false,loaded=false,busy=false;
const norm=raw=>{let u=raw.replace(/&amp;/g,"&").trim().replace(/[),.\]>'"]+$/,"");if(!/^https:\/\/[^\s/]+\.[^\s/]+/i.test(u))return null;try{const x=new URL(u);
 if(/(^|\.)instagram\.com$/i.test(x.hostname)){const m=x.pathname.match(/^\/(?:[^/]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);if(!m)return null;const kind=m[1]==="p"?"p":"reel";return {url:`https://www.instagram.com/${kind}/${m[2]}/`,id:"ig-"+m[2],label:(kind==="p"?"게시물 ":"릴스 ")+m[2]};}
 x.hash="";const clean=x.toString();let h=5381;for(const c of clean)h=((h<<5)+h+c.charCodeAt(0))>>>0;return {url:clean,id:"u-"+h.toString(36),label:x.hostname.replace(/^www\./,"")+x.pathname.replace(/\/$/,"")};}catch{return null;}};
const parse=t=>{const out=[],seen=new Set();for(const w of t.split(/\s+/)){if(!w)continue;const n=norm(w);if(n&&!seen.has(n.id)){seen.add(n.id);out.push(n);}}return out.slice(0,30);};
const fmt=iso=>{const d=new Date(iso);return isNaN(d)?"":`${d.getMonth()+1}.${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;};
const render=()=>{
 const pend=items.filter(i=>i.status!=="done"),done=items.length-pend.length;
 cnt.textContent=items.length?`대기 ${pend.length} · 처리됨 ${done}`:"";
 fabn.hidden=!pend.length;fabn.textContent=pend.length;
 sendB.disabled=!pend.length;
 list.replaceChildren();
 if(!loaded){const li=document.createElement("li");li.className="ib-empty";li.textContent=db?"목록을 불러오는 중이에요…":"이 화면에서는 대기 목록을 쓸 수 없어요. 로그인한 상태로 페이지를 열어 주세요.";list.append(li);return;}
 if(!items.length){const li=document.createElement("li");li.className="ib-empty";li.textContent="아직 등록한 링크가 없어요.";list.append(li);return;}
 for(const it of items){
  const li=document.createElement("li");li.className="ib-it "+(it.status==="done"?"done":"pend");
  const a=document.createElement("a");a.textContent=it.label||it.url;if(/^https:\/\//.test(it.url)){a.href=it.url;a.target="_blank";a.rel="noopener";}
  const meta=document.createElement("small");meta.textContent=[fmt(it.added),it.status==="done"&&it.post?`게시물 ${it.post}번으로 반영`:"",it.note||""].filter(Boolean).join(" · ");
  const left=document.createElement("div");left.append(a,meta);
  const st=document.createElement("span");st.className="ib-st";st.textContent=it.status==="done"?"처리됨":"대기";
  li.append(left,st);
  if(it.status!=="done"&&!readOnly){const del=document.createElement("button");del.type="button";del.className="ib-del";del.setAttribute("aria-label","목록에서 빼기");del.textContent="✕";del.onclick=async()=>{del.disabled=true;try{await db.collection("inbox").doc(it.id).delete();}catch(e){del.disabled=false;msg.textContent="지우지 못했어요. 잠시 뒤 다시 해 주세요.";}};li.append(del);}
  list.append(li);}
};
const detect=()=>{const n=parse(ta.value).length;det.textContent=`링크 ${n}개`;addB.disabled=!n||busy||readOnly||!db;};
ta.addEventListener("input",detect);
addB.addEventListener("click",async()=>{
 const found=parse(ta.value);if(!found.length||!db)return;busy=true;detect();msg.textContent="추가하는 중이에요…";
 const have=new Set(items.map(i=>i.id));let added=0,dup=0;
 try{for(const f of found){if(have.has(f.id)){dup++;continue;}await db.collection("inbox").doc(f.id).set({url:f.url,label:f.label,added:new Date().toISOString(),status:"pending"});added++;}
  ta.value="";msg.textContent=added?`${added}개를 대기 목록에 넣었어요.`+(dup?` 이미 있던 ${dup}개는 건너뛰었어요.`:""):"모두 이미 목록에 있는 링크예요.";}
 catch(e){if(e&&e.code==="invalid_argument"){readOnly=true;msg.textContent="이 계정은 목록에 쓸 수 없어요. 페이지 주인에게 링크를 보내 주세요.";}else if(e&&e.code==="quota_exceeded"){msg.textContent="목록 저장 공간이 가득 찼어요. 처리된 링크를 지워 주세요.";}else msg.textContent=`${added}개까지 넣었고 나머지는 저장하지 못했어요. 다시 눌러 주세요.`;}
 busy=false;detect();render();});
let lastFocus=null;
const open=v=>{box.hidden=!v;fab.setAttribute("aria-expanded",String(v));document.body.classList.toggle("ib-open",v);if(v){lastFocus=document.activeElement;setTimeout(()=>ta.focus(),30);}else if(lastFocus)lastFocus.focus?.();};
fab.addEventListener("click",()=>open(box.hidden));
$("#inboxClose").addEventListener("click",()=>open(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!box.hidden)open(false);});
render();detect();
(window.claude?.use?.("db")||Promise.resolve(null)).then(d=>{db=d;if(!db){render();return;}
 const timer=setTimeout(()=>{if(!loaded){msg.textContent="대기 목록에 아직 연결하지 못했어요.";}},10000);
 db.collection("inbox").orderBy("added","desc").limit(200).onSnapshot(s=>{if(!s.metadata.fromCache)clearTimeout(timer);loaded=true;items=s.docs.map(x=>({id:x.id,...x.data()}));render();detect();},
  e=>{clearTimeout(timer);loaded=true;msg.textContent="대기 목록을 불러오지 못했어요.";render();});
 render();detect();}).catch(()=>{render();});
/* hand the queue to the viewer's own Claude (they confirm in their chat) */
(window.claude?.use?.("room")||Promise.resolve(null)).then(async room=>{
 const can=await room?.canSendToClaudeSession?.().catch(()=>"off");
 sendB.hidden=can!=="available";
 const deliver="userActivation" in MessageEvent.prototype?"send":"stage";
 sendB.onclick=()=>{sendMsg.textContent="";const n=items.filter(i=>i.status!=="done").length;
  room.sendToClaudeSession({request:"게시물 링크 대기 목록 처리",pending:n},{deliver})
   .then(()=>{sendMsg.textContent="채널을 확인해 주세요.";})
   .catch(()=>{sendMsg.textContent="Claude에게 전해지지 않았을 수 있어요. 채팅에서 말해 주세요.";});};
}).catch(()=>{});
}

/* ===== in-page preview of any UI Pattern Atlas pattern, built from the backed-up source (pv/) ===== */
{
const $=s=>document.querySelector(s);
const box=$("#pvbox"),frame=$("#pvframe"),ttl=$("#pvtitle"),sub=$("#pvsub"),st=$("#pvstate"),atl=$("#pvatlas");
let IDX=null,RT=null,CSS=null;const CAT={};let cur=null,lastFocus=null;
const txt=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.text();});
const esJS=t=>t.replace(/<\/script/gi,"<\\/script");
const items=()=>(window.__ATLAS&&window.__ATLAS.items)||[];
const close=()=>{box.hidden=true;document.body.classList.remove("pv-open");frame.removeAttribute("srcdoc");cur=null;lastFocus?.focus?.();};
const open=async slug=>{
 lastFocus=document.activeElement;cur=slug;box.hidden=false;document.body.classList.add("pv-open");
 const it=items().find(x=>x.slug===slug)||{};
 ttl.textContent=it.ko||slug;sub.textContent=[it.name,it.sum].filter(Boolean).join(" · ");
 atl.href="https://ui-pattern-atlas.pages.dev/"+(it.kind==="concept"?"concepts/":"patterns/")+encodeURIComponent(slug);
 st.textContent="예시를 불러오는 중이에요…";st.hidden=false;frame.removeAttribute("srcdoc");
 try{
  if(!IDX){IDX=JSON.parse(await txt("pv/index.json"));for(const [c,l] of Object.entries(IDX))for(const x of l)CAT[x]=c;}
  const c=CAT[slug];if(!c)throw new Error("missing");
  [RT,CSS]=await Promise.all([RT||txt("pv/runtime.js"),CSS||txt("pv/pv.css")]);
  const bundle=await txt("pv/c-"+c+".js");
  if(cur!==slug)return;
  frame.srcdoc=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/noto-serif-kr@5.3.2/index.css"><style>${CSS.replace(/<\/style/gi,"<\\/style")}</style></head><body><div id="stage"></div><script>${esJS(RT)}<\/script><script>${esJS(bundle)}<\/script><script>__PV.render(${JSON.stringify(slug)})<\/script></body></html>`;
 }catch(e){st.textContent="이 예시를 불러오지 못했어요. Atlas 링크로 볼 수 있어요.";}
};
addEventListener("message",e=>{if(e.source!==frame.contentWindow||!e.data||typeof e.data.pv!=="string")return;
 if(e.data.pv==="ready")st.hidden=true;else st.textContent=e.data.pv==="error"?"이 예시는 여기서 그리지 못했어요. Atlas 링크로 볼 수 있어요.":"예시를 찾지 못했어요.";});
document.addEventListener("click",e=>{const b=e.target.closest("[data-pv]");if(!b)return;const inner=e.target.closest("a,button,input,select,textarea");if(inner&&inner!==b&&b.contains(inner))return;e.preventDefault();open(b.dataset.pv);});
document.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const b=e.target.closest&&e.target.closest("[data-pv]");if(!b||e.target!==b)return;e.preventDefault();open(b.dataset.pv);});
$("#pvclose").addEventListener("click",close);
$("#pvscrim").addEventListener("click",close);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!box.hidden)close();});
document.querySelectorAll("#pvsize [data-w]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("#pvsize [data-w]").forEach(x=>x.setAttribute("aria-pressed",x===b));frame.style.width=b.dataset.w==="m"?"390px":"100%";}));
}
