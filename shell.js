/* 闲笔:外壳。每个模板页都载入它。左上角一个写着模板名的按钮,点开是底部浮起的玻璃面板:
   先是一排(模板 / 页 / 设置三个标签),往上拉或点小横条变成一屏。
   样子和交互定自原型 proto-1213-glass(结构「上拉」、质感「液态」,2026-12-14 选定;原型已打包,见 README)。
   ?demo=1(截图用)时不出现。 */
(function () {
  'use strict';
  const B = window.Book; if (!B || B.demo) return;
  const TPLS = [
    ['a-paper', '纸', '白纸上写，句子写完页边晕开颜料', 'a'],
    ['b-canvas', '画板', '深色画板，一句话散成粒子再聚成一个东西', 'b'],
    ['c-type', '活字', '写完一句，字自己动起来排成形', 'c'],
    ['d-scroll', '长卷', '每句长出一段水墨山水', 'd'],
    ['e-vine', '藤', '字沿着茎生长，句末开花', 'e'],
    ['f-sound', '声', '每个字一个音，一句一条八音盒纸带', 'f'],
    ['g-develop', '显影', '写时是白纸，点「显影」印成一张卡片', 'g'],
    ['h-brush', '笔', '一支笔跟着打字的快慢画', 'h'],
    ['i-collage', '剪纸', '每句一张纸条，落下几片剪纸', 'i']
  ];
  if (TPLS.some(t => t[0] === B.tpl)) B.setTpl(B.tpl);
  const me = TPLS.find(t => t[0] === B.tpl);

  // 别的标签页改了这一页或翻了页:这个标签页停止写入并重新载入,免得旧内容盖掉新内容
  addEventListener('storage', e => { if (e.key === B.pageKey() || e.key === 'mn:cur') { B.freeze(); location.reload(); } });

  const BRAND = '闲笔';            // 名字(2026-12-14 定,英文 Idle Pen)只写在这里和 index.html。界面上叫「主题」「笔记」(2026-12-14 定),代码里仍叫模板(tpl)、页(page)
  const ICON = {
    pen: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M8.2 3.2H4.6A1.9 1.9 0 0 0 2.7 5.1v8.3a1.9 1.9 0 0 0 1.9 1.9h8.3a1.9 1.9 0 0 0 1.9-1.9V9.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M13.6 2.3l2.1 2.1-6.3 6.3-2.7.6.6-2.7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.8 4.3h10.4M6.3 4.3V2.9h3.4v1.4M4.2 4.3l.6 8.4a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9l.6-8.4M6.7 7v3.8M9.3 7v3.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 2l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    gear: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="2.24 2.24"/><circle cx="8" cy="8" r="4.3" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    dots: '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="2.5" cy="7" r="1.3" fill="currentColor"/><circle cx="7" cy="7" r="1.3" fill="currentColor"/><circle cx="11.5" cy="7" r="1.3" fill="currentColor"/></svg>',
    ok: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 6.3l2.3 2.3 4.5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const host = document.createElement('div');
  host.id = 'mn-shell'; host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host { all: initial; --ink: #1d1d1f; --ink2: #3a3a3c; --ink3: #434348; --ink4: #5c5c61; --ico: #3a3a3c;
      --acc: #0071e3; --acct: #004f9e; --btn: #0071e3; --btn2: #0064c8; --danger: #c4001a; --cur: rgba(0,113,227,.1);
      /* 液态玻璃:外框几乎全透、只轻轻模糊;字都放在白色小卡片(--card)上。--solid 是用不了毛玻璃时的底 */
      --fill: rgba(255,255,255,.12); --bf: blur(10px) saturate(1.7) brightness(1.04); --edge: rgba(255,255,255,.6); --card: rgba(255,255,255,.84); --solid: #f6f6f8;
      --shadow: 0 30px 80px rgba(0,0,0,.28), 0 2px 8px rgba(0,0,0,.1), inset 0 1.5px 0 rgba(255,255,255,.9), inset 0 -1px 0 rgba(255,255,255,.4), inset 0 0 30px rgba(255,255,255,.2);
      --sheen: radial-gradient(120% 90px at 50% 0, rgba(255,255,255,.34), rgba(255,255,255,0) 70%); }
    * { box-sizing: border-box; }
    button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    button:focus-visible { outline: 2px solid #0071e3; outline-offset: 2px; }
    svg { display: block; }

    /* 左上角的按钮:写着现在的模板名,带一个向下的小箭头 */
    #open { position: fixed; left: 12px; top: 10px; height: 34px; padding: 0 10px 0 13px; display: flex; align-items: center; gap: 5px; border-radius: 999px;
      font: 600 13px/1 -apple-system, "PingFang SC", "Hiragino Sans GB", sans-serif; color: #1d1d1f; white-space: nowrap;
      background: rgba(255,255,255,.7); border: 1px solid rgba(255,255,255,.8); -webkit-backdrop-filter: blur(16px) saturate(1.6); backdrop-filter: blur(16px) saturate(1.6);
      box-shadow: 0 1px 2px rgba(0,0,0,.06), 0 4px 14px rgba(0,0,0,.1); opacity: .88; transition: opacity .2s; }
    #open:hover, #open:focus-visible, :host(.on) #open { opacity: 1; }
    #open svg { width: 10px; height: 10px; opacity: .6; transition: transform .25s; }
    :host(.on) #open svg { transform: rotate(180deg); }
    @media (pointer: coarse) { #open::after { content: ''; position: absolute; inset: -6px; } }

    #veil { position: fixed; inset: 0; background: rgba(0,0,0,.12); opacity: 0; pointer-events: none; transition: opacity .25s, background .25s; }
    :host(.on) #veil { opacity: 1; pointer-events: auto; }
    :host([data-v="a"]) #veil { background: transparent; }

    /* 面板:从底部浮起。data-v="a" 是一排(分栏),"b" 是一屏;先开成一排,往上拉成一屏。
       --kb 是手机键盘占的高度,--vh 是看得见的高度(脚本算) */
    #panel { position: fixed; left: 50%; bottom: calc(max(16px, env(safe-area-inset-bottom, 0px)) + var(--kb, 0px)); width: min(880px, calc(100vw - 32px));
      max-height: min(620px, calc(var(--vh, 100vh) - 76px)); display: flex; flex-direction: column; overflow: hidden; visibility: hidden; color: var(--ink);
      font: 400 14px/1.5 -apple-system, "PingFang SC", "Hiragino Sans GB", sans-serif;
      background: var(--sheen), var(--fill); -webkit-backdrop-filter: var(--bf); backdrop-filter: var(--bf);
      border: 1px solid var(--edge); border-radius: 26px; box-shadow: var(--shadow);
      transform: translate(-50%, calc(100% + 48px + var(--kb, 0px)));
      transition: transform .34s cubic-bezier(.2,.8,.2,1), opacity .2s, visibility 0s .34s; }
    :host(.on) #panel { visibility: visible; transition-delay: 0s; transform: translate(-50%, 0); }
    /* 浏览器不支持毛玻璃,或系统设了「降低透明度」:换成不透明底 */
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { #panel { background: var(--solid); } #open { background: #f6f6f8; } }
    @media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { #panel { background: var(--solid); -webkit-backdrop-filter: none; backdrop-filter: none; } #open { background: #f6f6f8; -webkit-backdrop-filter: none; backdrop-filter: none; } }

    /* 面板顶部:整条能拖;小横条能点(展开/收回)也能拖 */
    header { flex: none; position: relative; display: flex; align-items: center; gap: 8px; min-height: 62px; padding: 20px 10px 2px; touch-action: none; cursor: grab; }
    #brand { margin-right: auto; padding: 5px 14px; border-radius: 999px; background: var(--card); font-weight: 600; font-size: 15px; }
    #grab { position: absolute; left: 50%; top: 10px; width: 36px; height: 5px; margin-left: -18px; border-radius: 3px; cursor: inherit;
      background: rgba(255,255,255,.92); box-shadow: 0 0 0 .5px rgba(0,0,0,.3), 0 1px 2px rgba(0,0,0,.25); }
    #grab::after { content: ''; position: absolute; inset: -10px -36px; }
    .ic { flex: none; position: relative; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--card); color: var(--ico); }
    .ic svg { width: 14px; height: 14px; }
    #more { display: none; }
    :host([data-v="b"]) #more { display: grid; }
    :host(.more) #more { background: var(--ink); color: #fff; }
    .dot { display: none; width: 7px; height: 7px; border-radius: 50%; background: #ff9f0a; }
    :host(.due) .dot { display: inline-block; }
    #more svg { width: 15px; height: 15px; }
    #more .dot { position: absolute; right: 0; top: 0; box-shadow: 0 0 0 2px #fff; }
    #tabs { display: none; margin-right: auto; padding: 3px; gap: 2px; border-radius: 999px; background: var(--card); }
    :host([data-v="a"]) #tabs { display: flex; }
    :host([data-v="a"]) #brand { display: none; }
    #tabs button { display: flex; align-items: center; gap: 5px; padding: 7px 14px; border-radius: 999px; font-size: 13.5px; font-weight: 500; line-height: 1.3; color: var(--ink2); white-space: nowrap; }
    #tabs button[aria-selected="true"] { background: #fff; color: var(--ink); box-shadow: 0 1px 3px rgba(0,0,0,.13); }
    #tabs small { font-size: 12px; color: var(--ink3); font-variant-numeric: tabular-nums; }
    @media (pointer: coarse) {
      .ic::after { content: ''; position: absolute; inset: -6px; }
      header { padding-top: 24px; min-height: 68px; }
      #tabs button { min-height: 40px; padding: 0 13px; }
      #tabs { padding: 2px; }
      :host([data-v="b"]) #grab::after { inset: -10px -36px -34px; }      /* 一屏:小横条下面那块空白也算它,好点 */
    }
    /* 一排和一屏互换时,里面的东西淡入 */
    :host(.swap) #scroll, :host(.swap) header > :not(#grab) { animation: swapin .26s ease both; }
    @keyframes swapin { from { opacity: 0; } }
    @media (hover: hover) { header:hover #grab { background: rgba(0,0,0,.34); } .ic:hover { background: #fff; } :host(.more) #more:hover { background: var(--ink); } }

    #scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 10px 10px; }
    h2 { display: flex; align-items: baseline; gap: 8px; margin: 12px 0 10px; font-size: 12.5px; font-weight: 600; line-height: 1.2; color: var(--ink2); }
    h2 small { font-size: 12px; font-weight: 400; color: var(--ink3); }
    :host([data-v="a"]) section, :host([data-v="a"]) h2 { display: none; }
    :host([data-v="a"][data-tab="t"]) #sT, :host([data-v="a"][data-tab="p"]) #sP, :host([data-v="a"][data-tab="k"]) #sK { display: block; }
    :host([data-v="a"]) #scroll { min-height: 204px; }
    :host([data-v="a"][data-tab="k"]) #scroll { display: none; }
    /* 模板、页各一张白卡片 */
    #sT, #sP { background: var(--card); border-radius: 18px; padding: 1px 12px 12px; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,.08), 0 6px 18px rgba(0,0,0,.06); }

    /* 模板 */
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .t { position: relative; display: block; text-align: left; border-radius: 15px; overflow: hidden; background: #fff;
      box-shadow: 0 1px 3px rgba(0,0,0,.1); transition: transform .22s cubic-bezier(.2,.8,.2,1), box-shadow .22s; }
    .t img { display: block; width: 100%; aspect-ratio: 16/10; object-fit: cover; background: #e9e9ee; }
    .t span { display: block; margin: 6px 11px 8px; font-size: 13.5px; font-weight: 600; white-space: nowrap; }
    .t .ck { display: none; position: absolute; right: 7px; top: 7px; width: 22px; height: 22px; border-radius: 50%; place-items: center; background: var(--btn); color: #fff; box-shadow: 0 0 0 2px #fff; }
    .t .ck svg { width: 12px; height: 12px; }
    .t[aria-current="true"] { box-shadow: 0 0 0 2.5px var(--acc), 0 8px 22px rgba(0,113,227,.2); }
    .t[aria-current="true"] .ck { display: grid; }
    @media (hover: hover) { .t:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(0,0,0,.15); }
      .t[aria-current="true"]:hover { box-shadow: 0 0 0 2.5px var(--acc), 0 10px 24px rgba(0,113,227,.24); } }
    :host([data-v="a"]) .grid { display: flex; gap: 12px; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scrollbar-width: none; margin: 0 -12px; padding: 10px 12px 12px; }
    :host([data-v="a"]) .grid::-webkit-scrollbar { display: none; }
    :host([data-v="a"]) .t { flex: 0 0 168px; scroll-snap-align: center; border-radius: 17px; }
    #tiprow { display: flex; align-items: center; margin: 9px 2px 0; min-height: 24.75px; }      /* 高度是原来「展开全部」按钮的高(2026-12-14 去掉),留着让面板大小不变 */
    #tip { flex: 1; min-width: 0; font-size: 13px; color: var(--ink2); }
    #tip b { font-weight: 600; color: var(--ink); margin-right: 7px; }
    :host([data-v="a"]) #tiprow { margin-top: 0; }
    @media (pointer: coarse) { #tiprow { min-height: 32px; } }

    /* 页 */
    .hd { display: flex; align-items: center; gap: 10px; min-height: 40px; }
    .hd h2 { margin: 0 auto 0 0; }
    :host([data-v="a"]) .hd { display: none; }
    :host([data-v="a"]) #sP { padding-top: 6px; }
    /* 新建笔记:一排里是顶栏上的写字图标(只在「笔记」标签下),一屏里在「笔记」标题右边 */
    #new, #new2 { color: var(--acc); } #new svg, #new2 svg { width: 16px; height: 16px; }
    #new { display: none; } :host([data-v="a"][data-tab="p"]) #new { display: grid; }
    #new2 { background: rgba(0,113,227,.1); }
    @media (hover: hover) { #new2:hover { background: rgba(0,113,227,.17); } }
    #tools[hidden] { display: none; }
    .srch { display: block; width: 100%; height: 36px; margin: 2px 0 6px; padding: 0 12px; border: 0; border-radius: 11px; background: rgba(0,0,0,.055); color: var(--ink);
      font: inherit; font-size: 14px; outline: none; -webkit-appearance: none; appearance: none; }
    .srch::placeholder { color: var(--ink4); opacity: 1; }
    .srch:focus-visible { box-shadow: 0 0 0 2px #0071e3; }
    @media (pointer: coarse) { .srch { font-size: 16px; height: 40px; } }      /* 手机上不到 16px 的输入框,点进去页面会被放大 */
    mark { background: rgba(255,204,0,.45); color: inherit; border-radius: 3px; }
    #pages { margin-top: 4px; }
    .row { display: flex; align-items: center; border-radius: 12px; }
    .row[aria-current="true"] { background: var(--cur); }
    .pg { flex: 1; min-width: 0; display: block; text-align: left; padding: 8px 12px; }
    .pg u { display: block; text-decoration: none; font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pg i { display: block; font-style: normal; font-size: 12px; color: var(--ink3); font-variant-numeric: tabular-nums; }
    .pg i em { font-style: normal; font-weight: 600; color: var(--acct); }
    /* 日期栏(2026-12-15 定):每行左边写几号、几月,同一天写了几条只写一次;没有分段标题,只有往年的前面有一行年份。搜索时不用日期栏 */
    .pg.dr { position: relative; display: flex; align-items: center; padding-left: 4px; }
    .rail { flex: none; width: 44px; margin-right: 6px; display: flex; flex-direction: column; align-items: center; color: var(--ink3); font-variant-numeric: tabular-nums; }
    .rail b { font-size: 17px; font-weight: 600; line-height: 1.15; color: var(--ink2); } .rail small { font-size: 10.5px; line-height: 1.2; }
    .tx { flex: 1; min-width: 0; display: block; }
    .vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }      /* 只给读屏:完整的日期 */
    .sec { display: flex; align-items: center; gap: 10px; margin: 16px 12px 4px; font-size: 12px; font-weight: 400; line-height: 1.2; color: var(--ink4); }
    .sec::after { content: ''; flex: 1; height: 1px; background: rgba(0,0,0,.08); }
    #pages > .sec:first-child { margin-top: 8px; }
    .none { padding: 18px 12px; font-size: 13px; color: var(--ink3); }
    .x { flex: none; min-width: 44px; min-height: 40px; padding: 0 12px; border-radius: 10px; font-size: 12.5px; color: var(--ink3); }
    .x.xi { display: grid; place-items: center; color: var(--ink4); }
    .x.xi svg { width: 16px; height: 16px; }
    @media (pointer: coarse) { .x { min-height: 44px; } }
    @media (hover: hover) { .row:not([aria-current="true"]):hover { background: rgba(0,0,0,.045); } .x:hover { color: var(--ink); } }
    /* 每行「…」点开的小菜单 */
    .menu { position: absolute; z-index: 5; min-width: 136px; padding: 5px; border-radius: 14px; background: #fff; box-shadow: 0 10px 34px rgba(0,0,0,.22), 0 0 0 1px rgba(0,0,0,.06); }
    .mi { display: flex; align-items: center; gap: 9px; width: 100%; padding: 9px 12px; border-radius: 10px; font-size: 14px; text-align: left; }
    .mi.danger { color: var(--danger); } .mi svg { width: 16px; height: 16px; }
    @media (hover: hover) { .mi:hover { background: rgba(0,0,0,.05); } }
    @media (pointer: coarse) { .mi { min-height: 44px; } }
    /* 最近删除:列表下面折叠的一行 */
    .fold { display: flex; align-items: center; gap: 7px; width: 100%; margin-top: 10px; padding: 12px 12px 4px; border-top: 1px solid rgba(0,0,0,.08); font-size: 13px; color: var(--ink3); text-align: left; }
    .fold small { font-size: 12px; font-variant-numeric: tabular-nums; }
    .fold svg { width: 10px; height: 10px; margin-left: auto; transition: transform .2s; }
    .fold[aria-expanded="true"] svg { transform: rotate(90deg); }
    .tw { margin-top: 4px; }
    .tnote { display: flex; align-items: center; gap: 8px; margin: 4px 12px 0; font-size: 12px; color: var(--ink3); }
    .clr { margin-left: auto; min-height: 32px; padding: 0 4px; font-size: 12.5px; color: var(--danger); white-space: nowrap; }
    @media (pointer: coarse) { .fold { min-height: 44px; } .clr { min-height: 44px; } }
    /* 删掉之后底下出来的一条:能撤销 */
    #toast { position: absolute; left: 50%; bottom: 14px; z-index: 6; display: flex; align-items: center; gap: 12px; padding: 9px 15px; border-radius: 999px; background: rgba(20,20,22,.92); color: #fff;
      font-size: 13px; white-space: nowrap; opacity: 0; visibility: hidden; transform: translate(-50%, 16px); transition: opacity .2s, transform .2s, visibility 0s .2s; box-shadow: 0 6px 20px rgba(0,0,0,.25); }
    #toast.on { opacity: 1; visibility: visible; transform: translate(-50%, 0); transition-delay: 0s; }
    #toast button { color: #6cb6ff; font-weight: 600; }
    @media (pointer: coarse) { #toast button::after { content: ''; position: absolute; inset: -12px; } #toast button { position: relative; } }

    /* 设置(里面是导出和备份;2026-12-15 从「导出·备份」改名):一排里是第三个标签,一屏里是右上角齿轮点开的菜单 */
    .kh { margin: 8px 12px 4px; line-height: 1.5; }
    #sK { display: none; flex: none; border-radius: 18px; }
    .k { display: block; width: 100%; text-align: left; padding: 9px 12px; border-radius: 12px; }
    .k b { display: block; font-size: 14px; font-weight: 600; }
    .k i { display: block; font-style: normal; font-size: 12.5px; color: var(--ink3); }
    @media (hover: hover) { .k:hover { background: rgba(0,0,0,.05); } }
    .note { margin: 8px 12px 0; font-size: 12.5px; line-height: 1.6; color: var(--ink3); }
    input[type=file] { display: none; }
    :host([data-v="a"]) #sK { margin: 0 10px 10px; padding: 6px 8px 16px; min-height: 204px; background: var(--card); }
    :host([data-v="b"]) #sK { position: absolute; right: 12px; top: 56px; width: min(336px, calc(100% - 24px)); padding: 6px 6px 14px;
      background: #fff; box-shadow: 0 14px 44px rgba(0,0,0,.22), 0 0 0 1px rgba(0,0,0,.06); }
    :host([data-v="b"].more) #sK { display: block; }

    /* 一屏:电脑上左边模板、右边页(页多了在卡片里滚) */
    @media (min-width: 701px) {
      :host([data-v="b"]) #scroll { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 10px; }
      :host([data-v="b"]) #sP { contain: size; overflow-y: auto; overscroll-behavior: contain; }
      :host([data-v="b"]) .hd { margin-top: 2px; }
    }
    @media (max-width: 700px) {
      #panel { bottom: calc(max(8px, env(safe-area-inset-bottom, 0px)) + var(--kb, 0px)); width: calc(100vw - 16px); max-height: calc(var(--vh, 100vh) - 64px); border-radius: 24px; }
      #open { left: 8px; padding: 0 8px 0 11px; gap: 3px; }
      header { padding-left: 8px; padding-right: 8px; }
      #scroll { padding: 0 8px 8px; }
      :host([data-v="a"]) #scroll { min-height: 176px; }
      .grid { gap: 8px; }
      .t span { margin: 5px 9px 7px; font-size: 13px; }
      :host([data-v="a"]) .grid { gap: 10px; }
      :host([data-v="a"]) .t { flex-basis: 132px; }
      :host([data-v="a"]) #sK { margin: 0 8px 8px; }
      :host([data-v="b"]) #sP { margin-top: 10px; }
    }

    #hint { position: fixed; top: 13px; left: 0; height: 28px; padding: 0 11px; display: none; align-items: center; border-radius: 999px; background: rgba(20,20,22,.88); color: #fff;
      font: 500 12.5px/1 -apple-system, "PingFang SC", sans-serif; white-space: nowrap; box-shadow: 0 4px 14px rgba(0,0,0,.18); pointer-events: none; opacity: 0; transition: opacity .35s; }
    #hint::before { content: ''; position: absolute; left: -4px; top: 50%; width: 9px; height: 9px; margin-top: -4.5px; background: inherit; transform: rotate(45deg); border-radius: 2px; }
    #hint.on { display: flex; } #hint.in { opacity: 1; }
    #warn { position: fixed; left: 50%; top: 10px; transform: translateX(-50%); max-width: 86vw; background: #a5321f; color: #fff;
      font: 500 13px/1.5 -apple-system, "PingFang SC", sans-serif; padding: 8px 14px; border-radius: 6px; display: none; }
    #warn.on { display: block; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  </style>
  <button id="open" type="button" aria-haspopup="dialog" aria-expanded="false" title="换主题、看笔记、导出"><span id="openName"></span>${ICON.down}</button>
  <div id="hint" role="status"></div>
  <div id="warn" role="alert"></div>
  <div id="veil"></div>
  <div id="panel" role="dialog" aria-label="换主题、看笔记、导出">
    <header id="head">
      <button id="grab" type="button" aria-expanded="false" aria-label="展开全部"></button>
      <b id="brand">${BRAND}</b>
      <div id="tabs" role="tablist" aria-label="分栏">
        <button type="button" role="tab" data-tab="t">主题</button>
        <button type="button" role="tab" data-tab="p">笔记<small id="pc"></small></button>
        <button type="button" role="tab" data-tab="k">设置<i class="dot"></i></button>
      </div>
      <button class="ic" id="new" type="button" aria-label="新建笔记" title="新建笔记">${ICON.pen}</button>
      <button class="ic" id="more" type="button" aria-label="设置" aria-expanded="false" title="设置">${ICON.gear}<i class="dot"></i></button>
      <button class="ic" id="close" type="button" aria-label="收起" title="收起（Esc）">${ICON.x}</button>
    </header>
    <div id="scroll">
      <section id="sT">
        <h2>主题<small>换主题，字不变</small></h2>
        <div class="grid" id="grid"></div>
        <div id="tiprow"><div id="tip"></div></div>
      </section>
      <section id="sP">
        <div class="hd"><h2>笔记</h2><button class="ic" id="new2" type="button" aria-label="新建笔记" title="新建笔记">${ICON.pen}</button></div>
        <div id="tools" hidden><input class="srch" id="q" type="search" placeholder="搜索笔记" aria-label="搜索笔记" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></div>
        <div id="pages"></div>
        <div id="trashBox"></div>
      </section>
    </div>
    <div id="toast" role="status"></div>
    <section id="sK">
      <h2 class="kh">设置</h2>
      <button class="k" id="md" type="button"><b>导出全部文字</b><i>所有笔记合成一个文档，拿去别处用</i></button>
      <button class="k" id="bk" type="button"><b>下载备份</b><i>存成一个文件，换浏览器、换手机时用</i></button>
      <button class="k" id="rs" type="button"><b>导入备份</b><i>把备份里的笔记加回来；同一条留较新的那份</i></button>
      <input type="file" id="file" accept=".json,application/json">
      <div class="note" id="bkNote"></div>
    </section>
  </div>`;
  const $ = id => root.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  // 不抢输入框的焦点,也不让模板自己的全局点击处理碰到这里
  const inQ = e => { const t = e.composedPath()[0]; return !!t && t.id === 'q'; };      // 是不是搜索框里的事
  host.addEventListener('mousedown', e => { e.stopPropagation(); if (!inQ(e)) e.preventDefault(); });
  for (const t of ['keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'paste', 'compositionstart', 'compositionupdate', 'compositionend']) host.addEventListener(t, e => { if (inQ(e)) e.stopPropagation(); });   // 在搜索框里打的字不让主题听到(有的主题一听到按键就把焦点拿回去)
  for (const t of ['click', 'pointerdown', 'pointerup', 'mouseup', 'touchstart', 'wheel']) host.addEventListener(t, e => e.stopPropagation());

  $('openName').textContent = me ? me[1] : '本';
  let on = false, morphT = 0;
  const isUp = () => host.dataset.v === 'b';      // 一屏(展开着)
  function setMore(v) { host.classList.toggle('more', v); $('more').setAttribute('aria-expanded', String(v)); }
  function setTab(t) { host.dataset.tab = t; ss.set('mn:tab', t); for (const b of $('tabs').children) b.setAttribute('aria-selected', String(b.dataset.tab === t)); if (t === 't') centerCur(); }
  let backTo = null;      // 打开面板前焦点在哪(一般是写字的地方)
  function show(v) {
    if (v && !on) { backTo = document.activeElement !== host ? document.activeElement : null; setQuery(''); trashOpen = false; }
    on = v; host.classList.toggle('on', v); $('open').setAttribute('aria-expanded', String(v));
    if (v) { render(); centerCur(); return; }
    setMore(false); closeMenu();
    if (root.activeElement === $('q')) {      // 焦点在搜索框里:收起时还回去(手机上只收键盘,不再弹起来)
      $('q').blur(); if (backTo && backTo.isConnected && backTo.focus && !matchMedia('(pointer: coarse)').matches) backTo.focus({ preventScroll: true });
    }
  }
  $('open').addEventListener('click', () => {
    // 手机上先收起键盘,面板才不会被键盘挡住
    if (!on && matchMedia('(pointer: coarse)').matches && document.activeElement && document.activeElement.blur) document.activeElement.blur();
    show(!on);
  });
  $('close').addEventListener('click', () => show(false));
  $('veil').addEventListener('click', () => show(false));
  $('more').addEventListener('click', e => { e.stopPropagation(); setMore(!host.classList.contains('more')); });
  $('sK').addEventListener('click', e => e.stopPropagation());
  $('panel').addEventListener('click', () => { closeMenu(); if (isUp()) setMore(false); });        // 点菜单以外的地方收起菜单
  $('scroll').addEventListener('scroll', () => closeMenu(), { passive: true }); $('sP').addEventListener('scroll', () => closeMenu(), { passive: true });
  for (const b of $('tabs').children) b.addEventListener('click', () => setTab(b.dataset.tab));
  addEventListener('keydown', e => {
    if (!on) return;
    if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); if (closeMenu(true)) return; if (isUp() && host.classList.contains('more')) setMore(false); else if (query) { setQuery(''); render(); } else show(false); return; }
    // 面板开着时接着打字:自己收起,不用先去关
    if (document.activeElement !== host && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key.length === 1 || e.key === 'Process' || e.isComposing)) show(false);
  }, true);

  // 手机:看得见的高度和键盘高度(键盘弹着时面板停在键盘上面)
  const vv = window.visualViewport;
  function fit() {
    const zoomed = vv && vv.scale > 1.01;
    host.style.setProperty('--vh', (vv && !zoomed ? vv.height : innerHeight) + 'px');
    host.style.setProperty('--kb', (vv && !zoomed ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0) + 'px');
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } addEventListener('resize', fit); fit();

  // 面板顶部能拖:往上拖成一屏,往下拖收回一排,再往下拖收起;点小横条也行
  let drag = null; const head = $('head'), panel = $('panel');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  function swapFade() { host.classList.remove('swap'); void panel.offsetHeight; host.classList.add('swap'); }
  function settle(from, to) {      // 面板高度从 from 过渡到 to,完了交还给样式表
    clearTimeout(morphT); panel.style.transition = 'none'; panel.style.height = from + 'px'; void panel.offsetHeight;
    panel.style.transition = 'height .32s cubic-bezier(.2,.8,.2,1)'; panel.style.height = to + 'px';
    morphT = setTimeout(() => { panel.style.transition = ''; panel.style.height = ''; }, 360);
  }
  function commitUp(v) { host.dataset.v = v ? 'b' : 'a'; ss.set('mn:up', v ? '1' : ''); setMore(false); $('grab').setAttribute('aria-expanded', String(v)); if (!v) centerCur(); }
  function setUp(v, anim) {       // 一排(分栏) ↔ 一屏
    if (v === isUp()) return;
    clearTimeout(morphT); panel.style.transition = ''; panel.style.height = '';
    const h0 = panel.getBoundingClientRect().height;
    commitUp(v);
    if (anim === false || !on) return;
    const h1 = panel.getBoundingClientRect().height; swapFade();
    if (Math.abs(h1 - h0) > 2) settle(h0, h1);
  }
  head.addEventListener('pointerdown', e => {
    const btn = e.target.closest('button');
    if ((btn && btn.id !== 'grab') || e.button > 0) return;
    drag = { y: e.clientY, d: 0, t: e.timeStamp, grab: !!btn, mode: '' };
    try { head.setPointerCapture(e.pointerId); } catch (err) {}
  });
  head.addEventListener('pointermove', e => {
    if (!drag) return; const d = drag.d = e.clientY - drag.y;
    if (!drag.mode) {                       // 动了 8 像素才算拖;这一下的方向决定是改高度还是收起
      if (Math.abs(d) < 8) return;
      const up = isUp(); drag.mode = up || d < 0 ? 'size' : 'close';
      clearTimeout(morphT); panel.style.transition = 'none'; panel.style.height = '';
      if (drag.mode === 'size') {           // 量出一排和一屏各有多高;拖的时候一直用一屏的摆法,高度跟着手指
        const cur = panel.getBoundingClientRect().height; setMore(false);
        host.dataset.v = up ? 'a' : 'b'; const other = panel.getBoundingClientRect().height; host.dataset.v = 'b';
        drag.lo = Math.min(cur, other); drag.hi = Math.max(cur, other); drag.from = cur; if (!up) swapFade();
      }
    }
    if (drag.mode === 'close') panel.style.transform = 'translate(-50%, ' + Math.max(0, d) + 'px)';
    else panel.style.height = clamp(drag.from - d, drag.lo, drag.hi) + 'px';
  });
  const dragEnd = e => {
    if (!drag) return; const g = drag; drag = null;
    if (g.mode === 'close') { panel.style.transition = ''; panel.style.transform = ''; if (g.d > 70) show(false); return; }
    if (!g.mode) { if (g.grab && e.type === 'pointerup') setUp(!isUp()); return; }      // 没拖动,点在小横条上:展开或收回
    const h = panel.getBoundingClientRect().height, part = (h - g.lo) / Math.max(1, g.hi - g.lo), speed = g.d / Math.max(1, e.timeStamp - g.t);   // speed:像素每毫秒,向下为正
    const toUp = e.type === 'pointercancel' ? g.from === g.hi : speed < -.4 ? true : speed > .4 ? false : part > .5;
    commitUp(toUp); if (!toUp) swapFade();
    settle(h, toUp ? g.hi : g.lo);
  };
  head.addEventListener('pointerup', dragEnd); head.addEventListener('pointercancel', dragEnd);
  $('grab').addEventListener('click', e => { if (e.detail === 0) setUp(!isUp()); });      // 键盘(回车、空格)

  function centerCur() { const g = $('grid'), c = g.querySelector('[aria-current="true"]'); if (c && g.scrollWidth > g.clientWidth) g.scrollLeft = c.offsetLeft - (g.clientWidth - c.offsetWidth) / 2; }
  $('grid').addEventListener('wheel', e => { const g = e.currentTarget; if (g.scrollWidth > g.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { g.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

  const flush = () => dispatchEvent(new Event('book:flush'));   // 让延迟存稿的模板先把手里的存掉
  function go(file) { location.href = file; }
  function count(t) { return t.replace(/\s/g, '').length; }
  function firstLine(t) { const s = t.trim().split('\n')[0]; return s.length > 40 ? s.slice(0, 40) + '…' : s; }
  function when(ms) {
    const now = Date.now(), d = B.day(ms), hm = B.stamp(ms).slice(11);
    if (d === B.day(now)) return '今天 ' + hm;
    if (d === B.day(now - 864e5)) return '昨天 ' + hm;
    const D = new Date(ms); return (D.getFullYear() === new Date(now).getFullYear() ? '' : D.getFullYear() + ' 年 ') + (D.getMonth() + 1) + ' 月 ' + D.getDate() + ' 日';
  }
  function whenIn(ms) {      // 有日期栏时每行小字里的时间:几号已经在栏里,这里只说周几和几点;完整的日期留给读屏
    const w = when(ms); if (/^[今昨]天/.test(w)) return esc(w);
    return '<span class="vh">' + esc(w) + ' </span>周' + '日一二三四五六'[new Date(ms).getDay()] + ' ' + B.stamp(ms).slice(11);
  }
  const tipOf = t => '<b>' + esc(t[1]) + '</b>' + esc(t[2]);

  /* 笔记列表(2026-12-14 第八轮定):新建是写字图标;上面一个搜索框;每行一个「…」,点开再点「删除」,删后能撤销;「最近删除」是列表下面折叠的一行 */
  let query = '', trashOpen = false, menu = null, toastT = 0;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (tag === 'button') e.type = 'button'; if (html != null) e.innerHTML = html; return e; };
  const scroller = () => [$('sP'), $('scroll')].find(e => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY));
  function toast(msg, undo) {
    const t = $('toast'); clearTimeout(toastT); t.textContent = msg;
    if (undo) { const u = el('button', '', '撤销'); u.addEventListener('click', () => { t.classList.remove('on'); undo(); }); t.append(u); }
    t.classList.add('on'); toastT = setTimeout(() => t.classList.remove('on'), 5000);
  }
  const toastDel = id => { const kept = B.trash().some(x => x.id === id); toast(kept ? '已移到最近删除' : '已删除', kept ? () => { if (B.restore(id)) render(); } : null); };   // 空白的不进「最近删除」,也就没得撤销
  function closeMenu(focus) {
    if (!menu) return false;
    const x = menu.owner, had = menu.contains(root.activeElement); menu.remove(); menu = null;
    if (x.isConnected) { x.setAttribute('aria-expanded', 'false'); if (focus && had) x.focus(); }
    return true;
  }
  function doNew() {
    flush(); const c = B.list().find(p => p.id === B.id);
    if (c && !c.t.trim()) return show(false);      // 这条还空着:它就是新的一条,收起面板接着写
    B.newPage(); B.freeze(); location.reload();
  }
  function doDelete(p, isCur) {
    closeMenu();
    if (!B.remove(p.id)) return toast('没删成');
    if (isCur) { ss.set('mn:reopen', '1'); ss.set('mn:undo', p.id); location.reload(); return; }      // 删的是正在写的这条:重新载入后再出「撤销」
    render(); toastDel(p.id);
  }
  function rowMenu(x, p, isCur, byKey) {
    if (menu && menu.owner === x) return closeMenu(byKey); closeMenu();
    const m = menu = el('div', 'menu'); m.owner = x; m.setAttribute('role', 'menu'); x.setAttribute('aria-expanded', 'true');
    const d = el('button', 'mi danger', ICON.trash + '<span>删除</span>'); d.setAttribute('role', 'menuitem');
    d.addEventListener('click', e => { e.stopPropagation(); doDelete(p, isCur); });
    m.append(d); panel.append(m);
    const pr = panel.getBoundingClientRect(), r = x.getBoundingClientRect(), mh = m.offsetHeight, below = r.bottom + mh <= pr.bottom - 8;
    m.style.right = Math.max(8, pr.right - r.right + 4) + 'px'; m.style.top = Math.max(8, below ? r.bottom - pr.top - 4 : r.top - pr.top - mh + 4) + 'px';
    if (byKey) d.focus();
  }
  function snippet(t, re) {      // 搜到的那一段:前面留十来个字,搜的字标出来
    const m = re.exec(t), i = m.index, line = t.lastIndexOf('\n', i - 1) + 1, a = Math.max(line, i - 12); let z = t.indexOf('\n', i + m[0].length); if (z < 0) z = t.length;
    return (a > 0 ? '…' : '') + esc(t.slice(a, i).replace(/^\s+/, '')) + '<mark>' + esc(m[0]) + '</mark>' + esc(t.slice(i + m[0].length, Math.min(z, a + 60)));
  }
  function noteRow(p, isCur, re, first) {      // re:在搜索(不用日期栏);first:这一天的第一条(日期栏里写几号)
    const row = el('div', 'row'); row.setAttribute('aria-current', String(isCur));
    const D = new Date(p.c), tx = `<u>${re ? snippet(p.t, re) : esc(firstLine(p.t) || '（空白）')}</u><i>${isCur ? '<em>正在写</em> · ' : ''}${re ? esc(when(p.c)) : whenIn(p.c)} · ${count(p.t)} 字</i>`;
    const b = el('button', re ? 'pg' : 'pg dr', re ? tx : `<span class="rail" aria-hidden="true">${first ? '<b>' + D.getDate() + '</b><small>' + (D.getMonth() + 1) + ' 月</small>' : ''}</span><span class="tx">${tx}</span>`);
    b.addEventListener('click', () => { if (isCur) return show(false); flush(); if (B.open(p.id)) location.reload(); });   // open 之后这个页面不再写
    const x = el('button', 'x xi', ICON.dots); x.setAttribute('aria-label', '更多'); x.title = '更多'; x.setAttribute('aria-haspopup', 'menu'); x.setAttribute('aria-expanded', 'false');
    x.addEventListener('click', e => { e.stopPropagation(); rowMenu(x, p, isCur, !e.detail); });
    row.append(b, x); return row;
  }
  function renderList(all) {
    const cur = B.id, box = $('pages'); box.textContent = ''; closeMenu();
    const re = query ? new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null, items = re ? all.filter(p => re.test(p.t)) : all;
    let yr = new Date().getFullYear(), day = '';
    for (const p of items) {
      const d = B.day(p.c), y = +d.slice(0, 4), first = d !== day; day = d;
      if (!re && y !== yr) { yr = y; box.append(el('h3', 'sec', '<span>' + y + ' 年</span>')); }
      box.append(noteRow(p, p.id === cur, re, first));
    }
    if (!items.length) { const n = el('div', 'none'); n.textContent = '没有找到'; box.append(n); }
    $('trashBox').hidden = !!query;      // 搜的时候只看搜到的
  }
  function renderTrash() {
    const tr = B.trash(), tb = $('trashBox'), had = !!(root.activeElement && root.activeElement.classList.contains('fold')); tb.textContent = '';
    if (!tr.length) return;
    const f = el('button', 'fold', `<span>最近删除</span><small>${tr.length}</small>${ICON.chev}`); f.setAttribute('aria-expanded', String(trashOpen));
    f.addEventListener('click', () => { trashOpen = !trashOpen; clearTimeout(toastT); $('toast').classList.remove('on'); renderTrash(); if (trashOpen) { const s = scroller(), nf = $('trashBox').firstChild; if (s) s.scrollTop += nf.getBoundingClientRect().top - s.getBoundingClientRect().top - 6; } });   // 展开后把这一行带到上面,不然看不出展开了
    tb.append(f); if (had) f.focus();
    if (!trashOpen) return;
    const w = el('div', 'tw');
    for (const p of tr) {
      const row = el('div', 'row'), d = el('div', 'pg', `<u>${esc(firstLine(p.t))}</u><i>${esc(when(p.c))} · ${count(p.t)} 字</i>`), r = el('button', 'x');
      r.textContent = '恢复'; r.addEventListener('click', () => { if (B.restore(p.id)) render(); });
      row.append(d, r); w.append(row);
    }
    const n = el('div', 'tnote'); n.textContent = '最多留 30 条，再多会顶掉最早的。';
    const c = el('button', 'clr'); c.textContent = '清空';
    c.addEventListener('click', () => {
      if (!c.dataset.arm) { c.dataset.arm = 1; c.textContent = '确认清空'; setTimeout(() => { if (c.isConnected) { delete c.dataset.arm; c.textContent = '清空'; } }, 2600); return; }
      if (B.clearTrash()) { clearTimeout(toastT); $('toast').classList.remove('on'); render(); } else c.textContent = '没清成';      // 清空了就撤销不了,底下那条「撤销」也收掉
    });
    n.append(c); tb.append(w, n);
  }
  function renderNotes(all) {
    $('pc').textContent = all.length > 1 ? String(all.length) : '';
    $('tools').hidden = all.length < 2 && !query;      // 只有一条时没东西可搜
    renderList(all); renderTrash();
  }
  function setQuery(v, typed) {      // 搜的时候卡片不跟着结果变矮(不然面板一边打字一边跳)
    query = v; if (!typed) $('q').value = v; const sp = $('sP');
    if (!v) sp.style.minHeight = ''; else if (!sp.style.minHeight) sp.style.minHeight = sp.offsetHeight + 'px';
  }
  $('q').addEventListener('input', () => {
    setQuery($('q').value.trim(), true); renderList(B.list());
    const s = scroller(); if (s) { const d = $('q').getBoundingClientRect().top - s.getBoundingClientRect().top; if (d < 0) s.scrollTop += d - 8; }      // 搜索框要一直看得见
  });
  $('q').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) $('q').blur(); });      // 手机上按「搜索」收起键盘

  function render() {
    const grid = $('grid'); grid.textContent = '';
    const tipMe = () => { $('tip').innerHTML = me ? tipOf(me) : ''; };
    for (const t of TPLS) {
      const [id, name, desc, k] = t;
      const b = document.createElement('button'); b.type = 'button'; b.className = 't'; b.dataset.id = id;
      b.setAttribute('aria-current', String(id === B.tpl)); b.setAttribute('aria-label', name + '：' + desc + (id === B.tpl ? '（正在用）' : ''));
      b.innerHTML = `<img src="thumbs/${k}.jpg" alt="" decoding="async"><span>${esc(name)}</span><i class="ck">${ICON.ok}</i>`;
      b.addEventListener('mouseenter', () => { $('tip').innerHTML = tipOf(t); });
      b.addEventListener('mouseleave', tipMe);
      b.addEventListener('focus', () => { $('tip').innerHTML = tipOf(t); });
      b.addEventListener('blur', tipMe);
      b.addEventListener('click', () => { if (id === B.tpl) return show(false); flush(); B.setTpl(id); ss.set('mn:reopen', '1'); go(id + '.html'); });   // 换完面板还开着,可以接着试下一个
      grid.appendChild(b);
    }
    tipMe();

    const all = B.list(); renderNotes(all);
    let last = 0; try { last = +localStorage.getItem('mn:bk') || 0; } catch (e) {}
    const days = last ? Math.floor((Date.now() - last) / 864e5) : -1;
    $('bkNote').textContent = '字只存在这个浏览器里；清浏览数据或换浏览器就没有了。' + (days < 0 ? '还没有备份过。' : days === 0 ? '今天备份过。' : '上次备份是 ' + days + ' 天前。');
    host.classList.toggle('due', all.some(p => p.t.trim()) && (days < 0 || days >= 7));   // 有字、一周没备份:小橙点提醒
  }

  function download(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  $('new').addEventListener('click', doNew); $('new2').addEventListener('click', doNew);
  $('md').addEventListener('click', () => download(BRAND + '-' + B.day(Date.now()) + '.md', B.markdown(), 'text/markdown;charset=utf-8'));
  $('bk').addEventListener('click', () => {
    download(BRAND + '-备份-' + B.day(Date.now()) + '.json', JSON.stringify(B.dump()), 'application/json');
    try { localStorage.setItem('mn:bk', String(Date.now())); } catch (e) {} render();
  });
  $('rs').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    flush(); const before = B.load().text;
    let n = -1; try { n = B.merge(JSON.parse(await f.text())); } catch (err) {}
    if (n > 0 && B.load().text !== before) { B.freeze(); location.reload(); return; }   // 正在写的这页被备份里更新的版本换掉了
    $('bkNote').textContent = n < 0 ? '这个文件不是这里的备份。' : n === 0 ? '备份里的笔记这里都有了，没有改动。' : '加回了 ' + n + ' 条。';
    if (n > 0) { const keep = $('bkNote').textContent; render(); $('bkNote').textContent = keep; }
  });

  function warn(msg) { const w = $('warn'); w.textContent = msg + '。先点左上角的按钮，用「导出全部文字」留一份。'; w.classList.add('on'); }
  addEventListener('book:error', e => warn(e.detail));
  if (B.errs.length) warn(B.errs[B.errs.length - 1]);

  (document.body || document.documentElement).appendChild(host);
  window.__shell = { show, root, setUp };

  host.dataset.v = ss.get('mn:up') === '1' ? 'b' : 'a'; $('grab').setAttribute('aria-expanded', String(isUp())); setTab(ss.get('mn:tab') || 't');      // 这个标签页里上次是一排还是一屏、在哪个标签
  if (me) document.title = me[1] + ' · ' + BRAND;
  if (ss.get('mn:reopen') === '1') {      // 刚换完模板、刚删了正在写的那条:面板接着开
    ss.del('mn:reopen'); show(true); const u = ss.get('mn:undo'); if (u) { ss.del('mn:undo'); toastDel(u); }
  }
  else if (!B.errs.length) hintOnce();

  // 首次提示(2026-12-14 定):这个浏览器里第一次打开时在按钮旁出现一次,打字、点一下或 7 秒后消失。出现过记在 mn:hint;读不了存储就不出
  function hintOnce() {
    try { if (localStorage.getItem('mn:hint')) return; } catch (e) { return; }
    const h = $('hint');
    const off = () => { h.classList.remove('in'); removeEventListener('keydown', off, true); removeEventListener('pointerdown', off, true); setTimeout(() => h.classList.remove('on'), 400); };
    requestAnimationFrame(() => {      // 页面真的画出来了才算出现过
      try { localStorage.setItem('mn:hint', '1'); } catch (e) {}
      h.textContent = '换主题、看笔记、导出都在这里'; h.style.left = Math.round($('open').getBoundingClientRect().right + 10) + 'px'; h.classList.add('on');
      requestAnimationFrame(() => h.classList.add('in'));
      addEventListener('keydown', off, true); addEventListener('pointerdown', off, true); setTimeout(off, 7000);
    });
  }
})();
