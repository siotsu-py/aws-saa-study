#!/usr/bin/env node
/* 章の図を PNG に書き出す（著者が文字の重なり・はみ出しを目で確認するため）。
 *   node tools/preview.js <章番号> <出力ディレクトリ> [--dark]
 * 各図につき figN-wide.png（PC 幅）と figN-narrow.png（スマホ幅 360px）を出力する。 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { loadChapters } = require('./validate.js');

async function main() {
  const args = process.argv.slice(2);
  const dark = args.includes('--dark');
  const [idArg, outArg] = args.filter((a) => !a.startsWith('--'));
  const id = Number(idArg);
  if (!id || !outArg) {
    console.error('使い方: node tools/preview.js <章番号> <出力ディレクトリ> [--dark]');
    process.exit(1);
  }
  const root = path.join(__dirname, '..');
  const chapter = loadChapters(path.join(root, 'content'), [id]).find((c) => c.id === id);
  if (!chapter) {
    console.error('第' + id + '章が見つかりません');
    process.exit(1);
  }
  const outDir = path.resolve(outArg);
  fs.mkdirSync(outDir, { recursive: true });

  // 矢印の定義は index.html と同じものを使う
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const defs = (indexHtml.match(/<svg id="shared-defs"[\s\S]*?<\/svg>/) || [''])[0];
  const body = chapter.sections.map((s) => '<h2>' + s.title + '</h2>' + s.html).join('\n')
    .replace(/(<figure class="fig">)(<svg[\s\S]*?<\/svg>)/g, '$1<div class="fig-scroll">$2</div>');
  const html = '<!DOCTYPE html><html lang="ja"' + (dark ? ' data-theme="dark"' : '') + '><head><meta charset="utf-8">' +
    '<link rel="stylesheet" href="' + pathToFileURL(path.join(root, 'css', 'style.css')).href + '"></head>' +
    '<body style="padding:16px">' + defs + '<article class="prose">' + body + '</article></body></html>';
  const pagePath = path.join(outDir, 'preview-ch' + String(id).padStart(2, '0') + '.html');
  fs.writeFileSync(pagePath, html);

  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    for (const [label, width] of [['wide', 800], ['narrow', 360]]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: label === 'wide' ? 1.5 : 2 });
      await page.goto(pathToFileURL(pagePath).href);
      const figures = page.locator('figure.fig');
      const count = await figures.count();
      for (let i = 0; i < count; i++) {
        const file = path.join(outDir, 'fig' + (i + 1) + '-' + label + '.png');
        await figures.nth(i).screenshot({ path: file });
        if (label === 'wide') console.log(file);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
