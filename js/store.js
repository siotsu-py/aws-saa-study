/* 学習記録の保存。storage が使えない・壊れている場合はメモリ上で動き続ける。 */
(function (root) {
  'use strict';

  var KEY = 'saa.v1';
  var MAX_MOCK_RESULTS = 20;

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function emptyState() {
    return { answers: {}, read: {}, mock: null, mockResults: [], theme: null };
  }

  // 保存されていた値を、形が違う部分だけ既定値に置き換えて取り込む
  function normalize(raw) {
    var state = emptyState();
    if (!isPlainObject(raw)) return state;
    if (isPlainObject(raw.answers)) state.answers = raw.answers;
    if (isPlainObject(raw.read)) state.read = raw.read;
    if (isPlainObject(raw.mock)) state.mock = raw.mock;
    if (Array.isArray(raw.mockResults)) {
      state.mockResults = raw.mockResults.filter(function (r) {
        return isPlainObject(r) && typeof r.t === 'number' && typeof r.score === 'number';
      });
    }
    if (raw.theme === 'light' || raw.theme === 'dark') state.theme = raw.theme;
    return state;
  }

  function createStore(storage) {
    var state = emptyState();
    var lastRaw; // 最後に読み込んだ、または書き込めた保存内容

    /* 別のタブが書き換えていたら取り込む。丸ごと上書きして相手の記録を消さないため、
     * 読み書きのたびに呼ぶ。保存できない環境では保存内容が変わらないので、メモリ上の記録が残る。 */
    function sync() {
      var raw;
      try {
        raw = storage.getItem(KEY);
      } catch (e) {
        return;
      }
      if (raw === lastRaw) return;
      lastRaw = raw;
      try {
        state = normalize(JSON.parse(raw));
      } catch (e) {
        state = emptyState();
      }
    }

    function persist() {
      try {
        var raw = JSON.stringify(state);
        storage.setItem(KEY, raw);
        lastRaw = raw;
      } catch (e) {
        // 保存できなくても、このページを開いている間はメモリ上の記録で動く
      }
    }

    try {
      lastRaw = storage.getItem(KEY);
      state = normalize(JSON.parse(lastRaw));
    } catch (e) {
      state = emptyState();
    }

    return {
      recordAnswer: function (qid, ok) {
        sync();
        var prev = isPlainObject(state.answers[qid]) ? state.answers[qid] : { n: 0, c: 0 };
        state.answers[qid] = {
          n: (prev.n || 0) + 1,
          c: (prev.c || 0) + (ok ? 1 : 0),
          last: !!ok,
          t: Date.now()
        };
        persist();
      },

      wrongIds: function (validIds) {
        sync();
        return validIds.filter(function (id) {
          var a = state.answers[id];
          return isPlainObject(a) && a.last === false;
        });
      },

      chapterStats: function (chapter) {
        sync();
        var correct = 0;
        var answered = 0;
        chapter.questions.forEach(function (q) {
          var a = state.answers[q.id];
          if (!isPlainObject(a)) return;
          answered++;
          if (a.last === true) correct++;
        });
        return { correct: correct, answered: answered, total: chapter.questions.length };
      },

      markRead: function (chapterId, value) {
        sync();
        if (value) state.read[chapterId] = true;
        else delete state.read[chapterId];
        persist();
      },

      isRead: function (chapterId) {
        sync();
        return state.read[chapterId] === true;
      },

      saveMock: function (mock) {
        sync();
        state.mock = mock;
        persist();
      },

      loadMock: function () {
        sync();
        return state.mock;
      },

      clearMock: function () {
        sync();
        state.mock = null;
        persist();
      },

      addMockResult: function (result) {
        sync();
        state.mockResults.unshift(result);
        state.mockResults = state.mockResults.slice(0, MAX_MOCK_RESULTS);
        persist();
      },

      mockResults: function () {
        sync();
        return state.mockResults.slice();
      },

      getTheme: function () {
        sync();
        return state.theme;
      },

      setTheme: function (value) {
        sync();
        state.theme = value === 'light' || value === 'dark' ? value : null;
        persist();
      },

      reset: function () {
        sync();
        var theme = state.theme;
        state = emptyState();
        state.theme = theme; // 見た目の設定は学習記録ではないので残す
        persist();
      }
    };
  }

  var api = { createStore: createStore, KEY: KEY };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SAAStore = api;
})(typeof window !== 'undefined' ? window : globalThis);
