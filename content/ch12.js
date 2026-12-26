SAA.register({
  id: 12,
  title: '運用管理とコスト最適化',
  summary: '監視（CloudWatch）、監査（CloudTrail・Config）、運用の自動化（Systems Manager・CloudFormation）の使い分けと、Cost Explorer・Budgets・Cost and Usage Report によるコスト管理、料金モデルとデータ転送課金の原則を学びます。',
  tasks: ['1.1', '1.2', '2.2', '3.2', '4.1', '4.2', '4.3', '4.4'],
  sections: [
    {
      id: 's1',
      title: 'Amazon CloudWatch による監視',
      html: `
<p>Amazon CloudWatch は、AWS のリソースとアプリケーションの<strong>性能と稼働状況</strong>を監視するサービスです。数値の推移を記録する<span class="k">メトリクス</span>、しきい値を超えたら動く<span class="k">アラーム</span>、ログを集める CloudWatch Logs、それらをまとめて表示するダッシュボードで構成されます。</p>
<figure class="fig"><svg viewBox="0 0 720 410" role="img" aria-label="CloudWatch のデータの流れ。AWS サービスの標準メトリクス、アプリケーションのカスタムメトリクス、CloudWatch エージェントが集めるメモリやディスクの使用率がメトリクスに入り、エージェントのログは Logs に入る。Logs はメトリクスフィルターでメトリクスに変換できる。メトリクスはアラームで評価され、アラームは SNS 通知、EC2 の停止・再起動・復旧、Auto Scaling を実行する">
  <rect class="b-b" x="20" y="20" width="200" height="54" rx="6"/>
  <text class="t" x="120" y="43" text-anchor="middle">AWS サービス</text>
  <text class="t-s" x="120" y="62" text-anchor="middle">標準メトリクス（CPU など）</text>
  <rect class="b" x="240" y="20" width="180" height="54" rx="6"/>
  <text class="t" x="330" y="43" text-anchor="middle">アプリケーション</text>
  <text class="t-s" x="330" y="62" text-anchor="middle">カスタムメトリクス</text>
  <rect class="b-b" x="440" y="20" width="260" height="54" rx="6"/>
  <text class="t" x="570" y="43" text-anchor="middle">CloudWatch エージェント</text>
  <text class="t-s" x="570" y="62" text-anchor="middle">メモリ・ディスク使用率、ログ</text>
  <line class="ln" x1="120" y1="74" x2="120" y2="134" marker-end="url(#arr)"/>
  <line class="ln" x1="330" y1="74" x2="330" y2="134" marker-end="url(#arr)"/>
  <line class="ln" x1="456" y1="74" x2="456" y2="134" marker-end="url(#arr)"/>
  <line class="ln" x1="610" y1="74" x2="610" y2="134" marker-end="url(#arr)"/>
  <rect class="zone" x="20" y="96" width="680" height="206" rx="8"/>
  <text class="t-b" x="34" y="120">Amazon CloudWatch</text>
  <rect class="b-o" x="60" y="136" width="440" height="46" rx="6"/>
  <text class="t-b" x="280" y="164" text-anchor="middle">メトリクス</text>
  <rect class="b-o" x="540" y="136" width="140" height="46" rx="6"/>
  <text class="t-b" x="610" y="164" text-anchor="middle">Logs</text>
  <line class="ln" x1="540" y1="159" x2="503" y2="159" marker-end="url(#arr)"/>
  <text class="t-s" x="528" y="126" text-anchor="middle">メトリクスフィルター</text>
  <line class="ln" x1="160" y1="182" x2="160" y2="234" marker-end="url(#arr)"/>
  <text class="t-s" x="170" y="212">しきい値と比較</text>
  <rect class="b-o" x="60" y="236" width="200" height="46" rx="6"/>
  <text class="t-b" x="160" y="264" text-anchor="middle">アラーム</text>
  <line class="ln" x1="390" y1="182" x2="390" y2="234" marker-end="url(#arr)"/>
  <rect class="b" x="300" y="236" width="180" height="46" rx="6"/>
  <text class="t" x="390" y="264" text-anchor="middle">ダッシュボード</text>
  <line class="ln" x1="610" y1="182" x2="610" y2="234" marker-end="url(#arr)"/>
  <rect class="b" x="540" y="236" width="140" height="46" rx="6"/>
  <text class="t" x="610" y="264" text-anchor="middle">Logs Insights</text>
  <line class="ln" x1="100" y1="282" x2="100" y2="342" marker-end="url(#arr)"/>
  <line class="ln" x1="230" y1="282" x2="230" y2="342" marker-end="url(#arr)"/>
  <polyline class="ln" points="250,282 250,320 530,320 530,342" marker-end="url(#arr)"/>
  <rect class="b-g" x="20" y="344" width="160" height="46" rx="6"/>
  <text class="t" x="100" y="372" text-anchor="middle">SNS で通知</text>
  <rect class="b-g" x="200" y="344" width="220" height="46" rx="6"/>
  <text class="t" x="310" y="372" text-anchor="middle">EC2 の停止・再起動・復旧</text>
  <rect class="b-g" x="440" y="344" width="180" height="46" rx="6"/>
  <text class="t" x="530" y="372" text-anchor="middle">Auto Scaling</text>
</svg><figcaption>図12-1 CloudWatch のデータの流れとアラームのアクション</figcaption></figure>

<h3>メトリクス</h3>
<p>多くの AWS サービスは、何も設定しなくても<strong>標準メトリクス</strong>を CloudWatch に送ります。EC2 であれば CPU 使用率、ネットワークの送受信量、ステータスチェックの結果などです。EC2 の<span class="k">基本モニタリング</span>は 5 分間隔で無料、<span class="k">詳細モニタリング</span>を有効にすると 1 分間隔（有料）になります。</p>
<p>注意が必要なのは、EC2 の標準メトリクスは仮想化基盤の側から見える値だけだという点です。OS の中に入らないと分からない<span class="k">メモリ使用率</span>やディスクの使用率は含まれません。これらを集めるには、インスタンスに <span class="k">CloudWatch エージェント</span>を導入します。エージェントは OS やアプリケーションのログを CloudWatch Logs に送る役割も持ち、オンプレミスのサーバーにも導入できます。</p>
<p>注文数や処理待ちの件数のようなアプリケーション独自の値は、<span class="k">カスタムメトリクス</span>として送信します。メトリクスのデータは最長 <span class="k">15 か月</span>保持され、古いデータほど粗い間隔に集約されます。</p>

<h3>アラーム</h3>
<p>アラームは、1 つのメトリクス（またはメトリクスの計算式）をしきい値と比べ、<strong>OK</strong>・<strong>ALARM</strong>・<strong>INSUFFICIENT_DATA</strong>（データ不足）の 3 つの状態を取ります。状態が変わったときに、次のアクションを実行できます。</p>
<table>
<thead><tr><th>アクション</th><th>使いどころ</th></tr></thead>
<tbody>
<tr><th><span class="k">Amazon SNS</span> への通知</th><td>担当者へのメール通知や、後続の処理の呼び出し</td></tr>
<tr><th>EC2 アクション</th><td>インスタンスの停止・終了・再起動・<span class="k">復旧</span>。使われていない開発機を止める、障害のあるホストから移す</td></tr>
<tr><th>Auto Scaling アクション</th><td>スケーリングポリシーを動かして台数を増減する（第 4 章）</td></tr>
<tr><th>Lambda 関数の呼び出し</th><td>独自の対処を自動化する</td></tr>
</tbody>
</table>
<p>EC2 の復旧アクションは、基盤のハードウェアなどの問題で<span class="k">システムステータスチェック</span>（メトリクス名 StatusCheckFailed_System）が失敗したときに、インスタンスを別のハードウェアへ移す機能です。復旧後も<strong>インスタンス ID、プライベート IP アドレス、Elastic IP アドレス、接続していた EBS ボリューム</strong>は変わりません。メモリ上のデータは失われます。</p>
<div class="note"><h4>簡易自動復旧との関係</h4>
<p>対応するインスタンスでは、システムステータスチェックの失敗時に自動で復旧する「簡易自動復旧」が起動時から有効になっています。CloudWatch アラームによる復旧は、復旧と同時に通知したい、評価の条件を自分で決めたい、といった場合に使います。</p></div>
<p><span class="k">複合アラーム</span>は、複数のアラームの状態を AND や OR で組み合わせたアラームです。「CPU 使用率が高い」かつ「応答時間が長い」ときだけ通知する、という使い方で、不要な通知（アラームのノイズ）を減らせます。複合アラームは通知はできますが、EC2 アクションや Auto Scaling アクションは実行できません。</p>

<h3>CloudWatch Logs</h3>
<p>CloudWatch Logs は、EC2 上のアプリケーション、Lambda、VPC フローログ、CloudTrail などのログを集めて保存します。ログは発生源ごとのログストリームに入り、同じ設定を共有するストリームをまとめたものが<span class="k">ロググループ</span>です。保持期間はロググループ単位で設定します。既定の保持期間は<span class="k">無期限</span>なので、設定しないままだと保存料金が増え続けます。</p>
<table>
<thead><tr><th>機能</th><th>何をするか</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">メトリクスフィルター</span></th><td>ログの中の語句やパターン（ERROR など）に一致した回数をメトリクスに変換する</td><td>ログに特定のエラーが出たらアラームで通知したい</td></tr>
<tr><th><span class="k">サブスクリプションフィルター</span></th><td>ログをリアルタイムに Kinesis Data Streams、Amazon Data Firehose、Lambda などへ流す</td><td>ログを継続的に S3 や OpenSearch Service へ送りたい、到着と同時に加工したい</td></tr>
<tr><th><span class="k">CloudWatch Logs Insights</span></th><td>クエリ言語でログを対話的に検索・集計する</td><td>障害調査で、ログから原因を素早く探したい</td></tr>
<tr><th>S3 へのエクスポート</th><td>指定した期間のログをまとめて S3 に書き出す</td><td>一度きりの持ち出し。継続的な保管にはサブスクリプションが推奨されている</td></tr>
</tbody>
</table>
<p>メトリクスフィルターが数えるのは、フィルターを<strong>作成した後に届いたログ</strong>だけです。過去のログをさかのぼって調べるときは Logs Insights を使います。</p>

<p><strong>ダッシュボード</strong>は、メトリクスのグラフとアラームの状態を 1 つの画面に並べる機能で、複数のリージョンのリソースを 1 枚にまとめられます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>EC2 のメモリ使用率・ディスク使用率を監視したい → CloudWatch エージェントを導入する（標準メトリクスにはない）。</li>
<li>ハードウェア障害時に同じインスタンス ID と IP アドレスのまま自動で復旧 → システムステータスチェックのアラームに EC2 の復旧アクション。</li>
<li>ログに特定の文字列が出たら通知 → メトリクスフィルター＋アラーム＋SNS。</li>
<li>ログをリアルタイムに他のサービスへ流す → サブスクリプションフィルター。ログを対話的に検索 → Logs Insights。</li>
<li>ログの保存コストを下げる → ロググループに保持期間を設定する（既定は無期限）。</li>
<li>複数の条件がそろったときだけ通知してノイズを減らす → 複合アラーム。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'CloudTrail と AWS Config による監査',
      html: `
<p>監査とガバナンスでは、名前の似た 2 つのサービスを使い分けます。<span class="k">AWS CloudTrail</span> は「<strong>誰が、いつ、何をしたか</strong>」という操作の記録、<span class="k">AWS Config</span> は「<strong>リソースの設定がどう変わり、ルールに準拠しているか</strong>」という設定の記録と評価です。</p>

<h3>AWS CloudTrail</h3>
<p>AWS では、コンソール・CLI・SDK のどれを使っても、操作は最終的に API の呼び出しになります。CloudTrail はこの API 呼び出しを<strong>イベント</strong>として記録します。イベントには、呼び出した IAM ユーザーやロール、日時、送信元の IP アドレス、対象のリソースが含まれるので、「このインスタンスを終了したのは誰か」「このセキュリティグループを変更したのは誰か」を調べられます。</p>
<p>CloudTrail はアカウントの作成時から有効で、<span class="k">イベント履歴</span>として過去 <span class="k">90 日</span>分の管理イベントを無料で検索できます。それより長く保存したい、データイベントも記録したい、という場合は<span class="k">証跡</span>を作成して S3 バケットにログを保存します。</p>
<table>
<thead><tr><th>イベントの種類</th><th>内容</th><th>既定の記録</th></tr></thead>
<tbody>
<tr><th><span class="k">管理イベント</span></th><td>リソースの作成・変更・削除、IAM の設定変更、コンソールへのサインインなど（コントロールプレーンの操作）</td><td>記録される</td></tr>
<tr><th><span class="k">データイベント</span></th><td>S3 オブジェクトの取得・書き込み・削除、Lambda 関数の実行、DynamoDB の項目の操作など（データプレーンの操作）</td><td>記録されない。証跡で明示的に有効にする（追加料金）</td></tr>
</tbody>
</table>
<p>証跡の設計では次の機能を押さえます。</p>
<ul>
<li><strong>全リージョンの記録</strong>: マルチリージョンの証跡は、有効なすべてのリージョンの操作を 1 つのバケットに記録します。コンソールで作成した証跡はマルチリージョンになります。</li>
<li><span class="k">組織の証跡</span>: AWS Organizations の管理アカウント（または委任された管理者）が作成し、組織内の<strong>全アカウント</strong>のイベントを記録します。メンバーアカウントからは証跡を変更も削除もできません。</li>
<li><span class="k">ログファイルの整合性検証</span>: 有効にすると、CloudTrail が 1 時間ごとにログファイルのハッシュ値を収めた署名付きのダイジェストファイルを配信します。配信後にログが変更・削除されていないことを検証できます。</li>
<li><strong>CloudWatch Logs への配信</strong>: 証跡のイベントを CloudWatch Logs に送り、メトリクスフィルターとアラームで「ルートユーザーがサインインしたら通知する」といった監視ができます。</li>
<li><span class="k">CloudTrail Insights</span>: API の呼び出し回数やエラー率が普段の水準から外れたときに、異常な動きとして検出します。</li>
</ul>
<div class="note"><h4>ログの検索方法</h4>
<p>S3 に保存した証跡のログは、Amazon Athena の SQL で検索できます（Athena は第 11 章）。イベントを SQL で検索できる保存先として CloudTrail Lake もありますが、2026 年 5 月 31 日以降は新規の利用を受け付けていません。</p></div>

<h3>AWS Config</h3>
<p>AWS Config は、リソースの設定を継続的に記録するサービスです。設定が変わるたびにその時点の内容を保存するので、「先月の時点でこのセキュリティグループはどういう設定だったか」「どのリソースと関連していたか」という<span class="k">設定の履歴</span>をたどれます。</p>
<ul>
<li><span class="k">Config ルール</span>: 「EBS ボリュームは暗号化されていること」「SSH を 0.0.0.0/0 に開放していないこと」のような、あるべき設定を定義し、リソースを<strong>準拠／非準拠</strong>で評価します。AWS が用意した<span class="k">マネージドルール</span>と、独自の条件を書くカスタムルールがあります。評価は設定の変更時、または定期的に行われます。</li>
<li><span class="k">自動修復</span>: 非準拠のリソースに対して、<span class="k">Systems Manager Automation</span> のランブックを実行して設定を直します。手動での実行と自動での実行を選べます。</li>
<li><span class="k">適合パック</span>: 複数の Config ルールと修復アクションをひとまとめにしたものです。1 つの単位として、アカウントや組織全体にデプロイできます。</li>
<li><span class="k">アグリゲータ</span>: 複数のアカウント・複数のリージョンの設定と準拠状況を、1 か所に集めて表示します（読み取り専用）。</li>
</ul>
<p>Config ルールは違反を<strong>検出</strong>する仕組みで、操作そのものを禁止するわけではありません。操作を事前に禁止するのは、サービスコントロールポリシー（SCP）や IAM ポリシーの役割です（第 2 章）。</p>

<h3>CloudWatch・CloudTrail・Config の違い</h3>
<p>3 つのサービスは、同じ出来事を別の角度から捉えます。たとえば誰かがセキュリティグループで SSH を全開放した場合、次の図のようにそれぞれが違う情報を残します。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="設定の変更という 1 つの出来事を 3 つのサービスが別々に捉える。CloudTrail は API 呼び出しを記録し、誰がいつどこから操作したかが分かる。Config は設定の履歴を記録してルールで評価し、非準拠を検出して自動修復できる。CloudWatch はメトリクスとログを監視し、性能や稼働状況の異常をアラームで通知する">
  <rect class="b" x="20" y="118" width="170" height="64" rx="6"/>
  <text class="t-b" x="105" y="146" text-anchor="middle">設定の変更</text>
  <text class="t-s" x="105" y="166" text-anchor="middle">例: SSH を全開放した</text>
  <polyline class="ln" points="214,150 214,52 238,52" marker-end="url(#arr)"/>
  <line class="ln" x1="190" y1="150" x2="238" y2="150" marker-end="url(#arr)"/>
  <polyline class="ln" points="214,150 214,248 238,248" marker-end="url(#arr)"/>
  <rect class="b-p" x="240" y="22" width="190" height="60" rx="6"/>
  <text class="t-b" x="335" y="48" text-anchor="middle">AWS CloudTrail</text>
  <text class="t-s" x="335" y="68" text-anchor="middle">API 呼び出しを記録</text>
  <line class="ln" x1="430" y1="52" x2="468" y2="52" marker-end="url(#arr)"/>
  <rect class="b" x="470" y="22" width="230" height="60" rx="6"/>
  <text class="t" x="585" y="47" text-anchor="middle">誰が・いつ・どこから</text>
  <text class="t" x="585" y="67" text-anchor="middle">操作したかが分かる</text>
  <rect class="b-g" x="240" y="120" width="190" height="60" rx="6"/>
  <text class="t-b" x="335" y="146" text-anchor="middle">AWS Config</text>
  <text class="t-s" x="335" y="166" text-anchor="middle">設定の履歴とルール評価</text>
  <line class="ln" x1="430" y1="150" x2="468" y2="150" marker-end="url(#arr)"/>
  <rect class="b" x="470" y="120" width="230" height="60" rx="6"/>
  <text class="t" x="585" y="145" text-anchor="middle">変更前後の設定が分かる</text>
  <text class="t" x="585" y="165" text-anchor="middle">非準拠を検出して自動修復</text>
  <rect class="b-o" x="240" y="218" width="190" height="60" rx="6"/>
  <text class="t-b" x="335" y="244" text-anchor="middle">Amazon CloudWatch</text>
  <text class="t-s" x="335" y="264" text-anchor="middle">メトリクスとログを監視</text>
  <line class="ln" x1="430" y1="248" x2="468" y2="248" marker-end="url(#arr)"/>
  <rect class="b" x="470" y="218" width="230" height="60" rx="6"/>
  <text class="t" x="585" y="243" text-anchor="middle">性能や稼働状況の異常を</text>
  <text class="t" x="585" y="263" text-anchor="middle">アラームで通知</text>
</svg><figcaption>図12-2 1 つの出来事を 3 つのサービスがどう捉えるか</figcaption></figure>
<table>
<thead><tr><th></th><th>Amazon CloudWatch</th><th>AWS CloudTrail</th><th>AWS Config</th></tr></thead>
<tbody>
<tr><th>答える問い</th><td>今、性能や稼働状況はどうか</td><td>誰が、いつ、何をしたか</td><td>設定はどう変わったか、ルールに合っているか</td></tr>
<tr><th>記録するもの</th><td>メトリクス、ログ</td><td>API 呼び出し（イベント）</td><td>リソースの設定とその変更履歴</td></tr>
<tr><th>典型的な要件</th><td>CPU が高いときに通知、エラーログの検出</td><td>不審な操作の調査、操作の監査証跡</td><td>暗号化されていないリソースの検出、準拠状況の報告</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「誰がこのリソースを削除・変更したか」→ CloudTrail。「このリソースの設定は以前どうだったか」「ルールに準拠しているか」→ Config。</li>
<li>S3 オブジェクト単位の操作（誰がどのオブジェクトを取得・削除したか）を記録 → CloudTrail の証跡でデータイベントを有効にする。</li>
<li>組織の全アカウントの操作を集約し、メンバーアカウントに止めさせない → 組織の証跡。</li>
<li>ログが改ざんされていないことを証明 → ログファイルの整合性検証。</li>
<li>非準拠のリソースを検出して自動で直す → Config ルール＋Systems Manager Automation による自動修復。</li>
<li>複数アカウント・リージョンの準拠状況を 1 か所で確認 → Config アグリゲータ。ルール一式をまとめて配布 → 適合パック。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: 'AWS Systems Manager による運用',
      html: `
<p>AWS Systems Manager は、EC2 インスタンスやオンプレミスのサーバー（まとめて<strong>マネージドノード</strong>と呼びます）を、1 台ずつログインせずに一元的に運用するためのツール群です。ノード上で動く <span class="k">SSM Agent</span> が Systems Manager と通信し、指示を受けて処理を実行します。</p>
<p>EC2 を Systems Manager で管理するには、SSM Agent が動いていること、必要な権限を持つ IAM ロール（インスタンスプロファイル）が付いていること、Systems Manager のエンドポイントへ HTTPS（443 番）で<strong>アウトバウンド</strong>通信できることが前提です。インターネットに出られないサブネットでは、<span class="k">VPC インターフェイスエンドポイント</span>を作成して通信経路を用意します。</p>
<table>
<thead><tr><th>ツール</th><th>何をするか</th></tr></thead>
<tbody>
<tr><th><span class="k">Session Manager</span></th><td>ブラウザや CLI からノードにシェル接続する。インバウンドポートの開放、踏み台ホスト、SSH キーが不要</td></tr>
<tr><th><span class="k">Run Command</span></th><td>多数のノードに対して、コマンドやスクリプトをログインせずに一斉に実行する</td></tr>
<tr><th><span class="k">Patch Manager</span></th><td>パッチベースライン（適用するパッチの基準）に基づいて、OS のパッチの適用状況をスキャンし、自動で適用する</td></tr>
<tr><th><span class="k">Automation</span></th><td>ランブックに定義した手順で、AMI の作成やインスタンスの再起動などの定型作業を自動化する。Config の自動修復もこれを使う</td></tr>
<tr><th><span class="k">Parameter Store</span></th><td>設定値を階層的な名前で一元的に保存する。SecureString 型の値は AWS KMS で暗号化される</td></tr>
<tr><th><span class="k">インベントリ</span></th><td>ノードにインストールされたソフトウェアなどの情報を収集し、一覧できるようにする</td></tr>
</tbody>
</table>

<h3>Session Manager</h3>
<p>従来は、プライベートサブネットのインスタンスに接続するために、パブリックサブネットに踏み台ホストを置き、SSH のポートを開け、SSH キーを配布していました。Session Manager では、インスタンス側の SSM Agent から Systems Manager への外向きの通信を使って接続するので、<strong>インバウンドポートを 1 つも開ける必要がありません</strong>。</p>
<figure class="fig"><svg viewBox="0 0 720 280" role="img" aria-label="従来の方法では、管理者が SSH で踏み台ホストに接続し、踏み台からプライベートサブネットの EC2 に SSH で接続する。ポートの開放、SSH キーの配布、踏み台の保守が必要。Session Manager では、管理者は IAM で認可されて Systems Manager に接続し、EC2 上の SSM Agent が外向きの HTTPS で Systems Manager に接続する。インバウンドポートも踏み台も SSH キーも不要">
  <text class="t-b" x="20" y="76">従来の方法</text>
  <rect class="b" x="104" y="48" width="90" height="46" rx="6"/>
  <text class="t" x="149" y="76" text-anchor="middle">管理者</text>
  <line class="ln" x1="194" y1="71" x2="288" y2="71" marker-end="url(#arr)"/>
  <text class="t-s" x="241" y="60" text-anchor="middle">SSH（22 番）</text>
  <rect class="b-r" x="290" y="48" width="150" height="46" rx="6"/>
  <text class="t" x="365" y="76" text-anchor="middle">踏み台ホスト</text>
  <line class="ln" x1="440" y1="71" x2="528" y2="71" marker-end="url(#arr)"/>
  <text class="t-s" x="485" y="60" text-anchor="middle">SSH</text>
  <rect class="b-b" x="530" y="48" width="170" height="46" rx="6"/>
  <text class="t" x="615" y="76" text-anchor="middle">EC2（プライベート）</text>
  <text class="t-s" x="410" y="118" text-anchor="middle">ポートの開放、SSH キーの配布、踏み台の保守が必要</text>
  <line class="ln-d" x1="20" y1="138" x2="700" y2="138"/>
  <text class="t-b" x="20" y="196">Session</text>
  <text class="t-b" x="20" y="216">Manager</text>
  <rect class="b" x="104" y="178" width="90" height="46" rx="6"/>
  <text class="t" x="149" y="206" text-anchor="middle">管理者</text>
  <line class="ln" x1="194" y1="201" x2="288" y2="201" marker-end="url(#arr)"/>
  <text class="t-s" x="241" y="190" text-anchor="middle">IAM で認可</text>
  <rect class="b-o" x="290" y="178" width="150" height="46" rx="6"/>
  <text class="t" x="365" y="206" text-anchor="middle">Systems Manager</text>
  <line class="ln" x1="530" y1="201" x2="442" y2="201" marker-end="url(#arr)"/>
  <text class="t-s" x="485" y="190" text-anchor="middle">外向き HTTPS</text>
  <rect class="b-b" x="530" y="178" width="170" height="46" rx="6"/>
  <text class="t" x="615" y="206" text-anchor="middle">EC2（SSM Agent）</text>
  <text class="t-s" x="410" y="250" text-anchor="middle">インバウンドポートも踏み台も SSH キーも不要。接続の記録を残せる</text>
</svg><figcaption>図12-3 踏み台ホストと Session Manager の違い</figcaption></figure>
<p>誰がどのノードに接続できるかは <span class="k">IAM ポリシー</span>で制御します。セッションの開始や終了は CloudTrail に記録され、セッション中の操作のログは <span class="k">Amazon S3</span> や CloudWatch Logs に保存できるので、監査の要件にも対応できます。</p>

<h3>Patch Manager</h3>
<p>Patch Manager は、多数のインスタンスの OS パッチの適用を自動化します。不足しているパッチの報告だけを行うスキャンと、スキャンして自動的に適用する操作を選べます。再起動を伴う作業は、<span class="k">メンテナンスウィンドウ</span>で実行する時間帯を決めておくと、業務への影響を避けられます。</p>

<h3>Parameter Store</h3>
<p>Parameter Store は、データベースの接続先や機能フラグなどの設定値をアプリケーションのコードから切り離して保存する場所です。標準のパラメータは追加料金なしで使えます。ただし、<strong>自動ローテーションの機能はありません</strong>。データベースのパスワードのように定期的なローテーションが必要な認証情報には、<span class="k">AWS Secrets Manager</span> を使います（第 9 章）。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>踏み台ホストや SSH ポートの開放をなくしたい、接続の記録を残したい → Session Manager。</li>
<li>プライベートサブネットでインターネットへの経路なしに Systems Manager を使う → VPC インターフェイスエンドポイント。</li>
<li>多数の EC2 に OS のパッチを定期的に自動で適用 → Patch Manager＋メンテナンスウィンドウ。</li>
<li>多数のインスタンスで同じコマンドを一斉に実行 → Run Command。</li>
<li>設定値を低コストで一元管理 → Parameter Store。認証情報の自動ローテーションが必要 → Secrets Manager。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'CloudFormation と承認済み構成の配布',
      html: `
<p><span class="k">AWS CloudFormation</span> は、AWS のリソース構成をテキストファイルに記述し、そのとおりに構築するサービスです。インフラをコードとして扱う <strong>Infrastructure as Code（IaC）</strong>を AWS で実現する基本の手段です。</p>

<h3>テンプレートとスタック</h3>
<p>作りたいリソースとその設定を YAML または JSON で書いたファイルが<span class="k">テンプレート</span>、テンプレートから作られたリソースのまとまりが<span class="k">スタック</span>です。スタックを作成すれば CloudFormation が依存関係の順にリソースを作り、スタックを削除すれば含まれるリソースがまとめて削除されます。</p>
<p>IaC の最大の利点は<strong>再現性</strong>です。同じテンプレートから、別のリージョンや別のアカウントに同じ構成を正確に作れるので、災害対策で復旧先のリージョンに環境を再構築する、開発・検証・本番の構成をそろえる、といった場面で使います。手順書に沿った手作業で起こる設定の漏れがなくなり、テンプレートをバージョン管理すれば変更の経緯も残ります。検証環境をスタックごと削除して必要なときに作り直せば、コストの削減にもなります。</p>
<figure class="fig"><svg viewBox="0 0 720 290" role="img" aria-label="1 つの CloudFormation テンプレートから、東京リージョンと大阪リージョンに同じ構成のスタックを作成できる。StackSets を使うと、1 回の操作で複数のアカウントやリージョンにスタックを展開できる">
  <rect class="b-o" x="20" y="99" width="140" height="70" rx="6"/>
  <text class="t-b" x="90" y="130" text-anchor="middle">テンプレート</text>
  <text class="t-s" x="90" y="150" text-anchor="middle">YAML / JSON</text>
  <polyline class="ln" points="200,134 200,54 238,54" marker-end="url(#arr)"/>
  <line class="ln" x1="160" y1="134" x2="238" y2="134" marker-end="url(#arr)"/>
  <polyline class="ln" points="200,134 200,226 238,226" marker-end="url(#arr)"/>
  <rect class="b-b" x="240" y="24" width="210" height="60" rx="6"/>
  <text class="t" x="345" y="59" text-anchor="middle">スタック（東京リージョン）</text>
  <rect class="b-b" x="240" y="104" width="210" height="60" rx="6"/>
  <text class="t" x="345" y="139" text-anchor="middle">スタック（大阪リージョン）</text>
  <text class="t" x="585" y="86" text-anchor="middle">同じテンプレートから</text>
  <text class="t" x="585" y="108" text-anchor="middle">同じ構成を再現できる</text>
  <rect class="b-o" x="240" y="196" width="210" height="60" rx="6"/>
  <text class="t-b" x="345" y="222" text-anchor="middle">StackSets</text>
  <text class="t-s" x="345" y="242" text-anchor="middle">1 回の操作で複数へ展開</text>
  <line class="ln" x1="450" y1="216" x2="488" y2="202" marker-end="url(#arr)"/>
  <line class="ln" x1="450" y1="236" x2="488" y2="250" marker-end="url(#arr)"/>
  <rect class="b-b" x="490" y="178" width="210" height="42" rx="6"/>
  <text class="t" x="595" y="204" text-anchor="middle">アカウント A のスタック</text>
  <rect class="b-b" x="490" y="232" width="210" height="42" rx="6"/>
  <text class="t" x="595" y="258" text-anchor="middle">アカウント B のスタック</text>
</svg><figcaption>図12-4 テンプレート、スタック、StackSets の関係</figcaption></figure>

<h3>安全に運用するための機能</h3>
<table>
<thead><tr><th>機能</th><th>何をするか</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">変更セット</span></th><td>スタックの更新を実行する前に、どのリソースが追加・変更・削除（置き換え）されるかを表示する</td><td>本番のスタックを更新する前に、データベースが作り直されないかを確かめたい</td></tr>
<tr><th><span class="k">ドリフト検出</span></th><td>スタックのリソースが、CloudFormation の外で（コンソールなどから直接）変更されていないかを検出する</td><td>テンプレートと実際の設定の食い違いを見つけたい</td></tr>
<tr><th><span class="k">StackSets</span></th><td>1 回の操作で、複数のアカウント・複数のリージョンにスタックを作成・更新・削除する</td><td>全アカウントに共通の IAM ロールや Config ルールを配布したい</td></tr>
<tr><th><span class="k">DeletionPolicy</span> 属性</th><td>スタックを削除したときに、そのリソースをどう扱うかを指定する</td><td>スタックを消しても、データベースや S3 バケットのデータは残したい</td></tr>
</tbody>
</table>
<p>DeletionPolicy を指定しないリソースは、原則としてスタックの削除と一緒に削除されます。<span class="k">Retain</span> を指定するとリソースを残し、<span class="k">Snapshot</span> を指定すると削除の前にスナップショットを作成します（EBS ボリュームや RDS など、スナップショットに対応したリソースで使えます）。</p>
<p>StackSets は AWS Organizations と連携でき、自動デプロイを有効にすると、対象の組織単位（OU）に<strong>新しく追加されたアカウントにも自動で</strong>スタックが作成されます。</p>

<h3>AWS Service Catalog</h3>
<p><span class="k">AWS Service Catalog</span> は、管理者が承認した構成だけを、利用者が<strong>セルフサービス</strong>で起動できるようにするサービスです。管理者は CloudFormation テンプレートなどを「製品」として登録し、製品を「ポートフォリオ」にまとめて、利用できる IAM ユーザーやグループを指定します。利用者はカタログから製品を選び、組織が定めた制約の範囲で起動します。</p>
<p>製品に<span class="k">起動制約</span>を設定すると、製品の起動時に Service Catalog が引き受ける IAM ロールを指定できます。利用者本人には EC2 や RDS を直接作成する権限を与えずに、承認済みの製品だけを起動させられます。</p>

<h3>AWS Proton と AWS License Manager</h3>
<p><strong>AWS Proton</strong> は、プラットフォームチームが用意したテンプレートを使って、開発者がコンテナやサーバーレスのアプリケーション基盤をセルフサービスでデプロイするためのサービスです。試験ガイドの範囲内サービスに載っていますが、AWS は 2026 年 10 月 7 日でのサポート終了を告知しているので、役割を知っておけば十分です。</p>
<p><span class="k">AWS License Manager</span> は、Microsoft、Oracle、SAP などのソフトウェアライセンスの使用状況を、複数のアカウントとリージョンにわたって一元的に追跡するサービスです。ライセンス数の上限をルールとして設定し、超過する起動を防げます。手持ちのライセンスを AWS に持ち込む（BYOL）ときの管理に使います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>同じ環境を別のリージョンやアカウントに正確に、繰り返し構築 → CloudFormation。</li>
<li>スタックの更新で何が変わるかを事前に確認 → 変更セット。手動で変更されたリソースを発見 → ドリフト検出。</li>
<li>複数のアカウント・リージョンへ一度に展開 → StackSets。</li>
<li>スタックを削除してもデータを残す → DeletionPolicy に Retain または Snapshot。</li>
<li>利用者に広い権限を与えずに、承認済みの構成だけをセルフサービスで起動させる → Service Catalog（起動制約）。</li>
<li>持ち込んだソフトウェアライセンスの使用数を追跡し、違反を防ぐ → License Manager。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: '状態の把握と適正化を助けるサービス',
      html: `
<p>ここでは、ワークロードの状態を別の角度から可視化するサービスをまとめます。それぞれ「何を知りたいときに使うか」で区別します。</p>
<table>
<thead><tr><th>サービス</th><th>知りたいこと</th></tr></thead>
<tbody>
<tr><th><span class="k">AWS Health Dashboard</span></th><td>AWS 側の障害や予定されたメンテナンスが、自分のリソースに影響するか</td></tr>
<tr><th><span class="k">AWS Compute Optimizer</span></th><td>リソースの大きさは適正か（過剰か、不足か）</td></tr>
<tr><th><span class="k">AWS X-Ray</span></th><td>リクエストが複数のサービスをどう通り、どこで時間がかかっているか</td></tr>
<tr><th><span class="k">Amazon Managed Grafana</span></th><td>複数のデータソースの運用データを 1 つのダッシュボードで見たい</td></tr>
<tr><th><span class="k">Amazon Managed Service for Prometheus</span></th><td>コンテナ環境のメトリクスを Prometheus 互換の方法で集めたい</td></tr>
</tbody>
</table>

<h3>AWS Health Dashboard</h3>
<p>AWS Health Dashboard には 2 つの見方があります。<strong>サービスの状態</strong>は全リージョン・全サービスの公開情報で、サインインしなくても見られます。<strong>アカウントの状態</strong>は、自分のアカウントのリソースに関係するイベントだけを表示します。進行中の問題に加えて、<span class="k">予定された変更</span>（基盤のメンテナンスに伴うインスタンスの停止予定など）も分かります。Health のイベントは Amazon EventBridge で受け取れるので、通知や対処を自動化できます（EventBridge は第 8 章）。</p>

<h3>AWS Compute Optimizer</h3>
<p>Compute Optimizer は、CloudWatch のメトリクス（既定では過去 <span class="k">14 日</span>分）からリソースの使われ方を分析し、適正な構成を推奨するサービスです。EC2 インスタンス、Auto Scaling グループ、EBS ボリューム、Lambda 関数、Fargate 上の ECS サービス、RDS・Aurora のデータベースなどが対象です。</p>
<p>EC2 インスタンスは、<span class="k">過剰なプロビジョニング</span>（小さくしても性能要件を満たせる）、<strong>プロビジョニング不足</strong>（CPU やメモリなどが要件に足りない）、<strong>最適</strong>のいずれかに分類されます。コストの削減だけでなく、性能不足の発見にも使えます。EC2 の標準メトリクスにはメモリ使用率がないので、メモリも考慮した推奨を得るには <strong>CloudWatch エージェント</strong>を導入します。</p>

<h3>AWS X-Ray</h3>
<p>X-Ray は<span class="k">分散トレーシング</span>のサービスです。マイクロサービスやサーバーレスの構成では、1 件のリクエストが API Gateway、Lambda、データベース、外部 API と複数のコンポーネントをまたいで処理されます。X-Ray はこの経路を 1 本の<strong>トレース</strong>としてつなぎ、コンポーネントごとの所要時間とエラーを記録します。</p>
<p>集めたトレースから作られる<span class="k">トレースマップ</span>を見れば、どの呼び出しがボトルネックになっているか、どこでエラーが発生しているかを一目で把握できます。CloudWatch のメトリクスがコンポーネント単体の状態を示すのに対して、X-Ray は<strong>リクエストの流れ全体</strong>を示します。</p>

<h3>Amazon Managed Grafana と Amazon Managed Service for Prometheus</h3>
<p>Grafana と Prometheus は、コンテナ環境の監視で広く使われているオープンソースのソフトウェアです。AWS はこの 2 つをマネージドサービスとして提供しており、サーバーの構築や拡張を自分で行う必要がありません。</p>
<ul>
<li><strong>Amazon Managed Service for Prometheus</strong>: Prometheus 互換のサーバーレスな監視サービスです。Amazon EKS やセルフマネージドの Kubernetes のメトリクスを集め、<span class="k">PromQL</span> というクエリ言語で検索します。取り込んだデータは同じリージョンの 3 つの AZ に複製されます。</li>
<li><strong>Amazon Managed Grafana</strong>: 可視化を担当します。CloudWatch、Amazon Managed Service for Prometheus、OpenSearch Service、X-Ray など<strong>複数のデータソース</strong>を 1 つのダッシュボードにまとめられます。利用者の認証には IAM Identity Center や SAML 2.0 の ID プロバイダーを使います。</li>
</ul>
<p>「既存の Prometheus と Grafana の運用を、クエリやダッシュボードを活かしたまま AWS のマネージドサービスへ移したい」という要件では、この 2 つの組み合わせが答えになります。CloudWatch で完結させる場合は、コンテナのメトリクスとログを集める Container Insights が使えます。</p>
<div class="note"><h4>AWS Trusted Advisor</h4>
<p>AWS Trusted Advisor は、アカウントの環境を AWS のベストプラクティスに照らして検査し、推奨事項を示すサービスです。試験ガイドの範囲内サービスの一覧には載っていないので、名前を知っている程度で十分です。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>AWS 側のメンテナンスや障害が自分のリソースに影響するかを知りたい → AWS Health Dashboard（EventBridge で自動通知）。</li>
<li>インスタンスタイプが過剰か不足かを、利用実績に基づいて判断したい → Compute Optimizer。</li>
<li>マイクロサービスのどこが遅いのか、リクエストの経路をたどって特定したい → X-Ray。</li>
<li>Prometheus 互換でコンテナのメトリクスを収集 → Amazon Managed Service for Prometheus。Grafana のダッシュボードで可視化 → Amazon Managed Grafana。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'コスト管理ツール',
      html: `
<p>コスト最適化は、まず<strong>何にいくら使っているかを把握する</strong>ことから始まります。AWS のコスト管理ツールは、「見る」「通知する」「詳細なデータを出す」という 3 つの役割で整理すると選びやすくなります。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="コストと使用量のデータを使う 3 つのツールの使い分け。Cost Explorer は見て分析し予測するツールで、グラフで傾向と要因を調べる。AWS Budgets はしきい値で通知とアクションを行うツールで、予算の超過を知らせて制限をかける。Cost and Usage Report は最も詳細なデータを S3 に出力し、Athena などで SQL 分析する">
  <rect class="b" x="20" y="116" width="170" height="68" rx="6"/>
  <text class="t-b" x="105" y="145" text-anchor="middle">コストと</text>
  <text class="t-b" x="105" y="167" text-anchor="middle">使用量のデータ</text>
  <text class="t-s" x="105" y="208" text-anchor="middle">コスト配分タグで</text>
  <text class="t-s" x="105" y="224" text-anchor="middle">部門や案件ごとに分類</text>
  <polyline class="ln" points="214,150 214,52 238,52" marker-end="url(#arr)"/>
  <line class="ln" x1="190" y1="150" x2="238" y2="150" marker-end="url(#arr)"/>
  <polyline class="ln" points="214,150 214,248 238,248" marker-end="url(#arr)"/>
  <rect class="b-o" x="240" y="20" width="210" height="64" rx="6"/>
  <text class="t-b" x="345" y="47" text-anchor="middle">AWS Cost Explorer</text>
  <text class="t-s" x="345" y="68" text-anchor="middle">見る・分析する・予測する</text>
  <line class="ln" x1="450" y1="52" x2="488" y2="52" marker-end="url(#arr)"/>
  <rect class="b" x="490" y="20" width="210" height="64" rx="6"/>
  <text class="t" x="595" y="47" text-anchor="middle">グラフで傾向と要因を</text>
  <text class="t" x="595" y="67" text-anchor="middle">調べ、推奨を確認する</text>
  <rect class="b-o" x="240" y="118" width="210" height="64" rx="6"/>
  <text class="t-b" x="345" y="145" text-anchor="middle">AWS Budgets</text>
  <text class="t-s" x="345" y="166" text-anchor="middle">しきい値で通知・アクション</text>
  <line class="ln" x1="450" y1="150" x2="488" y2="150" marker-end="url(#arr)"/>
  <rect class="b" x="490" y="118" width="210" height="64" rx="6"/>
  <text class="t" x="595" y="145" text-anchor="middle">予算の超過を知らせ、</text>
  <text class="t" x="595" y="165" text-anchor="middle">自動で制限をかける</text>
  <rect class="b-o" x="240" y="216" width="210" height="64" rx="6"/>
  <text class="t-b" x="345" y="243" text-anchor="middle">Cost and Usage Report</text>
  <text class="t-s" x="345" y="264" text-anchor="middle">最も詳細なデータを S3 へ</text>
  <line class="ln" x1="450" y1="248" x2="488" y2="248" marker-end="url(#arr)"/>
  <rect class="b" x="490" y="216" width="210" height="64" rx="6"/>
  <text class="t" x="595" y="243" text-anchor="middle">Athena や Quick で</text>
  <text class="t" x="595" y="263" text-anchor="middle">自由に集計・可視化する</text>
</svg><figcaption>図12-5 コスト管理ツールの使い分け</figcaption></figure>
<table>
<thead><tr><th>ツール</th><th>役割</th><th>特徴</th></tr></thead>
<tbody>
<tr><th><span class="k">AWS Cost Explorer</span></th><td>見る・分析する</td><td>コストと使用量をグラフで表示し、サービス、アカウント、タグなどでグループ化・絞り込みできる。過去 <span class="k">13 か月</span>分のデータと、今後の支出の予測を確認できる。リザーブドインスタンスや Savings Plans の購入、インスタンスの適正サイズ化の推奨も表示する</td></tr>
<tr><th><span class="k">AWS Budgets</span></th><td>通知する・制御する</td><td>コストや使用量に予算を設定し、<strong>実績</strong>または<strong>予測</strong>がしきい値に達したらメールや Amazon SNS で通知する。<span class="k">予算アクション</span>で対処を自動化できる</td></tr>
<tr><th><span class="k">AWS Cost and Usage Report</span>（CUR）</th><td>詳細なデータを出す</td><td>AWS が提供する中で<strong>最も詳細</strong>なコストと使用量のデータ。時間単位・リソース単位の明細を自分の S3 バケットに出力し、Athena、Redshift、Amazon Quick で分析する</td></tr>
</tbody>
</table>

<h3>AWS Budgets</h3>
<p>Budgets で作成できる予算は、金額に対する<strong>コスト予算</strong>、使用量に対する<strong>使用量予算</strong>のほか、リザーブドインスタンスや Savings Plans の<span class="k">使用率</span>（買った分を使い切れているか）と<strong>カバレッジ</strong>（使用量のうち割引でまかなえている割合）を監視する予算があります。</p>
<p>予算アクションでは、しきい値を超えたときに次の対処を、自動で、または承認を経て実行できます。</p>
<ul>
<li>IAM ポリシーを適用する（例: 新しいインスタンスの起動を拒否するポリシーをユーザーやロールに付ける）</li>
<li>サービスコントロールポリシー（SCP）を適用する</li>
<li>指定した EC2 インスタンスや RDS インスタンスを停止する</li>
</ul>
<p>Cost Explorer が「あとから分析する」道具であるのに対して、Budgets は「超えそうになったら知らせる、止める」道具です。</p>

<h3>AWS Cost and Usage Report の現在の形</h3>
<p>CUR は現在、請求とコスト管理の <span class="k">AWS Data Exports</span> という機能から作成します。Data Exports で作成する <strong>CUR 2.0</strong> が、詳細なコストと使用量のデータを受け取る方法として推奨されています。必要な列だけを選んで出力でき、出力先は従来と同じく S3 バケットです。以前からの CUR は「レガシー」として引き続き利用できます。</p>

<h3>コスト配分タグ</h3>
<p>部門、プロジェクト、環境ごとにコストを分けて見るには、リソースにタグを付けたうえで、そのタグキーを<span class="k">コスト配分タグ</span>として請求コンソールで<strong>有効化</strong>します。タグを付けただけでは、Cost Explorer や CUR に分類の軸として現れません。有効化できるのは、組織の管理アカウント（または組織に属さない単独のアカウント）です。</p>
<ul>
<li><strong>ユーザー定義タグ</strong>: 自分で決めて付けるタグ（例: キー Department、値 Sales）。</li>
<li><strong>AWS 生成タグ</strong>: AWS が自動で付けるタグ。リソースの作成者を記録する <span class="k">aws:createdBy</span> が代表です。</li>
</ul>

<h3>AWS Organizations の一括請求</h3>
<p>AWS Organizations の<span class="k">一括請求</span>（コンソリデーティッドビリング）を使うと、組織内の全アカウントの料金が管理アカウントにまとめて請求されます。追加料金はかかりません。利点は請求書が 1 つになることだけではありません。</p>
<ul>
<li><span class="k">ボリューム割引</span>の合算: S3 やデータ転送のように使うほど単価が下がるサービスでは、全アカウントの使用量を合計して料金の段階が決まります。</li>
<li><strong>割引の共有</strong>: あるアカウントが購入したリザーブドインスタンスや Savings Plans の割引は、まず購入したアカウントに適用され、余った分は組織内の<span class="k">他のアカウント</span>の使用量に適用されます。共有の範囲は管理アカウントが設定で制御できます。</li>
</ul>
<p>Organizations そのものの機能（OU や SCP）は第 2 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>過去のコストをグラフで分析したい、今後の支出を予測したい → Cost Explorer。</li>
<li>予算を超えたら（超えそうなら）通知したい、自動で制限をかけたい → AWS Budgets（予算アクション）。</li>
<li>リソース単位・時間単位の最も詳細なデータを S3 に出し、SQL や BI ツールで分析したい → Cost and Usage Report。</li>
<li>部門別・プロジェクト別にコストを集計したい → リソースにタグを付け、コスト配分タグとして有効化する。</li>
<li>複数アカウントの請求をまとめ、ボリューム割引や Savings Plans の割引を共有したい → Organizations の一括請求。</li>
<li>購入した Savings Plans やリザーブドインスタンスが使い切れていないことを検知したい → Budgets の使用率の予算。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: '料金モデルと層ごとのコスト最適化',
      html: `
<p>最後に、どの層にも共通する料金の考え方と、コスト最適化を検討するときの順序をまとめます。個々のサービスの詳細は各章に譲り、ここでは<strong>判断の軸</strong>をそろえます。</p>

<h3>使用量を約束して割引を受ける: Savings Plans とリザーブドインスタンス</h3>
<p>常時動かすワークロードは、1 年または 3 年の利用を約束することでオンデマンド料金より安くできます。約束の仕方が 2 種類あります。<span class="k">Savings Plans</span> は「1 時間あたりの利用額」を約束し、<strong>リザーブドインスタンス</strong>は「特定のインスタンス構成」の利用を約束します。</p>
<table>
<thead><tr><th>種類</th><th>約束する対象</th><th>柔軟性</th></tr></thead>
<tbody>
<tr><th><span class="k">Compute Savings Plans</span></th><td>コンピューティングの 1 時間あたりの利用額</td><td>最も柔軟。インスタンスファミリー、サイズ、OS、リージョンを問わず適用され、<span class="k">Fargate と Lambda</span> の利用にも適用される</td></tr>
<tr><th><span class="k">EC2 Instance Savings Plans</span></th><td>特定のリージョンの、特定のインスタンスファミリーの利用額</td><td>ファミリーとリージョンは固定。その中でサイズや OS は変えられる。割引率は Compute Savings Plans より大きい</td></tr>
<tr><th>リザーブドインスタンス</th><td>インスタンスタイプなどの特定の構成</td><td>構成が変わらないワークロード向け。RDS や ElastiCache などのデータベース系サービスにも同様の予約の仕組みがある</td></tr>
</tbody>
</table>
<p>「今後インスタンスファミリーやリージョンを変えるかもしれない」「コンテナやサーバーレスへ移行する予定がある」という条件があれば Compute Savings Plans、構成が固定で割引率を優先するなら EC2 Instance Savings Plans やリザーブドインスタンスを選びます。スポットインスタンスを含む購入オプションの詳細は第 4 章で扱います。</p>

<h3>データ転送の課金の原則</h3>
<p>データ転送の料金は見落とされやすく、構成によっては大きな割合を占めます。細かい単価ではなく、<strong>どこからどこへ流れると課金されるか</strong>という原則を覚えます。</p>
<figure class="fig"><svg viewBox="0 0 720 340" role="img" aria-label="データ転送の課金の原則。インターネットから AWS への受信は無料、AWS からインターネットへの送信は課金。同じアベイラビリティーゾーン内のプライベート IP アドレスでの通信は無料、アベイラビリティーゾーン間の通信は課金、リージョン間の通信は送信元側に課金される">
  <rect class="b" x="60" y="10" width="180" height="36" rx="6"/>
  <text class="t" x="150" y="33" text-anchor="middle">インターネット</text>
  <line class="ln" x1="110" y1="46" x2="110" y2="138" marker-end="url(#arr)"/>
  <line class="ln" x1="190" y1="140" x2="190" y2="48" marker-end="url(#arr)"/>
  <text class="t" x="102" y="92" text-anchor="end">受信は無料</text>
  <text class="t" x="198" y="92">送信は課金</text>
  <rect class="zone" x="20" y="70" width="470" height="256" rx="8"/>
  <text class="t-b" x="372" y="94">リージョン A</text>
  <rect class="zone" x="36" y="104" width="210" height="206" rx="8"/>
  <text class="t-b" x="50" y="128">AZ-a</text>
  <rect class="b-b" x="56" y="140" width="170" height="40" rx="6"/>
  <text class="t" x="141" y="165" text-anchor="middle">EC2</text>
  <line class="ln" x1="90" y1="182" x2="90" y2="248" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text class="t" x="102" y="212">同じ AZ 内は無料</text>
  <text class="t-s" x="102" y="230">（プライベート IP）</text>
  <rect class="b-b" x="56" y="250" width="170" height="40" rx="6"/>
  <text class="t" x="141" y="275" text-anchor="middle">EC2</text>
  <rect class="zone" x="270" y="104" width="204" height="206" rx="8"/>
  <text class="t-b" x="284" y="128">AZ-c</text>
  <line class="ln" x1="228" y1="160" x2="288" y2="160" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <rect class="b-b" x="290" y="140" width="164" height="40" rx="6"/>
  <text class="t" x="372" y="165" text-anchor="middle">EC2</text>
  <text class="t" x="372" y="206" text-anchor="middle">AZ 間は課金</text>
  <rect class="zone" x="520" y="70" width="180" height="256" rx="8"/>
  <text class="t-b" x="534" y="94">リージョン B</text>
  <line class="ln" x1="454" y1="160" x2="538" y2="160" marker-end="url(#arr)"/>
  <rect class="b-b" x="540" y="140" width="140" height="40" rx="6"/>
  <text class="t" x="610" y="165" text-anchor="middle">EC2・S3 など</text>
  <text class="t" x="610" y="206" text-anchor="middle">リージョン間は課金</text>
  <text class="t-s" x="610" y="224" text-anchor="middle">（送信元側に課金）</text>
</svg><figcaption>図12-6 データ転送の課金の原則</figcaption></figure>
<table>
<thead><tr><th>経路</th><th>課金</th></tr></thead>
<tbody>
<tr><th>インターネット → AWS（インバウンド）</th><td><span class="k">無料</span></td></tr>
<tr><th>AWS → インターネット（アウトバウンド）</th><td>課金される。量が多いほど単価は下がる</td></tr>
<tr><th>同じ AZ 内（プライベート IP アドレス）</th><td><span class="k">無料</span></td></tr>
<tr><th>同じリージョンの AZ 間</th><td><span class="k">課金される</span></td></tr>
<tr><th>リージョン間</th><td>課金される（送信元のリージョン側に課金）</td></tr>
</tbody>
</table>
<p>この原則から、次の設計上の判断が導かれます。</p>
<ul>
<li>同じ AZ 内でも、<span class="k">パブリック IP アドレスや Elastic IP アドレス</span>を宛先にして通信すると課金されます。VPC 内の通信はプライベート IP アドレスで行います。</li>
<li>可用性のためのマルチ AZ 構成には、AZ 間のデータ転送料金が伴います。高可用性が不要で、ノード間の通信量が多いバッチ処理などは、1 つの AZ に集めると転送料金を抑えられます。</li>
<li>EC2 から同じリージョンの S3 へ直接アクセスする場合、データ転送料金はかかりません。ただし <strong>NAT ゲートウェイ</strong>を経由すると、通過したデータ量に応じた処理料金がかかります。S3 と DynamoDB へは、追加料金のない<span class="k">ゲートウェイ VPC エンドポイント</span>を使います（第 3 章）。</li>
<li>S3 から CloudFront へのデータ転送は無料です。インターネットへの配信が多い場合は、CloudFront 経由の配信を検討します（第 7 章）。</li>
</ul>

<h3>層ごとのコスト最適化: 判断の順序</h3>
<p>コストを下げる手段は多くありますが、順序を間違えると効果が薄れます。たとえば、過剰な大きさのインスタンスのまま 3 年の割引契約を結ぶと、無駄を長期間固定してしまいます。基本の順序は「<strong>使っていないものをやめる → 適正な大きさにする → 伸縮させる → 残った定常分に割引を適用する</strong>」です。</p>
<table>
<thead><tr><th>層</th><th>判断の順序</th><th>詳細</th></tr></thead>
<tbody>
<tr><th>コンピューティング</th><td>使わない時間は停止する → Compute Optimizer で<span class="k">適正なサイズ</span>にする → Auto Scaling で需要に合わせる → 定常分に Savings Plans、中断できる処理に<span class="k">スポットインスタンス</span> → サーバーレスやコンテナへの移行を検討する</td><td>第 4 章、第 8 章</td></tr>
<tr><th>ストレージ</th><td>不要なスナップショットや未接続のボリュームを消す → アクセス頻度に合うストレージクラスを選ぶ → <span class="k">ライフサイクルルール</span>で古いデータを安いクラスへ移し、期限が来たら削除する</td><td>第 5 章</td></tr>
<tr><th>データベース</th><td>適正なインスタンスサイズにする → 読み取りはリードレプリカやキャッシュに逃がす → 利用が断続的ならサーバーレスやオンデマンドの容量モードにする → 定常分を予約する → 保持期間を見直す</td><td>第 6 章</td></tr>
<tr><th>ネットワーク</th><td>通信経路を見直す（同じ AZ・同じリージョンに置く、プライベート IP アドレスを使う）→ NAT ゲートウェイの通過量を VPC エンドポイントで減らす → 配信は CloudFront のキャッシュを使う</td><td>第 3 章、第 7 章</td></tr>
</tbody>
</table>
<p>試験の第 4 分野の問題では、「要件を満たす選択肢の中で最も安いもの」を選びます。可用性や性能の要件を満たさない選択肢は、どれだけ安くても正解になりません。逆に、要件にない冗長化や上位のサービスを足した選択肢は、コストの面で外れます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>インスタンスファミリーやリージョンを変える予定がある、Fargate や Lambda にも割引を効かせたい → Compute Savings Plans。</li>
<li>データ転送料金を下げたい → 通信する相手を同じ AZ・同じリージョンに置き、プライベート IP アドレスで通信する。</li>
<li>プライベートサブネットから S3 への大量の通信で NAT ゲートウェイの料金が高い → ゲートウェイ VPC エンドポイント。</li>
<li>過剰なリソースがある場合は、先に適正なサイズにしてから、残った定常分に Savings Plans などを適用する。</li>
<li>インターネットからの受信は無料、インターネットへの送信・AZ 間・リージョン間は課金、と覚える。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'Amazon CloudWatch の概念（メトリクスの保持期間と解像度）', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudWatch/latest/monitoring/cloudwatch_concepts.html' },
    { title: 'CloudWatch エージェントを使用したメトリクス、ログ、トレースの収集', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudWatch/latest/monitoring/Install-CloudWatch-Agent.html' },
    { title: 'EC2 インスタンスの詳細モニタリングの管理', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/manage-detailed-monitoring.html' },
    { title: 'Amazon CloudWatch アラームの使用', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html' },
    { title: 'アラームのアクション', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudWatch/latest/monitoring/alarm-actions.html' },
    { title: 'インスタンスの自動復旧', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/ec2-instance-recover.html' },
    { title: 'ロググループとログストリームの操作（保持期間）', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudWatch/latest/logs/Working-with-log-groups-and-streams.html' },
    { title: 'フィルターを使用したログイベントからのメトリクスの作成', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudWatch/latest/logs/MonitoringLogData.html' },
    { title: 'サブスクリプションを使用したログデータのリアルタイム処理', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudWatch/latest/logs/Subscriptions.html' },
    { title: 'CloudWatch Logs Insights を使用したログデータの分析', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudWatch/latest/logs/AnalyzingLogData.html' },
    { title: 'AWS CloudTrail とは', url: 'https://docs.aws.amazon.com/ja_jp/awscloudtrail/latest/userguide/cloudtrail-user-guide.html' },
    { title: 'CloudTrail の概念（管理イベントとデータイベント）', url: 'https://docs.aws.amazon.com/ja_jp/awscloudtrail/latest/userguide/cloudtrail-concepts.html' },
    { title: '組織の証跡の作成', url: 'https://docs.aws.amazon.com/ja_jp/awscloudtrail/latest/userguide/creating-trail-organization.html' },
    { title: 'CloudTrail ログファイルの整合性の検証', url: 'https://docs.aws.amazon.com/ja_jp/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html' },
    { title: 'CloudTrail Insights の使用', url: 'https://docs.aws.amazon.com/ja_jp/awscloudtrail/latest/userguide/logging-insights-events-with-cloudtrail.html' },
    { title: 'AWS CloudTrail Lake の使用', url: 'https://docs.aws.amazon.com/ja_jp/awscloudtrail/latest/userguide/cloudtrail-lake.html' },
    { title: 'AWS Config とは', url: 'https://docs.aws.amazon.com/ja_jp/config/latest/developerguide/WhatIsConfig.html' },
    { title: 'AWS Config ルールによるリソースの評価', url: 'https://docs.aws.amazon.com/ja_jp/config/latest/developerguide/evaluate-config.html' },
    { title: 'AWS Config による非準拠リソースの修復', url: 'https://docs.aws.amazon.com/ja_jp/config/latest/developerguide/remediation.html' },
    { title: 'AWS Config の適合パック', url: 'https://docs.aws.amazon.com/ja_jp/config/latest/developerguide/conformance-packs.html' },
    { title: 'AWS Config のマルチアカウント・マルチリージョンのデータ集約', url: 'https://docs.aws.amazon.com/ja_jp/config/latest/developerguide/aggregate-data.html' },
    { title: 'AWS Systems Manager Session Manager', url: 'https://docs.aws.amazon.com/ja_jp/systems-manager/latest/userguide/session-manager.html' },
    { title: 'AWS Systems Manager Patch Manager', url: 'https://docs.aws.amazon.com/ja_jp/systems-manager/latest/userguide/patch-manager.html' },
    { title: 'AWS Systems Manager Run Command', url: 'https://docs.aws.amazon.com/ja_jp/systems-manager/latest/userguide/run-command.html' },
    { title: 'AWS Systems Manager Parameter Store', url: 'https://docs.aws.amazon.com/ja_jp/systems-manager/latest/userguide/systems-manager-parameter-store.html' },
    { title: 'AWS CloudFormation とは', url: 'https://docs.aws.amazon.com/ja_jp/AWSCloudFormation/latest/UserGuide/Welcome.html' },
    { title: '変更セットを使用したスタックの更新', url: 'https://docs.aws.amazon.com/ja_jp/AWSCloudFormation/latest/UserGuide/using-cfn-updating-stacks-changesets.html' },
    { title: 'ドリフト検出によるスタックとリソースの管理外の変更の検出', url: 'https://docs.aws.amazon.com/ja_jp/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html' },
    { title: 'CloudFormation StackSets とは', url: 'https://docs.aws.amazon.com/ja_jp/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html' },
    { title: 'DeletionPolicy 属性', url: 'https://docs.aws.amazon.com/ja_jp/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html' },
    { title: 'AWS Service Catalog とは', url: 'https://docs.aws.amazon.com/ja_jp/servicecatalog/latest/adminguide/introduction.html' },
    { title: 'AWS Service Catalog の起動制約', url: 'https://docs.aws.amazon.com/ja_jp/servicecatalog/latest/adminguide/constraints-launch.html' },
    { title: 'AWS Proton（サポート終了の案内）', url: 'https://aws.amazon.com/jp/proton/' },
    { title: 'AWS License Manager とは', url: 'https://docs.aws.amazon.com/ja_jp/license-manager/latest/userguide/license-manager.html' },
    { title: 'AWS Health とは', url: 'https://docs.aws.amazon.com/ja_jp/health/latest/ug/what-is-aws-health.html' },
    { title: 'AWS Compute Optimizer とは', url: 'https://docs.aws.amazon.com/ja_jp/compute-optimizer/latest/ug/what-is-compute-optimizer.html' },
    { title: 'Compute Optimizer が分析する EC2 インスタンスのメトリクス', url: 'https://docs.aws.amazon.com/ja_jp/compute-optimizer/latest/ug/ec2-metrics-analyzed.html' },
    { title: 'AWS X-Ray とは', url: 'https://docs.aws.amazon.com/ja_jp/xray/latest/devguide/aws-xray.html' },
    { title: 'Amazon Managed Grafana とは', url: 'https://docs.aws.amazon.com/ja_jp/grafana/latest/userguide/what-is-Amazon-Managed-Service-Grafana.html' },
    { title: 'Amazon Managed Service for Prometheus とは', url: 'https://docs.aws.amazon.com/ja_jp/prometheus/latest/userguide/what-is-Amazon-Managed-Service-Prometheus.html' },
    { title: 'AWS Cost Explorer によるコストと使用量の分析', url: 'https://docs.aws.amazon.com/ja_jp/cost-management/latest/userguide/ce-what-is.html' },
    { title: 'AWS Budgets によるコストの管理', url: 'https://docs.aws.amazon.com/ja_jp/cost-management/latest/userguide/budgets-managing-costs.html' },
    { title: '予算アクションの設定', url: 'https://docs.aws.amazon.com/ja_jp/cost-management/latest/userguide/budgets-controls.html' },
    { title: 'AWS Cost and Usage Report とは', url: 'https://docs.aws.amazon.com/ja_jp/cur/latest/userguide/what-is-cur.html' },
    { title: 'AWS Data Exports とは（CUR 2.0）', url: 'https://docs.aws.amazon.com/ja_jp/cur/latest/userguide/what-is-data-exports.html' },
    { title: 'コスト配分タグを使用した AWS コストの整理と追跡', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html' },
    { title: 'AWS Organizations の一括請求', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/consolidated-billing.html' },
    { title: 'リザーブドインスタンスと Savings Plans の割引共有', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/ri-turn-off.html' },
    { title: 'Savings Plans の種類', url: 'https://docs.aws.amazon.com/ja_jp/savingsplans/latest/userguide/plan-types.html' },
    { title: 'Amazon EC2 オンデマンド料金（データ転送）', url: 'https://aws.amazon.com/jp/ec2/pricing/on-demand/' },
    { title: '一般的なアーキテクチャにおけるデータ転送コストの概要（AWS Architecture Blog）', url: 'https://aws.amazon.com/blogs/architecture/overview-of-data-transfer-costs-for-common-architectures/' }
  ],
  questions: [
    {
      id: 'c12-q01',
      domain: 1,
      type: 'multi',
      text: 'ある企業は AWS Organizations で 30 個のアカウントを運用しています。セキュリティチームは、全アカウント・全リージョンの API 操作の記録を 1 つの Amazon S3 バケットに集約し、監査に使いたいと考えています。各アカウントの管理者が記録を止めたり設定を変えたりできないこと、配信後のログが変更・削除されていないことを証明できることが要件です。どの手順を組み合わせればよいですか。（2つ選択）',
      choices: [
        '管理アカウントで AWS CloudTrail の組織の証跡を作成し、ログを集約用の S3 バケットに配信する',
        '各アカウントの管理者がそれぞれのアカウントで証跡を作成し、同じ S3 バケットに配信する',
        '証跡で、ログファイルの整合性検証を有効にする',
        'AWS Config アグリゲータを作成し、全アカウントの設定の変更履歴を集約する',
        '各アカウントで Amazon CloudWatch Logs のロググループに保持期間を設定する'
      ],
      answer: [0, 2],
      explanation: '組織の証跡は組織内の全アカウントのイベントを記録し、メンバーアカウントからは変更も削除もできません。ログファイルの整合性検証を有効にすると、ダイジェストファイルを使って配信後のログの変更・削除を検出できます。',
      choiceNotes: [
        '正解。組織の証跡は管理アカウントと全メンバーアカウントのイベントを記録し、メンバーアカウントは証跡を変更・削除できません。',
        '各アカウントで作成した証跡は、そのアカウントの管理者が停止や変更をできるので、記録を止められないという要件を満たしません。',
        '正解。CloudTrail が 1 時間ごとに配信する署名付きのダイジェストファイルにより、ログファイルが配信後に変更・削除されていないことを検証できます。',
        'アグリゲータが集めるのはリソースの設定と準拠状況です。誰がどの API を呼び出したかという操作の記録ではありません。',
        'ロググループの保持期間はログを保存する期間を決める設定で、API 操作の集約にも改ざんの検出にもなりません。'
      ],
      ref: { title: '組織の証跡の作成', url: 'https://docs.aws.amazon.com/ja_jp/awscloudtrail/latest/userguide/creating-trail-organization.html' }
    },
    {
      id: 'c12-q02',
      domain: 1,
      type: 'single',
      text: 'ある企業のセキュリティポリシーでは、SSH（ポート 22）をインターネット全体（0.0.0.0/0）に開放したセキュリティグループを禁止しています。しかし、開発者が一時的に開放したまま放置する事例が繰り返し発生しています。セキュリティチームは、違反しているセキュリティグループを継続的に検出し、人手を介さずに該当するルールを取り除きたいと考えています。運用上のオーバーヘッドが最も小さい解決策はどれですか。',
      choices: [
        'AWS Config のマネージドルールでセキュリティグループを評価し、非準拠のリソースに AWS Systems Manager Automation による自動修復を設定する',
        'AWS CloudTrail の証跡を作成し、担当者が毎日 Amazon Athena でセキュリティグループの変更イベントを検索して手作業で修正する',
        '全インスタンスに CloudWatch エージェントを導入し、ポート 22 への接続数をカスタムメトリクスとして監視するアラームを作成する',
        'AWS CloudFormation のドリフト検出を毎日実行し、テンプレートと異なるセキュリティグループを担当者に通知する'
      ],
      answer: [0],
      explanation: 'AWS Config ルールはリソースの設定を継続的に評価して非準拠を検出し、Systems Manager Automation のランブックを使った自動修復で設定を直せます。検出から修復までをマネージドな仕組みだけで自動化できます。',
      choiceNotes: [
        '正解。SSH の開放を検査するマネージドルールで非準拠を検出し、自動修復アクションで人手を介さずにルールを取り除けます。',
        '変更した人物の調査には役立ちますが、毎日の検索と手作業での修正が必要で、人手を介さないという要件を満たしません。',
        '接続数の監視は、セキュリティグループの設定が違反しているかどうかの評価ではありません。ルールを取り除く仕組みもありません。',
        'ドリフト検出の対象は CloudFormation のスタックで管理しているリソースだけです。修復は行わず、担当者の作業が残ります。'
      ],
      ref: { title: 'AWS Config による非準拠リソースの修復', url: 'https://docs.aws.amazon.com/ja_jp/config/latest/developerguide/remediation.html' }
    },
    {
      id: 'c12-q03',
      domain: 1,
      type: 'single',
      text: 'ある企業は、プライベートサブネットにある数十台の Amazon EC2 インスタンス（Linux）を、パブリックサブネットの踏み台ホスト経由の SSH で管理しています。監査で、SSH キーが共有されていることと、踏み台のポート 22 がインターネットに開いていることを指摘されました。インバウンドポートを一切開けずに管理者がシェルで接続でき、接続できる人を個人単位で制御し、操作の記録を残せる方法が必要です。最も適切な解決策はどれですか。',
      choices: [
        'AWS Systems Manager Session Manager で接続し、利用者を IAM ポリシーで制御して、セッションのログを Amazon S3 に保存する',
        '踏み台ホストのセキュリティグループで、ポート 22 の接続元を社内ネットワークの IP アドレス範囲に限定する',
        '踏み台ホストを複数のアベイラビリティーゾーンの Auto Scaling グループに配置し、SSH キーを毎月作り直す',
        'AWS Systems Manager Run Command でコマンドを実行し、インスタンスのポート 22 は社内ネットワークからのみ許可する'
      ],
      answer: [0],
      explanation: 'Session Manager は、インスタンス上の SSM Agent からの外向きの通信を使って接続するので、インバウンドポートの開放も踏み台ホストも SSH キーも不要です。接続の可否は IAM ポリシーで制御でき、セッションのログを S3 や CloudWatch Logs に保存できます。',
      choiceNotes: [
        '正解。インバウンドポートを開けずにシェル接続でき、IAM による個人単位の制御とセッションログの保存で監査の指摘にも対応できます。',
        '接続元を絞ってもポート 22 は開いたままで、共有された SSH キーの問題も残ります。',
        '踏み台の可用性は上がりますが、インバウンドポートの開放と SSH キーの管理はなくなりません。',
        'Run Command はコマンドを一斉に実行する機能で、対話的なシェル接続ではありません。ポート 22 を開けたままにする点も要件に反します。'
      ],
      ref: { title: 'AWS Systems Manager Session Manager', url: 'https://docs.aws.amazon.com/ja_jp/systems-manager/latest/userguide/session-manager.html' }
    },
    {
      id: 'c12-q04',
      domain: 2,
      type: 'single',
      text: 'ある企業の Web システムは、東京リージョンで VPC、Application Load Balancer、Auto Scaling グループ、Amazon RDS を手作業で構築して運用しています。災害対策として、障害時に大阪リージョンへ同じ構成を短時間で構築できるようにしたいと考えています。過去の復旧訓練では、手順書に沿った手作業で設定の漏れが複数見つかりました。構成を正確に、繰り返し再現できる方法はどれですか。',
      choices: [
        '構成を AWS CloudFormation テンプレートとして定義し、障害時に大阪リージョンでスタックを作成する',
        'AWS Config で東京リージョンの設定の履歴を記録し、障害時に履歴を見ながら大阪リージョンで手作業で再構築する',
        'EC2 インスタンスの AMI を大阪リージョンにコピーしておき、障害時にその AMI からインスタンスを起動する',
        'AWS Systems Manager のインベントリで東京リージョンのインスタンスの情報を収集し、障害時に参照して再構築する'
      ],
      answer: [0],
      explanation: 'CloudFormation テンプレートにリソースとその設定を記述しておけば、同じテンプレートから別のリージョンに同じ構成を何度でも作成できます。手作業による設定の漏れや食い違いがなくなります。',
      choiceNotes: [
        '正解。テンプレートからスタックを作成するだけで、VPC からデータベースまでの構成を別のリージョンに正確に再現できます。',
        'Config は設定の記録と評価のサービスで、環境を構築する機能はありません。手作業での再構築は、設定の漏れという同じ問題を繰り返します。',
        'AMI で再現できるのはインスタンスの中身だけです。VPC、ロードバランサー、Auto Scaling グループ、RDS の構成は別に作る必要があります。',
        'インベントリが集めるのはインスタンスのソフトウェアなどの情報です。インフラの構成を再現する仕組みではありません。'
      ],
      ref: { title: 'AWS CloudFormation とは', url: 'https://docs.aws.amazon.com/ja_jp/AWSCloudFormation/latest/UserGuide/Welcome.html' }
    },
    {
      id: 'c12-q05',
      domain: 2,
      type: 'single',
      text: 'ある企業は、1 台の Amazon EC2 インスタンスで社内向けの業務アプリケーションを動かしています。このアプリケーションのライセンスはインスタンスのプライベート IP アドレスに紐づいており、複数台の構成にはできません。データは Amazon EBS ボリュームに保存しています。基盤のハードウェアの問題でシステムステータスチェックが失敗したときに、IP アドレスを変えずに自動で復旧させ、同時に運用チームへ通知する必要があります。最も適切な解決策はどれですか。',
      choices: [
        'StatusCheckFailed_System メトリクスに Amazon CloudWatch アラームを作成し、EC2 の復旧アクションと Amazon SNS への通知を設定する',
        '最小 1・最大 1 の Auto Scaling グループにインスタンスを入れ、異常時に新しいインスタンスへ自動的に置き換える',
        'CPUUtilization メトリクスに Amazon CloudWatch アラームを作成し、しきい値を超えたら EC2 の再起動アクションを実行する',
        'AWS Systems Manager Patch Manager で、インスタンスに毎週パッチを適用するメンテナンスウィンドウを設定する'
      ],
      answer: [0],
      explanation: 'EC2 の復旧アクションは、システムステータスチェックの失敗時にインスタンスを別のハードウェアへ移します。復旧後もインスタンス ID、プライベート IP アドレス、EBS ボリュームは維持されます。同じアラームに SNS の通知も設定できます。',
      choiceNotes: [
        '正解。システムステータスチェックの失敗を契機に復旧アクションが実行され、プライベート IP アドレスを保ったまま復旧し、SNS で通知できます。',
        'Auto Scaling グループによる置き換えでは別の新しいインスタンスが起動するので、プライベート IP アドレスが変わり、ライセンスの条件を満たせません。',
        'CPU 使用率は基盤のハードウェアの問題を示す指標ではありません。システムステータスチェックの失敗に対応するのは復旧アクションです。',
        'パッチの適用は OS の保守作業で、ハードウェアの問題が起きたときにインスタンスを復旧する仕組みではありません。'
      ],
      ref: { title: 'インスタンスの自動復旧', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/ec2-instance-recover.html' }
    },
    {
      id: 'c12-q06',
      domain: 2,
      type: 'single',
      text: 'ある企業の注文システムは、Amazon API Gateway、複数の AWS Lambda 関数、Amazon DynamoDB、外部の決済 API で構成されています。利用者から、注文の確定に時々 10 秒以上かかるという報告があります。各サービスの Amazon CloudWatch メトリクスを個別に見ても、どこで時間がかかっているのか分かりません。1 件のリクエストが複数のサービスをまたいで処理される経路をたどり、遅延の原因になっている箇所を特定したいと考えています。最も適切な方法はどれですか。',
      choices: [
        'AWS X-Ray でリクエストをトレースし、トレースマップで各コンポーネントの所要時間を確認する',
        'AWS CloudTrail の証跡を作成し、各サービスに対する API 呼び出しの記録を調べる',
        'AWS Config で、各リソースの設定の変更履歴と準拠状況を調べる',
        'AWS Compute Optimizer で、Lambda 関数のメモリサイズの推奨を確認する'
      ],
      answer: [0],
      explanation: 'X-Ray は分散トレーシングのサービスで、1 件のリクエストが複数のコンポーネントを通る経路をトレースとして記録します。トレースマップを見れば、どの呼び出しがボトルネックになっているかを特定できます。',
      choiceNotes: [
        '正解。リクエストの経路全体と、コンポーネントごとの所要時間やエラーを可視化でき、遅延の箇所を特定できます。',
        'CloudTrail が記録するのは、誰がどの API を呼び出したかという操作の監査の情報です。リクエストの処理時間の内訳は分かりません。',
        'Config はリソースの設定の記録と評価を行うサービスで、リクエストの処理の流れや遅延は分かりません。',
        'Compute Optimizer は利用実績から適正な構成を推奨するサービスです。1 件のリクエストのどこで時間がかかっているかは特定できません。'
      ],
      ref: { title: 'AWS X-Ray とは', url: 'https://docs.aws.amazon.com/ja_jp/xray/latest/devguide/aws-xray.html' }
    },
    {
      id: 'c12-q07',
      domain: 3,
      type: 'single',
      text: 'ある企業は、メモリを多く使うデータ処理のアプリケーションを 20 台の Amazon EC2 インスタンスで運用しています。一部のインスタンスで処理が遅くなることがあり、インスタンスタイプが性能の要件に合っていない疑いがあります。ソリューションアーキテクトは、CPU だけでなくメモリの使用状況も踏まえて、各インスタンスに適したインスタンスタイプを利用実績から判断したいと考えています。最も適切な方法はどれですか。',
      choices: [
        '各インスタンスに CloudWatch エージェントを導入してメモリ使用率を収集し、AWS Compute Optimizer の推奨を確認する',
        '各インスタンスで詳細モニタリングを有効にし、1 分間隔の標準メトリクスからメモリ使用率を確認する',
        'AWS Cost Explorer でインスタンスごとの月次コストを確認し、コストの高いインスタンスから大きなタイプに変更する',
        'AWS Health Dashboard で、対象のインスタンスに影響するイベントが発生していないかを確認する'
      ],
      answer: [0],
      explanation: 'EC2 の標準メトリクスにはメモリ使用率が含まれないので、CloudWatch エージェントで収集します。Compute Optimizer はそのメモリのメトリクスも分析に使い、プロビジョニング不足や過剰を判定して適正なインスタンスタイプを推奨します。',
      choiceNotes: [
        '正解。エージェントが集めたメモリ使用率を含めて Compute Optimizer が分析するので、メモリを踏まえた推奨が得られます。',
        '詳細モニタリングは標準メトリクスの間隔を 1 分にする機能です。メモリ使用率は標準メトリクスに含まれないので確認できません。',
        'コストの高さは性能の過不足を示しません。利用実績に基づいてインスタンスタイプを判断するという要件を満たしません。',
        'Health Dashboard は AWS 側の障害や予定されたメンテナンスを知らせるサービスで、インスタンスタイプの適否は判断できません。'
      ],
      ref: { title: 'Compute Optimizer が分析する EC2 インスタンスのメトリクス', url: 'https://docs.aws.amazon.com/ja_jp/compute-optimizer/latest/ug/ec2-metrics-analyzed.html' }
    },
    {
      id: 'c12-q08',
      domain: 4,
      type: 'single',
      text: 'ある企業は、検証用の AWS アカウントに月額の予算を設けています。先月、担当者が大型のインスタンスを停止し忘れ、予算を大幅に超過しました。財務部門は、月の支出が予算の 80% に達すると予測された時点で担当者にメールで通知し、実際の支出が予算の 100% に達したら、担当者のロールで新しい Amazon EC2 インスタンスを起動できないよう自動的に制限することを求めています。運用上のオーバーヘッドが最も小さい解決策はどれですか。',
      choices: [
        'AWS Budgets でコスト予算を作成し、予測に基づくアラートと、しきい値で IAM ポリシーを適用する予算アクションを設定する',
        'AWS Cost Explorer で月次のコストレポートを保存し、担当者が毎週確認して、超えそうなら手作業で権限を外す',
        'AWS Cost and Usage Report を Amazon S3 に出力し、Amazon Athena で毎日集計して結果を担当者が確認する',
        'AWS Config ルールで大型のインスタンスタイプを非準拠として検出し、検出結果を担当者にメールで通知する'
      ],
      answer: [0],
      explanation: 'AWS Budgets は、実績または予測の支出がしきい値に達したときに通知でき、予算アクションで IAM ポリシーの適用などの対処を自動で実行できます。通知と制限の両方を 1 つのサービスで実現できます。',
      choiceNotes: [
        '正解。予測ベースのアラートで事前に通知し、実績が 100% に達したら起動を拒否する IAM ポリシーをロールに自動で適用できます。',
        'Cost Explorer は分析のためのツールです。通知も制限も担当者の手作業になり、確認が遅れれば超過を防げません。',
        '詳細な明細は得られますが、通知と制限の仕組みを自分で作る必要があり、オーバーヘッドが大きくなります。',
        'Config ルールが評価するのは設定の準拠で、支出が予算に達したかどうかは判定できません。起動の制限も行いません。'
      ],
      ref: { title: '予算アクションの設定', url: 'https://docs.aws.amazon.com/ja_jp/cost-management/latest/userguide/budgets-controls.html' }
    },
    {
      id: 'c12-q09',
      domain: 4,
      type: 'single',
      text: 'ある企業の AWS 利用料が、この半年で徐々に増えています。クラウド推進チームは、過去 6 か月のコストをサービス別やアカウント別にグラフで比較して増加の要因を突き止め、今後数か月の支出の見込みも把握したいと考えています。新しい分析基盤を構築する時間はありません。最も少ない労力で要件を満たす方法はどれですか。',
      choices: [
        'AWS Cost Explorer で期間とグループ化の条件を指定してコストを分析し、支出の予測を確認する',
        'AWS Cost and Usage Report を Amazon S3 に出力し、Amazon Athena のテーブルと Amazon Quick のダッシュボードを構築する',
        'AWS Budgets で月次のコスト予算を作成し、しきい値を超えたときに通知を受け取る',
        'AWS Compute Optimizer で、過剰にプロビジョニングされたリソースの推奨を確認する'
      ],
      answer: [0],
      explanation: 'Cost Explorer は、過去のコストと使用量をサービスやアカウントなどでグループ化してグラフで表示でき、今後の支出の予測も確認できます。追加の構築なしにコンソールからすぐ使えます。',
      choiceNotes: [
        '正解。過去 13 か月分までのデータをサービス別・アカウント別に分析でき、予測も表示されます。構築作業は不要です。',
        '同じ分析はできますが、エクスポート、テーブル、ダッシュボードの構築が必要です。構築する時間がないという条件に合いません。',
        'Budgets はしきい値に達したことを知らせるツールです。過去のコストの増加要因をグラフで比較する用途には向きません。',
        '個々のリソースの適正な構成は分かりますが、サービス別・アカウント別のコストの推移や今後の支出の見込みは分かりません。'
      ],
      ref: { title: 'AWS Cost Explorer によるコストと使用量の分析', url: 'https://docs.aws.amazon.com/ja_jp/cost-management/latest/userguide/ce-what-is.html' }
    },
    {
      id: 'c12-q10',
      domain: 4,
      type: 'single',
      text: 'ある企業の財務部門は、部門への費用の配賦を精密に行うため、すべての AWS サービスについて、リソース単位・時間単位の最も詳細な明細データを必要としています。データは自社で管理する Amazon S3 バケットに継続的に蓄積し、Amazon Athena の SQL で他の業務データと組み合わせて分析します。この要件を満たす方法はどれですか。',
      choices: [
        'AWS Data Exports で Cost and Usage Report（CUR 2.0）のエクスポートを作成し、S3 バケットに配信する',
        'AWS Cost Explorer のグラフのデータを毎月 CSV ファイルでダウンロードし、S3 バケットにアップロードする',
        'AWS Budgets で部門ごとのコスト予算を作成し、アラートの通知先を Amazon SNS トピックにする',
        'AWS CloudTrail の証跡を作成し、API 呼び出しのログを S3 バケットに保存して利用料を算出する'
      ],
      answer: [0],
      explanation: 'Cost and Usage Report は、AWS が提供する最も詳細なコストと使用量のデータです。時間単位・リソース単位の明細を自分の S3 バケットに継続的に出力でき、Athena で分析できます。現在は Data Exports から CUR 2.0 として作成する方法が推奨されています。',
      choiceNotes: [
        '正解。最も詳細な明細が S3 バケットに継続的に配信され、Athena の SQL で分析できます。',
        'Cost Explorer は画面で分析するためのツールで、全サービスの詳細な明細を S3 に継続的に蓄積する仕組みではありません。毎月の手作業も必要です。',
        'Budgets は予算に対する通知と制御のツールで、明細データを出力する機能ではありません。',
        'CloudTrail が記録するのは API の操作で、料金の情報は含まれません。利用料の明細の代わりにはなりません。'
      ],
      ref: { title: 'AWS Data Exports とは（CUR 2.0）', url: 'https://docs.aws.amazon.com/ja_jp/cur/latest/userguide/what-is-data-exports.html' }
    },
    {
      id: 'c12-q11',
      domain: 4,
      type: 'multi',
      text: 'ある企業は、1 つの AWS アカウントを 5 つの部門で共有しています。経営層から、部門ごとの AWS コストを AWS Cost Explorer で毎月確認できるようにするよう求められました。現在、リソースには部門を識別する情報が付いていません。アカウントを分割せずにこの要件を満たすには、どの手順が必要ですか。（2つ選択）',
      choices: [
        '各リソースに、部門名を値とするタグ（例: キー Department）を付ける',
        '請求とコスト管理のコンソールで、そのタグキーをコスト配分タグとして有効化する',
        '部門ごとに IAM グループを作成し、利用者をそれぞれのグループに所属させる',
        '部門ごとに Amazon CloudWatch ダッシュボードを作成し、リソースのメトリクスを表示する',
        'AWS CloudFormation のドリフト検出を実行し、リソースの設定の変更を検出する'
      ],
      answer: [0, 1],
      explanation: 'コストを部門別に分けるには、リソースにユーザー定義のタグを付け、そのタグキーをコスト配分タグとして有効化します。有効化して初めて、Cost Explorer でタグによるグループ化や絞り込みができるようになります。',
      choiceNotes: [
        '正解。部門を識別するタグをリソースに付けることが、コストを分類する前提になります。',
        '正解。タグは付けただけでは請求データの分類の軸になりません。コスト配分タグとして有効化する必要があります。',
        'IAM グループは権限を管理するための仕組みで、リソースのコストがどの部門のものかを分類する軸にはなりません。',
        'ダッシュボードが表示するのは性能や稼働状況のメトリクスです。部門別のコストの集計にはなりません。',
        'ドリフト検出はスタックのリソースがテンプレートと食い違っていないかを調べる機能で、コストの分類とは関係しません。'
      ],
      ref: { title: 'コスト配分タグを使用した AWS コストの整理と追跡', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/cost-alloc-tags.html' }
    },
    {
      id: 'c12-q12',
      domain: 4,
      type: 'single',
      text: 'ある企業グループでは、子会社 4 社がそれぞれ独立した AWS アカウントを契約し、個別に料金を支払っています。A 社は購入した Savings Plans の約束額を使い切れておらず、B 社は Amazon EC2 インスタンスをオンデマンド料金で大量に利用しています。グループ全体の支払額を下げ、請求を 1 つにまとめたいと考えています。ワークロードは現在のアカウントのまま動かし続けます。最も適切な方法はどれですか。',
      choices: [
        'AWS Organizations で 4 つのアカウントを 1 つの組織にまとめ、一括請求で割引を共有する',
        'B 社のアカウントで、現在のオンデマンドの使用量に合わせた Savings Plans を追加で購入する',
        '各アカウントで AWS Budgets の予算を作成し、支出が増えたときに通知を受け取る',
        'B 社のインスタンスの AMI を A 社のアカウントと共有し、A 社のアカウントでインスタンスを起動し直す'
      ],
      answer: [0],
      explanation: 'Organizations の一括請求では、組織内の全アカウントの料金が 1 つにまとめて請求され、あるアカウントで余った Savings Plans やリザーブドインスタンスの割引が他のアカウントの使用量に適用されます。ボリューム割引も全アカウントの合計で判定されます。',
      choiceNotes: [
        '正解。A 社で余っている Savings Plans の割引が B 社の使用量に適用され、請求も 1 つにまとまります。追加料金はかかりません。',
        'B 社の料金は下がりますが、A 社の使い切れていない約束額は無駄なままで、請求も 1 つにまとまりません。',
        '予算の通知は支出の把握には役立ちますが、支払額そのものを下げたり請求をまとめたりする効果はありません。',
        'ワークロードを現在のアカウントで動かし続けるという条件に反します。請求も 1 つにまとまりません。'
      ],
      ref: { title: 'AWS Organizations の一括請求', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/consolidated-billing.html' }
    },
    {
      id: 'c12-q13',
      domain: 4,
      type: 'single',
      text: 'ある研究機関は、Amazon EC2 インスタンス 40 台のクラスターで夜間に解析バッチを実行しています。ノード同士が大量の中間データをやりとりしており、インスタンスは同じリージョンの 2 つのアベイラビリティーゾーンに 20 台ずつ配置されています。請求を確認すると、リージョン内のデータ転送料金が大きな割合を占めていました。バッチは失敗しても再実行でき、高可用性は求められていません。データ転送のコストを最も削減できる変更はどれですか。',
      choices: [
        'すべてのノードを 1 つのアベイラビリティーゾーンに配置し、プライベート IP アドレスで通信させる',
        '各ノードに Elastic IP アドレスを割り当て、ノード間の通信を Elastic IP アドレス宛てに行わせる',
        'ノードの半数を別のリージョンに移し、リージョン間の VPC ピアリング接続で通信させる',
        '各アベイラビリティーゾーンのノードを 10 台ずつに減らし、インスタンスタイプを 2 倍の大きさに変更する'
      ],
      answer: [0],
      explanation: '同じリージョンでもアベイラビリティーゾーンをまたぐ通信にはデータ転送料金がかかり、同じゾーン内のプライベート IP アドレスでの通信は無料です。高可用性が不要なら、ノードを 1 つのゾーンに集めることで転送料金をなくせます。',
      choiceNotes: [
        '正解。同じアベイラビリティーゾーン内のプライベート IP アドレスでの通信にはデータ転送料金がかかりません。',
        'パブリック IP アドレスや Elastic IP アドレスを宛先にした通信は、同じゾーン内でも課金されます。コストは下がりません。',
        'リージョン間のデータ転送にも料金がかかります。ゾーン間の通信を、リージョン間の通信に置き換えるだけです。',
        'ノードが 2 つのゾーンに分かれたままなので、ゾーンをまたぐ中間データのやりとりは残り、転送料金がかかり続けます。'
      ],
      ref: { title: 'Amazon EC2 オンデマンド料金（データ転送）', url: 'https://aws.amazon.com/jp/ec2/pricing/on-demand/' }
    },
    {
      id: 'c12-q14',
      domain: 4,
      type: 'single',
      text: 'ある企業は、複数のリージョンで Amazon EC2 インスタンスを常時稼働させており、すべてオンデマンド料金で支払っています。今後 1 年の間に、一部のワークロードを AWS Fargate と AWS Lambda に移行し、残りのインスタンスも別のインスタンスファミリーに順次切り替える計画です。この 1 年間、コンピューティングの利用額が一定の水準を下回らないことは確実です。移行の計画を制約せずに、コンピューティングのコストを削減できる方法はどれですか。',
      choices: [
        'Compute Savings Plans を、1 時間あたりの利用額を約束して 1 年の期間で購入する',
        'EC2 Instance Savings Plans を、現在のインスタンスファミリーとリージョンを指定して 1 年の期間で購入する',
        '現在のインスタンスタイプを指定して、スタンダードリザーブドインスタンスを 1 年の期間で購入する',
        'すべてのインスタンスをスポットインスタンスに置き換え、オンデマンド料金より安く利用する'
      ],
      answer: [0],
      explanation: 'Compute Savings Plans は、インスタンスファミリー、サイズ、OS、リージョンを問わず EC2 の利用に適用され、Fargate と Lambda の利用にも適用されます。構成を変えたりサーバーレスへ移行したりしても割引が続きます。',
      choiceNotes: [
        '正解。ファミリーやリージョンを変えても、Fargate や Lambda に移行しても、約束した利用額の範囲で割引が適用され続けます。',
        '特定のリージョンとインスタンスファミリーに限定されます。ファミリーを切り替えた分や Fargate・Lambda の利用には適用されません。',
        '特定のインスタンス構成に対する予約なので、ファミリーの切り替えやサーバーレスへの移行後は割引を活かせなくなります。',
        'スポットインスタンスは中断される可能性があり、常時稼働のワークロードには適しません。Fargate や Lambda への移行後の割引にもなりません。'
      ],
      ref: { title: 'Savings Plans の種類', url: 'https://docs.aws.amazon.com/ja_jp/savingsplans/latest/userguide/plan-types.html' }
    },
    {
      id: 'c12-q15',
      domain: 4,
      type: 'multi',
      text: 'ある企業は、本番環境で 60 台の Amazon EC2 インスタンスをオンデマンド料金で常時稼働させています。Amazon CloudWatch のメトリクスを見ると、多くのインスタンスで CPU 使用率が平均 10% 未満です。アプリケーションは処理の中断を許容できません。ソリューションアーキテクトは、性能の要件を保ちながらコンピューティングのコストを下げる計画を立てます。どの対応を組み合わせるのが最も効果的ですか。（2つ選択）',
      choices: [
        'AWS Compute Optimizer の推奨を確認し、過剰にプロビジョニングされたインスタンスを小さいインスタンスタイプに変更する',
        '適正なサイズに変更した後に残る定常的な使用量に対して、Savings Plans を購入する',
        '現在のインスタンスタイプと台数のまま、全台分の 3 年のスタンダードリザーブドインスタンスを先に購入する',
        'すべてのインスタンスをスポットインスタンスに置き換え、オンデマンド料金より安く利用する',
        'すべてのインスタンスで詳細モニタリングを有効にし、1 分間隔でメトリクスを収集する'
      ],
      answer: [0, 1],
      explanation: 'コスト最適化は、まず過剰なリソースを適正なサイズにし、その後に残った定常的な使用量へ割引を適用する順序で進めます。過剰なサイズのまま長期の約束をすると、無駄を固定してしまいます。',
      choiceNotes: [
        '正解。利用実績に基づく推奨に従って小さくすれば、性能の要件を保ちながら無駄な容量への支払いを減らせます。',
        '正解。適正化した後の常時稼働分に Savings Plans を適用すると、必要な量に対してだけ割引を受けられます。',
        '使われていない容量を含む現在の構成を 3 年間固定することになります。適正なサイズにしてから約束するほうが効果的です。',
        'スポットインスタンスは中断される可能性があるので、中断を許容できない本番のアプリケーションには使えません。',
        '詳細モニタリングは追加料金がかかる監視の設定で、コンピューティングのコストは下がりません。'
      ],
      ref: { title: 'AWS Compute Optimizer とは', url: 'https://docs.aws.amazon.com/ja_jp/compute-optimizer/latest/ug/what-is-compute-optimizer.html' }
    }
  ]
});
