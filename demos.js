/* Mini demo markup for each design term. Keys match term names on the page. Styles live in demos.css. */
window.DEMOS=(()=>{
const line="M4 66 L28 52 L52 58 L76 34 L100 40 L124 22 L148 30 L176 12";
const line2="M4 74 L28 70 L52 62 L76 64 L100 52 L124 56 L148 44 L176 40";
const chart=(extra="",l2=false)=>`<div class="x-ch"><svg viewBox="0 0 180 84"><line class="x-ax" x1="0" y1="80" x2="180" y2="80"/><path class="x-ln" d="${line}"/>${l2?`<path class="x-ln2" d="${line2}"/>`:""}</svg>${extra}</div>`;
const bars=(h,cls="")=>`<div class="x-bars x-${cls}">${h.map(v=>`<i style="height:${v}%"></i>`).join("")}</div>`;
const heart=`<svg class="x-hrt" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;
const list=n=>`<div class="x-inf">${Array.from({length:n},()=>'<div class="x-bar1"></div>').join("")}</div>`;
const D={
/* tab bar */
"Sliding indicator":`<div class="x-d-slide"><div class="x-tb"><span class="x-pill"></span><i class="x-on"></i><i></i><i></i><i></i></div></div>`,
"Glow accent":`<div class="x-d-glow"><div class="x-tb" style="isolation:isolate"><i></i><i class="x-on"></i><i></i><i></i></div></div>`,
"Icon morph":`<div class="x-d-morph"><div class="x-tb"><i></i><i class="x-on"></i><i></i><i></i></div></div>`,
"Label reveal":`<div class="x-d-label"><div class="x-tb"><i></i><i class="x-on"><span class="x-ic"></span><b>홈</b></i><i></i><i></i></div></div>`,
"Press feedback":`<div class="x-d-press" style="display:grid;place-items:center"><div class="x-btn">결제하기</div><span class="x-finger"></span></div>`,
"Safe area padding":`<div class="x-d-safe" style="position:absolute;inset:0;display:flex;justify-content:center"><div class="x-ph"><div class="x-tb"><i class="x-on"></i><i></i><i></i><i></i></div><span class="x-hb"></span></div><span class="x-gap">+12px</span></div>`,
/* charts */
"Crosshair":chart('<span class="x-cross"><b></b></span>'),
"Tooltip":`<div class="x-d-tip" style="position:relative">${bars([40,62,88,54,70,46,80])}<span class="x-tip">수요일 1,284 · 전일 +8%</span></div>`,
"Legend toggle":`<div class="x-d-legend">${chart('<div class="x-lg"><span><i></i>매출</span><span><i></i>방문</span></div>',true)}</div>`,
"Brush & zoom":`<div class="x-d-brush"><div class="x-ch" style="overflow:hidden;height:84px"><svg viewBox="0 0 180 60" style="height:60px" class="x-big" preserveAspectRatio="none"><path class="x-ln" d="M0 50 L15 40 L30 44 L45 26 L60 30 L75 14 L90 22 L105 10 L120 28 L135 18 L150 34 L165 20 L180 8"/></svg><div class="x-mini"><svg viewBox="0 0 180 22" style="height:22px;width:180px" preserveAspectRatio="none"><path class="x-ln" style="stroke-width:1.2;opacity:.6" d="M0 18 L15 14 L30 16 L45 9 L60 11 L75 5 L90 8 L105 3 L120 10 L135 6 L150 12 L165 7 L180 3"/></svg><span class="x-br"></span></div></div></div>`,
"Drill-down":`<div class="x-d-drill" style="position:absolute;inset:0"><span class="x-cap"></span>${bars([30,45,38,60,52,72,90],"m")}${bars([40,55,35,70,62,48,80,66,58,90,74,50],"dd")}</div>`,
"Delta indicator":`<div class="x-kpi"><small>이번 주 가입자</small><b>1,284</b><em>▲ 12%</em><small style="margin-top:2px">지난주 대비</small></div>`,
"Sparkline":`<div class="x-kpi"><small>최근 7일 매출</small><b>₩3.2M</b><svg class="x-spk" width="120" height="24" viewBox="0 0 120 24"><path d="M2 20 L20 16 L38 18 L56 10 L74 12 L92 6 L118 3"/></svg></div>`,
/* motion 5 */
"Morph":`<div class="x-d-mph" style="display:grid;place-items:center"><div class="x-btn"><span>결제하기</span></div><span class="x-spin"></span></div>`,
"Rolling numbers":`<div style="display:flex;align-items:baseline;gap:4px"><span style="font-size:20px;font-weight:800">₩</span><div class="x-roll"><span><em>2</em><em>3</em></span><span><em>4</em><em>1</em></span><span><em>9</em><em>5</em></span></div><span style="font-size:20px;font-weight:800">,000</span></div>`,
"Staggering":`<div class="x-d-stag x-sk"><div class="x-it"><i></i><b></b></div><div class="x-it"><i></i><b></b></div><div class="x-it"><i></i><b></b></div><div class="x-it"><i></i><b></b></div></div>`,
"Anticipation":`<div class="x-d-ant" style="display:flex;align-items:center;gap:10px"><div class="x-inp" style="animation:none;width:110px"></div><span class="x-plane">➤</span></div>`,
"Shared element transition":`<div class="x-d-shared" style="position:absolute;inset:0"><div class="x-gr"><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="x-th"></span></div>`,
/* app motion 36 */
"스피너":`<span class="x-ring"></span>`,
"스켈레톤":`<div class="x-sk" style="width:64%"><div class="x-bar1 x-sk-pl" style="width:60%"></div><div class="x-bar1 x-sk-pl"></div><div class="x-bar1 x-sk-pl" style="width:80%"></div></div>`,
"시머":`<div class="x-sk" style="width:64%"><div class="x-bar1 x-shim" style="width:60%"></div><div class="x-bar1 x-shim"></div><div class="x-bar1 x-shim" style="width:80%"></div></div>`,
"펄스":`<span class="x-pulse"></span>`,
"당겨서 새로고침":`<div class="x-ptr"><span class="x-ring"></span><div class="x-bar1" style="width:100%"></div><div class="x-bar1" style="width:100%"></div></div>`,
"무한 스크롤":`<div style="display:grid;justify-items:center;gap:6px;width:100%;height:100%;overflow:hidden;padding-top:6px">${list(5)}</div>`,
"타이핑 인디케이터":`<div class="x-bub"><i></i><i></i><i></i></div>`,
"점 로딩":`<div class="x-row3 x-dl"><i class="x-dot"></i><i class="x-dot"></i><i class="x-dot"></i></div>`,
"페이지 인디케이터":`<div class="x-pgi"><i></i><i></i><i></i><i></i></div>`,
"알림 배지":`<div class="x-bell"><b>3</b></div>`,
"닷":`<div class="x-bell"><i></i></div>`,
"라이브 배지":`<span class="x-live"><i></i>LIVE</span>`,
"진행 바":`<div class="x-pb"><i></i></div>`,
"무한 진행":`<div class="x-pb x-ind"><i></i></div>`,
"단계 표시":`<div class="x-stp"><i>1</i><b></b><i>2</i><b></b><i>3</i></div>`,
"원형 진행":`<svg class="x-cpr" viewBox="0 0 30 30"><circle class="x-bg" cx="15" cy="15" r="12"/><circle class="x-fg" cx="15" cy="15" r="12"/></svg>`,
"스크롤 진행 바":`<div class="x-scp"><div class="x-inf">${'<div class="x-bar1"></div>'.repeat(6)}</div></div>`,
"버튼 로딩":`<div class="x-btn x-lbtn"><span class="x-ring"></span>저장 중</div>`,
"체크 그리기":`<svg class="x-chk" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><path d="M12 21 L18 27 L29 14"/></svg>`,
"체크박스":`<div class="x-cbx"><svg width="14" height="14" viewBox="0 0 14 14"><path d="M2.5 7.5 L5.8 10.5 L11.5 3.5"/></svg></div>`,
"컨페티":`<div class="x-cft"><i></i><i></i><i></i><i></i><i></i><i></i></div>`,
"토스트":`<span class="x-tst">저장했어요</span>`,
"스낵바":`<div class="x-snk"><span>삭제했어요</span><b>실행 취소</b></div>`,
"흔들기":`<div class="x-inp"></div>`,
"좋아요 버튼":heart,
"더블 탭 좋아요":`<div class="x-photo">${heart}</div>`,
"북마크":`<svg class="x-bmk" width="22" height="24" viewBox="0 0 22 24"><path d="M4 2h14v20l-7-5-7 5z"/></svg>`,
"별점":`<div class="x-stars"><i>★</i><i>★</i><i>★</i><i>★</i><i>★</i></div>`,
"숫자 롤링":`<div class="x-roll" style="font-size:22px"><span><em>9</em><em>1</em></span><span><em>9</em><em>0</em></span><span><em>9</em><em>0</em></span></div>`,
"찜 버튼":`<div class="x-prd">${heart}</div>`,
"스위치":`<span class="x-sw"></span>`,
"세그먼트":`<div class="x-seg2"><i></i><span>일</span><span>주</span><span>월</span></div>`,
"라디오":`<div class="x-rdo"><i></i><i></i></div>`,
"칩":`<div class="x-chips2"><span>전체</span><span>디자인</span><span>개발</span></div>`,
"탭 인디케이터":`<div class="x-tabs2"><span>홈</span><span>검색</span><span>저장</span><i></i></div>`,
"스테퍼":`<div class="x-stpr"><span>−</span><div class="x-roll"><span><em>1</em><em>2</em></span></div><span>+</span></div>`,
/* diagrams */
"플로차트":`<svg class="x-dg" viewBox="0 0 170 84"><rect x="4" y="32" width="34" height="20" rx="10"/><path class="x-ar" d="M38 42h14"/><path class="x-box" d="M70 26 L88 42 L70 58 L52 42Z"/><path class="x-ar" d="M88 42h14M70 58v14h32"/><rect x="102" y="32" width="30" height="20" rx="4"/><rect x="102" y="64" width="30" height="16" rx="4"/><path class="x-ar" d="M132 42h12"/><rect x="144" y="32" width="22" height="20" rx="10" class="x-f2"/></svg>`,
"마인드맵":`<svg class="x-dg" viewBox="0 0 170 84"><path class="x-ar" d="M85 42 C60 42 55 16 30 16M85 42 C60 42 55 68 30 68M85 42 C110 42 115 14 140 14M85 42 C110 42 115 42 142 42M85 42 C110 42 115 70 140 70"/><rect x="66" y="32" width="38" height="20" rx="10" class="x-f1"/><rect x="8" y="9" width="30" height="14" rx="7"/><rect x="8" y="61" width="30" height="14" rx="7"/><rect x="136" y="7" width="30" height="14" rx="7"/><rect x="138" y="35" width="28" height="14" rx="7"/><rect x="136" y="63" width="30" height="14" rx="7"/></svg>`,
"스윔레인":`<svg class="x-dg" viewBox="0 0 170 84"><line x1="0" y1="28" x2="170" y2="28"/><line x1="0" y1="56" x2="170" y2="56"/><text x="3" y="17">기획</text><text x="3" y="45">디자인</text><text x="3" y="73">개발</text><rect x="34" y="7" width="28" height="15" rx="3" class="x-f1"/><rect x="76" y="35" width="28" height="15" rx="3" class="x-f3"/><rect x="118" y="63" width="28" height="15" rx="3" class="x-f2"/><path class="x-ar" d="M62 14 H70 V42 H76M104 42 H112 V70 H118"/></svg>`,
"간트 차트":`<svg class="x-dg" viewBox="0 0 170 84"><line x1="40" y1="4" x2="40" y2="80"/><line x1="85" y1="4" x2="85" y2="80" style="stroke-dasharray:2 3"/><line x1="130" y1="4" x2="130" y2="80" style="stroke-dasharray:2 3"/><text x="2" y="17">조사</text><text x="2" y="35">설계</text><text x="2" y="53">개발</text><text x="2" y="71">출시</text><rect x="42" y="9" width="40" height="11" rx="4" class="x-f1"/><rect x="70" y="27" width="44" height="11" rx="4" class="x-f3"/><rect x="100" y="45" width="56" height="11" rx="4" class="x-f2"/><rect x="150" y="63" width="16" height="11" rx="4" class="x-f4"/></svg>`,
"2×2 매트릭스":`<svg class="x-dg" viewBox="0 0 170 84"><line x1="85" y1="2" x2="85" y2="82"/><line x1="20" y1="42" x2="150" y2="42"/><text x="90" y="10">급함</text><text x="122" y="52">중요</text><circle cx="110" cy="22" r="5" class="x-f3"/><circle cx="125" cy="30" r="4" class="x-f3"/><circle cx="55" cy="20" r="4" class="x-f1"/><circle cx="60" cy="64" r="5" class="x-f2"/><circle cx="112" cy="66" r="4" class="x-f4"/><circle cx="40" cy="58" r="3" class="x-f2"/></svg>`,
"피시본":`<svg class="x-dg" viewBox="0 0 170 84"><path class="x-ar" d="M8 42 H140M30 10 L50 42M70 10 L90 42M110 10 L128 42M30 74 L50 42M70 74 L90 42M110 74 L128 42"/><path d="M140 30 L166 42 L140 54Z" class="x-f3"/></svg>`,
"트리맵":`<svg class="x-dg" viewBox="0 0 170 84"><rect x="2" y="2" width="84" height="80" rx="4" class="x-f1"/><rect x="88" y="2" width="80" height="44" rx="4" class="x-f2"/><rect x="88" y="48" width="44" height="34" rx="4" class="x-f3"/><rect x="134" y="48" width="34" height="18" rx="3" class="x-f4"/><rect x="134" y="68" width="34" height="14" rx="3"/></svg>`,
"생키 다이어그램":`<svg class="x-dg" viewBox="0 0 170 84"><path class="x-sank" d="M12 18 C70 18 90 30 156 30" stroke="#0866ff" stroke-width="16"/><path class="x-sank" d="M12 46 C70 46 90 34 156 40" stroke="#19c3a0" stroke-width="10"/><path class="x-sank" d="M12 70 C70 70 90 66 156 66" stroke="#ff5c8a" stroke-width="18"/><rect x="4" y="8" width="8" height="70" rx="2" class="x-f1"/><rect x="156" y="18" width="8" height="58" rx="2" class="x-f2"/></svg>`,
"모달 대화상자":`<div class="x-scr"><div class="x-bar1"></div><div class="x-bar1" style="width:50%"></div><div class="x-bar1" style="width:60%"></div></div><span class="x-dim"></span><div class="x-dlg"><div class="x-bar1" style="width:80%"></div><div class="x-bar1" style="width:60%"></div><i><b></b><b></b></i></div>`,
"바텀 시트":`<div class="x-scr"><div class="x-bar1"></div><div class="x-bar1" style="width:50%"></div></div><div class="x-sheet"><div class="x-bar1" style="width:70%"></div><div class="x-bar1" style="width:50%"></div></div>`,
"드롭다운 메뉴":`<div class="x-dd"><div class="x-btn">정렬 ▾</div><div class="x-menu"><b></b><b></b><b></b></div></div>`,
"아코디언":`<div class="x-acc"><div><b></b></div><div class="x-op"><b></b><i></i><i style="width:70%"></i></div><div><b></b></div></div>`,
"빈 화면":`<div class="x-empty"><span class="x-box"></span><div class="x-bar1" style="width:70px"></div><div class="x-btn">새로 만들기</div></div>`,
"커맨드 팔레트":`<div class="x-cmdk"><b></b><i></i><i></i><i></i><span class="x-hl"></span></div>`,
/* layouts (post 25) */
"Hero section":`<div class="x-pg x-lay x-l-hero"><b class="x-hero"><i></i><i></i><u></u></b><b></b><b></b><b></b></div>`,
"Bento grid":`<div class="x-pg x-lay x-l-bento"><b class="x-ac"></b><b></b><b></b><b></b><b class="x-ac2"></b><b></b></div>`,
"Split screen":`<div class="x-pg x-lay x-l-split"><b class="x-img"></b><b class="x-txt"><i></i><i></i><i></i><u></u></b></div>`,
"Card grid":`<div class="x-pg x-lay x-l-cards"><b></b><b></b><b></b><b></b><b></b><b></b></div>`,
"Sidebar layout":`<div class="x-pg x-lay x-l-side"><b class="x-dk"><i></i><i></i><i></i><i></i></b><b class="x-txt"><i></i><i></i><i></i><i></i></b></div>`,
"Magazine layout":`<div class="x-pg x-lay x-l-mag"><b class="x-ttl"></b><b class="x-img"></b><b class="x-txt"><i></i><i></i><i></i><i></i><i></i></b></div>`,
"Dashboard":`<div class="x-pg x-lay x-l-dash"><b class="x-kp">1,289</b><b class="x-kp">90%</b><b class="x-kp">+12</b><b class="x-chart"><i style="height:40%"></i><i style="height:70%"></i><i style="height:55%"></i><i style="height:85%"></i><i style="height:62%"></i></b></div>`,
"Z-pattern":`<div class="x-pg x-l-z"><b style="left:8px;top:8px"></b><b style="right:8px;top:8px"></b><b style="left:8px;bottom:8px"></b><b class="x-ac" style="right:8px;bottom:8px"></b><svg viewBox="0 0 150 92"><path d="M22 18 H128 L22 74 H128"/></svg><span class="x-eye"></span></div>`,
"Full bleed":`<div class="x-l-bleed"><div class="x-fb"><i></i><i></i></div></div>`,
/* screen transitions (post 29) */
"Push":`<div class="x-ph2 x-t-push"><b class="x-sa"><i></i><i></i><i></i></b><b class="x-sb"><i></i><i></i></b></div>`,
"Modal present":`<div class="x-ph2 x-t-modal"><b class="x-sa"><i></i><i></i><i></i></b><span class="x-dm2"></span><b class="x-sb"><i></i><i></i></b></div>`,
"Fade through":`<div class="x-ph2 x-t-fade"><b class="x-sa"><i></i><i></i><i></i></b><b class="x-sb"><i></i><i></i></b></div>`,
"Card expand":`<div class="x-ph2 x-t-card"><b class="x-sa"><i></i><i></i><i></i></b><b class="x-cd"><i></i><i></i></b></div>`,
"Zoom":`<div class="x-ph2 x-t-zoom"><b class="x-sa x-icons"><u></u><u></u><u class="x-ac"></u><u></u><u></u><u></u></b><b class="x-sb"><i></i><i></i></b></div>`,
"Tab switch":`<div class="x-ph2 x-t-tab"><b class="x-strip"><span class="x-sa"><i></i><i></i></span><span class="x-sb"><i></i><i></i></span></b><b class="x-tbar"><s></s><u></u><u></u><u></u></b></div>`,
"Sheet expand":`<div class="x-ph2 x-t-sheet"><b class="x-sa"><i></i><i></i><i></i></b><b class="x-sh"><s></s><i></i><i></i></b></div>`,
/* text entrance (post 28) */
"Typewriter":`<div class="x-tx x-tw"><span style="--k:0">반</span><span style="--k:1">가</span><span style="--k:2">워</span><span style="--k:3">요</span><span class="x-caret"></span></div>`,
"Count up":`<div class="x-tx x-cu"><span class="x-num"></span><small>명 가입</small></div>`,
"Highlight":`<div class="x-tx x-hlt">핵심만 <mark>딱 세 줄</mark>로</div>`,
"Scramble":`<div class="x-tx x-scram"><span class="s1"></span><span class="s2"></span><span class="s3"></span><span class="s4"></span><span class="s5"></span></div>`,
"Blur in":`<div class="x-tx x-blur">선명하게</div>`
};
return D;
})();
