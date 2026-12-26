/* 採点・出題抽出・スコア計算。DOM に触れない純粋関数だけを置く。 */
(function (root) {
  'use strict';

  // 試験ガイド SAA-C03 の配点（30/26/24/20%）を 65 問に割り当てた出題数
  var MOCK_QUOTA = { 1: 20, 2: 17, 3: 15, 4: 13 };
  var MOCK_SECONDS = 130 * 60;
  var PASS_SCORE = 720;

  function shuffle(arr, rng) {
    var random = rng || Math.random;
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function isCorrect(question, selected) {
    if (!Array.isArray(selected)) return false;
    var chosen = Array.from(new Set(selected));
    var answer = question.answer;
    if (chosen.length !== answer.length) return false;
    return chosen.every(function (i) { return answer.indexOf(i) !== -1; });
  }

  function pickMock(chapters, rng) {
    var byDomain = { 1: [], 2: [], 3: [], 4: [] };
    chapters.forEach(function (ch) {
      ch.questions.forEach(function (q) {
        if (byDomain[q.domain]) byDomain[q.domain].push(q);
      });
    });
    var picked = [];
    [1, 2, 3, 4].forEach(function (d) {
      var need = MOCK_QUOTA[d];
      if (byDomain[d].length < need) {
        throw new Error('第' + d + '分野の問題が足りません（必要 ' + need + ' 問、在庫 ' + byDomain[d].length + ' 問）');
      }
      picked = picked.concat(shuffle(byDomain[d], rng).slice(0, need));
    });
    return shuffle(picked, rng);
  }

  function scaledScore(correct, total) {
    if (!total) return 100;
    return Math.round(100 + (correct / total) * 900);
  }

  function summarize(questions, answers) {
    var byDomain = {
      1: { correct: 0, total: 0 },
      2: { correct: 0, total: 0 },
      3: { correct: 0, total: 0 },
      4: { correct: 0, total: 0 }
    };
    var correct = 0;
    questions.forEach(function (q) {
      var ok = isCorrect(q, answers ? answers[q.id] : undefined);
      if (ok) correct++;
      var bucket = byDomain[q.domain];
      if (bucket) {
        bucket.total++;
        if (ok) bucket.correct++;
      }
    });
    var score = scaledScore(correct, questions.length);
    return {
      correct: correct,
      total: questions.length,
      score: score,
      passed: score >= PASS_SCORE,
      byDomain: byDomain
    };
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var r = s % 60;
    return h + ':' + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function mockRemaining(endsAt, now) {
    return Math.max(0, Math.floor((endsAt - now) / 1000));
  }

  var api = {
    MOCK_QUOTA: MOCK_QUOTA,
    MOCK_SECONDS: MOCK_SECONDS,
    PASS_SCORE: PASS_SCORE,
    shuffle: shuffle,
    isCorrect: isCorrect,
    pickMock: pickMock,
    scaledScore: scaledScore,
    summarize: summarize,
    formatTime: formatTime,
    mockRemaining: mockRemaining
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SAALogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
