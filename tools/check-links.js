#!/usr/bin/env node
/* 参照リンク（章の refs と各問題の ref）が実在するページかを確認する。ネットワークが必要。
 *   node tools/check-links.js [章番号…]
 * docs.aws.amazon.com は存在しないページでも 200 を返し、ガイドの先頭へ転送するページを
 * 返すので、本文に meta refresh が含まれる場合も「存在しない」とみなす。 */
'use strict';
const path = require('node:path');
const { execFile } = require('node:child_process');
const { loadChapters } = require('./validate.js');

function fetchPage(url) {
  // curl はこの環境のプロキシ設定をそのまま使える
  return new Promise((resolve) => {
    execFile('curl', ['-sS', '-L', '--max-time', '30', '-w', '\n%{http_code}', url.split('#')[0]],
      { maxBuffer: 32 * 1024 * 1024 }, (err, stdout) => {
        if (err) return resolve({ status: 0, body: '', error: String(err.message).split('\n')[0] });
        const cut = stdout.lastIndexOf('\n');
        resolve({ status: Number(stdout.slice(cut + 1)), body: stdout.slice(0, cut) });
      });
  });
}

async function check(url) {
  const res = await fetchPage(url);
  if (res.status !== 200) return 'HTTP ' + res.status + (res.error ? '（' + res.error + '）' : '');
  if (/http-equiv="refresh"/i.test(res.body.slice(0, 4000))) return 'ページが存在しない（ガイドの先頭へ転送される）';
  return null;
}

async function main() {
  const only = process.argv.slice(2).map(Number).filter(Boolean);
  const chapters = loadChapters(path.join(__dirname, '..', 'content'), only);
  const uses = new Map(); // url → 使っている場所
  for (const ch of chapters) {
    ch.refs.forEach((r) => uses.set(r.url, (uses.get(r.url) || []).concat('第' + ch.id + '章 refs')));
    ch.questions.forEach((q) => { if (q.ref) uses.set(q.ref.url, (uses.get(q.ref.url) || []).concat(q.id)); });
  }
  const urls = [...uses.keys()];
  const failures = [];
  let next = 0;
  async function worker() {
    while (next < urls.length) {
      const url = urls[next++];
      const problem = await check(url);
      if (problem) failures.push({ url, problem });
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  console.log('確認したリンク: ' + urls.length + ' 件 / 問題あり: ' + failures.length + ' 件');
  failures.forEach((f) => console.log('NG  ' + f.url + '\n    ' + f.problem + '\n    使用箇所: ' + uses.get(f.url).join(', ')));
  process.exit(failures.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
