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
  </style>
  <button id="open" type="button" aria-label="打开本子：换模板、翻页、导出" title="换模板、翻页、导出">本</button>
  <div id="warn" role="alert"></div>
  <div id="veil"></div>
  <div id="panel" role="dialog" aria-label="本子">
    <header><b>魔法笔记本</b><button id="close" type="button">收起（Esc）</button></header>
    <div id="scroll">
      <h2>模板 · 换了字还在</h2>
      <div class="grid" id="grid"></div>
      <div id="tip"></div>
      <h2>页</h2>
      <div class="acts"><button class="a" id="new" type="button">新的一页</button></div>
      <div id="pages" style="margin-top:8px"></div>
      <div id="trashBox"></div>
      <h2>留一份</h2>
      <div class="acts">
        <button class="a" id="md" type="button">导出全部文字（.md）</button>
        <button class="a" id="bk" type="button">备份（.json）</button>
        <button class="a" id="rs" type="button">从备份并入</button>
      </div>
      <input type="file" id="file" accept=".json,application/json">
      <div class="note" id="bkNote"></div>
    </div>
  </div>`;
  const $ = id => root.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 不抢输入框的焦点,也不让模板自己的全局点击处理碰到这里
  host.addEventListener('mousedown', e => { e.stopPropagation(); if (!(e.target && e.target.id === 'file')) e.preventDefault(); });
  for (const t of ['click', 'pointerdown', 'pointerup', 'mouseup', 'touchstart', 'wheel']) host.addEventListener(t, e => e.stopPropagation());

  let on = false;
  function show(v) { on = v; host.classList.toggle('on', v); if (v) render(); }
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
      b.innerHTML = `<img src="thumbs/${k}.jpg" alt="" loading="lazy"><span>${esc(name)}</span>`;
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
})();
