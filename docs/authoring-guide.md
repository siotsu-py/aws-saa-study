# 章の書き方

`content/chNN.js` を 1 章 1 ファイルで書く。見本は `content/ch01.js`。
試験範囲の根拠は SAA-C03 試験ガイド v1.1（2026-10-29 改訂）。

- 試験ガイド: https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html
- 範囲内サービス: https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.html

## 読者と目的

AWS を少し触ったことがある日本語話者が、独学で SAA に合格するためのテキスト。
サービスの機能一覧ではなく、**「この要件ならこのサービス・この構成」と選べる判断基準**を身につけさせる。

## データ形式

```js
SAA.register({
  id: 3,
  title: 'VPCとネットワーク接続',   // tools/validate.js の TITLES と一致
  summary: '1〜2文の概要',
  tasks: ['1.2', '3.4', '4.4'],      // 対応する試験ガイドのタスク番号
  sections: [
    { id: 's1', title: '節タイトル', html: `<p>…</p>` }
  ],
  refs: [
    { title: 'Amazon VPC とは', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/what-is-amazon-vpc.html' }
  ],
  questions: [ /* 15 問。後述 */ ]
});
```

- `html` はテンプレートリテラル（バッククォート）で書く。本文中にバッククォートと `${` を使わない。
- 文字コードは UTF-8。`<` `>` `&` を文字として書くときは `&lt;` `&gt;` `&amp;`。

## 本文

### 使える要素

`p` `ul` `ol` `li` `dl` `dt` `dd` `table` `thead` `tbody` `tr` `th` `td` `strong` `em` `code` `br` `h3` `h4`、
`<span class="k">`（赤シート語句）、`<div class="point">`（試験のポイント）、`<div class="note">`（補足）、`<figure class="fig">`（図）。

- 節の見出し（h2）はアプリが `title` から作る。節の中の小見出しは `h3`。
- `<p>` の中に `ul` `table` `div` `figure` を入れない。
- リンク（`a`）は本文に書かない。出典は `refs` にまとめる。

### 書き方

1. 節の冒頭で「何を解決するサービス／機能か」を 1〜2 文で言い切る。
2. 似たサービス・選択肢の比較は**表**にする（S3 ストレージクラス、ELB の種類、DR 戦略など）。
3. 節の最後に `<div class="point"><h4>試験のポイント</h4><ul>…</ul></div>` を置き、
   「〜という要件が出たら〜を選ぶ」という形で判断基準を 3〜6 個まとめる。
4. 1 段落は 2〜4 文。箇条書きを多用しすぎず、理由は文章で説明する。
5. 分量は 1 章あたり本文 8,000〜12,000 字、5〜8 節、図 4〜6 個が目安（最低ラインは検証ツールが強制）。
6. 「です・ます」調。サービス名は試験ガイドの表記（Amazon Quick、Amazon SageMaker AI、AWS IAM Identity Center、
   AWS DMS、Amazon SNS など）。旧称を知っている読者のために、初出で「（旧称 …）」と添えてよい。
7. 範囲外サービス（Lightsail、CodeBuild/CodeDeploy/CodeCommit、CDK、IoT 全般、MWAA、Elemental 系など）は主題にしない。
8. 料金の具体的な金額は書かない（変わるため）。「〜より安い」「〜に課金される」という関係だけを書く。

### 赤シート語句 `<span class="k">`

赤シートをオンにすると赤い帯で隠れ、タップで 1 つずつ開く。暗記カードとして機能するように選ぶ。

- 隠すのは**答えとして問える語**: サービス名、機能名、数値・上限、選択の決め手になるキーワード。
- 文脈から答えを思い出せる文にする。「<span class="k">S3</span>は便利です」のような、手がかりのない文は不可。
  良い例: 「プライベートサブネットからインターネットへの**アウトバウンド通信だけ**を許可するには `<span class="k">NAT ゲートウェイ</span>` を使う」
- 1 文に 1〜2 個まで。同じ語を何度も隠さない。入れ子にしない。
- 表のセルにも使える（比較表の決め手の値を隠すと効果的）。
- 1 章 60〜100 個が目安（最低 40 個）。

## 図

```html
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="図が伝える内容の説明文">
  <rect class="zone" x="20" y="20" width="680" height="260" rx="8"/>
  <text class="t-b" x="36" y="44">VPC 10.0.0.0/16</text>
  <rect class="b-g" x="60" y="80" width="200" height="70" rx="6"/>
  <text class="t" x="160" y="120" text-anchor="middle">パブリックサブネット</text>
  <line class="ln" x1="260" y1="115" x2="380" y2="115" marker-end="url(#arr)"/>
</svg><figcaption>図3-1 VPC とサブネットの構成</figcaption></figure>
```

### 規約（検証ツールが強制）

- `viewBox` は `0 0 720 高さ`。`role="img"` と `aria-label` を付ける。`figcaption` は「図N-M 説明」（N は章番号）。
- 色を直接書かない（`fill="#…"`、`stroke="…"`、`style=`、`font-size=` は不可。`fill="none"` だけ可）。
- 図形（`rect` `circle` `ellipse` `line` `polyline` `polygon` `path` `text`）には必ず次のクラスを付ける:

| クラス | 用途 |
|---|---|
| `b` | 中立の箱（ユーザー、オンプレミス、一般的な要素） |
| `b-o` | オレンジ。主役の AWS サービス、強調 |
| `b-b` | 青。ネットワーク・コンピューティング |
| `b-g` | 緑。ストレージ、許可・正常・パブリック |
| `b-p` | 紫。セキュリティ・データベース・分析 |
| `b-r` | 赤。拒否・障害・危険 |
| `zone` | 破線の枠（リージョン、AZ、VPC、アカウントなどの境界） |
| `ln` / `ln-d` | 実線 / 破線。矢印は `marker-end="url(#arr)"`（両矢印は `marker-start` も） |
| `t` / `t-s` / `t-b` | 本文 13px / 補足 11px（薄い色）/ 見出し 14px 太字 |

- 使える SVG 要素は `g` `rect` `circle` `ellipse` `line` `polyline` `polygon` `path` `text` `tspan` `title` だけ。`defs` や画像は使わない。

### 描き方

- **1 図 1 メッセージ**。構成図、データの流れ、比較、判断フローのどれかに絞る。箱は 12 個以内。
- 文字幅の見積もり: 全角 1 文字 ≒ 13px（`t`）/ 14px（`t-b`）/ 11px（`t-s`）、半角はその約 0.6 倍。
  **箱の幅 ≥ 文字数 × 文字幅 + 24px**。入らないときは 2 行に分けるか箱を広げる。
- 箱の中の文字は `text-anchor="middle"` で箱の中央に置く（x = 箱の x + 幅/2、y = 箱の y + 高さ/2 + 5）。
- 矢印は箱の縁から縁へ引く。矢印の上に説明を置くときは線から 6px 以上離す。線と文字、文字と文字を重ねない。
- スマホでは図が約 600px 幅に縮むので、`t-s` を多用しない。右端・下端に 12px 以上の余白を残す。
- 書いたら必ず `node tools/preview.js N <出力先>` で PNG にして **Read ツールで目視**し、重なり・はみ出し・読みにくさを直す。

## 練習問題

1 章 15 問。分野（`domain`）ごとの問題数は `tools/validate.js` の `QUOTA` のとおり。`multi` は 3〜4 問、残りは `single`。

```js
{
  id: 'c03-q01',
  domain: 1,                      // 1=セキュア 2=レジリエント 3=高パフォーマンス 4=コスト最適化
  type: 'single',                 // single: 選択肢 4・正解 1 / multi: 選択肢 5〜6・正解 2〜3
  text: 'シナリオ…最も適切な解決策はどれですか。',
  choices: ['…', '…', '…', '…'],
  answer: [2],                    // 正解の添字（0 始まり）
  explanation: '決め手になる要件と、正解がそれを満たす理由。',
  choiceNotes: ['…', '…', '…', '…'],   // 選択肢ごとの正誤理由（choices と同じ順・同じ数）
  ref: { title: 'ページ名', url: 'https://docs.aws.amazon.com/ja_jp/…' }
}
```

### 品質基準

- **本番と同じ形式**: 3〜5 文のシナリオ（会社の状況・現在の構成・要件・制約）＋設問。
  設問は「最も〜な解決策はどれですか」「どの方法が要件を満たしますか」の形。知識を直接問う一問一答にしない。
- **決め手を問題文に入れる**: 「運用負荷を最小に」「最もコスト効率よく」「アプリケーションの変更なしで」「RPO 数秒」
  「数ミリ秒の遅延」など、正解を 1 つに絞る要件を必ず書く。決め手がなければ複数の選択肢が正解になりうる。
- **正解は 1 つに定まる**: 公式ドキュメントの記述で正誤を説明できること。意見が分かれる問いは作らない。
- **誤答は「惜しい」ものにする**: 実在するサービス・機能を使い、技術的には動くが要件を 1 つ満たさない、
  またはサービスの用途を取り違えている選択肢にする。架空の機能や明らかに無関係な選択肢は使わない。
- 選択肢の長さと書き方をそろえる（正解だけ長い・詳しい、を避ける）。
- `domain` は問いの主眼で決める（同じ S3 の問題でも、暗号化を問えば 1、ライフサイクルで費用を下げるなら 4）。
- `text` `choices` `explanation` `choiceNotes` は**プレーンテキスト**（タグを書かない、`<` を使わない）。
- 選択肢は表示のたびに並べ替えられる。解説では「選択肢A」「1番目」のように位置で呼ばず、内容で呼ぶ。
  「上記のすべて」「AとBの両方」のような選択肢も作らない。
- `multi` の問題文は「（2つ選択）」または「（3つ選択）」で終える。
- `choiceNotes` は、正解には「なぜ満たすか」、誤答には「どの要件を満たさないか／何のためのサービスか」を 1〜2 文で書く。
- 本文で説明していない知識を正解の前提にしない。章の主要トピックをまんべんなく出題する。
- **自作すること**。実際の試験問題や市販・ネット上の問題集の文章を写さない・言い換えない。

## 事実確認

AWS の仕様（数値・上限・機能の有無・サービス名）は、書く前に公式ドキュメントで確認する。記憶だけで書かない。

```bash
node tools/fetch-doc.js https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html            # 本文全体
node tools/fetch-doc.js https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html quota Gbps  # 語を含む行の前後だけ
```

- この環境から読めるのは `docs.aws.amazon.com` と `aws.amazon.com`。事実確認は英語版（`/ja_jp/` なし）で行う。
- 存在しない URL でも HTTP 200 が返る（ガイドの先頭へ転送する小さなページ）。`fetch-doc.js` は「このページは存在しません」と表示する。
- 記憶と違うことがある（例: SQS の最大メッセージサイズは 256 KB ではなく 1 MiB になっている）。**数値は必ず現在のページで確認する。**
- 確認できなかった数値・上限は書かない。
- `refs` と問題の `ref` には、実際に読んだページを載せる。読者向けなので日本語版（`https://docs.aws.amazon.com/ja_jp/…`）の URL にする。

## 書き終えたら

```bash
node tools/validate.js N                 # 違反 0 件になるまで直す
node tools/preview.js N <出力ディレクトリ>   # 全図を Read ツールで目視する
node tools/check-links.js N              # 全リンクが実在することを確認する
```
