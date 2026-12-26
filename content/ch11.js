SAA.register({
  id: 11,
  title: 'データ分析・移行・転送',
  summary: 'データを「取り込む・貯める・変換する・分析する・見せる」ためのサービスと、サーバー・データベース・ファイルを AWS へ運ぶためのサービスを、鮮度・データ量・運用負荷という要件から選べるようにします。',
  tasks: ['3.5', '2.1', '2.2', '4.1', '4.3'],
  sections: [
    {
      id: 's1',
      title: 'データの流れの全体像と取り込みパターン',
      html: `
<p>データ分析の基盤は、<strong>取り込み → 保存 → 変換 → 分析 → 可視化</strong>の 5 段階に分けると、どのサービスがどこを担当するのかを整理できます。SAA で問われるのは個々のサービスの操作ではなく、「データの鮮度」「量」「形式」「運用負荷」という要件に合う組み合わせを選べるかどうかです。</p>
<figure class="fig"><svg viewBox="0 0 720 290" role="img" aria-label="データ分析基盤の 5 段階。取り込みは Kinesis、Data Firehose、DataSync、DMS。保存は Amazon S3 のデータレイクと Lake Formation。変換は AWS Glue と Amazon EMR。分析は Athena、Redshift、OpenSearch。可視化は Amazon Quick。AWS Glue Data Catalog のテーブル定義を各段階のサービスが共有する">
  <rect class="b-o" x="20" y="24" width="112" height="46" rx="6"/>
  <text class="t-b" x="76" y="52" text-anchor="middle">取り込み</text>
  <line class="ln" x1="134" y1="47" x2="158" y2="47" marker-end="url(#arr)"/>
  <rect class="b-g" x="162" y="24" width="112" height="46" rx="6"/>
  <text class="t-b" x="218" y="52" text-anchor="middle">保存</text>
  <line class="ln" x1="276" y1="47" x2="300" y2="47" marker-end="url(#arr)"/>
  <rect class="b-b" x="304" y="24" width="112" height="46" rx="6"/>
  <text class="t-b" x="360" y="52" text-anchor="middle">変換</text>
  <line class="ln" x1="418" y1="47" x2="442" y2="47" marker-end="url(#arr)"/>
  <rect class="b-p" x="446" y="24" width="112" height="46" rx="6"/>
  <text class="t-b" x="502" y="52" text-anchor="middle">分析</text>
  <line class="ln" x1="560" y1="47" x2="584" y2="47" marker-end="url(#arr)"/>
  <rect class="b-p" x="588" y="24" width="112" height="46" rx="6"/>
  <text class="t-b" x="644" y="52" text-anchor="middle">可視化</text>

  <rect class="b" x="12" y="88" width="128" height="92" rx="6"/>
  <text class="t" x="76" y="114" text-anchor="middle">Kinesis</text>
  <text class="t" x="76" y="138" text-anchor="middle">Data Firehose</text>
  <text class="t" x="76" y="162" text-anchor="middle">DataSync・DMS</text>
  <rect class="b" x="154" y="88" width="128" height="92" rx="6"/>
  <text class="t" x="218" y="114" text-anchor="middle">Amazon S3</text>
  <text class="t" x="218" y="138" text-anchor="middle">（データレイク）</text>
  <text class="t" x="218" y="162" text-anchor="middle">Lake Formation</text>
  <rect class="b" x="296" y="88" width="128" height="92" rx="6"/>
  <text class="t" x="360" y="126" text-anchor="middle">AWS Glue</text>
  <text class="t" x="360" y="150" text-anchor="middle">Amazon EMR</text>
  <rect class="b" x="438" y="88" width="128" height="92" rx="6"/>
  <text class="t" x="502" y="114" text-anchor="middle">Athena</text>
  <text class="t" x="502" y="138" text-anchor="middle">Redshift</text>
  <text class="t" x="502" y="162" text-anchor="middle">OpenSearch</text>
  <rect class="b" x="580" y="88" width="128" height="92" rx="6"/>
  <text class="t" x="644" y="138" text-anchor="middle">Amazon Quick</text>

  <rect class="b-o" x="12" y="204" width="696" height="62" rx="6"/>
  <text class="t-b" x="360" y="230" text-anchor="middle">AWS Glue Data Catalog</text>
  <text class="t" x="360" y="252" text-anchor="middle">テーブル定義（どこに・どんな形式のデータがあるか）を各サービスが共有する</text>
</svg><figcaption>図11-1 データ分析基盤の 5 段階と担当するサービス</figcaption></figure>

<h3>取り込みパターンは「鮮度」で分ける</h3>
<p>最初に決めるのは、データが発生してから使えるようになるまでに<strong>どれだけの遅れを許せるか</strong>です。遅れを小さくするほど構成は複雑になり費用も増えるので、要件より速い方式を選ぶ必要はありません。</p>
<table>
<thead><tr><th>パターン</th><th>使えるようになるまで</th><th>代表的な手段</th><th>例</th></tr></thead>
<tbody>
<tr><th>リアルタイム</th><td>1 秒以内〜数秒</td><td><span class="k">Amazon Kinesis Data Streams</span>、Amazon MSK</td><td>不正検知、リアルタイムの集計</td></tr>
<tr><th>ニアリアルタイム</th><td>数秒〜数分（まとめてから届ける）</td><td><span class="k">Amazon Data Firehose</span></td><td>ログを S3 や OpenSearch へ継続的に配信</td></tr>
<tr><th>バッチ</th><td>1 時間〜1 日単位</td><td>AWS Glue のジョブ、AWS DataSync のスケジュール実行</td><td>夜間に前日分をまとめて取り込む</td></tr>
<tr><th>一括（移行）</th><td>一度きり</td><td>AWS DataSync、AWS DMS、AWS Snow ファミリー</td><td>既存のファイルやデータベースを AWS へ移す</td></tr>
</tbody>
</table>

<h3>データの出どころで入口が決まる</h3>
<p>次に、データが<strong>どこから・どんな形で</strong>来るかを見ます。入口になるサービスは出どころごとにほぼ決まっています。</p>
<table>
<thead><tr><th>出どころ</th><th>入口になるサービス</th></tr></thead>
<tbody>
<tr><th>アプリケーションやサーバーが出し続けるイベント・ログ</th><td>Kinesis Data Streams、Data Firehose、Amazon MSK</td></tr>
<tr><th>カメラなどの映像</th><td><span class="k">Amazon Kinesis Video Streams</span></td></tr>
<tr><th>オンプレミスのファイルサーバー（NFS／SMB）</th><td><span class="k">AWS DataSync</span></td></tr>
<tr><th>取引先が SFTP などで送ってくるファイル</th><td><span class="k">AWS Transfer Family</span></td></tr>
<tr><th>稼働中のデータベース</th><td><span class="k">AWS DMS</span></td></tr>
<tr><th>Salesforce などの SaaS アプリケーション</th><td><span class="k">Amazon AppFlow</span>（第 8 章）</td></tr>
<tr><th>外部のデータ提供者が販売・公開するデータ</th><td><span class="k">AWS Data Exchange</span></td></tr>
</tbody>
</table>
<p>取り込みの構成を決めるときは、頻度のほかに<strong>データの量</strong>、<strong>順序を保つ必要があるか</strong>、<strong>あとから読み直す必要があるか</strong>、<strong>受け手が何種類あるか</strong>を確認します。これらが次の節の使い分けの決め手になります。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>データ分析の問題は「取り込み・保存・変換・分析・可視化」のどの段階の話かをまず見分ける。</li>
<li>「リアルタイム」「数秒以内」→ Kinesis Data Streams。「数分以内でよい」「S3 に届けたい」「運用負荷を最小に」→ Data Firehose。</li>
<li>「毎晩」「1 日 1 回」のような要件にストリーミングを選ぶ必要はない。Glue のジョブや DataSync のスケジュールで足りる。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'ストリーミングデータ: Kinesis と Amazon MSK',
      html: `
<p>ストリーミングデータとは、多数の送信元から小さなレコードが途切れなく届き続けるデータです。試験ガイドが「Amazon Kinesis」と呼んでいるのは、役割の違う複数のサービスの総称で、<strong>ためて読ませる</strong> Kinesis Data Streams、<strong>届ける</strong> Data Firehose、<strong>流れている間に分析する</strong> Managed Service for Apache Flink を区別することが出発点になります。</p>

<h3>Amazon Kinesis Data Streams: ストリームをためて、複数のアプリケーションに読ませる</h3>
<p>Kinesis Data Streams は、レコードをリアルタイムに収集して保持するサービスです。書き込む側を<strong>プロデューサー</strong>、読む側を<strong>コンシューマー</strong>と呼び、書き込まれたレコードは 1 秒以内にコンシューマーから読めるようになります。</p>
<ul>
<li><strong>シャード</strong>: ストリームは 1 つ以上の<span class="k">シャード</span>でできていて、シャードの数がストリームの処理能力を決めます。1 シャードあたり、書き込みは毎秒 <span class="k">1 MB</span> または 1,000 レコードまで、読み取りは毎秒 2 MB までです。</li>
<li><strong>パーティションキー</strong>: レコードは、付けられた<span class="k">パーティションキー</span>によってどのシャードに入るかが決まります。同じキーのレコードは同じシャードに入り、シャードの中では書き込まれた順に読めるので、「同じユーザーのイベントを順番どおりに処理したい」ときはユーザー ID をキーにします。</li>
<li><strong>キャパシティモード</strong>: <span class="k">オンデマンド</span>モードはシャードの数を自動で増減するので、容量の計画が要りません。<span class="k">プロビジョンド</span>モードはシャードの数を自分で指定します。</li>
<li><strong>保持期間</strong>: レコードはデフォルトで <span class="k">24 時間</span>保持され、最大 <span class="k">365 日</span>まで延長できます。レコードは読まれても消えないので、保持期間内であれば過去の時点から<strong>読み直す（リプレイする）</strong>ことができます。</li>
<li><strong>複数のコンシューマー</strong>: 同じストリームを複数のアプリケーションがそれぞれ独立に読めます。通常はシャードの読み取り能力を全コンシューマーで分け合いますが、<span class="k">拡張ファンアウト</span>を使うと、コンシューマーごとにシャードあたり毎秒 2 MB の専用の読み取り能力が割り当てられます。</li>
</ul>
<p>コンシューマーは自分で用意します。レコードごとの処理なら AWS Lambda、集計なら後述の Managed Service for Apache Flink、S3 などへの保存なら Data Firehose をストリームにつなぎます。</p>
<figure class="fig"><svg viewBox="0 0 720 320" role="img" aria-label="プロデューサーがパーティションキーを付けて Kinesis Data Streams に書き込む。ストリームは複数のシャードで構成され、レコードを 24 時間から 365 日保持する。Lambda、Managed Service for Apache Flink、Data Firehose という複数のコンシューマーが同じストリームを独立に読み、Data Firehose は S3、Redshift、OpenSearch へ配信する">
  <rect class="b" x="16" y="110" width="124" height="70" rx="6"/>
  <text class="t" x="78" y="141" text-anchor="middle">プロデューサー</text>
  <text class="t-s" x="78" y="162" text-anchor="middle">アプリ・サーバー</text>
  <text class="t-s" x="78" y="204" text-anchor="middle">パーティションキーで</text>
  <text class="t-s" x="78" y="220" text-anchor="middle">シャードが決まる</text>
  <line class="ln" x1="142" y1="145" x2="186" y2="145" marker-end="url(#arr)"/>

  <rect class="zone" x="190" y="30" width="220" height="270" rx="8"/>
  <text class="t-b" x="300" y="56" text-anchor="middle">Kinesis Data Streams</text>
  <rect class="b-o" x="214" y="74" width="172" height="40" rx="6"/>
  <text class="t" x="300" y="99" text-anchor="middle">シャード 1</text>
  <rect class="b-o" x="214" y="126" width="172" height="40" rx="6"/>
  <text class="t" x="300" y="151" text-anchor="middle">シャード 2</text>
  <rect class="b-o" x="214" y="178" width="172" height="40" rx="6"/>
  <text class="t" x="300" y="203" text-anchor="middle">シャード 3</text>
  <text class="t" x="300" y="250" text-anchor="middle">保持: 24 時間〜365 日</text>
  <text class="t-s" x="300" y="272" text-anchor="middle">読まれても消えない</text>

  <line class="ln" x1="412" y1="145" x2="466" y2="56" marker-end="url(#arr)"/>
  <line class="ln" x1="412" y1="145" x2="466" y2="128" marker-end="url(#arr)"/>
  <line class="ln" x1="412" y1="145" x2="466" y2="196" marker-end="url(#arr)"/>

  <rect class="b-b" x="470" y="30" width="232" height="52" rx="6"/>
  <text class="t" x="586" y="52" text-anchor="middle">AWS Lambda</text>
  <text class="t-s" x="586" y="70" text-anchor="middle">レコードごとの処理</text>
  <rect class="b-b" x="470" y="98" width="232" height="60" rx="6"/>
  <text class="t" x="586" y="122" text-anchor="middle">Managed Service for Apache Flink</text>
  <text class="t-s" x="586" y="142" text-anchor="middle">ストリーム上での集計・分析</text>
  <rect class="b-g" x="470" y="174" width="232" height="52" rx="6"/>
  <text class="t" x="586" y="196" text-anchor="middle">Data Firehose</text>
  <text class="t-s" x="586" y="214" text-anchor="middle">バッファして配信</text>
  <line class="ln" x1="586" y1="228" x2="586" y2="254" marker-end="url(#arr)"/>
  <rect class="b-g" x="470" y="258" width="232" height="42" rx="6"/>
  <text class="t" x="586" y="284" text-anchor="middle">S3・Redshift・OpenSearch</text>
</svg><figcaption>図11-2 Kinesis Data Streams と複数のコンシューマー</figcaption></figure>

<h3>Amazon Data Firehose: ストリームを保存先へ届ける</h3>
<p>Amazon Data Firehose（旧称 Amazon Kinesis Data Firehose）は、ストリーミングデータを保存先へ<strong>配信する</strong>ためのフルマネージドサービスです。コンシューマーのアプリケーションを書く必要も、容量を管理する必要もありません。送信元には、アプリケーションからの直接の書き込みのほか、Kinesis Data Streams も指定できます。</p>
<ul>
<li><strong>配信先</strong>: <span class="k">Amazon S3</span>、Amazon Redshift、<span class="k">Amazon OpenSearch Service</span>、Splunk、Apache Iceberg テーブル、任意の HTTP エンドポイントなど。Redshift へは、いったん S3 に置いてから COPY コマンドで読み込みます。</li>
<li><strong>バッファリング</strong>: 受け取ったデータを<span class="k">一定のサイズ</span>または<span class="k">一定の時間</span>までためて、どちらかに先に達した時点でまとめて配信します。S3 向けの既定値は 5 MB または <span class="k">300 秒</span>で、時間は 0〜900 秒の範囲で設定できます。この仕組みのため、Firehose は「リアルタイム」ではなく<span class="k">ニアリアルタイム</span>のサービスと位置づけられます。</li>
<li><strong>変換</strong>: 配信の前に <span class="k">AWS Lambda</span> 関数でレコードを加工できます。また、JSON 形式の入力を<span class="k">Apache Parquet</span> や ORC に変換して S3 に保存する機能があり、変換に使うスキーマは AWS Glue Data Catalog のテーブルから取得します。</li>
</ul>
<p>Firehose 自体はデータを保持する場所ではないので、過去のデータを読み直したり、複数のアプリケーションに同じデータを読ませたりする用途には向きません。そうした要件があるときは、Kinesis Data Streams を前段に置き、Firehose をそのコンシューマーの 1 つにします。</p>

<h3>Amazon Managed Service for Apache Flink: 流れている間に分析する</h3>
<p><span class="k">Amazon Managed Service for Apache Flink</span>（旧称 Amazon Kinesis Data Analytics for Apache Flink）は、ストリーム処理エンジン Apache Flink のアプリケーションを動かすためのマネージドサービスです。Kinesis Data Streams や Amazon MSK を入力にして、「直近 1 分間の合計」のような<strong>時間の枠で区切った集計</strong>、複数のストリームの結合、異常の検知を、データが流れている間に継続して行います。計算リソースの確保やスケーリング、障害時の復旧は AWS が受け持ちます。</p>

<h3>Amazon Kinesis Video Streams と Amazon MSK</h3>
<p><span class="k">Amazon Kinesis Video Streams</span> は、防犯カメラやスマートフォンなどの機器から<strong>映像</strong>を AWS に取り込むサービスです。取り込んだ映像は保存され、再生したり、分析アプリケーションで処理したりできます。</p>
<p><span class="k">Amazon MSK</span>（Amazon Managed Streaming for Apache Kafka）は、オープンソースの Apache Kafka をフルマネージドで動かすサービスです。Kafka そのものが動くので、既存の Kafka 向けアプリケーションやツールを<strong>コードを変更せずに</strong>使えます。すでに Kafka を使っている、または Kafka の API が必要という要件があれば MSK、そうした制約がなければ Kinesis のほうが運用は軽くなります。なお、ActiveMQ や RabbitMQ を使う既存システムの移行先は Amazon MQ です（第 8 章）。</p>

<h3>Kinesis Data Streams・Data Firehose・Amazon SQS の使い分け</h3>
<p>3 つとも送る側と受ける側の間に入るサービスです。Amazon SQS の詳細は第 8 章で扱いますが、違いは<strong>読んだあとデータがどうなるか</strong>に表れます。</p>
<table>
<thead><tr><th>観点</th><th>Kinesis Data Streams</th><th>Data Firehose</th><th>Amazon SQS</th></tr></thead>
<tbody>
<tr><th>役割</th><td>ストリームを保持し、アプリケーションに読ませる</td><td>ストリームを決まった保存先へ届ける</td><td>処理の依頼を 1 件ずつワーカーに渡す</td></tr>
<tr><th>届くまでの遅れ</th><td>1 秒以内</td><td>バッファする分だけ遅れる</td><td>—</td></tr>
<tr><th>読んだあとのデータ</th><td><span class="k">保持期間中は残る</span>（読み直せる）</td><td>保持しない</td><td>処理が終わると<span class="k">削除</span>される</td></tr>
<tr><th>複数の受け手</th><td>同じレコードを複数のコンシューマーがそれぞれ読める</td><td>設定した配信先へ届ける</td><td>1 つのメッセージは 1 つのコンシューマーが処理する</td></tr>
<tr><th>順序</th><td>シャードの中（同じパーティションキー）で保たれる</td><td>—</td><td>FIFO キューを使えば保たれる</td></tr>
<tr><th>受け手の実装</th><td>必要（Lambda、Flink など）</td><td><span class="k">不要</span></td><td>必要</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「複数のアプリケーションが同じデータを読む」「過去のデータを再処理する」「順序を保つ」→ Kinesis Data Streams。再処理したい期間に合わせて保持期間を延ばす（デフォルト 24 時間、最大 365 日）。</li>
<li>「S3・Redshift・OpenSearch に届けたい」「コードを書かずに」「運用負荷を最小に」→ Data Firehose。バッファリングがあるのでニアリアルタイム。</li>
<li>「JSON を Parquet にして S3 に保存」→ Firehose のレコード形式の変換。任意の加工は Lambda による変換。</li>
<li>「ストリーム上で時間枠の集計・異常検知」→ Managed Service for Apache Flink。</li>
<li>「既存の Kafka アプリケーションを変更せずに移行」→ Amazon MSK。「映像の取り込み」→ Kinesis Video Streams。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: 'データレイク: S3・AWS Glue・Lake Formation',
      html: `
<p>データレイクは、構造化データも非構造化データも<strong>元の形式のまま一か所に集めて</strong>、あとからさまざまな方法で分析できるようにした保管場所です。AWS では <span class="k">Amazon S3</span> がその中心になります。容量を事前に決める必要がなく、保存の費用が安く、多くの分析サービスが S3 のデータを直接読めるからです。S3 自体の機能（ストレージクラス、ライフサイクルなど）は第 5 章で扱います。</p>
<p>データレイクでは、ストレージ（S3）と計算（Athena や EMR など）が分かれています。データを分析サービスの中へ読み込んでおく必要がなく、<strong>使うときだけ計算リソースを動かす</strong>ので、データ量が増えても費用を抑えやすい構成です。ただし、ファイルを置いただけでは「どこに何があるか」「誰が読んでよいか」が分かりません。これを補うのが AWS Glue と AWS Lake Formation です。</p>
<figure class="fig"><svg viewBox="0 0 720 330" role="img" aria-label="データレイクの構成。S3 の生データを Glue ETL ジョブが Parquet に変換して S3 の加工済み領域に保存する。Glue クローラーがスキーマを推定して Glue Data Catalog にテーブル定義を登録する。Lake Formation がカタログのテーブルに列・行レベルの権限を付ける。Athena、Redshift Spectrum、EMR はカタログを参照して、許可された範囲だけ S3 を直接読む">
  <rect class="b-g" x="30" y="30" width="180" height="56" rx="6"/>
  <text class="t" x="120" y="54" text-anchor="middle">S3 生データ</text>
  <text class="t-s" x="120" y="73" text-anchor="middle">CSV・JSON</text>
  <line class="ln" x1="212" y1="58" x2="266" y2="58" marker-end="url(#arr)"/>
  <rect class="b-o" x="270" y="30" width="180" height="56" rx="6"/>
  <text class="t" x="360" y="54" text-anchor="middle">Glue ETL ジョブ</text>
  <text class="t-s" x="360" y="73" text-anchor="middle">形式の変換・整形</text>
  <line class="ln" x1="452" y1="58" x2="506" y2="58" marker-end="url(#arr)"/>
  <rect class="b-g" x="510" y="30" width="180" height="56" rx="6"/>
  <text class="t" x="600" y="54" text-anchor="middle">S3 加工済みデータ</text>
  <text class="t-s" x="600" y="73" text-anchor="middle">Parquet・パーティション</text>

  <line class="ln" x1="600" y1="88" x2="600" y2="136" marker-end="url(#arr)"/>
  <rect class="b-b" x="510" y="140" width="180" height="56" rx="6"/>
  <text class="t" x="600" y="164" text-anchor="middle">Glue クローラー</text>
  <text class="t-s" x="600" y="183" text-anchor="middle">スキーマを推定</text>
  <line class="ln" x1="508" y1="168" x2="454" y2="168" marker-end="url(#arr)"/>
  <rect class="b-o" x="270" y="140" width="180" height="56" rx="6"/>
  <text class="t" x="360" y="164" text-anchor="middle">Glue Data Catalog</text>
  <text class="t-s" x="360" y="183" text-anchor="middle">テーブル定義・スキーマ</text>
  <line class="ln" x1="212" y1="168" x2="266" y2="168" marker-end="url(#arr)"/>
  <rect class="b-p" x="30" y="140" width="180" height="56" rx="6"/>
  <text class="t" x="120" y="164" text-anchor="middle">Lake Formation</text>
  <text class="t-s" x="120" y="183" text-anchor="middle">列・行レベルの権限</text>

  <line class="ln" x1="360" y1="198" x2="360" y2="246" marker-end="url(#arr)"/>
  <rect class="b" x="130" y="250" width="460" height="56" rx="6"/>
  <text class="t" x="360" y="274" text-anchor="middle">Athena・Redshift Spectrum・EMR</text>
  <text class="t-s" x="360" y="293" text-anchor="middle">カタログを参照し、許可された範囲だけ S3 を直接読む</text>
</svg><figcaption>図11-3 S3 を中心にしたデータレイクの構成</figcaption></figure>

<h3>AWS Glue: カタログと ETL</h3>
<p><span class="k">AWS Glue</span> は、データの発見・加工・統合を行う<strong>サーバーレス</strong>のデータ統合サービスです。SAA では次の 3 つの部品を押さえます。</p>
<ul>
<li><strong>AWS Glue Data Catalog</strong>: テーブル定義（列の名前と型、ファイル形式、S3 上の場所など）という<span class="k">メタデータ</span>をまとめて保管する場所です。Athena、EMR、Redshift Spectrum が同じカタログを参照するので、一度登録したテーブルはどのサービスからもクエリできます。</li>
<li><strong>クローラー</strong>: S3 などのデータストアを走査して<span class="k">スキーマを自動で推定</span>し、Data Catalog にテーブルを作成・更新します。スケジュールで定期的に動かせるので、新しいデータが増えるたびに手作業でテーブルを定義する必要がなくなります。</li>
<li><strong>ETL ジョブ</strong>: データを抽出（Extract）・変換（Transform）・書き出し（Load）する処理です。Apache Spark をベースにした実行環境を Glue が用意するので、クラスターを管理する必要がありません。スケジュールやイベントをきっかけに起動でき、<span class="k">ジョブブックマーク</span>を有効にすると前回までに処理したデータを記録して、<strong>新しく届いた分だけ</strong>を処理します。</li>
</ul>

<h3>形式の変換: CSV から Parquet へ</h3>
<p>CSV や JSON は 1 行ずつデータを並べる<strong>行指向</strong>の形式で、一部の列だけが必要な集計でもファイル全体を読むことになります。<span class="k">Apache Parquet</span> と ORC は列ごとにデータをまとめて格納・圧縮する<span class="k">列指向</span>の形式で、クエリに必要な列だけを読めるため、分析が速くなり、読み取るデータ量も減ります。試験ガイドが「形式間のデータ変換（.csv から .parquet など）」を挙げているのはこのためです。</p>
<table>
<thead><tr><th>場面</th><th>変換の手段</th></tr></thead>
<tbody>
<tr><th>S3 にたまったファイルを定期的に変換する</th><td><span class="k">AWS Glue の ETL ジョブ</span></td></tr>
<tr><th>ストリーミングデータを届けるときに変換する</th><td>Data Firehose のレコード形式の変換（JSON → Parquet／ORC）</td></tr>
<tr><th>クエリの結果を別の形式のテーブルとして保存する</th><td>Athena の CREATE TABLE AS SELECT（CTAS）</td></tr>
</tbody>
</table>

<h3>AWS Lake Formation: データレイクの権限を一元管理する</h3>
<p><span class="k">AWS Lake Formation</span> は、データレイクのデータに対する権限を一か所で管理するサービスです。S3 のバケットポリシーや IAM ポリシーはバケット・プレフィックス・オブジェクトという単位でしかアクセスを制御できませんが、Lake Formation は Data Catalog の<strong>データベース・テーブル・列</strong>という単位で、リレーショナルデータベースと同じような付与（GRANT）と取り消し（REVOKE）の操作で権限を管理します。</p>
<ul>
<li><span class="k">列レベル</span>の制御: 個人情報の列だけを特定の部門に見せない。</li>
<li><span class="k">行レベル</span>の制御: 自分の担当地域の行だけを見せる。両方を組み合わせたセルレベルの制御もできます。</li>
<li>付与した権限は、Athena、Redshift Spectrum、EMR、Glue、Amazon Quick など、Lake Formation と統合されたサービスからのアクセスに共通して適用されます。</li>
</ul>
<div class="point"><h4>試験のポイント</h4><ul>
<li>データレイクの保存先は S3。分析サービスは S3 のデータを直接読む。</li>
<li>「スキーマを自動で検出してテーブルを作る」→ Glue クローラー。「テーブル定義を複数のサービスで共有」→ Glue Data Catalog。</li>
<li>「サーバーレスで ETL」「CSV を Parquet に変換」→ Glue の ETL ジョブ。「処理済みのデータを再処理しない」→ ジョブブックマーク。</li>
<li>「列・行の単位でアクセスを制限」「データレイクの権限を一元管理」→ Lake Formation。バケットポリシーでは列単位の制御はできない。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: '分析と可視化: Athena・EMR・OpenSearch・Amazon Quick',
      html: `
<p>データレイクにたまったデータを「どう問い合わせるか」で分析サービスを選びます。ここでは、サーバーレスで SQL を実行する Athena を中心に、EMR、OpenSearch Service、可視化の Amazon Quick を比べます。</p>

<h3>Amazon Athena: S3 のデータにサーバーレスで SQL を実行する</h3>
<p><span class="k">Amazon Athena</span> は、S3 に置いたデータに対して標準 SQL を直接実行できる対話型のクエリサービスです。サーバーレスなので準備するインフラはなく、データを別の場所へ読み込む必要もありません。テーブル定義には Glue Data Catalog を使い、CSV、JSON、Parquet、ORC などの形式を読めます。クエリの結果は S3 に保存されます。</p>
<p>料金の基本は、クエリが<span class="k">スキャンしたデータ量</span>に対する課金です。つまり、読むデータを減らせば<strong>速くなり、同時に安くなります</strong>。そのための手段は次の 3 つです。</p>
<ul>
<li><span class="k">パーティション</span>: 日付や地域などの値ごとにデータを分けて保存します（例: year=2026/month=06/day=03/ のようなプレフィックス）。クエリの WHERE 句でその値を指定すると、該当するパーティションだけが読まれます。</li>
<li><span class="k">列指向フォーマット</span>（Parquet／ORC）: クエリに必要な列だけが読まれます。</li>
<li><strong>圧縮</strong>: 同じ内容でもファイルが小さくなるので、スキャン量が減ります。</li>
</ul>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="Athena のスキャン量の比較。左は CSV でパーティションがない場合で、3 日分すべてのファイルの全列を読む。右は Parquet で日付ごとにパーティション分割した場合で、条件に合う 1 日分のパーティションの、必要な 2 列だけを読む">
  <text class="t-b" x="182" y="28" text-anchor="middle">CSV・パーティションなし</text>
  <text class="t-s" x="89" y="52" text-anchor="middle">列 A</text>
  <text class="t-s" x="151" y="52" text-anchor="middle">列 B</text>
  <text class="t-s" x="213" y="52" text-anchor="middle">列 C</text>
  <text class="t-s" x="275" y="52" text-anchor="middle">列 D</text>
  <text class="t-s" x="50" y="82" text-anchor="end">6/1</text>
  <rect class="b-r" x="60" y="60" width="58" height="34"/>
  <rect class="b-r" x="122" y="60" width="58" height="34"/>
  <rect class="b-r" x="184" y="60" width="58" height="34"/>
  <rect class="b-r" x="246" y="60" width="58" height="34"/>
  <text class="t-s" x="50" y="126" text-anchor="end">6/2</text>
  <rect class="b-r" x="60" y="104" width="58" height="34"/>
  <rect class="b-r" x="122" y="104" width="58" height="34"/>
  <rect class="b-r" x="184" y="104" width="58" height="34"/>
  <rect class="b-r" x="246" y="104" width="58" height="34"/>
  <text class="t-s" x="50" y="170" text-anchor="end">6/3</text>
  <rect class="b-r" x="60" y="148" width="58" height="34"/>
  <rect class="b-r" x="122" y="148" width="58" height="34"/>
  <rect class="b-r" x="184" y="148" width="58" height="34"/>
  <rect class="b-r" x="246" y="148" width="58" height="34"/>
  <text class="t" x="182" y="214" text-anchor="middle">全ファイルの全列を読む</text>
  <text class="t-s" x="182" y="234" text-anchor="middle">スキャン量が多い＝遅く、高い</text>

  <line class="ln-d" x1="360" y1="14" x2="360" y2="246"/>

  <text class="t-b" x="552" y="28" text-anchor="middle">Parquet・日付でパーティション</text>
  <text class="t-s" x="459" y="52" text-anchor="middle">列 A</text>
  <text class="t-s" x="521" y="52" text-anchor="middle">列 B</text>
  <text class="t-s" x="583" y="52" text-anchor="middle">列 C</text>
  <text class="t-s" x="645" y="52" text-anchor="middle">列 D</text>
  <text class="t-s" x="420" y="82" text-anchor="end">day=01</text>
  <rect class="b" x="430" y="60" width="58" height="34"/>
  <rect class="b" x="492" y="60" width="58" height="34"/>
  <rect class="b" x="554" y="60" width="58" height="34"/>
  <rect class="b" x="616" y="60" width="58" height="34"/>
  <text class="t-s" x="420" y="126" text-anchor="end">day=02</text>
  <rect class="b" x="430" y="104" width="58" height="34"/>
  <rect class="b" x="492" y="104" width="58" height="34"/>
  <rect class="b" x="554" y="104" width="58" height="34"/>
  <rect class="b" x="616" y="104" width="58" height="34"/>
  <text class="t-s" x="420" y="170" text-anchor="end">day=03</text>
  <rect class="b-g" x="430" y="148" width="58" height="34"/>
  <rect class="b-g" x="492" y="148" width="58" height="34"/>
  <rect class="b" x="554" y="148" width="58" height="34"/>
  <rect class="b" x="616" y="148" width="58" height="34"/>
  <text class="t" x="552" y="214" text-anchor="middle">該当するパーティションの必要な列だけを読む</text>
  <text class="t-s" x="552" y="234" text-anchor="middle">スキャン量が少ない＝速く、安い</text>

  <text class="t" x="360" y="278" text-anchor="middle">クエリ: 6/3 のデータから、列 A と列 B だけを集計する</text>
</svg><figcaption>図11-4 パーティションと列指向フォーマットによるスキャン量の削減</figcaption></figure>
<p>想定外の高額なクエリを防ぐには、Athena の<span class="k">ワークグループ</span>で 1 クエリあたりのスキャン量に上限を設定します。上限を超えたクエリはキャンセルされるだけなので、普段のクエリの料金を下げる手段にはなりません。</p>

<h3>Amazon EMR: ビッグデータ用のフレームワークを動かす</h3>
<p><span class="k">Amazon EMR</span> は、Apache Hadoop や Apache Spark などのオープンソースのビッグデータフレームワークを動かすためのマネージドなクラスター基盤です。既存の Hadoop／Spark のジョブを AWS へ持ってくるときや、フレームワークの設定を細かく制御したい大規模な分散処理に向いています。</p>
<p>クラスターは 3 種類のノードでできています。全体を管理する<strong>プライマリノード</strong>、処理を実行しつつ HDFS にデータを保存する<strong>コアノード</strong>、処理だけを実行してデータを持たない<span class="k">タスクノード</span>です。タスクノードは途中で失われてもデータが消えないので、安価だが中断されることのあるスポットインスタンス（第 4 章）の利用に適しています。逆に、プライマリノードが失われるとクラスター全体が終了します。</p>
<p>入出力のデータを HDFS ではなく S3 に置けば、クラスターを止めてもデータは残ります。そのため、<strong>ジョブを実行するときだけクラスターを起動し、終わったら終了する</strong>使い方ができ、常時稼働させるより費用を抑えられます。</p>
<div class="note"><h4>Glue と EMR の選び分け</h4>
<p>どちらも Spark で大量のデータを変換できます。「サーバーレス」「運用負荷を最小に」「カタログやクローラーと一体で使う」なら Glue、「既存の Hadoop／Spark／Hive の資産をそのまま使う」「フレームワークやクラスターの構成を細かく制御する」なら EMR、と考えます。</p></div>

<h3>Amazon OpenSearch Service: ログの検索と分析</h3>
<p><span class="k">Amazon OpenSearch Service</span> は、検索・分析エンジン OpenSearch のクラスター（ドメイン）をマネージドで運用するサービスです。得意分野は、<strong>全文検索</strong>、ログ分析、アプリケーションのリアルタイム監視、クリックストリームの分析です。可視化ツールの OpenSearch Dashboards が各ドメインに付属し、Data Firehose や Amazon CloudWatch Logs から直接データを取り込めます。</p>

<h3>Amazon Quick: ダッシュボードで可視化する</h3>
<p><span class="k">Amazon Quick</span>（旧称 Amazon QuickSight）は、ビジネスインテリジェンス（BI）と可視化のためのフルマネージドなサービスです。Athena、Redshift、S3、Aurora などをデータソースにして対話的なダッシュボードを作り、ブラウザで共有したり、アプリケーションに埋め込んだりできます。<span class="k">SPICE</span> と呼ばれるインメモリのエンジンにデータを取り込んでおくと、データソースに毎回問い合わせずに高速に表示できます。</p>
<div class="note"><h4>名称について</h4>
<p>試験ガイドの表記は「Amazon Quick」です。現在の公式ドキュメントではサービス全体を AWS Quick と呼び、BI 機能はその中の「Quick Sight」という位置づけです。どの名前で出てきても「BI・ダッシュボードのサービス」と読み替えてください。</p></div>

<h3>そのほかの分析関連サービス</h3>
<ul>
<li><strong>Amazon Redshift</strong>: 大量のデータに対する複雑な結合や集計を繰り返し実行する<strong>データウェアハウス</strong>です。Redshift Spectrum という機能で、S3 上のデータを読み込まずにクエリすることもできます（第 6 章）。</li>
<li><strong>AWS Data Exchange</strong>: 外部のデータ提供者が販売・公開しているデータセットを購読し、自分の分析に使うためのサービスです。公式ドキュメントでサポート終了の予定（2028 年 2 月）が告知されていますが、試験ガイドの範囲には含まれています。</li>
<li><strong>AWS Data Pipeline</strong>: データの移動と変換をスケジュールに従って自動実行する、以前からあるサービスです。現在は新規の利用者を受け付けておらず、公式ドキュメントは移行先として AWS Glue や AWS Step Functions（第 8 章）を案内しています。</li>
</ul>

<h3>分析サービスの選び方</h3>
<table>
<thead><tr><th>要件</th><th>選ぶサービス</th></tr></thead>
<tbody>
<tr><th>S3 のデータに、インフラの管理なしで随時 SQL を実行したい</th><td><span class="k">Amazon Athena</span></td></tr>
<tr><th>既存の Hadoop／Spark のジョブを動かしたい、大規模な分散処理を細かく制御したい</th><td><span class="k">Amazon EMR</span></td></tr>
<tr><th>定型の複雑な集計を、大量のデータに対して高速に繰り返したい</th><td>Amazon Redshift（第 6 章）</td></tr>
<tr><th>ログを全文検索したい、ほぼリアルタイムに傾向を見たい</th><td><span class="k">Amazon OpenSearch Service</span></td></tr>
<tr><th>経営層や業務部門がブラウザで見るダッシュボードを作りたい</th><td>Amazon Quick</td></tr>
<tr><th>サーバーレスでデータを変換したい、スキーマを自動で登録したい</th><td>AWS Glue</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「S3 のデータに SQL」「サーバーレス」「アドホック（随時）」→ Athena。</li>
<li>Athena の料金と速度の改善 → パーティション分割、Parquet／ORC への変換、圧縮。スキャン量を減らすことが目的。</li>
<li>「Hadoop」「Spark」「Hive」という言葉が出たら EMR。データを S3 に置き、タスクノードにスポットインスタンスを使い、ジョブのときだけ起動すると安くなる。</li>
<li>「全文検索」「ログ分析」→ OpenSearch Service。「ダッシュボード」「BI」→ Amazon Quick。データソースに Athena を指定すれば S3 のデータレイクを可視化できる。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'サーバーとデータベースの移行',
      html: `
<p>オンプレミスのシステムを AWS へ移すときは、<strong>現状を調べる → 移し方を決める → 止める時間を最小にして移す</strong>という順で進めます。それぞれの段階に専用のサービスがあり、試験では「何を移すのか（サーバーか、データベースか、ファイルか）」でサービスを選びます。ファイルの転送は次の節で扱います。</p>

<h3>AWS Application Discovery Service: 現状を調べる</h3>
<p><span class="k">AWS Application Discovery Service</span> は、オンプレミスのサーバーの構成、CPU やメモリの使用状況、サーバー間のネットワーク接続といった情報を収集して、移行の計画を立てるためのサービスです。収集の方法は 2 つあります。</p>
<ul>
<li><strong>エージェントレス</strong>: VMware vCenter に収集用のアプライアンスを 1 つ置き、仮想マシンの構成と使用率をまとめて集めます。各サーバーへの導入作業が要りません。</li>
<li><strong>エージェント型</strong>: 各サーバーにエージェントを入れ、稼働中のプロセスやサーバー間の<span class="k">通信の依存関係</span>まで詳しく集めます。物理サーバーにも使えます。</li>
</ul>

<h3>AWS Application Migration Service: サーバーをそのまま移す（リホスト）</h3>
<p><span class="k">AWS Application Migration Service</span>（略称 MGN）は、物理サーバー・仮想サーバー・他社クラウドのサーバーを、OS やアプリケーションごと<strong>そのまま</strong> Amazon EC2 へ移すためのサービスです。アプリケーションを作り変えずに移すこの方法を<span class="k">リホスト</span>（リフト＆シフト）と呼びます。</p>
<p>移行元のサーバーにレプリケーション用のエージェントを入れると、ディスクの内容が<span class="k">ブロックレベルで継続的に</span> AWS へ複製されます。移行元は動かしたままで、AWS 側ではいつでもテスト用のインスタンスを起動して動作を確認できます。準備が整ったら最新の状態でインスタンスを起動して切り替える（カットオーバーする）ので、停止時間は数分程度で済みます。</p>
<div class="note"><h4>名称と提供状況について</h4>
<p>ここでは試験ガイドの表記を使っています。現在の公式ドキュメントでは、Application Migration Service は「AWS Transform MGN」という名称になり、Application Discovery Service は新規の利用者の受け付けを終了して、後継の AWS Transform が案内されています。<strong>調査のサービス</strong>と<strong>リホストのサービス</strong>という役割で覚えておけば、名称が変わっても対応できます。</p></div>

<h3>AWS DMS: データベースを止めずに移す</h3>
<p><span class="k">AWS DMS</span>（AWS Database Migration Service）は、データベースのデータを別のデータベースへ移行するサービスです。移行元のデータベースを<strong>稼働させたまま</strong>移行できることが最大の特徴です。AWS 上に用意した<strong>レプリケーションインスタンス</strong>が、移行元と移行先の両方に接続してデータを読み書きします。</p>
<p>移行の方式は、タスクの種類として選びます。</p>
<table>
<thead><tr><th>タスクの種類</th><th>動作</th><th>使う場面</th></tr></thead>
<tbody>
<tr><th>フルロード</th><td>その時点の既存データをすべてコピーする</td><td>停止時間を取れる、または変更されないデータ</td></tr>
<tr><th>フルロード＋<span class="k">CDC</span></th><td>既存データをコピーしながら、その間と以後の変更も取り込んで反映し続ける</td><td><span class="k">停止時間を最小にしたい</span>移行</td></tr>
<tr><th>CDC のみ</th><td>変更だけを継続的に反映する</td><td>既存データを別の方法で移したあとの同期、継続的なレプリケーション</td></tr>
</tbody>
</table>
<p>CDC（Change Data Capture、変更データキャプチャ）は、移行元のデータベースのトランザクションログから変更を読み取って移行先へ反映する仕組みです。フルロードと CDC を組み合わせると、移行先が移行元にほぼ追いついた状態を保てるので、最後にアプリケーションの接続先を切り替える短い時間だけ止めれば移行が完了します。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="AWS DMS による異種データベース移行の流れ。スキーマ変換ツールが移行元のスキーマを移行先のエンジン向けに変換する。AWS DMS のレプリケーションインスタンスが移行元データベースからデータを読み、移行先データベースへ書き込む。フルロードで既存データをコピーし、CDC で変更を継続的に反映し、差分がなくなったらアプリケーションの接続先を切り替える">
  <rect class="b-b" x="250" y="18" width="220" height="50" rx="6"/>
  <text class="t" x="360" y="40" text-anchor="middle">スキーマ変換</text>
  <text class="t-s" x="360" y="58" text-anchor="middle">SCT／DMS Schema Conversion</text>
  <polyline class="ln-d" points="112,118 112,43 246,43" fill="none" marker-end="url(#arr)"/>
  <polyline class="ln-d" points="472,43 608,43 608,116" fill="none" marker-end="url(#arr)"/>

  <rect class="b" x="24" y="120" width="176" height="70" rx="6"/>
  <text class="t" x="112" y="150" text-anchor="middle">移行元データベース</text>
  <text class="t-s" x="112" y="172" text-anchor="middle">例: オンプレミスの Oracle</text>
  <line class="ln" x1="202" y1="155" x2="258" y2="155" marker-end="url(#arr)"/>
  <rect class="b-o" x="262" y="108" width="196" height="94" rx="6"/>
  <text class="t-b" x="360" y="138" text-anchor="middle">AWS DMS</text>
  <text class="t" x="360" y="162" text-anchor="middle">レプリケーション</text>
  <text class="t" x="360" y="182" text-anchor="middle">インスタンス</text>
  <line class="ln" x1="460" y1="155" x2="516" y2="155" marker-end="url(#arr)"/>
  <rect class="b-p" x="520" y="120" width="176" height="70" rx="6"/>
  <text class="t" x="608" y="150" text-anchor="middle">移行先データベース</text>
  <text class="t-s" x="608" y="172" text-anchor="middle">例: Aurora PostgreSQL</text>

  <text class="t" x="150" y="234">1. フルロード: 既存のデータをコピーする</text>
  <text class="t" x="150" y="256">2. CDC: コピー中と以後の変更を継続的に反映する</text>
  <text class="t" x="150" y="278">3. 差分がなくなったら、アプリケーションの接続先を切り替える</text>
</svg><figcaption>図11-5 AWS DMS とスキーマ変換による異種データベースの移行</figcaption></figure>

<h3>同種の移行と異種の移行</h3>
<p>移行元と移行先のデータベースエンジンが同じ場合を<span class="k">同種</span>（ホモジニアス）の移行、違う場合を<span class="k">異種</span>（ヘテロジニアス）の移行と呼びます。異種の移行では、テーブル定義だけでなく、ビュー、ストアドプロシージャ、関数といったデータベースのコードも移行先のエンジンの書き方に直す必要があります。DMS のデータ移行は<strong>データを運ぶ</strong>機能であり、この変換は別の道具で行います。</p>
<table>
<thead><tr><th></th><th>同種の移行</th><th>異種の移行</th></tr></thead>
<tbody>
<tr><th>例</th><td>Oracle → Amazon RDS for Oracle、MySQL → Aurora MySQL</td><td>Oracle → Aurora PostgreSQL、SQL Server → MySQL</td></tr>
<tr><th>スキーマとコードの変換</th><td>基本的に不要</td><td>必要。<span class="k">AWS Schema Conversion Tool（AWS SCT）</span>または DMS Schema Conversion を使う</td></tr>
<tr><th>データの移行</th><td>AWS DMS</td><td>AWS DMS</td></tr>
</tbody>
</table>
<p>AWS SCT は自分の PC にダウンロードして使うツール、<span class="k">DMS Schema Conversion</span> は DMS のコンソールから使えるマネージドな機能です。DMS の移行先には、リレーショナルデータベースだけでなく Amazon Redshift、Amazon DynamoDB、Amazon S3、Kinesis Data Streams なども指定できるので、基幹データベースの変更をデータレイクや分析基盤へ継続的に流し込む用途にも使えます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「移行前に、サーバーの構成・使用状況・依存関係を把握したい」→ Application Discovery Service。</li>
<li>「サーバーをアプリケーションの変更なしで EC2 へ」「リホスト」「リフト＆シフト」→ Application Migration Service。</li>
<li>「データベースを移行」「停止時間を最小に」→ DMS のフルロード＋CDC。</li>
<li>「Oracle から PostgreSQL へ」のようにエンジンが変わる → スキーマ変換（SCT／DMS Schema Conversion）＋ DMS。DMS だけではストアドプロシージャなどのコードは変換されない。</li>
<li>Application Migration Service でデータベースサーバーを移すと、同じエンジンのまま EC2 上で動く。マネージドな RDS や Aurora へ移したいなら DMS。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'データ転送: DataSync・Transfer Family・Snow ファミリー',
      html: `
<p>ファイルやオブジェクトを AWS のストレージへ運ぶ手段は、ネットワークで送る<strong>オンライン転送</strong>と、記憶装置を物理的に運ぶ<strong>オフライン転送</strong>に分かれます。どれを選ぶかは、<strong>データ量・使える回線の帯域・期限</strong>の 3 つと、転送が一度きりか継続するかで決まります。</p>

<h3>AWS DataSync: ファイルをオンラインで移行・同期する</h3>
<p><span class="k">AWS DataSync</span> は、ストレージ間でファイルやオブジェクトを高速に転送するオンラインのサービスです。オンプレミスの <span class="k">NFS</span>／<span class="k">SMB</span> のファイルサーバー、HDFS、オブジェクトストレージと、AWS の Amazon S3、<span class="k">Amazon EFS</span>、Amazon FSx の各ファイルシステムとの間で、どちら向きにも転送できます。AWS のストレージサービス同士の転送にも対応しています。</p>
<p>オンプレミスのストレージから転送するときは、オンプレミス側に <span class="k">DataSync エージェント</span>（仮想マシン）を置きます。エージェントがファイルサーバーからデータを読み取り、TLS で暗号化して AWS へ送ります。AWS のストレージサービス同士の転送にエージェントは要りません。自作のコピースクリプトに比べて次の点を任せられます。</p>
<ul>
<li><strong>増分転送</strong>: 2 回目以降は変更されたデータだけを送ります。</li>
<li><strong>スケジュール</strong>: タスクを定期的に実行できます（最短の間隔は <span class="k">1 時間</span>）。</li>
<li><strong>整合性の検証</strong>: 転送元と転送先のチェックサムを比べて、データが正しく届いたことを確認します。</li>
<li><strong>帯域の制限</strong>: 業務時間中の回線を圧迫しないよう、使う帯域に上限を設定できます。</li>
<li><strong>メタデータの保持</strong>: ファイルの権限などのメタデータを保ったままコピーできます。</li>
</ul>
<p>DataSync は「移す・同期する」ためのサービスです。移行後もオンプレミスのアプリケーションから AWS のストレージを<strong>ファイル共有として使い続けたい</strong>場合は AWS Storage Gateway、世界各地のクライアントから 1 つの S3 バケットへのアップロードを速くしたい場合は S3 Transfer Acceleration が候補になります。どちらも第 5 章で扱います。なお、Transfer Acceleration は経路を最適化する機能で、送信元の回線の帯域そのものが増えるわけではありません。</p>

<h3>AWS Transfer Family: SFTP などの受け口をマネージドで用意する</h3>
<p><span class="k">AWS Transfer Family</span> は、<span class="k">SFTP</span>、FTPS、FTP、AS2 といったファイル転送プロトコルのサーバー（エンドポイント）をフルマネージドで提供するサービスです。受け取ったファイルの保存先は <span class="k">Amazon S3</span> または Amazon EFS です。取引先や社内システムが使っている<strong>既存のクライアントや手順を変えずに</strong>、ファイル転送サーバーの運用だけをなくせます。</p>
<ul>
<li><strong>認証</strong>: サービス内でユーザーと SSH 公開鍵を管理する方法のほか、AWS Directory Service（Active Directory）や、独自の ID プロバイダーと連携する方法を選べます。</li>
<li><strong>エンドポイント</strong>: インターネットに公開するパブリックエンドポイントと、VPC の中に置くエンドポイントがあります。VPC に置くと、セキュリティグループで接続元を制限でき、Elastic IP アドレスを割り当ててインターネットから接続させることもできます。</li>
<li><strong>FTP</strong>: 通信が暗号化されないので、VPC 内部からのアクセスに限って使えます。インターネットを経由するなら SFTP か FTPS を使います。</li>
</ul>
<p>DataSync との違いは、<strong>誰が転送を始めるか</strong>です。DataSync は自社が管理するストレージ同士をタスクとしてコピーします。Transfer Family は、相手（取引先やクライアント）が標準のプロトコルで接続してくるための受け口を用意します。</p>

<h3>AWS Snow ファミリー: 記憶装置を運んでオフラインで転送する</h3>
<p><span class="k">AWS Snow ファミリー</span>は、AWS から届く専用のデバイスにデータをコピーし、デバイスを AWS へ返送して S3 に取り込んでもらう<strong>オフライン転送</strong>のサービスです。回線が細い、あるいは回線がない場所から、数十〜数百 TB 以上のデータを運ぶために使います。</p>
<table>
<thead><tr><th>デバイス</th><th>特徴</th></tr></thead>
<tbody>
<tr><th><span class="k">Snowball Edge Storage Optimized</span></th><td>210 TB の保存容量を持つ、大量データの転送向けのデバイス</td></tr>
<tr><th>Snowball Edge Compute Optimized</th><td>計算能力を重視したデバイス。ネットワークのない現場でデータを処理するエッジコンピューティング向け</td></tr>
</tbody>
</table>
<p>デバイス上のデータは必ず暗号化されます。所要時間には、デバイスの手配、配送、コピー、返送、S3 への取り込みがすべて含まれるので、<strong>回線で送っても数日で終わる量ならオンライン転送のほうが早く、手間もかかりません</strong>。</p>
<div class="note"><h4>Snow ファミリーの提供状況について</h4>
<p>試験ガイドの範囲には「AWS Snow Family」が含まれており、「回線では期限に間に合わない大量のデータ → オフライン転送」という判断は引き続き問われる可能性があります。一方、現在の公式ドキュメントでは、Snow ファミリーのデバイスは新規の利用者の受け付けを終了しており、AWS の製品ページでは、商用リージョンでのサポートを 2026 年 12 月 31 日に終了することも告知されています。代わりの手段として、オンライン転送には DataSync（必要に応じて AWS Direct Connect と組み合わせる）などが案内されています。実務では最新の提供状況を確認してください。</p></div>

<h3>データ量・帯域・期限から手段を選ぶ</h3>
<p>オンラインで送れるかどうかは、<strong>転送時間 ＝ データ量 ÷ 使える帯域</strong>で見積もります。次の表は、回線を 100% 転送に使えた場合の理論上の時間です。実際には業務の通信と回線を分け合うので、これより長くかかります。</p>
<table>
<thead><tr><th>データ量</th><th>100 Mbps</th><th>1 Gbps</th><th>10 Gbps</th></tr></thead>
<tbody>
<tr><th>1 TB</th><td>約 22 時間</td><td>約 2 時間</td><td>約 13 分</td></tr>
<tr><th>10 TB</th><td><span class="k">約 9 日</span></td><td>約 22 時間</td><td>約 2 時間</td></tr>
<tr><th>100 TB</th><td><span class="k">約 93 日</span></td><td>約 9 日</td><td>約 22 時間</td></tr>
<tr><th>1 PB</th><td>約 2.5 年</td><td>約 93 日</td><td>約 9 日</td></tr>
</tbody>
</table>
<p>「1 TB を 100 Mbps で送ると約 1 日弱」を基準に、データ量と帯域の比で伸び縮みさせれば暗算できます。見積もった時間が期限に収まるならオンライン（DataSync）、収まらないならオフラインを検討します。専用線の AWS Direct Connect（第 3 章）を新しく引けば帯域は増えますが、開通までの時間と継続的な費用がかかるので、一度きりの移行のためだけに引くのは割に合わないことが多くなります。</p>
<figure class="fig"><svg viewBox="0 0 720 350" role="img" aria-label="転送手段の選び方。稼働中のデータベースを移行するなら AWS DMS。取引先と SFTP や FTPS で送受信するなら AWS Transfer Family。ファイルを一括移行または定期同期する場合、回線で期限内に転送が終わるなら AWS DataSync、終わらないなら Snow ファミリーによるオフライン転送。オンプレミスからファイル共有として使い続けるなら Storage Gateway">
  <rect class="b" x="16" y="20" width="236" height="46" rx="6"/>
  <text class="t" x="134" y="48" text-anchor="middle">稼働中のデータベースを移行</text>
  <line class="ln" x1="254" y1="43" x2="496" y2="43" marker-end="url(#arr)"/>
  <rect class="b-p" x="500" y="20" width="204" height="46" rx="6"/>
  <text class="t-b" x="602" y="48" text-anchor="middle">AWS DMS</text>

  <rect class="b" x="16" y="86" width="236" height="46" rx="6"/>
  <text class="t" x="134" y="114" text-anchor="middle">取引先と SFTP・FTPS で送受信</text>
  <line class="ln" x1="254" y1="109" x2="496" y2="109" marker-end="url(#arr)"/>
  <rect class="b-o" x="500" y="86" width="204" height="46" rx="6"/>
  <text class="t-b" x="602" y="114" text-anchor="middle">AWS Transfer Family</text>

  <rect class="b" x="16" y="176" width="236" height="46" rx="6"/>
  <text class="t" x="134" y="204" text-anchor="middle">ファイルを一括移行・定期同期</text>
  <line class="ln" x1="254" y1="199" x2="276" y2="199" marker-end="url(#arr)"/>
  <rect class="b-b" x="280" y="170" width="160" height="58" rx="6"/>
  <text class="t" x="360" y="194" text-anchor="middle">回線で期限内に</text>
  <text class="t" x="360" y="214" text-anchor="middle">転送が終わるか</text>
  <line class="ln" x1="442" y1="190" x2="496" y2="176" marker-end="url(#arr)"/>
  <text class="t-s" x="466" y="170" text-anchor="middle">はい</text>
  <rect class="b-g" x="500" y="152" width="204" height="46" rx="6"/>
  <text class="t-b" x="602" y="180" text-anchor="middle">AWS DataSync</text>
  <line class="ln" x1="442" y1="208" x2="496" y2="240" marker-end="url(#arr)"/>
  <text class="t-s" x="456" y="250" text-anchor="middle">いいえ</text>
  <rect class="b-o" x="500" y="218" width="204" height="46" rx="6"/>
  <text class="t-b" x="602" y="238" text-anchor="middle">Snow ファミリー</text>
  <text class="t-s" x="602" y="255" text-anchor="middle">オフライン転送</text>

  <rect class="b" x="16" y="290" width="236" height="46" rx="6"/>
  <text class="t" x="134" y="318" text-anchor="middle">オンプレミスから使い続ける</text>
  <line class="ln" x1="254" y1="313" x2="496" y2="313" marker-end="url(#arr)"/>
  <rect class="b-g" x="500" y="290" width="204" height="46" rx="6"/>
  <text class="t-b" x="602" y="310" text-anchor="middle">Storage Gateway</text>
  <text class="t-s" x="602" y="327" text-anchor="middle">第 5 章</text>
</svg><figcaption>図11-6 何を・どう運ぶかによる転送手段の選び方</figcaption></figure>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「NFS／SMB のファイルサーバーから S3・EFS・FSx へ」「定期的に同期」「整合性を検証」→ DataSync。オンプレミス側にエージェントを置く。</li>
<li>「取引先が SFTP で接続」「クライアントを変更せずに」「保存先は S3」→ Transfer Family。</li>
<li>「回線が細い」「数十 TB 以上」「期限がある」→ まず転送時間を計算する。期限に収まらなければ Snow ファミリーによるオフライン転送。</li>
<li>帯域が十分にあり数日で終わる量なら、デバイスの手配と配送に時間がかかるオフライン転送よりオンラインのほうが早くて安い。</li>
<li>移行後もオンプレミスからファイル共有として使う → Storage Gateway。DataSync は移行と同期のためのサービス。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: '機械学習の AI サービス',
      html: `
<p>AWS の AI サービスは、AWS が学習済みのモデルを API として提供するもので、<strong>機械学習の専門知識もモデルの学習も不要</strong>です。SAA では仕組みではなく、「何を入力すると何が返ってくるか」でサービスを選べれば十分です。試験ガイドも、目的に合ったマネージドサービスを選ぶ知識の例としてこれらを挙げています。</p>
<table>
<thead><tr><th>サービス</th><th>入力 → 出力</th><th>用途の例</th></tr></thead>
<tbody>
<tr><th><span class="k">Amazon Comprehend</span></th><td>テキスト → 感情、キーフレーズ、人名や地名などの固有表現、言語</td><td>レビューや問い合わせ文の<strong>感情分析</strong>、文書の分類</td></tr>
<tr><th><span class="k">Amazon Lex</span></th><td>音声・テキストの発話 → 意図を理解した対話</td><td><strong>チャットボット</strong>、音声で操作する問い合わせ窓口</td></tr>
<tr><th><span class="k">Amazon Polly</span></th><td>テキスト → 音声</td><td>記事や案内文の<strong>読み上げ</strong></td></tr>
<tr><th><span class="k">Amazon Rekognition</span></th><td>画像・動画 → 物体、顔、文字、不適切な内容の検出結果</td><td>投稿画像の審査、顔による本人確認</td></tr>
<tr><th><span class="k">Amazon Textract</span></th><td>スキャンした文書 → 文字、手書き文字、フォームの項目、表</td><td>請求書や申込書の<strong>データ化</strong></td></tr>
<tr><th><span class="k">Amazon Transcribe</span></th><td>音声 → テキスト</td><td>通話録音や会議の<strong>文字起こし</strong>、字幕の作成</td></tr>
<tr><th><span class="k">Amazon Translate</span></th><td>テキスト → 別の言語のテキスト</td><td>Web サイトやチャットの多言語対応</td></tr>
<tr><th><span class="k">Amazon SageMaker AI</span></th><td>自社のデータ → 独自の機械学習モデル</td><td>需要予測など、既製の API では対応できない独自モデルの構築・学習・デプロイ</td></tr>
</tbody>
</table>
<p>向きが逆のサービスを取り違えないようにします。<strong>音声をテキストにする</strong>のが Transcribe、<strong>テキストを音声にする</strong>のが Polly です。また、Textract は<strong>文書の画像から文字を取り出す</strong>サービス、Comprehend は<strong>取り出したあとのテキストの意味を分析する</strong>サービスです。</p>
<p>これらは組み合わせて使うことが多く、たとえばコールセンターの通話録音を Transcribe で文字に起こし、Comprehend で感情を分析する、といった流れになります。</p>
<p>Amazon SageMaker AI だけは性格が違い、<strong>自分でモデルを構築・学習・デプロイする</strong>ためのフルマネージドな機械学習の基盤です。「機械学習の専門知識がない」という要件で、上の表の AI サービスで足りる処理に SageMaker AI を選ぶのは過剰です。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>音声 → テキストは Transcribe、テキスト → 音声は Polly、翻訳は Translate。</li>
<li>テキストの感情・キーフレーズの分析は Comprehend、文書画像からの文字・表の抽出は Textract、画像・動画の分析は Rekognition、チャットボットは Lex。</li>
<li>「機械学習の専門知識なしで」「モデルを管理せずに」→ 学習済みの AI サービス。「独自のモデルを学習・デプロイ」→ SageMaker AI。</li>
</ul></div>
`
    },
    {
      id: 's8',
      title: '取り込みの入口とデータレイクの保護',
      html: `
<p>データを受け入れる入口は、外部や多数の送信元に向けて開かれているので、守り方を最初から設計に含めます。考える軸は、ほかの章と同じ<strong>誰が使えるか（IAM）・どの経路で届くか（ネットワーク）・暗号化されているか</strong>の 3 つです。IAM は第 2 章、VPC エンドポイントは第 3 章、AWS KMS は第 9 章で詳しく扱います。</p>

<h3>誰が書き込めるか: IAM</h3>
<p>Kinesis Data Streams や Data Firehose への書き込み、S3 へのアップロードは、すべて IAM で認可されます。プロデューサーにはストリームへの<strong>書き込みだけ</strong>、コンシューマーには<strong>読み取りだけ</strong>を許可する、というように<span class="k">最小権限</span>で分けます。EC2 や Lambda から書き込むときは、アクセスキーを埋め込まずに <span class="k">IAM ロール</span>を使います。</p>

<h3>どの経路で届くか: VPC エンドポイント</h3>
<p>VPC の中のアプリケーションから Kinesis Data Streams や Data Firehose へ送る通信は、<span class="k">インターフェイス VPC エンドポイント</span>（AWS PrivateLink）を作ると、インターネットゲートウェイや NAT ゲートウェイを通らずに AWS のネットワーク内で完結します。S3 への通信には<span class="k">ゲートウェイ VPC エンドポイント</span>も使えます。ゲートウェイ型が用意されているのは S3 と DynamoDB だけです。</p>
<p>外部からの入口では、接続元を絞ります。Transfer Family のサーバーは VPC の中にエンドポイントを置くと、<span class="k">セキュリティグループ</span>で接続元の IP アドレスを取引先のものだけに制限できます（パブリックエンドポイントではセキュリティグループを使えません）。DataSync のエージェントも、VPC エンドポイントを使う構成にすれば、Direct Connect や VPN の上でインターネットを通らずに AWS と通信できます。</p>

<h3>暗号化されているか</h3>
<table>
<thead><tr><th>場所</th><th>転送中</th><th>保管時</th></tr></thead>
<tbody>
<tr><th>Kinesis Data Streams</th><td>HTTPS（TLS）</td><td><span class="k">サーバー側暗号化</span>を有効にすると AWS KMS のキーで暗号化される。AWS マネージドキーかカスタマーマネージドキーを選べる</td></tr>
<tr><th>Data Firehose</th><td>TLS</td><td>サーバー側暗号化を有効にできる。配信先の S3 では SSE-KMS などで暗号化する</td></tr>
<tr><th>AWS Glue・Athena</th><td>TLS</td><td>Data Catalog のメタデータ、ジョブの出力、Athena のクエリ結果をそれぞれ暗号化できる</td></tr>
<tr><th>DataSync</th><td>エージェントと AWS の間は TLS</td><td>転送先のストレージの暗号化設定に従う</td></tr>
<tr><th>Transfer Family</th><td>SFTP と FTPS は暗号化される。<span class="k">FTP は暗号化されない</span></td><td>保存先の S3／EFS の暗号化設定に従う</td></tr>
<tr><th>Snow ファミリー</th><td colspan="2">デバイス上のデータは必ず暗号化される</td></tr>
</tbody>
</table>
<p>「自社で管理する鍵で暗号化する」「鍵の使用を監査する」という要件があれば、AWS KMS の<span class="k">カスタマーマネージドキー</span>を指定します。</p>

<h3>たまったデータを誰に見せるか</h3>
<p>データレイクのデータは多くの部門が使うので、入口だけでなく<strong>読み出す側</strong>の制御も欠かせません。バケットを誤って公開しないように S3 のブロックパブリックアクセス（第 5 章）を有効にしたうえで、分析サービス経由のアクセスは Lake Formation でテーブル・列・行の単位に絞ります。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「VPC から Kinesis へ、インターネットを経由せずプライベートに」→ インターフェイス VPC エンドポイント。NAT ゲートウェイを使う構成は、パブリックなエンドポイントへの接続になる。</li>
<li>「ストリームに保管されるデータを自社管理の鍵で暗号化」→ Kinesis Data Streams のサーバー側暗号化にカスタマーマネージドキーを指定。</li>
<li>「SFTP の接続元を取引先の IP アドレスに限定」→ Transfer Family のエンドポイントを VPC に置き、セキュリティグループで制限。</li>
<li>「部門ごとに見せる列や行を変える」→ Lake Formation。S3 のバケットポリシーや KMS のキーでは列単位の制御はできない。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'Amazon Kinesis Data Streams とは', url: 'https://docs.aws.amazon.com/ja_jp/streams/latest/dev/introduction.html' },
    { title: 'Kinesis Data Streams の用語と概念', url: 'https://docs.aws.amazon.com/ja_jp/streams/latest/dev/key-concepts.html' },
    { title: 'Kinesis Data Streams: データ保持期間の変更', url: 'https://docs.aws.amazon.com/ja_jp/streams/latest/dev/kinesis-extended-retention.html' },
    { title: 'Kinesis Data Streams: 拡張ファンアウトコンシューマー', url: 'https://docs.aws.amazon.com/ja_jp/streams/latest/dev/enhanced-consumers.html' },
    { title: 'Amazon Data Firehose とは', url: 'https://docs.aws.amazon.com/ja_jp/firehose/latest/dev/what-is-this-service.html' },
    { title: 'Amazon Data Firehose: 入力データ形式の変換', url: 'https://docs.aws.amazon.com/ja_jp/firehose/latest/dev/record-format-conversion.html' },
    { title: 'Amazon Data Firehose: バックアップと詳細設定（バッファリングのヒント）', url: 'https://docs.aws.amazon.com/ja_jp/firehose/latest/dev/create-configure-backup.html' },
    { title: 'Amazon Managed Service for Apache Flink とは', url: 'https://docs.aws.amazon.com/ja_jp/managed-flink/latest/java/what-is.html' },
    { title: 'Amazon Kinesis Video Streams とは', url: 'https://docs.aws.amazon.com/ja_jp/kinesisvideostreams/latest/dg/what-is-kinesis-video.html' },
    { title: 'Amazon MSK とは', url: 'https://docs.aws.amazon.com/ja_jp/msk/latest/developerguide/what-is-msk.html' },
    { title: 'Amazon AppFlow とは', url: 'https://docs.aws.amazon.com/ja_jp/appflow/latest/userguide/what-is-appflow.html' },
    { title: 'AWS Glue とは', url: 'https://docs.aws.amazon.com/ja_jp/glue/latest/dg/what-is-glue.html' },
    { title: 'AWS Glue: クローラーを使用した Data Catalog への入力', url: 'https://docs.aws.amazon.com/ja_jp/glue/latest/dg/add-crawler.html' },
    { title: 'AWS Glue: ジョブブックマークを使用した処理済みデータの追跡', url: 'https://docs.aws.amazon.com/ja_jp/glue/latest/dg/monitor-continuations.html' },
    { title: 'AWS Lake Formation とは', url: 'https://docs.aws.amazon.com/ja_jp/lake-formation/latest/dg/what-is-lake-formation.html' },
    { title: 'Lake Formation のデータフィルタリングとセルレベルのセキュリティ', url: 'https://docs.aws.amazon.com/ja_jp/lake-formation/latest/dg/data-filtering.html' },
    { title: 'Amazon Athena とは', url: 'https://docs.aws.amazon.com/ja_jp/athena/latest/ug/what-is.html' },
    { title: 'Athena: データのパーティション化', url: 'https://docs.aws.amazon.com/ja_jp/athena/latest/ug/partitions.html' },
    { title: 'Athena: 列指向ストレージ形式を使用する', url: 'https://docs.aws.amazon.com/ja_jp/athena/latest/ug/columnar-storage.html' },
    { title: 'Athena: クエリごと・ワークグループごとのデータ使用量の制御', url: 'https://docs.aws.amazon.com/ja_jp/athena/latest/ug/workgroups-setting-control-limits-cloudwatch.html' },
    { title: 'Amazon EMR とは', url: 'https://docs.aws.amazon.com/ja_jp/emr/latest/ManagementGuide/emr-what-is-emr.html' },
    { title: 'Amazon EMR: インスタンスタイプの設定とスポットインスタンスのベストプラクティス', url: 'https://docs.aws.amazon.com/ja_jp/emr/latest/ManagementGuide/emr-plan-instances-guidelines.html' },
    { title: 'Amazon OpenSearch Service とは', url: 'https://docs.aws.amazon.com/ja_jp/opensearch-service/latest/developerguide/what-is.html' },
    { title: 'AWS Quick とは（試験ガイドの表記は Amazon Quick、旧称 Amazon QuickSight）', url: 'https://docs.aws.amazon.com/ja_jp/quicksight/latest/user/welcome.html' },
    { title: 'AWS Data Exchange とは', url: 'https://docs.aws.amazon.com/ja_jp/data-exchange/latest/userguide/what-is.html' },
    { title: 'AWS Data Pipeline からのワークロードの移行', url: 'https://docs.aws.amazon.com/ja_jp/datapipeline/latest/DeveloperGuide/migration.html' },
    { title: 'AWS Application Discovery Service とは', url: 'https://docs.aws.amazon.com/ja_jp/application-discovery/latest/userguide/what-is-appdiscovery.html' },
    { title: 'AWS Transform MGN（AWS Application Migration Service）とは（英語）', url: 'https://docs.aws.amazon.com/mgn/latest/ug/what-is-application-migration-service.html' },
    { title: 'AWS Database Migration Service とは', url: 'https://docs.aws.amazon.com/ja_jp/dms/latest/userguide/Welcome.html' },
    { title: 'AWS DMS: 継続的なレプリケーション（CDC）のタスク', url: 'https://docs.aws.amazon.com/ja_jp/dms/latest/userguide/CHAP_Task.CDC.html' },
    { title: 'AWS Schema Conversion Tool とは', url: 'https://docs.aws.amazon.com/ja_jp/SchemaConversionTool/latest/userguide/CHAP_Welcome.html' },
    { title: 'DMS Schema Conversion によるスキーマの変換', url: 'https://docs.aws.amazon.com/ja_jp/dms/latest/userguide/CHAP_SchemaConversion.html' },
    { title: 'AWS DataSync とは', url: 'https://docs.aws.amazon.com/ja_jp/datasync/latest/userguide/what-is-datasync.html' },
    { title: 'AWS DataSync: タスクのスケジュール', url: 'https://docs.aws.amazon.com/ja_jp/datasync/latest/userguide/task-scheduling.html' },
    { title: 'AWS DataSync: データ整合性の検証', url: 'https://docs.aws.amazon.com/ja_jp/datasync/latest/userguide/configure-data-verification-options.html' },
    { title: 'AWS Transfer Family とは', url: 'https://docs.aws.amazon.com/ja_jp/transfer/latest/userguide/what-is-aws-transfer-family.html' },
    { title: 'AWS Transfer Family: VPC 内にサーバーを作成する', url: 'https://docs.aws.amazon.com/ja_jp/transfer/latest/userguide/create-server-in-vpc.html' },
    { title: 'AWS Snowball Edge とは', url: 'https://docs.aws.amazon.com/ja_jp/snowball/latest/developer-guide/whatisedge.html' },
    { title: 'AWS Snowball Edge の提供状況の変更', url: 'https://docs.aws.amazon.com/ja_jp/snowball/latest/developer-guide/snowball-edge-availability-change.html' },
    { title: 'AWS Snowball（製品ページ。サポート終了の告知、英語）', url: 'https://aws.amazon.com/snowball/' },
    { title: 'Kinesis Data Streams: インターフェイス VPC エンドポイントの使用', url: 'https://docs.aws.amazon.com/ja_jp/streams/latest/dev/vpc.html' },
    { title: 'Kinesis Data Streams のサーバー側暗号化とは', url: 'https://docs.aws.amazon.com/ja_jp/streams/latest/dev/what-is-sse.html' },
    { title: 'Amazon Comprehend とは', url: 'https://docs.aws.amazon.com/ja_jp/comprehend/latest/dg/what-is.html' },
    { title: 'Amazon Transcribe とは', url: 'https://docs.aws.amazon.com/ja_jp/transcribe/latest/dg/what-is.html' },
    { title: 'Amazon SageMaker AI とは', url: 'https://docs.aws.amazon.com/ja_jp/sagemaker/latest/dg/whatis.html' }
  ],
  questions: [
    {
      id: 'c11-q01',
      domain: 1,
      type: 'single',
      text: 'ある小売企業は、Amazon S3 のデータレイクに顧客の購買データを Parquet 形式で保存し、AWS Glue Data Catalog にテーブルとして登録しています。マーケティング部門のアナリストは Amazon Athena でこのテーブルを分析しますが、氏名とメールアドレスの列は見せてはいけません。データを複製せず、権限を一元的に管理したいと考えています。最も少ない運用負荷でこの要件を満たす解決策はどれですか。',
      choices: [
        'AWS Lake Formation で、氏名とメールアドレスを除いた列だけを対象にした権限を、アナリストに付与する',
        'S3 のバケットポリシーで、アナリストの IAM ロールに対して個人情報を含むオブジェクトへのアクセスを拒否する',
        'AWS Glue の ETL ジョブで 2 つの列を取り除いたデータを別のバケットに毎日出力し、アナリストにはそのバケットだけを許可する',
        '購買データのオブジェクトを AWS KMS のカスタマーマネージドキーで暗号化し、アナリストにはキーの使用を許可しない'
      ],
      answer: [0],
      explanation: '決め手は「列の単位で見せない」「データを複製しない」「権限を一元管理する」です。Lake Formation は Data Catalog のテーブルに対して列レベルの権限を付与でき、その権限は Athena などの統合されたサービスからのアクセスに適用されます。',
      choiceNotes: [
        '正解。Lake Formation の列レベルの権限（データフィルター）を使えば、同じテーブルのまま、アナリストには許可した列だけが見えるようになります。',
        'バケットポリシーが制御できるのはバケット・プレフィックス・オブジェクトの単位です。1 つの Parquet ファイルにすべての列が入っているので、列の単位では制限できません。',
        '列を除いたデータを作れば要件は満たせますが、データが複製され、ジョブの運用と 2 か所の権限管理が必要になります。',
        'KMS による暗号化はオブジェクト全体が対象です。キーを使えないアナリストは、見せてよい列も含めてテーブル全体を読めなくなります。'
      ],
      ref: { title: 'Lake Formation のデータフィルタリングとセルレベルのセキュリティ', url: 'https://docs.aws.amazon.com/ja_jp/lake-formation/latest/dg/data-filtering.html' }
    },
    {
      id: 'c11-q02',
      domain: 1,
      type: 'multi',
      text: 'ある金融機関は、プライベートサブネットの Amazon EC2 インスタンスで動くアプリケーションから、取引イベントを Amazon Kinesis Data Streams に送信します。セキュリティ要件として、VPC からストリームへの通信はインターネットゲートウェイを通さずにプライベートな接続で行い、ストリームに保管されるデータは自社で管理する鍵で暗号化しなければなりません。この要件を満たすために必要な対応の組み合わせはどれですか。（2つ選択）',
      choices: [
        'Kinesis Data Streams 用のインターフェイス VPC エンドポイントを VPC に作成する',
        'パブリックサブネットに NAT ゲートウェイを配置し、プライベートサブネットからの通信を経由させる',
        'ストリームのサーバー側暗号化を有効にし、AWS KMS のカスタマーマネージドキーを指定する',
        'ストリームのサーバー側暗号化を有効にし、Kinesis 用の AWS マネージドキーを指定する',
        'Amazon S3 用のゲートウェイ VPC エンドポイントを VPC に作成する'
      ],
      answer: [0, 2],
      explanation: '経路の要件はインターフェイス VPC エンドポイント（AWS PrivateLink）で、保管時の暗号化と鍵の管理の要件はサーバー側暗号化にカスタマーマネージドキーを指定することで満たせます。',
      choiceNotes: [
        '正解。インターフェイス VPC エンドポイントを使うと、インターネットゲートウェイや NAT ゲートウェイなしで、VPC から Kinesis Data Streams へプライベートに接続できます。',
        'NAT ゲートウェイからの通信は、インターネットゲートウェイを通って Kinesis のパブリックなエンドポイントへ向かいます。プライベートな接続という要件に合いません。',
        '正解。サーバー側暗号化を有効にすると、レコードはストリームに保管される前に KMS のキーで暗号化されます。カスタマーマネージドキーなら鍵を自社で管理できます。',
        '保管時の暗号化はされますが、AWS マネージドキーは AWS が管理する鍵で、自社で管理する鍵という要件を満たしません。',
        'ゲートウェイ VPC エンドポイントは S3 と DynamoDB 向けの通信に使うもので、Kinesis Data Streams への通信経路にはなりません。'
      ],
      ref: { title: 'Kinesis Data Streams: インターフェイス VPC エンドポイントの使用', url: 'https://docs.aws.amazon.com/ja_jp/streams/latest/dev/vpc.html' }
    },
    {
      id: 'c11-q03',
      domain: 2,
      type: 'single',
      text: 'ある物流会社は、約 200 社の取引先から SFTP で出荷データのファイルを受け取っています。現在はオンプレミスの SFTP サーバー 1 台で運用しており、障害のたびに受信が止まります。受け取ったファイルは Amazon S3 に保存して分析に使う計画です。取引先が使っている SFTP クライアントや手順を変えずに、可用性を高め、サーバーの運用をなくしたいと考えています。最も適切な解決策はどれですか。',
      choices: [
        'AWS Transfer Family で SFTP 対応のサーバーを作成し、保存先に S3 バケットを指定する',
        '複数のアベイラビリティーゾーンの Amazon EC2 インスタンスに SFTP サーバーを構築し、受信したファイルを定期的に S3 へコピーする',
        'AWS DataSync のタスクを作成し、オンプレミスの SFTP サーバーが受信したファイルを S3 へ定期的に転送する',
        '取引先ごとに S3 の署名付き URL を発行し、HTTPS でファイルをアップロードしてもらう'
      ],
      answer: [0],
      explanation: '決め手は「取引先側を変えない（SFTP のまま）」「サーバーの運用をなくす」「保存先は S3」です。Transfer Family は SFTP のエンドポイントをフルマネージドで提供し、受け取ったファイルを直接 S3 に保存します。',
      choiceNotes: [
        '正解。取引先は従来どおり SFTP で接続でき、サーバーの構築・パッチ適用・冗長化は AWS が受け持ちます。ファイルは S3 に直接保存されます。',
        '可用性は高められますが、SFTP サーバーの構築、パッチ適用、S3 へのコピー処理の運用が残り、サーバーの運用をなくすという要件に合いません。',
        'DataSync はストレージ間のコピーを行うサービスで、取引先が接続する SFTP の受け口にはなりません。1 台の SFTP サーバーが単一障害点である状態も変わりません。',
        'S3 に直接保存できますが、取引先は SFTP クライアントを使えなくなり、クライアントや手順を変えないという要件に合いません。'
      ],
      ref: { title: 'AWS Transfer Family とは', url: 'https://docs.aws.amazon.com/ja_jp/transfer/latest/userguide/what-is-aws-transfer-family.html' }
    },
    {
      id: 'c11-q04',
      domain: 2,
      type: 'multi',
      text: 'あるコールセンターは、顧客との通話の録音ファイルを Amazon S3 に保存しています。通話の内容を文字に起こし、その文章から顧客が不満を感じている通話を自動で見つけたいと考えています。社内に機械学習の専門家はおらず、モデルの学習やサーバーの管理は行いたくありません。この要件を満たすために組み合わせるサービスの使い方はどれですか。（2つ選択）',
      choices: [
        'Amazon Transcribe で、録音ファイルの音声をテキストに変換する',
        'Amazon Polly で、録音ファイルの音声をテキストに変換する',
        'Amazon Comprehend で、テキストの感情を分析する',
        'Amazon Textract で、録音ファイルからテキストを抽出する',
        'Amazon SageMaker AI で、感情を判定する独自のモデルを学習してデプロイする'
      ],
      answer: [0, 2],
      explanation: '音声をテキストにするのは Transcribe、テキストの感情を分析するのは Comprehend です。どちらも学習済みのモデルを API として使うサービスで、機械学習の専門知識やモデルの管理は要りません。',
      choiceNotes: [
        '正解。Transcribe は音声をテキストに変換する自動音声認識のサービスで、S3 にある音声ファイルを文字に起こせます。',
        'Polly はテキストを音声に変換するサービスで、向きが逆です。音声の文字起こしはできません。',
        '正解。Comprehend は自然言語処理のサービスで、テキストから感情（肯定的・否定的など）やキーフレーズを取り出せます。',
        'Textract はスキャンした文書の画像から文字や表を抽出するサービスです。音声ファイルは対象ではありません。',
        '独自のモデルを作れば実現できますが、学習用データの準備やモデルの学習・運用が必要になり、専門家がいない・モデルを管理したくないという要件に合いません。'
      ],
      ref: { title: 'Amazon Transcribe とは', url: 'https://docs.aws.amazon.com/ja_jp/transcribe/latest/dg/what-is.html' }
    },
    {
      id: 'c11-q05',
      domain: 3,
      type: 'single',
      text: 'ある動画配信サービスでは、視聴イベントが毎秒数万件発生します。このイベントを、レコメンド、不正視聴の検知、課金集計の 3 つのアプリケーションがそれぞれ独立に、発生から数秒以内に処理する必要があります。また、アプリケーションに不具合が見つかった場合は、修正後に過去 7 日分のイベントを読み直して再処理できなければなりません。この要件を満たす取り込みの構成はどれですか。',
      choices: [
        'Amazon Kinesis Data Streams にイベントを送信し、データ保持期間を 7 日に延長して、3 つのアプリケーションをそれぞれコンシューマーにする',
        'Amazon Kinesis Data Streams にイベントを送信し、データ保持期間はデフォルトのままで、3 つのアプリケーションをそれぞれコンシューマーにする',
        'Amazon SQS の標準キューを 1 つ作成してイベントを送信し、3 つのアプリケーションが同じキューからメッセージを取り出す',
        'Amazon SNS の標準トピックにイベントを発行し、アプリケーションごとに用意した Amazon SQS キューをサブスクライブさせる'
      ],
      answer: [0],
      explanation: '決め手は「複数のアプリケーションが同じイベントを独立に読む」ことと「過去 7 日分を読み直せる」ことです。Kinesis Data Streams はレコードを読まれたあとも保持し、保持期間を延長すればその範囲で再処理できます。',
      choiceNotes: [
        '正解。レコードは保持期間中ストリームに残るので、3 つのアプリケーションが別々に読め、保持期間を 7 日にすれば過去 7 日分を読み直せます。',
        '複数のアプリケーションが独立に読める点は満たしますが、デフォルトの保持期間は 24 時間なので、7 日前までさかのぼって再処理することはできません。',
        '1 つのキューのメッセージは、どれか 1 つのコンシューマーが処理すると削除されます。3 つのアプリケーションすべてが全イベントを受け取ることはできず、再処理もできません。',
        '各アプリケーションにイベントのコピーを配ることはできますが、標準トピックは配信したメッセージを保管せず、キューのメッセージも処理後に削除されるため、過去 7 日分を読み直すことはできません。'
      ],
      ref: { title: 'Kinesis Data Streams: データ保持期間の変更', url: 'https://docs.aws.amazon.com/ja_jp/streams/latest/dev/kinesis-extended-retention.html' }
    },
    {
      id: 'c11-q06',
      domain: 3,
      type: 'single',
      text: 'ある企業は、数千台の Web サーバーが出力する JSON 形式のアクセスログを Amazon S3 のデータレイクに集約し、Amazon Athena で分析しています。ログは発生から 5 分以内に S3 に届けばよく、分析を速くするために Apache Parquet 形式で保存したいと考えています。取り込みのためのサーバーやコンシューマーアプリケーションは管理したくありません。最も運用負荷の小さい解決策はどれですか。',
      choices: [
        'Amazon Data Firehose にログを送信し、レコード形式の変換を有効にして Parquet 形式で S3 に配信する',
        'Amazon Kinesis Data Streams にログを送信し、Amazon EC2 上のコンシューマーアプリケーションで Parquet 形式に変換して S3 に書き込む',
        'Amazon MSK のクラスターにログを送信し、Amazon EC2 上のコンシューマーアプリケーションで Parquet 形式に変換して S3 に書き込む',
        '各サーバーから 1 時間ごとにログを S3 へアップロードし、AWS Glue の ETL ジョブで 1 日 1 回 Parquet 形式に変換する'
      ],
      answer: [0],
      explanation: '決め手は「数分以内でよい（ニアリアルタイム）」「S3 に Parquet で保存」「サーバーもコンシューマーも管理しない」です。Data Firehose は S3 への配信をフルマネージドで行い、JSON を Parquet に変換する機能を備えています。',
      choiceNotes: [
        '正解。Firehose はバッファした JSON のレコードを Parquet に変換して S3 に配信できます。バッファする時間は設定で短くできるので、5 分以内という要件を満たせます。',
        '要件は満たせますが、コンシューマーアプリケーションの開発と EC2 インスタンスの運用が必要になり、運用負荷が最小ではありません。',
        'Kafka のクラスターとコンシューマーアプリケーションの両方を管理することになります。Kafka との互換性が要件にないので、選ぶ理由がありません。',
        'アップロードが 1 時間ごと、変換が 1 日 1 回では、発生から 5 分以内に S3 に届くという要件を満たしません。'
      ],
      ref: { title: 'Amazon Data Firehose: 入力データ形式の変換', url: 'https://docs.aws.amazon.com/ja_jp/firehose/latest/dev/record-format-conversion.html' }
    },
    {
      id: 'c11-q07',
      domain: 3,
      type: 'single',
      text: 'ある決済サービス企業は、決済イベントを Amazon Kinesis Data Streams に取り込んでいます。カードごとに直近 1 分間の決済回数と合計金額をストリーム上で継続的に集計し、しきい値を超えた場合は数秒以内に検知したいと考えています。処理基盤のサーバーやクラスターの管理は避けたいと考えています。最も適切な解決策はどれですか。',
      choices: [
        'Amazon Managed Service for Apache Flink のアプリケーションでストリームを読み取り、時間の枠で区切って集計する',
        'Amazon Data Firehose でイベントを Amazon S3 に配信し、Amazon Athena のクエリを 1 分ごとに実行して集計する',
        'Amazon EMR のクラスターを常時稼働させ、Spark のストリーム処理のジョブでストリームを集計する',
        'AWS Glue の ETL ジョブを 1 時間ごとにスケジュール実行し、集計結果を Amazon S3 に出力する'
      ],
      answer: [0],
      explanation: '決め手は「ストリーム上で時間枠ごとに継続的に集計」「数秒以内に検知」「サーバーを管理しない」です。Managed Service for Apache Flink は、Kinesis Data Streams を入力にしたストリーム処理をマネージドな基盤で実行します。',
      choiceNotes: [
        '正解。Apache Flink はデータが流れている間に時間枠ごとの集計を行えます。実行基盤の確保やスケーリングは AWS が受け持ちます。',
        'S3 に配信してから 1 分ごとにクエリを実行する方式では、検知までに少なくとも 1 分前後の遅れが生じ、数秒以内という要件を満たしません。',
        'ストリームの集計はできますが、クラスターを常時稼働させて管理する必要があり、サーバーやクラスターの管理を避けたいという要件に合いません。',
        '1 時間ごとのバッチ処理では、直近 1 分間の集計も数秒以内の検知もできません。'
      ],
      ref: { title: 'Amazon Managed Service for Apache Flink とは', url: 'https://docs.aws.amazon.com/ja_jp/managed-flink/latest/java/what-is.html' }
    },
    {
      id: 'c11-q08',
      domain: 3,
      type: 'single',
      text: 'ある企業は、オンプレミスの Apache Kafka クラスターを中心にしたデータ連携基盤を運用しています。数十のアプリケーションが Kafka のクライアントライブラリでメッセージを送受信しています。AWS への移行にあたり、アプリケーションのコードを変更せずに、ブローカーの構築やパッチ適用の作業を減らしたいと考えています。最も適切な移行先はどれですか。',
      choices: [
        'Amazon MSK のクラスターを作成し、アプリケーションの接続先を切り替える',
        'Amazon Kinesis Data Streams のストリームを作成し、アプリケーションを Kinesis の API を使うように修正する',
        '複数のアベイラビリティーゾーンの Amazon EC2 インスタンスに Apache Kafka をインストールし、アプリケーションの接続先を切り替える',
        'Amazon MQ のブローカーを作成し、アプリケーションの接続先を切り替える'
      ],
      answer: [0],
      explanation: '決め手は「Kafka のアプリケーションをコードの変更なしで」「ブローカーの運用を減らす」です。Amazon MSK はオープンソースの Apache Kafka そのものをマネージドで動かすので、既存の Kafka 向けアプリケーションがそのまま使えます。',
      choiceNotes: [
        '正解。MSK では Apache Kafka がそのまま動くので、既存のクライアントは接続先を変えるだけで使えます。ブローカーの構築や障害時の復旧は AWS が受け持ちます。',
        'Kinesis Data Streams は Kafka とは別の API を持つサービスです。すべてのアプリケーションの修正が必要になり、コードを変更しないという要件に合いません。',
        'コードの変更は不要ですが、ブローカーの構築、パッチ適用、障害対応を自社で続けることになり、運用作業が減りません。',
        'Amazon MQ は Apache ActiveMQ と RabbitMQ 向けのマネージドなメッセージブローカーです。Kafka のクライアントはそのままでは接続できません。'
      ],
      ref: { title: 'Amazon MSK とは', url: 'https://docs.aws.amazon.com/ja_jp/msk/latest/developerguide/what-is-msk.html' }
    },
    {
      id: 'c11-q09',
      domain: 3,
      type: 'multi',
      text: 'ある製造業の企業は、工場の各システムが出力する CSV ファイルを毎日 Amazon S3 のバケットに保存しています。データ分析チームは Amazon Athena でこのデータを分析していますが、クエリが遅く、新しい種類のファイルが増えるたびにテーブル定義を手作業で作成しています。サーバーを管理せずに、テーブル定義の作成を自動化し、クエリに適した形式へデータを変換したいと考えています。どの対応を組み合わせればよいですか。（2つ選択）',
      choices: [
        'AWS Glue のクローラーをスケジュール実行し、スキーマを推定して AWS Glue Data Catalog にテーブルを登録する',
        'AWS Glue の ETL ジョブで、CSV ファイルを Apache Parquet 形式に変換して S3 に出力する',
        'AWS DataSync のタスクで、CSV ファイルを別の S3 バケットへ定期的にコピーする',
        'Amazon EMR のクラスターを常時稼働させ、管理者が Hive のテーブル定義を作成する',
        'AWS Lake Formation で、データ分析チームにテーブルの列レベルの権限を付与する'
      ],
      answer: [0, 1],
      explanation: 'テーブル定義の自動化は Glue のクローラー、クエリに適した列指向フォーマットへの変換は Glue の ETL ジョブで実現できます。どちらもサーバーレスで、Athena は Data Catalog のテーブル定義をそのまま使えます。',
      choiceNotes: [
        '正解。クローラーは S3 のデータを走査してスキーマを推定し、Data Catalog にテーブルを作成・更新します。手作業でのテーブル定義が不要になります。',
        '正解。Parquet は列指向フォーマットなので、Athena は必要な列だけを読めるようになり、クエリが速くなります。Glue の ETL ジョブはサーバーレスで実行されます。',
        'DataSync はデータをそのままコピーするサービスで、形式の変換もテーブル定義の作成も行いません。',
        'クラスターの管理が必要になり、テーブル定義も手作業のままです。サーバーを管理しない、定義を自動化するという要件に合いません。',
        'Lake Formation は誰にどのデータを見せるかという権限を管理するサービスです。テーブル定義の自動作成や形式の変換は行いません。'
      ],
      ref: { title: 'AWS Glue: クローラーを使用した Data Catalog への入力', url: 'https://docs.aws.amazon.com/ja_jp/glue/latest/dg/add-crawler.html' }
    },
    {
      id: 'c11-q10',
      domain: 3,
      type: 'multi',
      text: 'ある企業は、売上データを Parquet 形式で Amazon S3 のデータレイクに保存し、AWS Glue Data Catalog にテーブルを登録しています。アナリストは、データを S3 に置いたまま、標準 SQL で随時クエリを実行したいと考えています。経営層は、同じデータをブラウザ上の対話的なダッシュボードで確認したいと考えています。どちらも、サーバーやクラスターを管理せずに実現する必要があります。どのサービスを組み合わせればよいですか。（2つ選択）',
      choices: [
        'Amazon Athena で、Data Catalog のテーブルに対して SQL クエリを実行する',
        'Amazon Quick で、Athena をデータソースにしたダッシュボードを作成する',
        'Amazon EMR のクラスターを作成し、Hive でクエリを実行する',
        'プロビジョニングした Amazon Redshift クラスターにデータをロードし、SQL クライアントから接続する',
        'Amazon OpenSearch Service のドメインにデータを取り込み、OpenSearch Dashboards で可視化する'
      ],
      answer: [0, 1],
      explanation: 'S3 のデータにサーバーレスで SQL を実行するのは Athena、ブラウザで見る対話的なダッシュボードは Amazon Quick です。Quick は Athena をデータソースにできるので、データを S3 に置いたまま可視化までつなげられます。',
      choiceNotes: [
        '正解。Athena はサーバーレスで、Data Catalog のテーブル定義を使って S3 上のデータに直接 SQL を実行できます。',
        '正解。Amazon Quick（旧称 Amazon QuickSight）はサーバーレスの BI サービスで、Athena を通じて S3 のデータをダッシュボードにできます。',
        'SQL でのクエリはできますが、クラスターの作成と管理が必要で、クラスターを管理しないという要件に合いません。',
        'データを S3 から Redshift へロードすることになり、クラスターの管理も必要です。データを S3 に置いたまま、管理なしでという要件に合いません。',
        'OpenSearch Service は全文検索やログ分析向けのサービスです。ドメインへの取り込みと管理が必要で、S3 に置いたまま標準 SQL で分析するという用途に合いません。'
      ],
      ref: { title: 'Amazon Athena とは', url: 'https://docs.aws.amazon.com/ja_jp/athena/latest/ug/what-is.html' }
    },
    {
      id: 'c11-q11',
      domain: 3,
      type: 'single',
      text: 'ある研究機関は、オンプレミスの NFS ファイルサーバーにある 30 TB の研究データを Amazon EFS に移行します。オンプレミスと AWS は 1 Gbps の AWS Direct Connect で接続されています。移行期間の 1 か月間はオンプレミス側でもファイルが更新されるため、変更分を毎日 AWS 側へ反映し、転送したデータの整合性を検証する必要があります。最も運用負荷の小さい解決策はどれですか。',
      choices: [
        'AWS DataSync のエージェントをオンプレミスに配置し、NFS から EFS へ転送するタスクを毎日のスケジュールで実行する',
        'AWS Snow ファミリーのデバイスを取り寄せて研究データをコピーし、AWS へ返送する',
        'AWS Transfer Family で保存先を EFS にした SFTP 対応のサーバーを作成し、自作のスクリプトでファイルをアップロードする',
        'EFS をマウントした Amazon EC2 インスタンスを用意し、rsync を毎日実行するスクリプトを作成して運用する'
      ],
      answer: [0],
      explanation: '決め手は「NFS から EFS へ」「毎日の変更分の反映」「整合性の検証」「運用負荷が小さい」です。DataSync は増分転送、スケジュール実行、チェックサムによる検証を標準で備えています。30 TB は 1 Gbps の回線なら数日で転送できる量です。',
      choiceNotes: [
        '正解。DataSync のエージェントが NFS からデータを読み取り、変更分だけを定期的に EFS へ転送します。転送元と転送先のチェックサムの比較も自動で行われます。',
        'オフライン転送は一度きりの大量転送のための手段で、毎日の変更分を反映できません。1 Gbps の回線があるので、オンラインで十分に間に合います。',
        'Transfer Family は相手が SFTP などで接続してくるための受け口です。変更分の検出や整合性の検証を行うスクリプトを自作して運用する必要があります。',
        '技術的には可能ですが、スクリプトの作成、失敗時の再実行、検証、インスタンスの管理を自社で行うことになり、運用負荷が大きくなります。'
      ],
      ref: { title: 'AWS DataSync とは', url: 'https://docs.aws.amazon.com/ja_jp/datasync/latest/userguide/what-is-datasync.html' }
    },
    {
      id: 'c11-q12',
      domain: 3,
      type: 'single',
      text: 'ある企業は、オンプレミスの Oracle データベース（2 TB）を Amazon Aurora PostgreSQL に移行します。このデータベースは 24 時間稼働の受注システムが使っており、移行のための停止時間は切り替え時の数分間しか認められていません。ストアドプロシージャなどのデータベースのコードも、移行先で使えるようにする必要があります。最も適切な移行方法はどれですか。',
      choices: [
        'AWS Schema Conversion Tool でスキーマとコードを変換し、AWS DMS のフルロードと継続的なレプリケーション（CDC）でデータを移行する',
        'AWS DMS のフルロードのみのタスクで、受注システムを動かしたままデータをコピーし、完了後に接続先を切り替える',
        'AWS Application Migration Service でデータベースサーバーを継続的にレプリケートし、カットオーバーする',
        'Oracle のエクスポート機能でダンプファイルを作成し、AWS DataSync で AWS へ転送して Aurora PostgreSQL にインポートする'
      ],
      answer: [0],
      explanation: 'エンジンが変わる異種の移行なので、スキーマとコードの変換（AWS SCT または DMS Schema Conversion）が必要です。データは DMS のフルロードと CDC で移行元を動かしたまま同期し、最後の切り替えの間だけ停止します。',
      choiceNotes: [
        '正解。SCT がスキーマとストアドプロシージャなどを PostgreSQL 向けに変換し、DMS がフルロードと CDC でデータを同期し続けるので、停止時間は切り替えの間だけで済みます。',
        'フルロードのみでは、コピーしている間に発生した変更が移行先に反映されません。DMS のデータ移行はストアドプロシージャなどのコードの変換も行いません。',
        'Application Migration Service はサーバーをそのまま EC2 へ移すリホストのサービスです。データベースエンジンは Oracle のままで、Aurora PostgreSQL にはなりません。',
        'Oracle のダンプファイルは PostgreSQL にそのままインポートできません。エクスポートからインポートまでの間は更新を止める必要があり、停止時間も長くなります。'
      ],
      ref: { title: 'AWS Database Migration Service とは', url: 'https://docs.aws.amazon.com/ja_jp/dms/latest/userguide/Welcome.html' }
    },
    {
      id: 'c11-q13',
      domain: 4,
      type: 'single',
      text: 'ある企業は、アプリケーションログを CSV 形式で Amazon S3 に保存し、Amazon Athena で分析しています。ログは 3 年分で 40 TB あり、日付による区別なく 1 つのプレフィックスに保存されています。ほとんどのクエリは直近 1 週間のデータから数個の列だけを集計するものですが、毎回テーブル全体がスキャンされ、Athena の料金が増え続けています。クエリの料金を最も大きく削減できる方法はどれですか。',
      choices: [
        'ログを日付でパーティション分割した Apache Parquet 形式に変換し、クエリで日付の条件を指定する',
        'ログのオブジェクトを、より保存料金の安い S3 のストレージクラスへ移行する',
        'Athena のワークグループで、1 クエリあたりのスキャン量の上限を設定する',
        'ログを GZIP で圧縮した CSV 形式に変換し、これまでと同じ 1 つのプレフィックスに保存する'
      ],
      answer: [0],
      explanation: 'Athena の料金はクエリがスキャンしたデータ量で決まります。日付でパーティション分割すれば直近 1 週間分だけが読まれ、列指向の Parquet にすれば必要な列だけが読まれるので、スキャン量が大幅に減ります。',
      choiceNotes: [
        '正解。パーティションによって 3 年分のうち 1 週間分だけ、Parquet によってそのうち必要な列だけが読まれるようになり、スキャン量と料金が大きく下がります。',
        'ストレージクラスを変えると保存の料金は下がりますが、クエリがスキャンするデータ量は変わらないので、Athena の料金は減りません。',
        '上限を超えたクエリがキャンセルされるだけで、必要なクエリが実行できなくなります。想定外の高額なクエリを防ぐ仕組みであり、普段のクエリのスキャン量は減りません。',
        '圧縮した分だけスキャン量は減りますが、毎回 3 年分の全ファイル・全列を読むことは変わりません。パーティションと列指向フォーマットを使う場合ほどの削減にはなりません。'
      ],
      ref: { title: 'Athena: データのパーティション化', url: 'https://docs.aws.amazon.com/ja_jp/athena/latest/ug/partitions.html' }
    },
    {
      id: 'c11-q14',
      domain: 4,
      type: 'single',
      text: 'ある企業は、Amazon EMR のクラスターで毎晩 1 回、約 3 時間の Spark のバッチジョブを実行しています。入力データと出力データは Amazon S3 にあります。現在はオンデマンドインスタンスで構成したクラスターを 24 時間稼働させており、ジョブ以外の時間は使われていません。ジョブの一部がやり直しになることは許容できますが、実行中にクラスター全体が終了する事態は避けたいと考えています。最もコスト効率の高い構成はどれですか。',
      choices: [
        'ジョブの実行時だけクラスターを起動して完了後に終了し、プライマリノードとコアノードはオンデマンド、タスクノードはスポットインスタンスにする',
        'ジョブの実行時だけクラスターを起動して完了後に終了し、プライマリノードを含むすべてのノードをスポットインスタンスにする',
        'クラスターを 24 時間稼働させたまま、すべてのノードの分のリザーブドインスタンスを購入する',
        'クラスターを 24 時間稼働させたまま、タスクノードだけをスポットインスタンスに変更する'
      ],
      answer: [0],
      explanation: 'データが S3 にあるので、クラスターはジョブのときだけ起動すれば済みます。さらに、データを持たないタスクノードをスポットインスタンスにすると、クラスター全体を失うリスクを避けながら費用を下げられます。',
      choiceNotes: [
        '正解。稼働時間を 1 日 3 時間程度に減らせます。タスクノードは中断されてもデータが失われず、クラスターへの影響が小さいので、スポットインスタンスに適しています。',
        '費用は最も下がりますが、プライマリノードが中断されるとクラスター全体が終了します。クラスター全体の終了を避けたいという要件に合いません。',
        '割引は受けられますが、使われていない 1 日 21 時間分のインスタンスにも料金を払い続けることになります。',
        'タスクノードの費用は下がりますが、ジョブ以外の時間もクラスターを動かし続けるので、実行時だけ起動する構成より高くなります。'
      ],
      ref: { title: 'Amazon EMR: インスタンスタイプの設定とスポットインスタンスのベストプラクティス', url: 'https://docs.aws.amazon.com/ja_jp/emr/latest/ManagementGuide/emr-plan-instances-guidelines.html' }
    },
    {
      id: 'c11-q15',
      domain: 4,
      type: 'single',
      text: 'ある映像制作会社は、オンプレミスの NAS にある 150 TB の映像素材を Amazon S3 に移行します。データセンターの契約が終了するため、3 か月以内に移行を完了しなければなりません。インターネット回線は 100 Mbps で、業務でも使っているため、移行に使えるのはその半分程度です。移行は一度きりで、完了後にこの拠点から大量のデータを送る予定はありません。期限内に、最もコスト効率よく移行できる方法はどれですか。',
      choices: [
        'AWS Snow ファミリーのデバイス（Snowball Edge Storage Optimized）を取り寄せ、映像素材をコピーして AWS へ返送する',
        'AWS DataSync のエージェントをオンプレミスに配置し、既存のインターネット回線で S3 へ転送する',
        '10 Gbps の AWS Direct Connect の専用接続を新たに契約し、AWS DataSync で S3 へ転送する',
        'S3 Transfer Acceleration を有効にし、既存のインターネット回線からマルチパートアップロードで転送する'
      ],
      answer: [0],
      explanation: '150 TB を 100 Mbps で送ると、回線をすべて使えても約 139 日、半分しか使えなければその倍かかり、3 か月の期限に収まりません。回線では間に合わない一度きりの大量転送は、デバイスを使うオフライン転送が適しています。なお、Snow ファミリーは試験ガイドの範囲に含まれますが、現在は新規の利用者の受け付けを終了しており、商用リージョンでのサポート終了（2026 年 12 月 31 日）も告知されています。実務では DataSync などの代わりの手段を検討してください。',
      choiceNotes: [
        '正解。Snowball Edge Storage Optimized は 1 台で 210 TB を保存でき、回線の帯域に関係なくデータを運べます。デバイスの手配、コピー、配送に数週間かかっても、3 か月の期限に収まります。',
        'DataSync は効率よく転送しますが、回線の帯域を超える速度は出せません。100 Mbps をすべて使えても約 139 日かかり、期限に間に合いません。',
        '帯域は足りるようになりますが、専用線は開通までに時間がかかり、一度きりの移行のために高額な回線費用が発生します。最もコスト効率がよい方法ではありません。',
        'Transfer Acceleration は AWS までの経路を最適化する機能で、拠点の回線の帯域は増えません。ボトルネックは 100 Mbps の回線なので、期限に間に合いません。'
      ],
      ref: { title: 'AWS Snowball Edge とは', url: 'https://docs.aws.amazon.com/ja_jp/snowball/latest/developer-guide/whatisedge.html' }
    }
  ]
});
