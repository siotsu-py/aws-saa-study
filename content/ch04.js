SAA.register({
  id: 4,
  title: 'コンピューティング',
  summary: 'Amazon EC2 のインスタンスタイプ・配置・購入オプションの選び方と、Auto Scaling と Elastic Load Balancing で需要に合わせて伸縮する高可用な構成を作る方法を学びます。Elastic Beanstalk や AWS Batch など、EC2 を土台にしたサービスの使い分けも扱います。',
  tasks: ['2.1', '2.2', '3.2', '4.2'],
  sections: [
    {
      id: 's1',
      title: 'Amazon EC2 の基本',
      html: `
<p>Amazon EC2 は、必要なときに必要な性能の<strong>仮想サーバー（インスタンス）</strong>を起動できるサービスです。OS から上を自由に構成できる反面、パッチ適用や冗長化は利用者の仕事になります。この章では、EC2 を「どのタイプで動かし、どう買い、どう増減させ、どう負荷を分散するか」を順に学びます。</p>

<h3>インスタンスを形づくる要素</h3>
<p>インスタンスは、<span class="k">AMI</span>（Amazon マシンイメージ）、インスタンスタイプ、ストレージ（EBS とインスタンスストア。第 5 章）、ネットワークの設定（サブネットとセキュリティグループ。第 3 章）を指定して起動します。AMI は OS とソフトウェアを含む起動用のイメージで、<span class="k">リージョン</span>ごとに存在します。別のリージョンで使うにはコピーが必要で、ほかのアカウントと共有することもできます。</p>

<h3>起動時の初期設定: ユーザーデータと AMI</h3>
<p><span class="k">ユーザーデータ</span>は、インスタンスの起動時に実行させるスクリプトです。既定では<strong>最初の起動時に 1 回だけ</strong>、root 権限で実行されます。パッケージの導入や設定を自動化できますが、処理が長いほど、インスタンスが使えるようになるまでの時間が延びます。起動を速くしたいときは、必要なソフトウェアをあらかじめ入れた AMI（<span class="k">ゴールデン AMI</span>）を作っておきます。</p>
<p>ユーザーデータはインスタンスの中から読み取れるので、パスワードなどの秘密情報を書いてはいけません。</p>

<h3>インスタンスメタデータとインスタンスプロファイル</h3>
<p>インスタンスの中からは、<span class="k">インスタンスメタデータサービス（IMDS）</span>のアドレス <code>169.254.169.254</code> に問い合わせて、自分のインスタンス ID や IP アドレスなどを取得できます。セッショントークンを使う <span class="k">IMDSv2</span> は、リクエストを偽造させる攻撃への防御が強化された方式で、IMDSv2 だけを受け付けるように設定できます。</p>
<p>インスタンス上のアプリケーションが AWS のサービスを呼び出すときは、アクセスキーを置くのではなく、IAM ロールを<span class="k">インスタンスプロファイル</span>としてインスタンスに関連付けます。アプリケーションは一時的な認証情報を自動的に受け取れます（第 2 章）。</p>

<h3>停止・休止・終了の違い</h3>
<p>EBS をルートボリュームとするインスタンスは、使わない間は止めておけます。止め方によって、残るものと課金が変わります。</p>
<table>
<thead><tr><th></th><th>停止</th><th>休止（ハイバネーション）</th><th>終了</th></tr></thead>
<tbody>
<tr><th>メモリの内容</th><td>失われる</td><td><span class="k">EBS ルートボリューム</span>に保存され、開始時に復元される</td><td>失われる</td></tr>
<tr><th>EBS ボリューム</th><td>保持される</td><td>保持される</td><td>ルートボリュームは既定で削除される</td></tr>
<tr><th>インスタンスストア</th><td>データは<span class="k">失われる</span></td><td>データは失われる</td><td>データは失われる</td></tr>
<tr><th>パブリック IPv4</th><td>開始時に変わる（Elastic IP は維持）</td><td>停止と同じ</td><td>解放される</td></tr>
<tr><th>課金</th><td>インスタンスの料金は止まり、EBS の料金は続く</td><td>停止と同じ</td><td>インスタンスの料金は止まる</td></tr>
</tbody>
</table>
<p><span class="k">休止</span>は、メモリの内容を EBS ルートボリュームに書き出してから停止する機能です。開始するとプロセスが続きから動くので、<strong>起動後にメモリへデータを読み込むのに時間がかかるアプリケーション</strong>を、使わない時間帯だけ止めておく用途に向いています。</p>
<p>休止には条件があります。インスタンスの<strong>起動時に</strong>有効にしておく必要があり、後からは有効にできません。ルートボリュームは<span class="k">暗号化</span>された EBS ボリュームでなければならず、Linux ではメモリが 150 GiB 未満のインスタンスに限られます。休止したままにできるのは <span class="k">60 日</span>までです。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>スケールアウト時の起動を速くしたい → ソフトウェアを入れておいたゴールデン AMI。起動のたびに環境ごとの設定を入れたい → ユーザーデータ。</li>
<li>EC2 上のアプリケーションに AWS へのアクセス権を与える → IAM ロール（インスタンスプロファイル）。アクセスキーをユーザーデータや AMI に埋め込まない。</li>
<li>メモリ上の状態を保ったまま止めて費用を抑えたい → 休止。起動時の有効化と、暗号化されたルートボリュームが必要。</li>
<li>停止するとインスタンスストアのデータは消え、パブリック IPv4 アドレスは変わる。EBS のデータは残る。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'インスタンスタイプの選び方',
      html: `
<p>インスタンスタイプは、vCPU・メモリ・ストレージ・ネットワーク性能の組み合わせです。ワークロードの<strong>ボトルネックになるリソース</strong>に合ったファミリーを選び、その中で必要十分なサイズを選ぶ、という 2 段階で決めます。</p>
<figure class="fig"><svg viewBox="0 0 720 180" role="img" aria-label="インスタンスタイプ名 c7gn.2xlarge の読み方。先頭の c はシリーズでコンピューティング最適化、7 は世代、gn は追加の機能で g は Graviton プロセッサ、n はネットワーク強化、ピリオドの後の 2xlarge はサイズで vCPU とメモリの量を表す">
  <text class="t-b" x="48" y="28">例: c7gn.2xlarge</text>
  <rect class="b-o" x="60" y="44" width="130" height="50" rx="6"/>
  <text class="t-b" x="125" y="74" text-anchor="middle">c</text>
  <rect class="b-b" x="215" y="44" width="130" height="50" rx="6"/>
  <text class="t-b" x="280" y="74" text-anchor="middle">7</text>
  <rect class="b-g" x="370" y="44" width="130" height="50" rx="6"/>
  <text class="t-b" x="435" y="74" text-anchor="middle">gn</text>
  <text class="t-b" x="522" y="80" text-anchor="middle">.</text>
  <rect class="b-p" x="545" y="44" width="130" height="50" rx="6"/>
  <text class="t-b" x="610" y="74" text-anchor="middle">2xlarge</text>
  <text class="t-b" x="125" y="120" text-anchor="middle">シリーズ</text>
  <text class="t-s" x="125" y="140" text-anchor="middle">C = コンピューティング</text>
  <text class="t-s" x="125" y="158" text-anchor="middle">最適化</text>
  <text class="t-b" x="280" y="120" text-anchor="middle">世代</text>
  <text class="t-s" x="280" y="140" text-anchor="middle">数字が大きいほど</text>
  <text class="t-s" x="280" y="158" text-anchor="middle">新しい</text>
  <text class="t-b" x="435" y="120" text-anchor="middle">追加の機能</text>
  <text class="t-s" x="435" y="140" text-anchor="middle">g = Graviton</text>
  <text class="t-s" x="435" y="158" text-anchor="middle">n = ネットワーク強化</text>
  <text class="t-b" x="610" y="120" text-anchor="middle">サイズ</text>
  <text class="t-s" x="610" y="140" text-anchor="middle">vCPU とメモリの量</text>
</svg><figcaption>図4-1 インスタンスタイプ名の読み方</figcaption></figure>

<h3>インスタンスファミリー</h3>
<table>
<thead><tr><th>ファミリー</th><th>主なシリーズ</th><th>特徴</th><th>向くワークロード</th></tr></thead>
<tbody>
<tr><th><span class="k">汎用</span></th><td>M、T</td><td>CPU・メモリ・ネットワークのバランスがよい</td><td>Web サーバー、小〜中規模のデータベース、開発環境</td></tr>
<tr><th><span class="k">コンピューティング最適化</span></th><td>C</td><td>高性能なプロセッサで、CPU を使い切る処理に強い</td><td>バッチ処理、メディアの変換、ゲームサーバー、科学計算</td></tr>
<tr><th><span class="k">メモリ最適化</span></th><td>R、X</td><td>大きなデータセットをメモリ上で高速に処理する</td><td>インメモリデータベース、リアルタイムのデータ分析</td></tr>
<tr><th><span class="k">ストレージ最適化</span></th><td>I、D</td><td>ローカルストレージへの低遅延で大量の読み書き</td><td>高スループットのデータベース、データ処理、ストリーミング</td></tr>
<tr><th><span class="k">高速コンピューティング</span></th><td>P、G</td><td>GPU などのハードウェアアクセラレーターを搭載</td><td>機械学習、グラフィックス処理</td></tr>
</tbody>
</table>
<p>「CPU 使用率は低いのにメモリが足りない」ならメモリ最適化、というように<strong>不足しているリソース</strong>から選びます。不足を補うために汎用の大きなサイズを選ぶと、使わないリソースにも料金を払うことになります。</p>

<h3>バースト可能な T 系インスタンス</h3>
<p>T 系は、普段の CPU 使用率が低く、ときどき高くなるワークロード向けの低コストな汎用インスタンスです。CPU 使用率が基準値（ベースライン）を下回っている間に <span class="k">CPU クレジット</span>が貯まり、ベースラインを超えて動く（バーストする）ときに消費します。</p>
<p>クレジットを使い切ったときの動きはモードで変わります。<span class="k">スタンダード</span>モードでは CPU 使用率がベースラインまで抑えられ、<span class="k">Unlimited</span> モードでは追加料金を払ってバーストを続けます。CPU 負荷が常に高いワークロードには、T 系ではなく、CPU 性能が固定の M 系や C 系が適しています。</p>

<h3>プロセッサとサイズ</h3>
<p>名前に g が付くタイプは、Arm ベースの <span class="k">AWS Graviton</span> プロセッサを搭載しています。アプリケーションが Arm で動くなら、x86 系より価格性能比で有利になることが多い選択肢です。</p>
<p>サイズは、大きすぎれば無駄な費用になり、小さすぎれば性能が不足します。実際の利用率を見て決め、運用が始まってからも見直します。<span class="k">AWS Compute Optimizer</span> は、利用実績からより適切なタイプやサイズを推奨するサービスです（第 12 章）。EBS をルートボリュームとするインスタンスなら、停止してインスタンスタイプを変更できます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>インメモリデータベース、メモリ不足 → メモリ最適化（R 系・X 系）。CPU を使い切るバッチや計算 → コンピューティング最適化（C 系）。</li>
<li>ローカルディスクへの高速な読み書きが大量に必要 → ストレージ最適化（I 系・D 系）。機械学習や GPU → 高速コンピューティング（P 系・G 系）。</li>
<li>普段は低負荷でときどき高くなる小規模なサーバーを安く → T 系。常に高負荷なら T 系は避ける。</li>
<li>利用率が低いインスタンスのコストを下げる → 実績に合わせてサイズを下げる（ライトサイジング）。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: '配置とテナンシー',
      html: `
<p>EC2 は通常、インスタンスを置く物理ホストを自動で決め、同時に故障しにくいよう分散させます。<strong>プレイスメントグループ</strong>を使うと物理的な配置の方針を、<strong>テナンシー</strong>を使うと物理ホストをほかの利用者と共有するかどうかを指定できます。</p>

<h3>プレイスメントグループ</h3>
<figure class="fig"><svg viewBox="0 0 720 270" role="img" aria-label="プレイスメントグループの 3 つの戦略。クラスターは 1 つのアベイラビリティーゾーン内でインスタンスを近接して配置し、ノード間の高速通信に向く。スプレッドはインスタンスを 1 台ずつ別のラックに配置し、少数の重要なインスタンスに向く。パーティションは区画ごとに別のラック群を使い、大規模な分散システムに向く">
  <text class="t-b" x="130" y="28" text-anchor="middle">クラスター</text>
  <rect class="zone" x="20" y="40" width="220" height="150" rx="8"/>
  <text class="t-s" x="32" y="58">1 つの AZ</text>
  <rect class="b-b" x="52" y="90" width="36" height="36" rx="4"/>
  <rect class="b-b" x="92" y="90" width="36" height="36" rx="4"/>
  <rect class="b-b" x="132" y="90" width="36" height="36" rx="4"/>
  <rect class="b-b" x="172" y="90" width="36" height="36" rx="4"/>
  <text class="t-s" x="130" y="164" text-anchor="middle">近接して配置し低遅延で通信</text>
  <text class="t" x="130" y="216" text-anchor="middle">HPC・ノード間の高速通信</text>
  <text class="t-s" x="130" y="240" text-anchor="middle">AZ をまたげない</text>

  <text class="t-b" x="360" y="28" text-anchor="middle">スプレッド</text>
  <rect class="zone" x="250" y="40" width="220" height="150" rx="8"/>
  <text class="t-s" x="262" y="58">1 つの AZ</text>
  <rect class="b" x="268" y="68" width="52" height="84" rx="4"/>
  <text class="t-s" x="294" y="86" text-anchor="middle">ラック</text>
  <rect class="b-g" x="280" y="102" width="28" height="28" rx="4"/>
  <rect class="b" x="334" y="68" width="52" height="84" rx="4"/>
  <text class="t-s" x="360" y="86" text-anchor="middle">ラック</text>
  <rect class="b-g" x="346" y="102" width="28" height="28" rx="4"/>
  <rect class="b" x="400" y="68" width="52" height="84" rx="4"/>
  <text class="t-s" x="426" y="86" text-anchor="middle">ラック</text>
  <rect class="b-g" x="412" y="102" width="28" height="28" rx="4"/>
  <text class="t-s" x="360" y="174" text-anchor="middle">1 台ずつ別のラックに配置</text>
  <text class="t" x="360" y="216" text-anchor="middle">少数の重要なインスタンス</text>
  <text class="t-s" x="360" y="240" text-anchor="middle">1 AZ あたり最大 7 台</text>

  <text class="t-b" x="590" y="28" text-anchor="middle">パーティション</text>
  <rect class="zone" x="480" y="40" width="220" height="150" rx="8"/>
  <text class="t-s" x="492" y="58">1 つの AZ</text>
  <rect class="b" x="498" y="68" width="52" height="84" rx="4"/>
  <text class="t-s" x="524" y="86" text-anchor="middle">区画 1</text>
  <rect class="b-p" x="510" y="94" width="28" height="22" rx="4"/>
  <rect class="b-p" x="510" y="122" width="28" height="22" rx="4"/>
  <rect class="b" x="564" y="68" width="52" height="84" rx="4"/>
  <text class="t-s" x="590" y="86" text-anchor="middle">区画 2</text>
  <rect class="b-p" x="576" y="94" width="28" height="22" rx="4"/>
  <rect class="b-p" x="576" y="122" width="28" height="22" rx="4"/>
  <rect class="b" x="630" y="68" width="52" height="84" rx="4"/>
  <text class="t-s" x="656" y="86" text-anchor="middle">区画 3</text>
  <rect class="b-p" x="642" y="94" width="28" height="22" rx="4"/>
  <rect class="b-p" x="642" y="122" width="28" height="22" rx="4"/>
  <text class="t-s" x="590" y="174" text-anchor="middle">区画ごとに別のラック群</text>
  <text class="t" x="590" y="216" text-anchor="middle">大規模な分散・複製システム</text>
  <text class="t-s" x="590" y="240" text-anchor="middle">1 AZ あたり最大 7 区画</text>
</svg><figcaption>図4-2 プレイスメントグループの 3 つの戦略</figcaption></figure>
<table>
<thead><tr><th>戦略</th><th>配置のしかた</th><th>選ぶ場面</th><th>制約</th></tr></thead>
<tbody>
<tr><th><span class="k">クラスター</span></th><td>1 つの AZ の中で近接して配置する</td><td>ノード間の低遅延・高スループットが必要な HPC（高性能計算）</td><td>AZ をまたげない。バースト可能な T 系は使えない</td></tr>
<tr><th><span class="k">スプレッド</span></th><td>インスタンスを 1 台ずつ別々のハードウェアに置く</td><td>少数の重要なインスタンスが同時に止まるのを避けたい</td><td>1 つの AZ で実行できるのは <span class="k">7 台</span>まで（複数の AZ にまたがれる）</td></tr>
<tr><th><span class="k">パーティション</span></th><td>パーティション（区画）ごとに別のラック群を使う</td><td>HDFS、Cassandra、Kafka などの大規模な分散・複製システム</td><td>1 つの AZ あたり 7 パーティションまで。台数はアカウントの上限まで</td></tr>
</tbody>
</table>
<p>クラスターは<strong>性能</strong>のため、スプレッドとパーティションは<strong>同時障害を避ける</strong>ための戦略です。パーティションでは、どのインスタンスがどのパーティションにあるかを参照できるので、分散システムがレプリカを別のパーティションに置く判断に使えます。</p>

<h3>テナンシー</h3>
<p>既定の<strong>共有テナンシー</strong>では、複数の AWS アカウントのインスタンスが同じ物理ホストに同居します。専有のハードウェアが必要なときは、次の 2 つから選びます。</p>
<table>
<thead><tr><th></th><th>Dedicated Instances</th><th>Dedicated Hosts</th></tr></thead>
<tbody>
<tr><th>専有の単位</th><td>1 つのアカウント専用のハードウェアで動くインスタンス</td><td>物理サーバー 1 台をまるごと割り当てる</td></tr>
<tr><th>課金</th><td>インスタンス単位</td><td><span class="k">ホスト単位</span></td></tr>
<tr><th>ソケット数・物理コア数の把握</th><td>できない</td><td><span class="k">できる</span></td></tr>
<tr><th>同じ物理サーバーへの配置の固定</th><td>できない</td><td>できる（ホストアフィニティ）</td></tr>
<tr><th>ライセンスの持ち込み（BYOL）</th><td>限定的</td><td>ソケット・コア・VM 単位のライセンスに対応</td></tr>
</tbody>
</table>
<p>「ほかの顧客とハードウェアを共有しない」だけが要件なら Dedicated Instances で足ります。<strong>ソケット単位や物理コア単位のライセンスを持ち込む</strong>なら、<span class="k">Dedicated Hosts</span> を選びます。</p>
<p><span class="k">AWS License Manager</span> は、Microsoft や Oracle などのソフトウェアライセンスの利用状況を、複数のアカウントとリージョンにわたって一元的に追跡するサービスです。使用数に上限のルールを設定して、ライセンス違反になる利用を防げます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>HPC、ノード間の遅延を最小に → クラスタープレイスメントグループ（単一 AZ）。</li>
<li>少数の重要なインスタンスを別々のハードウェアに → スプレッド。1 AZ あたり 7 台までという数字も覚える。</li>
<li>Hadoop、Cassandra、Kafka などの大規模な分散システムで、ラック障害の影響を一部に限定 → パーティション。</li>
<li>ソケット・コア単位の既存ライセンスを持ち込む → Dedicated Hosts。専有のハードウェアであればよい → Dedicated Instances。ライセンスの使用数を追跡する → AWS License Manager。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: '購入オプション',
      html: `
<p>同じインスタンスでも、<strong>買い方</strong>によって料金は大きく変わります。購入オプションは「利用の継続性をどこまで約束できるか」と「中断を許容できるか」で選び分けます。</p>
<table>
<thead><tr><th>オプション</th><th>しくみ</th><th>向くワークロード</th></tr></thead>
<tbody>
<tr><th><span class="k">オンデマンド</span></th><td>約束なし。使った時間に対して秒単位で支払う</td><td>短期間の利用、需要が読めない処理、中断できない処理</td></tr>
<tr><th><span class="k">Savings Plans</span></th><td>1 年または 3 年、1 時間あたり一定額の利用を約束して割引を受ける</td><td>常時稼働するベースライン。構成を変える可能性があってもよい</td></tr>
<tr><th><span class="k">リザーブドインスタンス</span>（RI）</th><td>1 年または 3 年、特定のインスタンス構成の利用を約束して割引を受ける</td><td>構成が変わらない常時稼働の処理</td></tr>
<tr><th><span class="k">スポットインスタンス</span></th><td>EC2 の空き容量を大幅な割引（最大 90%）で使う。AWS が容量を必要とすると中断される</td><td>中断されてもやり直せる処理</td></tr>
<tr><th>オンデマンドキャパシティ予約</th><td>特定の AZ の容量を確保する。割引はない</td><td>必要なときに確実に起動できなければならない処理</td></tr>
</tbody>
</table>

<h3>Savings Plans とリザーブドインスタンス</h3>
<p>どちらも 1 年または 3 年の約束と引き換えに安くなるしくみで、違いは<strong>何を約束するか</strong>です。RI は特定のインスタンス構成を、Savings Plans は 1 時間あたりの利用額を約束します。AWS は、柔軟な Savings Plans を RI より推奨しています。</p>
<table>
<thead><tr><th>種類</th><th>割引が適用される範囲</th><th>割引</th></tr></thead>
<tbody>
<tr><th><span class="k">Compute Savings Plans</span></th><td>インスタンスファミリー・サイズ・OS・テナンシー・<strong>リージョンを問わず</strong> EC2 に適用。<span class="k">Fargate と Lambda</span> にも適用</td><td>最大 66%</td></tr>
<tr><th><span class="k">EC2 Instance Savings Plans</span></th><td>選んだリージョンの特定のインスタンスファミリー。サイズ・OS・テナンシーは問わない</td><td>最大 72%</td></tr>
<tr><th>コンバーティブル RI</th><td>期間中に、別のファミリーや OS などの RI へ<span class="k">交換</span>できる</td><td>最大 66%</td></tr>
<tr><th>スタンダード RI</th><td>交換できない。不要になったら RI マーケットプレイスで売却できる</td><td>最大 72%</td></tr>
</tbody>
</table>
<p>RI には適用範囲もあります。<strong>リージョン RI</strong> はリージョン内のどの AZ の利用にも割引が適用されますが、容量は予約されません。<strong>ゾーン RI</strong> は指定した AZ の<span class="k">容量を予約</span>しますが、割引はその AZ の利用に限られます。Savings Plans は容量を予約しません。</p>

<h3>スポットインスタンス</h3>
<p>スポットインスタンスは、動いている間はオンデマンドと同じインスタンスです。違いは、EC2 が容量を取り戻すときに<strong>中断される</strong>ことだけです。中断の <span class="k">2 分前</span>に通知が出され、インスタンスメタデータや Amazon EventBridge のイベントとして受け取れます。中断時の動作は、終了・停止・休止から選べます。</p>
<p>向いているのは、バッチ処理、ビッグデータ分析、CI/CD、ステートレスな Web サーバーなど、中断されてもやり直せる処理です。中断の影響を小さくするには、<strong>複数のインスタンスタイプと複数の AZ</strong> を使えるようにして、空きのある容量プールから起動できるようにします。中断できないデータベースや、状態を持つ処理には使いません。なお、Savings Plans の割引はスポットインスタンスには適用されません。</p>

<h3>オンデマンドキャパシティ予約</h3>
<p>オンデマンドキャパシティ予約は、特定の AZ で特定のインスタンスタイプの<strong>容量を確保</strong>するしくみです。すぐに使い始める予約なら期間の約束は不要で、いつでも作成・取り消しができます。確保している間は、インスタンスを起動していなくても<span class="k">オンデマンド料金</span>がかかります。割引はありませんが、Savings Plans やリージョン RI の割引を併用できます。重要なイベントの期間など、「起動できない」ことが許されない場面で使います。</p>

<h3>選び方のまとめ</h3>
<figure class="fig"><svg viewBox="0 0 720 370" role="img" aria-label="購入オプションの判断フロー。中断されても再実行できる処理ならスポットインスタンス。そうでなく、1 年以上安定して使い続けないならオンデマンド。使い続ける場合、ファミリーやリージョンを変える可能性があれば Compute Savings Plans、なければ EC2 Instance Savings Plans またはスタンダード RI。容量の確保が必要ならオンデマンドキャパシティ予約を併用する">
  <rect class="b" x="30" y="24" width="270" height="54" rx="6"/>
  <text class="t" x="165" y="56" text-anchor="middle">中断されても再実行できる処理か</text>
  <line class="ln" x1="300" y1="51" x2="436" y2="51" marker-end="url(#arr)"/>
  <text class="t-s" x="368" y="42" text-anchor="middle">はい</text>
  <rect class="b-o" x="440" y="24" width="250" height="54" rx="6"/>
  <text class="t-b" x="565" y="47" text-anchor="middle">スポットインスタンス</text>
  <text class="t-s" x="565" y="66" text-anchor="middle">最大 90% の割引。2 分前の通知で中断</text>
  <line class="ln" x1="165" y1="78" x2="165" y2="110" marker-end="url(#arr)"/>
  <text class="t-s" x="176" y="98">いいえ</text>

  <rect class="b" x="30" y="114" width="270" height="54" rx="6"/>
  <text class="t" x="165" y="146" text-anchor="middle">1 年以上、安定して使い続けるか</text>
  <line class="ln" x1="300" y1="141" x2="436" y2="141" marker-end="url(#arr)"/>
  <text class="t-s" x="368" y="132" text-anchor="middle">いいえ</text>
  <rect class="b-b" x="440" y="114" width="250" height="54" rx="6"/>
  <text class="t-b" x="565" y="137" text-anchor="middle">オンデマンド</text>
  <text class="t-s" x="565" y="156" text-anchor="middle">約束なし。使った分だけ</text>
  <line class="ln" x1="165" y1="168" x2="165" y2="200" marker-end="url(#arr)"/>
  <text class="t-s" x="176" y="188">はい</text>

  <rect class="b" x="30" y="204" width="270" height="54" rx="6"/>
  <text class="t" x="165" y="236" text-anchor="middle">ファミリーやリージョンを変えうるか</text>
  <line class="ln" x1="300" y1="231" x2="436" y2="231" marker-end="url(#arr)"/>
  <text class="t-s" x="368" y="222" text-anchor="middle">はい</text>
  <rect class="b-g" x="440" y="204" width="250" height="54" rx="6"/>
  <text class="t-b" x="565" y="227" text-anchor="middle">Compute Savings Plans</text>
  <text class="t-s" x="565" y="246" text-anchor="middle">Fargate と Lambda にも適用</text>
  <line class="ln" x1="165" y1="258" x2="165" y2="290" marker-end="url(#arr)"/>
  <text class="t-s" x="176" y="278">いいえ</text>

  <rect class="b-g" x="30" y="294" width="270" height="58" rx="6"/>
  <text class="t-b" x="165" y="318" text-anchor="middle">EC2 Instance Savings Plans</text>
  <text class="t-s" x="165" y="338" text-anchor="middle">またはスタンダード RI（最大 72% の割引）</text>
  <rect class="zone" x="440" y="294" width="250" height="58" rx="6"/>
  <text class="t" x="565" y="318" text-anchor="middle">容量の確保が必要なら</text>
  <text class="t" x="565" y="338" text-anchor="middle">キャパシティ予約を併用</text>
</svg><figcaption>図4-3 購入オプションの選び方</figcaption></figure>
<p>実際には 1 つに絞らず<strong>組み合わせ</strong>ます。常に必要な台数（ベースライン）を Savings Plans で安くし、需要に応じて増える分をオンデマンドでまかない、中断できる処理にはスポットを使うのが基本です。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>中断されてもよい・やり直せる処理を最も安く → スポットインスタンス。中断の 2 分前に通知される。</li>
<li>1 年・3 年の常時稼働で、ファミリーやリージョンの変更、Fargate や Lambda への移行がありうる → Compute Savings Plans。</li>
<li>ファミリーとリージョンが決まっていて割引を最大にしたい → EC2 Instance Savings Plans かスタンダード RI。</li>
<li>期間の途中で別のファミリーへ交換したい RI → コンバーティブル RI。</li>
<li>特定の AZ で確実に起動できる容量を確保したい → オンデマンドキャパシティ予約（期間の約束なし）、またはゾーン RI。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'Amazon EC2 Auto Scaling',
      html: `
<p>Amazon EC2 Auto Scaling は、EC2 インスタンスの台数を<strong>需要に合わせて自動で増減</strong>させ、故障したインスタンスを<strong>自動で置き換える</strong>サービスです。追加料金はなく、起動したインスタンスなどの料金だけがかかります。</p>
<figure class="fig"><svg viewBox="0 0 720 340" role="img" aria-label="Auto Scaling グループの構成。ユーザーからのリクエストを Application Load Balancer が受け、2 つのアベイラビリティーゾーンに均等に配置された EC2 インスタンスに振り分ける。Auto Scaling グループは起動テンプレートの設定でインスタンスを起動し、スケーリングポリシーに従って最小 2、希望 4、最大 8 の範囲で台数を増減させる">
  <rect class="b" x="300" y="16" width="120" height="36" rx="6"/>
  <text class="t" x="360" y="39" text-anchor="middle">ユーザー</text>
  <line class="ln" x1="360" y1="52" x2="360" y2="80" marker-end="url(#arr)"/>
  <rect class="b-o" x="250" y="84" width="220" height="40" rx="6"/>
  <text class="t" x="360" y="109" text-anchor="middle">Application Load Balancer</text>
  <rect class="b-g" x="40" y="84" width="160" height="40" rx="6"/>
  <text class="t" x="120" y="109" text-anchor="middle">起動テンプレート</text>
  <line class="ln-d" x1="120" y1="124" x2="120" y2="146" marker-end="url(#arr)"/>
  <rect class="b-p" x="520" y="84" width="160" height="40" rx="6"/>
  <text class="t" x="600" y="109" text-anchor="middle">スケーリングポリシー</text>
  <line class="ln-d" x1="600" y1="124" x2="600" y2="146" marker-end="url(#arr)"/>
  <rect class="zone" x="40" y="150" width="640" height="146" rx="10"/>
  <rect class="zone" x="60" y="164" width="290" height="92" rx="8"/>
  <text class="t-s" x="72" y="182">AZ-a</text>
  <rect class="b-b" x="110" y="196" width="90" height="44" rx="6"/>
  <text class="t" x="155" y="223" text-anchor="middle">EC2</text>
  <rect class="b-b" x="220" y="196" width="90" height="44" rx="6"/>
  <text class="t" x="265" y="223" text-anchor="middle">EC2</text>
  <rect class="zone" x="370" y="164" width="290" height="92" rx="8"/>
  <text class="t-s" x="382" y="182">AZ-c</text>
  <rect class="b-b" x="420" y="196" width="90" height="44" rx="6"/>
  <text class="t" x="465" y="223" text-anchor="middle">EC2</text>
  <rect class="b-b" x="530" y="196" width="90" height="44" rx="6"/>
  <text class="t" x="575" y="223" text-anchor="middle">EC2</text>
  <line class="ln" x1="320" y1="124" x2="240" y2="160" marker-end="url(#arr)"/>
  <line class="ln" x1="400" y1="124" x2="480" y2="160" marker-end="url(#arr)"/>
  <text class="t-b" x="360" y="282" text-anchor="middle">Auto Scaling グループ（最小 2・希望 4・最大 8）</text>
  <text class="t-s" x="360" y="322" text-anchor="middle">AZ 間で台数を均等に保ち、異常なインスタンスは自動で置き換える</text>
</svg><figcaption>図4-4 Auto Scaling グループの構成</figcaption></figure>

<h3>Auto Scaling グループと起動テンプレート</h3>
<p><span class="k">Auto Scaling グループ</span>は、まとめて増減させるインスタンスの集まりです。どんなインスタンスを起動するか（AMI、インスタンスタイプ、セキュリティグループ、ユーザーデータなど）は<span class="k">起動テンプレート</span>で指定します。起動テンプレートはバージョン管理ができます。古い方式の起動設定（launch configuration）では、複数のインスタンスタイプやスポットの混在といった機能が使えないので、起動テンプレートを使います。</p>
<p>グループの大きさは 3 つの値で決まります。</p>
<ul>
<li><span class="k">最小キャパシティ</span>: これより少なくはならない台数。可用性のために必要な台数です。</li>
<li><span class="k">最大キャパシティ</span>: これより多くはならない台数。コストの上限になります。</li>
<li><span class="k">希望キャパシティ</span>: グループが維持しようとする台数。スケーリングポリシーは、最小と最大の範囲内でこの値を変えます。</li>
</ul>
<p>グループに複数の AZ のサブネットを指定すると、Auto Scaling は<strong>インスタンスを AZ 間で均等に</strong>配置し、偏りが生じたら再配置します。AZ の障害に備える台数は、<strong>1 つの AZ を失った直後に残る台数</strong>で考えます。常に 4 台分の処理能力が必要なら、2 つの AZ では 4 台ずつの計 8 台が必要ですが、3 つの AZ なら 2 台ずつの計 6 台で足ります。</p>

<h3>スケーリングの方法</h3>
<table>
<thead><tr><th>方法</th><th>動き</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">ターゲット追跡</span></th><td>メトリクスが目標値（例: 平均 CPU 使用率 50%）に近づくように台数を自動調整する</td><td>ほとんどの場合の第一候補。運用の手間が最も少ない</td></tr>
<tr><th><span class="k">ステップ</span></th><td>アラームのしきい値をどれだけ超えたかに応じて、増減させる台数を段階的に変える</td><td>超過の大きさに応じて増やす量を細かく制御したい</td></tr>
<tr><th>シンプル</th><td>アラーム 1 つにつき 1 つの増減。次の動作までクールダウンを待つ</td><td>古い方式。新規には推奨されない</td></tr>
<tr><th><span class="k">スケジュール</span></th><td>指定した日時（繰り返しも可）に、最小・最大・希望キャパシティを変更する</td><td>増える時刻があらかじめ分かっている</td></tr>
<tr><th><span class="k">予測</span></th><td>過去の負荷の周期的なパターンから需要を予測し、増える前に台数を増やす</td><td>日次・週次の周期があり、起動に時間がかかる</td></tr>
</tbody>
</table>
<p>ターゲット追跡・ステップ・シンプルは、実際の負荷に反応する<strong>動的スケーリング</strong>です。反応してから起動するので、増加が予想できるならスケジュールや予測を組み合わせて前もって台数を増やします。予測スケーリングは過去のデータから学習するので、履歴のない単発のイベントにはスケジュールを使います。</p>
<p>メトリクスは、<strong>台数を増やすと値が下がるもの</strong>を選びます。Web サーバーなら平均 CPU 使用率や、ALB のターゲット 1 台あたりのリクエスト数が代表的です。SQS キューからメッセージを取り出して処理するワーカーでは、<span class="k">インスタンス 1 台あたりのキューの滞留メッセージ数</span>をメトリクスにして、ターゲット追跡でスケーリングします。</p>

<h3>クールダウンとウォームアップ</h3>
<p>起動直後のインスタンスは、まだリクエストを処理していないのに CPU 使用率が高いことがあり、そのまま集計すると台数の判断を誤ります。<span class="k">インスタンスのウォームアップ</span>は、新しいインスタンスがメトリクスの集計に加わるまでの待ち時間で、ターゲット追跡とステップスケーリングで使います。<span class="k">クールダウン</span>は、シンプルスケーリングで 1 回の増減の後に次の増減を待つ時間で、既定は 300 秒です。</p>

<h3>ヘルスチェック</h3>
<p>Auto Scaling グループは、異常と判定したインスタンスを終了して新しいインスタンスに置き換えます。既定の判定は <span class="k">EC2 のステータスチェック</span>だけなので、インスタンス自体が動いていれば、アプリケーションが応答しなくなっていても置き換えられません。</p>
<p>ロードバランサーと組み合わせるときは、<span class="k">ELB のヘルスチェック</span>を Auto Scaling グループで有効にします。こうすると、ロードバランサーが異常と判定したインスタンスも置き換えの対象になります。初期化の途中で異常と判定されないように、判定を始めるまでの<span class="k">ヘルスチェックの猶予期間</span>は、起動にかかる時間より長く設定します。</p>

<h3>ライフサイクルフック</h3>
<p><span class="k">ライフサイクルフック</span>は、インスタンスの起動時または終了時に、インスタンスを待機状態にして独自の処理を挟むしくみです。処理が終わったら完了を通知して次の状態へ進めます（通知がなければ、既定で 1 時間後に先へ進みます）。</p>
<figure class="fig"><svg viewBox="0 0 720 240" role="img" aria-label="ライフサイクルフックによる状態の遷移。スケールアウトでは Pending の後に起動フックで Pending:Wait の待機状態になり、初期化が終わってから InService になる。スケールインでは Terminating でロードバランサーから登録解除された後、終了フックで Terminating:Wait の待機状態になり、ログの退避などを終えてから Terminated になる">
  <text class="t-b" x="20" y="60">スケール</text>
  <text class="t-b" x="20" y="80">アウト</text>
  <rect class="b" x="110" y="40" width="150" height="50" rx="6"/>
  <text class="t" x="185" y="70" text-anchor="middle">Pending</text>
  <line class="ln" x1="260" y1="65" x2="321" y2="65" marker-end="url(#arr)"/>
  <rect class="b-o" x="325" y="40" width="160" height="50" rx="6"/>
  <text class="t" x="405" y="61" text-anchor="middle">Pending:Wait</text>
  <text class="t-s" x="405" y="80" text-anchor="middle">起動フックで待機</text>
  <line class="ln" x1="485" y1="65" x2="546" y2="65" marker-end="url(#arr)"/>
  <rect class="b-g" x="550" y="40" width="150" height="50" rx="6"/>
  <text class="t" x="625" y="61" text-anchor="middle">InService</text>
  <text class="t-s" x="625" y="80" text-anchor="middle">リクエストを処理</text>
  <text class="t-s" x="405" y="110" text-anchor="middle">ソフトウェアの導入や設定が終わるまで待つ</text>
  <line class="ln-d" x1="20" y1="128" x2="700" y2="128"/>
  <text class="t-b" x="20" y="168">スケール</text>
  <text class="t-b" x="20" y="188">イン</text>
  <rect class="b" x="110" y="148" width="150" height="50" rx="6"/>
  <text class="t" x="185" y="169" text-anchor="middle">Terminating</text>
  <text class="t-s" x="185" y="188" text-anchor="middle">ELB から登録解除</text>
  <line class="ln" x1="260" y1="173" x2="321" y2="173" marker-end="url(#arr)"/>
  <rect class="b-o" x="325" y="148" width="160" height="50" rx="6"/>
  <text class="t" x="405" y="169" text-anchor="middle">Terminating:Wait</text>
  <text class="t-s" x="405" y="188" text-anchor="middle">終了フックで待機</text>
  <line class="ln" x1="485" y1="173" x2="546" y2="173" marker-end="url(#arr)"/>
  <rect class="b-r" x="550" y="148" width="150" height="50" rx="6"/>
  <text class="t" x="625" y="178" text-anchor="middle">Terminated</text>
  <text class="t-s" x="405" y="218" text-anchor="middle">ログの退避などを終えてから終了する</text>
</svg><figcaption>図4-5 ライフサイクルフックによる待機状態</figcaption></figure>
<p>終了時のフックは、スケールインで終了する前に<strong>ログを S3 へ退避する</strong>といった後始末に使います。</p>

<h3>ウォームプール</h3>
<p><span class="k">ウォームプール</span>は、初期化を済ませたインスタンスを Auto Scaling グループの横に用意しておき、スケールアウトのときにそこから取り出すしくみです。プール内のインスタンスは<span class="k">停止</span>・休止・実行中のいずれかの状態で保持でき、停止状態なら EBS ボリュームなどの料金だけで済みます。起動に時間がかかるアプリケーションで、常時稼働の台数を増やさずにスケールアウトを速くできます。</p>

<h3>購入オプションとインスタンスタイプの混在</h3>
<p>1 つの Auto Scaling グループの中で、オンデマンドとスポット、複数のインスタンスタイプを混在させられます。<span class="k">オンデマンドの基本キャパシティ</span>として中断されない最低限の台数を確保し、それを超える分のオンデマンドとスポットの割合を指定します。スポットの配分戦略には、中断されにくく価格も低い容量プールを選ぶ <span class="k">price-capacity-optimized</span> が推奨されています。スポットインスタンスが中断されると、グループは代わりのインスタンスを自動で起動します。</p>

<h3>そのほかの機能</h3>
<ul>
<li><strong>スケールイン保護</strong>: 指定したインスタンスが、スケールインで終了されないようにします。</li>
<li><span class="k">AWS Auto Scaling</span>: スケーリングプランを使って、EC2 Auto Scaling グループのほか、ECS、DynamoDB、Aurora のレプリカなど、<strong>複数のサービスのスケーリングをまとめて設定</strong>するサービスです。</li>
</ul>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「CPU 使用率を一定に保つ」「運用の手間を最小に」→ ターゲット追跡スケーリング。</li>
<li>増える時刻が決まっている → スケジュール。周期的なパターンがあり先回りして増やしたい → 予測スケーリング。</li>
<li>SQS のワーカーの台数 → インスタンス 1 台あたりの滞留メッセージ数によるターゲット追跡。</li>
<li>アプリケーションが応答しないインスタンスが置き換えられない → Auto Scaling グループで ELB のヘルスチェックを有効にする。</li>
<li>終了前にログを退避する、起動時の準備が終わるまでリクエストを受けさせない → ライフサイクルフック。</li>
<li>起動に時間がかかり、スケールアウトが間に合わない → ゴールデン AMI、ウォームプール。</li>
<li>スポットで安くしつつ最低限の台数は確保する → オンデマンドの基本キャパシティ＋スポットの混在（起動テンプレートが必要）。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'Elastic Load Balancing',
      html: `
<p>Elastic Load Balancing（ELB）は、受け取った通信を複数の AZ にあるターゲットへ振り分け、<strong>正常なターゲットだけ</strong>に送るマネージドなロードバランサーです。ロードバランサー自体も通信量に応じて自動で拡張されます。現行の種類は 3 つあり、扱う通信のレイヤーで選びます。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="3 種類のロードバランサーの比較。Application Load Balancer はレイヤー 7 で HTTP と HTTPS を扱い、パスなどのルールでリクエストを別々のターゲットグループへ振り分ける。Network Load Balancer はレイヤー 4 で TCP、UDP、TLS を扱い、固定 IP と高いスループットを提供する。Gateway Load Balancer はレイヤー 3 ですべての IP パケットを GENEVE でサードパーティーの仮想アプライアンスへ転送する">
  <rect class="b-o" x="20" y="24" width="190" height="80" rx="6"/>
  <text class="t-b" x="115" y="58" text-anchor="middle">ALB</text>
  <text class="t-s" x="115" y="80" text-anchor="middle">レイヤー 7（HTTP・HTTPS）</text>
  <line class="ln" x1="210" y1="46" x2="426" y2="46" marker-end="url(#arr)"/>
  <text class="t-s" x="318" y="37" text-anchor="middle">パスが /api/* のリクエスト</text>
  <line class="ln" x1="210" y1="84" x2="426" y2="84" marker-end="url(#arr)"/>
  <text class="t-s" x="318" y="75" text-anchor="middle">パスが /images/* のリクエスト</text>
  <rect class="b" x="430" y="28" width="270" height="34" rx="6"/>
  <text class="t" x="565" y="50" text-anchor="middle">ターゲットグループ A（API）</text>
  <rect class="b" x="430" y="68" width="270" height="34" rx="6"/>
  <text class="t" x="565" y="90" text-anchor="middle">ターゲットグループ B（画像）</text>

  <rect class="b-b" x="20" y="128" width="190" height="60" rx="6"/>
  <text class="t-b" x="115" y="153" text-anchor="middle">NLB</text>
  <text class="t-s" x="115" y="174" text-anchor="middle">レイヤー 4（TCP・UDP・TLS）</text>
  <line class="ln" x1="210" y1="158" x2="426" y2="158" marker-end="url(#arr)"/>
  <text class="t-s" x="318" y="149" text-anchor="middle">固定 IP・高スループット・低遅延</text>
  <rect class="b" x="430" y="136" width="270" height="44" rx="6"/>
  <text class="t" x="565" y="163" text-anchor="middle">EC2・IP アドレス・ALB</text>

  <rect class="b-p" x="20" y="212" width="190" height="60" rx="6"/>
  <text class="t-b" x="115" y="237" text-anchor="middle">GWLB</text>
  <text class="t-s" x="115" y="258" text-anchor="middle">レイヤー 3（IP パケット）</text>
  <line class="ln" x1="210" y1="242" x2="426" y2="242" marker-end="url(#arr)"/>
  <text class="t-s" x="318" y="233" text-anchor="middle">GENEVE（ポート 6081）で転送</text>
  <rect class="b" x="430" y="216" width="270" height="52" rx="6"/>
  <text class="t" x="565" y="238" text-anchor="middle">サードパーティーの仮想アプライアンス</text>
  <text class="t-s" x="565" y="257" text-anchor="middle">ファイアウォール、IDS/IPS など</text>
</svg><figcaption>図4-6 3 種類のロードバランサー</figcaption></figure>
<table>
<thead><tr><th></th><th>Application Load Balancer（ALB）</th><th>Network Load Balancer（NLB）</th><th>Gateway Load Balancer（GWLB）</th></tr></thead>
<tbody>
<tr><th>レイヤー</th><td><span class="k">レイヤー 7</span></td><td><span class="k">レイヤー 4</span></td><td>レイヤー 3</td></tr>
<tr><th>プロトコル</th><td>HTTP、HTTPS、gRPC</td><td><span class="k">TCP、UDP、TLS</span></td><td>すべての IP パケット</td></tr>
<tr><th>振り分けの基準</th><td>ホスト名、パス、HTTP ヘッダーなど<strong>リクエストの内容</strong></td><td>接続（IP アドレスとポート）</td><td>フロー単位</td></tr>
<tr><th>IP アドレス</th><td>固定されない（DNS 名で使う）</td><td>AZ ごとに<span class="k">固定 IP</span>。Elastic IP も割り当てられる</td><td>—</td></tr>
<tr><th>ターゲット</th><td>インスタンス、IP アドレス、<span class="k">Lambda 関数</span></td><td>インスタンス、IP アドレス、ALB</td><td>仮想アプライアンスのインスタンス、IP アドレス</td></tr>
<tr><th>選ぶ場面</th><td>Web アプリケーション、マイクロサービス</td><td>毎秒数百万のリクエスト、低遅延、固定 IP が必要</td><td>ファイアウォールや侵入検知などの<span class="k">仮想アプライアンス</span>を通信経路に挟む</td></tr>
</tbody>
</table>

<h3>ALB のルーティング</h3>
<p>ALB は、クライアントからの接続を受ける<strong>リスナー</strong>と、そこに定義した<strong>ルール</strong>でリクエストの転送先を決めます。<span class="k">パスベースのルーティング</span>（/api/* と /images/* で振り分ける）や<span class="k">ホストベースのルーティング</span>（orders.example.com と users.example.com で振り分ける）を使うと、<strong>1 つの ALB で複数のサービス</strong>を公開できます。サービスごとにロードバランサーを作る必要がなくなり、コストも下がります。</p>
<p>ターゲットから見た送信元は ALB になるので、クライアントの IP アドレスは ALB が付ける <span class="k">X-Forwarded-For</span> ヘッダーで確認します。</p>

<h3>ターゲットグループとヘルスチェック</h3>
<p>転送先は<span class="k">ターゲットグループ</span>としてまとめて登録し、ヘルスチェックもターゲットグループごとに設定します。Auto Scaling グループにターゲットグループを関連付けておくと、起動したインスタンスは自動で登録され、終了するインスタンスは自動で登録解除されます。</p>
<p>ELB のヘルスチェックは「通信を送るかどうか」を決めるだけです。異常なインスタンスを<strong>置き換える</strong>のは Auto Scaling の役割なので、Auto Scaling グループ側で ELB のヘルスチェックを有効にします。</p>

<h3>スティッキーセッション</h3>
<p><span class="k">スティッキーセッション</span>は、同じクライアントのリクエストを同じターゲットへ送り続ける機能で、ALB では Cookie を使います。インスタンスのメモリにセッションを持つアプリケーションを変更せずに動かせますが、負荷が偏りやすく、そのインスタンスが終了すればセッションは失われます。根本的な解決は、セッションを外部のデータストアに置いてステートレスにすることです（第 1 章）。</p>

<h3>クロスゾーン負荷分散</h3>
<p><span class="k">クロスゾーン負荷分散</span>が有効だと、各 AZ のロードバランサーノードは<strong>すべての AZ のターゲット</strong>に振り分けます。無効だと自分の AZ のターゲットにしか振り分けないので、AZ ごとの台数が違うと負荷が偏ります。ALB では常に有効（ターゲットグループ単位で無効にできる）で、NLB と GWLB では<span class="k">既定で無効</span>です。</p>

<h3>TLS の終端</h3>
<p>ALB に HTTPS リスナー、NLB に TLS リスナーを作ると、ロードバランサーが TLS を<span class="k">終端</span>（復号）します。証明書は AWS Certificate Manager（ACM、第 9 章）で発行してロードバランサーに関連付けるので、インスタンスごとに証明書を管理せずに済みます。1 つのリスナーに複数の証明書を関連付け、ホスト名ごとに使い分けることもできます（SNI）。</p>
<p>反対に、「ロードバランサーで復号せず、<strong>インスタンスまで暗号化したまま</strong>届ける」という要件なら、NLB に <span class="k">TCP リスナー</span>（ポート 443）を作って通信をそのまま通し、インスタンスで TLS を終端します。</p>

<h3>登録解除の遅延</h3>
<p><span class="k">登録解除の遅延</span>（Connection Draining）は、ターゲットを登録解除するときに、新しいリクエストは送らずに<strong>処理中のリクエストが終わるのを待つ</strong>時間です。既定は 300 秒で、0〜3,600 秒の範囲で変更できます。スケールインやデプロイのときに、処理中のリクエストがエラーになるのを防げます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>HTTP/HTTPS、パスやホスト名で振り分ける、複数のサービスを 1 つにまとめる、Lambda をターゲットにする → ALB。</li>
<li>TCP/UDP、固定 IP（Elastic IP）、毎秒数百万のリクエスト、極めて低い遅延 → NLB。</li>
<li>サードパーティーのファイアウォールや侵入検知の仮想アプライアンスに通信を通して検査する → GWLB。</li>
<li>インスタンスまで暗号化したまま届ける → NLB の TCP リスナー。ロードバランサーで証明書を一元管理する → ALB の HTTPS リスナー＋ACM。</li>
<li>スケールイン時に処理中のリクエストが失敗する → 登録解除の遅延を十分な長さにする。</li>
<li>アプリケーションを変更できず、セッションがインスタンスにある → スティッキーセッション。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: 'そのほかのコンピューティングサービスとコスト最適化',
      html: `
<p>EC2 を自分で組み立てる以外にも、EC2 を使いやすくしたサービスや、AWS のリージョンの外へコンピューティングを広げるサービスがあります。試験では、<strong>どんな要件のときに選ぶか</strong>が問われます。</p>
<table>
<thead><tr><th>サービス</th><th>何をするか</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">AWS Elastic Beanstalk</span></th><td>コードをアップロードすると、EC2、ロードバランサー、Auto Scaling、監視を自動で構成して動かす。追加料金はない</td><td>インフラの構築に時間をかけずに Web アプリケーションを早く動かしたい</td></tr>
<tr><th><span class="k">AWS Batch</span></th><td>コンテナ化したジョブをジョブキューに投入すると、量に応じてコンピューティングリソースを自動で確保して実行する</td><td>大量・長時間のバッチジョブを、ジョブ管理の基盤を運用せずに実行したい</td></tr>
<tr><th><span class="k">AWS Outposts</span></th><td>AWS が管理するハードウェアを自社の拠点に設置し、リージョンと同じ API で EC2 や EBS などを使う</td><td>データを社内に置く必要がある、社内の設備と低遅延でつなぎたい</td></tr>
<tr><th><span class="k">AWS Wavelength</span></th><td>通信事業者の 5G ネットワークの中に置かれたゾーンで EC2 などを動かす</td><td>5G のモバイル端末向けに超低遅延の処理をしたい</td></tr>
<tr><th><span class="k">VMware Cloud on AWS</span></th><td>EC2 のベアメタル基盤の上で VMware vSphere の環境を動かす</td><td>オンプレミスの VMware 環境を、使い慣れたツールのまま AWS へ移行・拡張したい</td></tr>
</tbody>
</table>
<p>Elastic Beanstalk には、HTTP リクエストを処理する Web サーバー環境と、SQS キューからタスクを取り出して処理するワーカー環境があります。AWS Batch は、コンピューティング環境にスポットインスタンスや Fargate を選べます。AWS Lambda は関数 1 回の実行時間に上限があるので、何時間もかかるジョブには AWS Batch を選びます。</p>
<p>サーバーを管理せずにコードを動かす AWS Lambda と、コンテナを動かす Amazon ECS・Amazon EKS・AWS Fargate は、第 8 章で扱います。「運用の手間を最小に」という要件では、EC2 よりもこれらが正解になることが多くなります。</p>

<h3>コンピューティングのコストを下げる考え方</h3>
<p>コンピューティングのコスト最適化は、次の順で考えます。</p>
<ol>
<li><strong>使っていないものを止める</strong>: 開発・テスト環境は、夜間や休日に停止するなどして稼働時間を減らします。</li>
<li><strong>適切なサイズにする</strong>: 利用率の低いインスタンスは、小さいサイズや適したファミリーへ変更します（ライトサイジング）。</li>
<li><strong>需要に合わせて伸縮させる</strong>: 最大需要に合わせた台数を常時動かさず、Auto Scaling で増減させます。</li>
<li><strong>購入オプションを選ぶ</strong>: 残った常時稼働の分に Savings Plans を、中断できる処理にスポットを使います。</li>
</ol>
<p>順番が大切です。サイズが過大なまま 3 年の約束をすると、無駄を長期間固定することになります。</p>

<h3>本番環境と非本番環境で可用性を変える</h3>
<p>必要な可用性はワークロードごとに違います。本番環境では、複数の AZ への分散と、中断されないインスタンスが基本です。一方、開発・テスト環境は短時間止まっても影響が小さいので、<strong>単一の AZ</strong>、小さいインスタンス、スポットインスタンス、業務時間外の停止でコストを下げられます。試験で「開発環境」と書かれていたら、本番と同じ冗長構成は過剰ではないかを疑います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>コードをアップロードするだけで Web アプリケーションの実行環境を構成したい → Elastic Beanstalk。</li>
<li>大量・長時間のバッチジョブを、キューイングとリソースの確保を任せて実行したい → AWS Batch（スポットと組み合わせるとさらに安い）。</li>
<li>データを自社の拠点に置いたまま AWS の API を使いたい → AWS Outposts。5G 端末向けの超低遅延 → AWS Wavelength。</li>
<li>VMware の環境を作り変えずに移行したい → VMware Cloud on AWS。</li>
<li>開発・テスト環境のコスト削減 → 業務時間外の停止、小さいサイズ、単一 AZ、スポット。本番と同じ可用性は求めない。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'Amazon EC2 インスタンスタイプ', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/instance-types.html' },
    { title: 'Amazon EC2 インスタンスタイプの命名規則', url: 'https://docs.aws.amazon.com/ja_jp/ec2/latest/instancetypes/instance-type-names.html' },
    { title: 'バーストパフォーマンスインスタンスの主要な概念', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/burstable-credits-baseline-concepts.html' },
    { title: 'Amazon EC2 の Amazon マシンイメージ（AMI）', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/AMIs.html' },
    { title: 'ユーザーデータ入力を使用して EC2 インスタンスの起動時にコマンドを実行する', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/user-data.html' },
    { title: 'インスタンスメタデータを使用して EC2 インスタンスを管理する', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/ec2-instance-metadata.html' },
    { title: 'Amazon EC2 インスタンスの状態変更（停止・休止・終了の違い）', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/ec2-instance-lifecycle.html' },
    { title: 'Amazon EC2 インスタンスの休止', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/Hibernate.html' },
    { title: 'EC2 インスタンスの休止の前提条件', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/hibernating-prerequisites.html' },
    { title: 'プレイスメントグループの配置戦略', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/placement-strategies.html' },
    { title: 'Amazon EC2 Dedicated Hosts', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/dedicated-hosts-overview.html' },
    { title: 'AWS License Manager とは', url: 'https://docs.aws.amazon.com/ja_jp/license-manager/latest/userguide/license-manager.html' },
    { title: 'Amazon EC2 の請求と購入オプション', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/instance-purchasing-options.html' },
    { title: 'Savings Plans のタイプ', url: 'https://docs.aws.amazon.com/ja_jp/savingsplans/latest/userguide/plan-types.html' },
    { title: 'Compute Savings Plans とリザーブドインスタンス', url: 'https://docs.aws.amazon.com/ja_jp/savingsplans/latest/userguide/sp-ris.html' },
    { title: 'リザーブドインスタンスのタイプ（提供クラス）', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/reserved-instances-types.html' },
    { title: 'リージョンおよびゾーンリザーブドインスタンス（スコープ）', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/reserved-instances-scope.html' },
    { title: 'スポットインスタンス', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/using-spot-instances.html' },
    { title: 'Amazon EC2 スポットのベストプラクティス', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/spot-best-practices.html' },
    { title: 'EC2 オンデマンドキャパシティ予約', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/ec2-capacity-reservations.html' },
    { title: 'Amazon EC2 Auto Scaling とは', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html' },
    { title: 'Auto Scaling の起動テンプレート', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/launch-templates.html' },
    { title: 'Amazon EC2 Auto Scaling の動的スケーリング', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/as-scale-based-on-demand.html' },
    { title: 'Amazon EC2 Auto Scaling の予測スケーリング', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/ec2-auto-scaling-predictive-scaling.html' },
    { title: 'Amazon SQS に基づくスケーリングポリシー', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/as-using-sqs-queue.html' },
    { title: 'Auto Scaling グループのヘルスチェックについて', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/health-checks-overview.html' },
    { title: 'Amazon EC2 Auto Scaling のライフサイクルフック', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/lifecycle-hooks.html' },
    { title: 'ウォームプールを使用して起動時間の長いアプリケーションの遅延を減らす', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/ec2-auto-scaling-warm-pools.html' },
    { title: '複数のインスタンスタイプと購入オプションを使用する Auto Scaling グループ', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/ec2-auto-scaling-mixed-instances-groups.html' },
    { title: 'スケーリングプランとは（AWS Auto Scaling）', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/plans/userguide/what-is-a-scaling-plan.html' },
    { title: 'Elastic Load Balancing の仕組み', url: 'https://docs.aws.amazon.com/ja_jp/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html' },
    { title: 'Application Load Balancer とは', url: 'https://docs.aws.amazon.com/ja_jp/elasticloadbalancing/latest/application/introduction.html' },
    { title: 'Network Load Balancer とは', url: 'https://docs.aws.amazon.com/ja_jp/elasticloadbalancing/latest/network/introduction.html' },
    { title: 'Gateway Load Balancer とは', url: 'https://docs.aws.amazon.com/ja_jp/elasticloadbalancing/latest/gateway/introduction.html' },
    { title: 'Application Load Balancer のターゲットグループ属性（登録解除の遅延・スティッキーセッション）', url: 'https://docs.aws.amazon.com/ja_jp/elasticloadbalancing/latest/application/edit-target-group-attributes.html' },
    { title: 'AWS Elastic Beanstalk とは', url: 'https://docs.aws.amazon.com/ja_jp/elasticbeanstalk/latest/dg/Welcome.html' },
    { title: 'AWS Batch とは', url: 'https://docs.aws.amazon.com/ja_jp/batch/latest/userguide/what-is-batch.html' },
    { title: 'AWS Outposts とは', url: 'https://docs.aws.amazon.com/ja_jp/outposts/latest/userguide/what-is-outposts.html' },
    { title: 'AWS Wavelength とは', url: 'https://docs.aws.amazon.com/ja_jp/wavelength/latest/developerguide/what-is-wavelength.html' },
    { title: 'AWS の概要: コンピューティングサービス（VMware Cloud on AWS）', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/aws-overview/compute-services.html' }
  ],
  questions: [
    {
      id: 'c04-q01',
      domain: 1,
      type: 'single',
      text: 'ある金融機関が、複数のアベイラビリティーゾーンの Amazon EC2 インスタンスで取引 API を運用します。社内のセキュリティ規程により、クライアントからの TLS 通信は EC2 インスタンス上のアプリケーションに届くまで復号してはならず、TLS の秘密鍵を自社で管理するインスタンスの外に置くこともできません。インスタンスへの負荷分散は必要です。この要件を満たす構成はどれですか。',
      choices: [
        'Network Load Balancer に TCP リスナー（ポート 443）を作成し、インスタンス上で TLS を終端する',
        'Network Load Balancer に TLS リスナーを作成し、AWS Certificate Manager の証明書を関連付ける',
        'Application Load Balancer に HTTPS リスナーを作成し、ターゲットグループのプロトコルを HTTPS にする',
        'Application Load Balancer に HTTPS リスナーを作成し、ターゲットグループのプロトコルを HTTP にする'
      ],
      answer: [0],
      explanation: '決め手は「インスタンスに届くまで復号しない」ことです。NLB の TCP リスナーは暗号化された通信を復号せずにそのままターゲットへ渡すので、TLS の終端と秘密鍵の管理をインスタンス上だけで行えます。',
      choiceNotes: [
        '正解。TCP リスナーは通信の中身に触れずに転送するので、TLS はインスタンスまで暗号化されたまま届き、秘密鍵もインスタンスの外に出ません。',
        'TLS リスナーではロードバランサーが TLS を終端して復号します。証明書と秘密鍵もロードバランサー側に置くことになり、規程に反します。',
        'ターゲットへの通信を再び暗号化しても、ALB が HTTPS リスナーでいったん復号することは変わりません。',
        'ALB で復号したうえ、ALB からインスタンスまでは暗号化されない通信になります。'
      ],
      ref: { title: 'Network Load Balancer のリスナー', url: 'https://docs.aws.amazon.com/ja_jp/elasticloadbalancing/latest/network/load-balancer-listeners.html' }
    },
    {
      id: 'c04-q02',
      domain: 2,
      type: 'multi',
      text: 'ある企業の Web アプリケーションは、Application Load Balancer と、1 つのアベイラビリティーゾーンのサブネットだけを指定した Auto Scaling グループで動いています。Auto Scaling グループのヘルスチェックは既定の設定のままです。先日、アプリケーションのプロセスが応答しなくなったインスタンスが、置き換えられずに残り続けました。アベイラビリティーゾーンの障害にも備える必要があります。可用性を高めるために行うべき変更はどれですか。（2つ選択）',
      choices: [
        'Auto Scaling グループに、複数のアベイラビリティーゾーンのサブネットを指定する',
        'Auto Scaling グループで Elastic Load Balancing のヘルスチェックを有効にする',
        'Auto Scaling グループの既定のクールダウンを長くする',
        'インスタンスを、より大きなインスタンスタイプに変更する',
        'ターゲットグループでスティッキーセッションを有効にする'
      ],
      answer: [0, 1],
      explanation: 'Auto Scaling グループの既定のヘルスチェックは EC2 のステータスチェックだけなので、アプリケーションが応答しなくても正常と判定されます。ELB のヘルスチェックを有効にすると置き換えの対象になります。アベイラビリティーゾーンの障害には、複数のゾーンへの分散で備えます。',
      choiceNotes: [
        '正解。複数のアベイラビリティーゾーンを指定すると、インスタンスが均等に分散され、1 つのゾーンの障害で全体が止まらなくなります。',
        '正解。ロードバランサーが異常と判定したインスタンスを、Auto Scaling グループが終了して新しいインスタンスに置き換えるようになります。',
        'クールダウンはスケーリング動作の間隔を空ける設定です。異常なインスタンスの検出や置き換えには関係しません。',
        'インスタンスを大きくしても、プロセスが応答しなくなったインスタンスは検出されず、アベイラビリティーゾーンの障害にも耐えられません。',
        'スティッキーセッションは同じクライアントを同じターゲットへ送る機能で、可用性は高まりません。'
      ],
      ref: { title: 'Auto Scaling グループのヘルスチェックについて', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/health-checks-overview.html' }
    },
    {
      id: 'c04-q03',
      domain: 2,
      type: 'single',
      text: 'ある企業の業務アプリケーションは、常に EC2 インスタンス 4 台分の処理能力を必要とします。アプリケーションはステートレスで、Application Load Balancer の背後の Auto Scaling グループで同じインスタンスタイプを使って動かします。アベイラビリティーゾーンが 1 つ利用できなくなった直後でも、4 台分の処理能力が残っていなければなりません。リージョンには 3 つのアベイラビリティーゾーンがあります。この要件を満たし、最もコスト効率が高い構成はどれですか。',
      choices: [
        '3 つのアベイラビリティーゾーンに 2 台ずつ、合計 6 台を配置する',
        '2 つのアベイラビリティーゾーンに 2 台ずつ、合計 4 台を配置する',
        '2 つのアベイラビリティーゾーンに 4 台ずつ、合計 8 台を配置する',
        '3 つのアベイラビリティーゾーンに 4 台ずつ、合計 12 台を配置する'
      ],
      answer: [0],
      explanation: '1 つのアベイラビリティーゾーンを失った直後に残る台数で考えます。3 つのゾーンに 2 台ずつなら残りは 4 台で要件を満たし、合計 6 台と最も少ない台数で済みます。',
      choiceNotes: [
        '正解。1 つのゾーンを失っても 2 つのゾーンに 4 台が残ります。要件を満たす構成の中で台数が最も少なくなります。',
        'ゾーンを 1 つ失うと 2 台しか残らず、置き換えのインスタンスが起動するまで処理能力が不足します。',
        '要件は満たしますが、合計 8 台が必要です。3 つのゾーンに分散すれば 6 台で同じ要件を満たせます。',
        '要件は満たしますが、ゾーンを 1 つ失っても 8 台が残る過剰な構成で、コストが最も高くなります。'
      ],
      ref: { title: 'アプリケーションアーキテクチャにおける Auto Scaling の利点', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/auto-scaling-benefits.html' }
    },
    {
      id: 'c04-q04',
      domain: 2,
      type: 'single',
      text: 'ある企業のアプリケーションは Auto Scaling グループの EC2 インスタンスで動いており、各インスタンスは処理の記録をローカルディスクに書き込んでいます。スケールインでインスタンスが終了すると、まだ転送されていない記録が失われることが分かりました。インスタンスが終了する前に、記録を Amazon S3 にアップロードする時間を確保する必要があります。最も適切な方法はどれですか。',
      choices: [
        '終了時のライフサイクルフックを追加し、待機状態の間にアップロードを実行してからライフサイクルアクションを完了する',
        'ターゲットグループの登録解除の遅延を長くする',
        'グループ内のすべてのインスタンスでスケールイン保護を有効にする',
        'Auto Scaling グループのヘルスチェックの猶予期間を長くする'
      ],
      answer: [0],
      explanation: '終了時のライフサイクルフックを使うと、インスタンスは終了の前に待機状態に入り、その間にログの退避などの独自の処理を実行できます。',
      choiceNotes: [
        '正解。終了時のフックでインスタンスは Terminating:Wait の状態で待機し、アップロードが終わって完了を通知してから終了に進みます。',
        '登録解除の遅延は、処理中のリクエストが終わるのを待つための時間です。その間にインスタンス上で任意の処理を実行させるしくみではありません。',
        'すべてのインスタンスを保護するとスケールインで終了されなくなり、需要が減っても台数を減らせなくなります。',
        '猶予期間は、起動直後のインスタンスをヘルスチェックで異常と判定しないための時間です。終了時の動作には関係しません。'
      ],
      ref: { title: 'Amazon EC2 Auto Scaling のライフサイクルフック', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/lifecycle-hooks.html' }
    },
    {
      id: 'c04-q05',
      domain: 2,
      type: 'single',
      text: 'ある企業が、3 台の EC2 インスタンスで構成される認証サーバーのクラスターを運用しています。アプリケーションの仕様上、3 台は同じサブネットに置く必要があります。調査したところ、3 台のうち 2 台が同じ物理ハードウェア上で動いており、その障害で 2 台が同時に停止するとクラスターが機能しなくなることが分かりました。1 つのハードウェア障害で複数のインスタンスが同時に停止する可能性を小さくするには、どうすればよいですか。',
      choices: [
        '3 台をスプレッドプレイスメントグループで起動する',
        '3 台をクラスタープレイスメントグループで起動する',
        '3 台を Dedicated Instances として起動する',
        'オンデマンドキャパシティ予約を作成し、3 台をその予約の中で起動する'
      ],
      answer: [0],
      explanation: 'スプレッドプレイスメントグループは、インスタンスを 1 台ずつ別々のハードウェアに配置します。少数の重要なインスタンスが同時に停止するのを避けるための戦略です。',
      choiceNotes: [
        '正解。各インスタンスが別々のラックに置かれるので、1 つのハードウェア障害の影響は 1 台に限定されます。',
        'クラスタープレイスメントグループはインスタンスを近接して配置し、ネットワーク性能を高めるものです。同時障害の可能性はむしろ高くなります。',
        'Dedicated Instances はほかのアカウントとハードウェアを共有しないだけで、自社のインスタンス同士が同じホストに置かれることは防げません。',
        'キャパシティ予約は起動できる容量を確保するしくみで、インスタンスをどのハードウェアに置くかは制御しません。'
      ],
      ref: { title: 'プレイスメントグループの配置戦略', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/placement-strategies.html' }
    },
    {
      id: 'c04-q06',
      domain: 3,
      type: 'single',
      text: 'ある研究機関が、流体シミュレーションを EC2 インスタンスのクラスターで実行します。計算は CPU を使い切る処理で、ノード同士が頻繁にデータを交換するため、ノード間のネットワーク遅延が計算時間を大きく左右します。ジョブは数時間で終わり、失敗した場合は最初からやり直せます。計算時間を最も短くできる構成はどれですか。',
      choices: [
        'コンピューティング最適化インスタンスを、単一のアベイラビリティーゾーンのクラスタープレイスメントグループで起動する',
        'コンピューティング最適化インスタンスを、複数のアベイラビリティーゾーンにまたがるスプレッドプレイスメントグループで起動する',
        'バースト可能な汎用インスタンスを、単一のアベイラビリティーゾーンのクラスタープレイスメントグループで起動する',
        'ストレージ最適化インスタンスを、パーティションプレイスメントグループで起動する'
      ],
      answer: [0],
      explanation: 'CPU を使い切る計算にはコンピューティング最適化インスタンスが適しています。ノード間の遅延を最小にするには、インスタンスを 1 つのアベイラビリティーゾーン内で近接して配置するクラスタープレイスメントグループを使います。',
      choiceNotes: [
        '正解。高性能なプロセッサと、近接配置による低遅延・高スループットのノード間通信の両方が得られます。',
        'スプレッドは同時障害を避けるために別々のハードウェアへ分散させる戦略で、ゾーンもまたぐためノード間の遅延が大きくなります。',
        'バースト可能な T 系は CPU 負荷が常に高い処理に向かず、クラスタープレイスメントグループでも使えません。',
        'ストレージ最適化はローカルディスクへの読み書きが多い処理向けです。パーティションは分散システムの障害分離のための戦略で、遅延の短縮が目的ではありません。'
      ],
      ref: { title: 'Amazon EC2 インスタンスのプレイスメントグループ', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/placement-groups.html' }
    },
    {
      id: 'c04-q07',
      domain: 3,
      type: 'single',
      text: 'ある企業の動画変換システムでは、変換の依頼が Amazon SQS キューに入り、Auto Scaling グループの EC2 インスタンスがキューからメッセージを取り出して処理します。依頼の量は不規則に大きく変わり、多いときはキューに長時間滞留します。ソリューションアーキテクトは、処理待ちの量に見合った台数へ自動的に増減させて、滞留を一定の範囲に保ちたいと考えています。最も適切なスケーリングの設定はどれですか。',
      choices: [
        'インスタンス 1 台あたりのキューの滞留メッセージ数をメトリクスにした、ターゲット追跡スケーリングポリシーを設定する',
        'Application Load Balancer のターゲット 1 台あたりのリクエスト数をメトリクスにした、ターゲット追跡スケーリングポリシーを設定する',
        '毎日決まった時刻に希望キャパシティを増減させる、スケジュールされたアクションを設定する',
        'Auto Scaling グループの最小キャパシティを、依頼が最も多いときに必要な台数に設定する'
      ],
      answer: [0],
      explanation: 'キューを処理するワーカーでは、処理待ちの量を表すメトリクスでスケーリングします。インスタンス 1 台あたりの滞留メッセージ数を目標値に保つターゲット追跡なら、滞留量と台数の両方を考慮して増減できます。',
      choiceNotes: [
        '正解。滞留が増えれば台数を増やし、減れば台数を減らすので、処理待ちの量に比例した台数になります。',
        'このワーカーはキューからメッセージを取り出す方式で、ロードバランサー経由のリクエストを受けていません。このメトリクスは処理待ちの量を表しません。',
        '依頼の量は不規則に変わるので、決まった時刻の増減では実際の滞留に追随できません。',
        '常に最大の台数を動かすことになり、依頼が少ない時間帯に無駄なコストがかかります。需要に合わせた増減になりません。'
      ],
      ref: { title: 'Amazon SQS に基づくスケーリングポリシー', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/as-using-sqs-queue.html' }
    },
    {
      id: 'c04-q08',
      domain: 3,
      type: 'single',
      text: 'あるゲーム会社が、UDP を使うリアルタイム対戦ゲームのサーバーを、複数のアベイラビリティーゾーンの EC2 インスタンスで運用します。毎秒数百万のリクエストを処理でき、遅延をできるだけ小さくする必要があります。提携先の企業はファイアウォールで接続先を IP アドレス単位で許可しているため、接続先の IP アドレスが変わらないことも求められています。どの構成が要件を満たしますか。',
      choices: [
        'Network Load Balancer を作成し、アベイラビリティーゾーンごとに Elastic IP アドレスを関連付ける',
        'Application Load Balancer を作成し、パスベースのルーティングでゲームサーバーに振り分ける',
        'Application Load Balancer を作成し、スティッキーセッションを有効にする',
        'Gateway Load Balancer を作成し、ゲームサーバーをターゲットグループに登録する'
      ],
      answer: [0],
      explanation: 'UDP、毎秒数百万のリクエスト、低遅延、固定の IP アドレスという要件はすべて Network Load Balancer の特徴です。NLB はアベイラビリティーゾーンごとに固定の IP アドレスを持ち、Elastic IP アドレスを割り当てることもできます。',
      choiceNotes: [
        '正解。NLB はレイヤー 4 で UDP を扱え、ゾーンごとの固定 IP に Elastic IP アドレスを使えるので、提携先は IP アドレス単位で許可できます。',
        'ALB が扱うのは HTTP と HTTPS で、UDP は扱えません。IP アドレスも固定されません。',
        'スティッキーセッションは同じクライアントを同じターゲットへ送る機能です。ALB が UDP を扱えず、IP アドレスが固定されない点は変わりません。',
        'GWLB はファイアウォールなどの仮想アプライアンスに通信を通すためのもので、クライアントからの通信をアプリケーションサーバーへ負荷分散する用途ではありません。'
      ],
      ref: { title: 'Network Load Balancer とは', url: 'https://docs.aws.amazon.com/ja_jp/elasticloadbalancing/latest/network/introduction.html' }
    },
    {
      id: 'c04-q09',
      domain: 3,
      type: 'multi',
      text: 'ある企業の Web アプリケーションは、Auto Scaling グループの EC2 インスタンスで動いています。新しいインスタンスは、起動時にユーザーデータのスクリプトでミドルウェアとアプリケーションをインストールするため、リクエストを処理できるようになるまで約 12 分かかります。アクセスが不規則に急増したときにスケールアウトが間に合わず、応答が遅くなっています。常時稼働させる台数は増やさずに、スケールアウトの際にインスタンスが処理を始めるまでの時間を短くしたいと考えています。有効な方法はどれですか。（2つ選択）',
      choices: [
        'ミドルウェアとアプリケーションをインストール済みの AMI を作成し、起動テンプレートで指定する',
        'Auto Scaling グループにウォームプールを追加し、初期化済みのインスタンスを停止状態で用意しておく',
        'ヘルスチェックの猶予期間を 0 秒に設定する',
        'ターゲットグループの登録解除の遅延を短くする',
        'Auto Scaling グループの最小キャパシティを最大キャパシティと同じ値にする'
      ],
      answer: [0, 1],
      explanation: '時間がかかっているのは起動時のインストールです。インストール済みの AMI を使えばその時間を省け、ウォームプールを使えば初期化を済ませたインスタンスをすぐにサービスに加えられます。どちらも常時稼働の台数は増えません。',
      choiceNotes: [
        '正解。ソフトウェアを AMI に入れておけば、起動のたびにインストールする時間がなくなります。',
        '正解。ウォームプールの停止状態のインスタンスは初期化が済んでいるので、スケールアウトのときに短時間でサービスに加わります。停止中はインスタンスの料金がかかりません。',
        '猶予期間をなくすと、初期化中のインスタンスが異常と判定されて置き換えられるおそれがあります。起動にかかる時間は短くなりません。',
        '登録解除の遅延はターゲットを外すときの待ち時間で、スケールアウトの速さには関係しません。',
        '常に最大の台数を動かすことになり、常時稼働の台数を増やさないという条件に反します。'
      ],
      ref: { title: 'ウォームプールを使用して起動時間の長いアプリケーションの遅延を減らす', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/ec2-auto-scaling-warm-pools.html' }
    },
    {
      id: 'c04-q10',
      domain: 3,
      type: 'single',
      text: 'ある製薬企業が、数千件の解析ジョブを毎晩実行しています。各ジョブはコンテナ化されていて、完了までに 2〜6 時間かかります。ジョブの件数は日によって大きく変わります。ジョブの実行順の管理と、件数に応じたコンピューティングリソースの確保と解放を自動化し、ジョブ管理用のソフトウェアを自社で運用する負担をなくしたいと考えています。最も適切な解決策はどれですか。',
      choices: [
        'AWS Batch でジョブキューとマネージド型のコンピューティング環境を作成し、ジョブを投入する',
        '各ジョブを AWS Lambda 関数として実装し、Amazon EventBridge のスケジュールで呼び出す',
        'AWS Elastic Beanstalk の Web サーバー環境に、ジョブを実行するアプリケーションをデプロイする',
        'EC2 インスタンスの Auto Scaling グループを作成し、ジョブスケジューラーのソフトウェアをインストールして運用する'
      ],
      answer: [0],
      explanation: 'AWS Batch は、投入されたジョブをキューで管理し、ジョブの量に応じてコンピューティングリソースを自動で確保して実行するフルマネージドのサービスです。バッチ処理用のソフトウェアを自分で導入・運用する必要がありません。',
      choiceNotes: [
        '正解。ジョブのキューイングとスケジューリング、リソースの増減を AWS Batch に任せられ、数時間かかるコンテナのジョブも実行できます。',
        'Lambda 関数には 1 回の実行時間に上限があり、数時間かかるジョブは実行できません。',
        'Web サーバー環境は HTTP リクエストを処理するアプリケーション向けです。ジョブの実行順の管理や、件数に応じたリソースの確保は自分で作り込むことになります。',
        '実現はできますが、ジョブスケジューラーの導入と運用が自社の負担として残り、要件を満たしません。'
      ],
      ref: { title: 'AWS Batch とは', url: 'https://docs.aws.amazon.com/ja_jp/batch/latest/userguide/what-is-batch.html' }
    },
    {
      id: 'c04-q11',
      domain: 4,
      type: 'single',
      text: 'ある企業は、EC2 インスタンスで 24 時間稼働するマイクロサービス群を運用しており、今後 3 年間は同程度のコンピューティング利用が続く見込みです。ただし、来年には一部のサービスを別のインスタンスファミリーへ変更し、一部を AWS Fargate へ移行する計画があります。こうした変更の後も割引が適用され続ける方法で、コンピューティングのコストを削減したいと考えています。最も適切な購入方法はどれですか。',
      choices: [
        'Compute Savings Plans を 3 年の期間で購入する',
        'EC2 Instance Savings Plans を 3 年の期間で購入する',
        'スタンダードリザーブドインスタンスを 3 年の期間で購入する',
        'オンデマンドキャパシティ予約を作成する'
      ],
      answer: [0],
      explanation: 'Compute Savings Plans は、インスタンスファミリーやリージョンを問わず EC2 の利用に適用され、Fargate と Lambda の利用にも適用されます。ファミリーの変更や Fargate への移行の後も割引が続くのは、この購入方法だけです。',
      choiceNotes: [
        '正解。ファミリーを変更しても、EC2 から Fargate へ移行しても、約束した利用額の範囲で割引が適用され続けます。',
        '割引は大きいものの、選んだリージョンの特定のインスタンスファミリーにしか適用されません。ファミリーの変更後や Fargate には適用されません。',
        '特定のインスタンス構成に対する割引で、別の構成への交換もできません。ファミリーの変更後や Fargate には適用されません。',
        'キャパシティ予約は容量を確保するしくみで、料金の割引はありません。'
      ],
      ref: { title: 'Savings Plans のタイプ', url: 'https://docs.aws.amazon.com/ja_jp/savingsplans/latest/userguide/plan-types.html' }
    },
    {
      id: 'c04-q12',
      domain: 4,
      type: 'single',
      text: 'ある企業が、オンプレミスで動かしている商用データベースを EC2 に移行します。この企業は物理コア数に基づく既存のソフトウェアライセンスを保有しており、新たなライセンスを購入せずにそれを使い続けたいと考えています。ライセンスの条件として、ソフトウェアが動く物理サーバーのソケット数とコア数を把握して報告できなければなりません。この要件を満たす方法はどれですか。',
      choices: [
        'Dedicated Hosts を割り当て、その上でインスタンスを起動する',
        'Dedicated Instances としてインスタンスを起動する',
        '共有テナンシーのインスタンスを、スプレッドプレイスメントグループで起動する',
        'ライセンスが含まれた AMI からオンデマンドインスタンスを起動する'
      ],
      answer: [0],
      explanation: 'Dedicated Hosts は物理サーバーをまるごと割り当てるので、ソケット数と物理コア数を把握でき、ソケット単位やコア単位の既存ライセンスを持ち込めます。',
      choiceNotes: [
        '正解。物理サーバーのソケットとコアが見え、同じサーバーにインスタンスを固定できるので、コア単位のライセンスの条件を満たせます。',
        'Dedicated Instances は専用のハードウェアで動きますが、ソケット数やコア数は把握できず、どの物理サーバーで動くかも固定できません。',
        'スプレッドプレイスメントグループはインスタンスを別々のハードウェアに分散させる機能で、物理サーバーの情報は得られません。',
        'ライセンス込みの料金を新たに支払うことになり、既存のライセンスを使い続けるという要件を満たしません。'
      ],
      ref: { title: 'Amazon EC2 Dedicated Hosts', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/dedicated-hosts-overview.html' }
    },
    {
      id: 'c04-q13',
      domain: 4,
      type: 'multi',
      text: 'ある企業のステートレスな Web アプリケーションは、Application Load Balancer の背後の Auto Scaling グループで動いており、現在はすべてオンデマンドインスタンスです。台数は需要に応じて 4〜20 台の間で変動します。コストを下げるためにスポットインスタンスを使いたいと考えていますが、最低限の 4 台は中断されないインスタンスで常に確保し、スポットインスタンスの中断の影響もできるだけ小さくする必要があります。この要件を満たす設定はどれですか。（2つ選択）',
      choices: [
        '起動テンプレートを使い、オンデマンドの基本キャパシティを 4 台にして、それを超える分をスポットインスタンスにする',
        '複数のインスタンスタイプと複数のアベイラビリティーゾーンを指定し、スポットの配分戦略を price-capacity-optimized にする',
        'すべての台数をスポットインスタンスにして、中断されたら Auto Scaling グループに代わりを起動させる',
        'スポットインスタンスに使うインスタンスタイプを、最も安い 1 種類に絞る',
        '4 台分の Savings Plans を購入して、スポットインスタンスの料金に割引を適用する'
      ],
      answer: [0, 1],
      explanation: '1 つの Auto Scaling グループでオンデマンドとスポットを混在させ、オンデマンドの基本キャパシティで中断されない最低限の台数を確保します。スポットは複数のインスタンスタイプとゾーンから、中断されにくい容量プールを選ぶ配分戦略で起動します。',
      choiceNotes: [
        '正解。基本キャパシティの 4 台はオンデマンドで起動されるので中断されず、それを超える変動分をスポットで安くできます。',
        '正解。使える容量プールが増え、中断されにくく価格も低いプールから起動されるので、中断の影響が小さくなります。',
        'すべてがスポットだと、容量が不足したときに 4 台を下回るおそれがあり、中断されない最低限の台数を確保できません。',
        '1 種類に絞ると、その容量プールが不足したときに一斉に中断され、代わりも起動できなくなります。',
        'Savings Plans の割引はスポットインスタンスには適用されません。中断されない 4 台を確保することにもなりません。'
      ],
      ref: { title: '複数のインスタンスタイプと購入オプションを使用する Auto Scaling グループ', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/ec2-auto-scaling-mixed-instances-groups.html' }
    },
    {
      id: 'c04-q14',
      domain: 4,
      type: 'single',
      text: 'あるデータ分析チームは、メモリが 64 GiB の Linux のオンデマンド EC2 インスタンスで分析アプリケーションを動かしています。ルートボリュームは暗号化された EBS ボリュームです。このアプリケーションは、起動後に大量のデータをメモリに読み込むのに約 40 分かかります。利用するのは平日の日中だけで、夜間はインスタンスを動かしておく必要がありません。毎朝すぐに前日の状態から作業を再開でき、インスタンスの費用も抑えられる方法はどれですか。',
      choices: [
        '休止（ハイバネーション）を有効にしてインスタンスを起動し直し、以後は夜間に休止させて朝に開始する',
        '夜間はインスタンスを停止し、朝に開始する',
        '夜間はインスタンスを終了し、朝に AMI から新しいインスタンスを起動する',
        'メモリの大きいインスタンスタイプに変更し、インスタンスを常時稼働させる'
      ],
      answer: [0],
      explanation: '休止はメモリの内容を EBS ルートボリュームに保存してから停止し、開始時に復元します。止まっている間はインスタンスの料金がかからず、開始後はメモリへの読み込みをやり直さずに続きから作業できます。',
      choiceNotes: [
        '正解。夜間のインスタンスの料金をなくしつつ、朝はメモリの内容が復元されるので 40 分の読み込みが不要です。',
        '費用は抑えられますが、停止するとメモリの内容が失われるので、毎朝 40 分の読み込みが必要になります。',
        '終了するとメモリの内容もインスタンスも失われ、毎朝の起動と 40 分の読み込みが必要になります。',
        'すぐに作業できますが、使っていない夜間や休日もインスタンスの料金がかかり、費用を抑えられません。'
      ],
      ref: { title: 'Amazon EC2 インスタンスの休止', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/Hibernate.html' }
    },
    {
      id: 'c04-q15',
      domain: 4,
      type: 'single',
      text: 'ある企業は、8 個のマイクロサービスをそれぞれ別の Auto Scaling グループで運用し、サービスごとに Application Load Balancer を 1 つずつ作成しています。各サービスには orders.example.com のように別々のホスト名で HTTPS でアクセスします。どのロードバランサーも通信量は少なく、ロードバランサーの時間あたりの料金がコストの大きな割合を占めています。アプリケーションを変更せずに、ロードバランサーのコストを削減する方法はどれですか。',
      choices: [
        '1 つの Application Load Balancer に集約し、ホスト名に基づくリスナールールでサービスごとのターゲットグループへ振り分ける',
        '各 Application Load Balancer を Network Load Balancer に置き換える',
        '各 Application Load Balancer のターゲットグループで、クロスゾーン負荷分散を無効にする',
        '1 つの Gateway Load Balancer に集約し、サービスごとのターゲットグループへ振り分ける'
      ],
      answer: [0],
      explanation: 'ALB はホスト名やパスに基づくルールで、1 つのロードバランサーから複数のターゲットグループへ振り分けられます。8 個を 1 個に集約すれば、ロードバランサーの台数に比例する料金を減らせます。',
      choiceNotes: [
        '正解。ホストベースのルーティングで各サービスのターゲットグループへ振り分けられます。複数の証明書も 1 つのリスナーに関連付けられるので、ホスト名はそのまま使えます。',
        'ロードバランサーは 8 個のままで、台数に比例する料金は減りません。NLB はホスト名に基づく振り分けもできません。',
        'クロスゾーン負荷分散は振り分け先の範囲を変える設定で、ロードバランサーの数は減りません。',
        'GWLB は仮想アプライアンスに通信を通すためのもので、HTTP のホスト名でアプリケーションへ振り分けることはできません。'
      ],
      ref: { title: 'Application Load Balancer のリスナールールの条件タイプ', url: 'https://docs.aws.amazon.com/ja_jp/elasticloadbalancing/latest/application/rule-condition-types.html' }
    }
  ]
});
