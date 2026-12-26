SAA.register({
  id: 1,
  title: '試験概要とAWSの基礎',
  summary: 'SAA-C03 の形式と出題分野を押さえたうえで、すべての設計判断の土台になるグローバルインフラ、責任共有モデル、Well-Architected フレームワーク、クラウド設計の基本原則を学びます。',
  tasks: ['1.1', '2.1', '2.2', '3.2', '4.2'],
  sections: [
    {
      id: 's1',
      title: 'SAA 試験の概要',
      html: `
<p>AWS Certified Solutions Architect - Associate（以下 SAA）は、AWS 上で<strong>要件に合ったシステムを設計できるか</strong>を問う認定試験です。現行の試験コードは <span class="k">SAA-C03</span> で、AWS のサービスを使った設計経験が 1 年以上ある人を想定しています。操作手順やコマンドを暗記する試験ではなく、「この要件ならどの構成が最適か」を選ぶ試験だと考えてください。</p>

<h3>試験の形式</h3>
<table>
<thead><tr><th>項目</th><th>内容</th></tr></thead>
<tbody>
<tr><th>問題数</th><td><span class="k">65 問</span>（採点対象 50 問＋採点対象外 15 問。どれが採点対象外かは分からない）</td></tr>
<tr><th>試験時間</th><td><span class="k">130 分</span>（1 問あたり 2 分）</td></tr>
<tr><th>出題形式</th><td>単一選択（4 択から 1 つ）と、複数選択（5 つ以上の選択肢から 2 つ以上）</td></tr>
<tr><th>スコア</th><td>100〜1,000 点の換算スコア。合格ラインは <span class="k">720 点</span></td></tr>
<tr><th>採点</th><td>分野ごとの足切りはなく、試験全体の点数だけで合否が決まる</td></tr>
<tr><th>未回答</th><td>不正解として扱われる。誤答による減点はない</td></tr>
<tr><th>有効期間</th><td>3 年</td></tr>
</tbody>
</table>
<p>誤答で減点されないので、分からない問題も<strong>必ず何かを選んで</strong>先へ進みます。複数選択の問題は、問題文に「2 つ選択」のように選ぶ数が書かれています。</p>

<h3>4 つの出題分野</h3>
<p>出題は 4 つの分野に分かれ、それぞれ配点の比率が決まっています。分野の名前は、後で学ぶ Well-Architected フレームワークの柱とほぼ対応しています。</p>
<figure class="fig"><svg viewBox="0 0 720 200" role="img" aria-label="SAA-C03 の 4 分野の配点。第1分野 セキュアな設計 30%、第2分野 レジリエントな設計 26%、第3分野 高パフォーマンスな設計 24%、第4分野 コスト最適化設計 20%">
  <rect class="b-p" x="40" y="40" width="192" height="76"/>
  <text class="t-b" x="136" y="72" text-anchor="middle">第1分野 30%</text>
  <text class="t" x="136" y="96" text-anchor="middle">セキュアな設計</text>
  <rect class="b-g" x="232" y="40" width="166" height="76"/>
  <text class="t-b" x="315" y="72" text-anchor="middle">第2分野 26%</text>
  <text class="t" x="315" y="96" text-anchor="middle">レジリエントな設計</text>
  <rect class="b-b" x="398" y="40" width="154" height="76"/>
  <text class="t-b" x="475" y="72" text-anchor="middle">第3分野 24%</text>
  <text class="t" x="475" y="96" text-anchor="middle">高パフォーマンス</text>
  <rect class="b-o" x="552" y="40" width="128" height="76"/>
  <text class="t-b" x="616" y="72" text-anchor="middle">第4分野 20%</text>
  <text class="t" x="616" y="96" text-anchor="middle">コスト最適化</text>
  <text class="t" x="136" y="148" text-anchor="middle">IAM・ネットワーク防御</text>
  <text class="t" x="136" y="168" text-anchor="middle">暗号化</text>
  <text class="t" x="315" y="148" text-anchor="middle">疎結合・スケーリング</text>
  <text class="t" x="315" y="168" text-anchor="middle">高可用性・災害対策</text>
  <text class="t" x="475" y="148" text-anchor="middle">ストレージ・DB・</text>
  <text class="t" x="475" y="168" text-anchor="middle">ネットワークの性能</text>
  <text class="t" x="616" y="148" text-anchor="middle">料金モデル・</text>
  <text class="t" x="616" y="168" text-anchor="middle">コスト管理</text>
</svg><figcaption>図1-1 SAA-C03 の出題分野と配点</figcaption></figure>
<p>配点が最も大きいのは<span class="k">セキュアなアーキテクチャの設計</span>（30%）です。IAM、ネットワークの防御、暗号化は範囲が広く、得点差がつきやすいので、早めに固めておきます。</p>

<h3>問題の読み方</h3>
<p>SAA の問題は、数文のシナリオ（会社の状況、現在の構成、要件、制約）と、「最も適切な解決策はどれですか」という設問でできています。選択肢の多くは<strong>技術的には動く</strong>ので、正解を 1 つに絞るのは問題文に書かれた<strong>決め手の要件</strong>です。次のような言葉を見つけたら印をつける習慣をつけてください。</p>
<table>
<thead><tr><th>問題文の言葉</th><th>選ぶ方向</th></tr></thead>
<tbody>
<tr><th>運用上のオーバーヘッドを最小に</th><td><span class="k">マネージドサービス</span>やサーバーレスを選ぶ。自分で EC2 に構築する選択肢は外す</td></tr>
<tr><th>最もコスト効率が高い</th><td>要件を満たす中で最も安い構成。過剰な冗長化や上位のサービスは外す</td></tr>
<tr><th>高可用性</th><td>複数のアベイラビリティーゾーンに分散する</td></tr>
<tr><th>リージョン障害に耐える／災害対策</th><td>複数のリージョンを使う</td></tr>
<tr><th>アプリケーションを変更せずに</th><td>コードの書き換えが必要な選択肢は外す</td></tr>
<tr><th>疎結合にする</th><td>キューやイベントをコンポーネントの間に挟む</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>65 問を 130 分で解く。合格ラインは 720 点で、分野ごとの足切りはない。</li>
<li>誤答の減点はないので、未回答を残さない。</li>
<li>正解を決めるのは「運用負荷を最小に」「最もコスト効率よく」などの決め手の要件。まずそれを探す。</li>
<li>「運用負荷を最小に」とあれば、マネージドサービスを使う選択肢が有力になる。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'グローバルインフラストラクチャ',
      html: `
<p>AWS の設備は、世界各地の<strong>リージョン</strong>と、その中の<strong>アベイラビリティーゾーン（AZ）</strong>という 2 段階の単位で構成されています。どの単位に分散させるかで「どの規模の障害に耐えられるか」が決まるので、可用性の問題はすべてこの構造の理解が前提になります。</p>

<h3>リージョンとアベイラビリティーゾーン</h3>
<p><span class="k">リージョン</span>は、データセンター群が置かれた地理的な場所です（東京、大阪、バージニア北部など）。リージョン同士は設備もソフトウェアも互いに独立していて、あるリージョンで作ったリソースやデータは、<strong>明示的に複製やコピーを設定しない限り他のリージョンには存在しません</strong>。この性質があるので、「データを国内に留める」という要件はリージョンの選び方で満たせます。</p>
<p><span class="k">アベイラビリティーゾーン（AZ）</span>は、リージョンの中にある 1 つ以上のデータセンターのまとまりで、電源・ネットワーク・接続がそれぞれ独立しています。各リージョンは <span class="k">3 つ以上</span>の AZ で構成されます。同じリージョンの AZ は、停電や洪水などの影響を同時に受けないよう物理的に離れていますが、低遅延の専用回線で結ばれているので、AZ をまたいだ<span class="k">同期レプリケーション</span>が実用的な速度で行えます。</p>
<figure class="fig"><svg viewBox="0 0 720 330" role="img" aria-label="1 つのリージョンの中に 3 つのアベイラビリティーゾーンがあり、各ゾーンは 1 つ以上のデータセンターで構成される。リージョンの外側にエッジロケーション、Local Zones、Wavelength Zones がある">
  <rect class="zone" x="20" y="20" width="474" height="290" rx="10"/>
  <text class="t-b" x="36" y="46">リージョン（例: 東京）</text>
  <rect class="zone" x="38" y="64" width="138" height="186" rx="8"/>
  <text class="t-b" x="107" y="88" text-anchor="middle">AZ-a</text>
  <rect class="b-b" x="52" y="104" width="110" height="40" rx="6"/>
  <text class="t" x="107" y="129" text-anchor="middle">データセンター</text>
  <rect class="b-b" x="52" y="158" width="110" height="40" rx="6"/>
  <text class="t" x="107" y="183" text-anchor="middle">データセンター</text>
  <text class="t-s" x="107" y="228" text-anchor="middle">電源・回線が独立</text>
  <rect class="zone" x="188" y="64" width="138" height="186" rx="8"/>
  <text class="t-b" x="257" y="88" text-anchor="middle">AZ-c</text>
  <rect class="b-b" x="202" y="104" width="110" height="40" rx="6"/>
  <text class="t" x="257" y="129" text-anchor="middle">データセンター</text>
  <text class="t-s" x="257" y="228" text-anchor="middle">電源・回線が独立</text>
  <rect class="zone" x="338" y="64" width="138" height="186" rx="8"/>
  <text class="t-b" x="407" y="88" text-anchor="middle">AZ-d</text>
  <rect class="b-b" x="352" y="104" width="110" height="40" rx="6"/>
  <text class="t" x="407" y="129" text-anchor="middle">データセンター</text>
  <rect class="b-b" x="352" y="158" width="110" height="40" rx="6"/>
  <text class="t" x="407" y="183" text-anchor="middle">データセンター</text>
  <text class="t-s" x="407" y="228" text-anchor="middle">電源・回線が独立</text>
  <text class="t" x="257" y="282" text-anchor="middle">AZ 間は低遅延の専用回線で接続（同期レプリケーションが可能）</text>
  <rect class="b-o" x="530" y="40" width="170" height="64" rx="6"/>
  <text class="t-b" x="615" y="68" text-anchor="middle">エッジロケーション</text>
  <text class="t-s" x="615" y="88" text-anchor="middle">CloudFront のキャッシュ拠点</text>
  <rect class="b-g" x="530" y="133" width="170" height="64" rx="6"/>
  <text class="t-b" x="615" y="161" text-anchor="middle">Local Zones</text>
  <text class="t-s" x="615" y="181" text-anchor="middle">大都市圏の近くで低遅延</text>
  <rect class="b-p" x="530" y="226" width="170" height="64" rx="6"/>
  <text class="t-b" x="615" y="254" text-anchor="middle">Wavelength Zones</text>
  <text class="t-s" x="615" y="274" text-anchor="middle">5G 通信事業者の網内</text>
  <line class="ln-d" x1="494" y1="72" x2="530" y2="72"/>
  <line class="ln-d" x1="494" y1="165" x2="530" y2="165"/>
  <line class="ln-d" x1="494" y1="258" x2="530" y2="258"/>
</svg><figcaption>図1-2 リージョン・アベイラビリティーゾーンと、ユーザーに近い拠点</figcaption></figure>

<h3>どこまで分散すれば何に耐えられるか</h3>
<table>
<thead><tr><th>構成</th><th>耐えられる障害</th><th>代表的な手段</th></tr></thead>
<tbody>
<tr><th>単一 AZ・単一インスタンス</th><td>なし（単一障害点）</td><td>—</td></tr>
<tr><th>単一 AZ・複数インスタンス</th><td>インスタンスの故障</td><td>Auto Scaling</td></tr>
<tr><th><span class="k">マルチ AZ</span></th><td>データセンター・AZ 単位の障害</td><td>ELB＋複数 AZ の Auto Scaling、RDS マルチ AZ</td></tr>
<tr><th><span class="k">マルチリージョン</span></th><td>リージョン全体の障害、広域災害</td><td>Route 53 のフェイルオーバー、クロスリージョンレプリケーション</td></tr>
</tbody>
</table>
<p>試験で「高可用性」とだけ書かれていれば、基本の答えはマルチ AZ です。マルチリージョンは費用も複雑さも増えるので、「リージョン障害に備える」「災害対策」「世界中のユーザーに低遅延で」といった要件があるときに選びます。</p>

<h3>ゾーン・リージョン・グローバルというサービスの単位</h3>
<p>AWS のサービスは、リソースがどの単位に属するかで性質が変わります。</p>
<ul>
<li><strong>ゾーンサービス</strong>: リソースが特定の AZ に属します。<span class="k">EC2 インスタンス</span>と EBS ボリュームが代表で、AZ の障害に耐えるには利用者が複数の AZ に配置する必要があります。</li>
<li><strong>リージョンサービス</strong>: AWS が複数の AZ にまたがって運用します。<span class="k">Amazon S3</span>、DynamoDB、SQS、Lambda などは、利用者が何もしなくても単一の AZ の障害に耐えるように作られています。</li>
<li><strong>グローバルサービス</strong>: リソースが特定のリージョンに属しません。<span class="k">IAM</span>、Route 53、CloudFront などが該当します。</li>
</ul>
<p>「可用性を高めたい、ただし運用の手間はかけたくない」という問題でリージョンサービスやマネージドサービスが正解になりやすいのは、複数 AZ への分散を AWS が肩代わりしてくれるからです。</p>

<h3>ユーザーに近い場所で処理する拠点</h3>
<p>リージョンから遠いユーザーに対して遅延を小さくするための拠点が、目的別に用意されています。名前が似ているので、<strong>何を置けるか</strong>で区別します。</p>
<table>
<thead><tr><th>拠点</th><th>何をする場所か</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">エッジロケーション</span></th><td>CloudFront がコンテンツをキャッシュして配信する拠点。リージョンより数が多く、世界中に分散している</td><td>世界中のユーザーへ Web コンテンツを速く配信したい</td></tr>
<tr><th><span class="k">AWS Local Zones</span></th><td>大都市圏の近くにコンピューティングやストレージなどを置く、リージョンの延長</td><td>リージョンのない都市のユーザーに、数ミリ秒台の遅延でアプリケーションを提供したい</td></tr>
<tr><th><span class="k">AWS Wavelength</span></th><td>通信事業者の 5G ネットワークの中に AWS のコンピューティングとストレージを置く</td><td>5G のモバイル端末向けに超低遅延の処理をしたい</td></tr>
<tr><th><span class="k">AWS Outposts</span></th><td>AWS のハードウェアを自社のデータセンターに設置し、同じ API で使う</td><td>データを社内に置く必要がある、社内システムと低遅延でつなぎたい</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「高可用性」→ マルチ AZ。「リージョン障害・災害対策」→ マルチリージョン。</li>
<li>リージョンは互いに独立していて、データは明示的に複製しない限りリージョンの外に出ない。データの所在地の要件はリージョンの選択で満たす。</li>
<li>EC2 と EBS は AZ に属する。S3、DynamoDB、Lambda などは最初から複数 AZ で動く。</li>
<li>静的コンテンツを世界に速く届ける → CloudFront（エッジロケーション）。アプリケーション自体を都市の近くで動かす → Local Zones。5G 端末向け → Wavelength。自社データセンター内 → Outposts。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: '責任共有モデル',
      html: `
<p>責任共有モデルは、セキュリティとコンプライアンスの責任を <strong>AWS と利用者で分け合う</strong>という考え方です。AWS は<span class="k">クラウド「の」セキュリティ</span>（クラウドを動かす基盤そのもの）を、利用者は<span class="k">クラウド「における」セキュリティ</span>（基盤の上に自分が置いたもの）を担当します。</p>

<h3>AWS の責任と利用者の責任</h3>
<ul>
<li><strong>AWS の責任</strong>: データセンターの物理的なセキュリティ、ハードウェア、ネットワーク設備、<span class="k">仮想化基盤（ハイパーバイザー）</span>、マネージドサービスを動かしている OS やソフトウェア。</li>
<li><strong>利用者の責任</strong>: 自分のデータとその分類・暗号化の設定、<span class="k">IAM によるアクセス権限</span>、セキュリティグループなどのネットワーク設定、そして自分で管理する OS やアプリケーション。</li>
</ul>
<p>重要なのは、<strong>利用者の責任範囲は使うサービスによって変わる</strong>という点です。抽象度の高いサービスほど AWS が受け持つ範囲が広がり、利用者の作業は減ります。</p>
<figure class="fig"><svg viewBox="0 0 720 330" role="img" aria-label="責任共有モデルの比較表。データとアクセス権限はどのサービスでも利用者の責任。OS とミドルウェアのパッチは EC2 では利用者、RDS と S3 や Lambda では AWS の責任。仮想化基盤とハードウェアと施設は常に AWS の責任">
  <text class="t-b" x="287" y="38" text-anchor="middle">Amazon EC2</text>
  <text class="t-s" x="287" y="56" text-anchor="middle">仮想サーバー（IaaS）</text>
  <text class="t-b" x="452" y="38" text-anchor="middle">Amazon RDS</text>
  <text class="t-s" x="452" y="56" text-anchor="middle">マネージドサービス</text>
  <text class="t-b" x="617" y="38" text-anchor="middle">S3・Lambda など</text>
  <text class="t-s" x="617" y="56" text-anchor="middle">抽象化されたサービス</text>

  <text class="t-b" x="24" y="98">データ・アクセス権限</text>
  <text class="t-s" x="24" y="118">分類、暗号化の設定、IAM</text>
  <rect class="b-b" x="210" y="72" width="155" height="60" rx="6"/>
  <text class="t-b" x="287" y="107" text-anchor="middle">利用者</text>
  <rect class="b-b" x="375" y="72" width="155" height="60" rx="6"/>
  <text class="t-b" x="452" y="107" text-anchor="middle">利用者</text>
  <rect class="b-b" x="540" y="72" width="155" height="60" rx="6"/>
  <text class="t-b" x="617" y="107" text-anchor="middle">利用者</text>

  <text class="t-b" x="24" y="170">OS・ミドルウェア</text>
  <text class="t-s" x="24" y="190">導入、パッチ適用</text>
  <rect class="b-b" x="210" y="144" width="155" height="60" rx="6"/>
  <text class="t-b" x="287" y="179" text-anchor="middle">利用者</text>
  <rect class="b-o" x="375" y="144" width="155" height="60" rx="6"/>
  <text class="t-b" x="452" y="179" text-anchor="middle">AWS</text>
  <rect class="b-o" x="540" y="144" width="155" height="60" rx="6"/>
  <text class="t-b" x="617" y="179" text-anchor="middle">AWS</text>

  <text class="t-b" x="24" y="242">基盤・ハードウェア</text>
  <text class="t-s" x="24" y="262">仮想化基盤、物理施設</text>
  <rect class="b-o" x="210" y="216" width="155" height="60" rx="6"/>
  <text class="t-b" x="287" y="251" text-anchor="middle">AWS</text>
  <rect class="b-o" x="375" y="216" width="155" height="60" rx="6"/>
  <text class="t-b" x="452" y="251" text-anchor="middle">AWS</text>
  <rect class="b-o" x="540" y="216" width="155" height="60" rx="6"/>
  <text class="t-b" x="617" y="251" text-anchor="middle">AWS</text>

  <rect class="b-b" x="210" y="296" width="18" height="18" rx="3"/>
  <text class="t" x="236" y="310">利用者の責任</text>
  <rect class="b-o" x="375" y="296" width="18" height="18" rx="3"/>
  <text class="t" x="401" y="310">AWS の責任</text>
</svg><figcaption>図1-3 サービスの種類による責任範囲の違い</figcaption></figure>

<h3>サービスの種類ごとの具体例</h3>
<p><strong>EC2</strong> を使う場合、利用者は<span class="k">ゲスト OS のパッチ適用</span>、インストールしたソフトウェアの管理、<span class="k">セキュリティグループ</span>の設定をすべて自分で行います。AWS が受け持つのはホスト OS と仮想化基盤から下です。</p>
<p><strong>RDS</strong> のようなマネージドサービスでは、OS とデータベースエンジンの導入・パッチ適用を AWS が行います。利用者に残るのは、データベースのユーザーと権限、ネットワークからのアクセス制御、暗号化やバックアップ保持期間といった<strong>設定の選択</strong>です。</p>
<p><strong>S3 や DynamoDB</strong> のように抽象化されたサービスでは、利用者は OS もプラットフォームも意識しません。それでも、<span class="k">データの管理と暗号化オプションの選択</span>、IAM やバケットポリシーによる権限の設定は利用者の責任として残ります。「S3 バケットを誤って公開してしまった」のは AWS ではなく利用者側の設定の問題です。</p>
<div class="note"><h4>責任が両方にまたがるもの</h4>
<p>パッチ管理と構成管理は、対象が違うだけで両者に責任があります。AWS は基盤のパッチを当て、利用者はゲスト OS とアプリケーションのパッチを当てます。教育も同じで、AWS は AWS の従業員を、利用者は自社の従業員を教育します。</p></div>

<h3>監査への対応: AWS Artifact</h3>
<p>データセンターの物理的な管理は AWS の責任なので、利用者が現地を監査することはできません。代わりに、第三者機関による監査レポートを使って「AWS 側の管理策が有効である」ことを示します。<span class="k">AWS Artifact</span> は、SOC レポートや ISO 認証、PCI DSS などの AWS のセキュリティ・コンプライアンス文書をオンデマンドでダウンロードできるサービスです。AWS との契約（合意書）の確認と受諾もここで行えます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>EC2 のゲスト OS のパッチとセキュリティグループの設定は利用者の責任。ハイパーバイザーと物理設備は AWS の責任。</li>
<li>どのサービスを使っても、データ、暗号化の選択、IAM の権限設定は利用者に残る。</li>
<li>「パッチ適用などの運用作業を減らしたい」→ 責任範囲が小さくなるマネージドサービスへ移行する。</li>
<li>監査人から AWS のデータセンターの統制の証跡を求められたら、AWS Artifact でレポートを入手する。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'Well-Architected フレームワーク',
      html: `
<p>AWS Well-Architected フレームワークは、AWS が多数の顧客の設計を見てきた経験から、<strong>良い設計に共通する考え方</strong>をまとめたものです。SAA の試験ガイドには「Well-Architected フレームワークに基づいて解決策を設計する能力を検証する」と明記されていて、試験の 4 分野もこのフレームワークの柱に沿っています。</p>

<h3>6 本の柱</h3>
<table>
<thead><tr><th>柱</th><th>問われること</th><th>代表的な考え方</th></tr></thead>
<tbody>
<tr><th><span class="k">運用上の優秀性</span>（オペレーショナルエクセレンス）</th><td>ワークロードを効果的に運用し、継続的に改善できるか</td><td>運用をコードで行う、小さく頻繁に変更する、障害から学ぶ</td></tr>
<tr><th><span class="k">セキュリティ</span></th><td>データ・システム・資産を保護できるか</td><td>最小権限、全レイヤーでの防御、保管中と転送中の暗号化、追跡可能性</td></tr>
<tr><th><span class="k">信頼性</span></th><td>期待どおりの機能を、一貫して正しく実行し続けられるか</td><td>障害から自動復旧する、水平にスケールする、復旧手順をテストする</td></tr>
<tr><th><span class="k">パフォーマンス効率</span></th><td>要件に合うリソースを効率よく使い、需要の変化に追随できるか</td><td>目的に合ったサービスを選ぶ、サーバーレスを使う、世界に素早く展開する</td></tr>
<tr><th><span class="k">コスト最適化</span></th><td>最も低い価格でビジネス価値を届けられるか</td><td>使った分だけ払う、需要に合わせる、費用を計測して帰属を明らかにする</td></tr>
<tr><th><span class="k">持続可能性</span></th><td>環境への影響を継続的に小さくできるか</td><td>必要なリソースの総量を減らす、利用率を高める</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 250" role="img" aria-label="Well-Architected フレームワークの 6 本の柱のうち、セキュリティ、信頼性、パフォーマンス効率、コスト最適化の 4 本が、SAA 試験の第1分野から第4分野にそれぞれ対応する">
  <text class="t-b" x="20" y="28">Well-Architected フレームワークの 6 本の柱</text>
  <rect class="b" x="20" y="44" width="105" height="58" rx="6"/>
  <text class="t" x="72" y="68" text-anchor="middle">運用上の</text>
  <text class="t" x="72" y="88" text-anchor="middle">優秀性</text>
  <rect class="b-p" x="135" y="44" width="105" height="58" rx="6"/>
  <text class="t" x="187" y="78" text-anchor="middle">セキュリティ</text>
  <rect class="b-g" x="250" y="44" width="105" height="58" rx="6"/>
  <text class="t" x="302" y="78" text-anchor="middle">信頼性</text>
  <rect class="b-b" x="365" y="44" width="105" height="58" rx="6"/>
  <text class="t" x="417" y="68" text-anchor="middle">パフォーマンス</text>
  <text class="t" x="417" y="88" text-anchor="middle">効率</text>
  <rect class="b-o" x="480" y="44" width="105" height="58" rx="6"/>
  <text class="t" x="532" y="78" text-anchor="middle">コスト最適化</text>
  <rect class="b" x="595" y="44" width="105" height="58" rx="6"/>
  <text class="t" x="647" y="78" text-anchor="middle">持続可能性</text>
  <line class="ln" x1="187" y1="102" x2="187" y2="164" marker-end="url(#arr)"/>
  <line class="ln" x1="302" y1="102" x2="302" y2="164" marker-end="url(#arr)"/>
  <line class="ln" x1="417" y1="102" x2="417" y2="164" marker-end="url(#arr)"/>
  <line class="ln" x1="532" y1="102" x2="532" y2="164" marker-end="url(#arr)"/>
  <rect class="b-p" x="135" y="166" width="105" height="58" rx="6"/>
  <text class="t-b" x="187" y="190" text-anchor="middle">第1分野</text>
  <text class="t-s" x="187" y="210" text-anchor="middle">セキュアな設計</text>
  <rect class="b-g" x="250" y="166" width="105" height="58" rx="6"/>
  <text class="t-b" x="302" y="190" text-anchor="middle">第2分野</text>
  <text class="t-s" x="302" y="210" text-anchor="middle">レジリエント</text>
  <rect class="b-b" x="365" y="166" width="105" height="58" rx="6"/>
  <text class="t-b" x="417" y="190" text-anchor="middle">第3分野</text>
  <text class="t-s" x="417" y="210" text-anchor="middle">高パフォーマンス</text>
  <rect class="b-o" x="480" y="166" width="105" height="58" rx="6"/>
  <text class="t-b" x="532" y="190" text-anchor="middle">第4分野</text>
  <text class="t-s" x="532" y="210" text-anchor="middle">コスト最適化</text>
  <text class="t-s" x="20" y="200">SAA 試験の分野</text>
</svg><figcaption>図1-4 6 本の柱と SAA の出題分野の対応</figcaption></figure>

<h3>柱の間のトレードオフ</h3>
<p>柱はしばしば互いに引っ張り合います。たとえば、すべてをマルチリージョンで二重化すれば信頼性は上がりますが、コストは増えます。設計とは、ビジネスの要件に照らしてこの釣り合いを決めることです。試験の問題文に「最もコスト効率が高い」と「高可用性」が同時に書かれていたら、<strong>可用性の要件を満たす選択肢の中で最も安いもの</strong>を選ぶ、という順序で考えます。</p>

<h3>AWS Well-Architected Tool</h3>
<p><span class="k">AWS Well-Architected Tool</span> は、自分のワークロードについて柱ごとの質問に答えることで、ベストプラクティスとの差分（リスク）を洗い出し、改善計画を記録できるサービスです。「既存のワークロードを AWS のベストプラクティスに照らしてレビューしたい」という要件に対応します。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>柱は 6 本: 運用上の優秀性、セキュリティ、信頼性、パフォーマンス効率、コスト最適化、持続可能性。</li>
<li>試験の第 1〜4 分野は、セキュリティ、信頼性、パフォーマンス効率、コスト最適化の柱に対応する。</li>
<li>複数の要件があるときは、必須の要件（可用性・セキュリティなど）を満たす選択肢に絞ってから、コストや運用負荷で 1 つを選ぶ。</li>
<li>ワークロードをベストプラクティスに照らして評価する → AWS Well-Architected Tool。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'クラウド設計の基本原則',
      html: `
<p>ここでは、後の章で個別のサービスを学ぶときに繰り返し出てくる設計の考え方をまとめます。SAA の正解の多くは、この節の原則のどれかを具体的なサービスで実現したものです。</p>

<h3>まず言葉をそろえる</h3>
<table>
<thead><tr><th>用語</th><th>意味</th></tr></thead>
<tbody>
<tr><th><span class="k">可用性</span></th><td>ある時点でシステムが設計どおりの機能を提供できている度合い。「止まらないこと」</td></tr>
<tr><th><span class="k">耐久性</span></th><td>保存したデータが失われないこと。可用性とは別の指標（一時的に読めなくてもデータが残っていれば耐久性は保たれている）</td></tr>
<tr><th><span class="k">スケーラビリティ</span></th><td>需要の増加に合わせて処理能力を拡大できること</td></tr>
<tr><th><span class="k">弾力性（伸縮性）</span></th><td>必要なときにリソースを増やし、不要になったら<strong>減らせる</strong>こと。クラウドでは自動化できる</td></tr>
<tr><th>耐障害性</th><td>一部が故障しても、性能を落とさずに動き続けられること。高可用性より厳しい要求</td></tr>
</tbody>
</table>
<div class="note"><h4>第 2 分野の「レジリエント」とは別の言葉</h4>
<p>試験の第 2 分野「レジリエントなアーキテクチャの設計」のレジリエント（Resilient）は、障害から回復して動き続ける力を指します。古い教材では「弾力性に優れた」と訳されていることがありますが、上の表の弾力性（伸縮性、Elasticity）とは意味が違うので、混同しないでください。</p></div>

<h3>垂直スケーリングと水平スケーリング</h3>
<p>処理能力を上げる方法は 2 つあります。<span class="k">垂直スケーリング（スケールアップ）</span>は 1 台をより大きなインスタンスタイプに替える方法で、<span class="k">水平スケーリング（スケールアウト）</span>は台数を増やす方法です。</p>
<figure class="fig"><svg viewBox="0 0 720 260" role="img" aria-label="垂直スケーリングは 1 台のインスタンスを大きくする方法で、上限があり単一障害点が残る。水平スケーリングは台数を増やす方法で、障害に強く台数で調整できるが、ステートレスであることが前提">
  <text class="t-b" x="180" y="34" text-anchor="middle">垂直スケーリング（スケールアップ）</text>
  <rect class="b-b" x="46" y="110" width="74" height="50" rx="6"/>
  <text class="t" x="83" y="140" text-anchor="middle">小さい</text>
  <line class="ln" x1="124" y1="135" x2="176" y2="135" marker-end="url(#arr)"/>
  <rect class="b-b" x="180" y="70" width="136" height="130" rx="6"/>
  <text class="t" x="248" y="130" text-anchor="middle">より大きな</text>
  <text class="t" x="248" y="150" text-anchor="middle">インスタンス 1 台</text>
  <text class="t-s" x="180" y="232" text-anchor="middle">サイズに上限があり、単一障害点が残る</text>
  <line class="ln-d" x1="360" y1="20" x2="360" y2="244"/>
  <text class="t-b" x="540" y="34" text-anchor="middle">水平スケーリング（スケールアウト）</text>
  <rect class="b-g" x="396" y="110" width="74" height="50" rx="6"/>
  <text class="t" x="433" y="140" text-anchor="middle">1 台</text>
  <line class="ln" x1="474" y1="135" x2="526" y2="135" marker-end="url(#arr)"/>
  <rect class="b-g" x="530" y="62" width="136" height="40" rx="6"/>
  <text class="t" x="598" y="87" text-anchor="middle">インスタンス</text>
  <rect class="b-g" x="530" y="115" width="136" height="40" rx="6"/>
  <text class="t" x="598" y="140" text-anchor="middle">インスタンス</text>
  <rect class="b-g" x="530" y="168" width="136" height="40" rx="6"/>
  <text class="t" x="598" y="193" text-anchor="middle">インスタンス</text>
  <text class="t-s" x="540" y="232" text-anchor="middle">台数で調整でき、1 台の故障に耐えられる</text>
</svg><figcaption>図1-5 垂直スケーリングと水平スケーリング</figcaption></figure>
<p>垂直スケーリングは手軽ですが、インスタンスの大きさには上限があり、1 台に依存する構成のままなので故障すれば全体が止まります。水平スケーリングは、ロードバランサーで複数台に処理を分散するので、1 台の故障が全体に波及しません。Well-Architected フレームワークも、水平スケーリングを「システムにコンピュータを追加して処理能力を増やすこと」と定義し、処理を多数のコンピュータに並列に分散できる点を利点に挙げています。需要が変動するワークロードには、<span class="k">Auto Scaling</span> で台数を自動的に増減させる水平スケーリングが基本の答えになります。</p>

<h3>ステートレスにする</h3>
<p>水平スケーリングが機能するには、どのインスタンスが処理しても同じ結果になる必要があります。インスタンスのローカルディスクやメモリにセッション情報を持つ<strong>ステートフル</strong>な作りでは、スケールインやインスタンスの故障でセッションが失われます。セッションなどの状態は <span class="k">ElastiCache</span> や DynamoDB のような外部のデータストアに、ファイルは S3 や EFS に置き、インスタンス自体は<span class="k">ステートレス</span>にします。</p>

<h3>疎結合にする</h3>
<p>コンポーネント同士が直接呼び合う<strong>密結合</strong>の構成では、呼び出し先の障害や遅延が呼び出し元にそのまま伝わります。間に<span class="k">キュー（Amazon SQS）</span>やロードバランサー、イベントバスを挟んで<span class="k">疎結合</span>にすると、片方が止まっても要求はキューに残り、復旧後に処理できます。受け側は自分のペースで取り出せるので、急なアクセス増もキューが吸収します。</p>
<figure class="fig"><svg viewBox="0 0 720 230" role="img" aria-label="密結合では Web 層が処理層を直接呼ぶため、処理層が止まると要求が失われる。疎結合では Web 層と処理層の間に SQS キューを置き、キューが要求を保持するので、処理層が止まっても要求は失われない">
  <text class="t-b" x="24" y="68">密結合</text>
  <rect class="b-b" x="130" y="40" width="120" height="46" rx="6"/>
  <text class="t" x="190" y="68" text-anchor="middle">Web 層</text>
  <line class="ln" x1="254" y1="63" x2="486" y2="63" marker-end="url(#arr)"/>
  <text class="t-s" x="370" y="52" text-anchor="middle">直接呼び出す</text>
  <rect class="b-r" x="490" y="40" width="120" height="46" rx="6"/>
  <text class="t" x="550" y="68" text-anchor="middle">処理層（停止）</text>
  <text class="t-s" x="370" y="106" text-anchor="middle">処理層が止まると、要求は失われる</text>
  <line class="ln-d" x1="20" y1="122" x2="700" y2="122"/>
  <text class="t-b" x="24" y="172">疎結合</text>
  <rect class="b-b" x="130" y="144" width="120" height="46" rx="6"/>
  <text class="t" x="190" y="172" text-anchor="middle">Web 層</text>
  <line class="ln" x1="254" y1="167" x2="306" y2="167" marker-end="url(#arr)"/>
  <rect class="b-o" x="310" y="144" width="120" height="46" rx="6"/>
  <text class="t" x="370" y="172" text-anchor="middle">SQS キュー</text>
  <line class="ln" x1="434" y1="167" x2="486" y2="167" marker-end="url(#arr)"/>
  <rect class="b-g" x="490" y="144" width="120" height="46" rx="6"/>
  <text class="t" x="550" y="172" text-anchor="middle">処理層</text>
  <text class="t-s" x="370" y="212" text-anchor="middle">キューが要求を保持し、処理層は復旧後に自分のペースで取り出す</text>
</svg><figcaption>図1-6 密結合と疎結合</figcaption></figure>

<h3>単一障害点をなくす</h3>
<p><span class="k">単一障害点（SPOF）</span>とは、そこが壊れるとシステム全体が止まる箇所のことです。1 台だけの EC2、1 つの AZ にしかないデータベース、1 つだけの NAT ゲートウェイなどが典型です。対策は、複数の AZ に冗長化し、ヘルスチェックで異常を検知して自動的に切り替えることです。バックアップは<strong>復旧</strong>の手段であり、単一障害点そのものをなくすわけではない点に注意します。</p>

<h3>容量を推測しない・使った分だけ払う</h3>
<p>オンプレミスでは最大の需要に合わせて機器を買うので、普段は余らせることになります。クラウドでは需要を監視してリソースを自動で増減でき、<strong>使った分だけ</strong>支払えばよいので、最大需要に合わせて常時確保する設計はコスト面で不利です。使われていない時間帯（夜間や休日の開発環境など）にリソースを止めることも、コスト最適化の基本です。</p>

<h3>マネージドサービスを使い、作業を自動化する</h3>
<p>EC2 にデータベースやメッセージキューを自分で構築することもできますが、パッチ適用、バックアップ、冗長化を自分で続けなければなりません。RDS、SQS、Lambda のようなマネージドサービスやサーバーレスを使えば、その作業を AWS に任せられます。また、環境の構築を手作業ではなく <span class="k">AWS CloudFormation</span> などのコード（Infrastructure as Code）で行えば、同じ環境を何度でも正確に再現でき、変更の履歴も追えます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>需要が変動する → Auto Scaling による水平スケーリング。1 台を大きくする案は、上限と単一障害点が残るので外れやすい。</li>
<li>スケールインでセッションが消える → セッションを ElastiCache や DynamoDB に外出ししてステートレスにする。</li>
<li>急増時に要求を失う、層同士を独立して拡張したい → SQS を挟んで疎結合にする。</li>
<li>単一障害点をなくす → 複数 AZ への冗長化。バックアップやスナップショットは復旧手段であって冗長化ではない。</li>
<li>「運用負荷を最小に」→ マネージドサービス、サーバーレス。「環境を繰り返し正確に構築」→ CloudFormation。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'このアプリでの学習の進め方',
      html: `
<p>SAA は範囲が広いので、1 章ずつ「読む → 隠して思い出す → 解く」を回すのが効率的です。</p>
<ol>
<li><strong>テキストを読む</strong>: まず図と「試験のポイント」に目を通してから本文を読むと、何が大事かが分かった状態で読めます。</li>
<li><strong>赤シートで確認する</strong>: 画面下の「赤シート」ボタンで赤い語句を隠し、文脈から思い出せるかを試します。隠れた語句はタップすると 1 つずつ開きます。</li>
<li><strong>練習問題を解く</strong>: 各章 15 問です。正解・不正解にかかわらず、<strong>選ばなかった選択肢がなぜ違うのか</strong>まで解説で確認してください。本番では、誤答を消去できるかどうかが得点を分けます。</li>
<li><strong>復習する</strong>: 間違えた問題は「復習」に集まり、正解すると消えます。</li>
<li><strong>模擬試験で仕上げる</strong>: 全章を終えたら、65 問・130 分の模擬試験で時間配分に慣れます。分野別の正答率が出るので、低い分野の章に戻ります。</li>
</ol>
<div class="note"><h4>学習の順序</h4>
<p>第 2 章（IAM）と第 3 章（VPC）は、ほかのすべての章の前提になります。この 2 章は順番どおりに進め、それ以降は興味のある章から読んでもかまいません。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>選択肢を読む前に、問題文から決め手の要件（コスト、運用負荷、可用性、性能、セキュリティ）を拾う。</li>
<li>要件を 1 つでも満たさない選択肢を消していく。残った中で最も単純で、マネージドな構成が正解であることが多い。</li>
<li>時間は 1 問 2 分。迷う問題は印をつけて先へ進み、最後に戻る。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'AWS Certified Solutions Architect - Associate (SAA-C03) 試験ガイド', url: 'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html' },
    { title: 'AWS 認定ソリューションアーキテクト - アソシエイト（認定の概要）', url: 'https://aws.amazon.com/jp/certification/certified-solutions-architect-associate/' },
    { title: 'AWS グローバルインフラストラクチャ', url: 'https://aws.amazon.com/jp/about-aws/global-infrastructure/' },
    { title: 'AWS 障害分離境界: アベイラビリティーゾーン', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/aws-fault-isolation-boundaries/availability-zones.html' },
    { title: 'AWS 障害分離境界: リージョン', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/aws-fault-isolation-boundaries/regions.html' },
    { title: 'AWS 障害分離境界: グローバルサービス', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/aws-fault-isolation-boundaries/global-services.html' },
    { title: 'AWS Local Zones とは', url: 'https://docs.aws.amazon.com/ja_jp/local-zones/latest/ug/what-is-aws-local-zones.html' },
    { title: 'AWS Wavelength とは', url: 'https://docs.aws.amazon.com/ja_jp/wavelength/latest/developerguide/what-is-wavelength.html' },
    { title: '責任共有モデル', url: 'https://aws.amazon.com/jp/compliance/shared-responsibility-model/' },
    { title: 'AWS Artifact とは', url: 'https://docs.aws.amazon.com/ja_jp/artifact/latest/ug/what-is-aws-artifact.html' },
    { title: 'AWS Well-Architected フレームワーク: 定義（6 本の柱と用語）', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/framework/definitions.html' },
    { title: 'AWS Well-Architected フレームワーク: 信頼性', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/framework/reliability.html' },
    { title: 'AWS Well-Architected とは（Well-Architected Tool）', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/userguide/well-architected.html' }
  ],
  questions: [
    {
      id: 'c01-q01',
      domain: 1,
      type: 'multi',
      text: 'ある企業が、オンプレミスの業務アプリケーションを Amazon EC2 インスタンスに移行しました。セキュリティ監査の準備として、責任共有モデルに基づき自社が対応すべき作業を洗い出しています。この企業が自ら実施しなければならない作業はどれですか。（2つ選択）',
      choices: [
        'EC2 インスタンスのゲスト OS にセキュリティパッチを適用する',
        'EC2 インスタンスを動かしているハイパーバイザーにパッチを適用する',
        'セキュリティグループのルールを必要最小限の通信だけに絞る',
        '物理ホストのファームウェアを更新する',
        'データセンターの入退室管理を監査する'
      ],
      answer: [0, 2],
      explanation: 'EC2 は IaaS にあたり、ゲスト OS とその上のソフトウェア、セキュリティグループの設定は利用者の責任です。ホスト OS・仮想化基盤・物理設備は AWS が管理します。',
      choiceNotes: [
        '正解。EC2 のゲスト OS の更新とセキュリティパッチの適用は利用者の責任です。',
        'ハイパーバイザーを含む仮想化基盤は AWS の責任範囲で、利用者は操作できません。',
        '正解。セキュリティグループは AWS が提供するファイアウォールですが、その設定は利用者の責任です。',
        '物理ホストのハードウェアとファームウェアは AWS が管理します。',
        'データセンターの物理的なセキュリティは AWS の責任です。利用者は AWS Artifact の監査レポートで確認します。'
      ],
      ref: { title: '責任共有モデル', url: 'https://aws.amazon.com/jp/compliance/shared-responsibility-model/' }
    },
    {
      id: 'c01-q02',
      domain: 1,
      type: 'single',
      text: 'ある企業は、EC2 インスタンス上で自己管理している MySQL データベースの OS パッチ適用とデータベースソフトウェアの保守に多くの時間を費やしています。この作業を減らすため Amazon RDS に移行することを決めました。移行後も、引き続きこの企業が責任を持つ作業はどれですか。',
      choices: [
        'データベースへ接続できる通信元を、セキュリティグループで制限する',
        'データベースが稼働するホストの OS にパッチを適用する',
        '故障した物理ストレージ機器を交換する',
        'データベースエンジンのソフトウェアをホストにインストールする'
      ],
      answer: [0],
      explanation: 'RDS では OS とデータベースエンジンの導入・保守を AWS が行いますが、誰がどこから接続できるかというアクセス制御の設定は利用者の責任として残ります。',
      choiceNotes: [
        '正解。ネットワークからのアクセス制御、データベースのユーザーと権限、暗号化などの設定は、マネージドサービスでも利用者の責任です。',
        'RDS では基盤となるホストの OS のパッチ適用は AWS が行います。これが RDS へ移行する主な利点です。',
        '物理的なハードウェアの保守と交換は、どのサービスでも AWS の責任です。',
        'RDS ではデータベースエンジンの導入は AWS が行い、利用者はホストにログインできません。'
      ],
      ref: { title: '責任共有モデル', url: 'https://aws.amazon.com/jp/compliance/shared-responsibility-model/' }
    },
    {
      id: 'c01-q03',
      domain: 1,
      type: 'multi',
      text: 'ある企業が、顧客の個人情報を含むファイルを Amazon S3 に保存しています。社内の調査で、バケットの 1 つがインターネットから読み取れる状態になっていたことが分かりました。再発防止策を検討するにあたり、S3 の利用において利用者側の責任である事項を確認しています。利用者の責任に該当するものはどれですか。（2つ選択）',
      choices: [
        'バケットポリシーと IAM ポリシーでアクセス権限を適切に設定する',
        'S3 を構成するストレージ機器を安全に廃棄する',
        'S3 のサービスを動かしているサーバーの OS にパッチを適用する',
        '保存するデータを分類し、暗号化の方式を選択する',
        'アベイラビリティーゾーン間でデータを冗長に保存する仕組みを維持する'
      ],
      answer: [0, 3],
      explanation: 'S3 のような抽象化されたサービスでは、基盤・OS・プラットフォームを AWS が運用します。利用者には、データの管理（分類と暗号化の選択）とアクセス権限の設定が責任として残ります。',
      choiceNotes: [
        '正解。誰がバケットとオブジェクトにアクセスできるかを決めるのは利用者です。公開状態になっていたのは利用者側の設定の問題です。',
        'ストレージ機器の廃棄を含む物理的なメディアの管理は AWS の責任です。',
        'S3 のサービス基盤の OS は AWS が運用しており、利用者は関与できません。',
        '正解。データの分類と、どの暗号化オプションを使うかの選択は利用者の責任です。',
        'S3 が複数のアベイラビリティーゾーンにデータを冗長に保存する仕組みは、AWS がサービスとして提供・維持しています。'
      ],
      ref: { title: '責任共有モデル', url: 'https://aws.amazon.com/jp/compliance/shared-responsibility-model/' }
    },
    {
      id: 'c01-q04',
      domain: 1,
      type: 'single',
      text: 'ある金融サービス企業が AWS 上で基幹システムを運用しています。外部の監査人から、システムが稼働しているデータセンターの物理的なセキュリティ統制が有効であることを示す証跡を提出するよう求められました。最も少ない労力でこの要求に対応する方法はどれですか。',
      choices: [
        'AWS Artifact から、第三者機関による AWS の監査レポートをダウンロードして提出する',
        'AWS サポートに依頼して、監査人によるデータセンターの現地監査を手配する',
        'AWS CloudTrail のログを有効にして、データセンターへの入退室の記録を取得する',
        'AWS Config ルールを作成して、データセンターの物理的な統制を継続的に評価する'
      ],
      answer: [0],
      explanation: 'データセンターの物理的な統制は AWS の責任範囲です。利用者は、AWS Artifact で提供される SOC レポートなどの第三者による監査レポートを証跡として使います。',
      choiceNotes: [
        '正解。AWS Artifact は、SOC レポートや ISO 認証などの AWS のコンプライアンス文書をオンデマンドでダウンロードできるサービスです。',
        '利用者や利用者の監査人が AWS のデータセンターを現地監査することはできません。そのために第三者による監査レポートが提供されています。',
        'CloudTrail が記録するのは利用者のアカウントでの API 呼び出しです。データセンターへの物理的な入退室は記録されません。',
        'AWS Config が評価するのは利用者の AWS リソースの設定です。AWS のデータセンターの物理的な統制は対象外です。'
      ],
      ref: { title: 'AWS Artifact とは', url: 'https://docs.aws.amazon.com/ja_jp/artifact/latest/ug/what-is-aws-artifact.html' }
    },
    {
      id: 'c01-q05',
      domain: 1,
      type: 'single',
      text: 'ある医療系の企業が、患者データを扱う新しいシステムを AWS 上に構築します。規制により、患者データは保存時も処理時も日本国内に留めなければなりません。あわせて、データセンター単位の障害が起きてもサービスを継続する必要があります。この要件を満たす設計はどれですか。',
      choices: [
        '東京リージョンの複数のアベイラビリティーゾーンにシステムを配置し、他のリージョンへのデータ複製は設定しない',
        '東京リージョンの 1 つのアベイラビリティーゾーンにシステムを配置し、Amazon CloudFront の地理的制限で国外からのアクセスを拒否する',
        '東京リージョンとシンガポールリージョンにシステムを配置し、リージョン間でデータを複製する',
        '東京リージョンにシステムを配置し、バックアップだけをバージニア北部リージョンにコピーする'
      ],
      answer: [0],
      explanation: 'リージョン内のデータは、明示的に複製を設定しない限りそのリージョンの外に出ません。国内のリージョンだけを使い、その中で複数のアベイラビリティーゾーンに分散すれば、データの所在地と可用性の両方の要件を満たせます。',
      choiceNotes: [
        '正解。データは東京リージョン内に留まり、複数のアベイラビリティーゾーンへの分散でデータセンター単位の障害にも耐えられます。',
        '単一のアベイラビリティーゾーンでは、データセンター単位の障害に耐えられません。また、CloudFront の地理的制限は閲覧者のアクセス元を制限する機能で、データの保存場所を決めるものではありません。',
        'シンガポールリージョンにデータを複製すると、患者データが国外に保存されることになり、規制に違反します。',
        'バックアップも患者データそのものです。国外のリージョンにコピーすると、データを国内に留めるという要件を満たしません。'
      ],
      ref: { title: 'AWS 障害分離境界: リージョン', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/aws-fault-isolation-boundaries/regions.html' }
    },
    {
      id: 'c01-q06',
      domain: 2,
      type: 'single',
      text: 'ある企業の社内向け Web アプリケーションは、1 つのアベイラビリティーゾーンにある 2 台の Amazon EC2 インスタンスで動いています。先日、そのアベイラビリティーゾーンで障害が発生し、アプリケーションが数時間停止しました。同様の障害が起きても停止しないようにするには、どうすればよいですか。',
      choices: [
        '複数のアベイラビリティーゾーンにまたがる Auto Scaling グループにインスタンスを配置し、Application Load Balancer で振り分ける',
        '同じアベイラビリティーゾーンにインスタンスをさらに 2 台追加する',
        '2 台のインスタンスを、より大きなインスタンスタイプに変更する',
        'インスタンスの Amazon EBS スナップショットを 1 時間ごとに取得する'
      ],
      answer: [0],
      explanation: 'EC2 インスタンスは特定のアベイラビリティーゾーンに属するので、アベイラビリティーゾーンの障害に耐えるには、利用者が複数のゾーンに分散して配置する必要があります。',
      choiceNotes: [
        '正解。複数のアベイラビリティーゾーンに分散すれば、1 つのゾーンで障害が起きても、残りのゾーンのインスタンスで処理を続けられます。',
        '同じアベイラビリティーゾーンに台数を増やしても、そのゾーン全体の障害ではすべてのインスタンスが同時に停止します。',
        'インスタンスを大きくしても処理能力が上がるだけで、アベイラビリティーゾーンの障害には耐えられません。',
        'スナップショットは復旧のための手段で、障害時の停止そのものは防げません。復旧にも時間がかかります。'
      ],
      ref: { title: 'リージョンとゾーン', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/using-regions-availability-zones.html' }
    },
    {
      id: 'c01-q07',
      domain: 2,
      type: 'single',
      text: 'ある決済サービス企業は、東京リージョンの 3 つのアベイラビリティーゾーンにアプリケーションを分散して運用しています。新たな事業継続計画で、リージョン全体が利用できなくなる大規模災害が発生した場合でも、サービスを継続できることが求められました。この要件を満たすために必要な変更はどれですか。',
      choices: [
        '別のリージョンにもアプリケーションとデータを配置し、障害時にそちらへ切り替えられるようにする',
        '東京リージョンで利用するアベイラビリティーゾーンの数を増やす',
        '東京リージョンに関連付けられた AWS Local Zones にもインスタンスを配置する',
        'すべてのインスタンスを同じプレイスメントグループに配置する'
      ],
      answer: [0],
      explanation: 'マルチ AZ 構成が耐えられるのはアベイラビリティーゾーン単位の障害までです。リージョン全体の障害に耐えるには、互いに独立した別のリージョンを使う必要があります。',
      choiceNotes: [
        '正解。リージョンは互いに独立しているので、別のリージョンに配置しておけば、リージョン全体の障害でもサービスを継続できます。',
        '同じリージョン内でアベイラビリティーゾーンを増やしても、リージョン全体が利用できなくなる障害には耐えられません。',
        'Local Zones は親となるリージョンの延長であり、低遅延のための拠点です。リージョン障害に対する独立した復旧先にはなりません。',
        'プレイスメントグループはインスタンスの物理的な配置を制御する機能で、リージョン障害への対策にはなりません。'
      ],
      ref: { title: 'AWS 障害分離境界: リージョン', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/aws-fault-isolation-boundaries/regions.html' }
    },
    {
      id: 'c01-q08',
      domain: 2,
      type: 'single',
      text: 'ある EC サイトでは、Web 層の EC2 インスタンスが注文を受け付けるたびに、注文処理を行うバックエンドの EC2 インスタンスを直接呼び出しています。セール期間中にアクセスが急増するとバックエンドが過負荷になり、一部の注文が失われました。注文を失わず、Web 層とバックエンドを独立して拡張できるようにするには、どの設計が最も適切ですか。',
      choices: [
        'Web 層が注文を Amazon SQS キューに送信し、バックエンドがキューから取り出して処理するようにする',
        'バックエンドのインスタンスを、より大きなインスタンスタイプに変更する',
        'Web 層のインスタンス数を増やして、注文の受け付け能力を高める',
        'Web 層がバックエンドの呼び出しに失敗した注文を、インスタンスのローカルディスクに保存する'
      ],
      answer: [0],
      explanation: '層の間にキューを挟むと疎結合になり、バックエンドが処理しきれない注文はキューに保持されます。各層はキューの長さなどに応じて独立して拡張できます。',
      choiceNotes: [
        '正解。SQS が注文を保持するので、バックエンドが過負荷でも注文は失われず、バックエンドは自分のペースで処理できます。',
        'インスタンスを大きくしても上限があり、それを超える急増では同じ問題が起きます。層同士が直接つながった密結合の構成も変わりません。',
        'Web 層だけを増やすと、バックエンドへ届く呼び出しがさらに増えて過負荷が悪化します。',
        'ローカルディスクに保存した注文は、そのインスタンスが終了したり故障したりすると失われます。インスタンスがステートフルになり、拡張もしにくくなります。'
      ],
      ref: { title: 'Amazon SQS とは', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html' }
    },
    {
      id: 'c01-q09',
      domain: 2,
      type: 'single',
      text: 'ある企業の Web アプリケーションは、Application Load Balancer の背後にある Auto Scaling グループの EC2 インスタンスで動いています。ユーザーのセッション情報は各インスタンスのメモリに保存されています。負荷が下がって Auto Scaling グループがインスタンスを終了するたびに、一部のユーザーがログアウトされてしまいます。この問題を解決する最も適切な方法はどれですか。',
      choices: [
        'セッション情報を Amazon ElastiCache に保存し、どのインスタンスからも参照できるようにする',
        'Auto Scaling グループの最小インスタンス数を、最大インスタンス数と同じ値に設定する',
        'インスタンスをメモリの多いインスタンスタイプに変更する',
        'セッション情報を各インスタンスの Amazon EBS ボリュームに保存する'
      ],
      answer: [0],
      explanation: '水平スケーリングを安全に行うには、インスタンスをステートレスにする必要があります。セッションを外部の共有データストアに置けば、どのインスタンスが終了してもセッションは失われません。',
      choiceNotes: [
        '正解。ElastiCache のような外部のインメモリデータストアにセッションを置くと、インスタンスの増減や故障の影響を受けません。',
        'スケールインは起きなくなりますが、需要に合わせて台数を減らせなくなりコストが増えます。インスタンスの故障時にセッションが失われる問題も残ります。',
        'メモリを増やしても、インスタンスが終了すればメモリ上のセッションは失われます。',
        'EBS ボリュームは特定のインスタンスに接続されるもので、他のインスタンスから同じセッションを参照できません。インスタンスの終了時の問題も解決しません。'
      ],
      ref: { title: 'Amazon ElastiCache とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonElastiCache/latest/dg/WhatIs.html' }
    },
    {
      id: 'c01-q10',
      domain: 2,
      type: 'multi',
      text: 'ある企業の Web アプリケーションは、1 台の EC2 インスタンス上の Web サーバーと、1 つのアベイラビリティーゾーンに配置された Amazon RDS for MySQL の DB インスタンスで構成されています。ソリューションアーキテクトは、この構成から単一障害点をなくすよう求められました。必要な変更はどれですか。（2つ選択）',
      choices: [
        'Web サーバーを、複数のアベイラビリティーゾーンにまたがる Auto Scaling グループと Application Load Balancer の構成にする',
        'Web サーバーの EC2 インスタンスの AMI を毎日作成する',
        'RDS の DB インスタンスをマルチ AZ 配置に変更する',
        'RDS の自動バックアップの保持期間を最長に設定する',
        'Web サーバーの EC2 インスタンスに Elastic IP アドレスを割り当てる'
      ],
      answer: [0, 2],
      explanation: '単一障害点をなくすには、Web 層とデータベース層の両方を複数のアベイラビリティーゾーンに冗長化します。バックアップや AMI は復旧の手段であり、単一障害点そのものはなくなりません。',
      choiceNotes: [
        '正解。Web 層を複数のアベイラビリティーゾーンの複数台にすることで、1 台やゾーン 1 つの障害で止まらなくなります。',
        'AMI は障害後に作り直すための手段です。1 台構成のままなので、障害が起きれば復旧まで停止します。',
        '正解。マルチ AZ 配置では別のアベイラビリティーゾーンにスタンバイが維持され、障害時に自動でフェイルオーバーします。',
        'バックアップはデータを復元する手段です。DB インスタンスが 1 つのままなので、障害時には停止します。',
        'Elastic IP アドレスは固定のパブリック IP を提供するだけで、インスタンスが 1 台であることは変わりません。'
      ],
      ref: { title: 'Amazon RDS のマルチ AZ 配置', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html' }
    },
    {
      id: 'c01-q11',
      domain: 3,
      type: 'single',
      text: 'ある企業が東京リージョンの EC2 インスタンスと Amazon S3 でニュースサイトを運営しています。最近、北米とヨーロッパの読者が増え、これらの地域から「画像や動画の表示が遅い」という声が寄せられています。サイトの構成を大きく変えずに、世界中の読者への配信を速くする方法はどれですか。',
      choices: [
        'Amazon CloudFront を導入し、読者に近いエッジロケーションからコンテンツを配信する',
        '東京リージョンの EC2 インスタンスを、より大きなインスタンスタイプに変更する',
        '東京リージョンで、インスタンスを配置するアベイラビリティーゾーンを増やす',
        'S3 バケットのバージョニングを有効にする'
      ],
      answer: [0],
      explanation: '遅延の原因は、読者とオリジンのあるリージョンとの地理的な距離です。CloudFront は世界中のエッジロケーションにコンテンツをキャッシュし、読者に近い場所から配信します。',
      choiceNotes: [
        '正解。エッジロケーションにキャッシュされたコンテンツは読者の近くから配信されるので、遠い地域での表示が速くなります。',
        'インスタンスを大きくしてもサーバー側の処理が速くなるだけで、遠い地域との通信にかかる時間は短くなりません。',
        'アベイラビリティーゾーンを増やすと可用性は上がりますが、すべて東京リージョン内なので、海外の読者との距離は変わりません。',
        'バージョニングはオブジェクトの世代を保持してデータを保護する機能で、配信の速度には関係しません。'
      ],
      ref: { title: 'Amazon CloudFront とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/Introduction.html' }
    },
    {
      id: 'c01-q12',
      domain: 3,
      type: 'single',
      text: 'あるゲーム会社が、リアルタイム対戦ゲームのサーバーを Amazon EC2 で運用しています。AWS リージョンのない大都市圏にプレイヤーが集中しており、その都市のプレイヤーに対して 10 ミリ秒未満の遅延でゲームサーバーを提供する必要があります。プレイヤーは家庭の固定回線から接続します。この会社は自社のデータセンターを持っていません。最も適切な解決策はどれですか。',
      choices: [
        'その都市圏にある AWS Local Zones にゲームサーバーの EC2 インスタンスを配置する',
        'AWS Wavelength Zone にゲームサーバーの EC2 インスタンスを配置する',
        'AWS Outposts を導入してゲームサーバーを配置する',
        'Amazon CloudFront を導入してゲームサーバーの応答をキャッシュする'
      ],
      answer: [0],
      explanation: 'Local Zones は、コンピューティングなどのリソースを大都市圏の近くに置いて、その地域のユーザーに低遅延でアプリケーションを提供するための拠点です。リアルタイムゲームは代表的な用途です。',
      choiceNotes: [
        '正解。Local Zones に EC2 インスタンスを置けば、リージョンのない都市圏のユーザーにも低遅延でアプリケーションを提供できます。',
        'Wavelength は通信事業者の 5G ネットワーク内に置かれ、5G のモバイル端末向けの低遅延処理に使います。固定回線から接続するプレイヤーには適しません。',
        'Outposts は自社のデータセンターなどに AWS のハードウェアを設置するサービスです。この会社には設置する施設がありません。',
        'CloudFront はコンテンツをキャッシュして配信するサービスです。対戦の状態をリアルタイムに処理するゲームサーバー自体をユーザーの近くで動かすことはできません。'
      ],
      ref: { title: 'AWS Local Zones とは', url: 'https://docs.aws.amazon.com/ja_jp/local-zones/latest/ug/what-is-aws-local-zones.html' }
    },
    {
      id: 'c01-q13',
      domain: 3,
      type: 'single',
      text: 'ある企業の Web アプリケーションは、1 台の大型 EC2 インスタンスで動いています。利用者の増加に合わせてこれまで 3 回インスタンスタイプを大きくしてきましたが、日中のピーク時には再び応答が遅くなっています。夜間の利用はごくわずかです。アプリケーションはセッション情報を外部のデータストアに保存しています。今後の利用者の増加にも対応できる、最も適切な方法はどれですか。',
      choices: [
        '複数の小さめのインスタンスを Auto Scaling グループで運用し、負荷に応じて台数を増減させる',
        '利用できる中で最も大きなインスタンスタイプに変更する',
        'インスタンスに接続している Amazon EBS ボリュームのサイズを拡張する',
        '同じ大型インスタンスをもう 1 台起動し、障害時の予備として停止したまま保持する'
      ],
      answer: [0],
      explanation: 'インスタンスを大きくする垂直スケーリングには上限があります。アプリケーションがステートレスなので、台数を増減させる水平スケーリングに切り替えれば、ピークにも将来の増加にも対応できます。',
      choiceNotes: [
        '正解。水平スケーリングは台数で処理能力を調整でき、日中のピークには増やし、夜間には減らせます。',
        '垂直スケーリングの延長で、いずれ上限に達します。1 台構成のままなので、需要の少ない夜間も大型インスタンスを動かし続けることになります。',
        'ストレージの容量を増やしても、ピーク時の処理能力の不足は解消しません。',
        '停止したままの予備機はピーク時の処理に参加しないので、応答の遅さは変わりません。'
      ],
      ref: { title: 'Amazon EC2 Auto Scaling とは', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html' }
    },
    {
      id: 'c01-q14',
      domain: 4,
      type: 'single',
      text: 'ある小売企業は、オンプレミスで運用している Web システムを AWS に移行します。現在は年に数回のセール時の最大アクセスに合わせたサーバー台数を常時稼働させていますが、通常時の利用率は 20% 程度です。移行後のコンピューティングコストを最も抑えられる設計はどれですか。',
      choices: [
        '通常時に必要な台数で運用し、Auto Scaling でアクセスの増加に合わせて台数を自動的に増減させる',
        'オンプレミスと同じ台数の EC2 インスタンスを常時稼働させる',
        'セール時の最大アクセスの 2 倍を処理できる台数を常時稼働させて、余裕を持たせる',
        '大型のインスタンス 1 台にすべての処理を集約して、常時稼働させる'
      ],
      answer: [0],
      explanation: 'クラウドでは必要なときに必要な分だけリソースを使い、その分だけ支払えます。最大需要に合わせて常時確保するのではなく、需要に合わせて増減させるのがコスト最適化の基本です。',
      choiceNotes: [
        '正解。通常時は少ない台数で動かし、セール時だけ増やすことで、使われないリソースへの支払いをなくせます。',
        'オンプレミスと同じく最大需要に合わせた構成で、通常時は利用率の低いインスタンスに料金を払い続けることになります。',
        '余裕は増えますが、使われないリソースへの支払いがさらに増えます。Auto Scaling があれば事前に余分を確保する必要はありません。',
        '最大需要を処理できる大型インスタンスを常時動かすことになり、需要に合わせてコストを下げられません。単一障害点にもなります。'
      ],
      ref: { title: 'Amazon EC2 Auto Scaling とは', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html' }
    },
    {
      id: 'c01-q15',
      domain: 4,
      type: 'single',
      text: 'ある開発会社は、開発環境とテスト環境として 40 台の EC2 インスタンスを 24 時間稼働させています。これらの環境を使うのは平日の 9 時から 18 時の間だけで、夜間と週末はまったく使われていません。インスタンスのデータは Amazon EBS ボリュームに保存されており、保持する必要があります。コストを削減する最も効果的な方法はどれですか。',
      choices: [
        'スケジュールに従って、業務時間外にインスタンスを自動的に停止し、業務開始前に起動する',
        '業務時間外に、インスタンスをより小さなインスタンスタイプに変更する',
        'すべてのインスタンスを 1 つのアベイラビリティーゾーンに集約する',
        '業務時間外にインスタンスを終了し、毎朝新しいインスタンスを一から構築する'
      ],
      answer: [0],
      explanation: '使われていない時間にリソースを止めることは、コスト最適化の基本です。停止中の EC2 インスタンスにはインスタンスの利用料金がかからず、EBS ボリュームのデータは保持されます。',
      choiceNotes: [
        '正解。平日の日中しか使わないなら、稼働時間は 1 週間の 3 割未満になります。停止しても EBS ボリュームのデータは残ります。',
        '小さくしても稼働している限り料金がかかります。誰も使っていない時間帯は、止めるほうが削減効果は大きくなります。',
        'アベイラビリティーゾーンを集約しても、インスタンスの稼働時間は変わらず、インスタンスの料金は減りません。',
        'インスタンスを終了すると、ルートの EBS ボリュームは既定で削除されます。一から構築し直す方法では、データを保持するという要件を満たせず、毎朝の再構築の手間もかかります。'
      ],
      ref: { title: 'Amazon EC2 インスタンスの停止と起動', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/Stop_Start.html' }
    }
  ]
});
