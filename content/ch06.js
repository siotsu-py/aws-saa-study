SAA.register({
  id: 6,
  title: 'データベース',
  summary: '要件からデータベースを選ぶ判断基準を軸に、Amazon RDS と Aurora の可用性・読み取りのスケール・バックアップ、DynamoDB のキーとキャパシティ、ElastiCache によるキャッシュ、Redshift と目的別データベース、そしてデータベースのコスト最適化を学びます。',
  tasks: ['2.1', '2.2', '3.3', '4.3'],
  sections: [
    {
      id: 's1',
      title: 'データベースの選び方',
      html: `
<p>AWS には、データの形と使い方に合わせて設計された複数のデータベースサービスがあります。1 つのデータベースですべてをまかなうのではなく、要件ごとに最適なものを選ぶ<strong>目的別データベース</strong>という考え方が基本です。SAA では「この要件ならどのデータベースか」を選ぶ問題が繰り返し出るので、まず全体の地図を頭に入れます。</p>

<h3>リレーショナルと非リレーショナル</h3>
<p><span class="k">リレーショナルデータベース</span>は、データを行と列の表で持ち、SQL で複数の表を結合して検索できます。スキーマをあらかじめ決め、複数の更新をまとめて確定するトランザクションで整合性を保つので、受注・在庫・会計のような業務データに向いています。AWS では Amazon RDS と Amazon Aurora が該当します。</p>
<p><span class="k">非リレーショナルデータベース（NoSQL）</span>は、表の結合や固定のスキーマを前提にせず、キーバリュー、ドキュメント、グラフなど用途に特化したデータモデルを使います。結合などの機能を絞る代わりに、サーバーを横に増やして大量のアクセスをさばきやすいのが特徴です。代表は Amazon DynamoDB です。</p>

<h3>アクセスパターンで考える</h3>
<p>同じデータベースでも、読み取りと書き込みのどちらが多いか、1 件ずつ処理するのか大量に集計するのかで、打ち手が変わります。</p>
<ul>
<li><strong>読み取り中心</strong>: リードレプリカで読み取りを分散するか、<span class="k">キャッシュ</span>（ElastiCache、DAX）に結果を載せて、主データベースに届く問い合わせを減らします。</li>
<li><strong>書き込み中心</strong>: リードレプリカやキャッシュを足しても、書き込みは軽くなりません。DB インスタンスのクラスやストレージの I/O 性能を上げるか、書き込みを多数のパーティションに分散できる DynamoDB を選びます。</li>
<li><strong>分析（集計）中心</strong>: 大量の行をまとめて集計する問い合わせは、業務用のデータベースではなく、列指向の<span class="k">データウェアハウス</span>（Amazon Redshift）で実行します。</li>
</ul>
<p>日々の取引を 1 件ずつ素早く処理する使い方を OLTP、蓄積したデータを横断的に集計する使い方を OLAP と呼びます。RDS・Aurora・DynamoDB は OLTP、Redshift は OLAP のためのサービスです。</p>

<h3>要件とサービスの対応</h3>
<table>
<thead><tr><th>要件・問題文のキーワード</th><th>選ぶサービス</th><th>種類</th></tr></thead>
<tbody>
<tr><td>SQL、結合、トランザクション。既存の MySQL・PostgreSQL・Oracle・SQL Server を移したい</td><th><span class="k">Amazon RDS</span></th><td>リレーショナル</td></tr>
<tr><td>MySQL／PostgreSQL 互換で、より高い可用性、読み取りのスケール、グローバル展開、サーバーレス</td><th><span class="k">Amazon Aurora</span></th><td>リレーショナル</td></tr>
<tr><td>キーを指定した単純な読み書きを、規模によらず 1 桁ミリ秒で。サーバーレス</td><th><span class="k">Amazon DynamoDB</span></th><td>キーバリュー</td></tr>
<tr><td>データベースの手前に置くキャッシュ、セッションの保存、ランキング</td><th><span class="k">Amazon ElastiCache</span></th><td>インメモリ</td></tr>
<tr><td>大量のデータに対する複雑な集計、BI ツールからの分析</td><th><span class="k">Amazon Redshift</span></th><td>データウェアハウス（列指向）</td></tr>
<tr><td>MongoDB と互換</td><th>Amazon DocumentDB</th><td>ドキュメント</td></tr>
<tr><td>人や物の「つながり」をたどる（SNS、不正検知、レコメンド）</td><th>Amazon Neptune</th><td>グラフ</td></tr>
<tr><td>Apache Cassandra と互換</td><th>Amazon Keyspaces</th><td>ワイドカラム</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 276" role="img" aria-label="データの形と使い方からデータベースサービスを選ぶ地図。リレーショナルは RDS と Aurora、キーバリューは DynamoDB、インメモリは ElastiCache、データウェアハウスは Redshift、ドキュメントは DocumentDB、グラフは Neptune、ワイドカラムは Keyspaces">
  <text class="t-b" x="22" y="28">データの形と使い方からサービスを選ぶ</text>
  <rect class="b-p" x="22" y="44" width="160" height="92" rx="6"/>
  <text class="t-s" x="102" y="68" text-anchor="middle">リレーショナル</text>
  <text class="t-b" x="102" y="94" text-anchor="middle">RDS・Aurora</text>
  <text class="t-s" x="102" y="118" text-anchor="middle">結合・トランザクション</text>
  <rect class="b-o" x="194" y="44" width="160" height="92" rx="6"/>
  <text class="t-s" x="274" y="68" text-anchor="middle">キーバリュー</text>
  <text class="t-b" x="274" y="94" text-anchor="middle">DynamoDB</text>
  <text class="t-s" x="274" y="118" text-anchor="middle">大規模・1 桁ミリ秒</text>
  <rect class="b-g" x="366" y="44" width="160" height="92" rx="6"/>
  <text class="t-s" x="446" y="68" text-anchor="middle">インメモリ</text>
  <text class="t-b" x="446" y="94" text-anchor="middle">ElastiCache</text>
  <text class="t-s" x="446" y="118" text-anchor="middle">キャッシュ・セッション</text>
  <rect class="b-b" x="538" y="44" width="160" height="92" rx="6"/>
  <text class="t-s" x="618" y="68" text-anchor="middle">データウェアハウス</text>
  <text class="t-b" x="618" y="94" text-anchor="middle">Redshift</text>
  <text class="t-s" x="618" y="118" text-anchor="middle">列指向・集計と分析</text>
  <rect class="b" x="22" y="160" width="160" height="92" rx="6"/>
  <text class="t-s" x="102" y="184" text-anchor="middle">ドキュメント</text>
  <text class="t-b" x="102" y="210" text-anchor="middle">DocumentDB</text>
  <text class="t-s" x="102" y="234" text-anchor="middle">MongoDB 互換</text>
  <rect class="b" x="194" y="160" width="160" height="92" rx="6"/>
  <text class="t-s" x="274" y="184" text-anchor="middle">グラフ</text>
  <text class="t-b" x="274" y="210" text-anchor="middle">Neptune</text>
  <text class="t-s" x="274" y="234" text-anchor="middle">つながりをたどる</text>
  <rect class="b" x="366" y="160" width="160" height="92" rx="6"/>
  <text class="t-s" x="446" y="184" text-anchor="middle">ワイドカラム</text>
  <text class="t-b" x="446" y="210" text-anchor="middle">Keyspaces</text>
  <text class="t-s" x="446" y="234" text-anchor="middle">Cassandra 互換</text>
  <text class="t" x="618" y="200" text-anchor="middle">下段は、互換性や</text>
  <text class="t" x="618" y="222" text-anchor="middle">データの形で選ぶ</text>
</svg><figcaption>図6-1 データの形・使い方とデータベースサービスの対応</figcaption></figure>
<p>どのサービスも AWS が運用するマネージドサービスです。「EC2 にデータベースを自分で導入する」選択肢は、パッチ適用・バックアップ・冗長化をすべて自分で担うことになるので、「運用負荷を最小に」という要件があれば外れます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>SQL・結合・トランザクション → RDS／Aurora。キーによる単純なアクセスを大規模・低遅延で → DynamoDB。</li>
<li>読み取りが多い → リードレプリカかキャッシュ。書き込みが多いという問題に、リードレプリカは効かない。</li>
<li>集計・分析・BI → Redshift。業務用の RDS を大きくする案は外れやすい。</li>
<li>「MongoDB」→ DocumentDB、「グラフ・つながり」→ Neptune、「Cassandra」→ Keyspaces と、キーワードで対応づける。</li>
<li>「運用負荷を最小に」→ EC2 上の自己管理ではなく、マネージドのデータベースを選ぶ。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'Amazon RDS: マルチ AZ とリードレプリカ',
      html: `
<p>Amazon RDS は、リレーショナルデータベースの構築、パッチ適用、バックアップ、障害の検出と復旧を AWS が代行するマネージドサービスです。利用者は使い慣れたエンジンをそのまま使いながら、OS とデータベースソフトウェアの保守から解放されます。</p>

<h3>対応エンジン</h3>
<p>RDS で選べるエンジンは、<span class="k">MySQL</span>、MariaDB、<span class="k">PostgreSQL</span>、Oracle Database、Microsoft SQL Server、IBM Db2 の 6 種類です（Aurora は別の節で扱います）。エンジンは、既存のアプリケーションが使っているものに合わせるのが基本です。同じエンジンへ移す<strong>同種移行</strong>ならアプリケーションの変更は小さく、別のエンジンへ移す<strong>異種移行</strong>ではスキーマや SQL の変換が必要になります。移行に使う <span class="k">AWS DMS</span>（AWS Database Migration Service）と Schema Conversion は第 11 章で扱います。</p>

<h3>マルチ AZ 配置: 可用性を高める</h3>
<p><span class="k">マルチ AZ 配置</span>は、別のアベイラビリティーゾーンに複製を持ち、障害時に<strong>自動でフェイルオーバー</strong>する構成です。2 つの方式があります。</p>
<table>
<thead><tr><th>項目</th><th>マルチ AZ DB インスタンス配置</th><th>マルチ AZ DB クラスター配置</th></tr></thead>
<tbody>
<tr><th>構成</th><td>プライマリ＋スタンバイ 1 つ（2 つの AZ）</td><td>ライター 1 つ＋リーダー 2 つ（3 つの AZ）</td></tr>
<tr><th>レプリケーション</th><td><span class="k">同期</span></td><td>準同期</td></tr>
<tr><th>複製先での読み取り</th><td><span class="k">できない</span>（待機専用）</td><td>できる（リーダーが読み取りを処理）</td></tr>
<tr><th>フェイルオーバーの目安</th><td>通常 <span class="k">60〜120 秒</span></td><td>通常 35 秒未満</td></tr>
</tbody>
</table>
<p>DB インスタンス配置では、プライマリへの書き込みが別の AZ のスタンバイへ同期的に複製されるので、フェイルオーバーしてもコミット済みのデータは失われません。フェイルオーバーでは、DB インスタンスの<span class="k">エンドポイント（DNS 名）</span>の向き先がスタンバイに切り替わります。アプリケーションは接続先の設定を変えずに、再接続するだけで済みます。ただし、このスタンバイは待機専用で、読み取りには使えません。</p>
<p>DB クラスター配置は MySQL と PostgreSQL で使える方式です。2 つのリーダー DB インスタンスが読み取りも処理し、フェイルオーバーも速くなります。</p>

<h3>リードレプリカ: 読み取りをスケールする</h3>
<p><span class="k">リードレプリカ</span>は、元の DB インスタンスの変更を<span class="k">非同期</span>で受け取る、読み取り専用のコピーです。集計やレポートなどの読み取りをリードレプリカへ向けることで、プライマリの負荷を下げられます。非同期なので、レプリカのデータはプライマリよりわずかに遅れることがあります。</p>
<ul>
<li>同じ AZ、別の AZ、<span class="k">別のリージョン</span>に作成できます。別リージョンのレプリカは、遠隔地のユーザーの読み取りを速くし、災害対策にも使えます。</li>
<li>リードレプリカは<span class="k">昇格</span>させて、独立した読み書き可能な DB インスタンスにできます。昇格は自動では行われず、非同期のため直前の変更が反映されていない可能性があります。</li>
</ul>

<h3>マルチ AZ とリードレプリカの違い</h3>
<p>どちらも「複製を持つ」機能ですが、目的が違います。試験では、この 2 つを取り違えた選択肢が誤答としてよく使われます。</p>
<table>
<thead><tr><th>項目</th><th>マルチ AZ 配置（DB インスタンス）</th><th>リードレプリカ</th></tr></thead>
<tbody>
<tr><th>目的</th><td><span class="k">可用性</span>（障害への備え）</td><td><span class="k">読み取り性能</span>のスケール</td></tr>
<tr><th>レプリケーション</th><td>同期</td><td>非同期</td></tr>
<tr><th>複製先での読み取り</th><td>できない</td><td>できる</td></tr>
<tr><th>障害時</th><td>自動でフェイルオーバー（エンドポイントは同じ）</td><td>手動で昇格（エンドポイントは別）</td></tr>
<tr><th>配置先</th><td>同じリージョンの別の AZ</td><td>同じリージョン、または別のリージョン</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 266" role="img" aria-label="左はマルチ AZ 配置。プライマリから別のアベイラビリティーゾーンのスタンバイへ同期で複製し、障害時は自動でフェイルオーバーするが、スタンバイは読み取りに使えない。右はリードレプリカ。プライマリから非同期で複製し、読み取り専用の処理を受け持つ。昇格は手動">
  <text class="t-b" x="185" y="30" text-anchor="middle">マルチ AZ 配置: 可用性</text>
  <rect class="b" x="30" y="48" width="120" height="36" rx="6"/>
  <text class="t" x="90" y="71" text-anchor="middle">読み書き</text>
  <line class="ln" x1="90" y1="84" x2="90" y2="124" marker-end="url(#arr)"/>
  <rect class="b-p" x="30" y="128" width="120" height="60" rx="6"/>
  <text class="t" x="90" y="153" text-anchor="middle">プライマリ</text>
  <text class="t-s" x="90" y="174" text-anchor="middle">AZ-a</text>
  <line class="ln" x1="150" y1="158" x2="216" y2="158" marker-end="url(#arr)"/>
  <text class="t" x="184" y="148" text-anchor="middle">同期</text>
  <rect class="b" x="220" y="128" width="120" height="60" rx="6"/>
  <text class="t" x="280" y="153" text-anchor="middle">スタンバイ</text>
  <text class="t-s" x="280" y="174" text-anchor="middle">AZ-c</text>
  <text class="t-s" x="280" y="208" text-anchor="middle">読み取りには使えない</text>
  <text class="t" x="185" y="244" text-anchor="middle">障害時は自動でフェイルオーバー</text>
  <line class="ln-d" x1="360" y1="16" x2="360" y2="254"/>
  <text class="t-b" x="535" y="30" text-anchor="middle">リードレプリカ: 読み取りの性能</text>
  <rect class="b" x="380" y="48" width="120" height="36" rx="6"/>
  <text class="t" x="440" y="71" text-anchor="middle">読み書き</text>
  <line class="ln" x1="440" y1="84" x2="440" y2="124" marker-end="url(#arr)"/>
  <rect class="b-p" x="380" y="128" width="120" height="60" rx="6"/>
  <text class="t" x="440" y="163" text-anchor="middle">プライマリ</text>
  <line class="ln" x1="500" y1="158" x2="566" y2="158" marker-end="url(#arr)"/>
  <text class="t" x="534" y="148" text-anchor="middle">非同期</text>
  <rect class="b" x="570" y="48" width="120" height="36" rx="6"/>
  <text class="t" x="630" y="71" text-anchor="middle">読み取り専用</text>
  <line class="ln" x1="630" y1="84" x2="630" y2="124" marker-end="url(#arr)"/>
  <rect class="b-g" x="570" y="128" width="120" height="60" rx="6"/>
  <text class="t" x="630" y="163" text-anchor="middle">リードレプリカ</text>
  <text class="t-s" x="630" y="208" text-anchor="middle">別リージョンにも作れる</text>
  <text class="t" x="535" y="244" text-anchor="middle">昇格は手動（わずかな遅れがある）</text>
</svg><figcaption>図6-2 マルチ AZ 配置とリードレプリカの違い</figcaption></figure>
<p>2 つは目的が違うので、併用できます。本番環境では、マルチ AZ 配置で可用性を確保したうえで、読み取りが多ければリードレプリカを追加します。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「AZ 障害でも自動で復旧」「データを失わない」「アプリケーションの変更なし」→ マルチ AZ 配置。</li>
<li>「集計やレポートがプライマリを重くしている」「読み取りを分散したい」→ リードレプリカ。</li>
<li>マルチ AZ DB インスタンス配置のスタンバイは読み取りに使えない。読み取りにも使いたいなら、マルチ AZ DB クラスター配置かリードレプリカ。</li>
<li>リードレプリカは非同期で、昇格は手動。自動フェイルオーバーの手段としては選ばない。</li>
<li>別リージョンで読み取りを速くする、リージョン障害に備える → クロスリージョンリードレプリカ。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: 'Amazon RDS: バックアップ・暗号化・接続管理',
      html: `
<p>この節では、RDS の設計で決め手になりやすい機能をまとめます。バックアップは「どの時点まで戻せるか」を、暗号化と認証は「誰がデータを読めるか」を、RDS Proxy は「大量の接続をどうさばくか」を決めます。</p>

<h3>自動バックアップとスナップショット</h3>
<table>
<thead><tr><th>項目</th><th>自動バックアップ</th><th>手動の DB スナップショット</th></tr></thead>
<tbody>
<tr><th>取得</th><td>バックアップウィンドウでの取得に加え、トランザクションログを自動で保存</td><td>利用者が任意のタイミングで取得</td></tr>
<tr><th>保持</th><td><span class="k">0〜35 日</span>（0 にすると無効）</td><td>削除するまで残る（DB インスタンスを削除しても残る）</td></tr>
<tr><th>復元できる時点</th><td>保持期間内の任意の時点（<span class="k">ポイントインタイムリカバリ</span>）</td><td>スナップショットを取得した時点</td></tr>
<tr><th>主な用途</th><td>誤操作や障害からの復旧</td><td>長期保管、別リージョンへのコピー、別アカウントとの共有</td></tr>
</tbody>
</table>
<p>トランザクションログは 5 分ごとに保存されるので、ポイントインタイムリカバリでは通常、直近およそ 5 分前までの時点に戻せます。重要なのは、どちらの方法でも復元は<span class="k">新しい DB インスタンス</span>の作成になる点です。元の DB インスタンスが上書きされるわけではなく、エンドポイントも変わるので、アプリケーションの接続先を切り替える必要があります。</p>
<p>自動バックアップは保持期間を過ぎると削除されます。35 日を超えて残したいデータは、自動では消えない手動スナップショットで保管します。</p>

<h3>ストレージ</h3>
<p>RDS のストレージは、コストと性能のバランスがよい<span class="k">汎用 SSD</span>（gp2、gp3）と、低遅延で安定した I/O 性能が必要な、I/O の多いワークロード向けの<span class="k">プロビジョンド IOPS SSD</span>（io1、io2 Block Express）から選びます。データ量の増え方が読めない場合は<span class="k">ストレージの自動スケーリング</span>を有効にすると、空き容量が少なくなったときに、指定した上限まで自動で拡張されます。</p>

<h3>保管時の暗号化</h3>
<p>RDS の保管時の暗号化は AWS KMS のキーを使い、ストレージ本体に加えて、ログ、自動バックアップ、スナップショット、リードレプリカも暗号化します（KMS は第 9 章で扱います）。注意が必要なのは、暗号化するかどうかは <span class="k">DB インスタンスの作成時</span>に決まり、既存の DB インスタンスの設定を変更して有効にすることは<strong>できない</strong>という点です。</p>
<p>暗号化されていない DB インスタンスを暗号化するには、<strong>暗号化された新しい DB インスタンスを作って切り替え</strong>ます。代表的な手順は、<span class="k">スナップショット</span>を取得し、暗号化を有効にしてコピーし、そのコピーから復元する方法です。同じリージョンに暗号化したリードレプリカを作り、昇格させる方法もあります。逆に、暗号化された DB インスタンスを暗号化なしに戻すことはできません。</p>

<h3>IAM データベース認証</h3>
<p><span class="k">IAM データベース認証</span>を使うと、データベースのパスワードの代わりに、IAM の認証情報から生成する有効期限 <span class="k">15 分</span>の認証トークンで接続できます。MariaDB、MySQL、PostgreSQL で利用でき、EC2 のインスタンスプロファイルや Lambda の実行ロールと組み合わせれば、アプリケーションにパスワードを持たせずに済みます。パスワードを使い続ける場合は、AWS Secrets Manager に保存して自動でローテーションします（第 9 章で扱います）。</p>

<h3>Amazon RDS Proxy</h3>
<p><span class="k">Amazon RDS Proxy</span> は、アプリケーションとデータベースの間に入り、データベース接続を<span class="k">プール</span>して共有するマネージドのプロキシです。データベースが同時に受け付けられる接続の数には上限があり、接続を開くたびに CPU とメモリも消費します。<span class="k">AWS Lambda</span> のように、実行のたびに短い接続を大量に開くアプリケーションでは、アクセスの急増時に接続数の上限に達し、「too many connections」のようなエラーになります。RDS Proxy は、少数の接続を使い回すことでこれを防ぎます。</p>
<figure class="fig"><svg viewBox="0 0 720 226" role="img" aria-label="多数の Lambda 関数が実行のたびに接続を開く。Amazon RDS Proxy が間に入って接続をプールし、少数の接続をプライマリの DB インスタンスとの間で使い回す。プライマリに障害が起きると、プロキシがスタンバイへ自動で接続を切り替える">
  <rect class="b-b" x="20" y="36" width="116" height="36" rx="6"/>
  <text class="t" x="78" y="59" text-anchor="middle">Lambda 関数</text>
  <rect class="b-b" x="20" y="88" width="116" height="36" rx="6"/>
  <text class="t" x="78" y="111" text-anchor="middle">Lambda 関数</text>
  <rect class="b-b" x="20" y="140" width="116" height="36" rx="6"/>
  <text class="t" x="78" y="163" text-anchor="middle">Lambda 関数</text>
  <text class="t-s" x="20" y="204">実行のたびに接続を開く</text>
  <line class="ln" x1="136" y1="54" x2="212" y2="92" marker-end="url(#arr)"/>
  <line class="ln" x1="136" y1="106" x2="212" y2="106" marker-end="url(#arr)"/>
  <line class="ln" x1="136" y1="158" x2="212" y2="120" marker-end="url(#arr)"/>
  <rect class="b-o" x="216" y="58" width="180" height="96" rx="6"/>
  <text class="t-b" x="306" y="100" text-anchor="middle">Amazon RDS Proxy</text>
  <text class="t-s" x="306" y="122" text-anchor="middle">接続をプールして共有</text>
  <text class="t-s" x="306" y="204" text-anchor="middle">IAM 認証や Secrets Manager と連携</text>
  <line class="ln" x1="396" y1="92" x2="556" y2="66" marker-end="url(#arr)"/>
  <text class="t-s" x="470" y="56" text-anchor="middle">少数の接続を使い回す</text>
  <rect class="b-p" x="560" y="36" width="140" height="56" rx="6"/>
  <text class="t" x="630" y="69" text-anchor="middle">プライマリ</text>
  <line class="ln-d" x1="396" y1="120" x2="556" y2="166" marker-end="url(#arr)"/>
  <text class="t-s" x="480" y="182" text-anchor="middle">障害時は自動で切り替え</text>
  <rect class="b" x="560" y="140" width="140" height="56" rx="6"/>
  <text class="t" x="630" y="173" text-anchor="middle">スタンバイ</text>
</svg><figcaption>図6-3 RDS Proxy による接続のプール</figcaption></figure>
<ul>
<li><strong>フェイルオーバーに強くなる</strong>: プロキシが新しいプライマリへ自動的に接続し直し、アプリケーションからの接続を保ちます。DNS の切り替わりを待たないので、マルチ AZ DB インスタンスのフェイルオーバーにかかる時間を最大 66% 短縮できます。</li>
<li><strong>認証を集約できる</strong>: プロキシへの接続に IAM 認証を必須にでき、データベースへの接続には Secrets Manager に保存した認証情報を使えます。</li>
<li><strong>導入しやすい</strong>: 多くの場合、アプリケーションは接続先をプロキシのエンドポイントに変えるだけです。プロキシはデータベースと同じ VPC に置かれ、インターネットには公開できません。</li>
</ul>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「任意の時点に戻す」→ 自動バックアップのポイントインタイムリカバリ（最大 35 日）。35 日を超える保管 → 手動スナップショット。</li>
<li>復元は常に新しい DB インスタンスになる。既存の DB インスタンスは上書きされない。</li>
<li>既存の DB インスタンスを暗号化 → スナップショットを暗号化してコピーし、復元する。設定の変更では有効にできない。</li>
<li>「アプリケーションにパスワードを持たせない」→ IAM データベース認証。</li>
<li>「Lambda からの接続が多すぎる」「too many connections」「フェイルオーバーの影響を小さく」→ RDS Proxy。</li>
<li>「容量が足りなくなる前に自動で拡張」→ ストレージの自動スケーリング。安定した I/O 性能 → プロビジョンド IOPS。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'Amazon Aurora',
      html: `
<p>Amazon Aurora は、AWS がクラウド向けに設計した、<span class="k">MySQL および PostgreSQL と互換性</span>のあるリレーショナルデータベースです。RDS の一部として提供され、既存の MySQL／PostgreSQL 向けのコードやツールをそのまま使いながら、通常の RDS より高い可用性と読み取りのスケールを得られます。</p>

<h3>クラスターの構造</h3>
<p>Aurora の単位は DB クラスターで、<strong>コンピューティング（DB インスタンス）とストレージが分離</strong>しています。データは<span class="k">クラスターボリューム</span>という共有ストレージに置かれ、<span class="k">3 つの AZ に 6 つのコピー</span>が自動的に保持されます。ストレージはデータ量に応じて自動的に拡張され、使った分だけ課金されます。DB インスタンスが 1 つだけのクラスターでも、データは複数の AZ に複製されています。</p>
<p>DB インスタンスは、書き込みを受け持つ<strong>プライマリ（ライター）</strong>が 1 つと、読み取り専用の <span class="k">Aurora レプリカ</span>（リーダー）が最大 <span class="k">15 個</span>です。すべてのインスタンスが同じクラスターボリュームを読むので、レプリカの遅れは通常 100 ミリ秒を大きく下回ります。プライマリに障害が起きると、Aurora レプリカの 1 つが自動的に新しいプライマリへ昇格します。つまり Aurora レプリカは、<strong>読み取りのスケールとフェイルオーバー先を兼ねます</strong>。どのレプリカを先に昇格させるかは、優先度で指定できます。</p>
<figure class="fig"><svg viewBox="0 0 720 348" role="img" aria-label="Aurora DB クラスターの構造。3 つのアベイラビリティーゾーンにプライマリ 1 つと Aurora レプリカ 2 つがあり、すべてのインスタンスが 1 つのクラスターボリュームを共有する。クラスターボリュームは 3 つのゾーンに 2 つずつ、合計 6 つのコピーを持つ。書き込みはクラスターエンドポイントからプライマリへ、読み取りはリーダーエンドポイントから Aurora レプリカへ分散される">
  <rect class="b" x="40" y="18" width="190" height="40" rx="6"/>
  <text class="t" x="135" y="43" text-anchor="middle">クラスターエンドポイント</text>
  <rect class="b" x="380" y="18" width="280" height="40" rx="6"/>
  <text class="t" x="520" y="43" text-anchor="middle">リーダーエンドポイント</text>
  <rect class="zone" x="30" y="96" width="210" height="236" rx="8"/>
  <text class="t-b" x="44" y="118">AZ-a</text>
  <rect class="zone" x="255" y="96" width="210" height="236" rx="8"/>
  <text class="t-b" x="269" y="118">AZ-c</text>
  <rect class="zone" x="480" y="96" width="210" height="236" rx="8"/>
  <text class="t-b" x="494" y="118">AZ-d</text>
  <line class="ln" x1="135" y1="58" x2="135" y2="124" marker-end="url(#arr)"/>
  <text class="t-s" x="145" y="82">書き込み</text>
  <line class="ln" x1="450" y1="58" x2="364" y2="124" marker-end="url(#arr)"/>
  <line class="ln" x1="590" y1="58" x2="586" y2="124" marker-end="url(#arr)"/>
  <text class="t-s" x="506" y="82" text-anchor="middle">読み取りを分散</text>
  <rect class="b-p" x="50" y="128" width="170" height="56" rx="6"/>
  <text class="t" x="135" y="152" text-anchor="middle">プライマリ</text>
  <text class="t-s" x="135" y="172" text-anchor="middle">読み書き</text>
  <rect class="b-b" x="275" y="128" width="170" height="56" rx="6"/>
  <text class="t" x="360" y="152" text-anchor="middle">Aurora レプリカ</text>
  <text class="t-s" x="360" y="172" text-anchor="middle">読み取り専用</text>
  <rect class="b-b" x="500" y="128" width="170" height="56" rx="6"/>
  <text class="t" x="585" y="152" text-anchor="middle">Aurora レプリカ</text>
  <text class="t-s" x="585" y="172" text-anchor="middle">読み取り専用</text>
  <line class="ln" x1="135" y1="184" x2="135" y2="214"/>
  <line class="ln" x1="360" y1="184" x2="360" y2="214"/>
  <line class="ln" x1="585" y1="184" x2="585" y2="214"/>
  <rect class="b-g" x="46" y="214" width="628" height="104" rx="6"/>
  <text class="t-b" x="360" y="238" text-anchor="middle">クラスターボリューム（共有ストレージ）: 3 つの AZ に 6 つのコピー</text>
  <rect class="b" x="57" y="252" width="74" height="50" rx="4"/>
  <text class="t" x="94" y="282" text-anchor="middle">コピー</text>
  <rect class="b" x="139" y="252" width="74" height="50" rx="4"/>
  <text class="t" x="176" y="282" text-anchor="middle">コピー</text>
  <rect class="b" x="282" y="252" width="74" height="50" rx="4"/>
  <text class="t" x="319" y="282" text-anchor="middle">コピー</text>
  <rect class="b" x="364" y="252" width="74" height="50" rx="4"/>
  <text class="t" x="401" y="282" text-anchor="middle">コピー</text>
  <rect class="b" x="507" y="252" width="74" height="50" rx="4"/>
  <text class="t" x="544" y="282" text-anchor="middle">コピー</text>
  <rect class="b" x="589" y="252" width="74" height="50" rx="4"/>
  <text class="t" x="626" y="282" text-anchor="middle">コピー</text>
</svg><figcaption>図6-4 Aurora DB クラスターの構造とエンドポイント</figcaption></figure>

<h3>エンドポイント</h3>
<p>インスタンスの数や役割が変わってもアプリケーションの設定を変えずに済むよう、Aurora は用途別のエンドポイントを提供します。</p>
<table>
<thead><tr><th>エンドポイント</th><th>接続先</th><th>用途</th></tr></thead>
<tbody>
<tr><th><span class="k">クラスターエンドポイント</span></th><td>現在のプライマリ</td><td>書き込みを含む処理。フェイルオーバー後は新しいプライマリを指す</td></tr>
<tr><th><span class="k">リーダーエンドポイント</span></th><td>すべての Aurora レプリカ（接続を分散）</td><td>読み取り専用のクエリ</td></tr>
<tr><th>カスタムエンドポイント</th><td>利用者が選んだインスタンスの組</td><td>大きなレプリカだけに分析用のクエリを向ける、など</td></tr>
<tr><th>インスタンスエンドポイント</th><td>特定の 1 インスタンス</td><td>診断やチューニング</td></tr>
</tbody>
</table>
<p>読み取りの負荷が時間帯で変わるなら、<span class="k">Aurora Auto Scaling</span> で Aurora レプリカの数を自動的に増減できます。アプリケーションがリーダーエンドポイントに接続していれば、増えたレプリカにも接続が振り分けられます。</p>

<h3>Aurora Serverless</h3>
<p><span class="k">Aurora Serverless</span>（現行の方式は Aurora Serverless v2）は、負荷に応じて DB インスタンスのキャパシティを自動で増減させる構成です。キャパシティは <span class="k">ACU</span>（Aurora キャパシティユニット。1 ACU は約 2 GiB のメモリと、それに見合う CPU・ネットワーク）で表し、最小値と最大値を指定すると、その範囲で 0.5 ACU 刻みで伸縮します。最小値を <span class="k">0 ACU</span> にすると、接続がない間は自動的に一時停止し、その間はインスタンスのキャパシティに課金されません。</p>
<p>向いているのは、負荷が大きく変動する、または予測できないワークロードと、使われない時間が長い開発・テスト環境です。最大需要に合わせたインスタンスを常時動かす必要がなくなります。</p>

<h3>Aurora Global Database</h3>
<p><span class="k">Aurora Global Database</span> は、1 つのプライマリリージョンと、読み取り専用の複数のセカンダリリージョン（最大 10）にまたがるデータベースです。ストレージ層の専用の仕組みで複製するため、リージョン間の遅れは通常 <span class="k">1 秒未満</span>です。用途は 2 つあります。</p>
<ul>
<li><strong>リージョン障害への備え</strong>: プライマリリージョンが使えなくなったら、セカンダリのクラスターを昇格させます。RPO（失われるデータの量）は通常数秒、RTO（復旧にかかる時間）は数分程度です。</li>
<li><strong>世界中のユーザーの読み取りを速くする</strong>: 各地域のユーザーは、近くのセカンダリリージョンから低遅延で読み取れます。</li>
</ul>
<p>書き込みを受け付けるのはプライマリリージョンだけです。複数のリージョンで同時に書き込みたい場合は、次の節の DynamoDB グローバルテーブルが候補になります。RPO・RTO に基づく DR 戦略の全体像は第 10 章で扱います。</p>

<h3>クローンとバックトラック</h3>
<ul>
<li><span class="k">クローン</span>: 既存のクラスターから、同じデータを持つ独立したクラスターを素早く作る機能です。作成時点ではデータをコピーせず、変更があった部分だけを新たに保存する（コピーオンライト）ので、スナップショットからの復元より速く、ストレージも節約できます。本番データを使ったテスト環境の作成に向いています。</li>
<li><span class="k">バックトラック</span>: 新しいクラスターを作らずに、<strong>同じクラスターを過去の時点へ巻き戻す</strong>機能です。誤って実行した更新や削除を数分で取り消せます。Aurora MySQL だけの機能で、巻き戻せる範囲は最大 72 時間です。クラスターの作成時（またはスナップショットからの復元時）に有効にしておく必要があります。</li>
</ul>

<h3>Aurora と RDS の選び方</h3>
<table>
<thead><tr><th>観点</th><th>Amazon RDS</th><th>Amazon Aurora</th></tr></thead>
<tbody>
<tr><th>エンジン</th><td>MySQL、MariaDB、PostgreSQL、Oracle、SQL Server、Db2</td><td>MySQL 互換、PostgreSQL 互換</td></tr>
<tr><th>ストレージ</th><td>DB インスタンスごとのボリューム</td><td>3 つの AZ にまたがる共有ボリューム。自動で拡張</td></tr>
<tr><th>読み取りのスケール</th><td>リードレプリカ（非同期）</td><td>Aurora レプリカ最大 15 個（ストレージを共有）</td></tr>
<tr><th>フェイルオーバー先</th><td>マルチ AZ 配置のスタンバイ</td><td>Aurora レプリカ</td></tr>
<tr><th>複数リージョン</th><td>クロスリージョンリードレプリカ</td><td>Aurora Global Database</td></tr>
<tr><th>サーバーレス</th><td>なし</td><td>Aurora Serverless</td></tr>
</tbody>
</table>
<p>Oracle や SQL Server が必要なら RDS です。MySQL／PostgreSQL で、より高い可用性、読み取りのスケール、グローバル展開、サーバーレスのいずれかが求められたら Aurora を選びます。そうした要件がなければ、通常の RDS for MySQL／PostgreSQL で十分です。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>Aurora のストレージは 3 つの AZ に 6 つのコピー。Aurora レプリカは最大 15 個で、読み取りとフェイルオーバー先を兼ねる。</li>
<li>書き込みはクラスターエンドポイント、読み取りはリーダーエンドポイントへ。</li>
<li>読み取りの増減に自動で追随 → Aurora レプリカ＋Aurora Auto Scaling。</li>
<li>負荷が変動する・予測できない、使わない時間が長い → Aurora Serverless。</li>
<li>リージョン障害に RPO 数秒・RTO 数分で備える、世界中から低遅延で読む → Aurora Global Database。</li>
<li>本番データのテスト用コピーを素早く → クローン。誤った更新をすぐ取り消す（Aurora MySQL）→ バックトラック。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'Amazon DynamoDB',
      html: `
<p>Amazon DynamoDB は、サーバーレスでフルマネージドの NoSQL（キーバリュー）データベースです。サーバーの用意もパッチ適用も不要で、データ量やアクセス数がどれだけ増えても <span class="k">1 桁ミリ秒</span>の応答を保つように設計されています。その代わり、表の結合（JOIN）のような機能はなく、<strong>キーを指定してデータを読み書きする</strong>使い方が前提です。</p>

<h3>テーブルとキー</h3>
<p>DynamoDB のデータは、テーブル、項目（行にあたる）、属性（列にあたる）で構成されます。項目ごとに持つ属性が違っていてもよく、1 項目の最大サイズは <span class="k">400 KB</span> です。項目を一意に識別するプライマリキーには 2 つの形があります。</p>
<ul>
<li><span class="k">パーティションキー</span>だけ: キーの値のハッシュで、項目を保存するパーティション（内部の保存場所）が決まります。キーの値は項目ごとに一意でなければなりません。</li>
<li>パーティションキー＋<span class="k">ソートキー</span>（複合プライマリキー）: 同じパーティションキーの項目がまとめて保存され、ソートキーの順に並びます。「ある顧客の、ある期間の注文」のような範囲の検索ができます。</li>
</ul>
<figure class="fig"><svg viewBox="0 0 720 310" role="img" aria-label="DynamoDB のテーブルの例。CustomerId がパーティションキー、OrderDate がソートキーで、同じ CustomerId の項目がまとめて保存され OrderDate の順に並ぶ。ローカルセカンダリインデックスは同じパーティションキーと別のソートキーを使い、テーブルの作成時だけ作れる。グローバルセカンダリインデックスは別のパーティションキーで検索でき、後から追加できる">
  <text class="t-b" x="135" y="30" text-anchor="middle">パーティションキー</text>
  <text class="t-b" x="315" y="30" text-anchor="middle">ソートキー</text>
  <rect class="b-o" x="40" y="42" width="190" height="36"/>
  <text class="t-b" x="135" y="65" text-anchor="middle">CustomerId</text>
  <rect class="b-b" x="230" y="42" width="170" height="36"/>
  <text class="t-b" x="315" y="65" text-anchor="middle">OrderDate</text>
  <rect class="b" x="400" y="42" width="140" height="36"/>
  <text class="t-b" x="470" y="65" text-anchor="middle">Status</text>
  <rect class="b" x="540" y="42" width="140" height="36"/>
  <text class="t-b" x="610" y="65" text-anchor="middle">Total</text>
  <rect class="b" x="40" y="78" width="640" height="32"/>
  <text class="t" x="135" y="99" text-anchor="middle">C001</text>
  <text class="t" x="315" y="99" text-anchor="middle">2026-11-02</text>
  <text class="t" x="470" y="99" text-anchor="middle">SHIPPED</text>
  <text class="t" x="610" y="99" text-anchor="middle">5,400</text>
  <rect class="b" x="40" y="110" width="640" height="32"/>
  <text class="t" x="135" y="131" text-anchor="middle">C001</text>
  <text class="t" x="315" y="131" text-anchor="middle">2026-12-10</text>
  <text class="t" x="470" y="131" text-anchor="middle">PENDING</text>
  <text class="t" x="610" y="131" text-anchor="middle">1,200</text>
  <rect class="b" x="40" y="142" width="640" height="32"/>
  <text class="t" x="135" y="163" text-anchor="middle">C002</text>
  <text class="t" x="315" y="163" text-anchor="middle">2026-12-01</text>
  <text class="t" x="470" y="163" text-anchor="middle">SHIPPED</text>
  <text class="t" x="610" y="163" text-anchor="middle">8,900</text>
  <text class="t-s" x="40" y="194">同じパーティションキーの項目はまとめて保存され、ソートキーの順に並ぶ</text>
  <rect class="b-b" x="40" y="212" width="310" height="84" rx="6"/>
  <text class="t-b" x="195" y="236" text-anchor="middle">ローカルセカンダリインデックス</text>
  <text class="t" x="195" y="259" text-anchor="middle">同じパーティションキー＋別のソートキー</text>
  <text class="t" x="195" y="280" text-anchor="middle">テーブルの作成時だけ作れる</text>
  <rect class="b-o" x="370" y="212" width="310" height="84" rx="6"/>
  <text class="t-b" x="525" y="236" text-anchor="middle">グローバルセカンダリインデックス</text>
  <text class="t" x="525" y="259" text-anchor="middle">別のパーティションキーで検索できる</text>
  <text class="t" x="525" y="280" text-anchor="middle">後から追加できる</text>
</svg><figcaption>図6-5 DynamoDB のプライマリキーとセカンダリインデックス</figcaption></figure>
<p>アクセスが特定のパーティションに偏らないよう、パーティションキーには値の種類が多く、アクセスが分散する属性（ユーザー ID、注文 ID など）を選びます。キーを指定しない検索は、テーブル全体を読む<span class="k">スキャン</span>になり、データが増えるほど遅くなり、読み取りの費用もかさみます。</p>

<h3>セカンダリインデックス</h3>
<p>プライマリキー以外の属性で効率よく検索したいときは、セカンダリインデックスを作ります。</p>
<table>
<thead><tr><th>項目</th><th>グローバルセカンダリインデックス（GSI）</th><th>ローカルセカンダリインデックス（LSI）</th></tr></thead>
<tbody>
<tr><th>キー</th><td>テーブルとは<span class="k">別のパーティションキー</span>（とソートキー）</td><td>テーブルと同じパーティションキー＋別のソートキー</td></tr>
<tr><th>作成の時期</th><td><span class="k">後から追加・削除できる</span></td><td><span class="k">テーブルの作成時だけ</span></td></tr>
<tr><th>読み取りの整合性</th><td>結果整合性のみ</td><td>結果整合性または強い整合性</td></tr>
<tr><th>キャパシティ</th><td>テーブルとは別に持つ</td><td>テーブルのキャパシティを使う</td></tr>
</tbody>
</table>
<p>DynamoDB の読み取りは、既定では<span class="k">結果整合性</span>で、直前の書き込みが反映されていない結果を返すことがあります。常に最新の値が必要な読み取りには<span class="k">強い整合性</span>を指定できますが、消費するキャパシティは結果整合性の 2 倍になります。</p>

<h3>キャパシティモード</h3>
<table>
<thead><tr><th>項目</th><th>オンデマンドモード</th><th>プロビジョンドモード</th></tr></thead>
<tbody>
<tr><th>仕組み</th><td>キャパシティを指定しない。リクエストの量に自動で対応する</td><td>1 秒あたりの読み書きの量（RCU・WCU）を指定する</td></tr>
<tr><th>課金</th><td>実行した読み書きリクエストの分だけ</td><td>確保したキャパシティに対して（使わなくても課金）</td></tr>
<tr><th>向く場面</th><td>新規、<span class="k">予測できない</span>、急増するワークロード。使わない時間が長い</td><td>安定していて<span class="k">予測できる</span>ワークロード</td></tr>
<tr><th>追加の手段</th><td>—</td><td><span class="k">Auto Scaling</span> で自動調整、リザーブドキャパシティで割引</td></tr>
</tbody>
</table>
<p>オンデマンドモードは、ほとんどのワークロードで既定の推奨設定です。プロビジョンドモードでは、4 KB までの項目に対する強い整合性の読み取り 1 回／秒が 1 <span class="k">RCU</span>（結果整合性なら 2 回／秒）、1 KB までの項目に対する書き込み 1 回／秒が 1 <span class="k">WCU</span> です。確保した量を超えたリクエストはスロットリングされます。Auto Scaling は実際の消費量を見てキャパシティを調整しますが、反応までに数分かかるので、数分で終わるような突発的な急増には追いつけないことがあります。</p>

<h3>押さえておく機能</h3>
<table>
<thead><tr><th>機能</th><th>何をするか</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">DynamoDB Accelerator（DAX）</span></th><td>DynamoDB 専用のインメモリキャッシュ。DynamoDB と API 互換</td><td>読み取りを<span class="k">マイクロ秒</span>単位にしたい。アプリケーションの変更は最小限にしたい。結果整合性でよい読み取りが多い</td></tr>
<tr><th><span class="k">DynamoDB Streams</span></th><td>項目の追加・更新・削除を時系列で記録し、24 時間保持する</td><td>データの変更をきっかけに Lambda 関数を実行する</td></tr>
<tr><th><span class="k">グローバルテーブル</span></th><td>複数リージョンのレプリカテーブルへ自動で複製する。どのリージョンでも読み書きできる</td><td>世界中のユーザーに低遅延の読み書き。リージョン障害でも読み書きを続ける</td></tr>
<tr><th><span class="k">TTL（有効期限）</span></th><td>項目ごとの期限を過ぎたデータを自動で削除する（通常は期限から数日以内）。書き込みキャパシティを消費しない</td><td>セッション、一時データ、古いログを費用をかけずに消す</td></tr>
<tr><th>ポイントインタイムリカバリ</th><td>継続的にバックアップし、最大 <span class="k">35 日</span>前までの任意の時点（秒単位）に復元する</td><td>誤った書き込みや削除から戻す</td></tr>
<tr><th>オンデマンドバックアップ</th><td>取得した時点のテーブル全体を保存する</td><td>長期保管、監査のための保存</td></tr>
<tr><th><span class="k">テーブルクラス</span></th><td>Standard と Standard-IA（低頻度アクセス）の 2 種類</td><td>ストレージが費用の大半を占め、めったに読まれないテーブルは Standard-IA</td></tr>
</tbody>
</table>
<p>グローバルテーブルは、既定ではリージョン間を非同期で複製し、同じ項目が同時に更新された場合は最後の書き込みが優先されます。ポイントインタイムリカバリの復元先は、新しいテーブルになります。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>キーによる単純なアクセス、サーバーレス、規模によらず 1 桁ミリ秒 → DynamoDB。</li>
<li>負荷が予測できない・急増する → オンデマンドモード。安定して予測できる → プロビジョンドモード＋Auto Scaling。</li>
<li>稼働中のテーブルに新しい検索条件を追加 → GSI。LSI はテーブルの作成時にしか作れない。</li>
<li>読み取りをマイクロ秒に、コードの変更は最小 → DAX。</li>
<li>複数のリージョンで読み書き → グローバルテーブル。変更に反応して処理 → DynamoDB Streams＋Lambda。</li>
<li>古い項目を自動で削除 → TTL。誤操作から任意の時点へ復元 → ポイントインタイムリカバリ。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'Amazon ElastiCache',
      html: `
<p>Amazon ElastiCache は、インメモリのデータストア／キャッシュをマネージドで提供するサービスです。データをメモリに置くので、応答はマイクロ秒単位と非常に高速です。データベースの手前に置いて同じ問い合わせの結果を使い回すことで、<strong>応答を速くし、データベースの負荷を下げ</strong>ます。</p>

<h3>エンジンの違い</h3>
<p>エンジンは Valkey、Redis OSS、Memcached から選びます。Valkey は Redis の代替として使えるオープンソースのエンジンです。試験では「Valkey／Redis OSS」と「Memcached」の 2 系統の違いを押さえれば十分です。</p>
<table>
<thead><tr><th>項目</th><th>Valkey／Redis OSS</th><th>Memcached</th></tr></thead>
<tbody>
<tr><th>データ型</th><td>文字列、リスト、セット、<span class="k">ソート済みセット</span>、ハッシュなど</td><td>単純なキーと値</td></tr>
<tr><th>レプリケーション</th><td><span class="k">あり</span>（リードレプリカ）</td><td>なし</td></tr>
<tr><th>自動フェイルオーバー</th><td>あり</td><td>なし</td></tr>
<tr><th>バックアップと復元</th><td>あり</td><td>なし（ノードを指定して作るクラスターの場合）</td></tr>
<tr><th>Pub/Sub</th><td>あり</td><td>なし</td></tr>
<tr><th>向く用途</th><td>セッションストア、ランキング、高可用性が必要なキャッシュ</td><td>最も単純なオブジェクトのキャッシュ。複数のコアを持つ大きなノードを活かせる</td></tr>
</tbody>
</table>
<p>高可用性、バックアップ、複雑なデータ型のどれかが必要なら Valkey／Redis OSS、単純なキャッシュだけでよければ Memcached です。Valkey／Redis OSS では、プライマリノードの変更がレプリカに複製されます。<span class="k">マルチ AZ</span> を有効にすると、プライマリの障害時に別の AZ のレプリカへ自動でフェイルオーバーします。ノードの種類や数を自分で決めるクラスターのほかに、キャパシティの計画が要らない ElastiCache Serverless も選べます。</p>

<h3>キャッシュ戦略</h3>
<p>キャッシュにデータを載せる方法には、代表的な 2 つの戦略があります。どちらも、キャッシュを読み書きする処理をアプリケーション側に実装します。</p>
<figure class="fig"><svg viewBox="0 0 720 296" role="img" aria-label="2 つのキャッシュ戦略。遅延読み込みでは、アプリケーションはまずキャッシュを読み、なければデータベースから取得し、その結果をキャッシュに保存する。書き込みスルーでは、データベースに書き込むたびに、同時にキャッシュも更新する">
  <text class="t-b" x="185" y="32" text-anchor="middle">遅延読み込み</text>
  <rect class="b" x="30" y="56" width="90" height="140" rx="6"/>
  <text class="t" x="75" y="131" text-anchor="middle">アプリ</text>
  <rect class="b-o" x="230" y="56" width="110" height="50" rx="6"/>
  <text class="t" x="285" y="86" text-anchor="middle">キャッシュ</text>
  <rect class="b-p" x="230" y="146" width="110" height="50" rx="6"/>
  <text class="t" x="285" y="176" text-anchor="middle">データベース</text>
  <line class="ln" x1="120" y1="81" x2="226" y2="81" marker-end="url(#arr)"/>
  <text class="t" x="174" y="71" text-anchor="middle">① ③</text>
  <line class="ln" x1="120" y1="171" x2="226" y2="171" marker-end="url(#arr)"/>
  <text class="t" x="174" y="161" text-anchor="middle">②</text>
  <text class="t" x="30" y="228">① キャッシュを読む（なければ ② へ）</text>
  <text class="t" x="30" y="250">② データベースから取得する</text>
  <text class="t" x="30" y="272">③ 結果をキャッシュに保存する</text>
  <line class="ln-d" x1="360" y1="16" x2="360" y2="284"/>
  <text class="t-b" x="535" y="32" text-anchor="middle">書き込みスルー</text>
  <rect class="b" x="380" y="56" width="90" height="140" rx="6"/>
  <text class="t" x="425" y="131" text-anchor="middle">アプリ</text>
  <rect class="b-o" x="580" y="56" width="110" height="50" rx="6"/>
  <text class="t" x="635" y="86" text-anchor="middle">キャッシュ</text>
  <rect class="b-p" x="580" y="146" width="110" height="50" rx="6"/>
  <text class="t" x="635" y="176" text-anchor="middle">データベース</text>
  <line class="ln" x1="470" y1="171" x2="576" y2="171" marker-end="url(#arr)"/>
  <text class="t" x="524" y="161" text-anchor="middle">①</text>
  <line class="ln" x1="470" y1="81" x2="576" y2="81" marker-end="url(#arr)"/>
  <text class="t" x="524" y="71" text-anchor="middle">②</text>
  <text class="t" x="380" y="228">① データベースに書き込む</text>
  <text class="t" x="380" y="250">② 同時にキャッシュも更新する</text>
  <text class="t-s" x="380" y="272">キャッシュのデータは常に最新になる</text>
</svg><figcaption>図6-6 遅延読み込みと書き込みスルー</figcaption></figure>
<table>
<thead><tr><th>項目</th><th><span class="k">遅延読み込み</span>（レイジーローディング）</th><th><span class="k">書き込みスルー</span></th></tr></thead>
<tbody>
<tr><th>動き</th><td>まずキャッシュを読み、なければデータベースから取得してキャッシュに保存する</td><td>データベースに書き込むたびに、キャッシュも更新する</td></tr>
<tr><th>長所</th><td>実際に読まれたデータだけが載る。ノードが故障しても、データベースから読み直せる</td><td>キャッシュのデータが常に最新</td></tr>
<tr><th>短所</th><td>初回（キャッシュミス）が遅い。データベースの更新が反映されず、<strong>古いデータ</strong>を返すことがある</td><td>読まれないデータも載る。新しいノードには、書き込みがあるまでデータがない</td></tr>
</tbody>
</table>
<p>2 つは併用できます。さらに、キャッシュの各データに <span class="k">TTL</span>（有効期限）を付けると、古いデータが残り続けることと、使われないデータがメモリを占め続けることを抑えられます。</p>

<h3>セッションストア</h3>
<p>Web アプリケーションのセッション情報を各サーバーのメモリに持つと、Auto Scaling でサーバーが減ったときにセッションが失われます。セッションを ElastiCache に置けば、どのサーバーからも同じセッションを読めるので、Web 層を<span class="k">ステートレス</span>にできます。</p>
<div class="note"><h4>DAX と ElastiCache の使い分け</h4>
<p>キャッシュする相手が DynamoDB で、コードをほとんど変えたくないなら DAX です。RDS や Aurora の問い合わせ結果、セッション、ランキングなど、それ以外のキャッシュには ElastiCache を使います。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>同じ問い合わせが繰り返される読み取り中心のワークロード → ElastiCache でキャッシュし、データベースの負荷を下げる。</li>
<li>レプリケーション、自動フェイルオーバー、バックアップ、ソート済みセット（ランキング）が必要 → Valkey／Redis OSS。単純なキャッシュ → Memcached。</li>
<li>古いデータを返したくない → 書き込みスルー（＋TTL）。必要なデータだけ載せたい → 遅延読み込み。</li>
<li>スケールインでセッションが消える → セッションを ElastiCache に外出しする。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: 'Amazon Redshift と目的別データベース',
      html: `
<p>ここまでは、日々の取引を処理するためのデータベースでした。この節では、蓄積したデータを分析するためのデータウェアハウスと、特定のデータモデルに特化したデータベースを扱います。</p>

<h3>Amazon Redshift</h3>
<p>Amazon Redshift は、ペタバイト規模まで扱えるフルマネージドのデータウェアハウスです。使い慣れた SQL と BI ツールで、大量のデータに対する複雑な結合・集計を高速に実行できます。速さの理由は 2 つあります。</p>
<ul>
<li><span class="k">列指向ストレージ</span>: データを行ではなく列ごとにまとめて保存します。集計は一部の列しか使わないことが多いので、ディスクから読み込むデータの量が大幅に減ります。</li>
<li><strong>超並列処理（MPP）</strong>: 1 つのクエリを複数のコンピューティングノードで分担して実行します。</li>
</ul>
<p>行を 1 件ずつ細かく更新する OLTP の用途には向きません。業務用のデータベースからデータを取り込み、分析は Redshift で行う、という分担が基本です。</p>
<table>
<thead><tr><th>機能</th><th>内容</th></tr></thead>
<tbody>
<tr><th><span class="k">Redshift Spectrum</span></th><td>Amazon S3 上のファイルを、Redshift のテーブルに読み込まずに SQL で直接クエリする</td></tr>
<tr><th><span class="k">Redshift Serverless</span></th><td>クラスターの構成や管理をせずに使える。キャパシティは自動で調整され、アイドル中はコンピューティングに課金されない</td></tr>
<tr><th>スナップショット</th><td>自動（既定の保持期間は 1 日。変更できる）と手動がある。復元は新しいクラスターの作成になる</td></tr>
<tr><th>クロスリージョンスナップショットコピー</th><td>スナップショットを別のリージョンへ自動でコピーし、リージョン障害に備える</td></tr>
</tbody>
</table>
<p>S3 のデータを直接分析する Amazon Athena や、データレイクの構成は第 11 章で扱います。</p>

<h3>目的別データベース</h3>
<table>
<thead><tr><th>サービス</th><th>データモデル</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">Amazon DocumentDB</span></th><td>ドキュメント（<span class="k">MongoDB 互換</span>）</td><td>MongoDB を使うアプリケーションを、コードやドライバーを変えずにマネージドサービスへ移したい</td></tr>
<tr><th><span class="k">Amazon Neptune</span></th><td><span class="k">グラフ</span></td><td>人や物の「つながり」をたどる。SNS の友人関係、レコメンド、不正検知、ナレッジグラフ</td></tr>
<tr><th><span class="k">Amazon Keyspaces</span></th><td>ワイドカラム（<span class="k">Apache Cassandra 互換</span>）</td><td>Cassandra のワークロードを、サーバーレスのマネージドサービスへ移したい</td></tr>
</tbody>
</table>
<p>これらは、既存の製品名かデータの形が問題文に書かれるので、キーワードで選べます。Neptune は Gremlin、openCypher、SPARQL といったグラフ用のクエリ言語に対応しています。つながりを何段階もたどる問い合わせは、リレーショナルデータベースでは結合が重なって遅くなりやすく、グラフデータベースが適しています。</p>

<div class="point"><h4>試験のポイント</h4><ul>
<li>大量データの集計、BI、データウェアハウス → Redshift（列指向）。</li>
<li>S3 のデータを読み込まずに Redshift からクエリ → Redshift Spectrum。</li>
<li>分析の負荷が不定期で、クラスターを管理したくない → Redshift Serverless。</li>
<li>Redshift をリージョン障害に備えさせる → クロスリージョンスナップショットコピー。</li>
<li>MongoDB → DocumentDB、グラフ → Neptune、Cassandra → Keyspaces。</li>
</ul></div>
`
    },
    {
      id: 's8',
      title: 'データベースのコスト最適化',
      html: `
<p>データベースは常時稼働させることが多く、費用に占める割合が大きくなりがちです。コストを下げる打ち手は、「要件に合ったサービスを選ぶ」「主データベースを大きくせずに負荷を逃がす」「使っていない分に払わない」「バックアップを持ちすぎない」の 4 つに整理できます。</p>

<h3>要件に合ったサービスとエンジンを選ぶ</h3>
<ul>
<li>キーによる単純な読み書きだけなら、常時稼働の DB インスタンスが要らない DynamoDB が候補です。<span class="k">オンデマンドモード</span>なら、アクセスがない時間は読み書きの料金が発生しません。</li>
<li>リレーショナルデータベースが必要で、使われない時間が長い、または負荷が読めない場合は、Aurora Serverless が向いています。</li>
<li>Oracle や SQL Server のような商用エンジンには、ライセンスの費用がかかります。アプリケーションを変更できるなら、MySQL や PostgreSQL、それらと互換の Aurora へ移行する選択肢があります。</li>
<li>分析クエリのために業務用の DB インスタンスを大きくするのではなく、分析は Redshift に分けます。</li>
</ul>

<h3>主データベースの負荷を下げる</h3>
<p>読み取りが原因で性能が足りないとき、プライマリを大きなインスタンスクラスに替える方法は、費用がかさむうえに上限があります。読み取りはリードレプリカへ逃がす、繰り返される問い合わせは ElastiCache にキャッシュする、接続数の問題は RDS Proxy で解く、というように原因に合った手段を選べば、プライマリを大きくせずに済みます。</p>

<h3>使っていない分に払わない</h3>
<table>
<thead><tr><th>場面</th><th>手段</th></tr></thead>
<tbody>
<tr><th>負荷が安定していて、長期間使う RDS／Aurora</th><td><span class="k">リザーブド DB インスタンス</span>（1 年または 3 年の利用を約束して割引を受ける）</td></tr>
<tr><th>夜間や週末に使わない開発用の RDS</th><td>DB インスタンスを<span class="k">停止</span>する。停止中もストレージとバックアップには課金され、7 日たつと自動で起動する</td></tr>
<tr><th>利用が不定期な開発用の Aurora</th><td>Aurora Serverless で最小キャパシティを 0 ACU にする（自動で一時停止）</td></tr>
<tr><th>負荷が予測できる DynamoDB</th><td>プロビジョンドモード＋Auto Scaling（さらにリザーブドキャパシティ）</td></tr>
<tr><th>負荷が予測できない DynamoDB</th><td>オンデマンドモード</td></tr>
<tr><th>可用性の要件がない開発・テスト環境</th><td>マルチ AZ 配置にしない</td></tr>
</tbody>
</table>

<h3>バックアップと保持期間を設計する</h3>
<p>バックアップは、「どの時点まで戻せる必要があるか」と「いつまで残す必要があるか」から逆算して設計します。RDS の自動バックアップは、任意の時点への復元が必要な期間（最大 35 日）に合わせて保持期間を決めます。それより長い保管（月次や年次の記録など）は、必要な時点だけを<span class="k">手動スナップショット</span>で残します。</p>
<p>RDS では、リージョン内のプロビジョニング済みデータベースストレージの合計と同じ量までは、バックアップストレージが無料です。保持期間を必要以上に長くしたり、不要になった手動スナップショットを残したままにしたりすると、無料枠を超えた分の費用が増えていきます。</p>
<p>DynamoDB では、不要になった項目を TTL で自動的に削除し、めったに読まれないテーブルを <span class="k">Standard-IA</span> テーブルクラスにすることで、ストレージの費用を抑えられます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「最もコスト効率よく」で、負荷が不定期・予測不能 → サーバーレス（DynamoDB オンデマンド、Aurora Serverless、Redshift Serverless）。</li>
<li>負荷が安定していて長期に使う → リザーブド DB インスタンス、DynamoDB のプロビジョンドモード。</li>
<li>読み取りの負荷でプライマリを大きくする前に、リードレプリカとキャッシュを検討する。</li>
<li>35 日以内の任意の時点への復元 → 自動バックアップ。長期保管 → 必要な時点だけ手動スナップショット。</li>
<li>DynamoDB の古いデータ → TTL で削除。低頻度アクセスのテーブル → Standard-IA。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'AWS データベースサービスの選択（意思決定ガイド）', url: 'https://docs.aws.amazon.com/ja_jp/decision-guides/latest/databases-on-aws-how-to-choose/databases-on-aws-how-to-choose.html' },
    { title: 'Amazon RDS とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Welcome.html' },
    { title: 'Amazon RDS のマルチ AZ 配置', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html' },
    { title: 'Amazon RDS のマルチ AZ DB インスタンス配置', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html' },
    { title: 'Amazon RDS のマルチ AZ DB クラスター配置', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/multi-az-db-clusters-concepts.html' },
    { title: 'DB インスタンスのリードレプリカの操作', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/USER_ReadRepl.html' },
    { title: 'Amazon RDS のバックアップ保持期間', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.BackupRetention.html' },
    { title: 'Amazon RDS の DB インスタンスを特定の時点に復元する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/USER_PIT.html' },
    { title: 'Amazon RDS の DB インスタンスストレージ', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/CHAP_Storage.html' },
    { title: 'Amazon RDS ストレージの自動スケーリング', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/USER_PIOPS.Autoscaling.html' },
    { title: 'Amazon RDS リソースの暗号化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Overview.Encryption.html' },
    { title: 'MariaDB、MySQL、PostgreSQL の IAM データベース認証', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html' },
    { title: 'Amazon RDS Proxy', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/rds-proxy.html' },
    { title: 'Amazon RDS のリザーブド DB インスタンス', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/USER_WorkingWithReservedDBInstances.html' },
    { title: 'Amazon RDS の DB インスタンスを一時的に停止する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/USER_StopInstance.html' },
    { title: 'Amazon Aurora とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html' },
    { title: 'Amazon Aurora DB クラスター', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.html' },
    { title: 'Amazon Aurora の高可用性', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/Concepts.AuroraHighAvailability.html' },
    { title: 'Amazon Aurora のエンドポイント接続', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html' },
    { title: 'Aurora レプリカでの Amazon Aurora Auto Scaling', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/Aurora.Integrating.AutoScaling.html' },
    { title: 'Aurora Serverless の使用', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html' },
    { title: 'Amazon Aurora Global Database の使用', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html' },
    { title: 'Amazon Aurora DB クラスターのボリュームのクローン作成', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/Aurora.Managing.Clone.html' },
    { title: 'Aurora DB クラスターのバックトラック', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/AuroraMySQL.Managing.Backtrack.html' },
    { title: 'Amazon DynamoDB とは', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/Introduction.html' },
    { title: 'Amazon DynamoDB のコアコンポーネント', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/HowItWorks.CoreComponents.html' },
    { title: 'DynamoDB のスループットキャパシティ', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/capacity-mode.html' },
    { title: 'DynamoDB のセカンダリインデックス', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/SecondaryIndexes.html' },
    { title: 'DynamoDB Accelerator（DAX）によるインメモリアクセラレーション', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/DAX.html' },
    { title: 'DynamoDB Streams の変更データキャプチャ', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/Streams.html' },
    { title: 'DynamoDB グローバルテーブル', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/GlobalTables.html' },
    { title: 'DynamoDB の有効期限（TTL）', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/TTL.html' },
    { title: 'DynamoDB のポイントインタイムリカバリ', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/Point-in-time-recovery.html' },
    { title: 'DynamoDB のテーブルクラス', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/HowItWorks.TableClasses.html' },
    { title: 'Amazon ElastiCache とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonElastiCache/latest/dg/WhatIs.html' },
    { title: 'Valkey、Memcached、Redis OSS のクラスターの比較', url: 'https://docs.aws.amazon.com/ja_jp/AmazonElastiCache/latest/dg/SelectEngine.html' },
    { title: 'ElastiCache のキャッシュ戦略', url: 'https://docs.aws.amazon.com/ja_jp/AmazonElastiCache/latest/dg/Strategies.html' },
    { title: 'ElastiCache のマルチ AZ によるダウンタイムの最小化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonElastiCache/latest/dg/AutoFailover.html' },
    { title: 'Amazon Redshift とは', url: 'https://docs.aws.amazon.com/ja_jp/redshift/latest/mgmt/welcome.html' },
    { title: 'Amazon Redshift の列指向ストレージ', url: 'https://docs.aws.amazon.com/ja_jp/redshift/latest/dg/c_columnar_storage_disk_mem_mgmnt.html' },
    { title: 'Amazon Redshift Spectrum', url: 'https://docs.aws.amazon.com/ja_jp/redshift/latest/dg/c-using-spectrum.html' },
    { title: 'Amazon Redshift Serverless とは', url: 'https://docs.aws.amazon.com/ja_jp/redshift/latest/mgmt/serverless-whatis.html' },
    { title: 'Amazon Redshift のスナップショットとバックアップ', url: 'https://docs.aws.amazon.com/ja_jp/redshift/latest/mgmt/working-with-snapshots.html' },
    { title: 'Amazon Redshift のスナップショットを別のリージョンにコピーする', url: 'https://docs.aws.amazon.com/ja_jp/redshift/latest/mgmt/cross-region-snapshot-copy.html' },
    { title: 'Amazon DocumentDB（MongoDB 互換）とは', url: 'https://docs.aws.amazon.com/ja_jp/documentdb/latest/developerguide/what-is.html' },
    { title: 'Amazon Neptune とは', url: 'https://docs.aws.amazon.com/ja_jp/neptune/latest/userguide/intro.html' },
    { title: 'Amazon Keyspaces（Apache Cassandra 向け）とは', url: 'https://docs.aws.amazon.com/ja_jp/keyspaces/latest/devguide/what-is-keyspaces.html' }
  ],
  questions: [
    {
      id: 'c06-q01',
      domain: 1,
      type: 'single',
      text: 'ある企業が、数年前に作成した Amazon RDS for MySQL の DB インスタンスで顧客情報を管理しています。社内のセキュリティ基準が改定され、すべてのデータベースで保管時の暗号化が必須になりましたが、この DB インスタンスは暗号化なしで作成されていました。既存のデータを保持したまま、この要件を満たす方法はどれですか。',
      choices: [
        'DB スナップショットを取得し、暗号化を有効にしてコピーしたスナップショットから新しい DB インスタンスを復元して、接続先を切り替える',
        'DB インスタンスの設定を変更して保管時の暗号化を有効にし、次のメンテナンスウィンドウで適用されるのを待つ',
        'DB インスタンスをマルチ AZ 配置に変更し、手動でフェイルオーバーさせて、新しく作られた側をプライマリにする',
        'DB インスタンスのパラメータグループを変更し、クライアントからの接続に SSL/TLS を必須にする'
      ],
      answer: [0],
      explanation: 'RDS の保管時の暗号化は、既存の DB インスタンスの設定を変更して有効にすることができません。暗号化された新しい DB インスタンスを作って切り替える必要があり、スナップショットを暗号化してコピーし、そこから復元するのが代表的な手順です。',
      choiceNotes: [
        '正解。スナップショットのコピー時に暗号化を有効にでき、そのコピーから復元した DB インスタンスは暗号化されます。データはスナップショットの時点のものが引き継がれます。',
        '既存の DB インスタンスを変更して保管時の暗号化を有効にすることはできません。暗号化するかどうかは DB インスタンスの作成時に決まります。',
        'マルチ AZ 配置は可用性のための機能です。スタンバイはプライマリと同じ暗号化の状態で作られるので、フェイルオーバーしても暗号化されません。',
        'SSL/TLS が保護するのは転送中のデータです。ストレージに保存されたデータを暗号化する、保管時の暗号化の要件は満たしません。'
      ],
      ref: { title: 'Amazon RDS リソースの暗号化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Overview.Encryption.html' }
    },
    {
      id: 'c06-q02',
      domain: 2,
      type: 'single',
      text: 'ある企業の受注システムは、単一のアベイラビリティーゾーンに配置した Amazon RDS for PostgreSQL の DB インスタンスを使用しています。アベイラビリティーゾーンの障害が発生してもデータベースが自動的に復旧し、コミット済みのデータが失われないようにする必要があります。アプリケーションの接続先の設定は変更したくありません。最も適切な解決策はどれですか。',
      choices: [
        'DB インスタンスをマルチ AZ 配置に変更し、別のアベイラビリティーゾーンにスタンバイを持たせる',
        '別のアベイラビリティーゾーンにリードレプリカを作成し、障害時に昇格させる',
        '自動バックアップの保持期間を 35 日に延長し、障害時にポイントインタイムリカバリを行う',
        'DB インスタンスをより大きなインスタンスクラスに変更し、ストレージの自動スケーリングを有効にする'
      ],
      answer: [0],
      explanation: 'マルチ AZ 配置では、別のアベイラビリティーゾーンのスタンバイへ同期的に複製され、障害時には自動でフェイルオーバーします。エンドポイントは変わらないので、アプリケーションの接続先を変更する必要がありません。',
      choiceNotes: [
        '正解。同期レプリケーションなのでコミット済みのデータは失われず、同じエンドポイントのまま自動でスタンバイに切り替わります。',
        'リードレプリカは非同期で複製されるため、直前の変更が失われる可能性があります。昇格は手動で、エンドポイントも変わるので接続先の変更が必要です。',
        'ポイントインタイムリカバリは新しい DB インスタンスを作成する復元で、自動では行われず、時間もかかります。エンドポイントも変わります。',
        'インスタンスクラスやストレージを大きくしても、DB インスタンスは 1 つのアベイラビリティーゾーンにしかないので、ゾーンの障害には耐えられません。'
      ],
      ref: { title: 'Amazon RDS のマルチ AZ DB インスタンス配置', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html' }
    },
    {
      id: 'c06-q03',
      domain: 2,
      type: 'single',
      text: 'ある企業は、Amazon API Gateway と AWS Lambda で構成した API から、Amazon RDS for MySQL のマルチ AZ DB インスタンスにアクセスしています。アクセスが急増すると Lambda 関数の同時実行数が増え、データベースが接続数の上限に達して「too many connections」エラーが発生します。アプリケーションのコードをほとんど変更せずに、急増時にも安定して処理できるようにする方法はどれですか。',
      choices: [
        'Amazon RDS Proxy を作成し、Lambda 関数の接続先をプロキシのエンドポイントに変更する',
        'DB インスタンスにリードレプリカを追加し、Lambda 関数の接続先をリードレプリカに変更する',
        'Lambda 関数に割り当てるメモリを増やし、1 回あたりの実行時間を短くする',
        'DB インスタンスのストレージを、プロビジョンド IOPS SSD に変更する'
      ],
      answer: [0],
      explanation: 'RDS Proxy はデータベース接続をプールして共有するので、Lambda 関数が大量に同時実行されても、データベース側の接続数を抑えられます。多くの場合、接続先をプロキシのエンドポイントに変えるだけで導入できます。',
      choiceNotes: [
        '正解。プロキシが少数のデータベース接続を使い回すので、Lambda 関数の同時実行数が増えても接続数の上限に達しにくくなります。',
        'リードレプリカにも接続数の上限があり、関数ごとに接続を開く状況は変わりません。読み取り専用なので、書き込みを行う処理も動かなくなります。',
        'メモリを増やしても、同時に実行される関数の数だけ接続が開かれる状況は変わりません。',
        'プロビジョンド IOPS はストレージの I/O 性能を高めるもので、接続数の上限の問題は解決しません。'
      ],
      ref: { title: 'Amazon RDS Proxy', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/rds-proxy.html' }
    },
    {
      id: 'c06-q04',
      domain: 2,
      type: 'single',
      text: 'ある金融サービス企業は、東京リージョンの Amazon Aurora MySQL DB クラスターで取引データを管理しています。事業継続計画により、東京リージョン全体が利用できなくなった場合でも、目標復旧時点（RPO）を数秒、目標復旧時間（RTO）を数分以内に抑えることが求められています。運用の負荷が最も小さい解決策はどれですか。',
      choices: [
        'Aurora Global Database を構成し、大阪リージョンにセカンダリ DB クラスターを追加する',
        '東京リージョンの別のアベイラビリティーゾーンに Aurora レプリカを追加する',
        'DB クラスターのスナップショットを毎日取得し、大阪リージョンにコピーする',
        'バックトラックを有効にし、障害時に DB クラスターを障害発生前の時点まで巻き戻す'
      ],
      answer: [0],
      explanation: 'Aurora Global Database は、別のリージョンのセカンダリクラスターへ通常 1 秒未満の遅れで複製します。リージョン障害時にはセカンダリを昇格でき、RPO は通常数秒、RTO は数分程度に収まります。',
      choiceNotes: [
        '正解。ストレージ層でリージョン間の複製が行われ、障害時にはセカンダリクラスターを昇格させて復旧できます。複製の仕組みを自分で運用する必要もありません。',
        'Aurora レプリカはアベイラビリティーゾーンの障害には有効ですが、同じリージョン内にあるため、リージョン全体の障害には耐えられません。',
        '1 日 1 回のスナップショットでは、最大で 1 日分のデータを失います。復元にも時間がかかり、RPO 数秒・RTO 数分を満たしません。',
        'バックトラックは同じクラスターを過去の時点へ巻き戻す機能で、誤操作からの復旧に使います。リージョン障害への備えにはなりません。'
      ],
      ref: { title: 'Amazon Aurora Global Database の使用', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html' }
    },
    {
      id: 'c06-q05',
      domain: 2,
      type: 'multi',
      text: 'あるモバイルゲーム会社は、プレイヤーのデータを東京リージョンの Amazon DynamoDB テーブルに保存しています。新たに 2 つの要件が決まりました。1 つ目は、アプリケーションの不具合で誤ってデータを書き換えた場合に、過去 30 日以内の任意の時点の状態を復元できること。2 つ目は、東京リージョンで障害が発生しても、別のリージョンで読み取りと書き込みを続けられることです。運用の負荷を最小にしてこれらの要件を満たすには、どの対応を組み合わせればよいですか。（2つ選択）',
      choices: [
        'テーブルのポイントインタイムリカバリを有効にする',
        'DynamoDB Accelerator（DAX）のクラスターを複数のアベイラビリティーゾーンに配置する',
        'グローバルテーブルを構成し、別のリージョンにレプリカテーブルを追加する',
        'DynamoDB Streams を有効にし、変更内容を AWS Lambda 関数で別のリージョンのテーブルに書き込む',
        '毎日 1 回オンデマンドバックアップを取得し、30 日間保持する'
      ],
      answer: [0, 2],
      explanation: 'ポイントインタイムリカバリは、最大 35 日前までの任意の時点に秒単位で復元できます。グローバルテーブルは複数のリージョンへ自動で複製し、どのリージョンでも読み書きできるので、リージョン障害時も処理を続けられます。',
      choiceNotes: [
        '正解。継続的なバックアップにより、過去 35 日以内の任意の時点の状態を新しいテーブルに復元できます。',
        'DAX は読み取りを高速にするインメモリキャッシュです。データの復元にも、リージョン障害への備えにもなりません。',
        '正解。グローバルテーブルのレプリカは、どのリージョンでも読み取りと書き込みを受け付けます。複製は DynamoDB が管理します。',
        '複製の処理を自分で作って運用することになり、運用の負荷が大きくなります。別のリージョンでの書き込みを元のテーブルへ戻す仕組みも別途必要です。',
        '1 日 1 回のバックアップでは、取得した時点にしか戻せません。任意の時点の状態を復元するという要件を満たしません。'
      ],
      ref: { title: 'DynamoDB のポイントインタイムリカバリ', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/Point-in-time-recovery.html' }
    },
    {
      id: 'c06-q06',
      domain: 3,
      type: 'single',
      text: 'ある小売企業は、Amazon RDS for MySQL のマルチ AZ DB インスタンスを注文処理に使用しています。経営企画部門が日中に実行する集計クエリの負荷で、注文処理の応答が遅くなっています。集計には数分前までのデータが反映されていれば十分です。注文処理への影響をなくす、最も適切な解決策はどれですか。',
      choices: [
        'リードレプリカを作成し、集計クエリの接続先をリードレプリカに変更する',
        '集計クエリの接続先を、マルチ AZ 配置のスタンバイ DB インスタンスに変更する',
        'ストレージの自動スケーリングを有効にし、集計クエリが使う空き容量を確保する',
        'DB インスタンスの前段に Amazon RDS Proxy を配置し、集計クエリの接続をプールする'
      ],
      answer: [0],
      explanation: '読み取りの負荷をプライマリから切り離すには、リードレプリカを使います。非同期の複製なのでわずかな遅れはありますが、数分前までのデータでよいという要件なら問題になりません。',
      choiceNotes: [
        '正解。集計クエリをリードレプリカで実行すれば、プライマリは注文処理に専念できます。',
        'マルチ AZ DB インスタンス配置のスタンバイは待機専用で、読み取りのクエリを受け付けません。',
        'ストレージの自動スケーリングは容量の不足に備える機能です。集計クエリによる CPU や I/O の負荷は減りません。',
        'RDS Proxy は接続をプールする機能です。集計クエリは引き続きプライマリで実行されるので、負荷は変わりません。'
      ],
      ref: { title: 'DB インスタンスのリードレプリカの操作', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/USER_ReadRepl.html' }
    },
    {
      id: 'c06-q07',
      domain: 3,
      type: 'multi',
      text: 'あるメディア企業の Web アプリケーションは、プライマリ DB インスタンス 1 つだけの Amazon Aurora PostgreSQL DB クラスターを使用しています。記事の閲覧による読み取りがクエリ全体の 9 割を占め、アクセスが集中する時間帯にはプライマリの CPU 使用率が上限に達します。読み取りの負荷は時間帯によって大きく変わります。読み取りの処理能力を負荷に合わせて自動的に増減させるには、どの対応を組み合わせればよいですか。（2つ選択）',
      choices: [
        'Aurora レプリカを追加し、Aurora Auto Scaling でレプリカの数を負荷に応じて増減させる',
        'アプリケーションの読み取りクエリの接続先を、リーダーエンドポイントに変更する',
        'アプリケーションのすべてのクエリの接続先を、クラスターエンドポイントに統一する',
        '読み取りクエリの接続先として、特定の Aurora レプリカのインスタンスエンドポイントを設定する',
        'Aurora のクローンを作成し、読み取りクエリの接続先をクローンに変更する'
      ],
      answer: [0, 1],
      explanation: 'Aurora レプリカは読み取りを受け持ち、Aurora Auto Scaling で数を自動的に増減できます。リーダーエンドポイントは接続をすべての Aurora レプリカに分散するので、増えたレプリカにも読み取りが振り分けられます。',
      choiceNotes: [
        '正解。読み取りを Aurora レプリカに任せ、その数を負荷に応じて自動で調整できます。',
        '正解。リーダーエンドポイントはクラスター内の Aurora レプリカに接続を分散します。レプリカの数が変わっても、アプリケーションの設定は変える必要がありません。',
        'クラスターエンドポイントは常にプライマリを指します。読み取りもプライマリに集中したままで、レプリカを追加しても使われません。',
        'インスタンスエンドポイントは特定の 1 インスタンスにしか接続しません。Auto Scaling で追加されたレプリカに読み取りが分散されません。',
        'クローンは作成した時点のデータを持つ独立したクラスターです。元のクラスターの更新は反映されず、読み取りの分散には使えません。'
      ],
      ref: { title: 'Amazon Aurora のエンドポイント接続', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/Aurora.Overview.Endpoints.html' }
    },
    {
      id: 'c06-q08',
      domain: 3,
      type: 'single',
      text: 'あるゲーム会社が、プレイヤーのスコアをリアルタイムに順位付けするランキング機能を開発しています。スコアは頻繁に更新され、上位 100 位の取得は 1 ミリ秒未満で応答する必要があります。また、ノードに障害が発生したときは、別のアベイラビリティーゾーンのレプリカへ自動的に切り替わらなければなりません。最も適切な解決策はどれですか。',
      choices: [
        'マルチ AZ を有効にした Amazon ElastiCache for Valkey のクラスターを作成し、ソート済みセットで順位を管理する',
        '複数のノードを持つ Amazon ElastiCache for Memcached のクラスターを作成し、スコアをキーと値で保存する',
        'Amazon RDS for MySQL にリードレプリカを追加し、順位を求めるクエリをリードレプリカで実行する',
        'Amazon Redshift のクラスターにスコアを読み込み、順位を求めるクエリを定期的に実行する'
      ],
      answer: [0],
      explanation: 'Valkey／Redis OSS のソート済みセットは、要素を値の順に保ったまま更新できるので、ランキングに適しています。レプリケーションとマルチ AZ の自動フェイルオーバーにも対応しています。',
      choiceNotes: [
        '正解。インメモリで高速に応答し、ソート済みセットで順位を管理できます。マルチ AZ を有効にすれば、障害時に別のアベイラビリティーゾーンのレプリカへ自動で切り替わります。',
        'Memcached は単純なキーと値だけを扱い、ソート済みセットがありません。レプリケーションと自動フェイルオーバーにも対応していません。',
        '頻繁に更新されるスコアを毎回並べ替えるクエリは負荷が高く、1 ミリ秒未満の応答は期待できません。リードレプリカの昇格も自動ではありません。',
        'Redshift は大量データの分析のためのデータウェアハウスです。頻繁な更新とリアルタイムの応答が必要な用途には向きません。'
      ],
      ref: { title: 'Valkey、Memcached、Redis OSS のクラスターの比較', url: 'https://docs.aws.amazon.com/ja_jp/AmazonElastiCache/latest/dg/SelectEngine.html' }
    },
    {
      id: 'c06-q09',
      domain: 3,
      type: 'single',
      text: 'あるニュース配信アプリケーションは、記事のメタデータを Amazon DynamoDB テーブルから読み取っています。人気の記事に読み取りが集中しており、応答時間を現在の数ミリ秒からマイクロ秒単位に短縮することが求められています。読み取りは結果整合性で問題ありません。アプリケーションの変更を最小限に抑えられる解決策はどれですか。',
      choices: [
        'DynamoDB Accelerator（DAX）のクラスターを作成し、アプリケーションの読み取りを DAX 経由に変更する',
        'Amazon ElastiCache のクラスターを作成し、キャッシュを読み書きする処理をアプリケーションに実装する',
        'テーブルをプロビジョンドモードにして、読み込みキャパシティユニットを増やす',
        'テーブルにグローバルセカンダリインデックスを追加し、インデックスに対してクエリを実行する'
      ],
      answer: [0],
      explanation: 'DAX は DynamoDB 専用のインメモリキャッシュで、結果整合性の読み取りをマイクロ秒単位で返します。DynamoDB と API 互換なので、アプリケーションの変更は最小限で済みます。',
      choiceNotes: [
        '正解。DAX は DynamoDB と同じ API で使えるので、キャッシュの処理を自分で実装しなくても、繰り返される読み取りをマイクロ秒単位で返せます。',
        'ElastiCache でも高速にできますが、キャッシュの読み込み・更新・無効化の処理をアプリケーションに実装する必要があり、変更が大きくなります。',
        'キャパシティを増やすと処理できるリクエストの量は増えますが、1 回の読み取りの応答時間はミリ秒台のままです。',
        'グローバルセカンダリインデックスは別のキーで検索するための機能です。応答時間をマイクロ秒単位にすることはできません。'
      ],
      ref: { title: 'DynamoDB Accelerator（DAX）によるインメモリアクセラレーション', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/DAX.html' }
    },
    {
      id: 'c06-q10',
      domain: 3,
      type: 'single',
      text: 'ある EC サイトは、注文データを Amazon DynamoDB テーブルに保存しています。テーブルのパーティションキーは顧客 ID、ソートキーは注文日時です。稼働中のこのテーブルに対して、「配送ステータスが未発送の注文を、顧客をまたいで効率よく取得する」機能を新たに追加することになりました。最も適切な解決策はどれですか。',
      choices: [
        '配送ステータスをパーティションキーとするグローバルセカンダリインデックスを追加し、インデックスに対してクエリを実行する',
        '配送ステータスをソートキーとするローカルセカンダリインデックスを既存のテーブルに追加し、インデックスに対してクエリを実行する',
        'テーブル全体をスキャンし、フィルター式で配送ステータスが未発送の項目だけに絞り込む',
        'DynamoDB Accelerator（DAX）のクラスターを作成し、配送ステータスを指定した読み取りをキャッシュする'
      ],
      answer: [0],
      explanation: 'テーブルのパーティションキーとは別の属性で検索するには、グローバルセカンダリインデックスを使います。グローバルセカンダリインデックスは、稼働中のテーブルにも後から追加できます。',
      choiceNotes: [
        '正解。配送ステータスをキーにしたインデックスを使えば、顧客 ID に関係なく、未発送の注文だけを効率よく取得できます。',
        'ローカルセカンダリインデックスはテーブルの作成時にしか作れません。また、パーティションキーがテーブルと同じ顧客 ID になるので、顧客をまたいだ検索には使えません。',
        'スキャンはテーブルのすべての項目を読むため、データが増えるほど遅くなり、読み取りの費用もかさみます。',
        'DAX は読み取りの結果をキャッシュして高速にする機能です。キーを指定できない検索を効率よくするものではありません。'
      ],
      ref: { title: 'DynamoDB のセカンダリインデックス', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/SecondaryIndexes.html' }
    },
    {
      id: 'c06-q11',
      domain: 3,
      type: 'single',
      text: 'ある製造業の企業は、複数の業務システムから集めた数十テラバイトの販売データに対して、BI ツールから複雑な結合と集計の SQL クエリを実行したいと考えています。あわせて、Amazon S3 に保存している過去のログも、データベースに読み込まずに SQL で分析する必要があります。最も適切な解決策はどれですか。',
      choices: [
        'Amazon Redshift をデータウェアハウスとして使用し、S3 のデータには Redshift Spectrum でクエリを実行する',
        'Amazon RDS for PostgreSQL のリードレプリカを作成し、集計クエリをリードレプリカで実行する',
        'Amazon DynamoDB にデータを保存し、グローバルセカンダリインデックスで集計に必要な検索を行う',
        'Amazon ElastiCache にデータを読み込み、集計の結果をインメモリで計算する'
      ],
      answer: [0],
      explanation: 'Redshift は列指向ストレージと超並列処理により、大量のデータに対する複雑な結合・集計を高速に実行するデータウェアハウスです。Redshift Spectrum を使えば、S3 上のファイルを読み込まずに SQL でクエリできます。',
      choiceNotes: [
        '正解。大量データの分析に適した列指向のデータウェアハウスで、S3 のデータも Redshift Spectrum で直接クエリできます。',
        'RDS は取引の処理に向いたデータベースで、数十テラバイトに対する複雑な集計には向きません。S3 上のデータを読み込まずにクエリすることもできません。',
        'DynamoDB はキーを指定した読み書きのためのデータベースで、表の結合や複雑な集計の SQL は実行できません。',
        'ElastiCache はキャッシュやセッションのためのインメモリデータストアです。SQL による結合・集計の基盤にはなりません。'
      ],
      ref: { title: 'Amazon Redshift Spectrum', url: 'https://docs.aws.amazon.com/ja_jp/redshift/latest/dg/c-using-spectrum.html' }
    },
    {
      id: 'c06-q12',
      domain: 4,
      type: 'single',
      text: 'あるスタートアップ企業は、開発環境用に Amazon Aurora PostgreSQL DB クラスターを使用しています。開発者が利用する時間帯は日によって異なり、まったく接続がない時間が 1 日の大半を占めます。利用のたびに手作業で起動や停止を行うことは避けたいと考えています。コンピューティングのコストを最も抑えられる解決策はどれですか。',
      choices: [
        '最小キャパシティを 0 ACU に設定した Aurora Serverless v2 を使用し、接続がない間は自動的に一時停止させる',
        'プロビジョンドの DB インスタンスに対してリザーブド DB インスタンスを購入し、常時稼働させる',
        'プロビジョンドの DB インスタンスに Aurora レプリカを追加し、Aurora Auto Scaling を設定する',
        'DB クラスターを、マルチ AZ 配置の Amazon RDS for PostgreSQL の DB インスタンスに移行する'
      ],
      answer: [0],
      explanation: 'Aurora Serverless は、最小キャパシティを 0 ACU にすると、接続がない間は自動的に一時停止し、その間はインスタンスのキャパシティに課金されません。接続があれば自動で再開するので、手作業も不要です。',
      choiceNotes: [
        '正解。使われていない時間のコンピューティングの料金がなくなり、起動や停止の手作業も要りません。',
        'リザーブド DB インスタンスは、常時稼働するデータベースの割引です。大半の時間が使われていない環境では、使わない時間にも支払うことになります。',
        'Aurora Auto Scaling が増減させるのは Aurora レプリカの数です。プライマリは常時稼働のままで、レプリカの分だけ費用が増えます。',
        'マルチ AZ 配置は可用性のための構成で、スタンバイの分だけ費用が増えます。接続がない時間の料金も減りません。'
      ],
      ref: { title: 'Aurora Serverless の使用', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html' }
    },
    {
      id: 'c06-q13',
      domain: 4,
      type: 'single',
      text: 'ある企業が、新しいキャンペーンサイトのバックエンドに Amazon DynamoDB を採用します。アクセスの量は事前に予測できず、テレビ放映の直後に数分間だけ急増し、それ以外の時間はほとんどアクセスがありません。キャパシティの見積もりや調整の作業を行わずに、使った分だけ支払いたいと考えています。最も適切なキャパシティの設定はどれですか。',
      choices: [
        'オンデマンドモードを使用し、実行したリクエストの分だけ支払う',
        'プロビジョンドモードを使用し、想定される最大のアクセス量に合わせてキャパシティを設定する',
        'プロビジョンドモードを使用し、リザーブドキャパシティを購入する',
        'プロビジョンドモードを使用し、最小値を低く設定した Auto Scaling を有効にする'
      ],
      answer: [0],
      explanation: 'オンデマンドモードはキャパシティの指定が不要で、リクエストの量に自動で対応し、実行した読み書きの分だけ課金されます。予測できない、急増するワークロードや、使われない時間が長いワークロードに適しています。',
      choiceNotes: [
        '正解。キャパシティの計画が不要で、アクセスがない時間は読み書きの料金が発生しません。',
        '最大のアクセス量に合わせて確保すると、ほとんどアクセスがない時間にも、確保したキャパシティに対して課金されます。',
        'リザーブドキャパシティは、安定して使い続けるキャパシティを割引で確保するものです。大半の時間が使われないワークロードには合いません。',
        'Auto Scaling は反応までに数分かかるので、数分間だけの急増には追いつけず、リクエストがスロットリングされるおそれがあります。最小値・最大値・目標使用率の見積もりと見直しも必要で、アクセスがない時間も最小値の分は課金されます。'
      ],
      ref: { title: 'DynamoDB のスループットキャパシティ', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/capacity-mode.html' }
    },
    {
      id: 'c06-q14',
      domain: 4,
      type: 'multi',
      text: 'ある企業は、Amazon EC2 インスタンス上で 3 種類のデータベースを自己管理しています。MongoDB を使う商品カタログ、Apache Cassandra を使う計測データの蓄積、そして Gremlin で利用者同士のつながりをたどるグラフデータベースです。パッチ適用やバックアップにかかる運用コストを減らすため、それぞれをマネージドサービスへ移行します。アプリケーションの変更を最小限にするには、どの移行先を選べばよいですか。（3つ選択）',
      choices: [
        'MongoDB の商品カタログを Amazon DocumentDB に移行する',
        'Apache Cassandra の計測データを Amazon Keyspaces に移行する',
        'グラフデータベースを Amazon Neptune に移行する',
        'MongoDB の商品カタログを Amazon DynamoDB に移行する',
        'Apache Cassandra の計測データを Amazon Redshift に移行する',
        'グラフデータベースを Amazon Aurora に移行する'
      ],
      answer: [0, 1, 2],
      explanation: '既存の製品と互換性のあるマネージドサービスを選べば、アプリケーションの変更を小さく抑えたまま、運用の作業を AWS に任せられます。MongoDB には DocumentDB、Cassandra には Keyspaces、グラフには Neptune が対応します。',
      choiceNotes: [
        '正解。DocumentDB は MongoDB と互換性があり、既存のアプリケーションのコードやドライバーをそのまま使えます。',
        '正解。Keyspaces は Apache Cassandra と互換性のある、サーバーレスのマネージドサービスです。',
        '正解。Neptune はマネージドのグラフデータベースで、Gremlin に対応しています。',
        'DynamoDB は MongoDB と互換性がありません。データモデルとアプリケーションのデータアクセスの処理を作り直す必要があります。',
        'Redshift は分析のためのデータウェアハウスで、Cassandra と互換性がありません。アプリケーションの作り直しが必要です。',
        'Aurora はリレーショナルデータベースです。グラフのデータモデルと Gremlin のクエリを、表と SQL に作り直す必要があります。'
      ],
      ref: { title: 'AWS データベースサービスの選択（意思決定ガイド）', url: 'https://docs.aws.amazon.com/ja_jp/decision-guides/latest/databases-on-aws-how-to-choose/databases-on-aws-how-to-choose.html' }
    },
    {
      id: 'c06-q15',
      domain: 4,
      type: 'single',
      text: 'ある企業は、Amazon RDS for PostgreSQL の DB インスタンスで会計データを管理しています。障害や誤操作に備えて直近 7 日間は任意の時点に復元できる必要があり、さらに監査のために毎月末時点のデータを 7 年間保持しなければなりません。バックアップのストレージコストを抑えながら、これらの要件を満たす方法はどれですか。',
      choices: [
        '自動バックアップの保持期間を 7 日に設定し、月末ごとに手動の DB スナップショットを取得して 7 年間保持する',
        '自動バックアップの保持期間を 7 年に設定し、ポイントインタイムリカバリで月末の時点に復元できるようにする',
        '自動バックアップの保持期間を 35 日に設定し、毎日手動の DB スナップショットを取得して 7 年間保持する',
        '自動バックアップを無効にし、リードレプリカを作成して 7 年間稼働させ続ける'
      ],
      answer: [0],
      explanation: '任意の時点への復元が必要な期間は自動バックアップでまかない、それより長い保管は必要な時点だけを手動スナップショットで残します。手動スナップショットは削除するまで保持されます。',
      choiceNotes: [
        '正解。直近 7 日間はポイントインタイムリカバリで任意の時点に戻せ、月末のスナップショットだけを長期保管するので、バックアップの量を必要最小限にできます。',
        '自動バックアップの保持期間は最大 35 日です。7 年に設定することはできません。',
        '要件は満たせますが、必要なのは 7 日間の任意の時点と月末の時点だけです。保持期間を 35 日にし、毎日のスナップショットを 7 年分残すと、バックアップのストレージコストが不要に増えます。',
        'リードレプリカは現在のデータの複製で、過去の時点のデータを保持しません。自動バックアップを無効にすると、任意の時点への復元もできなくなります。'
      ],
      ref: { title: 'Amazon RDS のバックアップ保持期間', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/USER_WorkingWithAutomatedBackups.BackupRetention.html' }
    }
  ]
});
