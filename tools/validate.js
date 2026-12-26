#!/usr/bin/env node
/* 章データ（content/chNN.js）の形式検証。
 *   node tools/validate.js          全章
 *   node tools/validate.js 3 5      第 3 章と第 5 章だけ
 * ルールの説明は docs/authoring-guide.md を参照。 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const TITLES = {
  1: '試験概要とAWSの基礎',
  2: 'IAMとマルチアカウント管理',
  3: 'VPCとネットワーク接続',
  4: 'コンピューティング',
  5: 'ストレージ',
  6: 'データベース',
  7: 'DNSとコンテンツ配信',
  8: '疎結合・サーバーレス・コンテナ',
  9: 'セキュリティとデータ保護',
  10: '高可用性と災害対策',
  11: 'データ分析・移行・転送',
  12: '運用管理とコスト最適化'
};

// 章ごとの分野別問題数（合計 15）。全体で 52/49/41/38。
const QUOTA = {
  1: { 1: 5, 2: 5, 3: 3, 4: 2 },
  2: { 1: 13, 2: 1, 3: 0, 4: 1 },
  3: { 1: 7, 2: 2, 3: 3, 4: 3 },
  4: { 1: 1, 2: 4, 3: 5, 4: 5 },
  5: { 1: 2, 2: 3, 3: 5, 4: 5 },
  6: { 1: 1, 2: 4, 3: 6, 4: 4 },
  7: { 1: 2, 2: 5, 3: 5, 4: 3 },
  8: { 1: 1, 2: 9, 3: 4, 4: 1 },
  9: { 1: 13, 2: 1, 3: 0, 4: 1 },
  10: { 1: 2, 2: 10, 3: 1, 4: 2 },
  11: { 1: 2, 2: 2, 3: 8, 4: 3 },
  12: { 1: 3, 2: 3, 3: 1, 4: 8 }
};

const MIN_SECTIONS = 4;
const MIN_TEXT = 6000;
const MIN_TERMS = 40;
const MIN_FIGURES = 3;
const MIN_REFS = 5;
const QUESTIONS = 15;
const MIN_MULTI = 3;

const HTML_TAGS = new Set([
  'p', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'strong', 'em', 'code', 'span', 'div', 'h3', 'h4', 'figure', 'figcaption', 'br', 'svg'
]);
const SVG_TAGS = new Set(['g', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'path', 'text', 'tspan', 'title']);
const SVG_SHAPES = new Set(['rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'path', 'text']);
const SVG_CLASSES = new Set(['b', 'b-o', 'b-b', 'b-g', 'b-p', 'b-r', 'zone', 'ln', 'ln-d', 't', 't-s', 't-b']);
const VOID_TAGS = new Set(['br']);
const BLOCK_TAGS = new Set(['p', 'ul', 'ol', 'dl', 'table', 'div', 'h3', 'h4', 'figure']);
const DIV_CLASSES = new Set(['point', 'note']);

function isOfficialUrl(url) {
  return typeof url === 'string' &&
    (url.startsWith('https://docs.aws.amazon.com/') || url.startsWith('https://aws.amazon.com/'));
}

function attrsOf(raw) {
  const attrs = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(raw))) attrs[m[1]] = m[2];
  return attrs;
}

/* 節の HTML を走査して、タグの開閉・許可タグ・図の規約を確認する。 */
function checkHtml(html, where) {
  const errors = [];
  const stack = [];
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:\s+[a-zA-Z_:][-a-zA-Z0-9_:.]*(?:\s*=\s*"[^"]*")?)*)\s*(\/?)>/g;
  let last = 0;
  let m;
  const inSvg = () => stack.includes('svg');

  const checkText = (text) => {
    if (text.includes('<')) errors.push(where + ': エスケープされていない < があります（&lt; と書く）: ' + text.slice(Math.max(0, text.indexOf('<') - 10), text.indexOf('<') + 20));
  };

  while ((m = tagRe.exec(html))) {
    checkText(html.slice(last, m.index));
    last = tagRe.lastIndex;
    const closing = m[1] === '/';
    const tag = m[2];
    const rawAttrs = m[3] || '';
    const selfClosed = m[4] === '/';
    // </svg> 自身は svg の外側（HTML）の規則で扱う
    const svgContext = inSvg() && !(closing && tag === 'svg');

    if (!(svgContext ? SVG_TAGS.has(tag) : HTML_TAGS.has(tag))) {
      errors.push(where + ': 許可されていないタグ <' + tag + '>' + (svgContext ? '（svg 内）' : ''));
      continue;
    }

    if (closing) {
      if (stack.length === 0 || stack[stack.length - 1] !== tag) {
        errors.push(where + ': 対応しない閉じタグ </' + tag + '>（開いているのは ' + (stack.length ? '<' + stack[stack.length - 1] + '>' : 'なし') + '）');
        const idx = stack.lastIndexOf(tag);
        if (idx !== -1) stack.length = idx;
      } else {
        stack.pop();
      }
      continue;
    }

    const attrs = attrsOf(rawAttrs);
    if (/\son[a-z]+\s*=/i.test(rawAttrs)) errors.push(where + ': on* 属性は使えません <' + tag + '>');
    if ('style' in attrs) errors.push(where + ': style 属性は使えません <' + tag + '>');

    if (svgContext || tag === 'svg') {
      for (const name of ['fill', 'stroke']) {
        if (name in attrs && attrs[name] !== 'none') errors.push(where + ': 図に色を直接指定しています（' + name + '="' + attrs[name] + '"）。図クラスを使う');
      }
      if ('font-size' in attrs) errors.push(where + ': 図の font-size は指定しない（t / t-s / t-b を使う）');
    }
    if (svgContext && SVG_SHAPES.has(tag)) {
      if (!attrs.class) {
        errors.push(where + ': 図の <' + tag + '> に class がありません（塗りが黒になる）');
      } else {
        attrs.class.split(/\s+/).forEach((c) => {
          if (!SVG_CLASSES.has(c)) errors.push(where + ': 未定義の図クラス "' + c + '"（<' + tag + '>）');
        });
      }
    }
    if (tag === 'svg') {
      if (!/^0 0 720 \d+$/.test(attrs.viewBox || '')) errors.push(where + ': svg の viewBox は "0 0 720 高さ" にする（現在: ' + (attrs.viewBox || 'なし') + '）');
      if (attrs.role !== 'img' || !attrs['aria-label']) errors.push(where + ': svg には role="img" と aria-label を付ける');
      if (stack[stack.length - 1] !== 'figure') errors.push(where + ': svg は <figure class="fig"> の直下に置く');
    }
    if (tag === 'figure' && attrs.class !== 'fig') errors.push(where + ': figure の class は "fig"');
    if (tag === 'span' && attrs.class !== 'k') errors.push(where + ': span は class="k"（赤シート語句）だけ使える');
    if (tag === 'div' && !DIV_CLASSES.has(attrs.class)) errors.push(where + ': div の class は point / note のどちらか');
    if (!svgContext && BLOCK_TAGS.has(tag) && stack.includes('p')) errors.push(where + ': <p> の中に <' + tag + '> は置けません');
    if (tag === 'span' && stack.includes('span')) errors.push(where + ': 赤シート語句を入れ子にしない');

    if (selfClosed) {
      if (!svgContext && !VOID_TAGS.has(tag)) errors.push(where + ': <' + tag + ' /> は自己終了できません');
      continue;
    }
    if (VOID_TAGS.has(tag)) continue;
    stack.push(tag);
  }
  checkText(html.slice(last));
  stack.forEach((tag) => errors.push(where + ': 閉じていないタグ <' + tag + '>'));
  return errors;
}

function visibleText(html) {
  return html
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;|&#\d+;/g, 'x')
    .replace(/\s+/g, '');
}

function validateQuestion(q, chapterId) {
  const errors = [];
  const id = q && typeof q.id === 'string' ? q.id : '(ID なし)';
  const err = (msg) => errors.push(id + ': ' + msg);
  const prefix = 'c' + String(chapterId).padStart(2, '0') + '-q';

  if (!new RegExp('^' + prefix + '\\d{2}$').test(id)) err('ID は ' + prefix + 'NN の形式にする');
  if (![1, 2, 3, 4].includes(q.domain)) err('domain は 1〜4');
  if (q.type !== 'single' && q.type !== 'multi') err('type は single か multi');

  const choices = Array.isArray(q.choices) ? q.choices : [];
  const answer = Array.isArray(q.answer) ? q.answer : [];
  const notes = Array.isArray(q.choiceNotes) ? q.choiceNotes : [];

  if (q.type === 'single') {
    if (choices.length !== 4) err('single の選択肢は 4 つ（現在 ' + choices.length + '）');
    if (answer.length !== 1) err('single の正解は 1 つ（現在 ' + answer.length + '）');
    if (/（\d+\s*つ選択）/.test(q.text || '')) err('single の問題文に（Nつ選択）を書かない');
  } else if (q.type === 'multi') {
    if (choices.length < 5 || choices.length > 6) err('multi の選択肢は 5〜6 つ（現在 ' + choices.length + '）');
    if (answer.length < 2 || answer.length > 3) err('multi の正解は 2〜3 つ（現在 ' + answer.length + '）');
    const expected = '（' + answer.length + 'つ選択）';
    if (!(q.text || '').trim().endsWith(expected)) err('multi の問題文は ' + expected + ' で終える');
  }

  if (new Set(answer).size !== answer.length) err('正解の添字が重複している');
  if (answer.some((i) => !Number.isInteger(i) || i < 0 || i >= choices.length)) err('正解の添字が選択肢の範囲外');
  if (new Set(choices).size !== choices.length) err('選択肢が重複している');
  if (notes.length !== choices.length) err('choiceNotes は選択肢と同じ数にする（選択肢 ' + choices.length + '、choiceNotes ' + notes.length + '）');

  const plain = { text: q.text, explanation: q.explanation };
  choices.forEach((c, i) => { plain['choices[' + i + ']'] = c; });
  notes.forEach((c, i) => { plain['choiceNotes[' + i + ']'] = c; });
  for (const [name, value] of Object.entries(plain)) {
    if (typeof value !== 'string' || !value.trim()) err(name + ' が空');
    else if (value.includes('<')) err(name + ' はプレーンテキストにする（< を含めない）');
  }
  if (typeof q.text === 'string' && q.text.length < 60) err('問題文は 60 字以上のシナリオにする（現在 ' + q.text.length + ' 字）');
  if (typeof q.explanation === 'string' && q.explanation.length < 40) err('explanation は 40 字以上（現在 ' + q.explanation.length + ' 字）');

  // 選択肢は表示時に並べ替えるので、解説で位置を指してはいけない
  const positional = /選択肢\s*[A-FＡ-Ｆa-f1-6１-６①-⑥]|[A-F]\s*[とや、・]\s*[A-F]\s*(は|が)|^[A-F]\s*(は|が)/;
  [['explanation', q.explanation]].concat(notes.map((n, i) => ['choiceNotes[' + i + ']', n])).forEach(([name, value]) => {
    if (typeof value === 'string' && positional.test(value)) err(name + ' が選択肢を位置で呼んでいる（表示順は毎回変わる）');
  });

  if (!q.ref || typeof q.ref.title !== 'string' || !q.ref.title.trim()) err('ref.title が空');
  if (!q.ref || !isOfficialUrl(q.ref.url)) err('ref.url は公式ドメイン（docs.aws.amazon.com / aws.amazon.com）にする');
  return errors;
}

function validateChapter(ch) {
  const errors = [];
  if (!ch || !Number.isInteger(ch.id) || ch.id < 1 || ch.id > 12) return ['id は 1〜12 の整数'];
  if (ch.title !== TITLES[ch.id]) errors.push('タイトルは章立て表どおり「' + TITLES[ch.id] + '」にする（現在: ' + ch.title + '）');
  if (typeof ch.summary !== 'string' || !ch.summary.trim()) errors.push('summary が空');
  if (!Array.isArray(ch.tasks) || ch.tasks.length === 0 || ch.tasks.some((t) => !/^[1-4]\.[1-5]$/.test(t))) errors.push('tasks は試験ガイドのタスク番号（例 "1.2"）の配列');

  const sections = Array.isArray(ch.sections) ? ch.sections : [];
  if (sections.length < MIN_SECTIONS) errors.push('節は ' + MIN_SECTIONS + ' つ以上（現在 ' + sections.length + '）');
  const sectionIds = new Set();
  let text = 0;
  let terms = 0;
  let figures = 0;
  sections.forEach((s, i) => {
    const where = '節 ' + (s.id || i + 1);
    if (typeof s.id !== 'string' || !/^s\d+$/.test(s.id)) errors.push(where + ': id は s1, s2, … の形式');
    if (sectionIds.has(s.id)) errors.push(where + ': 節 ID が重複');
    sectionIds.add(s.id);
    if (typeof s.title !== 'string' || !s.title.trim()) errors.push(where + ': title が空');
    const html = typeof s.html === 'string' ? s.html : '';
    errors.push(...checkHtml(html, where));
    text += visibleText(html).length;
    terms += (html.match(/<span class="k">/g) || []).length;
    const figs = html.match(/<figure[\s\S]*?<\/figure>/g) || [];
    figures += figs.length;
    figs.forEach((f) => {
      if (!/<svg[\s>]/.test(f)) errors.push(where + ': figure に svg がありません');
      if (!/<figcaption>\s*図\d+-\d+\s+\S[\s\S]*<\/figcaption>/.test(f)) errors.push(where + ': figure には <figcaption>図N-M 説明</figcaption> を付ける');
    });
  });
  if (text < MIN_TEXT) errors.push('本文は ' + MIN_TEXT + ' 字以上（現在 ' + text + ' 字）');
  if (terms < MIN_TERMS) errors.push('赤シート語句は ' + MIN_TERMS + ' 個以上（現在 ' + terms + ' 個）');
  if (figures < MIN_FIGURES) errors.push('図は ' + MIN_FIGURES + ' 個以上（現在 ' + figures + ' 個）');

  const refs = Array.isArray(ch.refs) ? ch.refs : [];
  if (refs.length < MIN_REFS) errors.push('参照は ' + MIN_REFS + ' 件以上（現在 ' + refs.length + ' 件）');
  refs.forEach((r, i) => {
    if (!r || typeof r.title !== 'string' || !r.title.trim()) errors.push('refs[' + i + ']: title が空');
    if (!r || !isOfficialUrl(r.url)) errors.push('refs[' + i + ']: 公式ドメイン（docs.aws.amazon.com / aws.amazon.com）の URL にする');
  });

  const questions = Array.isArray(ch.questions) ? ch.questions : [];
  if (questions.length !== QUESTIONS) errors.push('問題数は ' + QUESTIONS + ' 問（現在 ' + questions.length + ' 問）');
  const ids = questions.map((q) => q && q.id);
  if (new Set(ids).size !== ids.length) errors.push('問題 ID が重複している');
  const byDomain = { 1: 0, 2: 0, 3: 0, 4: 0 };
  let multi = 0;
  questions.forEach((q) => {
    if (!q || typeof q !== 'object') { errors.push('問題がオブジェクトではない'); return; }
    errors.push(...validateQuestion(q, ch.id));
    if (byDomain[q.domain] !== undefined) byDomain[q.domain]++;
    if (q.type === 'multi') multi++;
  });
  const quota = QUOTA[ch.id];
  if ([1, 2, 3, 4].some((d) => byDomain[d] !== quota[d])) {
    const fmt = (o) => [1, 2, 3, 4].map((d) => 'D' + d + '=' + o[d]).join(' ');
    errors.push('分野別の問題数が表と違う（必要: ' + fmt(quota) + ' / 現在: ' + fmt(byDomain) + '）');
  }
  if (multi < MIN_MULTI) errors.push('multi は ' + MIN_MULTI + ' 問以上（現在 ' + multi + ' 問）');
  return errors;
}

/* content/ の registry.js と存在する chNN.js を読み、登録された章を返す。 */
function loadChapters(dir, only) {
  const sandbox = { console };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  const run = (file) => vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8'), sandbox, { filename: file });
  run('registry.js');
  for (let id = 1; id <= 12; id++) {
    if (only && only.length && !only.includes(id)) continue;
    const file = 'ch' + String(id).padStart(2, '0') + '.js';
    if (!fs.existsSync(path.join(dir, file))) continue;
    const before = sandbox.SAA.chapters.length;
    run(file);
    const added = sandbox.SAA.chapters.length - before;
    if (added !== 1) throw new Error(file + ' は SAA.register をちょうど 1 回呼ぶ必要があります（' + added + ' 回）');
    if (!sandbox.SAA.chapters.some((c) => c.id === id)) throw new Error(file + ' の id がファイル名と一致しません');
  }
  // vm の別レルムで作られたオブジェクトを、このレルムの素のオブジェクトにする
  return JSON.parse(JSON.stringify(sandbox.SAA.chapters));
}

module.exports = { loadChapters, validateChapter, checkHtml, visibleText, isOfficialUrl, QUOTA, TITLES };

if (require.main === module) {
  const only = process.argv.slice(2).map(Number).filter(Boolean);
  const chapters = loadChapters(path.join(__dirname, '..', 'content'), only);
  if (chapters.length === 0) {
    console.error('対象の章がありません');
    process.exit(1);
  }
  let failed = false;
  for (const ch of chapters) {
    const errors = validateChapter(ch);
    const stats = '本文 ' + ch.sections.reduce((n, s) => n + visibleText(s.html).length, 0) + ' 字 / 問題 ' + ch.questions.length + ' 問';
    if (errors.length === 0) {
      console.log('OK  第' + ch.id + '章 ' + ch.title + '（' + stats + '）');
    } else {
      failed = true;
      console.log('NG  第' + ch.id + '章 ' + ch.title + '（' + stats + '）');
      errors.forEach((e) => console.log('    - ' + e));
    }
  }
  process.exit(failed ? 1 : 0);
}
