// Scene planner: turns a studio clip (timed captions) into a motion scene plan.
// Usage: node planner.mjs clip.json > plan.json
import fs from 'node:fs';

const clip = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const caps = clip.captions.map((c) => ({ s: c.s, e: c.e, t: (c.t || c.text || '').trim() }));
const dur = clip.durationSec;

// group captions into scenes: break on long gap or >13s
const groups = [];
let cur = [];
let start = 0;
for (const c of caps) {
  if (cur.length === 0) { start = c.s; cur = [c]; continue; }
  const prev = cur[cur.length - 1];
  if (c.s - prev.e > 1.4 || c.e - start > 13) { groups.push(cur); cur = [c]; start = c.s; }
  else cur.push(c);
}
if (cur.length) groups.push(cur);

const KIND_RULES = [
  [/قرآن|آية|سورة|مصحف|يختم|ختمة/, 'mushaf'],
  [/سنة|سنوات|أيام|يوم|شهر|أربعين|عشرين/, 'calendar'],
  [/صحابة|سلف|عظماء|أئمة|الناس/, 'silhouettes'],
  [/اللهم|دعاء|ادع|يدعو|دعو/, 'panel'],
  [/صلاة|قيام|ركعة|ركعات|سجود|ركوع|ليل/, 'figure'],
];
const FALLBACK = ['figure', 'panel', 'mushaf', 'silhouettes'];

function kindOf(text, i) {
  for (const [re, k] of KIND_RULES) if (re.test(text)) return k;
  return FALLBACK[i % FALLBACK.length];
}
function trim(t, n) {
  t = t.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  // قص على حد كلمة كاملة — ممنوع قص كلمة من نصها
  const cut = t.slice(0, n + 1);
  const at = cut.lastIndexOf(' ');
  return (at > 8 ? cut.slice(0, at) : cut.slice(0, n)).trim() + '…';
}

const scenes = [];
// intro scene: 0 -> end of first group (min 6s)
const introEnd = Math.max(6, groups[0][groups[0].length - 1].e);
scenes.push({ start: 0, end: introEnd, kind: 'intro', headline: clip.title, sub: '' });
let cursor = introEnd;
groups.forEach((g, i) => {
  const s = Math.max(cursor, g[0].s);
  const e = g[g.length - 1].e;
  if (e - s < 2.5) return;
  const text = g.map((c) => c.t).join(' ');
  const kw = g.find((c) => KIND_RULES.some(([re]) => re.test(c.t))) || g[0];
  const kwIdx = g.indexOf(kw);
  // العنوان جملة كاملة من نص المشهد بدءًا من كلمة المفتاح، لا قصاصة
  const fromKw = g.slice(kwIdx).map((c) => c.t).join(' ');
  const headline = trim(fromKw, 46);
  const rest = fromKw.slice(headline.replace(/…$/, '').length).trim();
  scenes.push({
    start: s, end: e, kind: kindOf(text, i),
    headline,
    sub: trim(rest, 60),
  });
  cursor = e;
});
// close gaps: each scene starts where the previous ended
for (let i = 1; i < scenes.length; i++) scenes[i].start = scenes[i - 1].end;
if (scenes.length) scenes[scenes.length - 1].end = dur;
const endDur = 5;
const plan = {
  title: clip.title,
  sheikh: clip.sheikh,
  audioUrl: clip.url,
  durationSec: dur,
  totalSec: dur + endDur,
  captions: caps,
  scenes,
};
console.log(JSON.stringify(plan, null, 1));
