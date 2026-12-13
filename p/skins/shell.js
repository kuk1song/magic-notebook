/* 魔法笔记本:外壳。每个模板页都载入它,左上角一个「本」字:换模板、翻页、导出。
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

  // 别的标签页改了这一页或翻了页:这个标签页停止写入并重新载入,免得旧内容盖掉新内容
  addEventListener('storage', e => { if (e.key === B.pageKey() || e.key === 'mn:cur') { B.freeze(); location.reload(); } });

  const host = document.createElement('div');
  host.id = 'mn-shell'; host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host { all: initial; }
    * { box-sizing: border-box; }
    button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
    button:focus-visible { outline: 2px solid #b4553a; outline-offset: 2px; }
    #open { position: fixed; left: 14px; top: 12px; width: 30px; height: 30px; border-radius: 50%;
      font: 400 13px/30px "Songti SC", "Noto Serif CJK SC", serif; text-align: center; color: #fff; background: rgba(104,98,92,.62); opacity: .5; transition: opacity .3s; }
    #open:hover, #open:focus-visible { opacity: 1; }
    @media (pointer: coarse) { #open::after { content: ''; position: absolute; inset: -8px; } }
    #veil { position: fixed; inset: 0; background: rgba(20,16,12,.18); opacity: 0; pointer-events: none; transition: opacity .25s; }
    #panel { position: fixed; left: 0; top: 0; bottom: 0; width: min(372px, 92vw); background: #f7f3ec; color: #2a2420;
      font: 400 13px/1.6 -apple-system, "PingFang SC", "Hiragino Sans GB", sans-serif; box-shadow: 0 0 40px rgba(30,20,10,.22);
      transform: translateX(-104%); transition: transform .28s cubic-bezier(.2,.7,.2,1); display: flex; flex-direction: column; visibility: hidden; }
    :host(.on) #veil { opacity: 1; pointer-events: auto; }
    :host(.on) #panel { transform: none; visibility: visible; }
    @media (prefers-reduced-motion: reduce) { #panel, #veil, #open { transition: none; } }
    header { display: flex; align-items: baseline; justify-content: space-between; padding: 16px 18px 6px; }
    header b { font: 600 15px/1.4 "Songti SC", "Noto Serif CJK SC", serif; letter-spacing: .12em; }
    #close { color: #8a8078; font-size: 12px; padding: 4px 2px; }
    #scroll { flex: 1; overflow-y: auto; padding: 4px 18px 18px; overscroll-behavior: contain; }
    h2 { font-size: 11px; font-weight: 600; line-height: 1; letter-spacing: .2em; color: #8a8078; margin: 20px 0 10px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .t { display: block; text-align: left; border-radius: 6px; padding: 3px 3px 5px; border: 1px solid transparent; }
    .t img { display: block; width: 100%; aspect-ratio: 16/10; object-fit: cover; border-radius: 4px; background: #e6dfd3; }
    .t span { display: block; margin: 5px 3px 0; font-size: 12.5px; }
    .t:hover { background: #efe8dc; }
    .t[aria-current="true"] { border-color: #b4553a; background: #f1e6da; }
    #tip { min-height: 18px; margin: 8px 2px 0; font-size: 12px; color: #6f665e; }
    .row { display: flex; align-items: center; gap: 8px; border-radius: 6px; padding: 1px 4px 1px 0; }
    .row:hover { background: #efe8dc; }
    .row[aria-current="true"] { background: #f1e6da; }
    .pg { flex: 1; min-width: 0; text-align: left; padding: 6px 8px; }
    .pg i { font-style: normal; display: block; font-size: 11px; color: #8a8078; font-variant-numeric: tabular-nums; }
    .pg u { text-decoration: none; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .x { flex: none; font-size: 11.5px; color: #a89e94; padding: 6px 6px; }
    .x:hover { color: #b4553a; }
    .acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
    .a { border: 1px solid #cfc6b8; border-radius: 6px; padding: 6px 11px; font-size: 12.5px; background: #fbf8f3; }
    .a:hover { border-color: #b4553a; color: #8c3f2a; }
    .a[disabled] { opacity: .4; cursor: default; border-color: #cfc6b8; color: inherit; }
    .note { font-size: 11.5px; color: #8a8078; margin: 9px 2px 0; line-height: 1.7; }
    #warn { position: fixed; left: 50%; top: 10px; transform: translateX(-50%); max-width: 86vw; background: #a5321f; color: #fff;
      font: 500 13px/1.5 -apple-system, "PingFang SC", sans-serif; padding: 8px 14px; border-radius: 6px; display: none; }
    #warn.on { display: block; }
    input[type=file] { display: none; }
    .t em { display: none; font-style: normal; }
    #skins { position: fixed; left: 50%; top: 10px; transform: translateX(-50%); display: none; gap: 2px; padding: 3px; border-radius: 999px;
      background: #1b1b1d; box-shadow: 0 4px 18px rgba(0,0,0,.3); font: 500 12px/1 -apple-system, "PingFang SC", sans-serif; white-space: nowrap; }
    :host(.on) #skins { display: flex; }
    #skins button { color: #bdbdbd; padding: 7px 11px; border-radius: 999px; }
    #skins button[aria-pressed="true"] { background: #fff; color: #111; }
    @media (max-width: 700px) { #skins { top: auto; bottom: 10px; } :host([data-skin="3"]) #skins { top: 10px; bottom: auto; } }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  </style><style id="skin"></style>
  <button id="open" type="button" aria-label="打开本子：换模板、翻页、导出" title="换模板、翻页、导出">本</button>
  <div id="warn" role="alert"></div>
  <div id="veil"></div>
  <div id="panel" role="dialog" aria-label="本子">
    <header><b>魔法笔记本</b><button id="close" type="button">收起（Esc）</button></header>
    <div id="scroll">
      <section id="sT"><h2>模板 · 换了字还在</h2>
      <div class="grid" id="grid"></div>
      <div id="tip"></div></section>
      <section id="sP">
      <h2>页</h2>
      <div class="acts"><button class="a" id="new" type="button">新的一页</button></div>
      <div id="pages" style="margin-top:8px"></div>
      <div id="trashBox"></div>
      </section><section id="sK"><h2>留一份</h2>
      <div class="acts">
        <button class="a" id="md" type="button">导出全部文字（.md）</button>
        <button class="a" id="bk" type="button">备份（.json）</button>
        <button class="a" id="rs" type="button">从备份并入</button>
      </div>
      <input type="file" id="file" accept=".json,application/json">
      <div class="note" id="bkNote"></div></section>
    </div>
  </div>
  <div id="skins" role="group" aria-label="原型：换样式"></div>`;
  const $ = id => root.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 不抢输入框的焦点,也不让模板自己的全局点击处理碰到这里
  host.addEventListener('mousedown', e => { e.stopPropagation(); if (!(e.target && e.target.id === 'file')) e.preventDefault(); });
  for (const t of ['click', 'pointerdown', 'pointerup', 'mouseup', 'touchstart', 'wheel']) host.addEventListener(t, e => e.stopPropagation());

  let on = false;
  function show(v) { on = v; host.classList.toggle('on', v); if (v) { render(); centerCur(); } }
  $('open').addEventListener('click', () => show(!on));
  $('close').addEventListener('click', () => show(false));
  $('veil').addEventListener('click', () => show(false));
  addEventListener('keydown', e => { if (on && e.key === 'Escape' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); show(false); } }, true);

  const flush = () => dispatchEvent(new Event('book:flush'));   // 让延迟存稿的模板先把手里的存掉
  function go(file) { location.href = file; }
  function count(t) { return t.replace(/\s/g, '').length; }
  function firstLine(t) { const s = t.trim().split('\n')[0]; return s.length > 40 ? s.slice(0, 40) + '…' : s; }

  function render() {
    const grid = $('grid'); grid.textContent = '';
    for (const [id, name, desc, k] of TPLS) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 't'; b.dataset.id = id;
      b.setAttribute('aria-current', String(id === B.tpl)); b.title = desc;
      b.innerHTML = `<img src="thumbs/${k}.jpg" alt="" loading="lazy"><span>${esc(name)}</span><em>${esc(desc)}</em>`;
      b.addEventListener('mouseenter', () => { $('tip').textContent = name + '：' + desc; });
      b.addEventListener('focus', () => { $('tip').textContent = name + '：' + desc; });
      b.addEventListener('click', () => { if (id === B.tpl) return show(false); flush(); B.setTpl(id); go(id + '.html'); });
      grid.appendChild(b);
    }
    const me = TPLS.find(t => t[0] === B.tpl); $('tip').textContent = me ? me[1] + '：' + me[2] : '';

    const cur = B.id, all = B.list(), box = $('pages'); box.textContent = '';
    const curPage = all.find(p => p.id === cur);
    $('new').disabled = !curPage || !curPage.t.trim();
    for (const p of all) {
      const row = document.createElement('div'); row.className = 'row'; row.setAttribute('aria-current', String(p.id === cur));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pg';
      b.innerHTML = `<i>${esc(B.stamp(p.c))} · ${count(p.t)} 字${p.id === cur ? ' · 正在写' : ''}</i><u>${esc(firstLine(p.t) || '（空白）')}</u>`;
      b.addEventListener('click', () => { if (p.id === cur) return show(false); flush(); if (B.open(p.id)) location.reload(); });   // open 之后这个页面不再写
      const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '删';
      x.addEventListener('click', () => {
        if (!x.dataset.arm) { x.dataset.arm = 1; x.textContent = '再点一下'; setTimeout(() => { delete x.dataset.arm; x.textContent = '删'; }, 2600); return; }
        if (!B.remove(p.id)) { x.textContent = '没删成'; return; }
        if (p.id === cur) location.reload(); else render();
      });
      row.append(b, x); box.appendChild(row);
    }
    const tr = B.trash(), tb = $('trashBox'); tb.textContent = '';
    if (tr.length) {
      const h = document.createElement('h2'); h.textContent = '最近删除（留 30 页）'; tb.appendChild(h);
      for (const p of tr) {
        const row = document.createElement('div'); row.className = 'row';
        const d = document.createElement('div'); d.className = 'pg';
        d.innerHTML = `<i>${esc(B.stamp(p.c))} · ${count(p.t)} 字</i><u>${esc(firstLine(p.t))}</u>`;
        const r = document.createElement('button'); r.type = 'button'; r.className = 'x'; r.textContent = '放回';
        r.addEventListener('click', () => { if (B.restore(p.id)) render(); });
        row.append(d, r); tb.appendChild(row);
      }
    }
    let last = 0; try { last = +localStorage.getItem('mn:bk') || 0; } catch (e) {}
    const days = last ? Math.floor((Date.now() - last) / 864e5) : -1;
    $('bkNote').textContent = '字只存在这个浏览器里；清浏览数据或换浏览器就没有了。' + (days < 0 ? '还没有备份过。' : days === 0 ? '今天备份过。' : '上次备份是 ' + days + ' 天前。');
  }

  function download(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  $('new').addEventListener('click', () => { flush(); B.newPage(); B.freeze(); location.reload(); });
  $('md').addEventListener('click', () => download('魔法笔记本-' + B.day(Date.now()) + '.md', B.markdown(), 'text/markdown;charset=utf-8'));
  $('bk').addEventListener('click', () => {
    download('魔法笔记本-备份-' + B.day(Date.now()) + '.json', JSON.stringify(B.dump()), 'application/json');
    try { localStorage.setItem('mn:bk', String(Date.now())); } catch (e) {} render();
  });
  $('rs').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    flush(); const before = B.load().text;
    let n = -1; try { n = B.merge(JSON.parse(await f.text())); } catch (err) {}
    if (n > 0 && B.load().text !== before) { B.freeze(); location.reload(); return; }   // 正在写的这页被备份里更新的版本换掉了
    $('bkNote').textContent = n < 0 ? '这个文件不是魔法笔记本的备份。' : n === 0 ? '备份里的页这里都有了，没有改动。' : '并入了 ' + n + ' 页。';
    if (n > 0) { const keep = $('bkNote').textContent; render(); $('bkNote').textContent = keep; }
  });

  function warn(msg) { const w = $('warn'); w.textContent = msg + '。先点左上角「本」，用「导出全部文字」留一份。'; w.classList.add('on'); }
  addEventListener('book:error', e => warn(e.detail));
  if (B.errs.length) warn(B.errs[B.errs.length - 1]);

  (document.body || document.documentElement).appendChild(host);
  window.__shell = { show, root };

  // ---- 以下只在原型里有:样式切换 ----
  const SKIN_CSS = ["", "/* 暗场:全屏深色,模板是一面大图墙 */\nbutton:focus-visible { outline-color: #fff; }\n#open { width: 34px; border-radius: 10px; background: rgba(14,14,16,.78); opacity: .62; box-shadow: 0 0 0 1px rgba(255,255,255,.24); font: 500 12.5px/30px -apple-system, \"PingFang SC\", sans-serif; }\n#veil { background: rgba(8,8,10,.5); }\n#panel { right: 0; width: auto; background: rgba(12,12,14,.97); color: #f2f2f0; box-shadow: none; transform: none; opacity: 0;\n  transition: opacity .22s, visibility 0s .22s; font: 400 14px/1.6 -apple-system, \"PingFang SC\", \"Hiragino Sans GB\", sans-serif; }\n:host(.on) #panel { opacity: 1; transition-delay: 0s; }\nheader { align-items: center; padding: 26px max(40px, calc((100% - 1160px) / 2)) 0; }\nheader b { font: 600 13px/1 -apple-system, \"PingFang SC\", sans-serif; letter-spacing: .02em; color: rgba(255,255,255,.55); }\n#close { color: rgba(255,255,255,.7); border: 1px solid rgba(255,255,255,.18); border-radius: 999px; padding: 5px 14px; }\n#close:hover { background: #fff; color: #0c0c0e; }\n#scroll { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 0 56px; align-content: start; padding: 6px max(40px, calc((100% - 1160px) / 2)) 56px; }\n#sT { grid-row: 1 / span 2; }\n#sP, #sK { grid-column: 2; }\nh2 { font-size: 12px; letter-spacing: .04em; color: rgba(255,255,255,.5); margin: 30px 0 14px; }\n#sT h2 { font: 600 30px/1.2 -apple-system, \"PingFang SC\", sans-serif; letter-spacing: -.01em; color: #fff; margin: 22px 0 22px; }\n.grid { gap: 14px; }\n.t { position: relative; padding: 0; border: 0; border-radius: 14px; overflow: hidden; background: #17171a; }\n.t:hover { background: #17171a; }\n.t img { border-radius: 0; background: #17171a; opacity: .84; transition: opacity .2s, transform .5s cubic-bezier(.2,.7,.2,1); }\n.t:hover img, .t[aria-current=\"true\"] img { opacity: 1; }\n.t:hover img { transform: scale(1.04); }\n.t::after { content: ''; position: absolute; inset: 42% 0 0; background: linear-gradient(transparent, rgba(0,0,0,.8)); pointer-events: none; }\n.t span { position: absolute; z-index: 1; left: 14px; bottom: 30px; margin: 0; font-size: 17px; font-weight: 600; line-height: 1.2; color: #fff; }\n.t em { display: block; position: absolute; z-index: 1; left: 14px; right: 12px; bottom: 10px; font-size: 11.5px; line-height: 1.4; color: rgba(255,255,255,.74);\n  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.t[aria-current=\"true\"] { background: #17171a; box-shadow: 0 0 0 2px #0c0c0e, 0 0 0 4px #fff; }\n#tip { display: none; }\n.row { border-radius: 10px; }\n.row:hover { background: rgba(255,255,255,.06); }\n.row[aria-current=\"true\"] { background: rgba(255,255,255,.11); }\n.pg { padding: 8px 12px; }\n.pg i { color: rgba(255,255,255,.48); }\n.x { color: rgba(255,255,255,.42); padding: 6px 10px; }\n.x:hover { color: #ff7a66; }\n.a { border-color: rgba(255,255,255,.2); border-radius: 999px; background: none; padding: 7px 15px; }\n.a:hover { background: #fff; border-color: #fff; color: #0c0c0e; }\n.a[disabled] { border-color: rgba(255,255,255,.2); background: none; color: inherit; }\n#new { background: #fff; border-color: #fff; color: #0c0c0e; font-weight: 600; }\n#new[disabled] { background: none; font-weight: 400; }\n.note { color: rgba(255,255,255,.48); }\n@media (max-width: 820px) {\n  header { padding: 16px 16px 0; }\n  #scroll { display: block; padding: 0 16px 40px; }\n  #sT h2 { font-size: 24px; margin: 16px 0 16px; }\n  .grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }\n  .t span { bottom: 10px; left: 11px; font-size: 15px; }\n  .t em { display: none; }\n}", "/* 版式:白底黑字一个强调色,模板是带编号的大字目录 */\nbutton:focus-visible { outline-color: #ff4a1c; }\n#open { width: 32px; height: 32px; border-radius: 0; background: #111; opacity: .8; box-shadow: 0 0 0 1px rgba(255,255,255,.4); font: 700 13px/32px \"PingFang SC\", sans-serif; }\n#veil { background: rgba(255,255,255,.72); }\n#panel { width: min(600px, 100vw); background: #fff; color: #111; box-shadow: none; border-right: 1px solid #111;\n  transition: transform .3s cubic-bezier(.2,.7,.2,1), visibility 0s .3s; font: 400 14px/1.55 \"Helvetica Neue\", \"PingFang SC\", \"Hiragino Sans GB\", sans-serif; }\n:host(.on) #panel { transition-delay: 0s; }\nheader { align-items: center; padding: 22px 28px 20px; border-bottom: 1px solid #111; }\nheader b { font: 800 24px/1 \"PingFang SC\", \"Helvetica Neue\", sans-serif; letter-spacing: -.02em; }\n#close { color: #111; font-size: 12px; text-decoration: underline; text-underline-offset: 3px; }\n#close:hover { color: #ff4a1c; }\n#scroll { padding: 0 28px 48px; }\nh2 { font: 600 11px/1 ui-monospace, \"SF Mono\", Menlo, monospace; letter-spacing: .06em; color: #111; margin: 30px 0 0; padding-bottom: 11px; border-bottom: 1px solid #111; }\n.grid { display: block; counter-reset: n; }\n.t { counter-increment: n; display: grid; grid-template-columns: 40px minmax(0, 1fr) 104px; align-items: center; gap: 0 12px; width: 100%;\n  padding: 13px 0; border: 0; border-bottom: 1px solid #e2e2e2; border-radius: 0; }\n.t::before { content: counter(n, decimal-leading-zero); grid-row: 1 / span 2; align-self: start; padding-top: 7px; font: 500 12px/1 ui-monospace, \"SF Mono\", Menlo, monospace; color: #9a9a9a; }\n.t span { grid-column: 2; grid-row: 1; margin: 0; font: 700 26px/1.15 \"PingFang SC\", \"Helvetica Neue\", sans-serif; letter-spacing: -.01em; transition: color .15s; }\n.t em { display: block; grid-column: 2; grid-row: 2; margin-top: 3px; font-size: 12.5px; line-height: 1.5; color: #666; }\n.t img { grid-column: 3; grid-row: 1 / span 2; border-radius: 0; background: #eee; filter: grayscale(1) contrast(1.05); transition: filter .2s; }\n.t:hover { background: none; }\n.t:hover span, .t[aria-current=\"true\"] span { color: #ff4a1c; }\n.t:hover img, .t[aria-current=\"true\"] img { filter: none; }\n.t[aria-current=\"true\"] { background: none; border-color: #e2e2e2; }\n.t[aria-current=\"true\"]::before { content: '\\25CF'; color: #ff4a1c; }\n#tip { display: none; }\n.row { border-radius: 0; border-bottom: 1px solid #e2e2e2; padding: 3px 0; }\n.row:hover { background: #f5f5f5; }\n.row[aria-current=\"true\"] { background: none; box-shadow: inset 3px 0 0 #ff4a1c; }\n.pg { padding: 8px 12px; }\n.pg i { font-family: ui-monospace, \"SF Mono\", Menlo, monospace; color: #8a8a8a; }\n.pg u { font-size: 15px; font-weight: 500; }\n.x { color: #8a8a8a; }\n.x:hover { color: #ff4a1c; }\n.acts { margin-top: 14px; }\n.a { border-color: #111; border-radius: 0; background: #fff; padding: 8px 15px; font-weight: 500; }\n.a:hover { background: #111; border-color: #111; color: #fff; }\n.a[disabled] { background: #fff; border-color: #111; color: inherit; }\n#new { background: #111; color: #fff; }\n#new:hover { background: #ff4a1c; border-color: #ff4a1c; }\n#new[disabled] { background: #fff; color: #111; border-color: #111; }\n.note { color: #666; }\n@media (max-width: 620px) {\n  #panel { border-right: 0; }\n  header { padding: 16px 18px 14px; } #scroll { padding: 0 18px 40px; }\n  .t { grid-template-columns: 30px minmax(0, 1fr) 84px; } .t span { font-size: 22px; }\n}", "/* 玻璃:底部浮起一张毛玻璃卡片,模板是一条横向胶片,页面大半还看得见 */\nbutton:focus-visible { outline-color: #0a84ff; }\n#open { width: 34px; height: 34px; border-radius: 999px; background: rgba(255,255,255,.62); color: #1d1d1f; border: 1px solid rgba(255,255,255,.7);\n  -webkit-backdrop-filter: blur(16px) saturate(1.6); backdrop-filter: blur(16px) saturate(1.6); box-shadow: 0 2px 12px rgba(0,0,0,.1);\n  font: 600 13px/32px -apple-system, \"PingFang SC\", sans-serif; opacity: .9; }\n#veil { background: rgba(0,0,0,.1); }\n#panel { left: 50%; top: auto; bottom: 16px; width: min(980px, calc(100vw - 32px)); max-height: min(600px, calc(100vh - 72px)); max-height: min(600px, calc(100dvh - 72px));\n  border-radius: 28px; background: rgba(248,248,250,.76); -webkit-backdrop-filter: blur(30px) saturate(1.8); backdrop-filter: blur(30px) saturate(1.8);\n  border: 1px solid rgba(255,255,255,.75); box-shadow: 0 30px 90px rgba(0,0,0,.24), 0 2px 8px rgba(0,0,0,.08); color: #1d1d1f; overflow: hidden;\n  transform: translate(-50%, calc(100% + 32px)); transition: transform .36s cubic-bezier(.2,.8,.2,1), visibility 0s .36s;\n  font: 400 14px/1.55 -apple-system, \"PingFang SC\", \"Hiragino Sans GB\", sans-serif; }\n:host(.on) #panel { transform: translate(-50%, 0); transition-delay: 0s; }\nheader { align-items: center; padding: 16px 22px 0; }\nheader b { font: 600 15px/1.4 -apple-system, \"PingFang SC\", sans-serif; letter-spacing: 0; }\n#close { background: rgba(0,0,0,.06); border-radius: 999px; padding: 5px 13px; color: #48484a; }\n#close:hover { background: rgba(0,0,0,.11); }\n#scroll { min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 32px; align-content: start; padding: 0 22px 22px; }\n#sT { grid-column: 1 / -1; min-width: 0; }\nh2 { font-size: 12px; letter-spacing: 0; color: #6e6e73; margin: 16px 0 10px; }\n.grid { position: relative; display: flex; gap: 12px; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scrollbar-width: none;\n  margin: 0 -22px; padding: 6px 22px 14px; }\n.grid::-webkit-scrollbar { display: none; }\n.t { flex: 0 0 172px; scroll-snap-align: center; padding: 0; border: 0; border-radius: 18px; overflow: hidden; background: rgba(255,255,255,.72);\n  box-shadow: 0 1px 3px rgba(0,0,0,.09); transition: transform .25s cubic-bezier(.2,.8,.2,1), box-shadow .25s; }\n.t:hover { background: #fff; transform: translateY(-4px); box-shadow: 0 10px 26px rgba(0,0,0,.14); }\n.t img { border-radius: 0; background: #e9e9ee; }\n.t span { margin: 8px 13px 10px; font-size: 13.5px; font-weight: 600; }\n.t[aria-current=\"true\"] { background: #fff; box-shadow: 0 0 0 2.5px #0a84ff, 0 10px 26px rgba(10,132,255,.26); }\n#tip { color: #6e6e73; margin: 0 2px; }\n.row { border-radius: 12px; }\n.row:hover { background: rgba(0,0,0,.045); }\n.row[aria-current=\"true\"] { background: rgba(10,132,255,.11); }\n.pg { padding: 7px 12px; }\n.pg i { color: #6e6e73; }\n.x { color: #8e8e93; padding: 6px 10px; }\n.x:hover { color: #ff3b30; }\n.a { border: 0; border-radius: 999px; background: rgba(0,0,0,.065); padding: 7px 15px; font-weight: 500; }\n.a:hover { background: rgba(0,0,0,.12); color: inherit; }\n.a[disabled] { background: rgba(0,0,0,.065); }\n#new { background: #0a84ff; color: #fff; }\n#new:hover { background: #0071e3; color: #fff; }\n#new[disabled] { background: rgba(0,0,0,.065); color: inherit; }\n.note { color: #6e6e73; }\n@media (max-width: 700px) {\n  #panel { bottom: 8px; width: calc(100vw - 16px); max-height: calc(100vh - 64px); max-height: calc(100dvh - 64px); border-radius: 24px; }\n  header { padding: 14px 16px 0; }\n  #scroll { display: block; padding: 0 16px 18px; }\n  .grid { margin: 0 -16px; padding: 6px 16px 14px; gap: 10px; }\n  .t { flex-basis: 136px; }\n}", "/* 波普:粗黑边、硬阴影、大色块,像贴纸和玩具 */\nbutton:focus-visible { outline: 3px solid #5b3bff; outline-offset: 2px; }\n#open { width: 36px; height: 36px; border-radius: 11px; background: #ffd60a; color: #000; border: 2.5px solid #000; box-shadow: 3px 3px 0 #000; opacity: 1;\n  font: 800 15px/31px \"PingFang SC\", sans-serif; transition: transform .12s, box-shadow .12s; }\n#open:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 #000; }\n#veil { background: radial-gradient(rgba(0,0,0,.5) 1.1px, transparent 1.3px) 0 0 / 14px 14px, rgba(255,255,255,.5); }\n#panel { left: 14px; top: 14px; bottom: 20px; width: min(452px, calc(100vw - 34px)); background: #fff; color: #000; border: 2.5px solid #000; border-radius: 20px;\n  box-shadow: 7px 7px 0 #000; overflow: hidden; transform: translateX(calc(-100% - 40px)); transition: transform .3s cubic-bezier(.3,1.3,.5,1), visibility 0s .3s;\n  font: 500 14px/1.55 ui-rounded, \"PingFang SC\", \"Hiragino Sans GB\", sans-serif; }\n:host(.on) #panel { transition-delay: 0s; }\nheader { align-items: center; padding: 13px 18px; background: #ffd60a; border-bottom: 2.5px solid #000; }\nheader b { font: 900 21px/1.2 \"PingFang SC\", sans-serif; letter-spacing: 0; }\n#close { background: #fff; color: #000; border: 2px solid #000; border-radius: 999px; padding: 3px 12px; font-weight: 700; }\n#close:hover { background: #000; color: #fff; }\n#scroll { padding: 0 18px 26px; }\nh2 { display: table; font-size: 12px; font-weight: 800; letter-spacing: .04em; line-height: 1; color: #000; background: #7cc4ff; border: 2px solid #000; border-radius: 7px;\n  padding: 6px 10px; margin: 22px 0 13px; transform: rotate(-1.5deg); }\n#sP h2 { background: #7fe3a0; } #sK h2 { background: #ff8fb8; } #trashBox h2 { background: #fff; }\n:host(.on) #open { visibility: hidden; }\n.grid { grid-template-columns: repeat(3, 1fr); gap: 11px; }\n.t { padding: 0; border: 2.5px solid #000; border-radius: 13px; overflow: hidden; background: #fff; box-shadow: 3px 3px 0 #000; transition: transform .12s, box-shadow .12s; }\n.t:hover { background: #fff; transform: translate(-2px, -2px); box-shadow: 5px 5px 0 #000; }\n.t:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #000; }\n.t img { border-radius: 0; border-bottom: 2.5px solid #000; background: #eee; }\n.t span { margin: 0; padding: 6px 9px 7px; font-size: 13.5px; font-weight: 800; }\n.t:nth-child(5n+1) span { background: #ff8fb8; } .t:nth-child(5n+2) span { background: #7cc4ff; } .t:nth-child(5n+3) span { background: #7fe3a0; }\n.t:nth-child(5n+4) span { background: #ffa24d; } .t:nth-child(5n) span { background: #b79cff; }\n.t[aria-current=\"true\"] { background: #fff; border-color: #000; }\n.t[aria-current=\"true\"] span { background: #000; color: #ffd60a; }\n.t[aria-current=\"true\"] span::after { content: '正在用'; float: right; margin-top: 2px; font-size: 9.5px; font-weight: 700; line-height: 1; color: #000; background: #ffd60a; border-radius: 4px; padding: 3px 5px; }\n#tip { font-weight: 600; color: #000; margin-top: 12px; }\n.row { border: 2px solid #000; border-radius: 11px; margin-bottom: 8px; padding: 0 4px 0 0; background: #fff; }\n.row:hover { background: #eaf6ff; }\n.row[aria-current=\"true\"] { background: #ffd60a; }\n.pg { padding: 7px 11px; }\n.pg i { color: #000; opacity: .62; }\n.pg u { font-weight: 700; }\n.x { color: #000; font-weight: 700; }\n.x:hover { color: #e0245e; }\n.a { border: 2px solid #000; border-radius: 10px; background: #fff; box-shadow: 2px 2px 0 #000; padding: 6px 12px; font-weight: 700; transition: transform .1s, box-shadow .1s; }\n.a:hover { background: #7fe3a0; border-color: #000; color: #000; transform: translate(-1px, -1px); box-shadow: 3px 3px 0 #000; }\n.a:active { transform: translate(2px, 2px); box-shadow: 0 0 0 #000; }\n.a[disabled] { background: #fff; border-color: #000; box-shadow: none; transform: none; }\n#new { background: #ff8fb8; }\n.note { color: #000; opacity: .7; font-weight: 500; }\n@media (max-width: 620px) { #panel { left: 8px; top: 8px; bottom: 14px; width: calc(100vw - 22px); box-shadow: 5px 5px 0 #000; } }"], SKIN_NAMES = ["现在", "暗场", "版式", "玻璃", "波普"];
  function centerCur() { const g = $('grid'), c = g.querySelector('[aria-current="true"]'); if (c && g.scrollWidth > g.clientWidth) g.scrollLeft = c.offsetLeft - (g.clientWidth - c.offsetWidth) / 2; }
  $('grid').addEventListener('wheel', e => { const g = e.currentTarget; if (g.scrollWidth > g.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { g.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  function setSkin(n) {
    n = SKIN_CSS[n] === undefined ? 0 : n; try { localStorage.setItem('mnproto:skin', String(n)); } catch (e) {}
    root.getElementById('skin').textContent = SKIN_CSS[n]; host.dataset.skin = n;
    [...$('skins').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); centerCur();
  }
  SKIN_NAMES.forEach((name, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click', () => setSkin(i)); $('skins').appendChild(b); });
  let sk0 = new URLSearchParams(location.search).get('skin'); if (sk0 === null) try { sk0 = localStorage.getItem('mnproto:skin'); } catch (e) {}
  setSkin(+sk0 || 0); window.__shell.setSkin = setSkin;
  if (new URLSearchParams(location.search).get('skin') !== null) show(true);   // 从对比页点进来:直接摊开
})();
