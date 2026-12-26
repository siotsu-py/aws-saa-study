'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadChapters, validateChapter, QUOTA, TITLES } = require('../tools/validate.js');

const CONTENT_DIR = path.join(__dirname, '..', 'content');

// ---- 検証ルールごとの確認用: 合格する最小の章 ----

function figure(n) {
  return '<figure class="fig"><svg viewBox="0 0 720 200" role="img" aria-label="図の説明">' +
    '<rect class="b" x="10" y="10" width="200" height="60" rx="6"/>' +
    '<text class="t" x="110" y="45" text-anchor="middle">箱</text>' +
    '<line class="ln" x1="210" y1="40" x2="300" y2="40" marker-end="url(#arr)"/>' +
    '</svg><figcaption>図3-' + n + ' 説明</figcaption></figure>';
}

function sectionHtml(i) {
  const filler = 'これは検証用の本文です。'.repeat(130);
  const terms = Array.from({ length: 10 }, (_, j) => '<span class="k">語句' + i + '-' + j + '</span>').join('と');
  return '<p>' + filler + '</p><p>' + terms + 'を覚える。</p>' + (i < 3 ? figure(i + 1) : '') +
    '<div class="point"><h4>試験のポイント</h4><ul><li>要点</li></ul></div>';
}

function question(n, domain, type) {
  const multi = type === 'multi';
  const names = ['NAT ゲートウェイを使う', 'VPC ピアリングを使う', 'Transit Gateway を使う', 'Direct Connect を使う', 'Site-to-Site VPN を使う'];
  const choices = multi ? names : names.slice(0, 4);
  return {
    id: 'c03-q' + String(n).padStart(2, '0'),
    domain,
    type,
    text: 'ある企業がオンプレミスのアプリケーションを AWS に移行しようとしています。運用負荷を抑えつつ要件を満たす、最も適切な解決策はどれですか。' +
      (multi ? '（2つ選択）' : ''),
    choices,
    answer: multi ? [0, 2] : [1],
    explanation: 'この要件では可用性と運用負荷の両方を満たす必要があるため、この選択肢が最も適切です。',
    choiceNotes: choices.map((c) => c + 'についての理由です。'),
    ref: { title: '公式ドキュメント', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html' }
  };
}

function validChapter() {
  // 第 3 章の分野別問題数: D1 7 / D2 2 / D3 3 / D4 3
  const domains = [1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4];
  return {
    id: 3,
    title: TITLES[3],
    summary: '検証用の章です。',
    tasks: ['1.2', '3.4'],
    sections: [0, 1, 2, 3].map((i) => ({ id: 's' + (i + 1), title: '節' + (i + 1), html: sectionHtml(i) })),
    refs: Array.from({ length: 5 }, (_, i) => ({
      title: '参照' + i,
      url: 'https://docs.aws.amazon.com/vpc/latest/userguide/page' + i + '.html'
    })),
    questions: domains.map((d, i) => question(i + 1, d, i % 5 === 0 ? 'multi' : 'single'))
  };
}

function errorsAfter(mutate) {
  const ch = validChapter();
  mutate(ch);
  return validateChapter(ch).join('\n');
}

test('検証用の最小の章は違反 0 件', () => {
  assert.deepEqual(validateChapter(validChapter()), []);
});

test('分野別の問題数の表は各章 15 問、全体で 52/49/41/38', () => {
  const sum = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (let id = 1; id <= 12; id++) {
    const q = QUOTA[id];
    assert.equal(q[1] + q[2] + q[3] + q[4], 15, '第' + id + '章');
    for (const d of [1, 2, 3, 4]) sum[d] += q[d];
  }
  assert.deepEqual(sum, { 1: 52, 2: 49, 3: 41, 4: 38 });
});

test('問題が 14 問だと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions.pop(); }), /問題数は 15 問/);
});

test('分野別の問題数が表と違うと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[0].domain = 4; }), /分野別の問題数/);
});

test('single で正解が 2 つあると違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].answer = [0, 1]; }), /c03-q02.*正解は 1 つ/);
});

test('single で選択肢が 4 つでないと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].choices.push('PrivateLink を使う'); ch.questions[1].choiceNotes.push('理由です。'); }), /c03-q02.*選択肢は 4 つ/);
});

test('multi で正解が 1 つだと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[0].answer = [0]; }), /c03-q01.*正解は 2〜3/);
});

test('multi の問題文に選択数の表記がないと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[0].text = ch.questions[0].text.replace('（2つ選択）', ''); }), /c03-q01.*（2つ選択）/);
});

test('multi が 3 問未満だと違反', () => {
  assert.match(errorsAfter((ch) => {
    ch.questions.forEach((q, i) => { if (i > 0) Object.assign(q, question(i + 1, q.domain, 'single')); });
  }), /multi は 3 問以上/);
});

test('正解の添字が選択肢の範囲外だと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].answer = [4]; }), /c03-q02.*範囲外/);
});

test('choiceNotes の数が選択肢と違うと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].choiceNotes.pop(); }), /c03-q02.*choiceNotes/);
});

test('選択肢が重複していると違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].choices[3] = ch.questions[1].choices[0]; }), /c03-q02.*重複/);
});

test('問題 ID が重複していると違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[2].id = 'c03-q02'; }), /ID.*重複/);
});

test('問題 ID の形式が章番号と合わないと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[2].id = 'c04-q03'; }), /c04-q03.*ID/);
});

test('問題文に < が含まれると違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].text += '<b>太字</b>'; }), /c03-q02.*プレーンテキスト/);
});

test('問題文が短すぎると違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].text = '短い問題文です。'; }), /c03-q02.*60 字/);
});

test('解説が短すぎると違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].explanation = '正解です。'; }), /c03-q02.*40 字/);
});

test('解説が選択肢を位置で呼ぶと違反', () => {
  assert.match(errorsAfter((ch) => { ch.questions[1].explanation += '選択肢Bが正解です。'; }), /c03-q02.*位置/);
});

test('公式ドメイン外の参照 URL は違反', () => {
  assert.match(errorsAfter((ch) => { ch.refs[0].url = 'https://example.com/aws'; }), /公式ドメイン/);
  assert.match(errorsAfter((ch) => { ch.questions[1].ref.url = 'https://docs.aws.amazon.com.evil.example/x'; }), /c03-q02.*公式ドメイン/);
});

test('参照が 5 件未満だと違反', () => {
  assert.match(errorsAfter((ch) => { ch.refs.pop(); }), /参照は 5 件以上/);
});

test('色を直接指定した図は違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[0].html = ch.sections[0].html.replace('class="b" x="10"', 'class="b" fill="#fff" x="10"'); }), /色を直接/);
  assert.match(errorsAfter((ch) => { ch.sections[0].html = ch.sections[0].html.replace('class="b" x="10"', 'class="b" style="fill:red" x="10"'); }), /style/);
});

test('図クラスのない図形は違反（黒く塗りつぶされるため）', () => {
  assert.match(errorsAfter((ch) => { ch.sections[0].html = ch.sections[0].html.replace('<rect class="b" ', '<rect '); }), /class がありません/);
  assert.match(errorsAfter((ch) => { ch.sections[0].html = ch.sections[0].html.replace('class="t" x="110"', 'class="title" x="110"'); }), /未定義の図クラス/);
});

test('viewBox の幅が 720 でない図は違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[0].html = ch.sections[0].html.replace('viewBox="0 0 720 200"', 'viewBox="0 0 900 200"'); }), /viewBox/);
});

test('figcaption のない図は違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[0].html = ch.sections[0].html.replace(/<figcaption>.*?<\/figcaption>/, ''); }), /figcaption/);
});

test('図が 3 個未満だと違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[2].html = ch.sections[2].html.replace(/<figure.*?<\/figure>/, ''); }), /図は 3 個以上/);
});

test('閉じていないタグは違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[1].html += '<p>閉じていない段落'; }), /閉じていない.*<p>/);
});

test('対応しない閉じタグは違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[1].html += '<p>段落</div>'; }), /対応しない/);
});

test('p の中にブロック要素を入れると違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[1].html += '<p>段落<ul><li>項目</li></ul></p>'; }), /<p> の中/);
});

test('許可されていないタグ・属性は違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[1].html += '<script>alert(1)</script>'; }), /許可されていないタグ.*script/);
  assert.match(errorsAfter((ch) => { ch.sections[1].html += '<img src="x.png">'; }), /許可されていないタグ.*img/);
  assert.match(errorsAfter((ch) => { ch.sections[1].html += '<p onclick="x()">段落</p>'; }), /on\*/);
});

test('エスケープされていない < は違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[1].html += '<p>RPO < 1時間</p>'; }), /エスケープ/);
});

test('赤シート語句が 40 個未満だと違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections[3].html = ch.sections[3].html.replace(/<span class="k">(.*?)<\/span>/g, '$1'); }), /赤シート語句は 40 個以上/);
});

test('本文が 6000 字未満だと違反', () => {
  assert.match(errorsAfter((ch) => { ch.sections.forEach((s) => { s.html = s.html.replace(/(これは検証用の本文です。)+/, '短い本文。'); }); }), /6000 字以上/);
});

test('節が 4 つ未満だと違反', () => {
  assert.match(errorsAfter((ch) => {
    ch.sections[2].html += ch.sections[3].html;
    ch.sections.pop();
  }), /節は 4 つ以上/);
});

test('タイトルが章立て表と違うと違反', () => {
  assert.match(errorsAfter((ch) => { ch.title = '別のタイトル'; }), /タイトル/);
});

// ---- 実データ ----

const chapters = loadChapters(CONTENT_DIR);

for (const ch of chapters) {
  test('第' + ch.id + '章「' + ch.title + '」は違反 0 件', () => {
    assert.deepEqual(validateChapter(ch), []);
  });
}

test('問題 ID は全章を通して一意', () => {
  const ids = chapters.flatMap((ch) => ch.questions.map((q) => q.id));
  assert.equal(new Set(ids).size, ids.length);
});

// ---- 全体（12 章がそろっていること） ----

test('12 章すべてが存在する', () => {
  assert.deepEqual(chapters.map((ch) => ch.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test('分野別の問題在庫は 52 / 49 / 41 / 38（計 180 問）', () => {
  const stock = { 1: 0, 2: 0, 3: 0, 4: 0 };
  chapters.forEach((ch) => ch.questions.forEach((q) => { stock[q.domain]++; }));
  assert.deepEqual(stock, { 1: 52, 2: 49, 3: 41, 4: 38 });
});

test('実データから模擬試験の 65 問を分野別 20/17/15/13 で抽出できる', () => {
  const { pickMock } = require('../js/logic.js');
  const picked = pickMock(chapters);
  assert.equal(picked.length, 65);
  const by = { 1: 0, 2: 0, 3: 0, 4: 0 };
  picked.forEach((q) => { by[q.domain]++; });
  assert.deepEqual(by, { 1: 20, 2: 17, 3: 15, 4: 13 });
});

test('試験ガイドの全タスク（1.1〜4.4）がいずれかの章で扱われている', () => {
  const covered = new Set(chapters.flatMap((ch) => ch.tasks));
  const all = ['1.1', '1.2', '1.3', '2.1', '2.2', '3.1', '3.2', '3.3', '3.4', '3.5', '4.1', '4.2', '4.3', '4.4'];
  assert.deepEqual(all.filter((t) => !covered.has(t)), []);
});
