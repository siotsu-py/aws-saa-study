/* 章データの登録先。content/chNN.js は SAA.register({...}) を呼ぶだけ。 */
(function (root) {
  'use strict';
  var chapters = [];
  root.SAA = {
    chapters: chapters,
    register: function (chapter) {
      chapters.push(chapter);
      chapters.sort(function (a, b) { return a.id - b.id; });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
