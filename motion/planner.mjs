// Scene planner: turns a studio clip (timed captions) into a motion scene plan.
// Usage: node planner.mjs clip.json > plan.json
// Mirrors motionPlan in publish_worker/worker.js — keep the two in sync.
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

// أشكال المشاهد على حسب سياق الكلام (أمر حسام ١٦ ديسمبر ٢٠٢٦)
const KIND_RULES = [
  [/ذكر|تسبيح|سبحان|استغفر|استغفار|الحمد لله|لا إله إلا الله|أذكار|الحمد/, 'beads'],
  [/اللهم|دعاء|ادع|يدعو|اغفر|ارحم|ارزقنا|اهدنا|شيطان|أعوذ|ربنا|يا رب|توبة|ذنب|ذنوب|معصية|مغفرة|يغفر|بسم الله/, 'dua'],
  [/قرآن|آية|آيات|سورة|مصحف|تلاوة|يتلو|ختمة|حفظ|تحفظ|احفظ|تدبر|يتدبر|تفسير|كلام الله/, 'mushaf'],
  [/صلاة|يصلي|ركعة|ركعات|سجود|يسجد|قيام|وضوء|أذان|مسجد|جماعة|عبادة|يعبد|طاعة|يطيع/, 'figure'],
  [/قال|يقول|حديث|روى|رسول الله|النبي|ﷺ/, 'quote'],
  [/دنيا|آخرة|ميزان|حسنات|سيئات|جزاء|حساب|جنة|نار|عذاب|ثواب|موت|قبر|قبور|صدقة|صدقات|زكاة|إنفاق|ينفق|يتيم|مسكين|فقير|مال|أموال|رزق/, 'balance'],
  [/قلب|خشوع|طمأنينة|سكينة|حب الله|محبة|راحة|سعادة|فرح|صبر|يصبر|خوف|يخاف|رجاء|حزن|بكاء|يبكي|دموع|ابتلاء|بلاء|مصيبة|هموم|ضيق|إنسان|النفس|نفسك|نفسه|ثبات|همة|عزيمة/, 'heart'],
  [/نور|هدى|هداية|ظلمة|ضياء|إيمان|يقين|بصيرة|تقوى|يتقي|إخلاص|مخلص|صدق|أمانة|خلق|السماء|الأرض|شمس|قمر/, 'light'],
  [/طريق|سبيل|صراط|رحلة|سفر|يمشي|يسير|حياة/, 'path'],
  [/لماذا|كيف|هل |سؤال|تسأل|؟/, 'question'],
  [/ساعة|وقت|فجر|ليل|نهار|صبح|مساء|عشاء|ظهر|عصر|مغرب|منتصف/, 'clock'],
  [/يوم|أيام|شهر|سنة|سنوات|أسبوع|رمضان|جمعة|عيد|أربعين|عاشوراء|ليلة القدر/, 'calendar'],
  [/[0-9٠-٩]|مرة|مرات|ألف|مئة|مائة|سبعين|سبعون|ثلاث|ثلاثة|خمس|عشر/, 'number'],
  [/صحابة|سلف|أئمة|ناس|قوم|أمة|عظماء|رجال|والدين|والد|أمي|أبي|أمك|أبوك|زوجة|زوج|أولاد|أسرة|أخي|أختي|صديق|جيران|جارك|جاره|أهل/, 'silhouettes'],
  [/علم|يتعلم|تعلم|درس|كتاب|نصيحة|وصية|قصة|حكاية|حكمة|مثال|عقل/, 'panel'],
];
const FALLBACK = ['figure', 'panel', 'mushaf', 'heart', 'path', 'silhouettes'];
const THEMES = ['navy', 'emerald', 'violet', 'sand'];
const ANIMS = ['rise', 'words', 'slide', 'zoom'];

function themeFor(clipId) {
  let h = 0; const s = String(clipId || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return THEMES[h % THEMES.length];
}
function kindOf(group, i) {
  // الشكل لأكتر معنى متكرر في كلام المشهد، والتعادل للأخص في ترتيب القواعد
  let best = null, bestN = 0;
  for (const [re, k] of KIND_RULES) {
    const n = group.reduce((acc, c) => acc + (re.test(c.t) ? 1 : 0), 0);
    if (n > bestN) { bestN = n; best = k; }
  }
  return best || FALLBACK[i % FALLBACK.length];
}
function ruleOf(kind) {
  const hit = KIND_RULES.find(([, k]) => k === kind);
  return hit ? hit[0] : null;
}
function wordCut(t, n) {
  t = t.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n + 1);
  const at = cut.lastIndexOf(' ');
  return (at > 8 ? cut.slice(0, at) : cut.slice(0, n)).trim();
}
function trim(t, n) {
  t = t.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n + 1);
  const at = cut.lastIndexOf(' ');
  return (at > 8 ? cut.slice(0, at) : cut.slice(0, n)).trim() + '…';
}

const scenes = [];
const introEnd = Math.max(6, groups[0][groups[0].length - 1].e);
scenes.push({ start: 0, end: introEnd, kind: 'intro', headline: clip.title, sub: '', anim: 'zoom' });
let cursor = introEnd;
groups.forEach((g, i) => {
  const s = Math.max(cursor, g[0].s);
  const e = g[g.length - 1].e;
  if (e - s < 2.5) return;
  const text = g.map((c) => c.t).join(' ');
  const kind = kindOf(g, i);
  // العنوان يبدأ من أول ترجمة تحمل معنى شكل المشهد نفسه، لا أي كلمة مفتاحية
  const rule = ruleOf(kind);
  const kw = (rule ? g.find((c) => rule.test(c.t)) : null) || g[0];
  const kwIdx = g.indexOf(kw);
  const fromKw = g.slice(kwIdx).map((c) => c.t).join(' ');
  let headline = trim(fromKw, 46);
  let rest = fromKw.slice(headline.replace(/…$/, '').length).trim();
  let sub = trim(rest, 60);
  // مشاهد اللوحة: اللوحة تكمل العنوان ولا تكرره؛ إن لم توجد تكملة
  // قسّم الجملة بين العنوان واللوحة، وإن قصُرت فلا لوحة أصلًا
  if ((kind === 'quote' || kind === 'dua' || kind === 'panel') && sub.length > 0 && sub.length < 15) {
    headline = trim(fromKw, 60);
    sub = '';
  }
  if ((kind === 'quote' || kind === 'dua' || kind === 'panel') && !rest) {
    if (fromKw.length > 30) {
      headline = wordCut(fromKw, 30);
      sub = trim(fromKw.slice(headline.length).trim(), 60);
      if (sub.length < 15) { headline = fromKw; sub = ''; }
    } else {
      headline = fromKw;
      sub = '';
    }
  }
  scenes.push({
    start: s, end: e, kind,
    headline,
    sub,
    anim: ANIMS[scenes.length % ANIMS.length],
  });
  cursor = e;
});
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
  theme: themeFor(clip.id),
};
console.log(JSON.stringify(plan, null, 1));
