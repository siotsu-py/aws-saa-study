'use strict';
/* 画面の通し確認。index.html を file:// で直接開く（＝利用者と同じ開き方）。
 * E2E_FIXTURE=1 を付けると第 2〜12 章をテスト用データに差し替える。 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { fixtureChapterSource } = require('./fixture-chapters.js');

const INDEX = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
const USE_FIXTURE = process.env.E2E_FIXTURE === '1';
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

let browser;
test.before(async () => { browser = await chromium.launch(); });
test.after(async () => { await browser.close(); });

/* テストごとに新しいコンテキスト（＝空の localStorage）を作る。 */
async function session(t, options = {}) {
  const context = await browser.newContext({ viewport: options.viewport || { width: 1100, height: 900 } });
  const errors = [];
  if (options.initScript) await context.addInitScript(options.initScript);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  if (USE_FIXTURE) {
    await page.route('**/content/ch*.js', (route) => {
      const id = Number(route.request().url().match(/ch(\d+)\.js/)[1]);
      if (id === 1) return route.continue();
      return route.fulfill({ contentType: 'application/javascript', body: fixtureChapterSource(id) });
    });
  }
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, [], 'コンソールエラー・ページエラーが出ている');
  });
  const open = async (hash) => {
    await page.goto(INDEX + (hash || '#/'));
    await page.waitForSelector('#app > *');
  };
  return { page, open, context };
}

const tid = (id) => '[data-testid="' + id + '"]';

async function currentQuestion(page) {
  const qid = await page.locator(tid('question')).getAttribute('data-qid');
  const q = await page.evaluate((id) => {
    for (const ch of window.SAA.chapters) for (const x of ch.questions) if (x.id === id) return x;
    return null;
  }, qid);
  assert.ok(q, '表示中の問題 ' + qid + ' が章データにある');
  return q;
}

/* 表示中の問題の選択肢を、正解になる／不正解になるように選ぶ（回答ボタンは押さない）。 */
async function choose(page, q, correct) {
  let picks;
  if (correct) {
    picks = q.answer;
  } else {
    const wrong = q.choices.map((_, i) => i).filter((i) => !q.answer.includes(i));
    picks = q.type === 'single' ? [wrong[0]] : [wrong[0]].concat(q.answer.slice(1));
  }
  for (const i of picks) {
    await page.locator(tid('choice')).filter({ hasText: q.choices[i] }).locator('input').check();
  }
}

async function answerPractice(page, correct) {
  const q = await currentQuestion(page);
  await choose(page, q, correct);
  await page.locator(tid('submit')).click();
  await page.waitForSelector(tid('feedback'));
  return q;
}

test('ホームに 12 章のカードが並ぶ', async (t) => {
  const { page, open } = await session(t);
  await open('#/');
  assert.equal(await page.locator(tid('chapter-card')).count(), 12);
  await assert.doesNotReject(page.locator(tid('chapter-card')).first().getByText('試験概要とAWSの基礎').waitFor());
});

test('赤シートで重要語句が隠れ、タップで 1 つずつ開き、オフで元に戻る', async (t) => {
  const { page, open } = await session(t);
  await open('#/ch/1');
  const first = page.locator('.prose .k').first();
  const second = page.locator('.prose .k').nth(1);
  const color = (loc) => loc.evaluate((el) => getComputedStyle(el).color);

  assert.notEqual(await color(first), TRANSPARENT, '最初は赤字で見えている');
  assert.equal(await page.getByRole('button', { name: 'すべて隠す' }).isVisible(), false, '赤シート OFF のときは「すべて隠す」を出さない');
  await page.locator(tid('sheet-toggle')).click();
  assert.equal(await color(first), TRANSPARENT, '赤シート ON で文字が見えなくなる');
  assert.equal(await color(second), TRANSPARENT);
  assert.equal(await page.locator(tid('sheet-toggle')).getAttribute('aria-pressed'), 'true');

  await first.click();
  assert.notEqual(await color(first), TRANSPARENT, 'タップした語句だけ開く');
  assert.equal(await page.getByRole('button', { name: 'すべて隠す' }).isVisible(), true, '開いた語句があるときは「すべて隠す」が出る');
  assert.equal(await color(second), TRANSPARENT, '他の語句は隠れたまま');
  await first.click();
  assert.equal(await color(first), TRANSPARENT, 'もう一度タップすると隠れる');

  await second.focus();
  await page.keyboard.press('Enter');
  assert.notEqual(await color(second), TRANSPARENT, 'キーボードでも開ける');

  await page.locator(tid('sheet-toggle')).click();
  assert.notEqual(await color(first), TRANSPARENT, '赤シート OFF で全部見える');
  assert.equal(await page.locator('.prose .k.open').count(), 0, '個別の開閉状態は消える');

  await page.locator(tid('sheet-toggle')).click();
  assert.equal(await color(second), TRANSPARENT, '再度 ON にすると、前に開いた語句も隠れている');
});

test('赤シートの状態はテキスト画面を離れると解除される', async (t) => {
  const { page, open } = await session(t);
  await open('#/ch/1');
  await page.locator(tid('sheet-toggle')).click();
  await page.evaluate(() => { location.hash = '#/'; });
  await page.waitForSelector(tid('chapter-card'));
  assert.equal(await page.evaluate(() => document.body.classList.contains('sheet-on')), false);
});

test('練習問題: 複数選択は必要数ちょうどのときだけ回答できる', async (t) => {
  const { page, open } = await session(t);
  await open('#/ch/1/quiz');
  const q = await currentQuestion(page);
  assert.equal(q.type, 'multi', '第 1 章の 1 問目は複数選択');
  const submit = page.locator(tid('submit'));
  const box = (i) => page.locator(tid('choice')).filter({ hasText: q.choices[i] }).locator('input');
  assert.equal(await page.locator(tid('choice')).locator('input[type="checkbox"]').count(), q.choices.length);

  assert.equal(await submit.isDisabled(), true, '未選択では回答できない');
  await box(0).check();
  assert.equal(await submit.isDisabled(), true, '1 つでは足りない');
  await box(1).check();
  assert.equal(await submit.isDisabled(), false, '2 つちょうどで回答できる');
  await box(2).check();
  assert.equal(await submit.isDisabled(), true, '3 つは選びすぎ');
  await box(2).uncheck();
  assert.equal(await submit.isDisabled(), false);
});

test('練習問題: 単一選択は 1 つ選ぶまで回答できず、回答後に選択肢ごとの理由が出る', async (t) => {
  const { page, open } = await session(t);
  await open('#/ch/1/quiz');
  await answerPractice(page, true);
  await page.locator(tid('next')).click();

  const q = await currentQuestion(page);
  assert.equal(q.type, 'single', '第 1 章の 2 問目は単一選択');
  assert.equal(await page.locator(tid('choice')).locator('input[type="radio"]').count(), 4);
  assert.equal(await page.locator(tid('submit')).isDisabled(), true);
  await choose(page, q, false);
  assert.equal(await page.locator(tid('submit')).isDisabled(), false);
  await page.locator(tid('submit')).click();

  const feedback = page.locator(tid('feedback'));
  await feedback.waitFor();
  assert.match(await feedback.innerText(), /不正解/);
  assert.ok((await feedback.innerText()).includes(q.explanation), '解説が表示される');
  assert.equal(await page.locator(tid('choice-note')).count(), 4, '選択肢ごとの理由が 4 つ');
  assert.ok((await page.locator(tid('choice')).filter({ hasText: q.choices[q.answer[0]] }).innerText()).includes(q.choiceNotes[q.answer[0]]));
  assert.equal(await page.locator(tid('feedback')).locator('a[href^="https://"]').getAttribute('href'), q.ref.url);
  assert.equal(await page.locator(tid('choice')).locator('input:not([disabled])').count(), 0, '回答後は選び直せない');
});

test('練習問題: 15 問を終えると結果が出て、ホームの進捗に反映される', async (t) => {
  const { page, open } = await session(t);
  await open('#/ch/1/quiz');
  for (let i = 0; i < 15; i++) {
    await answerPractice(page, i !== 3); // 4 問目だけ間違える
    await page.locator(tid('next')).click();
  }
  const result = page.locator(tid('quiz-result'));
  await result.waitFor();
  assert.match(await result.innerText(), /14\s*\/\s*15/);
  await page.evaluate(() => { location.hash = '#/'; });
  await page.waitForSelector(tid('chapter-card'));
  assert.match(await page.locator(tid('chapter-card')).first().innerText(), /14\s*\/\s*15/);
});

test('復習: 間違えた問題だけが出て、正解すると件数が減る', async (t) => {
  const { page, open } = await session(t);
  await open('#/ch/1/quiz');
  const wrong = await answerPractice(page, false);
  await page.locator(tid('next')).click();
  await answerPractice(page, true);

  await page.evaluate(() => { location.hash = '#/review'; });
  await page.waitForSelector(tid('review-count'));
  assert.equal((await page.locator(tid('review-count')).innerText()).trim(), '1');
  assert.equal(await page.locator(tid('question')).getAttribute('data-qid'), wrong.id);

  await answerPractice(page, true);
  assert.equal((await page.locator(tid('review-count')).innerText()).trim(), '0');
  await page.locator(tid('next')).click();
  await page.getByText('復習する問題はありません').waitFor();
});

test('復習: 記録がなければ「復習する問題はありません」と表示する', async (t) => {
  const { page, open } = await session(t);
  await open('#/review');
  await page.getByText('復習する問題はありません').waitFor();
  assert.equal((await page.locator(tid('review-count')).innerText()).trim(), '0');
});

async function startMock(page, open) {
  await open('#/mock');
  await page.locator(tid('mock-start')).click();
  await page.waitForSelector(tid('mock-timer'));
}

function seconds(text) {
  const [h, m, s] = text.trim().split(':').map(Number);
  return h * 3600 + m * 60 + s;
}

test('模擬試験: 65 問・130 分で始まり、再読み込みしても同じ状態で再開する', async (t) => {
  const { page, open } = await session(t);
  await startMock(page, open);
  const t0 = seconds(await page.locator(tid('mock-timer')).innerText());
  assert.ok(t0 <= 7800 && t0 >= 7790, '残り時間は 130 分から始まる（実際: ' + t0 + ' 秒）');
  assert.equal(await page.locator(tid('mock-nav')).locator('button').count(), 65);
  assert.equal(await page.locator(tid('submit')).count(), 0, '模擬試験では 1 問ごとの採点をしない');

  const q1 = await currentQuestion(page);
  await choose(page, q1, true);
  await page.locator(tid('mock-next')).click();
  const q2 = await currentQuestion(page);
  assert.notEqual(q2.id, q1.id);
  await choose(page, q2, false);
  await page.locator(tid('mock-flag')).click();
  const checkedBefore = await page.locator(tid('choice')).locator('input:checked').count();
  const textsBefore = await page.locator(tid('choice')).allInnerTexts();

  await page.waitForTimeout(1200);
  await page.reload();
  await page.waitForSelector(tid('mock-timer'));

  assert.equal(await page.locator(tid('question')).getAttribute('data-qid'), q2.id, '同じ問題から再開する');
  assert.deepEqual(await page.locator(tid('choice')).allInnerTexts(), textsBefore, '選択肢の並びも同じ');
  assert.equal(await page.locator(tid('choice')).locator('input:checked').count(), checkedBefore, '選択状態が残っている');
  assert.equal(await page.locator(tid('mock-flag')).getAttribute('aria-pressed'), 'true', '見直しフラグが残っている');
  const t1 = seconds(await page.locator(tid('mock-timer')).innerText());
  assert.ok(t1 < t0, 'タイマーは離れている間も進む（' + t0 + ' → ' + t1 + '）');

  const nav = page.locator(tid('mock-nav')).locator('button');
  assert.equal(await nav.nth(0).getAttribute('data-answered'), 'true');
  assert.equal(await nav.nth(1).getAttribute('data-flagged'), 'true');
  assert.equal(await nav.nth(2).getAttribute('data-answered'), 'false');
  await nav.nth(0).click();
  assert.equal(await page.locator(tid('question')).getAttribute('data-qid'), q1.id, '問題番号から移動できる');
});

test('模擬試験: 離れている間に時間切れになっていたら、開いたときに採点される', async (t) => {
  const { page, open } = await session(t);
  await startMock(page, open);
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('saa.v1'));
    state.mock.endsAt = Date.now() - 1000;
    localStorage.setItem('saa.v1', JSON.stringify(state));
  });
  await page.reload();
  const result = page.locator(tid('mock-result'));
  await result.waitFor();
  assert.equal((await page.locator(tid('mock-score')).innerText()).trim(), '100', '全問未回答は 100 点');
  assert.match(await result.innerText(), /不合格/);
  assert.match(await result.innerText(), /目安/, '換算スコアが目安であることを明記する');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('saa.v1')).mock), null, '進行中の試験は片付けられる');

  await page.reload();
  await page.locator(tid('mock-result')).waitFor();
  assert.equal((await page.locator(tid('mock-score')).innerText()).trim(), '100', '結果は再読み込みしても見られる');
});

test('模擬試験: 全問正解して終了すると 1000 点で合格になり、未回答があると確認が出る', async (t) => {
  const { page, open } = await session(t);
  await startMock(page, open);
  for (let i = 0; i < 65; i++) {
    const q = await currentQuestion(page);
    if (i !== 64) {
      await choose(page, q, true);
      await page.locator(tid('mock-next')).click();
    }
  }
  // 最後の 1 問を残して終了しようとすると、未回答数を示して確認する
  await page.locator(tid('mock-finish')).click();
  const confirm = page.locator(tid('mock-finish-confirm'));
  await confirm.waitFor();
  assert.match(await page.locator(tid('mock-finish-dialog')).innerText(), /未回答.*1\s*問/);
  await page.locator(tid('mock-finish-cancel')).click();
  assert.equal(await confirm.count(), 0, '試験に戻れる');

  await choose(page, await currentQuestion(page), true);
  await page.locator(tid('mock-finish')).click();
  await page.locator(tid('mock-finish-confirm')).click();
  const result = page.locator(tid('mock-result'));
  await result.waitFor();
  assert.equal((await page.locator(tid('mock-score')).innerText()).trim(), '1000');
  assert.match(await result.innerText(), /合格/);
  assert.match(await result.innerText(), /65\s*\/\s*65/);
  assert.match(await result.innerText(), /20\s*\/\s*20/, '第 1 分野は 20 問');
  assert.match(await result.innerText(), /13\s*\/\s*13/, '第 4 分野は 13 問');
});

test('模擬試験: 複数選択で選択数が足りない回答は不正解として採点される', async (t) => {
  const { page, open } = await session(t);
  await startMock(page, open);
  // 複数選択の問題が出るまで進み、正解のうち 1 つだけを選ぶ
  let partial = null;
  for (let i = 0; i < 65 && !partial; i++) {
    const q = await currentQuestion(page);
    if (q.type === 'multi') {
      await page.locator(tid('choice')).filter({ hasText: q.choices[q.answer[0]] }).locator('input').check();
      partial = q;
    } else {
      await page.locator(tid('mock-next')).click();
    }
  }
  assert.ok(partial, '模擬試験に複数選択の問題が含まれる');
  await page.locator(tid('mock-finish')).click();
  await page.locator(tid('mock-finish-confirm')).click();
  await page.locator(tid('mock-result')).waitFor();
  assert.equal((await page.locator(tid('mock-score')).innerText()).trim(), '100');
  await page.evaluate(() => { location.hash = '#/review'; });
  await page.waitForSelector(tid('review-count'));
  assert.equal((await page.locator(tid('review-count')).innerText()).trim(), '1', '回答して落とした問題だけが復習に入る（未回答の問題は学習記録に書かない）');
});

test('不明なルートと範囲外の章番号はホームに戻る', async (t) => {
  const { page, open } = await session(t);
  for (const hash of ['#/ch/99', '#/nope', '#/ch/abc/quiz', '#/mock/result/12345']) {
    await open(hash);
    await page.waitForSelector(tid('chapter-card'));
    assert.equal(await page.evaluate(() => location.hash), '#/', hash);
  }
});

test('設定: 記録をリセットすると復習リストが空になる', async (t) => {
  const { page, open } = await session(t);
  await open('#/ch/1/quiz');
  await answerPractice(page, false);
  await page.evaluate(() => { location.hash = '#/settings'; });
  await page.locator(tid('reset')).click();
  await page.locator(tid('reset-confirm')).click();
  await page.evaluate(() => { location.hash = '#/review'; });
  await page.waitForSelector(tid('review-count'));
  assert.equal((await page.locator(tid('review-count')).innerText()).trim(), '0');
});

test('設定: ダークテーマに切り替えると再読み込み後も保たれる', async (t) => {
  const { page, open } = await session(t);
  await open('#/settings');
  await page.locator(tid('theme-dark')).check();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  await page.reload();
  await page.waitForSelector(tid('theme-dark'));
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
  assert.equal(await page.locator(tid('theme-dark')).isChecked(), true);
});

test('localStorage が使えなくても動き、開いている間は記録が効く', async (t) => {
  const { page, open } = await session(t, {
    initScript: () => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('denied'); } });
    }
  });
  await open('#/ch/1/quiz');
  await answerPractice(page, false);
  await page.evaluate(() => { location.hash = '#/review'; });
  await page.waitForSelector(tid('review-count'));
  assert.equal((await page.locator(tid('review-count')).innerText()).trim(), '1');
});

test('記録に残っている、今は存在しない問題 ID を無視する', async (t) => {
  const { page, open } = await session(t);
  await open('#/');
  await page.evaluate(() => {
    localStorage.setItem('saa.v1', JSON.stringify({
      answers: { 'c99-q99': { n: 1, c: 0, last: false, t: 1 } },
      mock: { ids: ['c99-q01', 'c99-q02'], order: {}, answers: {}, flags: [], endsAt: Date.now() + 100000, index: 0 },
      mockResults: [{ t: 5, score: 500, correct: 1, total: 2, ids: ['c99-q01', 'c01-q01'], order: {}, answers: {} }]
    }));
  });
  await page.reload(); // 保存済みの記録を読み直させる
  await page.evaluate(() => { location.hash = '#/review'; });
  await page.waitForSelector(tid('review-count'));
  assert.equal((await page.locator(tid('review-count')).innerText()).trim(), '0');
  await page.evaluate(() => { location.hash = '#/mock/result/5'; });
  const result = page.locator(tid('mock-result'));
  await result.waitFor();
  assert.match(await result.innerText(), /0\s*\/\s*1/, '今も存在する 1 問だけで結果を表示する');
  await page.evaluate(() => { location.hash = '#/mock'; });
  await page.locator(tid('mock-start')).waitFor(); // 続けられない進行中データは捨てて開始画面に戻る
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('saa.v1')).mock), null);
});

test('スマホ幅でも第 1 章のテキストが横にはみ出さない', async (t) => {
  const { page, open } = await session(t, { viewport: { width: 360, height: 740 } });
  await open('#/ch/1');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 0, 'ページが横に ' + overflow + 'px はみ出している');
  const sheet = page.locator(tid('sheet-toggle'));
  assert.equal(await sheet.isVisible(), true);
  const box = await sheet.boundingBox();
  assert.ok(box.y + box.height <= 740 && box.y >= 0, '赤シートのボタンは画面内に固定されている');
});

test('スマホ幅でも模擬試験と結果の画面が横にはみ出さない', async (t) => {
  const { page, open } = await session(t, { viewport: { width: 360, height: 740 } });
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await startMock(page, open);
  assert.ok((await overflow()) <= 0, '試験中の画面が横に ' + (await overflow()) + 'px はみ出している');
  await page.locator(tid('mock-finish')).click();
  await page.locator(tid('mock-finish-confirm')).click();
  await page.locator(tid('mock-result')).waitFor();
  assert.ok((await overflow()) <= 0, '結果の画面が横に ' + (await overflow()) + 'px はみ出している');
  await page.locator('details').first().locator('summary').click();
  await page.locator('details').first().locator(tid('question')).waitFor();
  assert.ok((await overflow()) <= 0, '解説を開いた結果の画面が横に ' + (await overflow()) + 'px はみ出している');
});

test('全 12 章のテキストがスマホ幅で横にはみ出さず、すべての図が描画される', async (t) => {
  const { page, open } = await session(t, { viewport: { width: 360, height: 740 } });
  await open('#/');
  const ids = await page.evaluate(() => window.SAA.chapters.map((c) => c.id));
  assert.equal(ids.length, 12);
  for (const id of ids) {
    await page.evaluate((n) => { location.hash = '#/ch/' + n; }, id);
    await page.waitForFunction((n) => document.title.indexOf('第' + n + '章') === 0, id);
    const report = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      figures: Array.from(document.querySelectorAll('figure.fig svg')).map((svg) => {
        const r = svg.getBoundingClientRect();
        return Math.round(r.width) + 'x' + Math.round(r.height);
      }),
      // クラス指定のない図形は黒く塗りつぶされる。実際の描画結果で確かめる
      black: Array.from(document.querySelectorAll('figure.fig svg rect, figure.fig svg circle, figure.fig svg ellipse, figure.fig svg polygon, figure.fig svg path'))
        .filter((el) => getComputedStyle(el).fill === 'rgb(0, 0, 0)').length
    }));
    assert.ok(report.overflow <= 0, '第' + id + '章が横に ' + report.overflow + 'px はみ出している');
    assert.ok(report.figures.length >= 1, '第' + id + '章に図がある');
    report.figures.forEach((size) => {
      const [w, h] = size.split('x').map(Number);
      assert.ok(w >= 300 && h >= 40, '第' + id + '章の図の大きさが不正: ' + size);
    });
    assert.equal(report.black, 0, '第' + id + '章に黒く塗りつぶされた図形がある');
  }
});

// ---- 最終レビューの指摘 ----

test('解説からテキストへのリンクは別タブで開き、練習問題の進行位置を失わない', async (t) => {
  const { page, open } = await session(t);
  await open('#/ch/1/quiz');
  const q = await currentQuestion(page);
  await choose(page, q, true);
  await page.locator(tid('submit')).click();
  const link = page.locator(tid('feedback')).locator('a[href^="#/ch/"]');
  assert.equal(await link.getAttribute('target'), '_blank');
});

test('進行中の模擬試験の回答データが壊れていても、試験画面を表示する', async (t) => {
  const { page, open } = await session(t);
  await startMock(page, open);
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('saa.v1'));
    state.mock.answers[state.mock.ids[0]] = 5;
    state.mock.flags = 'x';
    localStorage.setItem('saa.v1', JSON.stringify(state));
  });
  await page.reload();
  await page.locator(tid('mock-timer')).waitFor();
  assert.equal(await page.locator(tid('choice')).locator('input:checked').count(), 0);
});

test('スマホ幅のテキスト画面: 節の見出しと末尾の出典が固定表示に隠れず、赤シートのバーは 1 段に収まる', async (t) => {
  const { page, open } = await session(t, { viewport: { width: 360, height: 740 } });
  await open('#/ch/1');
  await page.locator(tid('sheet-toggle')).click();
  const bar = await page.locator('.sheet-bar').boundingBox();
  assert.ok(bar.height <= 64, '赤シートのバーの高さ ' + bar.height + 'px');
  const covered = await page.evaluate(() => {
    const h = document.querySelector('#sec-s3 h2');
    document.getElementById('sec-s3').scrollIntoView({ behavior: 'instant', block: 'start' });
    const r = h.getBoundingClientRect();
    const top = document.elementFromPoint(r.left + 20, r.top + 4);
    return !(top === h || h.contains(top));
  });
  assert.equal(covered, false, '目次から飛んだ先の見出しが隠れている');
  const footerHidden = await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    const last = document.querySelector('.site-footer p:last-child').getBoundingClientRect();
    const barTop = document.querySelector('.sheet-bar').getBoundingClientRect().top;
    return last.bottom > barTop;
  });
  assert.equal(footerHidden, false, 'フッターの出典が赤シートのバーに隠れている');
});

test('スマホ幅の模擬試験: 残り時間のバーがヘッダーと重ならない', async (t) => {
  const { page, open } = await session(t, { viewport: { width: 360, height: 740 } });
  await startMock(page, open);
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
  const overlap = await page.evaluate(() => {
    const header = document.querySelector('.site-header').getBoundingClientRect();
    const bar = document.querySelector('.mock-bar').getBoundingClientRect();
    const headerVisibleBottom = Math.max(0, header.bottom);
    return { gap: bar.top - headerVisibleBottom, barTop: bar.top };
  });
  assert.ok(overlap.gap >= 0 && overlap.barTop <= 4, 'バーの位置が不正: ' + JSON.stringify(overlap));
});
