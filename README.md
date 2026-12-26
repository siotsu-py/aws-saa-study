# AWS SAA 試験対策

AWS Certified Solutions Architect - Associate（SAA-C03）を独学で学ぶための、日本語の学習アプリです。
インストールは不要で、ブラウザで `index.html` を開くだけで動きます。

> AWS 非公式の学習用アプリです。Amazon Web Services, Inc. とは関係がありません。
> 問題はすべて独自に作成したもので、実際の試験問題ではありません。

## できること

- **図解テキスト**: 試験範囲を 12 章に分け、構成図・比較表・「試験のポイント」で解説します。
- **赤シート**: テキスト画面の「赤シート」ボタンで重要語句を隠します。隠れた語句はタップで 1 つずつ開きます。
- **練習問題**: 各章 15 問、計 180 問。本番と同じシナリオ形式（単一選択・複数選択）で、選択肢ごとに正誤の理由を解説します。
- **模擬試験**: 65 問・130 分。試験ガイドの配点（30 / 26 / 24 / 20%）どおりに 20 / 17 / 15 / 13 問を出題し、分野別の正答率を表示します。
- **復習**: 間違えた問題だけを出題します。正解すると復習リストから外れます。
- **学習記録**: 回答履歴・読了・模擬試験の結果をブラウザ（localStorage）に保存します。端末間の同期はありません。

## 使い方

### ブラウザで開く（PC・iPad・スマホ）

https://siotsu-py.github.io/aws-saa-study/

iPad や iPhone では、Safari の共有メニューから「ホーム画面に追加」を選ぶと、アプリのように開けます。
学習記録は端末のブラウザごとに保存され、端末間では共有されません。

### 手元で開く

このリポジトリをダウンロード（または clone）して、`index.html` をブラウザで開きます。

## 章立て

| 章 | タイトル | 主な内容 |
|---|---|---|
| 1 | 試験概要とAWSの基礎 | 試験形式、リージョン／AZ、責任共有モデル、Well-Architected |
| 2 | IAMとマルチアカウント管理 | IAM、STS、IAM Identity Center、Organizations、Control Tower |
| 3 | VPCとネットワーク接続 | サブネット、NAT、セキュリティグループ、VPC エンドポイント、Transit Gateway、VPN、Direct Connect |
| 4 | コンピューティング | EC2、購入オプション、Auto Scaling、ELB |
| 5 | ストレージ | S3、EBS、EFS、FSx、Storage Gateway |
| 6 | データベース | RDS、Aurora、DynamoDB、ElastiCache、Redshift |
| 7 | DNSとコンテンツ配信 | Route 53、CloudFront、Global Accelerator |
| 8 | 疎結合・サーバーレス・コンテナ | SQS、SNS、EventBridge、Step Functions、Lambda、API Gateway、ECS／EKS |
| 9 | セキュリティとデータ保護 | KMS、ACM、Secrets Manager、WAF、Shield、GuardDuty、Cognito |
| 10 | 高可用性と災害対策 | RTO／RPO、DR の 4 戦略、マルチリージョン、AWS Backup |
| 11 | データ分析・移行・転送 | Kinesis、Glue、Athena、DMS、DataSync、Snow ファミリー |
| 12 | 運用管理とコスト最適化 | CloudWatch、CloudTrail、Config、CloudFormation、Cost Explorer、Budgets |

## 試験情報の出典

- 試験範囲: [SAA-C03 試験ガイド](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html) v1.1（2026 年 10 月 29 日改訂）
- 試験形式（65 問・130 分）: [AWS 認定ページ](https://aws.amazon.com/jp/certification/certified-solutions-architect-associate/)
- 各章の内容は AWS 公式ドキュメントを参照して作成し、章末に参照先を載せています（2026 年 12 月時点）。

AWS のサービスは頻繁に更新されます。受験前に、公式の試験ガイドと各サービスのドキュメントで最新の情報を確認してください。
模擬試験の換算スコア（`100 + 正答率 × 900`）は目安であり、実際の採点方式とは異なります。

## 開発

実行時の依存ライブラリはありません。テストと検証ツールに Node.js 22 以降、画面のテストに Playwright を使います。

```bash
npm test                              # ロジック・章データの検証・画面の通しテスト
node tools/validate.js [章番号…]       # 章データの形式を検証する
node tools/preview.js 3 /tmp/figs      # 第 3 章の図を PNG に書き出す
node tools/check-links.js [章番号…]    # 参照リンクが実在するか確認する（ネットワークが必要）
node tools/fetch-doc.js <URL> [検索語] # 公式ドキュメントの本文を読む
```

| 場所 | 内容 |
|---|---|
| `index.html` `css/` `js/` | アプリ本体（`logic.js` 採点と出題、`store.js` 学習記録、`app.js` 画面） |
| `content/chNN.js` | 章データ（本文・図・問題） |
| `tools/` | 検証・図の確認・リンク確認 |
| `tests/` | テスト |
| `docs/authoring-guide.md` | 章の書き方（データ形式、図の規約、問題の品質基準） |
