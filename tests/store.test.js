'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createStore } = require('../js/store.js');

function memoryStorage(initial) {
  const data = Object.assign({}, initial);
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; }
  };
}

test('不正解は復習リストに入り、同じ問題に正解すると外れる', () => {
  const s = createStore(memoryStorage());
  s.recordAnswer('c01-q01', false);
  assert.deepEqual(s.wrongIds(['c01-q01', 'c01-q02']), ['c01-q01']);
  s.recordAnswer('c01-q01', true);
  assert.deepEqual(s.wrongIds(['c01-q01', 'c01-q02']), []);
});

test('wrongIds は現在の問題一覧にない ID を返さない', () => {
  const s = createStore(memoryStorage());
  s.recordAnswer('c99-q99', false);
  s.recordAnswer('c01-q01', false);
  assert.deepEqual(s.wrongIds(['c01-q01']), ['c01-q01']);
});

test('記録は同じ storage から作り直したストアでも読める', () => {
  const storage = memoryStorage();
  createStore(storage).recordAnswer('c01-q01', false);
  assert.deepEqual(createStore(storage).wrongIds(['c01-q01']), ['c01-q01']);
  assert.ok('saa.v1' in storage.data, '保存キーは saa.v1');
});

test('chapterStats は直近が正解の問題数と回答済みの問題数を返す', () => {
  const s = createStore(memoryStorage());
  const chapter = { id: 1, questions: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] };
  s.recordAnswer('a', true);
  s.recordAnswer('b', true);
  s.recordAnswer('b', false);
  assert.deepEqual(s.chapterStats(chapter), { correct: 1, answered: 2, total: 3 });
});

test('読了の印を付け外しできる', () => {
  const s = createStore(memoryStorage());
  assert.equal(s.isRead(3), false);
  s.markRead(3, true);
  assert.equal(s.isRead(3), true);
  s.markRead(3, false);
  assert.equal(s.isRead(3), false);
});

test('getItem が例外を投げる storage でもメモリ上で動く', () => {
  const s = createStore({
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('denied'); },
    removeItem() { throw new Error('denied'); }
  });
  s.recordAnswer('a', false);
  assert.deepEqual(s.wrongIds(['a']), ['a']);
});

test('壊れた JSON が入っていても空の記録から始まる', () => {
  const s = createStore(memoryStorage({ 'saa.v1': '{broken' }));
  assert.deepEqual(s.wrongIds(['a']), []);
  s.recordAnswer('a', false);
  assert.deepEqual(s.wrongIds(['a']), ['a']);
});

test('JSON だが形が違う値が入っていても空の記録から始まる', () => {
  for (const raw of ['null', '[]', '"x"', '{"answers":5,"mockResults":"x","read":null}']) {
    const s = createStore(memoryStorage({ 'saa.v1': raw }));
    assert.deepEqual(s.wrongIds(['a']), [], raw);
    assert.deepEqual(s.mockResults(), [], raw);
    assert.equal(s.isRead(1), false, raw);
    s.recordAnswer('a', false);
    assert.deepEqual(s.wrongIds(['a']), ['a'], raw);
  }
});

test('setItem が例外を投げても同じインスタンス内では値が読める', () => {
  const storage = memoryStorage();
  storage.setItem = () => { throw new Error('quota'); };
  const s = createStore(storage);
  s.recordAnswer('a', false);
  s.setTheme('dark');
  assert.deepEqual(s.wrongIds(['a']), ['a']);
  assert.equal(s.getTheme(), 'dark');
});

test('storage が無い（undefined）場合もメモリ上で動く', () => {
  const s = createStore(undefined);
  s.recordAnswer('a', false);
  assert.deepEqual(s.wrongIds(['a']), ['a']);
});

test('進行中の模擬試験を保存して読み戻せる', () => {
  const storage = memoryStorage();
  const state = { ids: ['a', 'b'], order: { a: [1, 0, 2, 3] }, answers: { a: [1] }, flags: ['b'], endsAt: 123456, index: 1 };
  createStore(storage).saveMock(state);
  const s2 = createStore(storage);
  assert.deepEqual(s2.loadMock(), state);
  s2.clearMock();
  assert.equal(s2.loadMock(), null);
  assert.equal(createStore(storage).loadMock(), null);
});

test('模擬試験の結果は新しい順で 20 件まで残る', () => {
  const s = createStore(memoryStorage());
  for (let i = 1; i <= 25; i++) s.addMockResult({ t: i, score: 100 + i, correct: i, total: 65 });
  const r = s.mockResults();
  assert.equal(r.length, 20);
  assert.equal(r[0].t, 25);
  assert.equal(r[19].t, 6);
});

test('テーマは未設定で null、設定すると保存される', () => {
  const storage = memoryStorage();
  const s = createStore(storage);
  assert.equal(s.getTheme(), null);
  s.setTheme('dark');
  assert.equal(createStore(storage).getTheme(), 'dark');
});

test('reset で回答・読了・模擬試験の記録がすべて消える', () => {
  const storage = memoryStorage();
  const s = createStore(storage);
  s.recordAnswer('a', false);
  s.markRead(1, true);
  s.saveMock({ ids: ['a'] });
  s.addMockResult({ t: 1, score: 500, correct: 1, total: 65 });
  s.reset();
  assert.deepEqual(s.wrongIds(['a']), []);
  assert.equal(s.isRead(1), false);
  assert.equal(s.loadMock(), null);
  assert.deepEqual(s.mockResults(), []);
  assert.deepEqual(createStore(storage).wrongIds(['a']), []);
});

// ---- 最終レビューの指摘 ----

test('別のタブ（同じ保存先の別ストア）が書いた記録を、古いストアの保存が消さない', () => {
  const storage = memoryStorage();
  const tabA = createStore(storage);
  const tabB = createStore(storage);
  tabB.recordAnswer('c01-q01', false);
  tabA.markRead(1, true);
  const saved = JSON.parse(storage.data['saa.v1']);
  assert.ok(saved.answers['c01-q01'], 'タブ B の回答が残っている');
  assert.equal(saved.read['1'], true);
  assert.deepEqual(tabA.wrongIds(['c01-q01']), ['c01-q01'], 'タブ A からも見える');
});

test('保存できない環境では、読み直しでメモリ上の記録を失わない', () => {
  const storage = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
  const s = createStore(storage);
  s.recordAnswer('c01-q01', false);
  s.markRead(1, true);
  assert.deepEqual(s.wrongIds(['c01-q01']), ['c01-q01']);
  assert.equal(s.isRead(1), true);
});

test('形の壊れた模擬試験の結果は取り込まない', () => {
  const storage = memoryStorage({ 'saa.v1': JSON.stringify({ mockResults: [{}, { t: 'x', score: 1 }, { t: 5, score: 500, correct: 1, total: 2 }] }) });
  const s = createStore(storage);
  assert.deepEqual(s.mockResults().map((r) => r.t), [5]);
});
