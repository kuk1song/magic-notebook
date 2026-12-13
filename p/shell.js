/* 原型:玻璃面板的结构(上拉 = 先分栏、往上拉成一屏;另留分栏 / 一屏 / 贴边作对照)和四种质感。从 app/shell.js 分出来:
   对本子的读写(B.*)调用和原版相同,改的是结构、文案、样式。只在原型里有的东西标了「原型」。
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
    ['g-develop', '显影', '写时是白纸，⌘ + 回车印成一张卡片', 'g'],
    ['h-brush', '笔', '一支笔跟着打字的快慢画', 'h'],
    ['i-collage', '剪纸', '每句一张纸条，落下几片剪纸', 'i']
  ];
  if (TPLS.some(t => t[0] === B.tpl)) B.setTpl(B.tpl);
  const me = TPLS.find(t => t[0] === B.tpl);

  // 别的标签页改了这一页或翻了页:这个标签页停止写入并重新载入,免得旧内容盖掉新内容
  addEventListener('storage', e => { if (e.key === B.pageKey() || e.key === 'mn:cur') { B.freeze(); location.reload(); } });

  const NAMES = ['闲笔', '有形', '墨戏', '生花'];      // 原型:候选名字
  const VARS = [['d', '上拉'], ['a', '分栏'], ['b', '一屏'], ['c', '贴边']];     // 原型:结构。上拉 = 先是分栏,往上拉(或点「展开全部」)变成一屏
  const MATS = [['1', '磨砂'], ['2', '清透'], ['3', '液态'], ['4', '烟色']];      // 原型:质感
  const ICON = {
    down: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    dots: '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="2.5" cy="7" r="1.3" fill="currentColor"/><circle cx="7" cy="7" r="1.3" fill="currentColor"/><circle cx="11.5" cy="7" r="1.3" fill="currentColor"/></svg>',
    ok: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 6.3l2.3 2.3 4.5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  const host = document.createElement('div');
  host.id = 'mn-shell'; host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host { all: initial; --ink: #1d1d1f; --ink2: #48484a; --ink3: #55555b; --ink4: #6a6a6f; --ico: #3a3a3c; --inv: #fff; --tint: 0 0 0; --k: 1;
      --acc: #0071e3; --acct: #004f9e; --btn: #0071e3; --btn2: #0064c8; --danger: #c4001a; --cur: rgba(0,113,227,.1);
      --fill: rgba(250,250,252,.9); --bf: blur(28px) saturate(1.7); --edge: rgba(255,255,255,.8); --shadow: 0 30px 90px rgba(0,0,0,.24), 0 2px 8px rgba(0,0,0,.08);
      --plate: rgba(255,255,255,.8); --plate-on: #fff; --seg-on: #fff; --pop: #fff; --ring: #fff; --dotring: #f4f4f6; --solid: #f6f6f8; --sheen: none; }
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
    :host([data-v="c"]) #veil { background: rgba(0,0,0,.05); }
    :host([data-v="a"]) #veil { background: transparent; }

    #panel { position: fixed; display: flex; flex-direction: column; overflow: hidden; visibility: hidden; color: var(--ink);
      font: 400 14px/1.5 -apple-system, "PingFang SC", "Hiragino Sans GB", sans-serif;
      background: var(--sheen), var(--fill); -webkit-backdrop-filter: var(--bf); backdrop-filter: var(--bf);
      border: 1px solid var(--edge); border-radius: 26px; box-shadow: var(--shadow);
      transition: transform .34s cubic-bezier(.2,.8,.2,1), opacity .2s, visibility 0s .34s; }
    :host(.on) #panel { visibility: visible; transition-delay: 0s; }
    /* 分栏、一屏:从底部浮起。--kb 是手机键盘占的高度,--vh 是看得见的高度(脚本算) */
    :host([data-v="a"]) #panel, :host([data-v="b"]) #panel { left: 50%; bottom: calc(max(16px, env(safe-area-inset-bottom, 0px)) + var(--kb, 0px));
      max-height: min(620px, calc(var(--vh, 100vh) - 76px)); transform: translate(-50%, calc(100% + 48px + var(--kb, 0px))); }
    :host([data-v="a"]) #panel { width: min(760px, calc(100vw - 32px)); }
    :host([data-v="b"]) #panel { width: min(880px, calc(100vw - 32px)); }
    :host(.on[data-v="a"]) #panel, :host(.on[data-v="b"]) #panel { transform: translate(-50%, 0); }
    /* 贴边:从左上角的按钮下面展开 */
    :host([data-v="c"]) #panel { left: 12px; top: 52px; width: min(392px, calc(100vw - 24px)); max-height: calc(var(--vh, 100vh) - 64px); border-radius: 22px;
      transform-origin: 24px 0; transform: translateY(-8px) scale(.97); opacity: 0; }
    :host(.on[data-v="c"]) #panel { transform: none; opacity: 1; }
    /* 浏览器不支持毛玻璃,或系统设了「降低透明度」:换成不透明底 */
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { #panel { background: var(--solid); } #open { background: #f6f6f8; } }
    @media (prefers-reduced-transparency: reduce), (prefers-contrast: more) { #panel { background: var(--solid); -webkit-backdrop-filter: none; backdrop-filter: none; } #open { background: #f6f6f8; -webkit-backdrop-filter: none; backdrop-filter: none; } }

    header { flex: none; position: relative; display: flex; align-items: center; gap: 8px; min-height: 54px; padding: 10px 12px 2px 20px; }
    #brand { font-weight: 600; font-size: 15px; margin-right: auto; }
    #grab { display: none; position: absolute; left: 50%; top: 6px; width: 36px; height: 5px; margin-left: -18px; border-radius: 3px; background: rgb(var(--tint) / calc(.2 * var(--k))); cursor: inherit; pointer-events: none; }
    .ic { flex: none; position: relative; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: rgb(var(--tint) / calc(.06 * var(--k))); color: var(--ico); }
    .ic svg { width: 14px; height: 14px; }
    #more { display: none; }
    :host([data-v="b"]) #more { display: grid; }
    :host(.more) #more { background: var(--ink); color: var(--inv); }
    .dot { display: none; width: 7px; height: 7px; border-radius: 50%; background: #ff9f0a; }
    :host(.due) .dot { display: inline-block; }
    #more .dot { position: absolute; right: 0; top: 0; box-shadow: 0 0 0 2px var(--dotring); }
    #tabs { display: none; margin-right: auto; padding: 3px; gap: 2px; border-radius: 999px; background: rgb(var(--tint) / calc(.065 * var(--k))); }
    :host([data-v="a"]) #tabs { display: flex; }
    :host([data-v="a"]) #brand { display: none; }
    :host([data-v="a"]) header { padding-left: 14px; }
    #tabs button { display: flex; align-items: center; gap: 5px; padding: 7px 14px; border-radius: 999px; font-size: 13.5px; font-weight: 500; line-height: 1.3; color: var(--ink2); white-space: nowrap; }
    #tabs button[aria-selected="true"] { background: var(--seg-on); color: var(--seg-ink, var(--ink)); box-shadow: 0 1px 3px rgba(0,0,0,.13); }
    #tabs small { font-size: 12px; color: var(--ink3); font-variant-numeric: tabular-nums; }
    @media (pointer: coarse) {
      .ic::after { content: ''; position: absolute; inset: -6px; }
      :host([data-v="a"]) #grab, :host([data-v="b"]) #grab { display: block; }
      :host([data-v="a"]) header, :host([data-v="b"]) header { touch-action: none; padding-top: 18px; min-height: 62px; }
      #tabs button { min-height: 40px; padding: 0 13px; }
      #tabs { padding: 2px; }
      #new, .x { min-height: 44px; }
      #allBtn { min-height: 32px; } #allBtn::after { content: ''; position: absolute; inset: -6px 0; }
    }
    /* 上拉:小横条在电脑上也有,能点(展开/收回)也能拖 */
    :host(.pull) #grab { display: block; top: 10px; pointer-events: auto; }
    :host(.pull) #grab::after { content: ''; position: absolute; inset: -10px -36px; }
    :host(.pull) header { touch-action: none; padding-top: 20px; min-height: 62px; cursor: grab; }
    :host(.pull) header button { cursor: pointer; }
    :host(.pull) #allBtn { display: block; }
    :host(.swap) #scroll, :host(.swap) header > :not(#grab) { animation: swapin .26s ease both; }
    @keyframes swapin { from { opacity: 0; } }
    @media (hover: hover) { :host(.pull) header:hover #grab { background: rgb(var(--tint) / calc(.34 * var(--k))); } }
    @media (pointer: coarse) { :host(.pull) header { padding-top: 24px; min-height: 68px; } }
    @media (min-width: 701px) { :host(.pull) #panel { width: min(880px, calc(100vw - 32px)); } }
    @media (hover: hover) { .ic:hover { background: rgb(var(--tint) / calc(.12 * var(--k))); } :host(.more) #more:hover { background: var(--ink); } }

    #scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 20px 18px; }
    h2 { display: flex; align-items: baseline; gap: 8px; margin: 12px 0 10px; font-size: 12.5px; font-weight: 600; line-height: 1.2; color: var(--ink2); }
    h2 small { font-size: 12px; font-weight: 400; color: var(--ink3); }
    :host([data-v="a"]) section, :host([data-v="a"]) h2 { display: none; }
    :host([data-v="a"][data-tab="t"]) #sT, :host([data-v="a"][data-tab="p"]) #sP, :host([data-v="a"][data-tab="k"]) #sK { display: block; }
    :host([data-v="a"]) #scroll { min-height: 204px; }
    :host([data-v="a"][data-tab="k"]) #scroll { display: none; }

    /* 模板 */
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
    .t { position: relative; display: block; text-align: left; border-radius: 15px; overflow: hidden; background: var(--plate);
      box-shadow: 0 1px 3px rgba(0,0,0,.1); transition: transform .22s cubic-bezier(.2,.8,.2,1), box-shadow .22s; }
    .t img { display: block; width: 100%; aspect-ratio: 16/10; object-fit: cover; background: #e9e9ee; }
    .t span { display: block; margin: 6px 11px 8px; font-size: 13.5px; font-weight: 600; white-space: nowrap; }
    .t .ck { display: none; position: absolute; right: 7px; top: 7px; width: 22px; height: 22px; border-radius: 50%; place-items: center; background: var(--btn); color: #fff; box-shadow: 0 0 0 2px var(--ring); }
    .t .ck svg { width: 12px; height: 12px; }
    .t[aria-current="true"] { background: var(--plate-on); box-shadow: 0 0 0 2.5px var(--acc), 0 8px 22px rgba(0,113,227,.2); }
    .t[aria-current="true"] .ck { display: grid; }
    @media (hover: hover) { .t:hover { background: var(--plate-on); transform: translateY(-3px); box-shadow: 0 10px 24px rgba(0,0,0,.15); }
      .t[aria-current="true"]:hover { box-shadow: 0 0 0 2.5px var(--acc), 0 10px 24px rgba(0,113,227,.24); } }
    :host([data-v="a"]) .grid { display: flex; gap: 12px; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scrollbar-width: none; margin: 0 -20px; padding: 8px 20px 12px; }
    :host([data-v="a"]) .grid::-webkit-scrollbar { display: none; }
    :host([data-v="a"]) .t { flex: 0 0 168px; scroll-snap-align: center; border-radius: 17px; }
    #tiprow { display: flex; align-items: center; gap: 12px; margin: 9px 2px 0; min-height: 24px; }
    #tip { flex: 1; min-width: 0; font-size: 13px; color: var(--ink2); }
    #allBtn { display: none; flex: none; position: relative; padding: 3px 6px; border-radius: 8px; font-size: 12.5px; font-weight: 600; color: var(--acct); white-space: nowrap; }
    :host([data-v="a"]) #allBtn { display: block; }
    :host([data-v="a"].all) .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(124px, 1fr)); overflow: visible; margin: 0; padding: 8px 0 12px; }
    #tip b { font-weight: 600; color: var(--ink); margin-right: 7px; }
    :host([data-v="a"]) #tiprow { margin-top: 0; }

    /* 页 */
    .hd { display: flex; align-items: center; gap: 10px; min-height: 40px; }
    .hd h2 { margin: 0 auto 0 0; }
    #newHint { font-size: 12.5px; color: var(--ink3); }
    #new { flex: none; border-radius: 999px; padding: 7px 15px; font-size: 13.5px; font-weight: 600; color: #fff; background: var(--btn); }
    #new[disabled] { background: rgb(var(--tint) / calc(.07 * var(--k))); color: var(--ink4); cursor: default; }
    @media (hover: hover) { #new:not([disabled]):hover { background: var(--btn2); } }
    :host([data-v="a"]) .hd { flex-direction: row-reverse; justify-content: flex-end; margin: 4px 0 6px; }
    #pages { margin-top: 4px; }
    .row { display: flex; align-items: center; border-radius: 12px; }
    .row[aria-current="true"] { background: var(--cur); }
    .pg { flex: 1; min-width: 0; display: block; text-align: left; padding: 8px 12px; }
    .pg u { display: block; text-decoration: none; font-size: 14.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pg i { display: block; font-style: normal; font-size: 12px; color: var(--ink3); font-variant-numeric: tabular-nums; }
    .pg i em { font-style: normal; font-weight: 600; color: var(--acct); }
    .x { flex: none; min-width: 44px; min-height: 40px; padding: 0 12px; border-radius: 10px; font-size: 12.5px; color: var(--ink3); }
    @media (hover: hover) { .row:not([aria-current="true"]):hover { background: rgb(var(--tint) / calc(.045 * var(--k))); } .x:hover { color: var(--danger); } }
    #trashBox h2 { margin-top: 18px; }

    /* 导出和备份 */
    #sK { display: none; flex: none; }
    .k { display: block; width: 100%; text-align: left; padding: 9px 12px; border-radius: 12px; }
    .k b { display: block; font-size: 14px; font-weight: 600; }
    .k i { display: block; font-style: normal; font-size: 12.5px; color: var(--ink3); }
    @media (hover: hover) { .k:hover { background: rgb(var(--tint) / calc(.05 * var(--k))); } }
    .note { margin: 8px 12px 0; font-size: 12.5px; line-height: 1.6; color: var(--ink3); }
    input[type=file] { display: none; }
    :host([data-v="a"]) #sK { padding: 2px 8px 16px; min-height: 204px; max-width: 560px; }
    :host([data-v="b"]) #sK { position: absolute; right: 12px; top: 56px; width: min(336px, calc(100% - 24px)); padding: 6px 6px 14px; border-radius: 18px;
      background: var(--pop); box-shadow: 0 14px 44px rgba(0,0,0,.22), 0 0 0 1px rgba(0,0,0,.06); }
    :host([data-v="b"].more) #sK { display: block; }
    #kToggle { display: none; flex: none; align-items: center; gap: 7px; padding: 13px 20px; border-top: 1px solid rgb(var(--tint) / calc(.09 * var(--k))); font-size: 13.5px; font-weight: 600; text-align: left; }
    #kToggle svg { width: 10px; height: 10px; margin-left: auto; opacity: .6; transition: transform .25s; }
    :host([data-v="c"]) #kToggle { display: flex; }
    :host([data-v="c"].more) #kToggle svg { transform: rotate(180deg); }
    :host([data-v="c"].more) #sK { display: block; padding: 0 8px 14px; }

    /* 一屏:电脑上左边模板、右边页 */
    @media (min-width: 701px) {
      :host([data-v="b"]) #scroll { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 28px; }
      :host([data-v="b"]) #sP { contain: size; overflow-y: auto; overscroll-behavior: contain; margin-right: -8px; padding-right: 8px; }
      :host([data-v="b"]) .hd { margin-top: 2px; }
    }
    @media (max-width: 700px) {
      :host([data-v="a"]) #panel, :host([data-v="b"]) #panel { bottom: calc(max(8px, env(safe-area-inset-bottom, 0px)) + var(--kb, 0px)); width: calc(100vw - 16px); max-height: calc(var(--vh, 100vh) - 64px); border-radius: 24px; }
      #open { left: 8px; padding: 0 8px 0 11px; gap: 3px; }
      :host([data-v="a"]) #scroll { min-height: 176px; }
      :host([data-v="c"]) #panel { left: 8px; width: calc(100vw - 16px); max-height: calc(var(--vh, 100vh) - 64px - 46px); }   /* 46px:原型小条的位置,做进产品时去掉 */
      header { padding-left: 16px; }
      #scroll { padding: 0 16px 16px; }
      .grid { gap: 8px; }
      .t span { margin: 5px 9px 7px; font-size: 13px; }
      :host([data-v="a"]) .grid { margin: 0 -16px; padding: 8px 16px 12px; gap: 10px; }
      :host([data-v="a"]) .t { flex-basis: 132px; }
      :host([data-v="a"].all) .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      :host([data-v="a"]) header { padding-left: 10px; }
      :host([data-v="b"]) #sP { margin-top: 10px; }
      #kToggle { padding: 13px 16px; }
    }

    /* ---- 质感(原型:四种;做进产品时只留选中的一种)。1 磨砂 = 上面的默认值 ---- */
    /* 2 清透:更透、有高光边;深色模板上自己换成深色玻璃、浅色字 */
    :host([data-m="2"]) { --fill: rgba(255,255,255,.52); --bf: blur(36px) saturate(1.9) brightness(1.06); --edge: rgba(255,255,255,.75);
      --shadow: 0 30px 90px rgba(0,0,0,.22), 0 2px 8px rgba(0,0,0,.07), inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(255,255,255,.35);
      --plate: rgba(255,255,255,.66); --ink2: #3a3a3c; --ink3: #424247; --ink4: #5c5c61; --dotring: rgba(255,255,255,.9);
      --sheen: linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,0) 96px); }
    :host([data-m="2"][data-tone="dark"]), :host([data-m="4"]) { --ink: #f5f5f7; --ink2: #dcdce1; --ink3: #c8c8ce; --ink4: #a2a2a8; --ico: #e5e5ea; --inv: #1d1d1f; --tint: 255 255 255; --k: 2;
      --acc: #2f9bff; --acct: #9ccbff; --danger: #ff8a80; --cur: rgba(47,155,255,.26); --plate: rgba(255,255,255,.1); --plate-on: rgba(255,255,255,.2); --seg-on: #f2f2f7; --seg-ink: #1d1d1f;
      --pop: #2a2a2f; --ring: #26262b; --dotring: #26262b; --solid: #232327; --edge: rgba(255,255,255,.2); }
    :host([data-m="2"][data-tone="dark"]) { --fill: rgba(34,36,48,.5); --bf: blur(36px) saturate(1.7) brightness(.95); --shadow: 0 30px 90px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.28);
      --sheen: linear-gradient(180deg, rgba(255,255,255,.1), rgba(255,255,255,0) 96px); }
    :host([data-m="2"][data-tone="dark"]) #tabs button[aria-selected="true"] small, :host([data-m="4"]) #tabs button[aria-selected="true"] small { color: #55555b; }
    /* 4 烟色:深色玻璃,什么模板上都是浅色字。底下是白纸时要够深,浅色字才清楚 */
    :host([data-m="4"]) { --fill: rgba(22,22,26,.72); --bf: blur(32px) saturate(1.6) brightness(.5); --ink3: #d4d4da; --cur: rgba(47,155,255,.2); --shadow: 0 30px 90px rgba(0,0,0,.4), 0 2px 8px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.22);
      --sheen: linear-gradient(180deg, rgba(255,255,255,.09), rgba(255,255,255,0) 96px); }
    /* 3 液态:外框几乎全透、只轻轻模糊,字都放在白色小卡片上 */
    :host([data-m="3"]) { --fill: rgba(255,255,255,.12); --bf: blur(10px) saturate(1.7) brightness(1.04); --edge: rgba(255,255,255,.6); --card: rgba(255,255,255,.84);
      --shadow: 0 30px 80px rgba(0,0,0,.28), 0 2px 8px rgba(0,0,0,.1), inset 0 1.5px 0 rgba(255,255,255,.9), inset 0 -1px 0 rgba(255,255,255,.4), inset 0 0 30px rgba(255,255,255,.2);
      --plate: #fff; --ink2: #3a3a3c; --ink3: #434348; --ink4: #5c5c61; --dotring: #fff;
      --sheen: radial-gradient(120% 90px at 50% 0, rgba(255,255,255,.34), rgba(255,255,255,0) 70%); }
    :host([data-m="3"]) #scroll { padding: 0 10px 10px; }
    :host([data-m="3"]) #sT, :host([data-m="3"]) #sP { background: var(--card); border-radius: 18px; padding: 1px 12px 12px; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,.08), 0 6px 18px rgba(0,0,0,.06); }
    :host([data-m="3"]) #sK, :host([data-m="3"]) #kToggle { background: var(--card); border-radius: 18px; }
    :host([data-m="3"]) #brand { background: var(--card); padding: 5px 14px; border-radius: 999px; }
    :host([data-m="3"]) #tabs, :host([data-m="3"]) .ic { background: var(--card); }
    :host([data-m="3"].more) #more { background: var(--ink); }
    :host([data-m="3"]) #grab { background: rgba(255,255,255,.92); box-shadow: 0 0 0 .5px rgba(0,0,0,.3), 0 1px 2px rgba(0,0,0,.25); }
    :host([data-m="3"]) header { padding-left: 10px; padding-right: 10px; }
    :host([data-m="3"][data-v="a"]) .grid { margin: 0 -12px; padding: 10px 12px 12px; }
    :host([data-m="3"][data-v="a"]) #sK { margin: 0 10px 10px; max-width: none; padding-top: 6px; }
    :host([data-m="3"][data-v="b"]) #sK { background: #fff; }
    :host([data-m="3"]) #kToggle { margin: 0 10px 10px; border-top: 0; width: auto; }
    :host([data-m="3"][data-v="c"].more) #sK { margin: 0 10px 10px; padding-top: 6px; }
    @media (min-width: 701px) {
      :host([data-m="3"][data-v="b"]) #scroll { gap: 0 10px; }
      :host([data-m="3"][data-v="b"]) #sP { margin-right: 0; padding-right: 12px; }
    }
    @media (max-width: 700px) {
      :host([data-m="3"]) #scroll { padding: 0 8px 8px; }
      :host([data-m="3"]) header { padding-left: 8px; padding-right: 8px; }
      :host([data-m="3"][data-v="a"]) #sK, :host([data-m="3"]) #kToggle, :host([data-m="3"][data-v="c"].more) #sK { margin: 0 8px 8px; }
    }

    #warn { position: fixed; left: 50%; top: 10px; transform: translateX(-50%); max-width: 86vw; background: #a5321f; color: #fff;
      font: 500 13px/1.5 -apple-system, "PingFang SC", sans-serif; padding: 8px 14px; border-radius: 6px; display: none; }
    #warn.on { display: block; }

    /* 原型:换结构、换名字的小条 */
    #pbar { position: fixed; left: 50%; top: 10px; transform: translateX(-50%); display: none; align-items: center; gap: 2px; padding: 3px; border-radius: 999px;
      background: #1b1b1d; box-shadow: 0 4px 18px rgba(0,0,0,.3); font: 500 12px/1 -apple-system, "PingFang SC", sans-serif; white-space: nowrap; }
    :host(.on) #pbar { display: flex; }
    #pbar button, #pbar a { color: #e8e8ea; padding: 8px 9px; border-radius: 999px; text-decoration: none; }
    #pbar #nm { color: #ffd60a; }
    #pbar s { width: 1px; height: 14px; margin: 0 2px; background: #48484a; }
    @media (max-width: 700px) {
      #pbar { left: auto; right: 8px; transform: none; }
      :host([data-v="c"]) #pbar { top: auto; bottom: 10px; right: 50%; transform: translateX(50%); }
    }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  </style>
  <button id="open" type="button" aria-haspopup="dialog" aria-expanded="false" title="换模板、翻页、导出"><span id="openName"></span>${ICON.down}</button>
  <div id="warn" role="alert"></div>
  <div id="veil"></div>
  <div id="panel" role="dialog" aria-label="换模板、翻页、导出">
    <header id="head">
      <button id="grab" type="button" tabindex="-1" aria-hidden="true" aria-label="展开全部，或收成一排"></button>
      <b id="brand"></b>
      <div id="tabs" role="tablist" aria-label="分栏">
        <button type="button" role="tab" data-tab="t">模板</button>
        <button type="button" role="tab" data-tab="p">页<small id="pc"></small></button>
        <button type="button" role="tab" data-tab="k">导出·备份<i class="dot"></i></button>
      </div>
      <button class="ic" id="more" type="button" aria-label="导出和备份" aria-expanded="false" title="导出和备份">${ICON.dots}<i class="dot"></i></button>
      <button class="ic" id="close" type="button" aria-label="收起" title="收起（Esc）">${ICON.x}</button>
    </header>
    <div id="scroll">
      <section id="sT">
        <h2>模板<small>换了字还在</small></h2>
        <div class="grid" id="grid"></div>
        <div id="tiprow"><div id="tip"></div><button id="allBtn" type="button" aria-expanded="false"></button></div>
      </section>
      <section id="sP">
        <div class="hd"><h2>页</h2><span id="newHint"></span><button id="new" type="button">＋ 新的一页</button></div>
        <div id="pages"></div>
        <div id="trashBox"></div>
      </section>
    </div>
    <button id="kToggle" type="button" aria-expanded="false">导出和备份<i class="dot"></i>${ICON.down}</button>
    <section id="sK">
      <button class="k" id="md" type="button"><b>导出全部文字</b><i>所有页合成一个文档，拿去别处用</i></button>
      <button class="k" id="bk" type="button"><b>下载备份</b><i>存成一个文件，换浏览器、换手机时用</i></button>
      <button class="k" id="rs" type="button"><b>导入备份</b><i>把备份里的页加回来；同一页留较新的那份</i></button>
      <input type="file" id="file" accept=".json,application/json">
      <div class="note" id="bkNote"></div>
    </section>
  </div>
  <div id="pbar" role="group" aria-label="原型：换结构和名字"></div>`;
  const $ = id => root.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  // 不抢输入框的焦点,也不让模板自己的全局点击处理碰到这里
  host.addEventListener('mousedown', e => { e.stopPropagation(); if (!(e.target && e.target.id === 'file')) e.preventDefault(); });
  for (const t of ['click', 'pointerdown', 'pointerup', 'mouseup', 'touchstart', 'wheel']) host.addEventListener(t, e => e.stopPropagation());

  $('openName').textContent = me ? me[1] : '本';
  let on = false, pull = false, morphT = 0;
  const isUp = () => host.dataset.v === 'b';
  function setMore(v) { host.classList.toggle('more', v); $('more').setAttribute('aria-expanded', String(v)); $('kToggle').setAttribute('aria-expanded', String(v)); }
  function setTab(t) { host.dataset.tab = t; ss.set('mn:tab', t); for (const b of $('tabs').children) b.setAttribute('aria-selected', String(b.dataset.tab === t)); if (t === 't') centerCur(); }
  function show(v) { on = v; host.classList.toggle('on', v); $('open').setAttribute('aria-expanded', String(v)); if (v) { host.dataset.tone = tone(); render(); centerCur(); } else setMore(false); }
  // 模板底色是深是浅(「清透」用):深色模板上玻璃换成深色、字换成浅色
  function tone() {
    for (const el of [document.body, document.documentElement]) {
      const m = el && (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if (!m || m.length < 3 || (m.length > 3 && m[3] < .5)) continue;
      const f = c => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); };
      return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]) < .2 ? 'dark' : 'light';
    }
    return 'light';
  }
  $('open').addEventListener('click', () => {
    // 手机上先收起键盘,面板才不会被键盘挡住
    if (!on && matchMedia('(pointer: coarse)').matches && document.activeElement && document.activeElement.blur) document.activeElement.blur();
    show(!on);
  });
  $('close').addEventListener('click', () => show(false));
  $('veil').addEventListener('click', () => show(false));
  $('more').addEventListener('click', e => { e.stopPropagation(); setMore(!host.classList.contains('more')); });
  $('kToggle').addEventListener('click', () => { setMore(!host.classList.contains('more')); if (host.classList.contains('more')) $('sK').scrollIntoView({ block: 'nearest' }); });
  $('sK').addEventListener('click', e => e.stopPropagation());
  $('panel').addEventListener('click', () => { if (host.dataset.v === 'b') setMore(false); });        // 一屏:点菜单以外的地方收起菜单
  for (const b of $('tabs').children) b.addEventListener('click', () => setTab(b.dataset.tab));
  addEventListener('keydown', e => {
    if (!on) return;
    if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); if (host.dataset.v === 'b' && host.classList.contains('more')) setMore(false); else show(false); return; }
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

  // 面板顶部能拖。分栏、一屏(手机):往下拖收起。上拉:往上拖成一屏,往下拖收回一排,再往下拖收起;点小横条也行
  let drag = null; const head = $('head'), panel = $('panel');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  function swapFade() { host.classList.remove('swap'); void panel.offsetHeight; host.classList.add('swap'); }
  function settle(from, to) {      // 面板高度从 from 过渡到 to,完了交还给样式表
    clearTimeout(morphT); panel.style.transition = 'none'; panel.style.height = from + 'px'; void panel.offsetHeight;
    panel.style.transition = 'height .32s cubic-bezier(.2,.8,.2,1)'; panel.style.height = to + 'px';
    morphT = setTimeout(() => { panel.style.transition = ''; panel.style.height = ''; }, 360);
  }
  function labelAll() {
    const up = isUp(), all = host.classList.contains('all'), b = $('allBtn');
    b.textContent = pull ? (up ? '收成一排' : '展开全部') : all ? '收成一排' : '全部 ' + TPLS.length + ' 个';
    b.setAttribute('aria-expanded', String(pull ? up : all)); $('grab').setAttribute('aria-expanded', String(pull && up));
  }
  function commitUp(v) { host.dataset.v = v ? 'b' : 'a'; ss.set('mn:up', v ? '1' : ''); setMore(false); labelAll(); if (!v) centerCur(); }
  function setUp(v, anim) {       // 上拉:一排(分栏) ↔ 一屏
    if (!pull || v === isUp()) return;
    clearTimeout(morphT); panel.style.transition = ''; panel.style.height = '';
    const h0 = panel.getBoundingClientRect().height;
    commitUp(v);
    if (anim === false || !on) return;
    const h1 = panel.getBoundingClientRect().height; swapFade();
    if (Math.abs(h1 - h0) > 2) settle(h0, h1);
  }
  head.addEventListener('pointerdown', e => {
    const btn = e.target.closest('button');
    if (host.dataset.v === 'c' || (btn && btn.id !== 'grab') || (e.pointerType !== 'touch' && !pull) || e.button > 0) return;
    drag = { y: e.clientY, d: 0, t: e.timeStamp, grab: !!btn, mode: pull ? '' : 'close' };
    try { head.setPointerCapture(e.pointerId); } catch (err) {}
    if (!pull) panel.style.transition = 'none';
  });
  head.addEventListener('pointermove', e => {
    if (!drag) return; const d = drag.d = e.clientY - drag.y;
    if (!drag.mode) {                       // 上拉:动了 8 像素才算拖;这一下的方向决定是改高度还是收起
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

  function setAll(v) { host.classList.toggle('all', v && !pull); ss.set('mn:all', v ? '1' : ''); labelAll(); if (!v) centerCur(); }
  $('allBtn').addEventListener('click', () => { if (pull) setUp(!isUp()); else setAll(!host.classList.contains('all')); });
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
  const tipOf = t => '<b>' + esc(t[1]) + '</b>' + esc(t[2]);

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

    const cur = B.id, all = B.list(), box = $('pages'); box.textContent = '';
    const curPage = all.find(p => p.id === cur);
    $('new').disabled = !curPage || !curPage.t.trim();
    $('newHint').textContent = $('new').disabled ? '这一页还空着' : '';
    $('pc').textContent = all.length > 1 ? String(all.length) : '';
    for (const p of all) {
      const row = document.createElement('div'); row.className = 'row'; row.setAttribute('aria-current', String(p.id === cur));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pg';
      b.innerHTML = `<u>${esc(firstLine(p.t) || '（空白）')}</u><i>${p.id === cur ? '<em>正在写</em> · ' : ''}${esc(when(p.c))} · ${count(p.t)} 字</i>`;
      b.addEventListener('click', () => { if (p.id === cur) return show(false); flush(); if (B.open(p.id)) location.reload(); });   // open 之后这个页面不再写
      const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '删';
      x.addEventListener('click', () => {
        if (!x.dataset.arm) { x.dataset.arm = 1; x.textContent = '再点一下'; setTimeout(() => { delete x.dataset.arm; x.textContent = '删'; }, 2600); return; }
        if (!B.remove(p.id)) { x.textContent = '没删成'; return; }
        if (p.id === cur) { ss.set('mn:reopen', '1'); location.reload(); } else render();
      });
      row.append(b, x); box.appendChild(row);
    }
    const tr = B.trash(), tb = $('trashBox'); tb.textContent = '';
    if (tr.length) {
      const h = document.createElement('h2'); h.style.display = 'flex'; h.textContent = '最近删除（留 30 页）'; tb.appendChild(h);
      for (const p of tr) {
        const row = document.createElement('div'); row.className = 'row';
        const d = document.createElement('div'); d.className = 'pg';
        d.innerHTML = `<u>${esc(firstLine(p.t))}</u><i>${esc(when(p.c))} · ${count(p.t)} 字</i>`;
        const r = document.createElement('button'); r.type = 'button'; r.className = 'x'; r.textContent = '放回';
        r.addEventListener('click', () => { if (B.restore(p.id)) render(); });
        row.append(d, r); tb.appendChild(row);
      }
    }
    let last = 0; try { last = +localStorage.getItem('mn:bk') || 0; } catch (e) {}
    const days = last ? Math.floor((Date.now() - last) / 864e5) : -1;
    $('bkNote').textContent = '字只存在这个浏览器里；清浏览数据或换浏览器就没有了。' + (days < 0 ? '还没有备份过。' : days === 0 ? '今天备份过。' : '上次备份是 ' + days + ' 天前。');
    host.classList.toggle('due', all.some(p => p.t.trim()) && (days < 0 || days >= 7));   // 有字、一周没备份:小橙点提醒
  }

  function download(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  let brand = NAMES[0];
  $('new').addEventListener('click', () => { flush(); B.newPage(); B.freeze(); location.reload(); });
  $('md').addEventListener('click', () => download(brand + '-' + B.day(Date.now()) + '.md', B.markdown(), 'text/markdown;charset=utf-8'));
  $('bk').addEventListener('click', () => {
    download(brand + '-备份-' + B.day(Date.now()) + '.json', JSON.stringify(B.dump()), 'application/json');
    try { localStorage.setItem('mn:bk', String(Date.now())); } catch (e) {} render();
  });
  $('rs').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    flush(); const before = B.load().text;
    let n = -1; try { n = B.merge(JSON.parse(await f.text())); } catch (err) {}
    if (n > 0 && B.load().text !== before) { B.freeze(); location.reload(); return; }   // 正在写的这页被备份里更新的版本换掉了
    $('bkNote').textContent = n < 0 ? '这个文件不是这里的备份。' : n === 0 ? '备份里的页这里都有了，没有改动。' : '加回了 ' + n + ' 页。';
    if (n > 0) { const keep = $('bkNote').textContent; render(); $('bkNote').textContent = keep; }
  });

  function warn(msg) { const w = $('warn'); w.textContent = msg + '。先点左上角的按钮，用「导出全部文字」留一份。'; w.classList.add('on'); }
  addEventListener('book:error', e => warn(e.detail));
  if (B.errs.length) warn(B.errs[B.errs.length - 1]);

  (document.body || document.documentElement).appendChild(host);
  window.__shell = { show, root };

  // ---- 以下只在原型里有:换结构、换名字 ----
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const bar = $('pbar'), q = new URLSearchParams(location.search);
  function setVar(v) {
    if (!VARS.some(x => x[0] === v)) v = 'd';
    pull = v === 'd'; host.classList.toggle('pull', pull); clearTimeout(morphT); panel.style.transition = ''; panel.style.height = '';
    host.dataset.v = pull ? (ss.get('mn:up') === '1' ? 'b' : 'a') : v; ls.set('mnproto:v', v); setMore(false);
    host.classList.toggle('all', !pull && ss.get('mn:all') === '1'); labelAll();
    const g = $('grab'); g.tabIndex = pull ? 0 : -1; g.setAttribute('aria-hidden', String(!pull));
    $('pv').textContent = '结构：' + VARS.find(x => x[0] === v)[1]; $('pv').dataset.v = v;
    centerCur();
  }
  function setMat(m) {
    if (!MATS.some(x => x[0] === m)) m = '1';
    host.dataset.m = m; ls.set('mnproto:m', m); $('pm').textContent = '质感：' + MATS.find(x => x[0] === m)[1];
  }
  function setName(i) {
    i = ((i % NAMES.length) + NAMES.length) % NAMES.length; ls.set('mnproto:name', String(i)); brand = NAMES[i];
    $('brand').textContent = brand; $('nm').textContent = '名：' + brand; document.title = (me ? me[1] + ' · ' : '') + brand;
  }
  const next = (list, cur) => list[(list.findIndex(x => x[0] === cur) + 1) % list.length][0];
  const pv = document.createElement('button'); pv.type = 'button'; pv.id = 'pv'; pv.title = '换一种结构'; pv.addEventListener('click', () => setVar(next(VARS, pv.dataset.v))); bar.appendChild(pv);
  const pm = document.createElement('button'); pm.type = 'button'; pm.id = 'pm'; pm.title = '换一种质感'; pm.addEventListener('click', () => setMat(next(MATS, host.dataset.m))); bar.appendChild(pm);
  const nm = document.createElement('button'); nm.type = 'button'; nm.id = 'nm'; nm.title = '换一个候选名字'; nm.addEventListener('click', () => setName((+ls.get('mnproto:name') || 0) + 1)); bar.appendChild(nm);
  const back = document.createElement('a'); back.href = 'index.html'; back.textContent = '对比页'; bar.appendChild(back);
  setVar(q.get('v') || ls.get('mnproto:v') || 'd'); setMat(q.get('m') || ls.get('mnproto:m') || '1'); setName(+ls.get('mnproto:name') || 0);
  setTab(ss.get('mn:tab') || 't'); setAll(ss.get('mn:all') === '1');
  window.__shell.setVar = setVar; window.__shell.setName = setName; window.__shell.setMat = setMat; window.__shell.setUp = setUp;
  if (ss.get('mn:reopen') === '1') { ss.del('mn:reopen'); show(true); }      // 刚换完模板:面板接着开
  else if (q.get('v') !== null) show(true);                                  // 原型:从对比页点进来,直接摊开
})();
