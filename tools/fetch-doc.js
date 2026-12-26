#!/usr/bin/env node
/* AWS 公式ドキュメントのページ本文をテキストで表示する（事実確認用）。
 *   node tools/fetch-doc.js <URL> [検索語…]
 * 検索語を付けると、その語を含む行の前後だけを表示する。 */
'use strict';
const { execFileSync } = require('node:child_process');

const [url, ...terms] = process.argv.slice(2);
if (!url) {
  console.error('使い方: node tools/fetch-doc.js <URL> [検索語…]');
  process.exit(1);
}
const html = execFileSync('curl', ['-sS', '-L', '--max-time', '40', url.split('#')[0]], { maxBuffer: 64 * 1024 * 1024 }).toString('utf8');
if (/http-equiv="refresh"/i.test(html.slice(0, 4000)) || html.length < 3000) {
  console.error('このページは存在しません（URL を確認してください）: ' + url);
  process.exit(1);
}
const main = (html.match(/<div id="main-col-body">([\s\S]*?)<div id="js_error_message"/) || html.match(/<main[\s\S]*<\/main>/) || [html])[0];
const text = main
  .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<awsdocs-[\s\S]*?>/g, '')
  .replace(/<\/(p|li|h\d|tr|div|dt|dd|table)>/g, '\n')
  .replace(/<\/t[dh]>/g, ' | ')
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&')
  .split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);

if (terms.length === 0) {
  console.log(text.join('\n'));
} else {
  const re = new RegExp(terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');
  const keep = new Set();
  text.forEach((line, i) => { if (re.test(line)) for (let j = i - 1; j <= i + 2; j++) keep.add(j); });
  let prev = -2;
  [...keep].filter((i) => i >= 0 && i < text.length).sort((a, b) => a - b).forEach((i) => {
    if (i !== prev + 1) console.log('---');
    console.log(text[i]);
    prev = i;
  });
  if (keep.size === 0) console.log('（一致する行はありません）');
}
