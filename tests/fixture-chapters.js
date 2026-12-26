'use strict';
/* e2e テスト用の代替章データ。E2E_FIXTURE=1 のとき、第 2〜12 章の代わりに読み込ませる
 * （章の執筆が終わる前でも画面の動作を検証できるようにするため）。 */
const { QUOTA, TITLES } = require('../tools/validate.js');

function fixtureChapterSource(id) {
  const nn = String(id).padStart(2, '0');
  const domains = [];
  for (const d of [1, 2, 3, 4]) for (let i = 0; i < QUOTA[id][d]; i++) domains.push(d);
  const questions = domains.map((domain, i) => {
    const multi = i % 5 === 0;
    const choices = (multi ? ['い', 'ろ', 'は', 'に', 'ほ'] : ['い', 'ろ', 'は', 'に']).map((c) => '第' + id + '章 問' + (i + 1) + ' の案「' + c + '」');
    return {
      id: 'c' + nn + '-q' + String(i + 1).padStart(2, '0'),
      domain,
      type: multi ? 'multi' : 'single',
      text: '（テスト用）第' + id + '章の問題 ' + (i + 1) + ' です。要件を満たす解決策はどれですか。' + (multi ? '（2つ選択）' : ''),
      choices,
      answer: multi ? [1, 3] : [2],
      explanation: 'テスト用の解説です。',
      choiceNotes: choices.map((c) => c + ' の理由。'),
      ref: { title: '参照', url: 'https://docs.aws.amazon.com/' }
    };
  });
  const chapter = {
    id,
    title: TITLES[id],
    summary: 'テスト用の章です。',
    tasks: ['1.1'],
    sections: [1, 2].map((n) => ({
      id: 's' + n,
      title: '節 ' + n,
      html: '<p>本文と<span class="k">重要語句' + n + '</span>です。</p><table><thead><tr><th>列</th></tr></thead><tbody><tr><td>値</td></tr></tbody></table>' +
        '<figure class="fig"><svg viewBox="0 0 720 100" role="img" aria-label="図"><rect class="b" x="10" y="10" width="700" height="80"/></svg><figcaption>図' + id + '-' + n + ' テスト</figcaption></figure>'
    })),
    refs: [{ title: '参照', url: 'https://docs.aws.amazon.com/' }],
    questions
  };
  return 'SAA.register(' + JSON.stringify(chapter) + ');';
}

module.exports = { fixtureChapterSource };
