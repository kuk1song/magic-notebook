/* sense.js: 共用的「读文字」规则（本地，不联网，不是 AI）。
   Sense.read(text) -> { motifs, primary, mood, energy, seed, rand, abstract }
   之后要换成模型，只换这个文件，三个原型不用改。 */
(function () {
  // w: 词 => 权重。多字词权重大，单字容易误中所以权重小。
  const M = {
    rain:  { name: '雨', ink: ['#3b5b7a', '#6f93b3', '#a9c3d6'], glow: ['#7fb4ff', '#a6d0ff', '#dcecff'],
             w: { 下雨: 3, 雨: 2, 眼泪: 3, 哭: 2, 泪: 2, 潮湿: 2, 湿: 1, 河: 1, 溪: 2, 水: 1, rain: 3, tears: 3, cry: 2 } },
    sea:   { name: '海', ink: ['#1f4e5f', '#3f8a94', '#9fd0cf'], glow: ['#3ad6d0', '#7af0e4', '#c9fff6'],
             w: { 大海: 3, 海: 2, 浪: 2, 潮: 1, 岸: 1, 船: 1, 游泳: 2, 沙滩: 2, ocean: 3, sea: 3, wave: 2 } },
    fire:  { name: '火', ink: ['#9c2f1b', '#d9622b', '#f0a54a'], glow: ['#ff6a3d', '#ffa64d', '#ffe08a'],
             w: { 生气: 3, 愤怒: 3, 火: 2, 烧: 2, 燃: 2, 热: 1, 烫: 1, 怒: 2, 吵: 1, 炸: 1, fire: 3, angry: 3, burn: 2 } },
    star:  { name: '夜', ink: ['#2a2f5c', '#5a5fa0', '#b7b3d9'], glow: ['#9aa4ff', '#d2c8ff', '#ffffff'],
             w: { 星星: 3, 银河: 3, 宇宙: 3, 深夜: 3, 做梦: 3, 星: 2, 夜: 2, 月: 2, 梦: 2, 晚上: 2, 睡: 1, night: 3, star: 3, moon: 3, dream: 3 } },
    wind:  { name: '风', ink: ['#6d7f73', '#a3b5a6', '#d6dfd4'], glow: ['#b8f0d8', '#dffbef', '#ffffff'],
             w: { 自由: 3, 风: 2, 吹: 1, 飘: 2, 飞: 2, 云: 2, 轻: 1, 散步: 2, 旅行: 2, 远: 1, wind: 3, free: 2, fly: 2, cloud: 2 } },
    grow:  { name: '生长', ink: ['#3f6b3a', '#7fa65a', '#c9d98a'], glow: ['#7dff9a', '#c8ff8a', '#f4ffcf'],
             w: { 生长: 3, 开始: 2, 春天: 3, 森林: 3, 花: 2, 树: 2, 草: 1, 芽: 2, 叶: 1, 种: 1, 新: 1, 学: 1, 练: 1, grow: 3, flower: 3, tree: 3, spring: 2 } },
    snow:  { name: '雪', ink: ['#7d8a96', '#b9c4cc', '#e6ecef'], glow: ['#cfe6ff', '#eef6ff', '#ffffff'],
             w: { 下雪: 3, 安静: 3, 雪: 2, 冷: 2, 冰: 2, 冬: 2, 静: 1, 白: 1, 空: 1, snow: 3, cold: 2, quiet: 3, silent: 3 } },
    light: { name: '光', ink: ['#c98a1a', '#e9b949', '#f6dd9a'], glow: ['#ffd84d', '#fff0a6', '#ffffff'],
             w: { 开心: 3, 快乐: 3, 阳光: 3, 希望: 3, 喜欢: 2, 太阳: 3, 光: 2, 亮: 1, 笑: 2, 爱: 2, 暖: 2, 甜: 1, 终于: 1, happy: 3, love: 3, sun: 3, light: 2, hope: 3 } },
    heavy: { name: '沉', ink: ['#2b2b2e', '#56555a', '#8b8990'], glow: ['#8a7fa8', '#5d5770', '#c9c2dd'],
             w: { 焦虑: 3, 压力: 3, 孤独: 3, 难过: 3, 累: 2, 困: 1, 烦: 2, 难: 1, 怕: 2, 黑: 1, 重: 1, 丧: 2, 失眠: 3, tired: 3, sad: 3, anxious: 3, alone: 3 } },
    city:  { name: '城市', ink: ['#4a4f57', '#8a6f52', '#d9b383'], glow: ['#ffb35c', '#ff7ab8', '#7ad7ff'],
             w: { 城市: 3, 地铁: 3, 北京: 3, 人群: 3, 楼: 1, 街: 2, 路: 1, 车: 1, 灯: 2, 加班: 2, 公司: 2, city: 3, street: 2, subway: 3 } },
    time:  { name: '时间', ink: ['#6b5a45', '#a48d6c', '#d8c7a8'], glow: ['#e8c890', '#f5e3c0', '#ffffff'],
             w: { 小时候: 3, 回忆: 3, 记得: 3, 时间: 3, 昨天: 2, 明天: 2, 以前: 2, 很久: 2, 好久: 2, 老: 1, 年: 1, 想家: 3, 妈妈: 2, time: 3, remember: 3, yesterday: 2 } },
    mind:  { name: '念头', ink: ['#4b3f72', '#8a78c2', '#cfc5ee'], glow: ['#c59bff', '#8ad4ff', '#ffffff'],
             w: { 为什么: 3, 想法: 3, 思考: 3, 灵感: 3, 问题: 2, 代码: 2, 写东西: 3, 写: 1, 想到: 2, 也许: 2, 如果: 2, idea: 3, why: 3, think: 2, write: 2 } },
  };
  const POS = ['开心', '快乐', '喜欢', '爱', '笑', '希望', '终于', '暖', '甜', '棒', '舒服', '自由', '安静'];
  const NEG = ['累', '烦', '难过', '焦虑', '怕', '哭', '孤独', '压力', '生气', '失眠', '丧', '痛', '糟', '不想'];

  function hash(str) { // FNV-1a, 同一句话永远得到同一个种子
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function count(text, list) { let n = 0; for (const k of list) { let i = -1; while ((i = text.indexOf(k, i + 1)) !== -1) n++; } return n; }

  function read(raw) {
    const text = String(raw || '').trim();
    const low = text.toLowerCase();
    const motifs = [];
    for (const id in M) {
      let weight = 0, word = '', index = -1, best = 0;
      for (const k in M[id].w) {
        const i = low.indexOf(k);
        if (i === -1) continue;
        weight += M[id].w[k];
        if (M[id].w[k] > best) { best = M[id].w[k]; word = k; index = i; }
      }
      if (weight > 0) motifs.push({ id, name: M[id].name, weight, word, index, ink: M[id].ink, glow: M[id].glow });
    }
    motifs.sort((a, b) => b.weight - a.weight);
    const seed = hash(text);
    const r = rng(seed);
    const pos = count(text, POS), neg = count(text, NEG);
    const mood = Math.max(-1, Math.min(1, (pos - neg) / 2));
    const bang = (text.match(/[!！?？]/g) || []).length;
    const energy = Math.max(0.1, Math.min(1, 0.25 + bang * 0.25 + Math.min(text.length, 60) / 150));
    // 没有命中任何词时用的抽象参数：由句子本身决定，所以每句都不一样
    const abstract = { hue: Math.floor(r() * 360), symmetry: 2 + Math.floor(r() * 7), curl: 0.3 + r() * 1.7, density: 0.3 + r() * 0.7, tilt: r() * Math.PI * 2 };
    return { text, motifs, primary: motifs[0] || null, mood, energy, seed, rand: rng(seed ^ 0x9e3779b9), abstract };
  }
  // 按句读拆句；返回已经写完的句子（末尾没有句读的半句不算）
  function sentences(text) { return (String(text || '').match(/[^。！？!?\n…]+[。！？!?\n…]+/g) || []).map(s => s.trim()).filter(Boolean); }

  // 演示用的例句（示例，不是你的真实记录；你自己打的字才是真数据）
  const samples = [
    '好久没写东西了，今天想到什么就写什么。',
    '北京下雪了，窗外很安静。',
    '桌上那杯咖啡放凉了，我还一口没喝。',
    '昨天调了一晚上渲染，键帽终于有了光泽，开心！',
    '有点累，也有点焦虑，不知道在急什么。',
    '想家，想吃妈妈做的面。',
    '深夜做了一个梦，梦里有海，浪一层一层推过来。',
    '如果每天写一点，一年以后会长出什么？',
    '风很大，云走得很快，我想去更远的地方。',
  ];
  window.Sense = { read, sentences, samples, motifs: M, hash, rng };
})();
