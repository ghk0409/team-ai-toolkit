/* tool detail examples renderer: window.XR.render(el, tool, entry) */
(()=>{
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const TAG={draw:["예시 · 직접 그림","var(--accent)"],img:["공식 데모 이미지","#30b0c7"],link:["공식 데모","#30b0c7"],io:["예시 · 입력 → 출력","#5856d6"],open:["바로 열어 보기","#8e8e93"]};
const app=cls=>`<div class="xm ${cls}"><div class="n"><b>모임 정산</b><span>12월</span></div><h6>이번 달 모임비</h6><p class="l">참석 8명 · 남은 정산 2건</p><div class="s"><div class="c h"><small>모인 돈</small><strong>412,000원</strong></div><div class="c"><small>남은 정산</small><strong>2건</strong></div></div><ul><li>송년회 장소 예약<em>-180,000</em></li><li>케이크<em>-42,000</em></li><li>회비 입금 6명<em>+300,000</em></li></ul><span class="b">정산 요청 보내기</span></div>`;
const land=(cls,c)=>{c=c||{};return `<div class="xm ${cls}"><div class="n"><b>${esc(c.brand||"노트핏")}</b><span>기능 · 요금 · 로그인</span></div><div class="hero"><h6>${esc(c.h||"혁신적인 AI로 생산성을 높이세요")}</h6><p class="l">${esc(c.l||"모든 팀을 위한 올인원 솔루션")}</p><span class="b">${esc(c.b||"무료로 시작하기")}</span></div><div class="f3">${(c.f||["빠름","간편함","안전함"]).map(x=>`<div><i></i><b>${esc(x)}</b>설명 문구</div>`).join("")}</div></div>`;};
const SLOP={h:"혁신적인 AI로 생산성을 높이세요",l:"모든 팀을 위한 올인원 솔루션",b:"무료로 시작하기",f:["빠름","간편함","안전함"]};
const pair=(a,b,la,lb,cls)=>`<div class="xpair${cls?" "+cls:""}"><div><i>${esc(la||"적용 전")}</i>${a}</div><div><i>${esc(lb||"적용 후")}</i>${b}</div></div>`;
const seg=(name,opts,on)=>`<div class="xseg" role="group" aria-label="${esc(name)}">${opts.map(([k,l])=>`<button type="button" data-xs="${k}" aria-pressed="${k===on}">${esc(l)}</button>`).join("")}</div>`;
const segBind=(el,fn)=>{const bs=el.querySelectorAll("[data-xs]");bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute("aria-pressed",x===b));fn(b.dataset.xs);});};
const replay=(el)=>{const st=el.querySelectorAll(".xst");const go=()=>{st.forEach(s=>s.classList.remove("go"));void el.offsetWidth;requestAnimationFrame(()=>st.forEach(s=>s.classList.add("go")));};el.querySelector(".xrep")?.addEventListener("click",go);setTimeout(go,120);};
const ADM={base:["적용 전",`<span class="h"># DESIGN.md 없음</span>\n에이전트가 고른 기본값\n- 보라색 그라데이션\n- 모든 모서리 16px, 카드마다 그림자`],
 ed:["에디토리얼",`<span class="h">## 1. Visual Theme</span>\n잡지처럼 조용하고 글이 주인공\n<span class="h">## 2. Color</span>\n- paper #FBFAF7 · ink #1A1A1A\n<span class="h">## 3. Typography</span>\n- 제목 세리프 700\n<span class="h">## 7. Don'ts</span>\n- 그림자·둥근 모서리 쓰지 않기`],
 tech:["다크 테크",`<span class="h">## 1. Visual Theme</span>\n밀도 높은 개발자 도구, 어두운 화면\n<span class="h">## 2. Color</span>\n- surface #121620 · signal #3DDC97\n<span class="h">## 5. Layout</span>\n- 모서리 7px, 선으로 구분`],
 warm:["따뜻한 소비자 앱",`<span class="h">## 1. Visual Theme</span>\n친근하고 말랑한 생활 앱\n<span class="h">## 2. Color</span>\n- cream #FFF4EA · tangerine #FF7A45\n<span class="h">## 4. Components</span>\n- 버튼·카드 모서리 20px`]};
const HM={dusk:["해 질 녘","linear-gradient(135deg,#1d1b2a,#ff9f7a)"],linen:["리넨","linear-gradient(135deg,#f6f1e8,#8a5a2b)"],forest:["숲","linear-gradient(135deg,#eef3ee,#1f6b45)"]};
const SW={pro:[["#0f766e","주 색"],["#0f172a","글자"],["#64748b","보조"],["#e2e8f0","선"]]};
const D={
 themes(el){el.innerHTML=seg("DESIGN.md 고르기",Object.entries(ADM).map(([k,v])=>[k,v[0]]),"base")+`<div class="xpair"><div>${app("")}</div><div><pre class="xmd"></pre></div></div>`;
  const set=k=>{el.querySelector(".xm").className="xm"+(k==="base"?"":" "+k);el.querySelector(".xmd").innerHTML=ADM[k][1];};segBind(el,set);set("base");},
 theme(el,e){const c=e.copy?Object.assign({},SLOP,e.copy):SLOP;el.innerHTML=pair(e.scr==="app"?app(""):land("",SLOP),e.scr==="app"?app(e.after):land(e.after,c))+(SW[e.after]?`<div class="xsw">${SW[e.after].map(([h,l])=>`<span><i style="background:${h}"></i>${esc(l)} ${h}</span>`).join("")}</div>`:"");},
 hallmark(el){el.innerHTML=`<div class="xthumbs">${Object.entries(HM).map(([k,v],i)=>`<button type="button" data-hm="${k}" aria-pressed="${i===0}"><span style="background:${v[1]}"></span>${esc(v[0])}</button>`).join("")}</div>`+pair(land("",SLOP),land("dusk",{h:"하루 회고를 3분 안에",l:"오늘 한 일과 내일 할 일을 한 장에",b:"오늘 회고 쓰기",f:["회고 템플릿","주간 흐름","팀 공유"]}),"적용 전","골라 준 테마 적용");
  const bs=el.querySelectorAll("[data-hm]");bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute("aria-pressed",x===b));el.querySelectorAll(".xm")[1].className="xm "+b.dataset.hm;});},
 modal(el){const s=c=>`<div class="xst ${c}"><div class="pg"><i style="width:60%"></i><i></i><i style="width:80%"></i><i style="width:70%"></i></div><div class="bd"></div><div class="md"><b>파일을 삭제할까요?</b>삭제하면 되돌릴 수 없어요.<br><em>삭제</em></div></div>`;
  el.innerHTML=pair(s("raw"),s("fine"),"기본: 바로 나타남","적용: 흐림 + 살짝 커지며 등장")+`<p class="xcap"><button type="button" class="xrep">다시 보기</button></p>`;replay(el);},
 toast(el){const s=c=>`<div class="xst ${c}"><div class="pg"><i style="width:50%"></i><i></i><i style="width:76%"></i></div><span class="pr">저장</span><div class="ts"><div>사진 3장을 올렸어요</div><div>초안을 저장했어요</div><div>링크를 복사했어요</div></div></div>`;
  el.innerHTML=pair(s("raw"),s("fine"),"기본: 겹쳐서 툭 뜸","적용: 쌓이며 밀려 올라옴")+`<p class="xcap"><button type="button" class="xrep">다시 보기</button></p>`;replay(el);},
 text(el){const w="스크롤을 내리면 글자가 하나씩 떠올라요";const sp=[...w].map((c,i)=>c===" "?" ":`<span style="--i:${i}">${esc(c)}</span>`).join("");
  const s=c=>`<div class="xst ${c}"><div class="tx"><div>${sp}</div></div></div>`;el.innerHTML=pair(s("raw"),s("fine"),"기본: 한 번에 표시","적용: 글자 단위로 차례차례")+`<p class="xcap"><button type="button" class="xrep">다시 보기</button></p>`;replay(el);},
 line(el){const P=["M20 150 C60 60 120 60 150 120 S240 170 280 70","M30 40 L110 40 L110 110","M170 30 C200 30 220 50 220 80","M240 140 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0","M60 170 L260 170","M130 150 L150 128 L170 150"];
  const s=c=>`<div class="xst ${c}"><svg class="hl" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid meet">${P.map((d,i)=>`<path d="${d}" style="--i:${i}"/>`).join("")}</svg></div>`;
  el.innerHTML=pair(s("raw"),s("fine"),"기본: 정지된 선","적용: 선이 그려지고 마우스에 반응")+`<p class="xcap"><button type="button" class="xrep">다시 보기</button></p>`;
  el.querySelectorAll(".xst.fine path").forEach(p=>{try{p.style.setProperty("--len",Math.ceil(p.getTotalLength()))}catch(_){p.style.setProperty("--len",400)}});
  const sv=el.querySelector(".xst.fine svg");sv?.addEventListener("pointermove",ev=>{const r=sv.getBoundingClientRect();const x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;sv.querySelectorAll("path").forEach((p,i)=>p.style.transform=`translate(${x*(i%3+1)*6}px,${y*(i%2+1)*6}px)`);});replay(el);},
 three(el,e){const o=`<div class="orb">${"<i></i>".repeat(9)}</div>`;el.innerHTML=pair(`<div class="x3 flat"><div><b>${esc(e.h)}</b><br><small>그라데이션 배경</small></div></div>`,`<div class="x3 deep ${e.v||""}"><div class="dots"></div>${o}<div class="txt"><b>${esc(e.h)}</b><small>천천히 도는 3D 배경</small></div></div>`,"기본 히어로","3D 배경 적용");},
 c21(el){el.innerHTML=`<div class="xreq"><b>요청</b><span>가격표 부품 찾아서 넣어 줘</span></div>`+pair(`<div class="xraw"><table class="xtbl"><tr><th>요금제</th><th>가격</th></tr><tr><td>기본</td><td>0원</td></tr><tr><td>프로</td><td>9,900원</td></tr><tr><td>팀</td><td>29,000원</td></tr></table></div>`,`<div class="xpr3"><div><b>기본</b><strong>0원</strong>개인 메모<em>시작</em></div><div class="on"><b>프로</b><strong>9,900원</strong>무제한 기록<em>선택</em></div><div><b>팀</b><strong>29,000원</strong>함께 쓰기<em>문의</em></div></div>`,"직접 짠 표","가져온 부품","stack");},
 cds(el){el.innerHTML=pair(`<div class="xraw"><p style="margin:0 0 6px"><button>저장</button> <button>취소</button></p><p style="margin:0 0 6px"><select><option>매주 월요일</option></select></p><label><input type="checkbox" checked> 알림 받기</label></div>`,`<div class="xds"><div class="r"><span class="btn1">저장</span><span class="btn2">취소</span></div><div class="r"><span class="sel">매주 월요일 <span>⌄</span></span></div><div class="r"><span class="chk"></span>알림 받기 <span class="tg" style="margin-left:auto"></span></div></div>`,"브라우저 기본 부품","디자인 시스템 부품");},
 cgen(el){el.innerHTML=`<div class="xreq"><b>질문</b><span>이번 주 지역별 주문 수 알려 줘</span></div>`+pair(`<figure class="xout chat"><pre>이번 주 주문은 서울 128건, 부산 74건,
대구 51건, 광주 33건이에요. 서울이
가장 많고 지난주보다 조금 늘었어요.</pre></figure>`,`<div class="xgen"><b>지역별 주문 수 (이번 주)</b><div class="bars">${[["서울",128],["부산",74],["대구",51],["광주",33]].map(([a,n])=>`<div><span style="grid-column:1;background:none;height:auto">${a}</span><span style="width:${n/128*100}%"></span>${n}건</div>`).join("")}</div><div class="acts"><em>지역별 상세</em><em>지난주와 비교</em></div></div>`,"글로만 답함","화면으로 답함");},
 states(el){const S={ok:`<div class="row"><span>회의록 정리</span><span>오늘</span></div><div class="row"><span>견적서 보내기</span><span>내일</span></div><div class="row"><span>디자인 리뷰</span><span>금요일</span></div>`,load:`<div class="sk" style="width:70%"></div><div class="sk"></div><div class="sk" style="width:84%"></div><div class="sk" style="width:60%"></div>`,empty:`<div class="ce"><b>아직 할 일이 없어요</b>첫 할 일을 적어 보세요<em>할 일 추가</em></div>`,err:`<div class="ce"><b>목록을 불러오지 못했어요</b>인터넷 연결을 확인해 주세요<em>다시 시도</em></div>`};
  el.innerHTML=pair(`<div class="xsc">${S.ok}</div>`,`<div>${seg("화면 상태",[["ok","정상"],["load","불러오는 중"],["empty","비었음"],["err","오류"]],"load")}<div class="xsc" id="xst">${S.load}</div></div>`,"정상 화면만 설계","상태별 화면까지");segBind(el,k=>el.querySelector("#xst").innerHTML=S[k]);},
 device(el){const F=[["6.9형 휴대폰",88,180],["6.5형 휴대폰",82,170],["13형 태블릿",150,190]];el.innerHTML=`<div class="xreq"><b>요청</b><span>앱 화면 한 장으로 스토어용 스크린샷 만들어 줘</span></div><div class="xdev">${F.map(([n,w,h])=>`<figure><div class="fr"><div class="sc" style="width:${w}px;height:${h}px"><b>모임비 정산을<br>한 번에</b><span></span></div></div><figcaption>${n}</figcaption></figure>`).join("")}</div>`;},
 stage(el){el.innerHTML=pair(`<div class="xfaux"><div class="gray">제품 스크린샷 자리</div></div>`,`<div class="xfaux"><div class="ui"><div class="side"><i></i><i style="width:70%"></i><i style="width:80%"></i><i style="width:60%"></i></div><div class="main"><span class="btn">새 작업</span><div class="item nw"><span>디자인 리뷰</span><span>방금</span></div><div class="item"><span>회의록 정리</span><span>오늘</span></div><div class="item"><span>견적서 보내기</span><span>내일</span></div></div></div><div class="cur"></div></div>`,"정지된 스크린샷","움직이는 가짜 화면(faux UI)");},
 stitch(el){const p="운동 기록 앱의 홈 화면, 밝고 차분하게";el.innerHTML=`<div class="xprompt"><span class="tp"></span><span class="car"></span></div><div class="xpair"><div><i>만들어지는 중</i><div class="xsc"><div class="sk" style="width:50%"></div><div class="sk"></div><div class="sk" style="width:80%"></div></div></div><div><i>완성된 화면</i>${land("forest",{brand:"운동 기록",h:"이번 주 4번 운동했어요",l:"목표까지 1번 남았어요",b:"오늘 기록하기",f:["달리기","근력","스트레칭"]})}</div></div><p class="xcap"><button type="button" class="xrep">다시 보기</button></p>`;
  const tp=el.querySelector(".tp");let i=0,t;const run=()=>{clearInterval(t);i=0;tp.textContent="";t=setInterval(()=>{tp.textContent=p.slice(0,++i);if(i>=p.length)clearInterval(t);},45);};el.querySelector(".xrep").onclick=run;run();}
};
let LB=null,LBlast=null;
const lbClose=()=>{if(!LB||LB.hidden)return;LB.classList.remove("on");setTimeout(()=>{LB.hidden=true;LB.querySelector(".xlb-p").innerHTML="";},180);document.documentElement.style.overflow="";LBlast?.focus?.();};
const lbOpen=(fill,cls,label)=>{
 if(!LB){LB=document.createElement("div");LB.className="xlb";LB.hidden=true;LB.setAttribute("role","dialog");LB.setAttribute("aria-modal","true");
  LB.innerHTML='<button type="button" class="xlb-x" aria-label="닫기">×</button><div class="xlb-p"></div>';document.body.appendChild(LB);
  LB.addEventListener("click",ev=>{if(ev.target===LB||ev.target.closest(".xlb-x"))lbClose();});
  document.addEventListener("keydown",ev=>{if(!LB.hidden&&ev.key==="Escape"){ev.stopPropagation();ev.preventDefault();lbClose();}},true);}
 LBlast=document.activeElement;const p=LB.querySelector(".xlb-p");p.className="xlb-p "+cls;p.innerHTML="";fill(p);LB.setAttribute("aria-label",label||"크게 보기");
 LB.hidden=false;document.documentElement.style.overflow="hidden";requestAnimationFrame(()=>LB.classList.add("on"));setTimeout(()=>LB.querySelector(".xlb-x").focus(),30);};
const render=(el,t,e,base)=>{
 if(!e){el.innerHTML="";return;}
 const [tl,tc]=TAG[e.t]||TAG.open;
 const canBig=e.t==="draw"||e.t==="img";
 const head=`<div class="xhd"><b>적용하면 이렇게</b><span class="xtag" style="--xc:${tc}">${tl}</span>${canBig?`<button type="button" class="xbig" aria-label="예시 크게 보기">크게 보기 ⤢</button>`:""}</div>${e.sub?`<p class="xsub">${esc(e.sub)}</p>`:""}`;
 const body=document.createElement("div");
 if(e.t==="draw"){(D[e.k]||(()=>{}))(body,e);}
 else if(e.t==="img"){const im=e.imgs.map(x=>`<img src="${esc(base+x.f)}" alt="${esc(x.alt||t.n+" 공식 데모")}" loading="lazy" decoding="async">`);
  body.innerHTML=e.flip?`${seg("전후 고르기",[["0",e.flip[0]],["1",e.flip[1]]],"0")}<div class="xflip">${im.join("")}</div>`:`<div class="ximg${im.length>1?" two":""}">${im.map(x=>`<figure>${x}</figure>`).join("")}</div>`;
  if(e.flip)segBind(body,k=>body.querySelector(".xflip").classList.toggle("on",k==="1"));}
 else if(e.t==="io"){const lab={terminal:"터미널",code:"코드",file:"결과 파일",chat:"답변"}[e.kind]||"결과";const cls=e.kind==="terminal"?"term":e.kind==="chat"?"chat":"";
  const out=x=>`<figure class="xout ${cls}"><figcaption>${lab}</figcaption><pre>${esc(x)}</pre></figure>`;
  body.innerHTML=`<div class="xreq"><b>요청</b><span>${esc(e.req)}</span></div>`+(e.before?pair(out(e.before),out(e.out),"도구 없이","도구 적용"):out(e.out));}
 else if(e.t==="link"||e.t==="open"){const u=t.u&&/^https:\/\//.test(t.u)?t.u:"";body.innerHTML=`<div class="xlink"><p>${esc(e.why)}</p>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${e.t==="open"?"열어 보기":"공식 데모 보기"} ↗</a>`:""}</div>`;}
 el.innerHTML=head;el.appendChild(body);
 const credit0=e.t==="img"&&e.repo?`출처: ${e.repo} README (${e.lic})`:"";
 const bigImg=src=>lbOpen(p=>{p.innerHTML=`<img src="${esc(src)}" alt="${esc(t.n+" 공식 데모 크게 보기")}"><p class="xlb-cap">${esc(credit0)}</p>`;},"img",t.n+" 공식 데모 크게 보기");
 const bigDraw=()=>lbOpen(p=>{p.innerHTML=`<div class="xhd"><b>${esc(t.n)} · 적용하면 이렇게</b><span class="xtag" style="--xc:${tc}">${tl}</span></div>`;const b=document.createElement("div");(D[e.k]||(()=>{}))(b,e);p.appendChild(b);const c=document.createElement("p");c.className="xcap";c.textContent=e.cap||"README 설명을 바탕으로 제가 그린 예시예요. 실제 결과는 프로젝트마다 달라요.";p.appendChild(c);},"draw",t.n+" 예시 크게 보기");
 if(e.t==="img"){body.querySelectorAll(".ximg img").forEach(im=>im.addEventListener("click",()=>bigImg(im.getAttribute("src"))));
  const fl=body.querySelector(".xflip");fl?.addEventListener("click",()=>{const on=fl.classList.contains("on");bigImg(fl.querySelectorAll("img")[on?1:0].getAttribute("src"));});}
 el.querySelector(".xbig")?.addEventListener("click",()=>{if(e.t==="draw")bigDraw();else{const fl=body.querySelector(".xflip");const im=fl?fl.querySelectorAll("img")[fl.classList.contains("on")?1:0]:body.querySelector("img");if(im)bigImg(im.getAttribute("src"));}});
 const cap=e.cap||(e.t==="draw"?"README 설명을 바탕으로 제가 그린 예시예요. 실제 결과는 프로젝트마다 달라요.":e.t==="io"?"README를 바탕으로 제가 쓴 예시예요. 실제 출력과 다를 수 있어요.":"");
 const credit=e.t==="img"&&e.repo?`출처: ${e.repo} README (${e.lic}).`:"";
 if(cap||credit||e.fix){const f=document.createElement("div");f.innerHTML=(e.fix?`<ul class="xfix">${e.fix.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"")+((cap||credit)?`<p class="xcap">${esc([credit,cap].filter(Boolean).join(" "))}</p>`:"");el.appendChild(f);}
};
window.XR={render};
})();
