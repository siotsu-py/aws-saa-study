/* 画面の描画とルーティング。
 * ルート: #/（章一覧） #/ch/N（テキスト） #/ch/N/quiz（練習問題）
 *         #/mock（模擬試験） #/mock/result/T（模擬試験の結果） #/review（復習） #/settings（設定） */
(function () {
  'use strict';

  var L = window.SAALogic;
  var chapters = (window.SAA && window.SAA.chapters) || [];
  var app = document.getElementById('app');

  var DOMAIN_NAMES = {
    1: 'セキュアなアーキテクチャの設計',
    2: 'レジリエントなアーキテクチャの設計',
    3: '高パフォーマンスなアーキテクチャの設計',
    4: 'コストを最適化したアーキテクチャの設計'
  };
  var TOTAL_CHAPTERS = 12;

  // localStorage に触れるだけで例外になる環境（一部のプライベートブラウズなど）がある
  function safeStorage() {
    try {
      return window.localStorage;
    } catch (e) {
      return undefined;
    }
  }
  var store = window.SAAStore.createStore(safeStorage());

  var questionById = {};
  var chapterOfQuestion = {};
  chapters.forEach(function (ch) {
    ch.questions.forEach(function (q) {
      questionById[q.id] = q;
      chapterOfQuestion[q.id] = ch;
    });
  });
  var allIds = Object.keys(questionById);

  // ---------- DOM ヘルパー ----------

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === 'class') el.className = value;
        else if (key === 'text') el.textContent = value;
        else if (key.slice(0, 2) === 'on') el.addEventListener(key.slice(2), value);
        else if (value === true) el.setAttribute(key, '');
        else el.setAttribute(key, value);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }

  function append(parent, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(parent, c); });
    else if (typeof child === 'string' || typeof child === 'number') parent.appendChild(document.createTextNode(String(child)));
    else parent.appendChild(child);
  }

  function clear(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function percent(part, total) {
    return total ? Math.round((part / total) * 100) : 0;
  }

  function progressBar(part, total, label) {
    return h('div', { class: 'bar', role: 'img', 'aria-label': label + ' ' + part + ' / ' + total },
      h('div', { class: 'bar-fill', style: 'width:' + percent(part, total) + '%' }));
  }

  function formatDate(t) {
    var d = new Date(t);
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  // ---------- テーマ ----------

  function applyTheme() {
    var theme = store.getTheme();
    if (!theme) {
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      theme = prefersDark ? 'dark' : 'light';
    }
    document.documentElement.dataset.theme = theme;
  }

  // ---------- 問題カード（練習・復習・模擬試験・結果で共用） ----------

  /* opts: { order, selected, name, reveal, disabled, onChange, number, total } */
  function questionCard(q, opts) {
    var selected = opts.selected || [];
    var multi = q.type === 'multi';
    var card = h('section', { class: 'qcard', 'data-testid': 'question', 'data-qid': q.id });

    card.appendChild(h('div', { class: 'qmeta' },
      opts.number ? h('span', { class: 'qnum', text: '問 ' + opts.number + (opts.total ? ' / ' + opts.total : '') }) : null,
      h('span', { class: 'tag tag-d' + q.domain, text: '第' + q.domain + '分野' }),
      h('span', { class: 'tag', text: multi ? q.answer.length + 'つ選択' : '1つ選択' })
    ));

    var textBox = h('div', { class: 'qtext' });
    q.text.split('\n').forEach(function (line) {
      if (line.trim()) textBox.appendChild(h('p', { text: line }));
    });
    card.appendChild(textBox);

    var list = h('div', { class: 'choices', role: multi ? 'group' : 'radiogroup', 'aria-label': '選択肢' });
    opts.order.forEach(function (choiceIndex) {
      var picked = selected.indexOf(choiceIndex) !== -1;
      var right = q.answer.indexOf(choiceIndex) !== -1;
      var cls = 'choice';
      if (opts.reveal) {
        if (right) cls += ' is-correct';
        else if (picked) cls += ' is-wrong';
      }
      var input = h('input', {
        type: multi ? 'checkbox' : 'radio',
        name: opts.name,
        value: String(choiceIndex),
        checked: picked,
        disabled: !!opts.disabled
      });
      input.checked = picked;
      if (opts.onChange) {
        input.addEventListener('change', function () {
          var now = [];
          list.querySelectorAll('input').forEach(function (el) {
            if (el.checked) now.push(Number(el.value));
          });
          opts.onChange(now);
        });
      }
      var body = h('span', { class: 'choice-body' }, h('span', { class: 'choice-text', text: q.choices[choiceIndex] }));
      if (opts.reveal) {
        var marks = [];
        if (right) marks.push(h('span', { class: 'mark mark-ok', text: '正解' }));
        if (picked) marks.push(h('span', { class: 'mark mark-you', text: 'あなたの選択' }));
        if (marks.length) body.appendChild(h('span', { class: 'marks' }, marks));
        body.appendChild(h('span', { class: 'choice-note', 'data-testid': 'choice-note', text: q.choiceNotes[choiceIndex] }));
      }
      list.appendChild(h('label', { class: cls, 'data-testid': 'choice' }, input, body));
    });
    card.appendChild(list);
    return card;
  }

  function feedbackBlock(q, ok, unanswered) {
    var chapter = chapterOfQuestion[q.id];
    return h('div', { class: 'feedback ' + (ok ? 'ok' : 'ng'), 'data-testid': 'feedback', tabindex: '-1' },
      h('p', { class: 'verdict', text: ok ? '正解' : (unanswered ? '不正解（未回答）' : '不正解') }),
      h('p', { class: 'explain', text: q.explanation }),
      h('p', { class: 'fb-links' },
        h('a', { href: q.ref.url, target: '_blank', rel: 'noopener', text: '公式ドキュメント: ' + q.ref.title }),
        chapter ? h('a', { href: '#/ch/' + chapter.id, target: '_blank', rel: 'noopener', text: '第' + chapter.id + '章のテキストを別タブで読む' }) : null
      )
    );
  }

  function selectionHint(q, count) {
    var need = q.answer.length;
    if (count === need) return '';
    if (count < need) return q.type === 'multi' ? 'あと ' + (need - count) + ' つ選んでください' : '1 つ選んでください';
    return need + ' つだけ選んでください（' + (count - need) + ' つ多い）';
  }

  /* 1 問ずつ出題して、その場で採点・解説する。練習問題と復習で使う。
   * opts: { questions, header(), finish(results) } */
  function runPractice(container, opts) {
    var index = 0;
    var results = [];

    function show() {
      clear(container);
      append(container, opts.header ? opts.header() : null);
      if (index >= opts.questions.length) {
        append(container, opts.finish(results));
        return;
      }
      var q = opts.questions[index];
      var order = L.shuffle(q.choices.map(function (_, i) { return i; }));
      var selected = [];
      var hint = h('span', { class: 'hint', 'aria-live': 'polite', text: selectionHint(q, 0) });
      var submit = h('button', { class: 'btn btn-primary', type: 'button', 'data-testid': 'submit', disabled: true, text: '回答する' });
      var slot = h('div');
      var actions = h('div', { class: 'actions' }, submit, hint);

      function draw(reveal) {
        clear(slot);
        slot.appendChild(questionCard(q, {
          order: order,
          selected: selected,
          name: 'q-' + q.id,
          reveal: reveal,
          disabled: reveal,
          number: index + 1,
          total: opts.questions.length,
          onChange: reveal ? null : function (now) {
            selected = now;
            submit.disabled = selected.length !== q.answer.length;
            hint.textContent = selectionHint(q, selected.length);
          }
        }));
      }

      submit.addEventListener('click', function () {
        var ok = L.isCorrect(q, selected);
        store.recordAnswer(q.id, ok);
        results.push({ q: q, ok: ok });
        draw(true);
        clear(actions);
        var last = index === opts.questions.length - 1;
        var fb = feedbackBlock(q, ok, false);
        var next = h('button', {
          class: 'btn btn-primary', type: 'button', 'data-testid': 'next', text: last ? '結果を見る' : '次の問題へ',
          onclick: function () {
            index++;
            show();
            window.scrollTo(0, 0);
          }
        });
        actions.appendChild(next);
        container.insertBefore(fb, actions);
        // 件数などの見出しを最新の記録で描き直す
        if (opts.header) container.replaceChild(opts.header(), container.firstChild);
        fb.focus({ preventScroll: true });
        fb.scrollIntoView({ block: 'nearest' });
      });

      draw(false);
      container.appendChild(slot);
      container.appendChild(actions);
    }

    show();
  }

  // ---------- ホーム ----------

  function viewHome() {
    var read = 0;
    var correct = 0;
    chapters.forEach(function (ch) {
      if (store.isRead(ch.id)) read++;
      correct += store.chapterStats(ch).correct;
    });
    var wrong = store.wrongIds(allIds).length;
    var inProgress = validMock(store.loadMock());
    var lastMock = store.mockResults()[0];

    var root = h('div', { class: 'page' },
      h('section', { class: 'hero' },
        h('p', { class: 'eyebrow', text: 'AWS Certified Solutions Architect - Associate (SAA-C03)' }),
        h('h1', { text: 'ソリューションアーキテクト アソシエイト 試験対策' }),
        h('p', { class: 'lead', text: '図解テキストで理解し、赤シートで覚え、本番形式の問題で確かめる。試験ガイドの全範囲を 12 章で学べます。' }),
        h('dl', { class: 'facts' },
          h('div', null, h('dt', { text: '問題数' }), h('dd', { text: '65 問' })),
          h('div', null, h('dt', { text: '試験時間' }), h('dd', { text: '130 分' })),
          h('div', null, h('dt', { text: '合格ライン' }), h('dd', { text: '720 / 1000' })),
          h('div', null, h('dt', { text: '出題分野' }), h('dd', { text: '4 分野' }))
        )
      ),
      h('section', { class: 'summary-row', 'aria-label': '学習の進み具合' },
        h('div', { class: 'stat' }, h('span', { class: 'stat-num', text: read + ' / ' + TOTAL_CHAPTERS }), h('span', { class: 'stat-label', text: '読み終えた章' })),
        h('div', { class: 'stat' }, h('span', { class: 'stat-num', text: correct + ' / ' + allIds.length }), h('span', { class: 'stat-label', text: '正解した問題' })),
        h('a', { class: 'stat stat-link', href: '#/review' }, h('span', { class: 'stat-num', text: String(wrong) }), h('span', { class: 'stat-label', text: '復習する問題 →' })),
        h('a', { class: 'stat stat-link', href: '#/mock' },
          h('span', { class: 'stat-num', text: inProgress ? '受験中' : (lastMock ? String(lastMock.score) : '—') }),
          h('span', { class: 'stat-label', text: inProgress ? '模擬試験を再開 →' : (lastMock ? '前回の模擬試験 →' : '模擬試験を受ける →') }))
      ),
      h('h2', { class: 'section-title', text: '章一覧' })
    );

    var grid = h('div', { class: 'grid' });
    chapters.forEach(function (ch) {
      var stats = store.chapterStats(ch);
      grid.appendChild(h('article', { class: 'card', 'data-testid': 'chapter-card' },
        h('div', { class: 'card-head' },
          h('span', { class: 'chapter-no', text: '第' + ch.id + '章' }),
          store.isRead(ch.id) ? h('span', { class: 'badge', text: '読了' }) : null
        ),
        h('h3', null, h('a', { href: '#/ch/' + ch.id, text: ch.title })),
        h('p', { class: 'card-summary', text: ch.summary }),
        h('div', { class: 'card-progress' },
          progressBar(stats.correct, stats.total, '正解'),
          h('span', { class: 'card-count', text: '正解 ' + stats.correct + ' / ' + stats.total })
        ),
        h('div', { class: 'card-actions' },
          h('a', { class: 'btn btn-small', href: '#/ch/' + ch.id, text: 'テキスト' }),
          h('a', { class: 'btn btn-small btn-ghost', href: '#/ch/' + ch.id + '/quiz', text: '練習問題' })
        )
      ));
    });
    root.appendChild(grid);
    if (chapters.length === 0) root.appendChild(h('p', { class: 'notice', text: '章データを読み込めませんでした。' }));
    return { node: root, title: null, nav: 'home' };
  }

  // ---------- テキスト ----------

  function viewChapter(ch) {
    var sheetOn = false;
    var article = h('article', { class: 'prose' });

    ch.sections.forEach(function (s) {
      var section = h('section', { id: 'sec-' + s.id });
      section.appendChild(h('h2', { text: s.title }));
      var body = h('div');
      body.innerHTML = s.html; // 章の本文は自作の静的データ（tools/validate.js で許可タグを検証済み）
      while (body.firstChild) section.appendChild(body.firstChild);
      article.appendChild(section);
    });

    // 表と図は、狭い画面でページ全体ではなく自分の枠の中で横スクロールさせる
    article.querySelectorAll('table').forEach(function (table) {
      var wrap = h('div', { class: 'table-wrap' });
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });
    article.querySelectorAll('figure.fig > svg').forEach(function (svg) {
      var wrap = h('div', { class: 'fig-scroll', tabindex: '0', role: 'group', 'aria-label': '図（横にスクロールできます）' });
      svg.parentNode.insertBefore(wrap, svg);
      wrap.appendChild(svg);
    });

    var terms = Array.prototype.slice.call(article.querySelectorAll('.k'));
    var toggle = h('button', { class: 'btn sheet-btn', type: 'button', 'data-testid': 'sheet-toggle', 'aria-pressed': 'false' });
    var hideAll = h('button', { class: 'btn btn-small btn-ghost', type: 'button', text: 'すべて隠す', hidden: true });
    var sheetInfo = h('span', { class: 'sheet-info' });

    function updateSheet() {
      document.body.classList.toggle('sheet-on', sheetOn);
      toggle.setAttribute('aria-pressed', String(sheetOn));
      toggle.textContent = sheetOn ? '赤シート ON' : '赤シート OFF';
      var opened = article.querySelectorAll('.k.open').length;
      hideAll.hidden = !(sheetOn && opened > 0);
      sheetInfo.textContent = sheetOn ? 'タップで表示（' + (terms.length - opened) + ' / ' + terms.length + ' 個を隠し中）' : '重要語句 ' + terms.length + ' 個';
      terms.forEach(function (el) {
        if (sheetOn) {
          el.setAttribute('role', 'button');
          el.setAttribute('tabindex', '0');
          el.setAttribute('aria-pressed', String(el.classList.contains('open')));
        } else {
          el.removeAttribute('role');
          el.removeAttribute('tabindex');
          el.removeAttribute('aria-pressed');
        }
      });
    }

    function closeAll() {
      terms.forEach(function (el) { el.classList.remove('open'); });
    }

    toggle.addEventListener('click', function () {
      sheetOn = !sheetOn;
      closeAll(); // オンにした直後も、オフにした後も、個別に開いた状態は残さない
      updateSheet();
    });
    hideAll.addEventListener('click', function () {
      closeAll();
      updateSheet();
    });

    function flip(el) {
      if (!sheetOn) return false;
      el.classList.toggle('open');
      updateSheet();
      return true;
    }
    // 語句 1 つずつに直接ハンドラを付ける。iOS の Safari は、親要素にまとめて付けた
    // クリック処理を、ボタンやリンク以外の要素へのタップでは呼ばないことがある
    terms.forEach(function (el) {
      el.addEventListener('click', function () { flip(el); });
      el.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        if (flip(el)) e.preventDefault();
      });
    });

    var readBtn = h('button', { class: 'btn', type: 'button' });
    function updateRead() {
      var read = store.isRead(ch.id);
      readBtn.textContent = read ? '✓ 読み終えた' : '読み終えたら押す';
      readBtn.setAttribute('aria-pressed', String(read));
      readBtn.classList.toggle('is-done', read);
    }
    readBtn.addEventListener('click', function () {
      store.markRead(ch.id, !store.isRead(ch.id));
      updateRead();
    });
    updateRead();

    var prev = chapters.filter(function (c) { return c.id === ch.id - 1; })[0];
    var next = chapters.filter(function (c) { return c.id === ch.id + 1; })[0];

    var toc = h('nav', { class: 'toc', 'aria-label': 'この章の目次' }, h('p', { class: 'toc-title', text: 'この章の内容' }),
      h('ol', null, ch.sections.map(function (s) {
        return h('li', null, h('button', {
          type: 'button', class: 'link-btn', text: s.title,
          onclick: function () {
            var target = document.getElementById('sec-' + s.id);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }));
      })));

    var root = h('div', { class: 'page page-text' },
      h('p', { class: 'crumb' }, h('a', { href: '#/', text: '章一覧' }), ' / 第' + ch.id + '章'),
      h('header', { class: 'chapter-head' },
        h('p', { class: 'eyebrow', text: '第' + ch.id + '章 ・ 試験ガイド タスク ' + ch.tasks.join(' / ') }),
        h('h1', { text: ch.title }),
        h('p', { class: 'lead', text: ch.summary }),
        h('div', { class: 'actions' }, h('a', { class: 'btn btn-ghost btn-small', href: '#/ch/' + ch.id + '/quiz', text: 'この章の練習問題（' + ch.questions.length + ' 問）' }))
      ),
      toc,
      article,
      h('section', { class: 'refs' },
        h('h2', { text: '参考: AWS 公式ドキュメント' }),
        h('ul', null, ch.refs.map(function (r) {
          return h('li', null, h('a', { href: r.url, target: '_blank', rel: 'noopener', text: r.title }));
        }))
      ),
      h('div', { class: 'chapter-end' },
        readBtn,
        h('a', { class: 'btn btn-primary', href: '#/ch/' + ch.id + '/quiz', text: '練習問題へ進む' })
      ),
      h('nav', { class: 'pager', 'aria-label': '前後の章' },
        prev ? h('a', { href: '#/ch/' + prev.id, text: '← 第' + prev.id + '章 ' + prev.title }) : h('span'),
        next ? h('a', { href: '#/ch/' + next.id, text: '第' + next.id + '章 ' + next.title + ' →' }) : h('span')
      ),
      h('div', { class: 'sheet-bar' }, toggle, hideAll, sheetInfo)
    );

    updateSheet();
    document.body.classList.add('has-sheet-bar');
    return {
      node: root,
      title: '第' + ch.id + '章 ' + ch.title,
      nav: 'home',
      cleanup: function () { document.body.classList.remove('sheet-on', 'has-sheet-bar'); }
    };
  }

  // ---------- 練習問題 ----------

  function resultList(results) {
    var wrong = results.filter(function (r) { return !r.ok; });
    if (wrong.length === 0) return h('p', { class: 'all-ok', text: '全問正解です。' });
    return h('div', null,
      h('h3', { text: '間違えた問題' }),
      h('ul', { class: 'wrong-list' }, wrong.map(function (r) {
        return h('li', { text: r.q.text.length > 70 ? r.q.text.slice(0, 70) + '…' : r.q.text });
      })),
      h('p', { class: 'muted', text: '間違えた問題は「復習」に入っています。' })
    );
  }

  function viewQuiz(ch) {
    var box = h('div');
    var root = h('div', { class: 'page page-quiz' },
      h('p', { class: 'crumb' }, h('a', { href: '#/', text: '章一覧' }), ' / ', h('a', { href: '#/ch/' + ch.id, text: '第' + ch.id + '章 ' + ch.title }), ' / 練習問題'),
      h('h1', { class: 'page-title', text: '第' + ch.id + '章 練習問題' }),
      box
    );
    function start() {
      runPractice(box, {
        questions: ch.questions,
        finish: function (results) {
          var ok = results.filter(function (r) { return r.ok; }).length;
          return h('section', { class: 'result', 'data-testid': 'quiz-result' },
            h('h2', { text: '結果' }),
            h('p', { class: 'score-line' }, h('span', { class: 'score-big', text: ok + ' / ' + results.length }), h('span', { class: 'muted', text: '（正答率 ' + percent(ok, results.length) + '%）' })),
            resultList(results),
            h('div', { class: 'actions' },
              h('button', { class: 'btn', type: 'button', text: 'もう一度解く', onclick: start }),
              results.some(function (r) { return !r.ok; }) ? h('a', { class: 'btn btn-primary', href: '#/review', text: '間違えた問題を復習する' }) : null,
              h('a', { class: 'btn btn-ghost', href: '#/ch/' + ch.id, text: 'テキストに戻る' }),
              h('a', { class: 'btn btn-ghost', href: '#/', text: '章一覧へ' })
            )
          );
        }
      });
    }
    start();
    return { node: root, title: '第' + ch.id + '章 練習問題', nav: 'home' };
  }

  // ---------- 復習 ----------

  function viewReview() {
    var box = h('div');
    var root = h('div', { class: 'page page-quiz' },
      h('h1', { class: 'page-title', text: '復習' }),
      h('p', { class: 'lead', text: '練習問題と模擬試験で間違えた問題だけを出題します。正解すると復習リストから外れます。' }),
      box
    );
    function header() {
      return h('p', { class: 'review-status' }, '復習する問題: ', h('strong', { 'data-testid': 'review-count', text: String(store.wrongIds(allIds).length) }), ' 問');
    }
    function start() {
      var questions = store.wrongIds(allIds).map(function (id) { return questionById[id]; });
      runPractice(box, {
        questions: questions,
        header: header,
        finish: function () {
          var remaining = store.wrongIds(allIds).length;
          if (remaining === 0) {
            return h('section', { class: 'result' },
              h('p', { class: 'all-ok', text: '復習する問題はありません。' }),
              h('div', { class: 'actions' }, h('a', { class: 'btn btn-primary', href: '#/', text: '章一覧へ' }), h('a', { class: 'btn btn-ghost', href: '#/mock', text: '模擬試験を受ける' }))
            );
          }
          return h('section', { class: 'result' },
            h('p', { text: 'まだ ' + remaining + ' 問残っています。' }),
            h('div', { class: 'actions' }, h('button', { class: 'btn btn-primary', type: 'button', text: '残りを復習する', onclick: start }), h('a', { class: 'btn btn-ghost', href: '#/', text: '章一覧へ' }))
          );
        }
      });
    }
    start();
    return { node: root, title: '復習', nav: 'review' };
  }

  // ---------- 模擬試験 ----------

  /* 保存されていた進行中の試験が、今の問題データでそのまま続けられるかを確かめる。 */
  function validMock(state) {
    if (!state || !Array.isArray(state.ids) || state.ids.length === 0) return null;
    if (typeof state.endsAt !== 'number' || !state.order || typeof state.order !== 'object') return null;
    var ok = state.ids.every(function (id) {
      var q = questionById[id];
      var order = state.order[id];
      return q && Array.isArray(order) && order.length === q.choices.length;
    });
    if (!ok) return null;
    var answers = {};
    state.ids.forEach(function (id) {
      var picked = state.answers && state.answers[id];
      if (Array.isArray(picked)) answers[id] = picked.filter(Number.isInteger);
    });
    state.answers = answers;
    state.flags = Array.isArray(state.flags) ? state.flags.filter(function (id) { return state.ids.indexOf(id) !== -1; }) : [];
    if (!Number.isInteger(state.index) || state.index < 0 || state.index >= state.ids.length) state.index = 0;
    return state;
  }

  function finishMock(state) {
    var questions = state.ids.map(function (id) { return questionById[id]; });
    var summary = L.summarize(questions, state.answers);
    // 学習記録に残すのは実際に回答した問題だけ。見ていない問題まで「不正解」にして、
    // 過去の正解や復習リストを上書きしない（得点の計算では未回答は不正解のまま）
    questions.forEach(function (q) {
      var picked = state.answers[q.id];
      if (Array.isArray(picked) && picked.length > 0) store.recordAnswer(q.id, L.isCorrect(q, picked));
    });
    var t = Date.now();
    store.addMockResult({ t: t, score: summary.score, correct: summary.correct, total: summary.total, ids: state.ids, order: state.order, answers: state.answers });
    store.clearMock();
    location.replace('#/mock/result/' + t);
  }

  function viewMock() {
    var state = validMock(store.loadMock());
    if (!state && store.loadMock()) store.clearMock();
    if (state) {
      if (L.mockRemaining(state.endsAt, Date.now()) === 0) {
        finishMock(state);
        return { node: h('div', { class: 'page' }, h('p', { text: '採点しています…' })), title: '模擬試験', nav: 'mock' };
      }
      return viewMockExam(state);
    }
    return viewMockStart();
  }

  function viewMockStart() {
    var available = true;
    var problem = '';
    try {
      L.pickMock(chapters);
    } catch (e) {
      available = false;
      problem = e.message;
    }
    var history = store.mockResults();
    var root = h('div', { class: 'page page-quiz' },
      h('h1', { class: 'page-title', text: '模擬試験' }),
      h('p', { class: 'lead', text: '本番と同じ 65 問・130 分です。全 ' + allIds.length + ' 問の中から、試験ガイドの配点どおりに出題します。' }),
      h('div', { class: 'table-wrap' }, h('table', { class: 'plain' },
        h('thead', null, h('tr', null, h('th', { text: '分野' }), h('th', { text: '配点' }), h('th', { text: '出題数' }))),
        h('tbody', null, [[1, '30%'], [2, '26%'], [3, '24%'], [4, '20%']].map(function (row) {
          return h('tr', null, h('th', { text: '第' + row[0] + '分野 ' + DOMAIN_NAMES[row[0]] }), h('td', { text: row[1] }), h('td', { text: L.MOCK_QUOTA[row[0]] + ' 問' }));
        }))
      )),
      h('ul', { class: 'rules' },
        h('li', { text: '問題ごとの正誤は、試験を終了するまで表示されません。' }),
        h('li', { text: '問題番号から自由に移動でき、あとで見直したい問題にはフラグを付けられます。' }),
        h('li', { text: '未回答の問題は不正解として採点します（復習リストには、回答して間違えた問題だけが入ります）。時間切れになると自動的に終了します。' }),
        h('li', { text: '途中でページを閉じても、同じ端末・ブラウザで開けば続きから再開できます（その間も時間は進みます）。' })
      ),
      h('div', { class: 'actions' },
        h('button', {
          class: 'btn btn-primary btn-large', type: 'button', 'data-testid': 'mock-start', disabled: !available, text: '模擬試験を開始する',
          onclick: function () {
            var questions = L.pickMock(chapters);
            var order = {};
            questions.forEach(function (q) { order[q.id] = L.shuffle(q.choices.map(function (_, i) { return i; })); });
            store.saveMock({
              ids: questions.map(function (q) { return q.id; }),
              order: order, answers: {}, flags: [], index: 0,
              endsAt: Date.now() + L.MOCK_SECONDS * 1000
            });
            render();
          }
        })
      ),
      available ? null : h('p', { class: 'notice', text: '模擬試験を開始できません: ' + problem })
    );
    if (history.length) {
      root.appendChild(h('h2', { class: 'section-title', text: 'これまでの結果' }));
      root.appendChild(h('ul', { class: 'history' }, history.map(function (r) {
        var passed = r.score >= L.PASS_SCORE;
        return h('li', null, h('a', { href: '#/mock/result/' + r.t },
          h('span', { class: 'history-date', text: formatDate(r.t) }),
          h('span', { class: 'history-score', text: r.score + ' 点' }),
          h('span', { class: 'mark ' + (passed ? 'mark-ok' : 'mark-ng'), text: passed ? '合格' : '不合格' }),
          h('span', { class: 'muted', text: '正解 ' + r.correct + ' / ' + r.total })
        ));
      })));
    }
    return { node: root, title: '模擬試験', nav: 'mock' };
  }

  function viewMockExam(state) {
    var total = state.ids.length;
    var timer = h('span', { class: 'timer', 'data-testid': 'mock-timer', role: 'timer' });
    var position = h('span', { class: 'position' });
    var slot = h('div');
    var navGrid = h('div', { class: 'mock-nav', 'data-testid': 'mock-nav' });
    var dialogSlot = h('div');
    var flag = h('button', { class: 'btn btn-ghost', type: 'button', 'data-testid': 'mock-flag' });
    var prev = h('button', { class: 'btn', type: 'button', 'data-testid': 'mock-prev', text: '← 前へ' });
    var next = h('button', { class: 'btn btn-primary', type: 'button', 'data-testid': 'mock-next', text: '次へ →' });
    var finishBtn = h('button', { class: 'btn btn-small', type: 'button', 'data-testid': 'mock-finish', text: '試験を終了する' });
    var finished = false;

    function isAnswered(id) {
      return Array.isArray(state.answers[id]) && state.answers[id].length > 0;
    }
    function save() {
      store.saveMock(state);
    }
    function drawNav() {
      clear(navGrid);
      state.ids.forEach(function (id, i) {
        navGrid.appendChild(h('button', {
          type: 'button', class: 'nav-cell',
          'data-answered': String(isAnswered(id)),
          'data-flagged': String(state.flags.indexOf(id) !== -1),
          'aria-current': i === state.index ? 'true' : null,
          'aria-label': '問 ' + (i + 1) + (isAnswered(id) ? '（回答済み）' : '（未回答）') + (state.flags.indexOf(id) !== -1 ? '（見直し）' : ''),
          text: String(i + 1),
          onclick: function () { go(i); }
        }));
      });
    }
    function drawQuestion() {
      var id = state.ids[state.index];
      var q = questionById[id];
      clear(slot);
      slot.appendChild(questionCard(q, {
        order: state.order[id],
        selected: state.answers[id] || [],
        name: 'mock-' + id,
        number: state.index + 1,
        total: total,
        onChange: function (now) {
          state.answers[id] = now;
          save();
          drawNav();
        }
      }));
      var flagged = state.flags.indexOf(id) !== -1;
      flag.setAttribute('aria-pressed', String(flagged));
      flag.textContent = flagged ? '⚑ 見直し中' : '⚐ 見直す';
      position.textContent = '問 ' + (state.index + 1) + ' / ' + total;
      prev.disabled = state.index === 0;
      next.disabled = state.index === total - 1;
      drawNav();
    }
    function go(i) {
      state.index = Math.max(0, Math.min(total - 1, i));
      save();
      drawQuestion();
      window.scrollTo(0, 0);
    }
    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(interval);
      finishMock(state);
    }
    function tick() {
      var remaining = L.mockRemaining(state.endsAt, Date.now());
      timer.textContent = L.formatTime(remaining);
      timer.classList.toggle('is-low', remaining <= 600);
      if (remaining === 0) finish();
    }

    flag.addEventListener('click', function () {
      var id = state.ids[state.index];
      var at = state.flags.indexOf(id);
      if (at === -1) state.flags.push(id);
      else state.flags.splice(at, 1);
      save();
      drawQuestion();
    });
    prev.addEventListener('click', function () { go(state.index - 1); });
    next.addEventListener('click', function () { go(state.index + 1); });
    finishBtn.addEventListener('click', function () {
      var unanswered = state.ids.filter(function (id) { return !isAnswered(id); }).length;
      var flagged = state.flags.length;
      clear(dialogSlot);
      var dialog = h('div', { class: 'dialog', role: 'alertdialog', 'aria-label': '試験の終了', 'data-testid': 'mock-finish-dialog', tabindex: '-1' },
        h('p', { class: 'dialog-title', text: '試験を終了して採点しますか？' }),
        h('p', { text: (unanswered ? '未回答が ' + unanswered + ' 問あります（未回答は不正解になります）。' : 'すべての問題に回答済みです。') + (flagged ? ' 見直しフラグが ' + flagged + ' 問に付いています。' : '') }),
        h('div', { class: 'actions' },
          h('button', { class: 'btn btn-primary', type: 'button', 'data-testid': 'mock-finish-confirm', text: '終了して採点する', onclick: finish }),
          h('button', { class: 'btn', type: 'button', 'data-testid': 'mock-finish-cancel', text: '試験に戻る', onclick: function () { clear(dialogSlot); finishBtn.focus(); } })
        )
      );
      dialogSlot.appendChild(dialog);
      dialog.focus();
    });

    var root = h('div', { class: 'page page-quiz page-mock' },
      h('div', { class: 'mock-bar' }, position, h('span', { class: 'timer-wrap' }, '残り ', timer), finishBtn),
      dialogSlot,
      slot,
      h('div', { class: 'actions mock-actions' }, prev, flag, next),
      h('section', { class: 'mock-nav-wrap', 'aria-label': '問題の一覧' },
        h('p', { class: 'legend' }, h('span', { class: 'legend-item legend-answered', text: '回答済み' }), h('span', { class: 'legend-item legend-flagged', text: '見直し' }), h('span', { class: 'legend-item legend-current', text: '表示中' })),
        navGrid
      )
    );

    drawQuestion();
    tick();
    var interval = setInterval(tick, 500);
    return { node: root, title: '模擬試験', nav: 'mock', cleanup: function () { clearInterval(interval); } };
  }

  function viewMockResult(result) {
    var ids = (Array.isArray(result.ids) ? result.ids : []).filter(function (id) { return questionById[id]; });
    var questions = ids.map(function (id) { return questionById[id]; });
    var answers = result.answers && typeof result.answers === 'object' ? result.answers : {};
    var order = result.order && typeof result.order === 'object' ? result.order : {};
    var summary = L.summarize(questions, answers);

    var onlyWrong = false;
    var list = h('div', { class: 'review-list' });
    function drawList() {
      clear(list);
      questions.forEach(function (q, i) {
        var picked = Array.isArray(answers[q.id]) ? answers[q.id] : [];
        var ok = L.isCorrect(q, picked);
        if (onlyWrong && ok) return;
        var o = Array.isArray(order[q.id]) && order[q.id].length === q.choices.length ? order[q.id] : q.choices.map(function (_, n) { return n; });
        var details = h('details', { class: 'review-item ' + (ok ? 'ok' : 'ng') },
          h('summary', null,
            h('span', { class: 'mark ' + (ok ? 'mark-ok' : 'mark-ng'), text: ok ? '正解' : '不正解' }),
            h('span', { class: 'review-no', text: '問 ' + (i + 1) }),
            h('span', { class: 'review-text', text: q.text.length > 60 ? q.text.slice(0, 60) + '…' : q.text })
          )
        );
        // 開いたときに初めて中身を作る（65 問ぶんを一度に描かない）
        details.addEventListener('toggle', function () {
          if (!details.open || details.querySelector('.qcard')) return;
          details.appendChild(questionCard(q, { order: o, selected: picked, name: 'r-' + q.id, reveal: true, disabled: true, number: i + 1, total: questions.length }));
          details.appendChild(feedbackBlock(q, ok, picked.length === 0));
        });
        list.appendChild(details);
      });
      if (!list.firstChild) list.appendChild(h('p', { class: 'all-ok', text: '不正解の問題はありません。' }));
    }
    drawList();

    var root = h('div', { class: 'page page-quiz' },
      h('p', { class: 'crumb' }, h('a', { href: '#/mock', text: '模擬試験' }), ' / 結果（' + formatDate(result.t) + '）'),
      h('section', { class: 'result mock-result ' + (summary.passed ? 'passed' : 'failed'), 'data-testid': 'mock-result' },
        h('h1', { class: 'page-title', text: '模擬試験の結果' }),
        h('div', { class: 'score-row' },
          h('div', { class: 'score-box' }, h('span', { class: 'score-huge', 'data-testid': 'mock-score', text: String(summary.score) }), h('span', { class: 'muted', text: '/ 1000（合格ライン ' + L.PASS_SCORE + '）' })),
          h('div', { class: 'verdict-box' },
            h('span', { class: 'verdict-badge ' + (summary.passed ? 'ok' : 'ng'), text: summary.passed ? '合格' : '不合格' }),
            h('span', { text: '正解 ' + summary.correct + ' / ' + summary.total + '（' + percent(summary.correct, summary.total) + '%）' }))
        ),
        h('p', { class: 'muted small', text: '換算スコアは「100 + 正答率 × 900」で計算した目安です。実際の試験の採点方式とは異なります。' }),
        h('h2', { text: '分野別の正答率' }),
        h('div', { class: 'domain-rows' }, [1, 2, 3, 4].map(function (d) {
          var b = summary.byDomain[d];
          return h('div', { class: 'domain-row' },
            h('span', { class: 'domain-name', text: '第' + d + '分野 ' + DOMAIN_NAMES[d] }),
            progressBar(b.correct, b.total, '第' + d + '分野'),
            h('span', { class: 'domain-count', text: b.correct + ' / ' + b.total + '（' + percent(b.correct, b.total) + '%）' })
          );
        })),
        h('div', { class: 'actions' },
          h('a', { class: 'btn btn-primary', href: '#/review', text: '間違えた問題を復習する' }),
          h('a', { class: 'btn', href: '#/mock', text: 'もう一度受ける' }),
          h('a', { class: 'btn btn-ghost', href: '#/', text: '章一覧へ' })
        )
      ),
      h('h2', { class: 'section-title', text: '解答と解説' }),
      h('label', { class: 'filter' }, h('input', {
        type: 'checkbox',
        onchange: function (e) { onlyWrong = e.target.checked; drawList(); }
      }), ' 不正解の問題だけ表示する'),
      list
    );
    return { node: root, title: '模擬試験の結果', nav: 'mock' };
  }

  // ---------- 設定 ----------

  function viewSettings() {
    var current = store.getTheme() || 'auto';
    var confirmSlot = h('div');
    function themeOption(value, label) {
      return h('label', { class: 'radio' }, h('input', {
        type: 'radio', name: 'theme', value: value, 'data-testid': 'theme-' + value, checked: current === value,
        onchange: function () {
          store.setTheme(value === 'auto' ? null : value);
          applyTheme();
        }
      }), ' ' + label);
    }
    var root = h('div', { class: 'page page-quiz' },
      h('h1', { class: 'page-title', text: '設定' }),
      h('section', { class: 'panel' },
        h('h2', { text: '表示' }),
        h('div', { class: 'radio-row', role: 'radiogroup', 'aria-label': 'テーマ' }, themeOption('auto', '端末の設定に合わせる'), themeOption('light', 'ライト'), themeOption('dark', 'ダーク'))
      ),
      h('section', { class: 'panel' },
        h('h2', { text: '学習記録' }),
        h('p', { text: '回答の履歴、復習リスト、読了の印、模擬試験の結果は、このブラウザの中だけに保存されます。別の端末やブラウザとは共有されません。' }),
        h('div', { class: 'actions' }, h('button', {
          class: 'btn btn-danger', type: 'button', 'data-testid': 'reset', text: '学習記録をリセットする',
          onclick: function () {
            clear(confirmSlot);
            confirmSlot.appendChild(h('div', { class: 'dialog', role: 'alertdialog', 'aria-label': '学習記録のリセット' },
              h('p', { class: 'dialog-title', text: 'すべての学習記録を消去しますか？' }),
              h('p', { text: 'この操作は取り消せません。' }),
              h('div', { class: 'actions' },
                h('button', {
                  class: 'btn btn-danger', type: 'button', 'data-testid': 'reset-confirm', text: '消去する',
                  onclick: function () {
                    store.reset();
                    clear(confirmSlot);
                    confirmSlot.appendChild(h('p', { class: 'all-ok', role: 'status', text: '学習記録を消去しました。' }));
                  }
                }),
                h('button', { class: 'btn', type: 'button', text: 'キャンセル', onclick: function () { clear(confirmSlot); } })
              )
            ));
          }
        })),
        confirmSlot
      ),
      h('section', { class: 'panel' },
        h('h2', { text: 'このアプリについて' }),
        h('p', { text: '試験範囲は SAA-C03 試験ガイド v1.1（2026年10月29日改訂）に基づいています。AWS のサービスは頻繁に更新されるため、受験前に公式の試験ガイドと各サービスのドキュメントで最新の情報を確認してください。' }),
        h('p', { text: 'AWS 非公式の学習用アプリです。問題はすべて独自に作成したもので、実際の試験問題ではありません。' })
      )
    );
    return { node: root, title: '設定', nav: 'settings' };
  }

  // ---------- ルーティング ----------

  var cleanup = null;

  function findChapter(idText) {
    var id = Number(idText);
    return chapters.filter(function (c) { return c.id === id; })[0] || null;
  }

  function resolve(hash) {
    var m;
    if (hash === '' || hash === '#' || hash === '#/') return viewHome();
    if ((m = /^#\/ch\/(\d+)$/.exec(hash))) {
      var ch = findChapter(m[1]);
      return ch ? viewChapter(ch) : null;
    }
    if ((m = /^#\/ch\/(\d+)\/quiz$/.exec(hash))) {
      var qch = findChapter(m[1]);
      return qch ? viewQuiz(qch) : null;
    }
    if (hash === '#/mock') return viewMock();
    if ((m = /^#\/mock\/result\/(\d+)$/.exec(hash))) {
      var t = Number(m[1]);
      var result = store.mockResults().filter(function (r) { return r.t === t; })[0];
      return result ? viewMockResult(result) : null;
    }
    if (hash === '#/review') return viewReview();
    if (hash === '#/settings') return viewSettings();
    return null;
  }

  function render() {
    if (cleanup) {
      cleanup();
      cleanup = null;
    }
    var view = resolve(location.hash);
    if (!view) {
      // 不明なルート・存在しない章は章一覧へ戻す
      if (location.hash !== '#/') {
        location.replace('#/');
        return;
      }
      view = viewHome();
    }
    cleanup = view.cleanup || null;
    clear(app);
    app.appendChild(view.node);
    document.title = (view.title ? view.title + ' | ' : '') + 'AWS SAA 試験対策';
    document.querySelectorAll('.site-nav a').forEach(function (a) {
      if (a.getAttribute('data-nav') === view.nav) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  applyTheme();
  if (window.matchMedia) {
    var media = window.matchMedia('(prefers-color-scheme: dark)');
    if (media.addEventListener) media.addEventListener('change', applyTheme);
  }
  window.addEventListener('hashchange', render);
  render();
})();
