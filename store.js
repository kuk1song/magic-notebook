/* 闲笔:共用的本子。
   所有模板读写同一份文字;模板自己的东西(位置、笔迹、日期)另存一份,丢了也能从文字重建。
   不联网,数据在这个浏览器的 localStorage 里,键都以 mn: 开头。
   mn: 和备份里的 app: 'magic-notebook' 是改名前的代号,不要改:改了,已有的字和旧备份就读不回来。

   键:
     mn:pages          页的 id 列表(按创建顺序)
     mn:p:<id>         一页 { c: 创建毫秒, u: 修改毫秒, t: 文字 }
     mn:cur            当前页 id
     mn:day            上次自动翻页检查的日期(每天第一次打开,若当前页有字就翻新页)
     mn:tpl            上次用的模板
     mn:x:<id>:<tpl>   模板在这一页上的附带状态 { h: 文字指纹, d: 模板自己的数据 }
     mn:o:<tpl>:<名>   模板自己的偏好(不跟页走)
     mn:trash          最近删除的页(最多 30 页)
     mn:bk、mn:hint    外壳(shell.js)记的:上次备份的毫秒、首次提示出现过

   规矩:
     文字优先。存储满了先丢附带状态(能重建),文字还存不上才报错。
     一个页面载入后只写它载入的那一页;翻到别的页(open、删掉当前页)之后这个页面不再写,等重新载入。
*/
(function () {
  'use strict';
  const P = 'mn:';
  // 一句 = 一段不含句末符号的字 + 句末符号(后面紧跟的引号括号算在这一句里),或以换行结束
  const RE = /[^。！？!?\n…]+(?:[。！？!?…]+[”’」』）)】》"']*[。！？!?\n…]*|\n[。！？!?\n…]*)/g;
  const ENDED = /[。！？!?…][”’」』）)】》"']*$/;
  const WS = /\s/;
  const demo = new URLSearchParams(location.search).get('demo') === '1';
  const tpl = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  const errs = [];
  let frozen = false;   // 为真时不再写
  let dirty = false;    // 上一次文字没存上,下次再试

  function fail(what, e) {
    const msg = what + '：' + (e && e.name === 'QuotaExceededError' ? '浏览器存储已满' : (e && e.message) || '未知错误');
    errs.push(msg);
    try { dispatchEvent(new CustomEvent('book:error', { detail: msg })); } catch (_) {}
  }
  function get(k) { try { return localStorage.getItem(P + k); } catch (e) { return null; } }
  function set(k, v, quiet) {
    if (demo || frozen) return true;
    try { if (localStorage.getItem(P + k) !== v) localStorage.setItem(P + k, v); return true; }
    catch (e) { if (!quiet) fail('没存上', e); return false; }
  }
  function del(k) { if (demo || frozen) return; try { localStorage.removeItem(P + k); } catch (e) {} }
  function getJ(k, d) { const s = get(k); if (s == null) return d; try { const v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } }
  function setJ(k, v, quiet) { return set(k, JSON.stringify(v), quiet); }
  function keys(prefix) { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(P + prefix) === 0) out.push(k.slice(P.length)); } } catch (e) {} return out; }

  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function day(ms) { const d = new Date(ms), p = v => String(v).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function stamp(ms) { const d = new Date(ms), p = v => String(v).padStart(2, '0'); return day(ms) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  const sq = s => s.replace(/\s+/g, '');

  /* ---------- 断句:文字 ⇄ (写完的句子, 还没写完的尾巴) ---------- */
  function split(text) {
    text = String(text || '');
    const items = []; let end = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(text))) { const s = m[0].trim(); if (s) items.push(s); end = RE.lastIndex; }
    return { items, head: text.slice(0, end), draft: text.slice(end) };
  }
  function join(items) { return items.map(s => ENDED.test(s) ? s : s + '\n').join(''); }
  // 从 q 起逐字对上 s(两边的空白都不计),返回结束位置,对不上返回 -1
  function matchAt(text, q, s) {
    let j = q;
    for (let i = 0; i < s.length; i++) {
      if (WS.test(s[i])) continue;
      while (j < text.length && WS.test(text[j])) j++;
      if (text[j] !== s[i]) return -1;
      j++;
    }
    return j;
  }
  // items 里前 k 块原样排在文字开头;没有句末标点的一块,后面必须是换行才算
  function consume(text, items) {
    let pos = 0, k = 0;
    for (const s of items) {
      if (!s || !s.trim()) break;
      const e = matchAt(text, pos, s); if (e < 0) break;
      if (!ENDED.test(s.trim())) { let z = e; while (text[z] === ' ' || text[z] === '\t') z++; if (text[z] !== '\n') break; }
      pos = e; k++;
    }
    return { k, pos };
  }

  /* ---------- 页 ---------- */
  function ids() { const v = getJ('pages', []); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; }
  function readPage(id) {
    const p = getJ('p:' + id, null);
    if (!p || typeof p.t !== 'string') return null;
    return { id, c: +p.c || Date.now(), u: +p.u || +p.c || Date.now(), t: p.t };
  }
  function writePage(p, quiet) { return setJ('p:' + p.id, { c: p.c, u: p.u, t: p.t }, quiet); }
  function sortIds(l) { const c = {}; for (const id of l) c[id] = (readPage(id) || {}).c || 0; return l.sort((a, b) => c[a] - c[b]); }
  function addPage() {
    const p = { id: newId(), c: Date.now(), u: Date.now(), t: '' };
    if (!demo) { writePage(p); const l = ids(); l.push(p.id); setJ('pages', l); set('cur', p.id); }
    return p;
  }
  // 页列表坏了或漏了页:按存储里实际有的补回来
  function heal() {
    const l = ids(), have = new Set(l), add = keys('p:').map(k => k.slice(2)).filter(id => !have.has(id) && readPage(id));
    if (add.length) setJ('pages', sortIds(l.concat(add)));
  }

  let cur = null, healed = false;
  function page() {
    if (cur) return cur;
    if (demo) return (cur = { id: 'demo', c: Date.now(), u: Date.now(), t: '' });
    if (!healed) { healed = true; heal(); }
    const list = ids();
    let p = null; const c = get('cur');
    if (c && list.includes(c)) p = readPage(c);
    for (let i = list.length - 1; !p && i >= 0; i--) p = readPage(list[i]);
    const today = day(Date.now());
    if (!p) p = addPage();
    else if (get('day') !== today && p.t.trim() && day(p.c) !== today) p = addPage();      // 新的一天,翻新页
    else if (!p.t.trim() && day(p.c) !== today) { p.c = p.u = Date.now(); writePage(p); }  // 空白页直接当今天的用
    set('day', today); set('cur', p.id);
    dirty = false;
    return (cur = p);
  }

  function readAux(p) {
    const x = getJ('x:' + p.id + ':' + tpl, null);
    if (!x || typeof x !== 'object' || !('d' in x)) return { aux: null, same: false };
    return { aux: x.d, same: x.h === hash(p.t) };
  }
  // 附带状态存不上不报错(能重建);文字存不上时先清掉附带状态腾地方
  function writeAux(p, aux) { if (aux !== undefined) setJ('x:' + p.id + ':' + tpl, { h: hash(p.t), d: aux }, true); }
  function freeAux(keepId) {
    if (demo || frozen) return;
    for (const k of keys('x:')) if (!keepId || k.indexOf('x:' + keepId + ':') !== 0) { try { localStorage.removeItem(P + k); } catch (e) {} }
  }
  function writeText(p, text) {
    text = String(text == null ? '' : text);
    if (text === p.t && !dirty) return true;
    if (text !== p.t) { p.t = text; p.u = Date.now(); }
    let ok = writePage(p, true);
    if (!ok) { freeAux(p.id); ok = writePage(p, true); }
    if (!ok) { freeAux(''); try { localStorage.setItem(P + 'p:' + p.id, JSON.stringify({ c: p.c, u: p.u, t: p.t })); ok = true; } catch (e) { fail('没存上', e); } }
    dirty = !ok;
    return ok;
  }

  /* 读当前页。aux 是本模板上次在这一页存的东西;same 为 true 表示存它时文字和现在一样。 */
  function load() {
    const p = page(), s = split(p.t), a = readAux(p);
    return { text: p.t, items: s.items, draft: s.draft, aux: a.aux, same: a.same, page: { id: p.id, c: p.c, u: p.u, day: day(p.c) } };
  }
  /* 整段文字的模板(一个大输入框)用这个 */
  function save(text, aux) { const p = page(); const ok = writeText(p, text); writeAux(p, aux); return ok; }
  /* 一句一句(或一块一块)的模板用这个:items 是已经落定的,draft 是输入框里还没写完的。
     对得上的开头原样保留(连同分段和空行),其余以模板手里的为准。 */
  function saveList(items, draft, aux) {
    const p = page(), old = p.t;
    items = (items || []).map(String); draft = String(draft == null ? '' : draft);
    const c = consume(old, items);
    let q = c.pos; while (q < old.length && WS.test(old[q])) q++;
    const ws = old.slice(c.pos, q), keep = ws.includes('\n');
    let text = old.slice(0, c.pos) + (keep ? ws : '') + join(items.slice(c.k)) + (keep ? draft.replace(/^\s+/, '') : draft);
    if (text !== old && sq(text) === sq(old)) {   // 字没变:已有的空白一律不动,只补上句末该有的换行
      const tw = (text.match(/\s+$/) || [''])[0], ow = (old.match(/\s+$/) || [''])[0];
      text = tw.includes('\n') && !ow.includes('\n') ? old.replace(/\s+$/, '') + tw : old;
    }
    const ok = writeText(p, text); writeAux(p, aux);
    return ok;
  }
  /* 模板上次存的几块(texts)里,前 k 块还原样在文字开头;其余文字按句子切成 items,尾巴是 draft。 */
  function tail(texts) {
    const t = page().t, c = consume(t, (texts || []).map(String));
    let q = c.pos; while (q < t.length && WS.test(t[q])) q++;      // 块后面的换行不算进草稿
    const r = split(t.slice(q));
    return { k: c.k, items: r.items, draft: r.draft };
  }
  function getPref(k, d) { return getJ('o:' + tpl + ':' + k, d); }
  function setPref(k, v) { return setJ('o:' + tpl + ':' + k, v, true); }

  /* ---------- 给壳用的:翻页、列表、删除、导出 ---------- */
  const live = id => (cur && cur.id === id && !demo ? { id, c: cur.c, u: cur.u, t: cur.t } : readPage(id));   // 当前页以内存里的为准(存储满时也导得出)
  function list() { page(); return ids().map(live).filter(Boolean).reverse(); }
  /* 翻到另一页:之后这个页面不再写,调用的人要重新载入 */
  function open(id) { if (!ids().includes(id) || !readPage(id)) return false; set('cur', id); cur = null; frozen = true; return true; }
  /* 就地翻新页(当前页是空的就不翻);调用的人负责把自己的画面清空 */
  function newPage() { const p = page(); if (!p.t.trim()) return p; cur = addPage(); dirty = false; return cur; }
  function trash() { const v = getJ('trash', []); return Array.isArray(v) ? v.filter(x => x && typeof x.id === 'string' && typeof x.t === 'string') : []; }
  function remove(id) {
    const p = live(id); if (!p || demo || frozen) return false;
    for (const k of keys('x:' + id + ':')) del(k);                   // 先腾地方
    del('p:' + id);
    if (p.t.trim()) {
      const t = trash().filter(x => x.id !== id); t.unshift({ id: p.id, c: p.c, u: p.u, t: p.t, x: Date.now() });
      if (!setJ('trash', t.slice(0, 30), true) && !setJ('trash', t.slice(0, 1), true)) { writePage(p); return false; }   // 进不了「最近删除」就不删
    }
    setJ('pages', ids().filter(x => x !== id));
    if (get('cur') === id || (cur && cur.id === id)) { del('cur'); cur = null; frozen = true; }   // 删的是当前页:等重新载入
    return true;
  }
  function restore(id) {
    const t = trash(), i = t.findIndex(x => x.id === id); if (i < 0 || demo || frozen) return false;
    const p = t[i], mine = readPage(p.id);
    if (!mine || mine.u < p.u) { if (!writePage(p)) return false; }   // 同一页已经在本子里(从备份并回来过)且更新,就留本子里的
    const l = ids(); if (!l.includes(p.id)) { l.push(p.id); setJ('pages', sortIds(l)); }
    t.splice(i, 1); setJ('trash', t);
    return true;
  }
  /* 清空「最近删除」:里面的字从这个浏览器里去掉,找不回来 */
  function clearTrash() { if (demo || frozen) return false; del('trash'); return get('trash') == null; }
  function markdown() { return list().reverse().filter(p => p.t.trim()).map(p => '## ' + stamp(p.c) + '\n\n' + p.t.trim() + '\n').join('\n'); }
  function dump() {
    const o = { app: 'magic-notebook', v: 1, at: Date.now(), keys: {} };
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(P) === 0) o.keys[k] = localStorage.getItem(k); } } catch (e) {}
    if (cur && !demo && !frozen) o.keys[P + 'p:' + cur.id] = JSON.stringify({ c: cur.c, u: cur.u, t: cur.t });
    return o;
  }
  /* 从备份并入:只加没有的页;同一页两边都有时留修改时间晚的。返回并入了几页。
     并入后当前页可能变了,调用的人要比较 load().text 决定是否重新载入。 */
  function merge(o) {
    if (demo || frozen || !o || o.app !== 'magic-notebook' || !o.keys) return -1;
    let n = 0; const l = ids();
    let order = []; try { order = JSON.parse(o.keys[P + 'pages'] || '[]'); } catch (e) {}
    if (!Array.isArray(order)) order = [];
    for (const id of order) {
      let p = null; try { p = JSON.parse(o.keys[P + 'p:' + id]); } catch (e) {}
      if (!p || typeof p.t !== 'string' || !p.t.trim()) continue;
      const mine = live(id);
      if (mine && mine.u >= (+p.u || 0)) continue;
      if (!setJ('p:' + id, { c: +p.c || Date.now(), u: +p.u || Date.now(), t: p.t })) break;   // 存满了:停在这里,已并入的照常列出
      if (!l.includes(id)) l.push(id);
      for (const k in o.keys) if (k.indexOf(P + 'x:' + id + ':') === 0) set(k.slice(P.length), o.keys[k], true);
      n++;
    }
    setJ('pages', sortIds(l));
    cur = null;
    return n;
  }
  function setTpl(id) { set('tpl', id, true); }
  function lastTpl() { return get('tpl') || ''; }

  window.Book = {
    demo, tpl, errs, load, save, saveList, tail, getPref, setPref, split, join, hash, day, stamp,
    list, open, newPage, remove, restore, trash, clearTrash, markdown, dump, merge, setTpl, lastTpl,
    freeze() { frozen = true; },
    get id() { return page().id; },
    pageKey: () => P + 'p:' + page().id
  };
})();
