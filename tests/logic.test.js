'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../js/logic.js');

// 決定的な乱数（テスト用）
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function pool(counts) {
  // counts: {1: n, 2: n, 3: n, 4: n} → 1 章にまとめた問題在庫
  const questions = [];
  for (const d of [1, 2, 3, 4]) {
    for (let i = 0; i < counts[d]; i++) {
      questions.push({ id: `d${d}-${i}`, domain: d, type: 'single', answer: [0] });
    }
  }
  return [{ id: 1, questions }];
}

test('試験の固定値が公式の値と一致する', () => {
  assert.deepEqual(L.MOCK_QUOTA, { 1: 20, 2: 17, 3: 15, 4: 13 });
  assert.equal(L.MOCK_SECONDS, 7800);
  assert.equal(L.PASS_SCORE, 720);
});

test('isCorrect は選択の順序に関係なく集合として判定する', () => {
  assert.equal(L.isCorrect({ answer: [1, 3] }, [3, 1]), true);
});

test('isCorrect は選択が足りないと不正解にする', () => {
  assert.equal(L.isCorrect({ answer: [1, 3] }, [1]), false);
});

test('isCorrect は選択が多いと不正解にする', () => {
  assert.equal(L.isCorrect({ answer: [1, 3] }, [1, 3, 4]), false);
});

test('isCorrect は未回答を不正解にする', () => {
  assert.equal(L.isCorrect({ answer: [1, 3] }, []), false);
  assert.equal(L.isCorrect({ answer: [2] }, undefined), false);
});

test('isCorrect は同じ選択肢の重複で正解にならない', () => {
  assert.equal(L.isCorrect({ answer: [1, 3] }, [1, 1]), false);
});

test('scaledScore は全問正解で 1000、全問不正解で 100', () => {
  assert.equal(L.scaledScore(65, 65), 1000);
  assert.equal(L.scaledScore(0, 65), 100);
});

test('scaledScore は 65 問中 45 問で 723、44 問で 709', () => {
  assert.equal(L.scaledScore(45, 65), 723);
  assert.equal(L.scaledScore(44, 65), 709);
});

test('shuffle は元の配列を変えず、同じ要素を返す', () => {
  const src = [1, 2, 3, 4, 5, 6];
  const out = L.shuffle(src, seeded(7));
  assert.deepEqual(src, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([...out].sort(), src);
  assert.notEqual(out, src);
});

test('pickMock は分野別 20/17/15/13 の 65 問を重複なく返す', () => {
  const picked = L.pickMock(pool({ 1: 52, 2: 49, 3: 41, 4: 38 }), seeded(1));
  assert.equal(picked.length, 65);
  assert.equal(new Set(picked.map((q) => q.id)).size, 65);
  const by = { 1: 0, 2: 0, 3: 0, 4: 0 };
  picked.forEach((q) => { by[q.domain]++; });
  assert.deepEqual(by, { 1: 20, 2: 17, 3: 15, 4: 13 });
});

test('pickMock は分野をまたいで並べ替える', () => {
  const picked = L.pickMock(pool({ 1: 52, 2: 49, 3: 41, 4: 38 }), seeded(1));
  const first20 = picked.slice(0, 20).map((q) => q.domain);
  assert.ok(new Set(first20).size > 1, '先頭 20 問が 1 分野に固まっている');
});

test('pickMock は在庫が足りない分野があると例外を投げる', () => {
  assert.throws(() => L.pickMock(pool({ 1: 52, 2: 49, 3: 41, 4: 12 }), seeded(1)), /第4分野/);
});

test('summarize は未回答を不正解として数え、分野別に集計する', () => {
  const qs = [
    { id: 'a', domain: 1, answer: [0] },
    { id: 'b', domain: 1, answer: [1] },
    { id: 'c', domain: 2, answer: [0, 2] },
    { id: 'd', domain: 4, answer: [3] }
  ];
  const r = L.summarize(qs, { a: [0], c: [2, 0], d: [1] });
  assert.equal(r.correct, 2);
  assert.equal(r.total, 4);
  assert.equal(r.score, 550);
  assert.equal(r.passed, false);
  assert.deepEqual(r.byDomain, {
    1: { correct: 1, total: 2 },
    2: { correct: 1, total: 1 },
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 1 }
  });
});

test('summarize の合否は 720 点が境目', () => {
  const qs = Array.from({ length: 65 }, (_, i) => ({ id: `q${i}`, domain: 1, answer: [0] }));
  const answers = (n) => Object.fromEntries(qs.slice(0, n).map((q) => [q.id, [0]]));
  assert.equal(L.summarize(qs, answers(45)).passed, true);
  assert.equal(L.summarize(qs, answers(44)).passed, false);
});

test('formatTime は H:MM:SS で表示する', () => {
  assert.equal(L.formatTime(7800), '2:10:00');
  assert.equal(L.formatTime(59), '0:00:59');
  assert.equal(L.formatTime(3661), '1:01:01');
});

test('formatTime は負数を 0:00:00 にする', () => {
  assert.equal(L.formatTime(-5), '0:00:00');
});

test('mockRemaining はミリ秒を秒に切り捨てる', () => {
  const now = 1_000_000;
  assert.equal(L.mockRemaining(now + 1500, now), 1);
  assert.equal(L.mockRemaining(now + 7800 * 1000, now), 7800);
});

test('mockRemaining は期限を過ぎたら 0', () => {
  assert.equal(L.mockRemaining(1000, 5000), 0);
});
