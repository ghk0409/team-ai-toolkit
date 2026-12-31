/* Agent toolkit page. Tools and posts live in data.json; categories, tiers, layers and the glossary live in terms.json. */
{
/* categories, kinds, tiers, layers and the glossary come from terms.json (meta + terms); see applyTerms */
let CATS=[],CAT={},KINDS={},TIERS={},LAYERS=[],AREAS=[],AR={},GAREA={},GTP={},GKIND={},AREA=null,TOPIC=null,TSUB="",JUMP=null;
const AGS=["Claude Code","Codex","Gemini CLI","Cursor","GitHub Copilot","OpenCode","Windsurf"];
const AGSHORT={"Claude Code":"Claude Code","Codex":"Codex","Gemini CLI":"Gemini CLI","Cursor":"Cursor","GitHub Copilot":"Copilot","OpenCode":"OpenCode","Windsurf":"Windsurf","Claude.ai(앱)":"Claude 앱","여러 에이전트(skills CLI)":"skills CLI","모든 MCP 클라이언트":"MCP 공통","독립 실행(에이전트 무관)":"단독 실행"};
const DOMAINS=[["design","디자인"],["marketing","마케팅"],["office","문서·오피스"],["video","영상"]];
/* design term -> UI Pattern Atlas slug (https://ui-pattern-atlas.pages.dev/patterns/<slug>) */
let ATLAS={};
const atlasUrl=k=>ATLAS[k]?"https://ui-pattern-atlas.pages.dev/patterns/"+ATLAS[k]:"";
const STEPS=[
["다듬기","prompt-master","promptmaster","대충 쓴 한 줄 요청을 구체적인 요청문으로.","할 일 앱을 만들고 싶어. 이 요청을 코딩 에이전트에 줄 구체적인 프롬프트로 다듬어 줘.","#0866ff"],
["캐묻기","grill-me","mattpocock","만들기 전에 에이전트가 먼저 질문해요.","/grill-me 할 일 앱을 만들려고 해. 만들기 전에 필요한 걸 나한테 먼저 물어봐 줘.","#19c3a0"],
["지도 그리기","archify","archify","사용자·화면·저장·알림 덩어리로 구조도.","Use Archify to diagram this to-do app: users, screens, storage and notifications.","#e0a000"],
["나눠 만들기","Spec Kit","speckit","설계서 → 계획 → 할 일 목록으로 쪼개기.","/speckit-specify 할 일 앱: 목록·추가·완료 화면 3개, 기기에 저장, 마감 알림","#ff7a45"],
["확인하기","gstack","gstack","실제 브라우저로 띄워 확인하고 리뷰.","/review","#ff5c8a"]];
let TJ={meta:{},terms:[]},LISTS=[],PALS=[],TERMS=[],MOTION=[],CORE=[],LAYOUT=[],TRANS=[],TEXTFX=[],SAFETY=[],DIAG=[],DEMO_SLUGS=new Set();
const applyTerms=tj=>{
 const M=tj.meta,X=tj.terms,of=g=>X.filter(x=>x.group===g);
 CATS=M.cats.map(c=>[c.id,c.l,c.c||"#8e8e93"]);CAT=Object.fromEntries(CATS.map(c=>[c[0],{l:c[1],c:c[2]}]));
 KINDS=M.kinds;TIERS=M.tiers;AREAS=M.areas||[];AR=Object.fromEntries(AREAS.map(a=>[a.id,a]));GAREA=Object.fromEntries((M.groups||[]).map(g=>[g.group,g.areas||[]]));GTP=Object.fromEntries((M.groups||[]).map(g=>[g.group,g.tp||{}]));GKIND=Object.fromEntries((M.groups||[]).map(g=>[g.group,g.kind||"word"]));LAYERS=M.layers.map(l=>[l.id,l.l,l.d,l.c||"#8e8e93"]);
 ATLAS={};for(const x of X)if(x.atlas){ATLAS[x.key]=x.atlas;if(x.en)ATLAS[x.en]=x.atlas;}
 const LG=new Set((M.groups||[]).filter(g=>g.view==="list").map(g=>g.group)),DM=window.DEMOS||{};DEMO_SLUGS=new Set(X.filter(x=>x.atlas&&(!LG.has(x.group)||DM[x.key])).map(x=>x.atlas));
 const G=M.groups||[],gv=v=>G.filter(g=>g.view===v);
 TERMS=gv("table").map(g=>({t:g.group,p:g.post,cols:g.cols,rows:of(g.group).map(x=>[x.name,x.meaning,x.detail||"",x.prompt])}));
 const fx=n=>of(n).map(x=>[x.en,x.ko,x.meaning,x.key!==x.en?x.key:"",x.prompt]);
 LAYOUT=fx("화면 배치");TRANS=fx("화면 전환");TEXTFX=fx("글자 등장");
 CORE=of("자주 쓰는 화면").map(x=>[x.ko,x.en,x.meaning,x.prompt]);
 MOTION=gv("motion").map(g=>[g.sub,of(g.group).map(x=>[x.name,x.prompt])]);
 DIAG=of("정리 그림").map(x=>[x.name,x.meaning,x.prompt]);
 SAFETY=of("개발 안전 용어").map(x=>[x.ko,x.en,x.meaning,x.prompt,x.tools||[]]);
 TJ=tj;LISTS=gv("list").map(g=>({...g,items:of(g.group)}));PALS=gv("palette").map(g=>({...g,items:of(g.group)}));
};

/* glossary added from posts 25, 28, 29, 19. [key(en), ko, what it does, demo key] */
/* vibe-coding safety terms (post 19). [ko, en, meaning, check prompt, related tool ids] */



const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>/^https:\/\//.test(u||"")?u:"";
const ro=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c<0||c>11171||c%28===0||c%28===8?"로":"으로";};
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const CP=[];
const cpBtn=(text,cls="cp",label="복사")=>{CP.push(text);return `<button type="button" class="${cls}" data-c="${CP.length-1}">${esc(label)}</button>`;};
const risky=c=>/\|\s*(ba|z)?sh\b|\|\s*(iex|invoke-expression)\b|\b(iex|invoke-expression)\s*[("'$]/i.test(c);
const INV={ok:["ok","확인됨"],login:["","로그인 필요"],fail:["no","설치 안 됨"]};
const cmdHtml=x=>`<div class="cmd">${x.l?`<div class="l">${esc(x.l)}${INV[x.v]?`<span class="iv ${INV[x.v][0]}">${INV[x.v][1]}</span>`:""}</div>`:""}<div class="row2"><pre><code>${esc(x.c)}</code></pre>${cpBtn(x.c)}</div>${risky(x.c)?'<p class="caution">스크립트를 바로 실행하는 명령이에요. 공식 주소인지, 내용이 무엇인지 먼저 확인하세요.</p>':""}</div>`;
const starFmt=n=>n?`${n>=10000?(Math.round(n/1000)/10)+"만":n.toLocaleString("ko-KR")}`:"";
const initial=n=>{const m=n.match(/[A-Za-z0-9가-힣]/);return m?m[0].toUpperCase():"·";};
const inArea=t=>!AREA||(t.areas||[]).includes(AREA);
const gIn=name=>{if(!AREA)return true;if(name==="패턴 사전 전체")return AREA==="design";if(name==="앱 속 모션")return Object.keys(GAREA).some(k=>k.startsWith("앱 속 모션")&&GAREA[k].includes(AREA));return (GAREA[name]||[]).includes(AREA);};
const aHash=rest=>AREA?"#@"+AREA+(rest&&rest!=="home"?"/"+rest:""):"#"+(rest||"home");
const tierB=t=>`<span class="tier ${t}">${TIERS[t]}</span>`;
const colorOf=t=>CAT[t.cats[0]]?.c||"#8e8e93";
const ico=(t,cls="")=>`<span class="ico ${cls}" aria-hidden="true" style="--c:${colorOf(t)}">${esc(initial(t.n))}</span>`;
const CHEV='<svg class="chev" viewBox="0 0 8 13" aria-hidden="true"><path d="M1.5 1.5 6.5 6.5 1.5 11.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

let T=[],BY={},POSTS=[],EXCL=[],G={},CRED=[],state={cat:"all",kind:"all",tier:"all",ag:"all",q:"",vt:"list",role:0,dec:"dev"};
const wOpen=new Set(); /* categories whose folded 지켜보기 list is open, until reload */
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

const roll=(el,to)=>{const from=+el.dataset.v||0;el.dataset.v=to;if(reduce||from===to){el.textContent=to;return;}const t0=performance.now(),d=700;const f=t=>{if(+el.dataset.v!==to)return;const k=Math.min(1,Math.max(0,(t-t0)/d)),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(f);};requestAnimationFrame(f);};
/* segmented control thumb */
const segThumb=seg=>{if(!seg)return;const b=seg.querySelector('[aria-pressed="true"]'),th=seg.querySelector(".thumb");if(!b||!th)return;th.style.width=b.offsetWidth+"px";th.style.transform=`translateX(${b.offsetLeft-2}px)`;th.style.left="2px";};

/* tools */
const agChips=(t,max=3)=>{const hit=state.ag!=="all"?state.ag:null;const list=[...t.ag].sort((a,b)=>(a===hit?-1:b===hit?1:0));return `<div class="ags">${list.slice(0,max).map(a=>`<span class="ag${a===hit?" hit":""}">${esc(AGSHORT[a]||a)}</span>`).join("")}${list.length>max?`<span class="ag">+${list.length-max}</span>`:""}</div>`;};
const firstCmd=t=>t.i[0]?.c||t.us[0]?.c||"";
/* 켜 두면 드는 토큰: tokens.json (tools/token-cost가 매달 재요). 0과 안 잰 것을 꼭 나눠서 보여 줘요 */
let TK={tools:{}};
const tokOf=t=>TK.tools[t.id]||null,num=n=>n.toLocaleString("ko-KR"),TOKHI=2000;
const attaches=t=>["plugin","skill","mcp"].includes(t.k);
const tokTxt=(t,long)=>{const k=tokOf(t);if(!k)return attaches(t)?(long?"안 쟀어요":"토큰 안 잼"):"";if(!k.n)return k.h?(long?"0토큰 + 훅":"0 + 훅"):"0토큰";return (k.p==="max"?"최대 ":"")+num(k.n)+(k.p==="part"?"토큰~":"토큰");};
const tokB=t=>{const x=tokTxt(t),k=tokOf(t);return `<span class="tok${k&&k.n>=TOKHI?" hi":""}${k?"":" no"}"${x?` title="켜 두기만 해도 대화마다 드는 토큰"`:""}>${x}</span>`;};
const tokHtml=t=>{const k=tokOf(t);if(!k&&!attaches(t))return "";
 const d=k?k.d||TK.date:"",h=`<h5 id="tokres">켜 두면 대화마다 드는 토큰</h5><div class="scanres"><p class="scanhd"><span class="tier ${k?k.n>=TOKHI?"watch":k.n||!k.h?"use":"":""}">${tokTxt(t,true)}</span>${d?`<time datetime="${esc(d)}">${esc(d.replace(/-/g,"."))}</time>`:""}</p>`;
 if(!k)return h+`<p>${t.k==="mcp"?"MCP 서버라서 재지 못했어요. Claude Code는 처음에 기능 이름만 싣고, 자세한 설명은 쓸 때 불러와요.":"공개된 스킬 파일을 찾지 못해 재지 못했어요."}</p></div>`;
 const has=[k.s?`스킬 ${k.s}개`:"",k.a?`에이전트 ${k.a}개`:""].filter(Boolean).join(", "),ex=[k.h?"훅":"",k.m?`MCP 서버${k.m>1?` ${k.m}개`:""}`:""].filter(Boolean).join("·");
 return h+`<p>잰 것: ${esc(k.w)}${has?` (${has})`:""}.${k.p==="part"?" 묶음마다 달라요.":k.p==="max"?" 필요한 것만 고르면 훨씬 줄어요.":""}</p>${ex?`<p>${ex} 몫은 이 숫자에 빠져 있어요.${k.x&&k.h?` ${esc(k.x)}.`:""}</p>`:""}${k.x&&!k.h?`<p>${esc(k.x)}.</p>`:""}${k.n>=TOKHI?`<p>Claude Code는 대화 창이 20만 토큰인 모델에서 스킬 설명에 2,000토큰쯤만 써요. 넘치면 덜 쓰는 스킬의 설명부터 빠져서 덜 불려요.</p>`:""}<p class="foot">Claude Code(${esc(TK.cli||"")})가 알려 준 추정치예요. 스킬을 실제로 부르면 그 내용만큼 더 들어요.</p></div>`;};
const trow=t=>{const fc=firstCmd(t);return `<div class="row trow" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${esc(t.n)} 자세히" style="--c:${colorOf(t)}">${ico(t)}<div class="nm"><b>${esc(t.n)}</b><span>${esc(t.d)}</span></div>${agChips(t,2)}<span class="tt">${tierB(t.tier)}${RV[t.id]?`<span class="tok">후기 ${RV[t.id].length}</span>`:""}${tokB(t)}</span>${fc?cpBtn(fc,"rcp",t.i[0]?"설치 복사":"복사"):"<span></span>"}${CHEV}</div>`;};
const tile=(t,i)=>{const fc=firstCmd(t);return `<article class="tile" data-id="${esc(t.id)}" tabindex="0" role="button" aria-label="${esc(t.n)} 자세히" style="--c:${colorOf(t)};--i:${Math.min(i,18)}"><div class="hd">${ico(t)}<h4>${esc(t.n)}</h4><span class="tt">${tierB(t.tier)}${tokB(t)}</span></div><p>${esc(t.d)}</p>${agChips(t,4)}${fc?`<div class="q"><code>${esc(fc.split("\n")[0])}</code>${cpBtn(fc)}</div>`:""}</article>`;};
const tchip=id=>{const t=BY[id];if(!t)return "";return `<button type="button" class="tchip ${t.tier}" data-tool="${esc(id)}" style="--c:${colorOf(t)}"><i></i>${esc(t.n)}</button>`;};

const hasQ=(t,q)=>{
 const h=[t.n,t.d,t.s,t.a,t.id,t.w,t.cats.map(c=>CAT[c]?.l).join(" "),KINDS[t.k],t.ag.join(" "),TIERS[t.tier]].join(" ").toLowerCase();
 return q.toLowerCase().split(/\s+/).every(w=>h.includes(w));
};
const match=(t,skip)=>{
 if(skip!=="kind"&&state.kind!=="all"&&t.k!==state.kind)return false;
 if(skip!=="tier"&&state.tier!=="all"&&t.tier!==state.tier)return false;
 if(skip!=="ag"&&!agOK(t,state.ag))return false;
 if(skip!=="cat"&&state.cat!=="all"&&!t.cats.includes(state.cat))return false;
 if(!state.q)return inArea(t);
 return skip==="q"||hasQ(t,state.q);
};
/* Nearest search: used only when no tool holds every typed word, so short name searches stay exact.
   Text is cut into two-letter pieces and rare pieces count more; topics also carry everyday words (terms.json topics[].k). */
const JOSA=/(으로|에서|에게|까지|부터|처럼|보다|하고|이랑|한테|랑|은|는|이|가|을|를|로|에|와|과|도|만|의|요)$/;
const STOPW=/^(하고|싶어|싶어요|싶은데|싶다|해줘|줘|주세요|좀|있어|있을까|있나|없나|없을까|어떻게|어떡해|뭐|뭘|무슨|어떤|그냥|너무|자꾸|계속|우리|내가|제가|나|할|수|때|거|것|게|데|건|좋은|좋을까|추천|도구|방법|알려줘|만들고|만들어|to|the|a|an|my|our|i|we|is|are|for|of|in|and|it|with|that|how|need|want|some|can|me)$/;
const sWords=s=>String(s||"").normalize("NFKC").toLowerCase().split(/[^\p{L}\p{N}+#]+/u).filter(w=>w&&!STOPW.test(w)).map(w=>/[가-힣]{3,}/.test(w)?w.replace(JOSA,""):w);
const pairs=w=>Array.from({length:Math.max(0,w.length-1)},(_,i)=>w.slice(i,i+2));
const grams=w=>/[가-힣]/.test(w)?pairs(w):w.length>1?[w.replace(/(ing|ed|s)$/,"")]:[];
const bag=s=>new Set(sWords(s).flatMap(grams));
const makeIndex=docs=>{const df=new Map(),X=docs.map(d=>({id:d.id,f:d.f.map(([t,w])=>[bag(t),w])}));for(const x of X)for(const g of new Set(x.f.flatMap(([b])=>[...b])))df.set(g,(df.get(g)||0)+1);
 return q=>{const Q=[...bag(q)],idf=g=>Math.log(1+X.length/(df.get(g)||.5)),max=Q.reduce((a,g)=>a+idf(g),0)||1;return X.map(x=>({id:x.id,s:x.f.reduce((a,[b,w])=>a+w*Q.reduce((n,g)=>n+(b.has(g)?idf(g):0),0)/max,0)}));};};
/* spelling slips in a name: playright -> Playwright */
const dice=(a,b)=>{const A=pairs(a),B=pairs(b);return A.length&&B.length?2*A.filter(x=>B.includes(x)).length/(A.length+B.length):0;};
let NIX=null;
const nearIndex=()=>{if(NIX)return NIX;const dec={};for(const [q,m,alts] of G.decide)for(const id of [m,...alts])(dec[id]=dec[id]||[]).push(q);
 const tp=AREAS.flatMap(a=>(a.topics||[]).map(t=>({id:a.id+"."+t.id,a,t})));
 const inT=t=>Object.entries(t.tp||{}).map(([a,v])=>a+"."+v.split("/")[0]);
 return NIX={tp,inT,tools:makeIndex(T.map(t=>({id:t.id,f:[[t.n,2],[t.w,3],[t.d,2],[t.s,1],[(dec[t.id]||[]).join(" "),3]]}))),
  topics:makeIndex(tp.map(({id,t})=>({id,f:[[t.l+" "+t.d+" "+(t.subs||[]).map(s=>s.l).join(" "),3],[t.k,3]]})))};};
const near=(q,pool)=>{
 const I=nearIndex(),ts=new Map(I.tools(q).map(x=>[x.id,x.s])),ps=new Map(I.topics(q).map(x=>[x.id,x.s])),flat=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,""),nq=flat(q);
 const P=I.tp.map(p=>{const b=T.filter(t=>I.inT(t).includes(p.id)).map(t=>ts.get(t.id)).sort((x,y)=>y-x);return {...p,s:ps.get(p.id)+((b[0]||0)+(b[1]||0))/4};}).sort((x,y)=>y.s-x.s);
 const pm=new Map(P.map(x=>[x.id,x.s])),W={pick:1.15,use:1,watch:.85};
 const L=pool.map(t=>{const d=nq.length>3?Math.max(dice(nq,flat(t.n)),dice(nq,flat(t.id))):0;return {t,s:(ts.get(t.id)+.5*Math.max(0,...I.inT(t).map(k=>pm.get(k)||0)))*W[t.tier]+(d>=.6?6*d:0),slip:d>=.6};}).sort((x,y)=>y.s-x.s);
 const top=L[0]?.s||0;
 return {tools:L.filter(x=>x.s>=.25&&x.s>=top*.2).slice(0,6).map(x=>x.t),topics:L[0]?.slip?[]:P.filter(x=>x.s>=.12&&x.s>=P[0].s*.15).slice(0,3)};
};
const nearHtml=n=>{
 const tpc=n.topics.length?`<div class="grp"><h3>가까운 주제</h3></div><div class="nears">${n.topics.map(({a,t})=>`<a class="near" href="${topicHref(a.id,t.id)}" style="--c:${a.c||"#8e8e93"}"><small>${esc(a.l)}</small><b>${esc(t.l)}</b><span>${esc(t.d)}</span></a>`).join("")}</div>`:"";
 const tl=n.tools.length?`<div class="grp"><h3>가까운 도구</h3><span>${n.tools.length}</span></div>${state.vt==="grid"?`<div class="tiles">${n.tools.map(tile).join("")}</div>`:`<div class="group rise">${n.tools.map(trow).join("")}</div>`}`:"";
 return tpc||tl?tpc+tl:`<p class="empty">비슷한 도구도 찾지 못했어요. 다른 말로 찾거나 영역에서 골라 보세요.</p><div class="nears">${AREAS.map(a=>`<a class="near" href="#@${a.id}" style="--c:${a.c||"#8e8e93"}"><b>${esc(a.l)}</b><span>${esc(a.d||"")}</span></a>`).join("")}</div>`;
};
const tierRank={pick:0,use:1,watch:2};
const sortT=a=>a.sort((x,y)=>tierRank[x.tier]-tierRank[y.tier]);
const renderChips=()=>{
 const pool=T.filter(t=>match(t,"cat")),nq=state.q&&!T.some(t=>hasQ(t,state.q)); /* nearest results have no counts per category */
 const cs=CATS.filter(([k])=>!AREA||state.q||pool.some(t=>t.cats.includes(k)));
 $("#cats").innerHTML='<span class="thumb"></span>'+[["all",AREA&&!state.q?AR[AREA].l+" 전체":"전체",""],...cs].map(([k,l,c])=>{const n=k==="all"?pool.length:pool.filter(t=>t.cats.includes(k)).length;return `<button type="button" data-cat="${k}" aria-pressed="${state.cat===k}">${c?`<i style="background:${c}"></i>`:""}${l}${nq?"":`<small>${n}</small>`}</button>`;}).join("");
 const ks=["all",...Object.keys(KINDS).filter(k=>T.some(t=>t.k===k))];
 $("#kind").innerHTML=ks.map(k=>`<option value="${k}"${state.kind===k?" selected":""}>${k==="all"?"모든 형태":KINDS[k]}</option>`).join("");
 $("#tierSel").innerHTML=["all","pick","use","watch"].map(k=>`<option value="${k}"${state.tier===k?" selected":""}>${k==="all"?"모든 등급":TIERS[k]+(nq?"":" "+T.filter(t=>t.tier===k&&match(t,"tier")).length)}</option>`).join("");
 $("#agSel").innerHTML=["all",...AGS].map(k=>`<option value="${k}"${state.ag===k?" selected":""}>${k==="all"?"모든 에이전트":k}</option>`).join("");
 document.querySelectorAll("[data-vt]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.vt===state.vt));
 requestAnimationFrame(()=>segThumb($("#cats")));
};
const render=()=>{
 /* no tool holds these words at all (not just hidden by a filter): show the nearest topics and tools */
 let vis=T.filter(t=>match(t)),nr=null;
 if(state.q&&!vis.length&&!T.some(t=>hasQ(t,state.q))){nr=near(state.q,T.filter(t=>match(t,"q")));vis=nr.tools;}
 const cnt=$("#count"),nw=vis.filter(t=>t.tier==="watch").length;cnt.innerHTML=`<b data-v="${cnt.querySelector("b")?.dataset.v||0}">0</b>개${!state.q&&state.tier==="all"&&nw&&nw<vis.length?` <small>지켜보기 ${nw}개 포함</small>`:""}`;roll(cnt.querySelector("b"),vis.length);
 $("#agnote").textContent=state.ag!=="all"?`${state.ag}: README가 이름을 밝힌 도구와, 모든 MCP 클라이언트·skills CLI로 쓸 수 있는 도구를 함께 보여 줘요.`:"";
 {const hs=insHits(state.q),qi=$("#qins");qi.hidden=!hs.length;qi.innerHTML=hs.length?`<b>인사이트에서도 찾았어요</b>${hs.map(x=>`<a href="${aHash("insights")}" data-ins="${esc(x.id)}">${esc(x.title)}</a>`).join("")}`:"";}
 const qn=$("#qnote");qn.hidden=!state.q;qn.textContent=nr?`"${state.q}"이라는 글자가 그대로 들어간 도구는 없어요.${nr.tools.length||nr.topics.length?" 대신 가까운 것을 골랐어요. 안 맞을 수도 있어요.":""}`:state.q?`${AREA?"모든 영역":"전체"}${state.cat!=="all"&&CAT[state.cat]?`의 ${CAT[state.cat].l} 분류`:state.cat==="all"&&!AREA?" 분류":""}에서 "${state.q}" 검색 결과예요. 검색어를 지우면 ${AREA?AR[AREA].l+" 영역으로":"고른 분류로"} 돌아가요.`:"";
 let i=0;
 const cells=g=>state.vt==="grid"?`<div class="tiles">${g.map(t=>tile(t,i++)).join("")}</div>`:`<div class="group rise">${g.map(trow).join("")}</div>`;
 /* 지켜보기 tools fold under each category; a search, a chosen grade, or a category with nothing else shows them as they are */
 const body=(g,k)=>{const w=g.filter(t=>t.tier==="watch"),m=g.filter(t=>t.tier!=="watch");
  if(state.q||state.tier!=="all"||!w.length||!m.length)return cells(g);
  return `${cells(m)}<details class="wfold" data-wf="${k}"${wOpen.has(k)?" open":""}><summary><span class="wo">지켜보기 ${w.length}개 더 보기</span><span class="wc">지켜보기 ${w.length}개 접기</span></summary>${cells(w)}</details>`;};
 if(nr)$("#list").innerHTML=nearHtml(nr);
 else if(!vis.length)$("#list").innerHTML='<p class="empty">조건에 맞는 도구가 없어요. 등급·에이전트·검색어를 바꿔 보세요.</p>';
 else if(state.cat==="all")$("#list").innerHTML=CATS.map(([k,l,c])=>{const g=sortT(vis.filter(t=>t.cats[0]===k)),x=vis.filter(t=>t.cats[0]!==k&&t.cats.includes(k)).length;if(!g.length&&!x)return "";const more=x?`<button type="button" class="grpmore" data-gcat="${k}">${g.length?`다른 분류에 ${x}개 더`:`다른 분류에 ${x}개 있어요`}</button>`:"";return g.length?`<div class="grp"><i style="background:${c}"></i><h3>${l}</h3><span>${g.length}</span>${more}</div>${body(g,k)}`:`<div class="grp thin"><i style="background:${c}"></i><h3>${l}</h3><span>0</span>${more}</div>`;}).join("");
 else $("#list").innerHTML=body(sortT(vis),state.cat);
 net.highlight(state.cat,vis);
};

/* drawer (sheet) */
let lastFocus=null;
const XV="20261223a";let XP=null;
const loadEx=()=>XP||(XP=Promise.all([
 fetch("ex/examples.json?v="+XV).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();}),
 new Promise((res,rej)=>{if(window.XR)return res();const l=document.createElement("link");l.rel="stylesheet";l.href="ex/ex.css?v="+XV;document.head.appendChild(l);const s=document.createElement("script");s.src="ex/ex.js?v="+XV;s.onload=res;s.onerror=rej;document.head.appendChild(s);})
]).then(([j])=>j).catch(e=>{XP=null;throw e;}));
const SEC={ok:["pick","의심스러운 점 없음"],warn:["watch","확인할 점 있음"],none:["","점검 안 함"]};
const secHtml=s=>{if(!s||!SEC[s.r])return "";const [c,l]=SEC[s.r];return `<h5>보안 점검</h5><div class="scanres"><p class="scanhd"><span class="tier ${c}">${l}</span>${s.d?`<time datetime="${esc(s.d)}">${esc(s.d.replace(/-/g,"."))}</time>`:""}</p>${s.t?`<p>${esc(s.t)}</p>`:""}${s.r==="none"?"":`<p class="foot">공개된 코드를 훑어본 결과예요. 안전을 보장하지는 않아요.</p>`}</div>`;};
/* 설치 시험: data.json의 ins(결과·날짜·한 줄)와 installCheck(시험한 컴퓨터) */
const ICK={ok:["pick","설치 확인됨"],login:["use","설치 확인됨 · 로그인 필요"],fail:["watch","설치 안 됨"],skip:["","설치 명령 없음"]};
const insHtml=s=>{if(!s||!ICK[s.r])return "";const [c,l]=ICK[s.r],e=(G0||{}).installCheck||{};return `<h5 id="insres" tabindex="-1">설치 시험</h5><div class="scanres"><p class="scanhd"><span class="tier ${c}">${l}</span>${s.r==="skip"?"":`<time datetime="${esc(s.d)}">${esc(s.d.replace(/-/g,"."))}</time>`}</p>${s.t?`<p>${esc(s.t)}</p>`:""}${s.r==="skip"?"":`<p class="foot">${esc(s.os||e.os)}에 새로 설치해 본 결과예요. 지금 보는 컴퓨터에 깔려 있다는 뜻은 아니고, ${s.os?"다른 환경":"Mac이나 Windows"}에서는 다를 수 있어요.</p>`}</div>`;};
const openTool=(id,push=true)=>{
 const t=BY[id];if(!t)return;
 lastFocus=document.activeElement;
 const u=safeUrl(t.u),src=safeUrl(t.src);
 const kv=[["형태",KINDS[t.k]||t.k],["분류",t.cats.map(k=>CAT[k]?.l).join(", ")],["별",t.st?starFmt(t.st)+" (대략)":""],["라이선스",t.li],["필요",t.rq],["확인한 날",t.ck?.replace(/^(\d+)-0?(\d+)-0?(\d+)$/,"$1년 $2월 $3일")]].filter(r=>r[1]);
 const d=$("#drawer");
 d.innerHTML=`<div class="grab"></div><div class="dhd"><button type="button" class="x" id="dx" aria-label="닫기">×</button>${ico(t,"lg")}<h3 id="d-title">${esc(t.n)}</h3><div class="tags">${tierB(t.tier)}${t.ins&&t.ins.r!=="skip"&&ICK[t.ins.r]?`<button type="button" class="insb ${t.ins.r}" id="insb">${ICK[t.ins.r][1]} · ${esc(t.ins.d.replace(/-/g,"."))}</button>`:""}${tokOf(t)?`<button type="button" class="insb" id="tokb">${tokTxt(t,true)}</button>`:""}${canSet(t)?setBtn(id):""}</div><p>${esc(t.d)}</p></div>
 <div class="dbody">
 <section class="xv" id="xv" aria-label="적용 예시"><p class="xsub">예시를 불러오는 중이에요…</p></section>
 <div class="why"><b>이럴 때 고르세요</b><p>${esc(t.w)}</p>${t.c||(t.mn&&t.mw)?`<b style="margin-top:10px">주의</b>`:""}${t.c?`<p class="cw">${esc(t.c)}</p>`:""}${t.mn&&t.mw?`<p class="cw" style="margin-top:6px">${esc(t.mn)}</p>`:""}${t.mn&&!t.mw?`<b style="margin-top:10px">유지 관리</b><p>${esc(t.mn)}</p>`:""}</div>
 ${rvHtml(id)}
 ${insHtml(t.ins)}
 ${tokHtml(t)}
 ${secHtml(t.sec)}
 ${t.alt.length?`<h5>대안·비슷한 도구</h5><div class="chips">${t.alt.map(tchip).join("")}</div>`:""}
 <h5>지원 에이전트 (공식 README 기준)</h5>${t.ag.length?`<div class="ags">${t.ag.map(a=>`<span class="ag">${esc(AGSHORT[a]||a)}</span>`).join("")}</div>`:"<p>확인하지 못했어요</p>"}
 ${t.agb?`<p class="foot" style="margin-top:6px">${esc(t.agb)}</p>`:""}
 ${t.i.length?`<h5>설치</h5>${t.i.map(cmdHtml).join("")}`:""}
 ${t.us.length?`<h5>${t.k==="site"?"쓰는 법":"사용"}</h5>${t.us.map(cmdHtml).join("")}`:""}
 <h5>정보</h5><dl class="kv">${kv.map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join("")}</dl>
 ${t.nt?`<h5>참고</h5><p style="color:var(--label2);font-size:15px">${esc(t.nt)}</p>`:""}
 <h5>링크</h5><div class="dlinks">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${u.includes("github.com")?"공식 저장소":"공식 사이트"} ↗</a>`:""}${src&&src!==u?`<a href="${esc(src)}" target="_blank" rel="noopener">확인한 문서 ↗</a>`:""}${cpBtn(toolLink(id),"rcp","이 도구 링크 복사")}</div>
 </div>`;
 $("#scrim").classList.add("on");d.classList.add("on");d.querySelector(".dbody").scrollTop=0;
 d.dataset.tid=id;const xv=d.querySelector("#xv");
 loadEx().then(j=>{if(xv.isConnected&&d.dataset.tid===id)window.XR.render(xv,t,j.tools[id],j.base);}).catch(()=>{if(xv.isConnected)xv.remove();});
 setTimeout(()=>$("#dx")?.focus(),60);
 if(push)try{if(!THASH.test(location.hash))backHash=location.hash||"#home";history.replaceState(history.state,"",aHash("t-"+id));}catch(e){}
};
/* 도구를 열면 어느 화면에서든 주소가 그 도구 것으로 바뀌고, 닫으면 돌아와요 */
const THASH=/^#(@[a-z]+\/)?t-/;let backHash=null;
const toolLink=id=>(/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname)?location.origin+location.pathname:"https://toolkit.weissflow.dev/")+"#t-"+id;
const closeTool=quiet=>{const was=$("#drawer").classList.contains("on");$("#drawer").classList.remove("on");$("#scrim").classList.remove("on");const back=backHash;backHash=null;if(quiet===true||!was)return;if(THASH.test(location.hash))try{history.replaceState(history.state,"",back||aHash(state.cat));}catch(e){}lastFocus?.focus?.();};
$("#scrim").addEventListener("click",()=>closeTool());
document.addEventListener("click",e=>{const j=e.target.closest("[data-jumpto]");if(j)JUMP=j.dataset.jumpto;document.querySelectorAll(".nmore[open]").forEach(d=>{if(!d.contains(e.target)||e.target.closest(".nmenu a"))d.open=false;});});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".nmore[open]").forEach(d=>{d.open=false;d.querySelector("summary").focus();});});
$("#drawer").addEventListener("click",e=>{if(e.target.closest("#dx"))closeTool();if(e.target.closest("#tokb"))$("#tokres").scrollIntoView({block:"start",behavior:reduce?"auto":"smooth"});const sb=e.target.closest("[data-set]");if(sb){setTog(sb.dataset.set);sb.outerHTML=setBtn(sb.dataset.set);}if(e.target.closest("#insb")){const h=$("#insres");h.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});h.focus({preventScroll:true});}});
addEventListener("keydown",e=>{
 if(e.key==="Escape"&&$("#drawer").classList.contains("on"))closeTool();
 if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$("#q").focus();}
});
$("#list").addEventListener("click",e=>{const c=e.target.closest(".trow,.tile");if(c)openTool(c.dataset.id);});
$("#list").addEventListener("toggle",e=>{const k=e.target.dataset?.wf;if(k)wOpen[e.target.open?"add":"delete"](k);},true);

/* 팀원 후기: reviews.json. 보낸 글은 이슈에 "후기 공개" 라벨이 붙어야 실려요 (tools/reviews) */
let RV={};
const RVK={keep:"계속 쓰고 있어요",some:"가끔 써요",stop:"안 맞아서 그만 썼어요"},RVMAX=120,RVURL="https://github.com/ghk0409/team-ai-toolkit/issues/new";
const rvHtml=id=>{const L=RV[id]||[];return `<section class="rv" id="rv"><h5>팀원 후기${L.length?` ${L.length}`:""}</h5>${L.length?`<ul>${L.map(r=>`<li><p>${esc(r.x)}</p><span>${[RVK[r.k],r.by,r.d&&r.d.replace(/-/g,".")].filter(Boolean).map(esc).join(" · ")}</span></li>`).join("")}</ul>`:`<p class="foot">아직 후기가 없어요. 써 보셨다면 한 줄 남겨 주세요.</p>`}<button type="button" class="insb set" id="rvopen" aria-expanded="false" aria-controls="rvf">한 줄 남기기</button>
 <form id="rvf" hidden><fieldset><legend>써 본 결과</legend>${Object.entries(RVK).map(([k,l])=>`<label><input type="radio" name="k" value="${k}"><span>${l}</span></label>`).join("")}</fieldset>
 <label class="rvl" for="rvx">한 줄 후기<em id="rvn">0/${RVMAX}</em></label><textarea id="rvx" rows="2" maxlength="${RVMAX}" placeholder="어떤 일에 썼고 어땠는지 적어 주세요"></textarea>
 <label class="rvl" for="rvb">이름이나 별명 (안 적어도 돼요)</label><input id="rvb" maxlength="20" autocomplete="off">
 <p class="rvw">누구나 보는 공개 사이트에 실려요. 회사나 고객 이름, 아직 공개하지 않은 일은 적지 마세요. 관리자가 확인한 뒤에 올라가요.</p>
 <div class="rva"><button type="submit" class="btn sm pri" value="copy">복사해서 보내기</button><button type="submit" class="btn sm" value="gh">GitHub로 보내기 ↗</button></div>
 <p class="foot">복사는 계정이 필요 없어요. 툴킷 관리자에게 메신저로 보내 주세요. GitHub는 로그인이 필요하고, 보내는 순간 이슈 글과 계정 이름이 공개돼요.</p><p class="rvm" id="rvm" role="status"></p></form></section>`;};
const rvText=(t,f)=>`### 도구\n\n${t.n} (${t.id})\n\n### 써 본 결과\n\n${RVK[f.k]}\n\n### 한 줄 후기\n\n${f.x}\n\n### 이름\n\n${f.by}`;
$("#drawer").addEventListener("click",e=>{const b=e.target.closest("#rvopen");if(!b)return;const f=$("#rvf"),on=f.hidden;f.hidden=!on;b.setAttribute("aria-expanded",on);b.textContent=on?"접기":"한 줄 남기기";if(on)f.querySelector("input").focus();});
$("#drawer").addEventListener("input",e=>{if(e.target.id==="rvx")$("#rvn").textContent=`${e.target.value.length}/${RVMAX}`;});
$("#drawer").addEventListener("submit",async e=>{
 if(e.target.id!=="rvf")return;e.preventDefault();
 const t=BY[$("#drawer").dataset.tid],m=$("#rvm"),f={k:e.target.querySelector("[name=k]:checked")?.value,x:$("#rvx").value.replace(/\s+/g," ").trim(),by:$("#rvb").value.replace(/\s+/g," ").trim()};
 const say=(s,bad)=>{m.textContent=s;m.classList.toggle("bad",!!bad);};
 if(!f.k){say("써 본 결과를 골라 주세요.",true);e.target.querySelector("[name=k]").focus();return;}
 if(f.x.length<5){say("한 줄 후기를 5자 이상 적어 주세요.",true);$("#rvx").focus();return;}
 if(/https?:|www\.|\S+@\S+\.\S+|\d{2,4}[-. ]\d{3,4}[-. ]\d{4}/i.test(f.x+" "+f.by)){say("링크, 메일 주소, 전화번호는 빼 주세요.",true);$("#rvx").focus();return;}
 const text=rvText(t,f);
 if(e.submitter?.value==="gh"){window.open(RVURL+"?"+new URLSearchParams({title:"후기: "+t.n,body:text}),"_blank","noopener");say("새 창에서 내용을 확인하고 보내 주세요.");return;}
 try{await navigator.clipboard.writeText(text);say("복사했어요. 툴킷 관리자에게 보내 주세요.");}
 catch(_){const x=document.createElement("textarea");x.value=text;x.readOnly=true;x.rows=6;m.replaceChildren("자동으로 복사하지 못했어요. 아래 글을 직접 복사해 주세요.",x);x.select();}
});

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
 const nTerms=TJ.terms.length;
 const cc=c=>T.filter(t=>t.cats.includes(c)).length;
 const rows=[
  ["#all","에이전트 도구","Claude Code, Codex, Gemini CLI, Cursor에 붙이는 스킬·플러그인·MCP. 분류를 누르면 바로 그 목록으로 가요.",tools.length,"#007aff",`<div class="ixcats">${CATS.filter(c=>c[0]!=="apps").map(([k,l,c])=>`<a href="#${k}" style="--c:${c}"><i></i>${esc(l)}<small>${cc(k)}</small></a>`).join("")}</div>`],
  ["#apps","오픈소스 앱","에이전트 밖에서 팀이 바로 쓰는 앱. Notion, Loom, Intercom 같은 유료 툴 대신 쓰는 것들이에요.",apps.length,"#00a693",`<div class="ixapps">${apps.slice(0,8).map(t=>`<span data-tool="${esc(t.id)}">${esc(t.n.replace(/ \(.*\)$/,""))}</span>`).join("")}</div>`],
  ["#terms","용어 사전","\"깔끔하게\" 대신 정확한 이름으로 시키기. 화면 배치·전환·모션·개발 안전 용어와 UI 패턴 "+((G0&&G0.atlasCount)||630)+"개.",nTerms,"#ff2d55",`<div class="ixdemo">${live("Sliding indicator")}${live("Typewriter")}${live("Push")}</div>`],
  ["#stack","스택 구조","작업 방식부터 운영까지 층으로 나눈 도구 지도와, 기획부터 검증까지 5단계.",LAYERS.length,"#5856d6",`<div class="ixstack">${LAYERS.map(([k,l,,c],i)=>`<i style="--c:${c};--w:${30+((i*37)%60)}%;--i:${i}" title="${esc(l)}"></i>`).join("")}</div>`],
  ["#compare","비교","역할이 겹치는 도구끼리 묶고, 묶음마다 고르는 기준을 한 줄로.",G.compare.length,"#ff9500",`<div class="ixcmp">${G.compare.slice(0,6).map(g=>`<span>${esc(g[0])}</span>`).join("")}</div>`],
  ["#mcp","MCP 연결","이 툴킷을 에이전트에 연결해 대화 중에 바로 꺼내 쓰기. 한 줄 설치, 기능 3가지, 물어보는 예시.",3,"#34c759",`<p class="ixnote">claude mcp add team-toolkit … 한 줄이면 돼요</p>`],
  ["#posts","선정 기준","등급을 매긴 기준, 뺀 도구와 그 이유, 참고한 자료.",EXCL.length,"#8e8e93",`<p class="ixnote">뺀 항목 ${EXCL.length}개 · ${esc(UPD)} 갱신</p>`]];
 $("#idx").innerHTML=rows.map(([h,t,d,n,c,pv],i)=>`<li class="ix" style="--c:${c};--i:${i}"><a class="ixa" href="${h}"><span class="no">${String(i+1).padStart(2,"0")}</span><span class="ixt"><b>${esc(t)}</b><span>${esc(d)}</span></span><span class="ixn" data-n="${n}">${n}</span><span class="arr" aria-hidden="true">→</span></a><div class="ixp">${pv}</div></li>`).join("");
 document.querySelectorAll("#idx .ix").forEach(el=>ixio.observe(el));
 document.querySelectorAll("#idx .dm").forEach(el=>dmio.observe(el));
 const tk=sortT([...T]).slice(0,40).map(t=>`<span data-tool="${esc(t.id)}" style="--c:${colorOf(t)}"><i></i>${esc(t.n)}</span>`).join("");
 $("#ticker").innerHTML=tk+tk;
 const newest=T.filter(t=>t.added===UPD||t.p.some(p=>p>=NEWFROM)).sort((a,b)=>Math.max(...b.p,0)-Math.max(...a.p,0)||tierRank[a.tier]-tierRank[b.tier]);
 $("#newsub").textContent=`${updTxt()} 업데이트에서 새로 들어오거나 다시 확인한 도구 ${newest.length}개예요.`;
 $("#newlist").innerHTML=newest.slice(0,10).map(trow).join("")+(newest.length>10?`<a class="row more2" href="#all">나머지 ${newest.length-10}개는 도구 화면에서 보기 ›</a>`:"");
 $("#upd").textContent=UPD.replace(/^(\d+)-(\d+)-(\d+)$/,(m,y,mo,d)=>`${y}.${+mo}.${+d}`);
 
};
$("#newlist").addEventListener("click",e=>{if(e.target.closest(".cp,.rcp,a"))return;const c=e.target.closest(".trow");if(c)openTool(c.dataset.id);});
document.addEventListener("click",e=>{const a=e.target.closest("[data-scroll]");if(a){e.preventDefault();document.getElementById(a.dataset.scroll)?.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});}});
document.addEventListener("pointermove",e=>{const r=e.target.closest&&e.target.closest(".ix");if(!r)return;const b=r.getBoundingClientRect();r.style.setProperty("--mx",(e.clientX-b.left)+"px");r.style.setProperty("--my",(e.clientY-b.top)+"px");},{passive:true});
/* one command for the whole base stack: lib/setup.mjs in the MCP repo */
const SETUP="npx -y github:ghk0409/team-ai-toolkit-mcp setup";
const out=(u,l)=>`<a href="${u}" target="_blank" rel="noopener">${l}</a>`;
const ONEGO=`<h3 class="t2">한 번에 설치하기</h3>
 <p class="sub">터미널에 붙여 넣으면 무엇을 설치할지 먼저 보여 주고 물어봐요. 이미 있는 도구는 그대로 둬요. Claude Code용이에요.</p>
 ${cmdHtml({c:SETUP})}
 <ul class="crit">
  <li><b>설치 뒤 로그인</b><span>code-review는 ${out("https://cli.github.com","GitHub CLI")}를 깔고 <code>gh auth login</code>을 실행해요. GitHub MCP는 ${out("https://github.com/settings/personal-access-tokens/new","토큰을 만들어")} 환경 변수 <code>GITHUB_PERSONAL_ACCESS_TOKEN</code>에 넣어요. 나머지는 바로 쓸 수 있어요.</span></li>
 </ul>
 <details><summary>저절로 도는 것, 되돌리기, 다른 에이전트</summary><ul class="crit">
  <li><b>저절로 도는 것</b><span>Superpowers는 대화를 시작할 때, security-guidance는 파일을 고칠 때와 답이 끝날 때 훅이 돌아요. security-guidance의 AI 검토는 사용량이 들어요.</span></li>
  <li><b>설치하지 않는 것</b><span>ccusage는 쓸 때마다 <code>npx ccusage@latest</code>로 바로 실행해요.</span></li>
  <li><b>예제 스킬</b><span>Anthropic Skills는 문서 스킬만 깔아요. 2026-12-30 전에 이 명령을 썼다면 예제 묶음이 남아 있어요. 안 쓰면 <code>claude plugin uninstall example-skills@anthropic-agent-skills</code>로 빼요. 대화마다 1,000토큰쯤 줄어요.</span></li>
  <li><b>되돌리기</b><span>끝에 <code>--remove</code>를 붙이면 이 명령이 설치한 것만 지워요.</span></li>
  <li><b>Codex 등</b><span>아래 타일을 눌러 하나씩 설치해요. Codex에서는 Superpowers, Context7, Playwright MCP, GitHub MCP, ccusage를 쓸 수 있어요.</span></li>
  <li><b>시험한 곳</b><span>2026-12-30에 빈 Linux와 Mac에서 설치, 다시 실행, 되돌리기를 돌려 봤어요. Windows에서는 설치와 되돌리기는 됐지만 security-guidance의 시작 훅이 오류로 끝난 적이 있어요. 로그인한 뒤의 기능은 못 봤어요.</span></li>
 </ul></details>`;
/* 상황이 늘어도 한 번에 한 영역만 보여 줘요. 줄의 다섯 번째 값이 영역이에요 */
const renderDecide=()=>{
 const n=a=>G.decide.filter(r=>r[4]===a).length;
 $("#decSeg").innerHTML='<span class="thumb"></span>'+AREAS.filter(a=>n(a.id)).map(a=>`<button type="button" data-dec="${a.id}" aria-pressed="${a.id===state.dec}"><i style="background:${a.c}"></i>${esc(a.l)}<small>${n(a.id)}</small></button>`).join("");
 $("#decide").innerHTML=G.decide.filter(r=>r[4]===state.dec).map(qaRow).join("");
 requestAnimationFrame(()=>segThumb($("#decSeg")));
};
$("#decSeg").addEventListener("click",e=>{const b=e.target.closest("[data-dec]");if(!b)return;state.dec=b.dataset.dec;renderDecide();$(`#decSeg [data-dec="${state.dec}"]`).focus({preventScroll:true});});
const renderHome=()=>{
 renderDecide();
 $("#onego").innerHTML=ONEGO;
 $("#base").innerHTML=`<div class="bt intro"><div class="big">${G.base.length}</div><div><h3 style="font-size:24px;margin:0 0 8px">누구나 먼저 깔아 둘 것</h3><p>지원 에이전트가 넓고, 공식이거나 널리 쓰이고, 설치가 단순한 것으로 골랐어요. 타일을 누르면 설치 명령이 열려요.</p></div></div>`+
  G.base.map((id,i)=>{const t=BY[id];return `<div class="bt rise" style="--c:${colorOf(t)};--i:${i+2}" data-tool="${esc(id)}" tabindex="0" role="button">${ico(t)}<h3>${esc(t.n)}</h3><p>${esc(t.w)}</p></div>`;}).join("");
 renderRole();
 $("#prin").innerHTML=G.principles.map(([h,p])=>`<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join("");
};
$("#roleSeg").addEventListener("click",e=>{const b=e.target.closest("[data-role]");if(!b)return;state.role=+b.dataset.role;renderRole();});

/* stack */
const renderStack=()=>{
 const byLayer=l=>sortT(T.filter(t=>t.layer===l&&inArea(t)));
 $("#layers").innerHTML=LAYERS.map(([k,l,desc,c])=>{
  let body;
  if(AREA&&(k==="domain"?!DOMAINS.some(([d])=>byLayer(d).length):!byLayer(k).length))return "";
  if(k==="domain")body=DOMAINS.filter(([d])=>byLayer(d).length).map(([d,dl])=>`<p class="s2">${dl}</p><div class="chips">${byLayer(d).map(t=>tchip(t.id)).join("")}</div>`).join("");
  else if(k==="local")body=`<p class="s2">에이전트 본체 (이 페이지의 도구들이 붙는 곳)</p><div class="chips">${AGS.map(a=>`<span class="ag" style="font-size:13.5px;padding:5px 11px;border-radius:999px">${a}</span>`).join("")}</div><p class="s2">로컬 모델 실행</p><div class="chips">${byLayer("local").map(t=>tchip(t.id)).join("")}</div>`;
  else body=`<div class="chips">${byLayer(k).map(t=>tchip(t.id)).join("")}</div>`;
  return `<div class="lyr" style="--lc:${c}"><div><h3><i></i>${l}</h3><p>${desc}</p></div><div>${body}</div></div>`;}).join("");
 $("#stepsec").hidden=!!AREA&&!["plan","dev","ai"].includes(AREA);
 $("#steps").innerHTML=STEPS.map(([h,tool,id,p,ex,c],i)=>`<li style="--c:${c}"><div class="n">${i+1}</div><h3>${esc(h)}</h3><p><a href="#" data-tool="${id}">${esc(tool)}</a> · ${esc(p)}</p>${cmdHtml({l:"예시 요청",c:ex})}</li>`).join("");
};

/* compare */
const renderCompare=()=>{
 const gs=G.compare.map((g,i)=>[...g,i]).filter(g=>!AREA||g[2].some(id=>BY[id]&&inArea(BY[id])));
 $("#cmpnav").innerHTML=gs.map(([h,,ids,i])=>`<a href="#compare" data-scroll="cmp-${i}">${esc(h)}<span>${ids.length}</span></a>`).join("");
 $("#cmp").innerHTML=gs.map(([h,verdict,ids,i])=>{
  /* 앱이나 사이트끼리 비교할 때는 토큰·에이전트 칸이 비어서, 대신 라이선스를 보여 줘요 */
  const L=ids.map(id=>BY[id]).filter(Boolean),plug=L.some(attaches);
  return `<div class="cmpg" id="cmp-${i}"><h2>${esc(h)}</h2><p class="verdict">${esc(verdict)}</p><div class="tbl scroll"><table class="stack"><thead><tr><th>도구</th><th>등급</th><th>이럴 때</th><th>주의</th>${plug?"<th>켜 두면 드는 토큰</th><th>지원 에이전트</th>":"<th>라이선스</th>"}</tr></thead><tbody>${L.map(t=>{const n=t.ag.filter(a=>AGS.includes(a)).length;return `<tr><td><a data-tool="${esc(t.id)}" href="#">${esc(t.n)}</a></td><td>${tierB(t.tier)}</td><td>${esc(t.w)}</td><td>${esc(t.c||"—")}</td>${plug?`<td>${tokTxt(t,true)||"—"}</td><td>${n?`코딩 에이전트 ${n}종`:esc(t.ag.map(a=>AGSHORT[a]||a).join(", ")||"—")}</td>`:`<td>${esc(t.li||"확인 못 함")}</td>`}</tr>`;}).join("")}</tbody></table></div></div>`;}).join("");
};

/* posts, credits, excluded */
const renderPosts=()=>{
 $("#excl").innerHTML=EXCL.map(x=>`<li><b>${esc(x.n)}</b><span>${esc(x.r)}</span></li>`).join("");
 $("#credits").innerHTML=CRED.map(c=>`<li><b><a href="${esc(safeUrl(c.u))}" target="_blank" rel="noopener">${esc(c.n)} ↗</a><br><span class="foot">${esc(c.l)}</span></b><span>${esc(c.what)}</span></li>`).join("");
};

/* terms with demos */
const dmio=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("play",e.isIntersecting)),{rootMargin:"60px"});
const atl=k=>{const u=atlasUrl(k);return u?`<a href="${u}" target="_blank" rel="noopener">Atlas에서 보기 ↗</a>`:"";};
const ink=h=>{const m=/^#([0-9a-f]{6})$/i.exec(h||"");if(!m)return "inherit";const n=parseInt(m[1],16),f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4;},L=.2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255);return L>.4?"rgba(0,0,0,.72)":"rgba(255,255,255,.9)";};
const buildTG=()=>{
 const D=window.DEMOS||{};
 const demo=(k,sm)=>`<div class="dm${sm?" sm":""}" aria-hidden="true">${D[k]||""}</div>`;
 const fxGrid=rows=>`<div class="tgrid">${rows.map(([en,ko,w,dk,pr])=>`<div class="tc">${demo(dk||en)}<h4>${esc(ko)} <span class="en">${esc(en)}</span></h4><p>${esc(w)}</p><div class="acts">${cpBtn(pr,"",'요청 문장 복사')}${atl(en)}</div></div>`).join("")}</div>`;
 const groups=[...TERMS.map((g,gi)=>({id:"tg"+gi,t:g.t,html:`<div class="tgrid">${g.rows.map(r=>`<div class="tc">${demo(r[0])}<h4>${esc(r[0])}</h4><p>${esc(r[1])}</p><span class="num">${esc(g.cols[2])}: ${esc(r[2])}</span><div class="acts">${cpBtn(r[3],"",'요청 문장 복사')}${atl(r[0])}</div></div>`).join("")}</div>`})),
  {id:"tgl",t:"화면 배치",html:`<p class="src">"깔끔하게 배치해 줘" 대신 배치 이름으로 말하면 매번 같은 화면이 나와요. 예: "맨 위는 히어로로 크게, 아래는 카드 그리드 3열로 만들어 줘"</p>${fxGrid(LAYOUT)}`},
  {id:"tgt",t:"화면 전환",html:`<p class="src">설명은 UI Pattern Atlas 기준으로 맞췄어요.</p>${fxGrid(TRANS)}`},
  {id:"tgx",t:"글자 등장",html:`<p class="src">자주 쓰는 5가지예요. 더 많은 효과는 패턴 사전 전체에서 "글자"로 찾아보세요.</p>${fxGrid(TEXTFX)}`},
  {id:"tgc",t:"자주 쓰는 화면",html:`<p class="src">팀에서 자주 쓰는 화면 패턴이에요. 이름과 설명은 UI Pattern Atlas 기준이에요.</p><div class="tgrid">${CORE.map(([k,en,dsc,pr])=>`<div class="tc">${demo(k)}<h4>${esc(k)} <span style="color:var(--label3);font-weight:500;font-size:14px">${esc(en)}</span></h4><p>${esc(dsc)}</p><div class="acts">${cpBtn(pr,"","요청 문장 복사")}${atl(k)}</div></div>`).join("")}</div>`},
  {id:"tg3",t:"앱 속 모션",html:`<p class="src">예시를 누르면 요청 문장이 복사돼요.</p>${MOTION.map(([g,ns])=>`<p class="msub">${g}</p><div class="mgrid">${ns.map(([n,pr])=>{CP.push(pr);return `<div class="mt"><button type="button" class="mt" data-c="${CP.length-1}" aria-label="${esc(n)} 요청 문장 복사" style="width:100%">${demo(n,true)}</button><b>${esc(n)}</b>${atl(n).replace("Atlas에서 보기","Atlas").replace("<a ",'<a class="al" ')}</div>`;}).join("")}</div>`).join("")}`},
  {id:"tg4",t:"정리 그림",html:`<p class="src">"정리해 줘" 대신 그림 이름으로 시키세요. 예: "이 회의 내용 스윔레인으로 그려 줘"</p><div class="mgrid" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr))">${DIAG.map(([n,w,pr])=>{CP.push(pr);return `<div class="mt"><button type="button" class="mt" data-c="${CP.length-1}" aria-label="${esc(n)} 요청 문장 복사" style="width:100%">${demo(n)}</button><b>${esc(n)}</b><small>${esc(w)}</small>${atl(n).replace("<a ",'<a class="al" ')}</div>`;}).join("")}</div>`},
  {id:"tgs",t:"개발 안전 용어",html:`<p class="src">AI가 만든 코드는 "돌아간다"에서 끝내지 말고 키 노출·권한·입력 검증부터 확인하세요. 뜻과 점검 요청 문장은 제가 썼어요.</p><ol class="sfl">${SAFETY.map(([ko,en,m,ask,rel],i)=>`<li><div class="h"><b>${esc(ko)}</b><span>${esc(en)}</span></div><p>${esc(m)}</p><div class="acts">${cpBtn(ask,"",'점검 요청 복사')}${rel.filter(id=>BY[id]).map(id=>`<a href="#t-${esc(id)}" data-tool="${esc(id)}">${esc(BY[id].n)}</a>`).join("")}</div></li>`).join("")}</ol>`},
  ...LISTS.map((g,gi)=>({id:"tq"+gi,t:g.group,html:`${g.note?`<p class="src">${esc(g.note)}</p>`:""}`+(g.items.some(x=>D[x.key])?`<div class="tgrid">${g.items.map(x=>`<div class="tc">${demo(x.key)}<h4>${esc(x.ko||x.name)} <span class="en">${esc(x.en||"")}</span></h4><p>${esc(x.meaning)}</p><div class="acts">${cpBtn(x.prompt,"",'요청 문장 복사')}${x.atlas?atl(x.key):""}</div></div>`).join("")}</div>`:`<ol class="sfl">${g.items.map(x=>`<li><div class="h"><b>${esc(x.ko||x.name)}</b><span>${esc(x.en||"")}</span></div><p>${esc(x.meaning)}</p><div class="acts">${cpBtn(x.prompt,"",'요청 문장 복사')}${x.atlas?atl(x.key):""}${(x.tools||[]).filter(id=>BY[id]).map(id=>`<a href="#t-${esc(id)}" data-tool="${esc(id)}">${esc(BY[id].n)}</a>`).join("")}</div></li>`).join("")}</ol>`)})),
  ...PALS.map((g,gi)=>{const sets=[...new Set(g.items.map(x=>x.set||""))];return {id:"tp"+gi,t:g.group,html:(g.note?`<p class="src">${esc(g.note)}</p>`:"")+sets.map(st=>`${st?`<p class="msub">${esc(st)}</p>`:""}<div class="pgrid">${g.items.filter(x=>(x.set||"")===st).map(x=>`<div class="pal"><div class="pstrip">${(x.hex||[]).map(h=>{CP.push(h);return `<button type="button" class="psw" data-c="${CP.length-1}" style="--sw:${esc(h)};color:${ink(h)}" aria-label="${esc(h)} 복사" title="${esc(h)} 복사"><span>${esc(h.replace("#",""))}</span></button>`;}).join("")}</div><h4>${esc(x.ko||x.name)} <span class="en">${esc(x.en||"")}</span></h4><p>${esc(x.meaning)}</p>${x.pnote?`<small>${esc(x.pnote)}</small>`:""}<div class="acts">${cpBtn((x.hex||[]).join(" "),"","색 코드 전체 복사")}${cpBtn(x.prompt,"","요청 문장 복사")}</div></div>`).join("")}</div>`).join("")};}),
  {id:"tgall",t:"패턴 사전 전체",html:`<p class="src">UI Pattern Atlas(MIT)의 등록 패턴 전체를 이름·한 줄 설명·분류·원본 코드 경로로 옮겨 왔어요. 사이트가 닫혀도 프로젝트 폴더의 백업(backups/ui-pattern-atlas)에서 코드를 찾을 수 있어요.</p>
   <div class="afil"><label for="aq" class="sr">패턴 검색</label><input id="aq" type="search" placeholder="패턴 검색: 확인 창, 토글, toast" autocomplete="off"><label for="acat" class="sr">분류</label><select id="acat" class="fsel"></select><div class="segc" id="akind" role="group" aria-label="종류"><span class="thumb"></span><button type="button" data-k="all" aria-pressed="true">전체</button><button type="button" data-k="pattern" aria-pressed="false">UI 패턴</button><button type="button" data-k="concept" aria-pressed="false">UX 개념</button></div><span class="count" id="acount"></span></div>
   <div class="group" id="alist"><p class="empty">패턴 사전을 불러오는 중이에요…</p></div><div style="text-align:center;margin-top:14px"><button type="button" class="rcp" id="amore" hidden>더 보기</button></div>`}];
 return groups;
};
const renderTerms=()=>{
 const groups=buildTG().filter(g=>gIn(g.t));
 $("#tnav").innerHTML='<span class="thumb"></span>'+groups.map((g,i)=>`<button type="button" data-jump="${g.id}" aria-pressed="${i===0}">${esc(g.t)}</button>`).join("");
 $("#termbox").innerHTML=groups.map(g=>`<div class="tgrp" id="${g.id}"><h3>${esc(g.t)}</h3>${g.html}</div>`).join("");
 if(!groups.length)$("#termbox").innerHTML='<p class="empty">이 영역에는 아직 용어 묶음이 없어요.</p>';
 document.querySelectorAll(".dm").forEach(el=>dmio.observe(el));
 if(AT&&AT.items&&AT.items.length)fillAtlas();
 requestAnimationFrame(()=>segThumb($("#tnav")));
};
/* full Atlas catalog list */
let AT=null,aState={q:"",cat:"all",k:"all",n:60};
const atlasHref=it=>"https://ui-pattern-atlas.pages.dev/"+(it.kind==="concept"?"concepts/":"patterns/")+it.slug;
const fillAtlas=()=>{if(!$("#acat"))return;const d=AT;$("#acat").innerHTML='<option value="all">모든 분류</option>'+d.cats.map(c=>`<option value="${esc(c.id)}"${aState.cat===c.id?" selected":""}>${esc(c.ko)} (${d.items.filter(i=>i.cat===c.id).length})</option>`).join("");if($("#aq"))$("#aq").value=aState.q;renderAtlas();};
const loadAtlas=()=>{if(AT)return;AT={items:[],cats:[]};fetch("atlas.json").then(r=>r.json()).then(d=>{AT=d;window.__ATLAS=d;const cm=Object.fromEntries(d.cats.map(c=>[c.id,c.ko]));AT.cm=cm;
 fillAtlas();}).catch(()=>{if($("#alist"))$("#alist").innerHTML='<p class="empty">패턴 사전을 불러오지 못했어요.</p>';});};
const renderAtlas=()=>{
 if(!AT||!AT.items.length||!$("#alist"))return;
 const q=aState.q.toLowerCase();
 const pool=AT.items.filter(it=>(aState.cat==="all"||it.cat===aState.cat)&&(aState.k==="all"||it.kind===aState.k));
 let vis=pool.filter(it=>!q||[it.name,it.ko,it.sum,it.en,it.slug,(it.al||[]).join(" "),AT.cm[it.cat]].join(" ").toLowerCase().includes(q)),nearA=false;
 if(q&&!vis.length){AT.ix=AT.ix||makeIndex(AT.items.map(it=>({id:it.slug,f:[[it.ko+" "+it.name,3],[(it.al||[]).join(" "),2],[it.sum,1.5],[it.en,1]]})));
  const sc=new Map(AT.ix(q).map(x=>[x.id,x.s])),l=pool.map(it=>[it,sc.get(it.slug)]).sort((a,b)=>b[1]-a[1]);vis=l.filter(x=>x[1]>=.6&&x[1]>=l[0][1]*.4).slice(0,12).map(x=>x[0]);nearA=vis.length>0;}
 $("#acount").textContent=nearA?`가까운 패턴 ${vis.length}개`:`${vis.length}개`;
 $("#alist").innerHTML=vis.length?vis.slice(0,aState.n).map(it=>{CP.push(it.files.join("\n"));const fi=CP.length-1;CP.push(`이 화면에 ${it.ko}(${it.name}) 패턴을 써 줘. ${it.sum}`);const ri=CP.length-1;
  return `<div class="row arow noicon" data-pv="${esc(it.slug)}" tabindex="0" role="button" aria-label="${esc(it.ko)} 미리보기 열기"><div class="nm"><b>${esc(it.ko)} <span>${esc(it.name)}</span>${DEMO_SLUGS.has(it.slug)?'<em>직접 그린 예시도 있음</em>':""}${it.kind==="concept"?'<em class="cn">UX 개념</em>':""}</b><p>${esc(it.sum)}</p><small>${esc(AT.cm[it.cat]||it.cat)} · ${esc(it.files[0]||"")}</small></div><div class="aact"><a href="${atlasHref(it)}" target="_blank" rel="noopener">Atlas ↗</a><button type="button" class="rcp" data-c="${ri}">요청 복사</button><button type="button" class="rcp" data-c="${fi}">코드 경로</button></div></div>`;}).join(""):'<p class="empty">맞는 패턴이 없어요.</p>';
 $("#amore").hidden=vis.length<=aState.n;$("#amore").textContent=`더 보기 (${vis.length-aState.n}개 남음)`;
};
document.addEventListener("input",e=>{if(e.target.id==="aq"){clearTimeout(e.target._t);e.target._t=setTimeout(()=>{aState.q=e.target.value.trim();aState.n=60;renderAtlas();},150);}});
document.addEventListener("change",e=>{if(e.target.id==="acat"){aState.cat=e.target.value;aState.n=60;renderAtlas();}});
document.addEventListener("click",e=>{const b=e.target.closest("#akind [data-k]");if(b){aState.k=b.dataset.k;aState.n=60;$("#akind").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));segThumb($("#akind"));renderAtlas();}if(e.target.closest("#amore")){aState.n+=60;renderAtlas();}});
$("#tnav").addEventListener("click",e=>{const b=e.target.closest("[data-jump]");if(!b)return;$("#tnav").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));segThumb($("#tnav"));const el=document.getElementById(b.dataset.jump);el&&el.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});});

/* ===== areas: landing cards, roadmap, area home, switcher ===== */
const ROAD=[["01","아이디어·기획","PRD·리서치·문서","plan"],["02","디자인","화면·모션·UI 패턴","design"],["03","개발","작업 방식·테스트·보안","dev"],["04","AI 붙이기","에이전트·MCP·비용","ai"],["05","출시·마케팅","랜딩·카피·영상","growth"],["06","운영·점검","리뷰·보안·회귀","dev"]];
const aTools=id=>T.filter(t=>(t.areas||[]).includes(id));
const updTxt=()=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(UPD||"");return m?`${+m[2]}월 ${+m[3]}일`:"최근";};
const aTerms=id=>TJ.terms.filter(x=>(GAREA[x.group]||[]).includes(id)).length;
/* topics (주제 선반) */
const topicsOf=a=>(AR[a]&&AR[a].topics)||[];
const inTopic=(tp,a,tid,sub)=>{const [x,y]=((tp||{})[a]||"").split("/");return x===tid&&(!sub||y===sub);};
const tTools=(a,tid,sub)=>T.filter(t=>inTopic(t.tp,a,tid,sub));
const tGroups=(a,tid,sub)=>(TJ.meta.groups||[]).filter(g=>inTopic(g.tp,a,tid,sub)).map(g=>g.group);
const tTermN=gn=>TJ.terms.filter(x=>gn.includes(x.group)).length;
const topicHref=(a,tid,sub)=>"#@"+a+"/s/"+tid+(sub?"/"+sub:"");
const areaCard=a=>`<a class="acard" href="#@${esc(a.id)}" style="--c:${esc(a.c)}"><b>${esc(a.l)}</b><span>${esc(a.d)}</span><p class="atops">${topicsOf(a.id).map(t=>esc(t.l)).join(" · ")}</p><small><em>${aTools(a.id).length}</em> 도구 · <em>${aTerms(a.id)}</em> 용어</small><i class="arr" aria-hidden="true">→</i></a>`;
const renderAreas=()=>{
 $("#areas").innerHTML=AREAS.map(areaCard).join("");
 $("#road").innerHTML=ROAD.filter(r=>AR[r[3]]).map(([n,t,d,a])=>`<a href="#@${a}" style="--c:${esc(AR[a].c)}"><span>${n}</span><b>${t}</b><small>${d}</small></a>`).join("");
 $("#areaSeg").innerHTML=`<a href="#home" data-a="">전체</a>`+AREAS.map(a=>`<a href="#@${esc(a.id)}" data-a="${esc(a.id)}" style="--c:${esc(a.c)}"><i></i>${esc(a.l)}</a>`).join("");
};
const renderArea=()=>{
 if(!AREA)return;const a=AR[AREA],ts=aTools(AREA),pk=sortT(ts.filter(t=>t.tier==="pick"));
 $("#a-crumb").textContent=a.l;$("#a-title").textContent=a.l;$("#a-desc").textContent=a.d;
 const nc=G.compare.filter(g=>g[2].some(id=>BY[id]&&inArea(BY[id]))).length;
 $("#a-figs").innerHTML=[[ts.length,"도구"],[pk.length,"팀 추천"],[aTerms(AREA),"용어"],[nc,"비교 묶음"]].map(([n,l])=>`<li><b>${n}</b><span>${l}</span></li>`).join("");
 const tops=topicsOf(AREA).map(tp=>{const tt=tTools(AREA,tp.id),gn=tGroups(AREA,tp.id);return {tp,tt,gn,nt:tTermN(gn),n:tt.length+gn.length};}),mx=Math.max(1,...tops.map(x=>x.n));
 $("#a-tiles").innerHTML=tops.map(({tp,tt,gn,nt,n},i)=>{const ex=sortT([...tt]).slice(0,3).map(t=>t.n);return `<a class="ttile rise" href="${topicHref(AREA,tp.id)}" style="--i:${i};--w:${(n/mx).toFixed(3)}"><b>${esc(tp.l)}</b><span>${esc(tp.d)}</span><small>${[tt.length?`도구 <em>${tt.length}</em>`:"",nt?`용어 <em>${nt}</em>`:""].filter(Boolean).join(" · ")}</small>${ex.length?`<p>${ex.map(esc).join(" · ")}${tt.length>3?" 외":""}</p>`:`<p>용어 묶음 ${gn.length}개</p>`}<s aria-hidden="true"></s><i aria-hidden="true">→</i></a>`;}).join("");
 $("#a-links").innerHTML=`목록으로 보기: <a href="${aHash("all")}">도구 전체</a> · <a href="${aHash("terms")}">용어 사전</a> · <a href="${aHash("compare")}">비교</a> · <a href="${aHash("stack")}">스택 구조</a>`;
 const base=pk.length?pk:sortT([...ts]).slice(0,6);
 $("#a-basesub").textContent=pk.length?`이 영역의 팀 추천 도구 ${pk.length}개예요. 누르면 설치 명령이 열려요.`:"팀 추천이 아직 없어서 상황별 도구 중 먼저 볼 것을 골랐어요.";
 $("#a-base").innerHTML=base.map((t,i)=>`<div class="bt rise" style="--c:${colorOf(t)};--i:${i}" data-tool="${esc(t.id)}" tabindex="0" role="button">${ico(t)}<h3>${esc(t.n)}</h3><p>${esc(t.w)}</p></div>`).join("");
 const nw=ts.filter(t=>t.p.some(p=>p>=NEWFROM)).sort((x,y)=>Math.max(...y.p,0)-Math.max(...x.p,0)||tierRank[x.tier]-tierRank[y.tier]);
 $("#a-new-sec").hidden=!nw.length;$("#a-newsub").textContent=`${updTxt()} 업데이트에서 이 영역에 새로 들어오거나 다시 확인한 도구 ${nw.length}개예요.`;
 $("#a-new").innerHTML=nw.slice(0,8).map(trow).join("");
 $("#a-others").innerHTML=AREAS.filter(x=>x.id!==AREA).map(areaCard).join("");
 const fl=(INS?.items||[]).filter(x=>x.areas.includes(AREA));
 $("#a-flow-sec").hidden=!fl.length;$("#a-flow").innerHTML=fl.slice(0,3).map(insTile).join("");
};
const qaRow=([q,pick,alts,why],i)=>{const t=BY[pick];return `<div class="row qa noicon rise" style="--i:${i}" data-tool="${esc(pick)}" tabindex="0" role="button"><div><h3>${esc(q)}</h3><p>${esc(why)}</p></div><div class="ans">${ico(t)}<div><b>${esc(t.n)}</b>${alts.length?`<span class="alt">대안 · ${alts.map(x=>esc(BY[x]?.n||x)).join(", ")}</span>`:""}</div></div>${CHEV}</div>`;};
const renderTopic=()=>{
 if(!AREA||!TOPIC)return;const a=AR[AREA],tp=topicsOf(AREA).find(x=>x.id===TOPIC);if(!tp)return;
 document.body.style.setProperty("--ac",a.c);
 $("#p-crumb").innerHTML=`<a href="#home">홈</a> <span aria-hidden="true">›</span> <a href="#@${esc(AREA)}">${esc(a.l)}</a> <span aria-hidden="true">›</span> <span>${esc(tp.l)}</span>`;
 $("#p-title").textContent=tp.l;$("#p-desc").textContent=tp.d;
 $("#p-sib").innerHTML=topicsOf(AREA).map(x=>`<a href="${topicHref(AREA,x.id)}"${x.id===TOPIC?' aria-current="page"':""}>${esc(x.l)}</a>`).join("");
 const subs=tp.subs||[];$("#p-subs").hidden=!subs.length;
 $("#p-subs").innerHTML=subs.length?[{id:"",l:"전체"},...subs].map(s=>`<a href="${topicHref(AREA,TOPIC,s.id)}"${s.id===TSUB?' aria-current="true"':""}>${esc(s.l)}<span>${tTools(AREA,TOPIC,s.id).length+tGroups(AREA,TOPIC,s.id).length}</span></a>`).join(""):"";
 const ts=sortT(tTools(AREA,TOPIC,TSUB)),gn=tGroups(AREA,TOPIC,TSUB),ids=new Set(ts.map(t=>t.id));
 const rg=buildTG().filter(g=>g.t==="앱 속 모션"?gn.some(n=>n.startsWith("앱 속 모션")):g.t!=="패턴 사전 전체"&&gn.includes(g.t));
 const kindOf=t=>t==="앱 속 모션"?"word":GKIND[t]||"word",cnt=t=>t==="앱 속 모션"?TJ.terms.filter(x=>x.group.startsWith("앱 속 모션")).length:TJ.terms.filter(x=>x.group===t).length;
 const say=rg.filter(g=>kindOf(g.t)!=="ref"),ref=rg.filter(g=>kindOf(g.t)==="ref");
 const atlasCard=AREA==="design"&&TOPIC==="screen"&&(!TSUB||TSUB==="name");
 const fold=(g,i,open)=>`<details class="tgd"${open?" open":""}><summary><b>${esc(g.t)}</b><span>${cnt(g.t)}개${kindOf(g.t)==="check"?" · 체크리스트":""}</span></summary><div class="tgrp">${g.html}</div></details>`;
 $("#p-figs").innerHTML=[[ts.length,"도구","p-tools-sec"],[tTermN(gn),"말하는 법","p-say-sec"],[ref.length+(atlasCard?1:0),"자료 묶음","p-ref-sec"]].map(([n,l,id])=>`<li><a href="#${id}" data-scroll="${id}"><b>${n}</b><span>${l}</span></a></li>`).join("");
 $("#p-tools-sec").hidden=!ts.length;$("#p-tools").innerHTML=ts.map(trow).join("");
 $("#p-say-sec").hidden=!say.length;$("#p-say").innerHTML=say.map((g,i)=>fold(g,i,i===0)).join("");
 $("#p-ref-sec").hidden=!(ref.length||atlasCard);
 $("#p-ref").innerHTML=ref.map((g,i)=>fold(g,i,false)).join("")+(atlasCard?`<a class="tgd tlink" href="${aHash("terms")}" data-jumpto="tgall"><b>UI 패턴 사전 전체</b><span>${(window.__ATLAS&&window.__ATLAS.items.length)||630}개 · 용어 사전에서 검색 →</span></a>`:"");
 const dc=G.decide.filter(([,pick])=>ids.has(pick));$("#p-decide-sec").hidden=!dc.length;$("#p-decide").innerHTML=dc.map(qaRow).join("");
 const cm=G.compare.filter(g=>g[2].filter(id=>ids.has(id)).length>=2);$("#p-cmp-sec").hidden=!cm.length;
 $("#p-cmp").innerHTML=cm.map(([t,w,list])=>`<div class="tcmp"><h3>${esc(t)}</h3><p>${esc(w)}</p><div class="chips">${list.filter(id=>BY[id]).map(id=>`<a href="#t-${esc(id)}" data-tool="${esc(id)}">${esc(BY[id].n)}</a>`).join("")}</div></div>`).join("");
 const gl=new Set(gn),fl=(INS?.items||[]).filter(x=>x.areas.includes(AREA)&&((x.tools||[]).some(id=>ids.has(id))||(x.terms||[]).some(g=>gl.has(g))));
 $("#p-flow-sec").hidden=!fl.length;$("#p-flow").innerHTML=fl.map(insTile).join("");
 document.querySelectorAll("#v-topic .dm").forEach(el=>dmio.observe(el));
};
$("#p-tools").addEventListener("click",e=>{if(e.target.closest(".cp,.rcp,a"))return;const c=e.target.closest(".trow");if(c)openTool(c.dataset.id);});
$("#a-new").addEventListener("click",e=>{if(e.target.closest(".cp,.rcp,a"))return;const c=e.target.closest(".trow");if(c)openTool(c.dataset.id);});
const applyArea=()=>{
 document.body.style.setProperty("--ac",AREA?AR[AREA].c:"#007aff");
 document.body.classList.toggle("in-area",!!AREA);
 document.querySelectorAll("#areaSeg a").forEach(x=>{if((x.dataset.a||null)===AREA)x.setAttribute("aria-current","true");else x.removeAttribute("aria-current");});
 document.querySelectorAll("nav a[data-v]").forEach(x=>{const v=x.dataset.v;x.href=v==="home"?(AREA?"#@"+AREA:"#home"):v==="tools"?aHash("all"):aHash(v);if(v==="home")x.textContent=AREA?"영역 홈":"홈";});
 document.querySelectorAll(".phead h1.lt").forEach(h=>{let t=h.querySelector(".atag");if(!t){t=document.createElement("span");t.className="atag";h.prepend(t);}t.hidden=!AREA;t.textContent=AREA?AR[AREA].l:"";});
 if(AREA&&state.cat!=="all"&&!T.some(t=>inArea(t)&&t.cats.includes(state.cat)))state.cat="all";
 document.querySelectorAll("[data-ah]").forEach(x=>x.href=aHash(x.dataset.ah));
 renderChips();render();renderStack();renderCompare();renderTerms();renderInsights();renderArea();
 document.title=AREA?`${AR[AREA].l} · 팀 AI 툴킷`:"팀 AI 툴킷";
};
/* keep in-page links inside the chosen area; switching areas keeps the current screen */
document.addEventListener("click",e=>{
 const sw=e.target.closest("#areaSeg a");
 if(sw){e.preventDefault();clearQ();const id=sw.dataset.a||"";const rest=view==="tools"?"all":["stack","compare","terms","insights","set"].includes(view)?view:"";location.hash=id?"#@"+id+(rest?"/"+rest:""):(rest?"#"+rest:"#home");return;}
 const ah=e.target.closest("[data-ah]");if(ah){e.preventDefault();location.hash=aHash(ah.dataset.ah);return;}
 if(!AREA)return;
 const a=e.target.closest('a[href^="#"]');if(!a||a.dataset.scroll||a.closest("#nav,.mnav,.areas,.road,.crumb,.atiles"))return;
 const h=a.getAttribute("href").slice(1);
 if(h==="all"||CAT[h]||["stack","compare","terms","insights","mcp","posts","set"].includes(h)){e.preventDefault();location.hash=aHash(h);}
},true);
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


/* MCP: connect the toolkit to an agent (server repo ghk0409/team-ai-toolkit-mcp) */
const MCP_PKG="github:ghk0409/team-ai-toolkit-mcp";
const MCP={
 install:[
  ["Claude Code",[{l:"모든 프로젝트에서 쓰기 (한 줄)",c:`claude mcp add team-toolkit -s user -- npx -y ${MCP_PKG}`},{l:"연결 확인: team-toolkit 옆에 ✓ Connected가 보이면 돼요. 대화창에서는 /mcp",c:"claude mcp list"}]],
  ["Codex",[{l:"~/.codex/config.toml에 추가",c:`[mcp_servers.team-toolkit]\ncommand = "npx"\nargs = ["-y", "${MCP_PKG}"]`}]],
  ["Gemini CLI",[{l:"~/.gemini/settings.json의 mcpServers에 추가",c:`{\n  "mcpServers": {\n    "team-toolkit": { "command": "npx", "args": ["-y", "${MCP_PKG}"] }\n  }\n}`}]],
  ["그 밖의 에이전트",[{l:"Cursor, Windsurf, VS Code처럼 MCP를 지원하면 설정 화면에서 명령과 인수를 이렇게 넣어요",c:`명령: npx\n인수: -y ${MCP_PKG}`}]]],
 fns:[
  ["도구 추천","recommend_tools","에이전트가 하려는 일에 맞는 주제를 고르면 그 주제의 도구를 한 줄씩 보여 줘요. 보안이나 라이선스를 살펴봐야 하는 도구에는 표시가 붙어요. 아무것도 안 넣으면 팀 기본 스택을, 쓰는 에이전트를 말하면 지원하는 것만 보여 줘요."],
  ["도구 상세","get_tool","도구 하나의 설치·사용 명령, 주의할 점, 지원 에이전트, 필요한 것, 링크, 라이선스, 명령 출처를 줘요. 이름을 조금 틀려도 찾아요."],
  ["용어·패턴 검색","search_terms","이 페이지의 용어 사전과 UI Pattern Atlas 패턴 630개에서 찾아요. 용어마다 바로 붙여 쓰는 요청 문장이 같이 와요. 화면 점검, 개발 안전 용어 같은 점검표는 통째로 꺼내요."]],
 ask:[
  ["도구 추천","새 기능 만들기 전에 계획부터 잡게 해 주는 도구를 팀 툴킷에서 추천해 줘."],
  ["도구 추천 · 에이전트 지정","AI가 오래된 API로 코드를 짜. Codex에서 쓸 수 있는 도구로 추천해 줘."],
  ["팀 기본 스택","디자인 역할이 처음 깔아 둘 도구 목록을 팀 툴킷에서 보여 줘."],
  ["도구 상세","context7을 Codex에 설치하는 명령과 쓰는 법 알려 줘."],
  ["용어 찾기","아래에서 올라오는 창을 정확히 뭐라고 불러? 에이전트에게 줄 요청 문장도 같이 줘."],
  ["화면 점검","방금 만든 화면을 팀 툴킷의 화면 점검 목록으로 확인하고 빠진 것만 고쳐 줘."],
  ["패턴 찾기","삭제하기 전에 한 번 더 묻는 확인 창 패턴을 찾아서 이 화면에 맞게 적용해 줘."],
  ["개발 안전 점검","API 키 노출을 점검할 때 쓰는 요청 문장을 팀 툴킷에서 찾아서 이 저장소에 바로 실행해 줘."],
  ["이어서 맡기기","랜딩 페이지에 움직이는 제품 데모를 넣고 싶어. 팀 툴킷에서 도구를 골라 주고, 설치 명령은 실행하기 전에 나한테 보여 줘."]],
 upd:[
  ["내용 추가","이 페이지 저장소(team-ai-toolkit)만 고치면 돼요. 도구는 data.json, 용어는 terms.json이에요. 올리면 toolkit.weissflow.dev에 반영되고, MCP도 다음 대화부터 같은 내용을 보여 줘요."],
  ["다시 설치?","필요 없어요. MCP 서버가 시작할 때마다 toolkit.weissflow.dev에서 data.json, terms.json, atlas.json을 읽어요. 이 사이트는 이 저장소의 main 브랜치로 만들어져요."],
  ["인터넷이 없을 때","파일마다 4초 안에 못 읽으면 MCP에 들어 있는 예비 사본으로 답하고, 답 끝에 예비 데이터라고 알려 줘요. 예비 사본은 MCP 저장소의 GitHub Actions가 매일 새벽 4시쯤 사이트와 비교해 자동으로 맞춰요. 바로 맞추려면 아래 명령을 쓰면 돼요."]],
 sync:"npm install\nnpm run sync      # toolkit.weissflow.dev에서 세 파일을 받아 data/에 덮어써요\nnpm test          # 서버를 띄워 세 기능을 불러 봐요\ngit add data && git commit -m \"기본 데이터 맞추기\" && git push"
};
/* screen-check skill: its checklist is terms.json meta.checks, so it is kept in one place */
const SKILL=[
 {l:"Claude Code에 설치 (모든 프로젝트)",c:"npx skills add ghk0409/team-ai-toolkit-mcp --skill screen-check -a claude-code -g"},
 {l:"Codex에 설치 (모든 프로젝트)",c:"npx skills add ghk0409/team-ai-toolkit-mcp --skill screen-check -a codex -g"},
 {l:"CLAUDE.md나 AGENTS.md에 넣을 한 줄",c:"화면을 만들거나 고치면 끝내기 전에 screen-check 스킬로 점검해요."}];
const renderMcp=()=>{
 $("#mcp-skill").innerHTML=SKILL.map(cmdHtml).join("");
 $("#mcp-install").innerHTML=MCP.install.map(([h,cs])=>`<h3 style="font-size:17px;margin:18px 0 8px">${esc(h)}</h3>${cs.map(cmdHtml).join("")}`).join("");
 $("#mcp-fn").innerHTML=MCP.fns.map(([h,id,d])=>`<li><b>${esc(h)}<br><code style="font-size:12px;font-weight:500;color:var(--label3)">${esc(id)}</code></b><span>${esc(d)}</span></li>`).join("");
 $("#mcp-ask").innerHTML=MCP.ask.map(([l,c])=>cmdHtml({l,c})).join("");
 $("#mcp-upd").innerHTML=MCP.upd.map(([h,d])=>`<li><b>${esc(h)}</b><span>${esc(d)}</span></li>`).join("")+`<li style="display:block">${cmdHtml({l:"MCP 저장소(team-ai-toolkit-mcp)에서, 예비 사본을 바로 맞추고 싶을 때만",c:MCP.sync})}</li>`;
};

/* 내 조합: 담은 도구의 토큰 합계, 겹침, 설치 명령 */
const SKEY="tk-set";let SET=[],setQ="",setAll=false,setPrev=null;
try{SET=JSON.parse(localStorage.getItem(SKEY)||"[]").filter(x=>typeof x==="string");}catch(e){}
const canSet=t=>["plugin","skill","mcp","cli"].includes(t.k)&&t.ag.includes("Claude Code")&&t.i.length>0;
const setSave=()=>{try{localStorage.setItem(SKEY,JSON.stringify(SET));}catch(e){}};
const setLoad=ids=>{const had=SET;SET=[...new Set(ids)].filter(id=>BY[id]&&canSet(BY[id]));setPrev=had.length&&[...had].sort().join()!==[...SET].sort().join()?had:null;setSave();renderSet();};
const setTog=id=>{SET=SET.includes(id)?SET.filter(x=>x!==id):[...SET,id];setSave();renderSet();toast(SET.includes(id)?"내 조합에 담았어요":"내 조합에서 뺐어요");};
const setBtn=id=>`<button type="button" class="insb set" data-set="${esc(id)}" aria-pressed="${SET.includes(id)}">${SET.includes(id)?"내 조합에서 빼기":"내 조합에 담기"}</button>`;
/* 표에 적힌 명령만으로는 끝까지 안 깔리거나, 한 줄 설치(setup)와 맞춰야 하는 도구. one: 붙여 넣는 명령, sep: 따로 할 것 */
const OFF="@claude-plugins-official",SETX={
 context7:{one:["claude mcp add --scope user --transport http context7 https://mcp.context7.com/mcp"]},
 playwright:{one:["claude plugin install playwright"+OFF]},
 githubmcp:{one:["claude plugin install github"+OFF],note:"GitHub 토큰을 넣어야 연결돼요. 도구를 눌러 확인하세요."},
 impeccable:{one:["claude plugin marketplace add pbakaus/impeccable","claude plugin install impeccable@impeccable"]},
 serena:{sep:"uv tool install -p 3.13 serena-agent\nserena setup claude-code"},
 graphify:{sep:"uv tool install graphifyy\ngraphify install"},
 anthropicskills:{one:["claude plugin marketplace add anthropics/skills","claude plugin install document-skills@anthropic-agent-skills"],note:"문서 스킬만 깔아요. skill-creator 같은 예제 스킬은 도구를 눌러 따로 깔 수 있어요."},
 ccusage:{none:"설치하지 않아요. 쓸 때 터미널에서 npx ccusage@latest를 실행해요."},
 gstack:{sep:0}};
/* 한 줄 설치가 넣는 도구 (team-ai-toolkit-mcp/lib/setup.mjs와 같아요) */
const setBase=()=>G.base.filter(id=>id!=="ccusage");
const setCmd=t=>{
 const x=SETX[t.id];if(x&&x.none)return {none:x.none};if(x&&x.one)return x;
 const I=t.i.filter(e=>/Claude Code/.test(e.l)||!/Codex|Gemini|Copilot|Windows|Docker|업데이트|점검|SDK/.test(e.l)),sep=e=>{const c=e.c.trim();return {sep:c,l:e.l,at:/^\/plugin/.test(c)?"Claude Code 안에서":/^(https?:|~|[{[])/.test(c)?"직접 열거나 넣기":/^(Install|Help) |[가-힣].*(줘|세요)/.test(c)?"에이전트에게 말하기":"터미널에서 따로"};};
 if(x)return sep(typeof x.sep==="string"?{l:"두 줄 차례로",c:x.sep}:t.i[x.sep]);
 const L=I.filter(e=>!/Codex 플/.test(e.l)).flatMap(e=>e.c.split(/\n| && /)).map(c=>c.trim().replace(/^\/plugin /,"claude plugin "));
 let mk=null,got=[],gm;for(const c of L){if(/^claude plugin marketplace add/.test(c)){if(got.length)break;mk=c;}else if(/^claude plugin install [^<]+$/.test(c)){if(!got.length)gm=mk;got.push(c);}else if(got.length)break;}
 if(got.length)return {one:[...(gm?[gm]:[]),...got]};
 const m=I.find(e=>/^claude mcp add/.test(e.c));if(m&&!/YOUR|your-/.test(m.c))return {one:[/ (-s|--scope) /.test(m.c)?m.c:m.c.replace("claude mcp add","claude mcp add --scope user")]};
 const s=I.find(e=>/^npx skills(@latest)? add/.test(e.c)),k=tokOf(t);
 if(s&&!/\n/.test(s.c)&&(/ --skill /.test(s.c)||(k&&k.p!=="max"))){const c=s.c.replace(/ -g\b| -a \S+| --global| --agent \S+| -y\b/g,"");return {one:[c+(k&&k.s>1&&!/--skill/.test(c)?" --skill '*'":"")+" -a claude-code -g -y"]};}
 if(s)return {...sep({...s,l:"설치할 스킬을 고르는 화면이 나와요"})};
 const g=I.find(e=>/^git clone \S+ (~\/\.claude\/skills\/\S+)$/.test(e.c));if(g)return {one:[g.c]};
 return I[0]?sep(I[0]):{none:"설치 명령을 찾지 못했어요. 도구를 눌러 확인하세요."};};
const setSum=ts=>{const m=ts.filter(tokOf);return {n:m.reduce((a,t)=>a+tokOf(t).n,0),m,no:ts.filter(t=>!tokOf(t)),hk:m.filter(t=>tokOf(t).h)};};
const setRow=t=>{const on=SET.includes(t.id);return `<li><label class="srow"><input type="checkbox" data-sid="${esc(t.id)}"${on?" checked":""}>${ico(t)}<span class="nm"><b>${esc(t.n)}</b><small>${esc(t.w)}</small></span>${tokB(t)}</label><button type="button" class="sinfo" data-tool="${esc(t.id)}" aria-label="${esc(t.n)} 자세히">${CHEV}</button></li>`;};
const renderSetList=()=>{
 const pool=T.filter(canSet),q=setQ.toLowerCase();let l=q?pool.filter(t=>hasQ(t,q)):sortT([...pool]);
 if(q)l=[...l].sort((a,b)=>b.n.toLowerCase().includes(q)-a.n.toLowerCase().includes(q));
 const max=setAll||q?999:14;
 $("#set-list").innerHTML=l.length?l.slice(0,max).map(setRow).join(""):'<li class="empty">맞는 도구가 없어요. 도구 이름이나 하는 일을 짧게 적어 보세요.</li>';
 $("#set-more").hidden=l.length<=max;$("#set-more").textContent=`나머지 ${l.length-max}개 더 보기`;
};
const renderSet=()=>{
 if(!G)return;SET=SET.filter(id=>BY[id]&&canSet(BY[id]));
 $("#set-pre").innerHTML=[["팀 기본",G.base],...G.roles.map(([r,...ids])=>[r,ids])].map(([l,ids])=>{const a=ids.filter(id=>BY[id]&&canSet(BY[id])),on=a.length&&a.every(id=>SET.includes(id));return `<button type="button" class="rcp" data-pre="${esc(a.join(","))}" aria-pressed="${!!on}">${on?"✓ ":"+ "}${esc(l)} ${a.length}개</button>`;}).join("");
 renderSetList();
 const ts=SET.map(id=>BY[id]),S=setSum(ts),box=$("#set-out");
 document.querySelectorAll("[data-setn]").forEach(e=>{e.textContent=SET.length||"";e.hidden=!SET.length;});
 $("#set-mini").hidden=!ts.length;$("#set-mini").innerHTML=`<span>${ts.length}개 · <b>${num(S.n)}토큰</b></span><span>합계와 명령 보기 ↓</span>`;
 if(!ts.length){box.innerHTML='<h2>아직 담은 도구가 없어요</h2><p class="sub">"팀 기본"을 누르거나 도구를 하나씩 골라 보세요. 토큰 합계와 겹치는 도구, 설치 명령이 여기 나와요.</p>';return;}
 const mxs=S.m.filter(t=>tokOf(t).p==="max"),over=S.n>=TOKHI,mx=Math.max(1,...S.m.map(t=>tokOf(t).n)),top=[...S.m].sort((a,b)=>tokOf(b).n-tokOf(a).n);
 const ov=G.compare.map(([h,v,ids])=>[h,v,ids.filter(id=>SET.includes(id))]).filter(g=>g[2].length>1).map(g=>[...g,/하나만/.test(g[1].split(".")[0])]).sort((a,b)=>b[3]-a[3]);
 const base=setBase(),bAll=base.every(id=>SET.includes(id)),rest=ts.filter(t=>!(bAll&&base.includes(t.id))).map(t=>[t,setCmd(t)]),lines=[...(bAll?[SETUP]:[]),...new Set(rest.flatMap(([,c])=>c.one||[]).filter(c=>!risky(c)))];
 const sep=rest.filter(([,c])=>c.sep||c.none||c.note||(c.one&&c.one.some(risky)));
 const names=l=>l.map(t=>esc(t.n)).join(", ");
 box.innerHTML=`${setPrev?`<p class="setback">링크로 받은 조합이에요. <button type="button" class="rcp" id="set-back">내가 담았던 ${setPrev.length}개로 되돌리기</button></p>`:""}<div class="sethd"><h2>${ts.length}개를 담았어요</h2><button type="button" class="rcp" id="set-clear">모두 빼기</button></div>
 <p class="setsum${over?" hi":""}"><b>${num(S.n)}</b> 토큰</p><p class="sub">켜 두기만 해도 대화마다 드는 양이에요. ${S.m.length}개를 더한 추정치예요.</p>
 <div class="setm" role="img" aria-label="스킬 설명 자리 2,000토큰 중 ${num(S.n)}토큰"><i style="width:${Math.min(100,S.n/TOKHI*100).toFixed(1)}%"></i></div>
 <p class="foot">${over?`20만 토큰 모델에서는 Claude Code가 스킬 설명에 2,000토큰쯤만 써요. 넘친 만큼 덜 쓰는 스킬이 덜 불려요. 100만 토큰 모델은 10,000토큰까지예요.`:`20만 토큰 모델에서 스킬 설명에 쓰는 자리(2,000토큰쯤)의 ${Math.round(S.n/TOKHI*100)}%예요.`}</p>
 <ul class="setbars">${top.map(t=>`<li><button type="button" data-tool="${esc(t.id)}">${esc(t.n)}</button><s><i style="width:${(tokOf(t).n/mx*100).toFixed(1)}%"></i></s><span>${tokTxt(t).replace("토큰","")}</span></li>`).join("")}</ul>
 ${S.no.length?`<p class="setnote"><b>안 잰 도구 ${S.no.length}개</b> ${names(S.no)}. 합계에 없어요.</p>`:""}${mxs.length?`<p class="setnote"><b>다 깔았을 때 숫자</b> ${names(mxs)}. 필요한 스킬만 고르면 합계가 줄어요.</p>`:""}${S.hk.length?`<p class="setnote"><b>훅이 도는 도구 ${S.hk.length}개</b> ${names(S.hk)}. 쓰는 동안 토큰이 더 들 수 있어요.</p>`:""}
 ${ov.length?`<h3>겹치는 도구</h3>${ov.map(([h,v,ids,one])=>`<div class="setov${one?" one":""}"><b>${esc(h)} ${ids.length}개</b><p>${ids.map(id=>esc(BY[id].n)).join(", ")}</p><p class="foot">${esc(v)}</p></div>`).join("")}`:""}
 <h3>설치 명령</h3>${lines.length?`<p class="sub">터미널에 한 번에 붙여 넣으세요. Claude Code의 모든 프로젝트에 설치돼요.${bAll&&lines.length>1?" 첫 칸이 끝난 뒤에 둘째 칸을 붙여 넣으세요.":""}</p>${bAll?cmdHtml({l:"팀 기본 도구 한 번에 (깔기 전에 한 번 물어봐요)",c:SETUP}):""}${lines.length>(bAll?1:0)?cmdHtml({l:"터미널",c:lines.slice(bAll?1:0).join("\n")}):""}`:""}
 ${sep.length?`<h4>따로 할 것 ${sep.length}개</h4><p class="sub">묻는 단계가 있거나 스크립트를 바로 실행하는 도구예요. 뒤에 이어지는 단계가 있을 수 있으니 도구를 눌러 확인하세요.</p>${sep.map(([t,c])=>c.none||c.note?`<p class="setnote"><b>${esc(t.n)}</b> ${esc(c.none||c.note)}</p>`:cmdHtml({l:`${t.n} · ${c.at||"터미널에서 따로"}${c.l?` · ${c.l}`:""}`,c:c.sep||c.one.join("\n")})).join("")}`:""}
 <p class="foot">명령은 각 도구의 공식 문서에 적힌 것을 터미널용으로 바꾼 거예요. Codex나 Gemini CLI 명령은 도구 이름을 눌러 확인하세요.</p>
 <div class="setend">${cpBtn(toolLink("").replace("#t-","#set/"+SET.join(",")),"btn","이 조합 링크 복사")}<span class="foot">링크를 열면 같은 조합이 담겨요. 받은 사람은 원래 담았던 것으로 되돌릴 수 있어요.</span></div>`;
};
$("#v-set").addEventListener("change",e=>{const id=e.target.dataset.sid;if(id)setTog(id);});
$("#v-set").addEventListener("input",e=>{if(e.target.id==="set-q"){setQ=e.target.value.trim();renderSetList();}});
$("#v-set").addEventListener("click",e=>{
 const p=e.target.closest("[data-pre]");if(p){const a=p.dataset.pre.split(","),on=a.every(id=>SET.includes(id));SET=on?SET.filter(x=>!a.includes(x)):[...new Set([...SET,...a])];setSave();renderSet();return;}
 if(e.target.closest("#set-more")){setAll=true;renderSetList();return;}
 if(e.target.closest("#set-mini")){$("#set-out").scrollIntoView({block:"start",behavior:reduce?"auto":"smooth"});return;}
 if(e.target.closest("#set-back")){SET=setPrev;setPrev=null;setSave();renderSet();return;}
 if(e.target.closest("#set-clear")){SET=[];setSave();renderSet();}});

/* insights: trends, cases, methods (insights.json) */
let INS={items:[],kinds:[],trust:{}},ikind="all";
const IK=()=>Object.fromEntries((INS.kinds||[]).map(([k,l,c])=>[k,{l,c}]));
const ym=s=>{const m=/^(\d{4})-(\d{2})/.exec(s||"");return m?`${m[1]}년 ${+m[2]}월`:"";};
const due=s=>{const m=/^(\d{4})-(\d{2})/.exec(s||"");if(!m)return false;const n=new Date();return n.getFullYear()*12+n.getMonth()+1>=(+m[1])*12+(+m[2]);};
const insTile=x=>{const k=IK()[x.kind]||{l:x.kind,c:"#8e8e93"};return `<a class="ifl" href="${aHash("insights")}" data-ins="${esc(x.id)}" style="--c:${k.c}"><small>${esc(k.l)}${x.asOf?" · "+esc(ym(x.asOf))+" 기준":""}${x.trust==="low"?" · 출처 미확인":""}</small><b>${esc(x.title)}</b><span>${esc(x.short||"")}</span></a>`;};
const SWH={hand:'<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M8 40 C20 10 30 50 44 24 S70 46 92 14"/><path class="k" d="M14 52 C30 44 52 58 84 46"/></svg>',type:"<i>TYPO</i>",collage:"<i>TICKET</i><i>No.27</i><i>2027</i>",whim:"<i>✦</i><i>✧</i><i>✦</i>",code:" ___ ___  _\n|_ _|   \\| |\n | || |) | |\n|___|___/|_|\n> run build_\n  ok 128ms",bling:"<i></i><i></i><i></i><i></i>",aero:"<i></i><i></i><i></i>"};
const swatch=k=>k?`<div class="isw isw-${esc(k)}">${k==="code"?esc(SWH.code):SWH[k]||""}</div>`:"";
const insCard=x=>{
 const k=IK()[x.kind]||{l:x.kind,c:"#8e8e93"},tr=INS.trust?.[x.trust]||"";
 const badges=`<span class="ib k" style="--c:${k.c}">${esc(k.l)}</span>${x.asOf?`<span class="ib">${esc(ym(x.asOf))} 기준</span>`:""}${x.recheck?`<span class="ib ${due(x.recheck)?"w":""}">${due(x.recheck)?"다시 확인할 때예요":esc(ym(x.recheck))+"에 다시 확인"}</span>`:""}${x.trust==="low"?`<span class="ib w">${esc(x.trustNote||tr)}</span>`:`<span class="ib">${esc(x.trustNote||tr)}</span>`}`;
 let body="";
 if(x.kind==="trend")body=`<div class="ikw">${x.points.map((p,i)=>`<button type="button" class="ikk" data-p="${i}" aria-pressed="${i===0}">${swatch(p.sw)}<b>${esc(p.n)}</b><span>${esc(p.d)}</span></button>`).join("")}</div><div class="iprompt"><p>${esc(x.points[0].p)}</p>${cpBtn(x.points[0].p,"","복사")}</div>`;
 else if(x.steps)body=`<ol class="isteps">${x.steps.map(([a,b])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ol>`;
 else body=`<div class="group">${x.points.map(p=>`<div class="row noicon"><div><h3>${esc(p.n)}</h3><p>${esc(p.d)}</p></div><div class="acts">${cpBtn(p.p,"","요청 문장 복사")}</div></div>`).join("")}</div>`;
 const tools=x.tools.filter(id=>BY[id]).map(id=>`<button type="button" class="tchip" data-tool="${esc(id)}" style="--c:${colorOf(BY[id])}"><i></i>${esc(BY[id].n)}</button>`).join("");
 const terms=x.terms.map(g=>`<a class="tchip" href="${aHash("terms")}" data-tg="${esc(g)}"><i style="background:var(--label3)"></i>${esc(g)} (용어)</a>`).join("");
 const cand=(x.cand||[]).map(n=>`<span class="tchip cand"><i></i>${esc(n)} · 도구 후보</span>`).join("");
 const p0=POSTS[((x.posts||[x.post]).filter(Boolean)[0]||0)-1],ps=p0?`<a href="${esc(safeUrl(p0.u))}" target="_blank" rel="noopener">원문 보기 ↗</a>`:"";
 return `<article class="icard" id="i-${esc(x.id)}" data-id="${esc(x.id)}"><div class="itop">${badges}</div><h2>${esc(x.title)}</h2><p class="ilede">${esc(x.lede)}</p>${body}${tools||terms||cand?`<div class="chips ilinks">${tools}${terms}${cand}</div>`:""}<dl class="imeta">${ps?`<div><dt>원문</dt><dd>${ps}</dd></div>`:""}<div><dt>믿을 만한 정도</dt><dd>${esc(x.trustNote||tr)}</dd></div><div><dt>우리 팀에 쓸 점</dt><dd>${esc(x.use||"")}</dd></div></dl></article>`;};
const renderInsights=()=>{
 const items=(INS.items||[]).filter(x=>!AREA||x.areas.includes(AREA));
 const kinds=(INS.kinds||[]).filter(([k])=>items.some(x=>x.kind===k));
 if(ikind!=="all"&&!kinds.some(([k])=>k===ikind))ikind="all";
 $("#ikind").innerHTML='<span class="thumb"></span>'+[["all","전체"],...kinds.map(([k,l])=>[k,l])].map(([k,l])=>`<button type="button" data-ik="${k}" aria-pressed="${k===ikind}">${esc(l)} ${k==="all"?items.length:items.filter(x=>x.kind===k).length}</button>`).join("");
 const vis=items.filter(x=>ikind==="all"||x.kind===ikind);
 $("#ins").innerHTML=vis.length?vis.map(insCard).join(""):'<p class="empty">이 영역에는 아직 인사이트가 없어요.</p>';
 requestAnimationFrame(()=>segThumb($("#ikind")));
};
$("#ikind").addEventListener("click",e=>{const b=e.target.closest("[data-ik]");if(!b)return;ikind=b.dataset.ik;renderInsights();});
$("#ins").addEventListener("click",e=>{
 const kk=e.target.closest(".ikk");if(kk){const card=kk.closest(".icard"),x=INS.items.find(i=>i.id===card.dataset.id),p=x.points[+kk.dataset.p];card.querySelectorAll(".ikk").forEach(b=>b.setAttribute("aria-pressed",b===kk));const pr=card.querySelector(".iprompt");pr.innerHTML=`<p>${esc(p.p)}</p>${cpBtn(p.p,"","복사")}`;return;}
 const tc=e.target.closest("[data-tool]");if(tc){openTool(tc.dataset.tool);return;}
});
document.addEventListener("click",e=>{const a=e.target.closest("a[data-tg]");if(!a)return;const g=a.dataset.tg;setTimeout(()=>{const b=[...document.querySelectorAll("#tnav [data-jump]")].find(x=>x.textContent===g);b&&b.click();},180);});
document.addEventListener("click",e=>{const a=e.target.closest("a[data-ins]");if(!a)return;const id=a.dataset.ins;setTimeout(()=>{ikind="all";renderInsights();document.getElementById("i-"+id)?.scrollIntoView({behavior:"smooth",block:"start"});},180);});
const insHits=q=>{if(!q)return [];const s=q.toLowerCase();return (INS.items||[]).filter(x=>[x.title,x.lede,x.short,...(x.points||[]).flatMap(p=>[p.n,p.en||"",p.d]),...(x.steps||[]).flat()].join(" ").toLowerCase().includes(s));};

/* views (hash routing) */
/* every <div class="view" id="v-…"> except the tools list is a screen reached by its own hash */
const VIEWS=[...document.querySelectorAll(".view[id^='v-']")].map(el=>el.id.slice(2)).filter(v=>v!=="tools");
let view="home",UPD="",NEWFROM=1,G0=null;
const showView=v=>{
 const changed=v!==view;view=v;document.body.dataset.view=v;
 document.querySelectorAll(".view").forEach(el=>el.hidden=el.id!=="v-"+v);
 const nv=v==="area"||v==="topic"?"home":v;document.querySelectorAll("nav a[data-v]").forEach(a=>{if(a.dataset.v===nv)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 document.querySelectorAll(".nmore").forEach(d=>d.open=false);
 if(changed)scrollTo(0,0);
 if(v==="terms"){loadAtlas();requestAnimationFrame(()=>{segThumb($("#tnav"));segThumb($("#akind"));if(JUMP){const el=document.getElementById(JUMP);JUMP=null;if(el)el.scrollIntoView();}});}
 if(v==="home")requestAnimationFrame(()=>segThumb($("#roleSeg")));
 if(v==="insights")requestAnimationFrame(()=>segThumb($("#ikind")));
};
let routed=false;
const keepQ=()=>{try{history.replaceState(state.q?{...(history.state||{}),q:state.q}:null,"");}catch(e){}};
const clearQ=()=>{if(state.q||$("#q").value){state.q="";$("#q").value="";clearTimeout(qt);renderChips();render();}};
const clearAQ=()=>{if(aState.q||($("#aq")&&$("#aq").value)){aState.q="";aState.n=60;if($("#aq"))$("#aq").value="";if(AT)renderAtlas();}};
const route=()=>{
 let h=decodeURIComponent(location.hash.slice(1)),a=null;
 if(h.startsWith("@")){const p=h.slice(1).split("/");if(AR[p[0]]){a=p[0];h=p.slice(1).join("/");}else h="";}
 if(a&&h.startsWith("s/")){const p=h.split("/");clearQ();clearAQ();if(a!==AREA||!routed){AREA=a;routed=true;applyArea();}closeTool(true);if(!topicsOf(a).some(x=>x.id===p[1])){location.replace("#@"+a);return;}const same=view==="topic"&&TOPIC===p[1];TOPIC=p[1];TSUB=p[2]||"";renderTopic();showView("topic");if(same&&$("#p-subs").getBoundingClientRect().top<0)$("#p-subs").scrollIntoView();return;}
 const isV=x=>VIEWS.includes(x)&&x!=="area"&&x!=="topic";
 const toTools=h.startsWith("t-")||!!(h&&!isV(h)&&!h.startsWith("set/"));
 const hq=history.state&&typeof history.state.q==="string"?history.state.q:"";
 if(!toTools)clearQ();else if(!state.q&&hq){state.q=hq;$("#q").value=hq;}
 if(h!=="terms")clearAQ();
 if(a!==AREA||!routed){AREA=a;routed=true;applyArea();}
 if(toTools&&state.q)keepQ();
 if(h.startsWith("t-")){const t=BY[h.slice(2)];if(t){if(!t.cats.includes(state.cat)&&state.cat!=="all")state.cat=t.cats[0];showView("tools");renderChips();render();openTool(t.id,false);return;}}
 closeTool(true);
 if(!h){showView(AREA?"area":"home");if(!AREA)net.init();return;}
 if(h.startsWith("set/")){setLoad(h.slice(4).split(","));h="set";try{history.replaceState(null,"",aHash("set"));}catch(e){}}
 if(isV(h)){showView(h);if(h==="home")net.init();return;}
 const cat=h==="all"||CAT[h]?h:"all";
 const prev=view;state.cat=cat;save();showView("tools");renderChips();render();
 if(prev==="tools"&&$("#tools").getBoundingClientRect().top<0)$("#tools").scrollIntoView();
};
addEventListener("hashchange",route);

/* events */
const goCat=c=>{const h=aHash(c);if(location.hash===h)route();else location.hash=h;};
$("#cats").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(b)goCat(b.dataset.cat);});
$("#list").addEventListener("click",e=>{const b=e.target.closest("[data-gcat]");if(b){e.stopPropagation();goCat(b.dataset.gcat);}});
for(const [id,key] of [["#kind","kind"],["#tierSel","tier"],["#agSel","ag"]])$(id).addEventListener("change",e=>{state[key]=e.target.value;save();renderChips();render();});
document.querySelectorAll("[data-vt]").forEach(b=>b.addEventListener("click",()=>{state.vt=b.dataset.vt;save();renderChips();render();}));
let qt;$("#q").addEventListener("input",e=>{clearTimeout(qt);qt=setTimeout(()=>{const nq=e.target.value.trim();if(nq&&!state.q&&state.cat!=="all"){state.cat="all";save();}state.q=nq;if(view!=="tools"){location.hash=aHash(state.cat);return;}keepQ();renderChips();render();},160);});
const segRO=new ResizeObserver(()=>{segThumb($("#cats"));segThumb($("#roleSeg"));segThumb($("#decSeg"));segThumb($("#tnav"));segThumb($("#ikind"));});
segRO.observe(document.body);
const edge=el=>{if(!el)return;const m=el.scrollWidth-el.clientWidth;el.classList.toggle("fade-r",m>2&&el.scrollLeft<m-2);el.classList.toggle("fade-l",el.scrollLeft>2);};
for(const id of ["#cats","#tnav","#roleSeg","#decSeg"]){const el=$(id);if(el){el.addEventListener("scroll",()=>edge(el),{passive:true});new ResizeObserver(()=>edge(el)).observe(el);}}
addEventListener("hashchange",()=>setTimeout(()=>["#cats","#tnav","#roleSeg","#decSeg"].forEach(i=>edge($(i))),60));

addEventListener("claude:export",e=>e.detail.setRows("#list",T.map(t=>({"이름":t.n,"등급":TIERS[t.tier],"분류":t.cats.map(c=>CAT[c]?.l).join(", "),"형태":KINDS[t.k]||t.k,"하는 일":t.d,"이럴 때":t.w,"주의":t.c,"지원 에이전트":t.ag.join(", "),"설치":t.i.map(x=>x.l+": "+x.c).join("\n"),"사용":t.us.map(x=>x.l+": "+x.c).join("\n"),"공식 출처":t.u}))));

Promise.all([...["data.json","terms.json"].map(f=>fetch(f).then(r=>{if(!r.ok)throw new Error(f+" "+r.status);return r.json();})),fetch("insights.json").then(r=>r.ok?r.json():null).catch(()=>null),...["tokens.json","reviews.json"].map(f=>fetch(f).then(r=>r.ok?r.json():null).catch(()=>null))]).then(([d,tj,ins,tk,rv])=>{
 for(const r of rv?.reviews||[])if(RVK[r.k]&&r.x)(RV[r.t]??=[]).push(r);
 if(tk&&tk.tools)TK=tk;
 applyTerms(tj);INS=ins&&Array.isArray(ins.items)?ins:{items:[],kinds:[],trust:{}};
 UPD=d.updated||"";NEWFROM=d.newFrom||1;G0=d;T=d.tools;POSTS=d.posts;EXCL=(d.excluded||[]).filter(x=>!x.hide);G=d.guide||{};CRED=d.credits||[];BY=Object.fromEntries(T.map(t=>[t.id,t]));
 roll($("#s-n"),T.length);roll($("#s-p"),T.filter(t=>t.tier==="pick").length);roll($("#s-a"),AGS.filter(a=>T.some(t=>t.ag.includes(a))).length);roll($("#s-at"),d.atlasCount||630);
 renderLanding();renderHome();renderStack();renderCompare();renderPosts();renderTerms();renderMcp();renderSet();renderAreas();renderInsights();
 route();
}).catch(err=>{console.error(err);$("#list").innerHTML='<p class="empty">도구 목록을 불러오지 못했어요. 페이지를 새로 고쳐 보세요.</p>';});
}

/* ===== post link inbox (db collection "inbox"): floating panel on every view ===== */
{
const $=s=>document.querySelector(s);
const fab=$("#fab"),box=$("#inbox"),ta=$("#ibText"),addB=$("#ibAdd"),msg=$("#ibMsg"),list=$("#ibList"),cnt=$("#ibCount"),det=$("#ibDetect"),fabn=$("#fabn"),sendB=$("#ibSend"),sendMsg=$("#ibSendMsg");
let db=null,items=[],readOnly=false,loaded=false,busy=false,canAdd=null;
const ASK="추가하고 싶은 도구나 자료 링크는 관리자에게 요청해 주세요. 관리자가 확인해서 이 페이지에 더해요.";
const setMode=()=>{$("#ibAsk").textContent=ASK;const ro=canAdd===false;box.classList.toggle("ib-ro",ro);ta.hidden=ro;addB.closest(".ib-row").hidden=ro;$("#ibAsk").hidden=!ro;box.querySelector(".ib-sub").hidden=ro;box.querySelector(".ib-how").hidden=ro;box.querySelector(".ib-head").hidden=ro;list.hidden=ro;if(ro){fabn.hidden=true;items=[];}if(ro){readOnly=true;}};
const norm=raw=>{let u=raw.replace(/&amp;/g,"&").trim().replace(/[),.\]>'"]+$/,"");if(!/^https:\/\/[^\s/]+\.[^\s/]+/i.test(u))return null;try{const x=new URL(u);
 if(/(^|\.)instagram\.com$/i.test(x.hostname)){const m=x.pathname.match(/^\/(?:[^/]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);if(!m)return null;const kind=m[1]==="p"?"p":"reel";return {url:`https://www.instagram.com/${kind}/${m[2]}/`,id:"ig-"+m[2],label:(kind==="p"?"게시물 ":"릴스 ")+m[2]};}
 x.hash="";const clean=x.toString();let h=5381;for(const c of clean)h=((h<<5)+h+c.charCodeAt(0))>>>0;return {url:clean,id:"u-"+h.toString(36),label:x.hostname.replace(/^www\./,"")+x.pathname.replace(/\/$/,"")};}catch{return null;}};
const parse=t=>{const out=[],seen=new Set();for(const w of t.split(/\s+/)){if(!w)continue;const n=norm(w);if(n&&!seen.has(n.id)){seen.add(n.id);out.push(n);}}return out.slice(0,30);};
const fmt=iso=>{const d=new Date(iso);return isNaN(d)?"":`${d.getMonth()+1}.${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;};
const render=()=>{
 const pend=items.filter(i=>i.status!=="done"),done=items.length-pend.length;
 cnt.textContent=items.length?`대기 ${pend.length} · 처리됨 ${done}`:"";
 fabn.hidden=!pend.length||canAdd===false;fabn.textContent=pend.length;
 sendB.disabled=!pend.length;
 list.replaceChildren();
 if(!loaded){const li=document.createElement("li");li.className="ib-empty";li.textContent=db?"목록을 불러오는 중이에요…":canAdd===false?"대기 목록은 관리자 화면에서만 보여요.":"대기 목록을 확인하는 중이에요…";list.append(li);return;}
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
 catch(e){if(e&&e.code==="invalid_argument"){readOnly=true;canAdd=false;setMode();msg.textContent="";}else if(e&&e.code==="quota_exceeded"){msg.textContent="목록 저장 공간이 가득 찼어요. 처리된 링크를 지워 주세요.";}else msg.textContent=`${added}개까지 넣었고 나머지는 저장하지 못했어요. 다시 눌러 주세요.`;}
 busy=false;detect();render();});
let lastFocus=null;
const open=v=>{box.hidden=!v;fab.setAttribute("aria-expanded",String(v));document.body.classList.toggle("ib-open",v);if(v){lastFocus=document.activeElement;setTimeout(()=>(ta.hidden?$("#inboxClose"):ta).focus(),30);}else if(lastFocus)lastFocus.focus?.();};
fab.addEventListener("click",()=>open(box.hidden));
$("#inboxClose").addEventListener("click",()=>open(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!box.hidden)open(false);});
render();detect();
/* who may add: owner and members who can write; view-only links, signed-out views and copies outside Claude only see the ask */
Promise.all([window.claude?.use?.("db")||Promise.resolve(null),(window.claude?.use?.("user")||Promise.resolve(null)).catch(()=>null)]).then(async([d,u])=>{
 let w=null;try{w=u?await u.can?.("data.write"):null;}catch(_){w=null;}
 canAdd=!d?false:!u?false:w===false?false:true;setMode();return d;}).catch(()=>{canAdd=false;setMode();return null;}).then(d=>{db=canAdd?d:null;if(!db){render();return;}
 const timer=setTimeout(()=>{if(!loaded){msg.textContent="대기 목록에 아직 연결하지 못했어요.";}},10000);
 db.collection("inbox").orderBy("added","desc").limit(200).onSnapshot(s=>{if(!s.metadata.fromCache)clearTimeout(timer);loaded=true;items=s.docs.map(x=>({id:x.id,...x.data()}));render();detect();},
  e=>{clearTimeout(timer);loaded=true;msg.textContent="대기 목록을 불러오지 못했어요.";render();});
 render();detect();}).catch(()=>{render();});
$("#ibCopy")?.addEventListener("click",async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($("#ibPhrase").textContent);b.textContent="복사됨";}catch(_){b.textContent="직접 복사해 주세요";}setTimeout(()=>b.textContent="복사",1600);});
/* hand the queue to the viewer's own Claude (shown only where a send can go through; the words beside it always work) */
(window.claude?.use?.("room")||Promise.resolve(null)).then(async room=>{
 const can=await room?.canSendToClaudeSession?.().catch(()=>"off");
 sendB.hidden=can!=="available";
 if(sendB.hidden)return;
 $("#ibHowT").textContent="위 버튼을 누르거나, 아래 문장을 채팅에 보내 주면 대기 중인 링크를 한꺼번에 처리해요.";
 const deliver="userActivation" in MessageEvent.prototype?"send":"stage";
 sendB.onclick=()=>{
  sendMsg.textContent="";
  const pend=items.filter(i=>i.status!=="done");
  room.sendToClaudeSession({label:`게시물 링크 ${pend.length}개 처리 요청`,request:"팀 AI 툴킷 대기 목록의 게시물 링크를 확인해서 툴킷에 반영해 줘",pending:pend.length,links:pend.slice(0,40).map(i=>i.url)},{deliver,attachPresence:false})
   .then(()=>{sendMsg.textContent="채널을 확인해 주세요.";})
   .catch(()=>{sendMsg.textContent="Claude에게 전해지지 않았을 수 있어요. 채팅에서 말해 주세요.";});
 };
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
/* back to top */
{const tt=document.getElementById("totop");if(tt){const rm=matchMedia("(prefers-reduced-motion: reduce)");let on=false;const upd=()=>{const v=scrollY>Math.max(600,innerHeight*.9);if(v!==on){on=v;tt.classList.toggle("on",v);tt.tabIndex=v?0:-1;tt.setAttribute("aria-hidden",String(!v));}};addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd,{passive:true});upd();
tt.addEventListener("click",()=>{scrollTo({top:0,behavior:rm.matches?"auto":"smooth"});const f=document.querySelector(".bar a,.bar button");if(f)f.focus({preventScroll:true});});}}
