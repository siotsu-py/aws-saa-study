SAA.register({
  id: 8,
  title: '疎結合・サーバーレス・コンテナ',
  summary: 'キュー・トピック・イベントバス・ワークフローでコンポーネントを疎結合にする方法と、その上で動く AWS Lambda、Amazon API Gateway、コンテナ（Amazon ECS・Amazon EKS・AWS Fargate）の選び方を学びます。',
  tasks: ['2.1', '3.2', '4.2'],
  sections: [
    {
      id: 's1',
      title: '疎結合とイベント駆動の考え方',
      html: `
<p>疎結合とは、コンポーネント同士を直接つながず、間にキューやイベントの仲介役を置いて<strong>互いの障害と負荷を切り離す</strong>設計です。SAA では「どの仲介役を置くか」を要件から選ぶ問題が繰り返し出ます。この節では、選ぶための軸を先に整理します。</p>

<h3>同期と非同期</h3>
<p><span class="k">同期</span>の連携では、呼び出し元は相手の応答を待ちます。相手が遅ければ自分も遅くなり、相手が止まれば自分も失敗します。<span class="k">非同期</span>の連携では、呼び出し元はメッセージを仲介役に預けてすぐに次の処理へ進み、受け側は後から自分のペースで処理します。</p>
<p>非同期にすると、急なアクセス増を仲介役が吸収し（バッファリング）、送る側と受ける側を<strong>別々にスケーリング</strong>でき、片方の障害がもう片方へ伝わりません。その代わり、結果をその場で返せないので、「受け付けた」とだけ応答して、結果は後から通知したり問い合わせてもらったりする作りになります。</p>

<h3>仲介役の 3 つの型</h3>
<figure class="fig"><svg viewBox="0 0 720 388" role="img" aria-label="メッセージングの 3 つの型。キューは送信側から SQS キューを経て 1 つの受信側が取り出す。パブリッシュ／サブスクライブは発行側から SNS トピックを経てすべてのサブスクライバーへ届く。イベントバスはイベント発生元から EventBridge を経て、ルールに一致したターゲットだけへ届く">
  <text class="t-b" x="20" y="58">キュー</text>
  <rect class="b" x="150" y="38" width="120" height="44" rx="6"/>
  <text class="t" x="210" y="65" text-anchor="middle">送信側</text>
  <line class="ln" x1="270" y1="60" x2="316" y2="60" marker-end="url(#arr)"/>
  <rect class="b-o" x="320" y="38" width="140" height="44" rx="6"/>
  <text class="t" x="390" y="65" text-anchor="middle">SQS キュー</text>
  <line class="ln" x1="460" y1="60" x2="526" y2="60" marker-end="url(#arr)"/>
  <rect class="b-b" x="530" y="38" width="170" height="44" rx="6"/>
  <text class="t" x="615" y="65" text-anchor="middle">受信側（ワーカー）</text>
  <text class="t-s" x="425" y="104" text-anchor="middle">受信側がポーリングして取り出す。1 件のメッセージを処理するのは 1 つの受信側</text>
  <line class="ln-d" x1="20" y1="120" x2="700" y2="120"/>

  <text class="t-b" x="20" y="170">パブリッシュ／</text>
  <text class="t-b" x="20" y="190">サブスクライブ</text>
  <rect class="b" x="150" y="156" width="120" height="44" rx="6"/>
  <text class="t" x="210" y="183" text-anchor="middle">発行側</text>
  <line class="ln" x1="270" y1="178" x2="316" y2="178" marker-end="url(#arr)"/>
  <rect class="b-o" x="320" y="156" width="140" height="44" rx="6"/>
  <text class="t" x="390" y="183" text-anchor="middle">SNS トピック</text>
  <line class="ln" x1="460" y1="172" x2="526" y2="155" marker-end="url(#arr)"/>
  <line class="ln" x1="460" y1="184" x2="526" y2="201" marker-end="url(#arr)"/>
  <rect class="b-b" x="530" y="136" width="170" height="36" rx="6"/>
  <text class="t" x="615" y="159" text-anchor="middle">SQS キュー・Lambda</text>
  <rect class="b-b" x="530" y="184" width="170" height="36" rx="6"/>
  <text class="t" x="615" y="207" text-anchor="middle">メール・HTTP など</text>
  <text class="t-s" x="425" y="242" text-anchor="middle">トピックがすべてのサブスクライバーへプッシュする。1 件が全員に届く</text>
  <line class="ln-d" x1="20" y1="258" x2="700" y2="258"/>

  <text class="t-b" x="20" y="321">イベントバス</text>
  <rect class="b" x="150" y="294" width="120" height="44" rx="6"/>
  <text class="t" x="210" y="321" text-anchor="middle">イベント発生元</text>
  <line class="ln" x1="270" y1="316" x2="316" y2="316" marker-end="url(#arr)"/>
  <rect class="b-o" x="320" y="294" width="140" height="44" rx="6"/>
  <text class="t" x="390" y="321" text-anchor="middle">EventBridge</text>
  <line class="ln" x1="460" y1="310" x2="526" y2="293" marker-end="url(#arr)"/>
  <line class="ln" x1="460" y1="322" x2="526" y2="339" marker-end="url(#arr)"/>
  <rect class="b-b" x="530" y="274" width="170" height="36" rx="6"/>
  <text class="t" x="615" y="297" text-anchor="middle">Lambda 関数</text>
  <rect class="b-b" x="530" y="322" width="170" height="36" rx="6"/>
  <text class="t" x="615" y="345" text-anchor="middle">SQS キューなど</text>
  <text class="t-s" x="425" y="378" text-anchor="middle">ルールがイベントの内容を見て、一致したターゲットだけに振り分ける</text>
</svg><figcaption>図8-1 仲介役の 3 つの型: キュー、パブリッシュ／サブスクライブ、イベントバス</figcaption></figure>
<table>
<thead><tr><th>型</th><th>サービス</th><th>届き方</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th>キュー</th><td><span class="k">Amazon SQS</span></td><td>受信側が取りに行く（プル型）。メッセージは取り出されるまで<strong>保持される</strong></td><td>処理の依頼をためておき、ワーカーが自分のペースで 1 件ずつ処理する</td></tr>
<tr><th>パブリッシュ／サブスクライブ</th><td><span class="k">Amazon SNS</span></td><td>トピックが全サブスクライバーへ送る（プッシュ型）。保持はしない</td><td>1 つの出来事を複数の宛先へ同時に知らせる</td></tr>
<tr><th>イベントバス</th><td><span class="k">Amazon EventBridge</span></td><td>ルールがイベントの内容で宛先を決める</td><td>AWS サービスや SaaS のイベントに反応する、内容に応じて宛先を変える</td></tr>
</tbody>
</table>
<p>この 3 つは組み合わせて使います。たとえば SNS はメッセージを配信するだけで、ためておく場所ではありません。届け先が長く止まると、再試行のあとメッセージは失われます。失いたくないメッセージは、届け先に SQS キューを置いて受け止めます。EventBridge のターゲットに SQS キューを指定するのも同じ理由です。</p>

<h3>マイクロサービスと多層アーキテクチャ</h3>
<p><strong>マイクロサービス</strong>は、アプリケーションを機能ごとの小さなサービスに分け、それぞれを独立してデプロイ・スケーリングする設計です。原則は 3 つあります。各サービスを<span class="k">ステートレス</span>にして状態は外部のデータストアに置くこと、サービスごとに自分のデータストアを持つこと、サービス間は API かメッセージだけでやり取りすることです。ステートフルな作りのままでは、台数を減らしたときにセッションなどの状態が失われ、独立したスケーリングができません。</p>
<p><strong>多層アーキテクチャ</strong>は、プレゼンテーション層（Web）、アプリケーション層、データ層に分ける古典的な構成です。層と層の間に<span class="k">ロードバランサー</span>（同期の呼び出し）か<span class="k">キュー</span>（非同期の依頼）を挟むと、各層を別々の Auto Scaling グループで増減できます。Elastic Load Balancing と EC2 Auto Scaling の詳細は第 4 章で扱います。</p>
<div class="note"><h4>オーケストレーションとコレオグラフィ</h4>
<p>複数のサービスにまたがる処理の進め方は 2 通りあります。中央の指揮者が順序を制御する方法（オーケストレーション。AWS Step Functions）と、各サービスがイベントに反応して自律的に動く方法（コレオグラフィ。SNS や EventBridge）です。順序・分岐・再試行を一か所で管理したいなら前者を選びます。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「疎結合にする」「急増時にリクエストを失わない」「層を独立してスケーリングする」→ 間に SQS キューを置く。</li>
<li>「1 つのイベントを複数のシステムへ」→ SNS（ファンアウト）。「イベントの内容で宛先を変える」「SaaS や AWS サービスのイベント」→ EventBridge。</li>
<li>SQS はメッセージを保持する。SNS は配信するだけなので、失えないメッセージは SQS キューで受ける（EventBridge のターゲットも同様）。</li>
<li>水平スケーリングとマイクロサービスの前提はステートレス。状態は外部のデータストアに出す。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'Amazon SQS',
      html: `
<p>Amazon SQS は、サーバーの管理が要らないフルマネージドのメッセージキューです。メッセージは複数のアベイラビリティーゾーンに冗長に保存され、キューにためられる件数に上限はありません。送信側と受信側が同時に動いている必要がなくなるので、疎結合の基本部品になります。</p>

<h3>標準キューと FIFO キュー</h3>
<table>
<thead><tr><th>項目</th><th>標準キュー</th><th>FIFO キュー</th></tr></thead>
<tbody>
<tr><th>順序</th><td>ベストエフォート（入れ替わることがある）</td><td>メッセージグループの中で<span class="k">厳密に先入れ先出し</span></td></tr>
<tr><th>配信</th><td><span class="k">少なくとも 1 回</span>（まれに重複して届く）</td><td>重複を排除する（exactly-once 処理）</td></tr>
<tr><th>スループット</th><td>ほぼ無制限</td><td>API 呼び出しは毎秒 <span class="k">300 回</span>まで（10 件ずつのバッチで毎秒 3,000 メッセージ）。高スループットモードで引き上げられる</td></tr>
<tr><th>キュー名</th><td>任意</td><td>末尾が <span class="k">.fifo</span></td></tr>
<tr><th>選ぶ場面</th><td>大量の処理。順序が問題にならず、重複しても害がない</td><td>順序どおりに 1 回だけ処理する必要がある（注文、決済、在庫の更新）</td></tr>
</tbody>
</table>
<p>FIFO キューでは、送信時に<span class="k">メッセージグループ ID</span> を指定します。順序が守られるのは同じグループの中だけで、グループが違えば並列に処理されます。「顧客ごと」「口座ごと」のように、順序を守りたい単位をグループ ID にするのが定石です。重複の排除は、メッセージ重複排除 ID（または本文のハッシュを使うコンテンツベースの重複排除）によって行われ、同じ ID のメッセージが 5 分以内に再送されても 1 件として扱われます。</p>
<p>標準キューを使うときは、同じメッセージが 2 回届いても結果が変わらないように、受信側の処理を<span class="k">冪等</span>に作ります。</p>

<h3>可視性タイムアウト</h3>
<p>SQS では、受信しただけではメッセージは消えません。受信側が処理を終えてから<strong>明示的に削除</strong>します。受信から削除までの間、同じメッセージを他の受信側に見せないようにする時間が<span class="k">可視性タイムアウト</span>です。既定は <span class="k">30 秒</span>、最大は 12 時間です。</p>
<figure class="fig"><svg viewBox="0 0 720 280" role="img" aria-label="SQS のメッセージの流れ。送信側がキューへ送信し、受信側が受信して、処理後に削除する。受信から可視性タイムアウトの間は他の受信側から見えず、時間内に削除されないと再び配信される。受信回数が maxReceiveCount を超えたメッセージはデッドレターキューへ移動する">
  <rect class="b" x="20" y="50" width="100" height="50" rx="6"/>
  <text class="t" x="70" y="80" text-anchor="middle">送信側</text>
  <line class="ln" x1="120" y1="75" x2="186" y2="75" marker-end="url(#arr)"/>
  <text class="t-s" x="153" y="64" text-anchor="middle">① 送信</text>
  <rect class="b-o" x="190" y="50" width="160" height="50" rx="6"/>
  <text class="t-b" x="270" y="80" text-anchor="middle">SQS キュー</text>
  <line class="ln" x1="350" y1="65" x2="516" y2="65" marker-end="url(#arr)"/>
  <text class="t" x="433" y="54" text-anchor="middle">② 受信する</text>
  <line class="ln" x1="520" y1="88" x2="354" y2="88" marker-end="url(#arr)"/>
  <text class="t" x="433" y="108" text-anchor="middle">③ 処理後に削除する</text>
  <rect class="b-b" x="520" y="50" width="180" height="50" rx="6"/>
  <text class="t" x="610" y="80" text-anchor="middle">受信側（ワーカー）</text>
  <rect class="zone" x="380" y="130" width="320" height="110" rx="8"/>
  <text class="t-b" x="396" y="156">可視性タイムアウト（既定 30 秒）</text>
  <text class="t" x="396" y="180">受信されたメッセージは、この間</text>
  <text class="t" x="396" y="200">他の受信側から見えない。時間内に</text>
  <text class="t" x="396" y="220">削除されないと再び配信される</text>
  <line class="ln" x1="270" y1="100" x2="270" y2="186" marker-end="url(#arr)"/>
  <text class="t-s" x="258" y="132" text-anchor="end">受信回数が上限</text>
  <text class="t-s" x="258" y="148" text-anchor="end">（maxReceiveCount）</text>
  <text class="t-s" x="258" y="164" text-anchor="end">を超えたら移動</text>
  <rect class="b-r" x="190" y="190" width="160" height="50" rx="6"/>
  <text class="t" x="270" y="220" text-anchor="middle">デッドレターキュー</text>
  <text class="t-s" x="270" y="262" text-anchor="middle">処理できないメッセージを隔離して調査する</text>
</svg><figcaption>図8-2 可視性タイムアウトとデッドレターキュー</figcaption></figure>
<p>可視性タイムアウトが処理時間より短いと、処理の途中でメッセージが再び見えるようになり、別の受信側が同じメッセージを処理してしまいます。「処理は成功しているのに重複して処理される」という症状の原因はほぼこれで、対策は<strong>可視性タイムアウトを最大の処理時間より長くする</strong>ことです。逆に受信側が処理中に故障した場合は、タイムアウト後にメッセージが再び配信されるので、処理は失われません。</p>

<h3>デッドレターキュー</h3>
<p>形式が不正なメッセージのように、何度受信しても失敗するメッセージがあると、再配信が繰り返されて正常なメッセージの処理を妨げます。<span class="k">デッドレターキュー（DLQ）</span>は、そうしたメッセージを隔離するための別のキューです。元のキューのリドライブポリシーに <span class="k">maxReceiveCount</span>（最大受信回数）を設定すると、その回数を超えて受信されたメッセージが DLQ へ移されます。DLQ は元のキューと同じアカウント・同じリージョンに作ります。原因を直したあとは、DLQ のメッセージを元のキューへ戻して再処理できます（リドライブ）。</p>

<h3>押さえておく設定と数値</h3>
<table>
<thead><tr><th>設定</th><th>値</th><th>意味</th></tr></thead>
<tbody>
<tr><th>メッセージ保持期間</th><td>既定 <span class="k">4 日</span>、最長 <span class="k">14 日</span></td><td>この期間を過ぎたメッセージは削除される</td></tr>
<tr><th>最大メッセージサイズ</th><td><span class="k">1 MiB</span></td><td>超える場合は本体を S3 に置き、キューにはその参照を流す</td></tr>
<tr><th>可視性タイムアウト</th><td>既定 30 秒、最大 12 時間</td><td>受信後、他の受信側から隠す時間</td></tr>
<tr><th>ロングポーリング</th><td>待機時間は最大 <span class="k">20 秒</span></td><td>メッセージが届くまで応答を待つ</td></tr>
<tr><th>遅延キュー</th><td>0 秒〜最大 <span class="k">15 分</span></td><td>送信された直後のメッセージを隠す時間</td></tr>
</tbody>
</table>
<p><span class="k">ロングポーリング</span>は、キューが空のときにすぐ空の応答を返さず、メッセージが届くまで待つ受信方法です。空の応答が減るので、API 呼び出しの回数と料金を抑えられます。既定のショートポーリングは、空でもすぐに応答します。</p>
<p><span class="k">遅延キュー</span>は、キューに入ったメッセージを一定時間だけ受信側から隠します。可視性タイムアウトが「受信した後」に隠すのに対し、遅延キューは「送信された直後」に隠す点が違います。</p>

<h3>キューの長さに基づくスケーリング</h3>
<p>キューを処理するワーカーの台数は、CPU 使用率ではなく<strong>たまっている仕事の量</strong>で決めるのが適切です。EC2 Auto Scaling では、キューのメッセージ数をインスタンス数で割った<span class="k">インスタンスあたりのバックログ</span>を指標にして、ターゲット追跡スケーリングを行います。メッセージ数だけを指標にすると、現在の台数が考慮されず、必要以上に増やしてしまいます。Amazon ECS のサービスでも同じ考え方（タスクあたりのバックログ）が使えます。AWS Lambda をキューの受信側にすると、この調整は Lambda が自動で行います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「順序どおりに」「重複なく 1 回だけ」→ FIFO キュー。グループごとに並列で処理したい → メッセージグループ ID を分ける。</li>
<li>処理は成功しているのに同じメッセージが重複して処理される → 可視性タイムアウトを処理時間より長くする。</li>
<li>何度も失敗するメッセージを隔離して後で調べる → デッドレターキューと maxReceiveCount。</li>
<li>空の受信が多くてコストがかかる → ロングポーリング。メッセージの処理開始を遅らせる → 遅延キュー。</li>
<li>ワーカーのスケーリング指標は、インスタンス（タスク）あたりのバックログ。</li>
<li>保持期間は最長 14 日。それより長く保存したいデータはキューではなくデータストアに置く。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: 'Amazon SNS とファンアウト',
      html: `
<p>Amazon SNS は、発行側（パブリッシャー）が<span class="k">トピック</span>へ送ったメッセージを、そのトピックに登録されたすべての受信者（サブスクライバー）へ配信する、フルマネージドのパブリッシュ／サブスクライブサービスです。発行側は「誰が受け取るか」を知る必要がなく、受信者の追加や削除は<span class="k">サブスクリプション</span>の操作だけで済みます。</p>

<h3>配信先</h3>
<p>サブスクリプションの配信先には、アプリケーション向けの Amazon SQS キュー、AWS Lambda 関数、HTTP/HTTPS エンドポイント、Amazon Data Firehose と、人に向けたメール、SMS、モバイルプッシュ通知があります。SNS は受け取ったメッセージをすぐに配信する<strong>プッシュ型</strong>で、メッセージをためておく場所ではありません。配信に失敗し続けたメッセージを残したいときは、サブスクリプションにデッドレターキュー（SQS キュー）を設定します。</p>

<h3>ファンアウト: SNS と SQS を組み合わせる</h3>
<p>1 つのメッセージを複数のシステムで<strong>それぞれ確実に</strong>処理したいときは、SNS トピックに<strong>システムごとの SQS キュー</strong>をサブスクライブします。これを<span class="k">ファンアウト</span>と呼びます。発行側はトピックへ 1 回送るだけで、各システムは自分のキューから自分のペースで取り出します。あるシステムが止まっていても、そのシステムのキューにメッセージがたまるだけで、他のシステムには影響しません。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="ファンアウトの構成。注文サービスが SNS トピックへ発行し、トピックにサブスクライブした 3 つの SQS キューへ同じメッセージが届く。在庫の更新、配送の手配、通関の手続きの各システムが自分のキューから取り出す。通関のキューにはフィルターポリシーがあり、海外の注文だけを受け取る">
  <rect class="b" x="20" y="120" width="120" height="50" rx="6"/>
  <text class="t" x="80" y="150" text-anchor="middle">注文サービス</text>
  <line class="ln" x1="140" y1="145" x2="196" y2="145" marker-end="url(#arr)"/>
  <rect class="b-o" x="200" y="120" width="140" height="50" rx="6"/>
  <text class="t-b" x="270" y="150" text-anchor="middle">SNS トピック</text>
  <line class="ln" x1="340" y1="135" x2="406" y2="62" marker-end="url(#arr)"/>
  <line class="ln" x1="340" y1="145" x2="406" y2="145" marker-end="url(#arr)"/>
  <line class="ln" x1="340" y1="155" x2="406" y2="228" marker-end="url(#arr)"/>
  <rect class="b-g" x="410" y="40" width="130" height="40" rx="6"/>
  <text class="t" x="475" y="65" text-anchor="middle">SQS キュー</text>
  <rect class="b-g" x="410" y="125" width="130" height="40" rx="6"/>
  <text class="t" x="475" y="150" text-anchor="middle">SQS キュー</text>
  <rect class="b-g" x="410" y="210" width="130" height="40" rx="6"/>
  <text class="t" x="475" y="235" text-anchor="middle">SQS キュー</text>
  <line class="ln" x1="540" y1="60" x2="586" y2="60" marker-end="url(#arr)"/>
  <line class="ln" x1="540" y1="145" x2="586" y2="145" marker-end="url(#arr)"/>
  <line class="ln" x1="540" y1="230" x2="586" y2="230" marker-end="url(#arr)"/>
  <rect class="b-b" x="590" y="40" width="110" height="40" rx="6"/>
  <text class="t" x="645" y="65" text-anchor="middle">在庫の更新</text>
  <rect class="b-b" x="590" y="125" width="110" height="40" rx="6"/>
  <text class="t" x="645" y="150" text-anchor="middle">配送の手配</text>
  <rect class="b-b" x="590" y="210" width="110" height="40" rx="6"/>
  <text class="t" x="645" y="235" text-anchor="middle">通関の手続き</text>
  <text class="t-s" x="475" y="270" text-anchor="middle">フィルターポリシー:</text>
  <text class="t-s" x="475" y="286" text-anchor="middle">海外の注文だけを受け取る</text>
  <text class="t-s" x="20" y="206">発行側はトピックへ</text>
  <text class="t-s" x="20" y="222">1 回送るだけでよい</text>
</svg><figcaption>図8-3 SNS と SQS によるファンアウトとメッセージフィルタリング</figcaption></figure>
<p>1 つの SQS キューを複数のシステムで共有してもファンアウトにはなりません。キューのメッセージは 1 つの受信側が処理したら削除されるので、他のシステムには届かないからです。「同じメッセージを全員に」は SNS、「確実に受け止める」は SQS、と役割を分けて考えます。</p>

<h3>メッセージフィルタリング</h3>
<p>既定では、サブスクライバーはトピックのすべてのメッセージを受け取ります。サブスクリプションに<span class="k">フィルターポリシー</span>（JSON）を設定すると、メッセージ属性または本文の内容が条件に一致するメッセージだけを受け取れます。受信側のコードで不要なメッセージを捨てる必要がなくなり、種類ごとにトピックを分ける必要もなくなります。</p>

<h3>FIFO トピック</h3>
<p>順序と重複排除を保ったままファンアウトしたいときは、<span class="k">SNS FIFO トピック</span>に SQS FIFO キューをサブスクライブします。FIFO トピックは、メール、SMS、HTTP/HTTPS エンドポイントのような利用者側のエンドポイントへは配信できません。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>1 つのイベントを複数のシステムが独立して処理する → SNS トピック＋システムごとの SQS キュー（ファンアウト）。</li>
<li>S3 のイベントを複数の処理に渡したい、といった場合も、いったん SNS トピックへ送ってファンアウトする。</li>
<li>サブスクライバーごとに必要なメッセージだけを受け取る → サブスクリプションのフィルターポリシー。</li>
<li>メールや SMS で人に通知する → SNS。SQS は人に通知するサービスではない。</li>
<li>順序を保ったファンアウト → SNS FIFO トピック＋SQS FIFO キュー。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'EventBridge・Step Functions・Amazon MQ・AppFlow',
      html: `
<p>SQS と SNS 以外にも、用途のはっきりした連携サービスが 4 つあります。イベントを内容で振り分ける EventBridge、処理の順序を制御する Step Functions、既存のメッセージブローカーを受け入れる Amazon MQ、SaaS とデータをやり取りする AppFlow です。</p>

<h3>Amazon EventBridge</h3>
<p>Amazon EventBridge（旧称 CloudWatch Events）は、<span class="k">イベントバス</span>に届いたイベントを<span class="k">ルール</span>で評価し、一致したイベントをターゲットへ送るサーバーレスのサービスです。ルールには<span class="k">イベントパターン</span>（イベントのどの項目がどの値なら一致とするか）を書き、1 つのルールに最大 5 つのターゲット（Lambda 関数、SQS キュー、SNS トピック、Step Functions のステートマシンなど）を指定できます。</p>
<figure class="fig"><svg viewBox="0 0 720 270" role="img" aria-label="EventBridge の構成。AWS サービス、自社アプリケーション、SaaS パートナーがイベントバスへイベントを送る。イベントバスのルールがイベントパターンに一致したイベントを、Lambda 関数、SQS キュー、Step Functions などのターゲットへ送る。イベントバスはイベントをアーカイブして再生できる">
  <rect class="b" x="20" y="40" width="160" height="40" rx="6"/>
  <text class="t" x="100" y="65" text-anchor="middle">AWS サービス</text>
  <rect class="b" x="20" y="110" width="160" height="40" rx="6"/>
  <text class="t" x="100" y="135" text-anchor="middle">自社アプリケーション</text>
  <rect class="b" x="20" y="180" width="160" height="40" rx="6"/>
  <text class="t" x="100" y="205" text-anchor="middle">SaaS パートナー</text>
  <line class="ln" x1="180" y1="60" x2="236" y2="60" marker-end="url(#arr)"/>
  <line class="ln" x1="180" y1="130" x2="236" y2="130" marker-end="url(#arr)"/>
  <line class="ln" x1="180" y1="200" x2="236" y2="200" marker-end="url(#arr)"/>
  <rect class="zone" x="240" y="24" width="240" height="212" rx="8"/>
  <text class="t-b" x="256" y="48">イベントバス</text>
  <rect class="b-o" x="256" y="64" width="208" height="40" rx="6"/>
  <text class="t" x="360" y="89" text-anchor="middle">ルール: 注文が作成された</text>
  <rect class="b-o" x="256" y="120" width="208" height="40" rx="6"/>
  <text class="t" x="360" y="145" text-anchor="middle">ルール: EC2 が停止した</text>
  <rect class="b-p" x="256" y="176" width="208" height="40" rx="6"/>
  <text class="t" x="360" y="201" text-anchor="middle">アーカイブと再生</text>
  <line class="ln" x1="464" y1="78" x2="536" y2="60" marker-end="url(#arr)"/>
  <line class="ln" x1="464" y1="90" x2="536" y2="126" marker-end="url(#arr)"/>
  <line class="ln" x1="464" y1="140" x2="536" y2="196" marker-end="url(#arr)"/>
  <rect class="b-b" x="540" y="40" width="160" height="40" rx="6"/>
  <text class="t" x="620" y="65" text-anchor="middle">Lambda 関数</text>
  <rect class="b-b" x="540" y="110" width="160" height="40" rx="6"/>
  <text class="t" x="620" y="135" text-anchor="middle">SQS キュー</text>
  <rect class="b-b" x="540" y="180" width="160" height="40" rx="6"/>
  <text class="t" x="620" y="205" text-anchor="middle">Step Functions</text>
  <text class="t-s" x="360" y="258" text-anchor="middle">イベントパターンに一致したルールが、ターゲット（1 つのルールに最大 5 つ）へイベントを送る</text>
</svg><figcaption>図8-4 EventBridge のイベントバス、ルール、ターゲット</figcaption></figure>
<p>イベントの送り手は 3 種類あります。EC2 インスタンスの状態変化のような <strong>AWS サービスのイベント</strong>は、各アカウントの<span class="k">デフォルトのイベントバス</span>に自動的に届きます。<strong>自社アプリケーションのイベント</strong>は、自分で作るカスタムイベントバスへ送ります。<strong>SaaS のイベント</strong>は、対応している SaaS 事業者が用意する<span class="k">パートナーイベントソース</span>を受け入れることで、ポーリングのコードを書かずに受け取れます。</p>
<ul>
<li><strong>アーカイブと再生</strong>: イベントを保存しておき、障害からの復旧や新機能の検証のときに、元のイベントバスへもう一度流せます。</li>
<li><span class="k">EventBridge Scheduler</span>: cron 式や rate 式による定期実行と、1 回限りの実行を管理するサーバーレスのスケジューラです。「毎晩 2 時に Lambda 関数や ECS タスクを起動する」といった用途に使います。イベントバスのルールでもスケジュールを組めますが、現在は Scheduler が推奨されています。</li>
<li><span class="k">EventBridge Pipes</span>: 1 つのソース（SQS キュー、Kinesis ストリーム、DynamoDB ストリーム、Amazon MQ など）から 1 つのターゲットへの、1 対 1 の接続です。途中でフィルタリングとデータの付加（エンリッチメント）ができます。多対多の振り分けはイベントバスの役割です。</li>
</ul>

<h3>SNS と EventBridge の使い分け</h3>
<table>
<thead><tr><th>観点</th><th>Amazon SNS</th><th>Amazon EventBridge</th></tr></thead>
<tbody>
<tr><th>得意なこと</th><td>1 つのメッセージを多数の宛先へ素早く配る</td><td>多数の発生元のイベントを、内容に応じて振り分ける</td></tr>
<tr><th>イベントの発生元</th><td>自分で発行するアプリケーション、SNS へ通知できる AWS サービス</td><td>AWS サービス、自社アプリケーション、<span class="k">SaaS パートナー</span></td></tr>
<tr><th>振り分け</th><td>サブスクリプションのフィルターポリシー</td><td>ルールのイベントパターン</td></tr>
<tr><th>人への通知</th><td><span class="k">メール・SMS・モバイルプッシュ</span>に対応</td><td>直接は送らない（SNS をターゲットにする）</td></tr>
<tr><th>そのほか</th><td>FIFO トピックで順序を保てる</td><td>アーカイブと再生、スケジュール実行</td></tr>
</tbody>
</table>

<h3>AWS Step Functions</h3>
<p>AWS Step Functions は、複数の処理を<strong>決まった順序・分岐・並列で実行する</strong>ワークフロー（ステートマシン）を定義して動かすサービスです。Lambda 関数が次の Lambda 関数を直接呼ぶ作りにすると、再試行や分岐のロジックがコードに散らばり、どこまで進んだかも分かりません。Step Functions に順序の制御を任せると、各ステップは自分の仕事だけに集中でき、実行の進み具合を画面で確認できます。</p>
<p>ワークフローは、作業を行う Task、条件分岐の Choice、並列実行の Parallel、配列の要素ごとに繰り返す Map、待機の Wait などの状態を組み合わせて作ります。エラー処理は各状態に宣言的に書けます。<span class="k">Retry</span> は間隔を広げながらの再試行、<span class="k">Catch</span> は失敗時に別の状態（後始末の処理など）へ進む指定です。</p>
<table>
<thead><tr><th>項目</th><th>標準ワークフロー</th><th>Express ワークフロー</th></tr></thead>
<tbody>
<tr><th>最長の実行時間</th><td><span class="k">1 年</span></td><td><span class="k">5 分</span></td></tr>
<tr><th>実行の保証</th><td>exactly-once（各ステップは 1 回だけ実行）</td><td>at-least-once（非同期の場合）</td></tr>
<tr><th>課金</th><td>状態遷移の回数</td><td>実行回数・実行時間・メモリ</td></tr>
<tr><th>待機の方法</th><td>ジョブの完了待ち、<span class="k">コールバック</span>（タスクトークン）による外部からの応答待ちが使える</td><td>どちらも使えない</td></tr>
<tr><th>選ぶ場面</th><td>長時間の処理、人の承認待ち、決済のように重複して実行できない処理、監査のために履歴が必要な処理</td><td>大量・短時間のイベント処理（ストリーミングデータの変換、モバイルのバックエンドなど）</td></tr>
</tbody>
</table>

<h3>Amazon MQ</h3>
<p>Amazon MQ は、<span class="k">Apache ActiveMQ</span> と <span class="k">RabbitMQ</span> のマネージドメッセージブローカーです。JMS などの標準 API と、AMQP、MQTT、STOMP、OpenWire といった標準プロトコルにそのまま対応しているので、オンプレミスのメッセージブローカーを使っているアプリケーションを、<strong>メッセージング部分のコードを書き換えずに</strong>移行できます。多くの場合、接続先のエンドポイントを変えるだけで済みます。</p>
<p>ActiveMQ では、2 つのアベイラビリティーゾーンに 1 台ずつブローカーを置く<span class="k">アクティブ/スタンバイ</span>構成で高可用性を確保します。一方、新しく作るアプリケーションであれば、容量の見積もりもブローカーの管理も要らない SQS と SNS を選ぶのが基本です。</p>

<h3>Amazon AppFlow</h3>
<p>Amazon AppFlow は、Salesforce や Zendesk のような <span class="k">SaaS アプリケーション</span>と、Amazon S3 や Amazon Redshift などの AWS サービスとの間で、コードを書かずに<strong>データを転送する</strong>フルマネージドサービスです。フローの実行は、オンデマンド、スケジュール、SaaS 側のイベントのいずれかで起動します。EventBridge が SaaS の「出来事」を受けて処理を起動するのに対し、AppFlow は SaaS の「データ（レコード）」を AWS へ運ぶ、と区別します。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>AWS サービスの状態変化に反応する、SaaS パートナーのイベントを受ける、イベントの内容で宛先を変える → EventBridge。</li>
<li>決まった時刻・間隔で処理を起動する → EventBridge Scheduler。</li>
<li>複数ステップの順序・分岐・再試行を管理する、人の承認を待つ → Step Functions（長時間や承認待ちは標準ワークフロー）。</li>
<li>大量で短時間（5 分以内）のワークフローを安く回す → Express ワークフロー。</li>
<li>既存の ActiveMQ・RabbitMQ、JMS・AMQP・MQTT を使うアプリケーションをコード変更なしで移行する → Amazon MQ。</li>
<li>Salesforce などの SaaS のデータを S3 や Redshift へ定期的に取り込む → Amazon AppFlow。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'AWS Lambda',
      html: `
<p>AWS Lambda は、サーバーを用意せずにコード（関数）を実行するサービスです。イベントが発生したときだけ実行環境が起動し、リクエスト数に合わせて自動的にスケールします。料金は<span class="k">リクエスト数と実行時間</span>（割り当てたメモリ量に比例）で決まり、実行されていない間はかかりません。</p>

<h3>3 つの呼び出し方</h3>
<figure class="fig"><svg viewBox="0 0 720 296" role="img" aria-label="Lambda の 3 つの呼び出し方。同期呼び出しでは API Gateway や ALB が関数を呼び、結果を待つ。非同期呼び出しでは S3、SNS、EventBridge からのイベントを Lambda が内部キューに入れてから関数を実行し、失敗すると 2 回再試行する。イベントソースマッピングでは Lambda が SQS や Kinesis をポーリングして、バッチで関数を呼ぶ">
  <text class="t-b" x="20" y="55">同期</text>
  <rect class="b" x="130" y="30" width="200" height="40" rx="6"/>
  <text class="t" x="230" y="55" text-anchor="middle">API Gateway・ALB</text>
  <line class="ln" x1="336" y1="50" x2="534" y2="50" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text class="t-s" x="435" y="40" text-anchor="middle">要求と応答</text>
  <rect class="b-o" x="540" y="30" width="150" height="40" rx="6"/>
  <text class="t-b" x="615" y="55" text-anchor="middle">Lambda 関数</text>
  <text class="t" x="130" y="92">呼び出し元が結果を待つ。エラーは呼び出し元に返る</text>
  <line class="ln-d" x1="20" y1="108" x2="700" y2="108"/>

  <text class="t-b" x="20" y="149">非同期</text>
  <rect class="b" x="130" y="124" width="200" height="40" rx="6"/>
  <text class="t" x="230" y="149" text-anchor="middle">S3・SNS・EventBridge</text>
  <line class="ln" x1="330" y1="144" x2="381" y2="144" marker-end="url(#arr)"/>
  <rect class="b" x="385" y="124" width="100" height="40" rx="6"/>
  <text class="t" x="435" y="149" text-anchor="middle">内部キュー</text>
  <line class="ln" x1="485" y1="144" x2="536" y2="144" marker-end="url(#arr)"/>
  <rect class="b-o" x="540" y="124" width="150" height="40" rx="6"/>
  <text class="t-b" x="615" y="149" text-anchor="middle">Lambda 関数</text>
  <text class="t" x="130" y="186">すぐに受け付けて後で実行する。失敗すると 2 回再試行し、送信先や DLQ へ送れる</text>
  <line class="ln-d" x1="20" y1="202" x2="700" y2="202"/>

  <text class="t-b" x="20" y="236">イベントソース</text>
  <text class="t-b" x="20" y="256">マッピング</text>
  <rect class="b" x="130" y="218" width="200" height="40" rx="6"/>
  <text class="t" x="230" y="243" text-anchor="middle">SQS・Kinesis など</text>
  <line class="ln" x1="536" y1="238" x2="334" y2="238" marker-end="url(#arr)"/>
  <text class="t-s" x="435" y="228" text-anchor="middle">ポーリングして取得</text>
  <rect class="b-o" x="540" y="218" width="150" height="40" rx="6"/>
  <text class="t-b" x="615" y="243" text-anchor="middle">Lambda 関数</text>
  <text class="t" x="130" y="280">Lambda がキューやストリームを読み、バッチにまとめて関数を呼ぶ</text>
</svg><figcaption>図8-5 Lambda の 3 つの呼び出し方</figcaption></figure>
<table>
<thead><tr><th>呼び出し方</th><th>代表的なイベントソース</th><th>失敗したとき</th></tr></thead>
<tbody>
<tr><th>同期</th><td>API Gateway、Application Load Balancer、Amazon Cognito</td><td>エラーが呼び出し元に返る。再試行するかどうかは呼び出し元が決める</td></tr>
<tr><th>非同期</th><td>Amazon S3、Amazon SNS、EventBridge</td><td>Lambda が自動で <span class="k">2 回</span>再試行する。それでも失敗したイベントは破棄される</td></tr>
<tr><th><span class="k">イベントソースマッピング</span></th><td>Amazon SQS、Kinesis、DynamoDB Streams、Amazon MSK、Amazon MQ</td><td>SQS の場合、メッセージは可視性タイムアウト後にキューへ戻り、再び処理される</td></tr>
</tbody>
</table>
<p>非同期呼び出しで破棄されるイベントを残すには、関数に<span class="k">失敗時の送信先</span>（SQS キュー、SNS トピック、S3 バケット、別の Lambda 関数、EventBridge のイベントバス）か、デッドレターキュー（SQS の標準キューまたは SNS の標準トピック）を設定します。送信先のほうが、エラーの内容を含む詳しい記録を受け取れます。</p>
<p>SQS をイベントソースにするときは、キューの可視性タイムアウトを<strong>関数のタイムアウトの 6 倍以上</strong>にすることが推奨されています。何度も失敗するメッセージを隔離する DLQ は、関数ではなく<strong>元の SQS キュー</strong>に設定します。Kinesis などのストリーミングは第 11 章で扱います。</p>

<h3>上限とメモリ設定</h3>
<table>
<thead><tr><th>項目</th><th>値</th></tr></thead>
<tbody>
<tr><th>タイムアウト（1 回の実行時間）</th><td>既定 3 秒、最大 <span class="k">30 分</span>（1,800 秒）</td></tr>
<tr><th>メモリ</th><td>128 MB〜<span class="k">10,240 MB</span></td></tr>
<tr><th>一時ストレージ（/tmp）</th><td>512 MB〜10,240 MB</td></tr>
<tr><th>ペイロード</th><td>同期は要求・応答とも 6 MB、非同期は 1 MB</td></tr>
<tr><th>同時実行数</th><td>リージョンごとに既定 <span class="k">1,000</span>（引き上げを申請できる）</td></tr>
</tbody>
</table>
<div class="note"><h4>タイムアウトの上限について</h4>
<p>古い教材や問題集では、Lambda のタイムアウトの上限が 15 分と書かれていることがあります。本書は現行の公式ドキュメントの値（30 分）に合わせています。どちらの値でも、「数時間かかるバッチ処理」や「常時待ち受けるサーバー」が Lambda に向かないという判断は変わりません。</p></div>
<p>Lambda では CPU を直接指定できません。<strong>CPU の性能は、設定したメモリ量に比例して割り当てられます</strong>（1,769 MB で 1 vCPU 相当）。メモリが余っていても、CPU を多く使う処理が遅いときは<span class="k">メモリ設定を増やす</span>と速くなります。実行時間が短くなれば、メモリの単価が上がっても総額が下がることがあります。</p>

<h3>同時実行数とコールドスタート</h3>
<p>同時実行数は、その瞬間に処理中のリクエストの数です。リージョン全体の上限をすべての関数で共有するので、1 つの関数が急増すると他の関数がスロットリングされることがあります。また、新しい実行環境の初期化（コードの読み込みやランタイムの起動）には時間がかかり、これを<span class="k">コールドスタート</span>と呼びます。</p>
<table>
<thead><tr><th>設定</th><th>働き</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">予約済み同時実行</span></th><td>その関数専用の同時実行数を確保し、同時に<strong>上限</strong>にもなる。追加料金はない</td><td>重要な関数の枠を確保する。下流のデータベースを守るために関数の並列数を抑える</td></tr>
<tr><th><span class="k">プロビジョンド同時実行</span></th><td>指定した数の実行環境を<strong>初期化済みで待機</strong>させる。追加料金がかかる</td><td>コールドスタートをなくし、一貫して低い遅延で応答する</td></tr>
</tbody>
</table>
<p>予約済み同時実行は枠を確保するだけで、実行環境を温めておくわけではありません。「最初のリクエストが遅い」という問題に効くのはプロビジョンド同時実行です。Java などのランタイムでは、初期化済みの状態のスナップショットから起動する Lambda SnapStart も使えます。</p>

<h3>VPC 内のリソースへのアクセス</h3>
<p>既定では、Lambda 関数は Lambda が管理するネットワークで動き、インターネットには出られますが、利用者の VPC の中にあるリソースには届きません。プライベートサブネットの RDS や ElastiCache に接続するには、関数に VPC のサブネットとセキュリティグループを指定して<span class="k">VPC に接続</span>します。</p>
<p>VPC に接続した関数は、その VPC の経路でしか通信できなくなります。パブリックサブネットに接続してもパブリック IP アドレスは付かないので、インターネットへ出るには、<strong>プライベートサブネットに接続して <span class="k">NAT ゲートウェイ</span>を経由</strong>させます。多数の実行環境からリレーショナルデータベースへ接続して接続数が足りなくなる問題には、RDS Proxy を間に置きます。</p>

<h3>レイヤーと実行ロール</h3>
<p><span class="k">レイヤー</span>は、ライブラリや共通のコードを関数本体とは別の zip にまとめ、複数の関数で共有する仕組みです。1 つの関数に 5 つまで追加できます。</p>
<p>関数が他の AWS サービスを呼び出す権限は、関数に割り当てる IAM ロールである<span class="k">実行ロール</span>で与えます。アクセスキーをコードや環境変数に書く必要はありません。逆に、S3 や SNS などが関数を呼び出すための許可は、関数側のリソースベースのポリシーで与えます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>1 回の実行が上限（30 分）を超える処理、常時稼働するプロセスには Lambda を選ばない。コンテナ（Fargate）や EC2、または Step Functions で処理を分割する。</li>
<li>CPU を多く使う関数が遅い → メモリ設定を増やす（CPU も比例して増える）。</li>
<li>最初のリクエストが遅い、一貫した低遅延が必要 → プロビジョンド同時実行。</li>
<li>関数がデータベースへ接続しすぎる、他の関数の枠を食いつぶす → 予約済み同時実行で上限を設ける。</li>
<li>S3 などからの非同期呼び出しで失敗したイベントを残す → 失敗時の送信先、またはデッドレターキュー。</li>
<li>VPC 内の RDS に接続する → 関数を VPC に接続する。その関数がインターネットにも出る → NAT ゲートウェイ。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'Amazon API Gateway とサーバーレスの構成',
      html: `
<p>Amazon API Gateway は、API の公開・認証・流量制御・監視を引き受けるフルマネージドの「API の玄関」です。背後に Lambda 関数、HTTP エンドポイント、AWS サービスを置き、クライアントからのリクエストを受けて中継します。</p>

<h3>API の種類</h3>
<table>
<thead><tr><th>種類</th><th>特徴</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">REST API</span></th><td>機能が最も多い。API キー、使用量プラン、キャッシュ、リクエストの検証、AWS WAF との統合、プライベート API</td><td>API の管理機能が必要なとき</td></tr>
<tr><th><span class="k">HTTP API</span></th><td>機能を絞った分、REST API より低価格。エンドポイントはリージョンのみ</td><td>Lambda や HTTP バックエンドへの単純な中継を安く行いたいとき</td></tr>
<tr><th><span class="k">WebSocket API</span></th><td>接続を維持し、サーバー側からもクライアントへ送信できる双方向通信</td><td>チャット、リアルタイムのダッシュボードや通知</td></tr>
</tbody>
</table>

<h3>エンドポイントタイプ（REST API）</h3>
<table>
<thead><tr><th>タイプ</th><th>リクエストの経路</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">エッジ最適化</span></th><td>最寄りの CloudFront の拠点を経由する（REST API の既定）</td><td>クライアントが世界各地に分散している</td></tr>
<tr><th><span class="k">リージョン</span></th><td>リージョンのエンドポイントへ直接届く</td><td>クライアントが同じリージョンにいる。自分の CloudFront ディストリビューションと組み合わせたい</td></tr>
<tr><th><span class="k">プライベート</span></th><td>VPC の<span class="k">インターフェイス VPC エンドポイント</span>からだけ届く</td><td>社内システムなど、インターネットに公開しない API</td></tr>
</tbody>
</table>

<h3>スロットリング、使用量プラン、キャッシュ</h3>
<p>API Gateway は、決められたレートを超えたリクエストを抑制し（<span class="k">スロットリング</span>）、クライアントに <span class="k">429 Too Many Requests</span> を返します。上限はアカウント全体のほか、ステージやメソッドごとに設定でき、バックエンドを過負荷から守れます。</p>
<p>クライアントごとに制限をかけたいときは、クライアントに <span class="k">API キー</span>を配り、<span class="k">使用量プラン</span>でキーごとのスロットリング（レート）とクォータ（期間内の総リクエスト数）を決めます。特定の利用者の大量アクセスが他の利用者に影響するのを防げます。API キーと使用量プランは REST API の機能です。</p>
<p>同じリクエストが繰り返し届く API では、ステージの<span class="k">キャッシュ</span>を有効にすると、API Gateway がバックエンドの応答を保存し、TTL（既定 300 秒、最大 3,600 秒）の間はバックエンドを呼ばずに応答します。バックエンドの負荷と応答時間の両方が下がります。キャッシュも REST API の機能で、容量に応じた時間課金があります。</p>
<div class="note"><h4>統合のタイムアウト</h4>
<p>API Gateway がバックエンドの応答を待つ時間は、既定で最大 29 秒です。それより長くかかる処理は、API ではリクエストを受け付けて SQS キューや Step Functions に渡すだけにし、処理は非同期で行います。</p></div>

<h3>アクセス制御</h3>
<table>
<thead><tr><th>方法</th><th>誰を通すか</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">IAM 認可</span></th><td>署名付きリクエストを送れる IAM ユーザー・ロール</td><td>AWS 内のサービスや、IAM の認証情報を持つクライアントからの呼び出し</td></tr>
<tr><th><span class="k">Cognito オーソライザー</span></th><td>Amazon Cognito ユーザープールで認証されたユーザー</td><td>Web・モバイルアプリの利用者のサインイン（Cognito は第 9 章で扱います）</td></tr>
<tr><th><span class="k">Lambda オーソライザー</span></th><td>Lambda 関数が、トークンやヘッダーを検証して許可したリクエスト</td><td>独自の認証方式や、外部の ID プロバイダーのトークンを使う</td></tr>
<tr><th>リソースポリシー</th><td>指定した送信元 IP アドレスや VPC エンドポイント</td><td>呼び出し元のネットワークで制限する</td></tr>
</tbody>
</table>

<h3>サーバーレスの代表的な構成</h3>
<ul>
<li><strong>Web・モバイルのバックエンド</strong>: API Gateway → Lambda → <span class="k">DynamoDB</span>。3 つともリクエストに応じて自動でスケールし、サーバーの管理がありません。静的なコンテンツは S3 と CloudFront から配信します。DynamoDB は第 6 章で扱います。</li>
<li><strong>ファイルの加工</strong>: S3 へのアップロード（イベント通知）→ Lambda。サムネイルの作成やメタデータの抽出など、ファイルが置かれたときだけ動く処理に向きます。</li>
<li><strong>非同期のジョブ処理</strong>: API Gateway や Web 層 → SQS → Lambda。急増したリクエストをキューが受け止め、Lambda がたまった量に応じて並列に処理します。</li>
</ul>
<p>できあがったサーバーレスアプリケーションを探して自分のアカウントにデプロイしたり、自作のものを組織内や一般に公開したりする場所が <span class="k">AWS Serverless Application Repository</span> です。また、<span class="k">AWS Amplify</span> は、Web アプリケーションのビルドとホスティングに加え、サインインやデータベースなどのバックエンドをまとめて用意できる、フロントエンド開発者向けのサービスです。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>サーバーを管理せずにスケールする API → API Gateway＋Lambda＋DynamoDB。</li>
<li>提携先ごとに呼び出し回数を制限する → API キーと使用量プラン（REST API）。</li>
<li>同じ応答を何度も生成していて遅い → API Gateway のキャッシュ（REST API）。</li>
<li>機能は最小限でよく、費用を抑えたい → HTTP API。双方向のリアルタイム通信 → WebSocket API。</li>
<li>VPC 内からだけ呼べる API → プライベート API とインターフェイス VPC エンドポイント。</li>
<li>利用者のサインインは Cognito オーソライザー、独自のトークン検証は Lambda オーソライザー。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: 'コンテナ: ECR・ECS・EKS・Fargate',
      html: `
<p>コンテナは、アプリケーションとその実行に必要なもの（ランタイム、ライブラリ、設定）を 1 つの<strong>イメージ</strong>にまとめ、どの環境でも同じように動かす技術です。AWS では、イメージを保管するレジストリ、コンテナを配置・維持するオーケストレーター、実際に動かす基盤を、それぞれ選んで組み合わせます。</p>

<h3>コンテナを選ぶ場面</h3>
<ul>
<li>既存のアプリケーションを、コードを大きく変えずにクラウドへ移したい（Lambda のイベント駆動の形に書き直したくない）。</li>
<li>常時稼働するサーバーや、Lambda の実行時間の上限を超える長い処理を動かしたい。</li>
<li>開発・テスト・本番で同じ環境を再現したい、オンプレミスや他のクラウドへも持ち運びたい。</li>
<li>マイクロサービスごとに言語やライブラリが違っても、同じ方法でデプロイ・スケーリングしたい。</li>
</ul>

<h3>Amazon ECR</h3>
<p>Amazon ECR は、コンテナイメージを保管するフルマネージドの<span class="k">レジストリ</span>です。IAM によるアクセス制御、プッシュ時の脆弱性スキャン、古いイメージを自動で削除するライフサイクルポリシー、リージョン間・アカウント間のレプリケーションを備えています。ECS・EKS・Lambda は、ECR のイメージをそのまま使えます。</p>

<h3>Amazon ECS の構成要素</h3>
<p>Amazon ECS は、AWS 独自のフルマネージドな<span class="k">コンテナオーケストレーション</span>サービスです。制御用のサーバー（コントロールプレーン）を利用者が管理する必要はありません。</p>
<figure class="fig"><svg viewBox="0 0 720 314" role="img" aria-label="Amazon ECS の構成要素。Amazon ECR に保管したコンテナイメージをタスク定義が参照する。ECS クラスターの中で、サービスがタスク定義から必要な数のタスクを起動して維持する。タスクは AWS Fargate または EC2 インスタンスの上で動く">
  <rect class="b-g" x="30" y="40" width="140" height="50" rx="6"/>
  <text class="t-b" x="100" y="62" text-anchor="middle">Amazon ECR</text>
  <text class="t-s" x="100" y="80" text-anchor="middle">イメージを保管</text>
  <line class="ln" x1="100" y1="90" x2="100" y2="136" marker-end="url(#arr)"/>
  <rect class="b-p" x="30" y="140" width="140" height="60" rx="6"/>
  <text class="t-b" x="100" y="175" text-anchor="middle">タスク定義</text>
  <text class="t-s" x="100" y="222" text-anchor="middle">使うイメージ、CPU・メモリ、</text>
  <text class="t-s" x="100" y="238" text-anchor="middle">ポート、IAM ロールを定義</text>
  <line class="ln" x1="170" y1="170" x2="221" y2="170" marker-end="url(#arr)"/>
  <rect class="zone" x="205" y="16" width="500" height="282" rx="10"/>
  <text class="t-b" x="221" y="40">ECS クラスター</text>
  <rect class="b-o" x="225" y="140" width="140" height="60" rx="6"/>
  <text class="t-b" x="295" y="166" text-anchor="middle">サービス</text>
  <text class="t-s" x="295" y="184" text-anchor="middle">タスク数を維持</text>
  <line class="ln" x1="365" y1="160" x2="396" y2="122" marker-end="url(#arr)"/>
  <line class="ln" x1="365" y1="180" x2="396" y2="222" marker-end="url(#arr)"/>
  <rect class="zone" x="400" y="52" width="290" height="112" rx="8"/>
  <text class="t-b" x="416" y="76">AWS Fargate</text>
  <rect class="b-b" x="416" y="88" width="120" height="40" rx="6"/>
  <text class="t" x="476" y="113" text-anchor="middle">タスク</text>
  <rect class="b-b" x="554" y="88" width="120" height="40" rx="6"/>
  <text class="t" x="614" y="113" text-anchor="middle">タスク</text>
  <text class="t-s" x="416" y="150">サーバーの管理は不要</text>
  <rect class="zone" x="400" y="176" width="290" height="112" rx="8"/>
  <text class="t-b" x="416" y="200">EC2 インスタンス</text>
  <rect class="b-b" x="416" y="212" width="120" height="40" rx="6"/>
  <text class="t" x="476" y="237" text-anchor="middle">タスク</text>
  <rect class="b-b" x="554" y="212" width="120" height="40" rx="6"/>
  <text class="t" x="614" y="237" text-anchor="middle">タスク</text>
  <text class="t-s" x="416" y="274">インスタンスを自分で管理</text>
</svg><figcaption>図8-6 Amazon ECS の構成要素と 2 つの実行基盤</figcaption></figure>
<ul>
<li><span class="k">タスク定義</span>: アプリケーションの設計図（JSON）。使うイメージ、CPU とメモリ、開けるポート、ボリューム、IAM ロールを書きます。</li>
<li><strong>タスク</strong>: タスク定義から起動された実体。1 つ以上のコンテナの集まりです。バッチ処理のように、実行して終わるものは単独のタスクとして起動します。</li>
<li><span class="k">サービス</span>: 指定した数のタスクを<strong>常に維持する</strong>仕組み。タスクが異常終了すれば自動で起動し直し、ロードバランサーへの登録と、CPU 使用率などに応じたタスク数の増減（サービスの Auto Scaling）も行います。常時稼働する Web アプリケーションはサービスとして動かします。</li>
<li><strong>クラスター</strong>: タスクやサービスを動かす基盤の論理的なまとまりです。</li>
</ul>
<p>ECS には役割の違う IAM ロールが 2 つあり、取り違えやすいので注意します。<span class="k">タスクロール</span>は、コンテナの中の<strong>アプリケーション</strong>が S3 や DynamoDB などを呼ぶための権限です。タスク定義ごとに別のロールを指定できるので、サービスごとに最小権限にできます。<span class="k">タスク実行ロール</span>は、ECS のエージェントが ECR からイメージを取得したり、ログを CloudWatch Logs へ送ったりするための権限で、コンテナ内のアプリケーションには渡されません。EC2 インスタンスのインスタンスプロファイルに権限を付けると、そのインスタンス上の全タスクが同じ権限を持ってしまいます。</p>

<h3>Fargate と EC2 の選び方</h3>
<table>
<thead><tr><th>項目</th><th>AWS Fargate</th><th>EC2 インスタンス</th></tr></thead>
<tbody>
<tr><th>サーバーの管理</th><td>不要。タスクに必要な CPU とメモリを指定するだけ</td><td>インスタンスの選定、台数の調整、OS のパッチ適用が必要</td></tr>
<tr><th>課金</th><td>タスクが使う vCPU とメモリの量 × 稼働時間（秒単位）</td><td>インスタンスの稼働時間。空きがあっても課金される</td></tr>
<tr><th>選ぶ場面</th><td>運用負荷を最小にしたい。負荷が変動する、または予測しにくい</td><td><span class="k">GPU</span> や特定のインスタンスタイプ、独自の AMI、特権モードが必要。常時高い利用率で動かして費用を詰めたい</td></tr>
<tr><th>割引</th><td>Savings Plans、<span class="k">Fargate Spot</span>（中断されてもよいタスク向け）</td><td>Savings Plans、リザーブドインスタンス、スポットインスタンス</td></tr>
</tbody>
</table>
<p>「コンテナを使いたいが、サーバーの管理はしたくない」という要件の答えが <span class="k">AWS Fargate</span> です。ECS と EKS のどちらからも使える<strong>サーバーレスのコンテナ実行基盤</strong>で、利用者が意識するのはタスクだけになります。このほか ECS には、EC2 インスタンス上で動かしつつ、その準備・パッチ適用・スケーリングを AWS に任せる ECS Managed Instances という選択肢もあります。</p>

<h3>ECS と EKS の選び方</h3>
<p>Amazon EKS は、オープンソースの <span class="k">Kubernetes</span> を動かすためのマネージドサービスで、Kubernetes のコントロールプレーンを AWS が運用します。すでに Kubernetes を使っている、Kubernetes のマニフェストやツール群をそのまま使いたい、他の環境との可搬性を保ちたい、という場合に選びます。そうした事情がなく、AWS のサービスとの統合と運用の簡単さを優先するなら ECS を選びます。</p>
<table>
<thead><tr><th>サービス</th><th>どこで動かすか</th><th>誰が運用するか</th></tr></thead>
<tbody>
<tr><th>Amazon ECS／Amazon EKS</th><td>AWS のリージョン</td><td>コントロールプレーンは AWS が運用する</td></tr>
<tr><th><span class="k">Amazon ECS Anywhere</span></th><td>オンプレミスのサーバーや仮想マシンを、ECS クラスターに外部インスタンスとして登録する</td><td>コントロールプレーンは AWS、サーバーは利用者</td></tr>
<tr><th><span class="k">Amazon EKS Anywhere</span></th><td>オンプレミスに Kubernetes クラスターを丸ごと構築する。インターネットから切り離された環境でも動かせる</td><td>クラスターの運用は利用者</td></tr>
<tr><th><span class="k">Amazon EKS Distro</span></th><td>EKS が使っているのと同じ Kubernetes のディストリビューション。好きな場所に自分で導入する</td><td>すべて利用者（自己管理）</td></tr>
</tbody>
</table>

<h3>アプリケーションをコンテナへ移行する流れ</h3>
<ol>
<li>アプリケーションと依存するものを Dockerfile に書き、<strong>コンテナイメージ</strong>を作る。</li>
<li>イメージを <strong>Amazon ECR</strong> のリポジトリへプッシュする。</li>
<li>セッションやアップロードされたファイルなど、サーバーのローカルに置いていた状態を外へ出す（ElastiCache、DynamoDB、S3、EFS）。コンテナは入れ替わる前提なので、ステートレスにします。</li>
<li><strong>タスク定義</strong>を作り、CPU・メモリ、環境変数、タスクロールを設定する。</li>
<li>複数のアベイラビリティーゾーンにまたがる<strong>サービス</strong>として起動し、Application Load Balancer と Auto Scaling を組み合わせる。</li>
</ol>
<div class="point"><h4>試験のポイント</h4><ul>
<li>コンテナを、サーバーやクラスターの容量を管理せずに動かす → Fargate。</li>
<li>既存の Kubernetes の資産をそのまま使う → EKS。特に理由がなく、簡単に運用したい → ECS。</li>
<li>GPU や特定のインスタンスタイプが必要、ホストを制御したい → EC2 上で動かす。</li>
<li>コンテナ内のアプリケーションの AWS 権限 → タスクロール。イメージの取得とログ送信の権限 → タスク実行ロール。</li>
<li>オンプレミスのサーバーで、クラウドと同じ方法でコンテナを管理する → ECS Anywhere／EKS Anywhere。</li>
<li>コンテナイメージの保管場所 → Amazon ECR。</li>
</ul></div>
`
    },
    {
      id: 's8',
      title: 'Lambda・Fargate・EC2 の選び方',
      html: `
<p>ここまでに出てきた 3 つのコンピューティングは、「どこまで AWS に任せるか」と「どのような動き方をするワークロードか」で使い分けます。試験では、実行時間、常時稼働かどうか、運用負荷、コストのどれかが決め手として問題文に書かれます。</p>
<figure class="fig"><svg viewBox="0 0 720 304" role="img" aria-label="コンピューティングを選ぶ流れ。イベントに応じて動く短い処理で、1 回の実行が 30 分以内なら AWS Lambda。そうでなく、コンテナで動かせてサーバーの管理をなくしたいなら AWS Fargate。OS や GPU、インスタンスタイプを制御したい、または常時高負荷で費用を最小にしたいなら Amazon EC2">
  <rect class="b" x="30" y="24" width="400" height="56" rx="6"/>
  <text class="t" x="230" y="48" text-anchor="middle">イベントに応じて動く短い処理か</text>
  <text class="t" x="230" y="68" text-anchor="middle">（1 回の実行が 30 分以内で、常駐しない）</text>
  <line class="ln" x1="430" y1="52" x2="516" y2="52" marker-end="url(#arr)"/>
  <text class="t-s" x="473" y="42" text-anchor="middle">はい</text>
  <rect class="b-o" x="520" y="24" width="180" height="56" rx="6"/>
  <text class="t-b" x="610" y="48" text-anchor="middle">AWS Lambda</text>
  <text class="t-s" x="610" y="66" text-anchor="middle">実行した分だけ課金</text>
  <line class="ln" x1="230" y1="80" x2="230" y2="122" marker-end="url(#arr)"/>
  <text class="t-s" x="242" y="106">いいえ</text>
  <rect class="b" x="30" y="126" width="400" height="56" rx="6"/>
  <text class="t" x="230" y="150" text-anchor="middle">コンテナで動かせて、</text>
  <text class="t" x="230" y="170" text-anchor="middle">サーバーの管理をなくしたいか</text>
  <line class="ln" x1="430" y1="154" x2="516" y2="154" marker-end="url(#arr)"/>
  <text class="t-s" x="473" y="144" text-anchor="middle">はい</text>
  <rect class="b-b" x="520" y="126" width="180" height="56" rx="6"/>
  <text class="t-b" x="610" y="150" text-anchor="middle">AWS Fargate</text>
  <text class="t-s" x="610" y="168" text-anchor="middle">タスクの稼働中だけ課金</text>
  <line class="ln" x1="230" y1="182" x2="230" y2="224" marker-end="url(#arr)"/>
  <text class="t-s" x="242" y="208">いいえ</text>
  <rect class="b" x="30" y="228" width="400" height="56" rx="6"/>
  <text class="t" x="230" y="252" text-anchor="middle">OS や GPU、インスタンスタイプを制御したい、</text>
  <text class="t" x="230" y="272" text-anchor="middle">または常時高負荷で費用を最小にしたい</text>
  <line class="ln" x1="430" y1="256" x2="516" y2="256" marker-end="url(#arr)"/>
  <rect class="b-g" x="520" y="228" width="180" height="56" rx="6"/>
  <text class="t-b" x="610" y="252" text-anchor="middle">Amazon EC2</text>
  <text class="t-s" x="610" y="270" text-anchor="middle">制御は最大、管理も必要</text>
</svg><figcaption>図8-7 Lambda・Fargate・EC2 を選ぶ流れ</figcaption></figure>
<table>
<thead><tr><th>項目</th><th>AWS Lambda</th><th>AWS Fargate</th><th>Amazon EC2</th></tr></thead>
<tbody>
<tr><th>実行時間</th><td>1 回あたり最大 30 分</td><td>制限なし</td><td>制限なし</td></tr>
<tr><th>動き方</th><td>イベントが来たときだけ起動する</td><td>常時稼働のサービスも、実行して終わるタスクも可</td><td>常時稼働が基本</td></tr>
<tr><th>運用負荷</th><td><span class="k">最小</span>（コードだけを管理）</td><td>小（コンテナイメージを管理。サーバーは管理しない）</td><td>大（OS、パッチ、容量を管理）</td></tr>
<tr><th>スケーリング</th><td>リクエストごとに自動</td><td>サービスの Auto Scaling でタスク数を増減</td><td>Auto Scaling グループで台数を増減</td></tr>
<tr><th>課金の単位</th><td>リクエスト数と実行時間</td><td>タスクの vCPU・メモリ × 稼働時間</td><td>インスタンスの稼働時間</td></tr>
<tr><th>向くワークロード</th><td>断続的・突発的なイベント処理、利用の少ない API</td><td>常時稼働の Web アプリケーション、長時間のバッチ、既存アプリの移行</td><td>特殊な要件、常に高い利用率で動く大規模な処理</td></tr>
</tbody>
</table>

<h3>コストの考え方</h3>
<p>Lambda は<strong>呼び出されない間の料金が<span class="k">ゼロ</span></strong>なので、リクエストが少ない、または時間帯によって大きく波があるワークロードで最も安くなります。逆に、絶え間なく大量のリクエストを処理し続けるなら、常時稼働のコンテナやインスタンスのほうが割安になることがあります。</p>
<p>Fargate は、タスクが動いている間だけ、要求した vCPU とメモリの分を支払います。夜間に 1 回だけ動く数時間のバッチは、EventBridge Scheduler でタスクを起動し、終わったらタスクが終了する形にすれば、動いた時間の分しかかかりません。中断されてもやり直せる処理なら、空き容量を割引価格で使う Fargate Spot でさらに下げられます（中断の <span class="k">2 分前</span>に警告が届きます）。</p>
<p>EC2 は、インスタンスを高い利用率で使い切れるときに単価が最も低くなりますが、空いている時間にも課金され、運用の人件費も見込む必要があります。<span class="k">Compute Savings Plans</span> は、EC2 だけでなく Fargate と Lambda の利用にも適用されるので、サーバーレスへ移行しても割引を引き継げます。購入オプションと割引の詳細は、第 4 章と第 12 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「サーバーを管理しない」「イベントに応じて」「利用は断続的」→ Lambda。</li>
<li>実行時間が上限を超える、常時稼働する、既存のアプリケーションをあまり変えたくない、かつサーバーは管理しない → コンテナにして Fargate。</li>
<li>GPU、特定のインスタンスタイプ、OS の制御、ライセンスの都合 → EC2。</li>
<li>夜間のバッチのように決まった時刻に動く処理 → EventBridge Scheduler で Lambda 関数や ECS タスクを起動する。常時起動のインスタンスで待たせない。</li>
<li>中断に耐えられるコンテナの処理を最も安く → Fargate Spot。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'Amazon SQS、Amazon SNS、Amazon EventBridge のどれを選ぶか', url: 'https://docs.aws.amazon.com/ja_jp/decision-guides/latest/sns-or-sqs-or-eventbridge/sns-or-sqs-or-eventbridge.html' },
    { title: 'Amazon SQS のキュータイプ（標準キューと FIFO キュー）', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-queue-types.html' },
    { title: 'Amazon SQS メッセージのクォータ', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html' },
    { title: 'Amazon SQS の可視性タイムアウト', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html' },
    { title: 'Amazon SQS のデッドレターキュー', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html' },
    { title: 'Amazon SQS のショートポーリングとロングポーリング', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-short-and-long-polling.html' },
    { title: 'Amazon SQS に基づくスケーリングポリシー', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/as-using-sqs-queue.html' },
    { title: 'Amazon SNS とは', url: 'https://docs.aws.amazon.com/ja_jp/sns/latest/dg/welcome.html' },
    { title: 'Amazon SNS から Amazon SQS キューへのファンアウト', url: 'https://docs.aws.amazon.com/ja_jp/sns/latest/dg/sns-sqs-as-subscriber.html' },
    { title: 'Amazon SNS のメッセージフィルタリング', url: 'https://docs.aws.amazon.com/ja_jp/sns/latest/dg/sns-message-filtering.html' },
    { title: 'Amazon EventBridge とは', url: 'https://docs.aws.amazon.com/ja_jp/eventbridge/latest/userguide/eb-what-is.html' },
    { title: 'Amazon EventBridge Scheduler とは', url: 'https://docs.aws.amazon.com/ja_jp/scheduler/latest/UserGuide/what-is-scheduler.html' },
    { title: 'Step Functions のワークフロータイプの選択', url: 'https://docs.aws.amazon.com/ja_jp/step-functions/latest/dg/choosing-workflow-type.html' },
    { title: 'Amazon MQ とは', url: 'https://docs.aws.amazon.com/ja_jp/amazon-mq/latest/developer-guide/welcome.html' },
    { title: 'Amazon AppFlow とは', url: 'https://docs.aws.amazon.com/ja_jp/appflow/latest/userguide/what-is-appflow.html' },
    { title: 'Lambda のクォータ', url: 'https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/gettingstarted-limits.html' },
    { title: 'Lambda 関数のメモリを設定する', url: 'https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/configuration-memory.html' },
    { title: 'Lambda 関数の予約済み同時実行とプロビジョンド同時実行', url: 'https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/configuration-concurrency.html' },
    { title: 'Lambda の非同期呼び出しのエラー処理と再試行', url: 'https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/invocation-async-error-handling.html' },
    { title: 'Lambda 関数を VPC に接続する', url: 'https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/configuration-vpc.html' },
    { title: 'API Gateway の REST API と HTTP API の選択', url: 'https://docs.aws.amazon.com/ja_jp/apigateway/latest/developerguide/http-api-vs-rest.html' },
    { title: 'API Gateway の REST API のエンドポイントタイプ', url: 'https://docs.aws.amazon.com/ja_jp/apigateway/latest/developerguide/api-gateway-api-endpoint-types.html' },
    { title: 'API Gateway の使用量プランと API キー', url: 'https://docs.aws.amazon.com/ja_jp/apigateway/latest/developerguide/api-gateway-api-usage-plans.html' },
    { title: 'API Gateway の REST API のキャッシュ設定', url: 'https://docs.aws.amazon.com/ja_jp/apigateway/latest/developerguide/api-gateway-caching.html' },
    { title: 'Amazon ECS とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonECS/latest/developerguide/Welcome.html' },
    { title: 'Amazon ECS のタスク IAM ロール', url: 'https://docs.aws.amazon.com/ja_jp/AmazonECS/latest/developerguide/task-iam-roles.html' },
    { title: 'Amazon ECS 向け AWS Fargate', url: 'https://docs.aws.amazon.com/ja_jp/AmazonECS/latest/developerguide/AWS_Fargate.html' },
    { title: 'Amazon EKS のデプロイオプション（EKS Anywhere、EKS Distro）', url: 'https://docs.aws.amazon.com/ja_jp/eks/latest/userguide/eks-deployment-options.html' },
    { title: 'Amazon ECR とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonECR/latest/userguide/what-is-ecr.html' },
    { title: 'AWS のコンテナサービスの選択', url: 'https://docs.aws.amazon.com/ja_jp/decision-guides/latest/containers-on-aws-how-to-choose/choosing-aws-container-service.html' },
    { title: 'AWS Serverless Application Repository とは', url: 'https://docs.aws.amazon.com/ja_jp/serverlessrepo/latest/devguide/what-is-serverlessrepo.html' },
    { title: 'Savings Plans とは', url: 'https://docs.aws.amazon.com/ja_jp/savingsplans/latest/userguide/what-is-savings-plans.html' }
  ],
  questions: [
    {
      id: 'c08-q01',
      domain: 1,
      type: 'single',
      text: 'ある企業は、Amazon ECS クラスター（EC2 起動タイプ）で 2 つのサービスを運用しています。注文サービスのコンテナは Amazon DynamoDB テーブルへの書き込みだけを、レポートサービスのコンテナは Amazon S3 バケットからの読み取りだけを必要とします。現在はコンテナインスタンスのインスタンスプロファイルに両方の権限を付与しており、セキュリティ監査で、各サービスに不要な権限が渡っていると指摘されました。最小権限の原則を満たす方法はどれですか。',
      choices: [
        'サービスごとに必要な権限だけを持つ IAM ロールを作成してタスク定義のタスクロールに指定し、インスタンスプロファイルからその権限を外す',
        'サービスごとに必要な権限だけを持つ IAM ロールを作成してタスク定義のタスク実行ロールに指定し、インスタンスプロファイルからその権限を外す',
        'サービスごとに IAM ユーザーを作成してアクセスキーをタスク定義の環境変数に設定し、インスタンスプロファイルからその権限を外す',
        'サービスごとに別々のセキュリティグループを割り当て、インスタンスプロファイルの権限はそのまま両方のサービスで共有する'
      ],
      answer: [0],
      explanation: 'コンテナ内のアプリケーションが AWS サービスを呼ぶための権限は、タスク定義ごとに指定するタスクロールで与えます。インスタンスプロファイルの権限はそのインスタンス上のすべてのタスクに共有されるため、サービスごとの最小権限になりません。',
      choiceNotes: [
        '正解。タスクロールの権限は、そのタスクのコンテナだけに渡されます。サービスごとに別のロールを指定すれば、それぞれが必要な権限だけを持ちます。',
        'タスク実行ロールは、ECS のエージェントがイメージの取得やログの送信に使うロールです。コンテナ内のアプリケーションには渡されないので、DynamoDB や S3 にアクセスできなくなります。',
        '長期的なアクセスキーをタスク定義に書くと、漏えいの危険があり、ローテーションの手間も増えます。一時的な認証情報が自動で渡される IAM ロールを使うべきです。',
        'セキュリティグループはネットワークの通信を制御するもので、AWS の API を呼び出す権限は制御できません。両方のサービスに不要な権限が残ったままです。'
      ],
      ref: { title: 'Amazon ECS のタスク IAM ロール', url: 'https://docs.aws.amazon.com/ja_jp/AmazonECS/latest/developerguide/task-iam-roles.html' }
    },
    {
      id: 'c08-q02',
      domain: 2,
      type: 'single',
      text: 'ある動画配信企業は、変換ジョブを Amazon SQS の標準キューに送り、Auto Scaling グループの EC2 インスタンスがキューから取り出して処理しています。1 件の変換には最大 10 分かかります。運用チームは、変換が正常に完了しているにもかかわらず、同じジョブが別のインスタンスでも処理されていることに気づきました。キューの設定は既定値のままです。重複した処理を最も少ない変更で減らす方法はどれですか。',
      choices: [
        'キューの可視性タイムアウトを、1 件の変換にかかる最大時間より長く設定する',
        'キューのロングポーリングを有効にして、受信の待機時間を 20 秒に設定する',
        'キューを遅延キューとして設定し、メッセージの配信を 15 分遅らせる',
        'FIFO キューを新しく作成し、コンテンツに基づく重複排除を有効にして移行する'
      ],
      answer: [0],
      explanation: '可視性タイムアウトの既定値は 30 秒です。処理に 10 分かかると、処理中にメッセージが再び見えるようになり、別のインスタンスが受信してしまいます。可視性タイムアウトを処理時間より長くすれば、処理中のメッセージは他の受信側から見えません。',
      choiceNotes: [
        '正解。受信から削除までの間メッセージを隠す時間を処理時間より長くすれば、処理中に再配信されることがなくなります。',
        'ロングポーリングは、キューが空のときの空の応答を減らしてコストを下げる機能です。処理中のメッセージが再び配信されることは防げません。',
        '遅延キューは、送信された直後のメッセージを一定時間隠す機能です。受信した後に隠す時間は変わらないので、重複は解消しません。',
        'FIFO キューの重複排除は、同じメッセージが重ねて送信されるのを防ぐ機能です。可視性タイムアウトが処理時間より短ければ、FIFO キューでも処理中のメッセージは再び配信されます。移行の手間も大きくなります。'
      ],
      ref: { title: 'Amazon SQS の可視性タイムアウト', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html' }
    },
    {
      id: 'c08-q03',
      domain: 2,
      type: 'single',
      text: 'ある企業の請求システムは、Amazon SQS の標準キューから請求データを受信し、EC2 インスタンス上のワーカーで処理しています。形式が不正なデータが混ざると、ワーカーは処理に失敗し、そのメッセージは保持期間が切れるまで何度も受信されて、正常なメッセージの処理を遅らせます。失敗したメッセージは、原因を調べるために残しておく必要があります。最も適切な解決策はどれですか。',
      choices: [
        'デッドレターキューを作成し、元のキューのリドライブポリシーで最大受信回数を設定する',
        '元のキューのメッセージ保持期間を短くして、失敗したメッセージが早く削除されるようにする',
        '元のキューの可視性タイムアウトを最大値に延長して、失敗したメッセージの再受信を遅らせる',
        'ワーカーが処理に失敗したメッセージを、失敗した直後にキューから削除するようにする'
      ],
      answer: [0],
      explanation: '何度受信しても処理できないメッセージは、デッドレターキューへ隔離します。最大受信回数（maxReceiveCount）を超えたメッセージが自動的に移され、元のキューの処理を妨げなくなり、後から原因を調べられます。',
      choiceNotes: [
        '正解。失敗を繰り返すメッセージだけが別のキューへ移されるので、正常なメッセージの処理が進み、失敗したメッセージも残ります。',
        '保持期間を短くすると、失敗したメッセージが調査の前に削除されます。処理待ちの正常なメッセージまで期限切れで失われるおそれもあります。',
        '再受信の間隔が空くだけで、失敗するメッセージはキューに残り続けます。一時的な障害で失敗した正常なメッセージの再処理も大きく遅れます。',
        '削除したメッセージは残らないので、原因を調べるという要件を満たしません。一時的な障害で失敗した正常なメッセージも失われます。'
      ],
      ref: { title: 'Amazon SQS のデッドレターキュー', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html' }
    },
    {
      id: 'c08-q04',
      domain: 2,
      type: 'single',
      text: 'ある証券会社は、顧客の取引指示を受け付けるサービスと、指示を約定処理するサービスを疎結合にしようとしています。同じ口座の指示は受け付けた順に 1 回だけ処理しなければなりませんが、異なる口座の指示は並列に処理してスループットを確保する必要があります。指示の件数は 1 秒あたり数十件です。アプリケーション側の実装を最も少なくできる構成はどれですか。',
      choices: [
        'Amazon SQS の FIFO キューを使い、口座 ID をメッセージグループ ID に指定して送信する',
        'Amazon SQS の FIFO キューを使い、すべての指示に同じメッセージグループ ID を指定して送信する',
        'Amazon SQS の標準キューを使い、受信側でタイムスタンプを見て並べ替えと重複の除去を行う',
        'Amazon SNS の標準トピックを使い、約定処理サービスの HTTPS エンドポイントへ直接配信する'
      ],
      answer: [0],
      explanation: 'FIFO キューは、メッセージグループの中で順序を守り、重複を排除します。順序が守られるのは同じグループの中だけなので、口座 ID をグループ ID にすれば、口座ごとの順序を保ちながら、異なる口座は並列に処理できます。',
      choiceNotes: [
        '正解。口座ごとに順序と 1 回だけの処理が保証され、グループが異なるメッセージは並列に処理されます。毎秒数十件は FIFO キューのスループットに収まります。',
        '全体が 1 つのグループになるので、すべての指示が 1 列に並びます。順序は守られますが、異なる口座を並列に処理するという要件を満たしません。',
        '標準キューは順序がベストエフォートで、重複して届くこともあります。並べ替えと重複の除去を自分で実装することになり、実装が最も増えます。',
        '標準トピックは順序を保証しません。メッセージをためる場所もないので、約定処理サービスが遅れたり止まったりしたときに指示を保持できません。'
      ],
      ref: { title: 'Amazon SQS のキュータイプ（標準キューと FIFO キュー）', url: 'https://docs.aws.amazon.com/ja_jp/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-queue-types.html' }
    },
    {
      id: 'c08-q05',
      domain: 2,
      type: 'multi',
      text: 'ある EC 企業の注文サービスは、注文が確定するたびに、在庫・配送・通関の 3 つのシステムへ同じ注文情報を渡す必要があります。現在は注文サービスが 3 つのシステムの API を順番に呼び出しており、1 つが停止すると注文の確定自体が失敗します。各システムは互いに影響を受けずに自分のペースで処理し、停止中に届いた注文も失わないようにします。また、通関システムは海外向けの注文だけを、コードを追加せずに受け取りたいと考えています。この要件を満たす手順の組み合わせはどれですか。（2つ選択）',
      choices: [
        '注文サービスは Amazon SNS トピックへ発行し、システムごとに用意した Amazon SQS キューをトピックにサブスクライブする',
        '注文サービスは 1 つの Amazon SQS キューへ送信し、3 つのシステムがそのキューを共有してポーリングする',
        '通関システム用のサブスクリプションに、海外向けの注文だけに一致するフィルターポリシーを設定する',
        '通関システム用の Amazon SQS キューを遅延キューとして設定し、国内向けの注文の配信を止める',
        '注文サービスは Amazon SNS トピックへ発行し、3 つのシステムの HTTPS エンドポイントをトピックに直接サブスクライブする'
      ],
      answer: [0, 2],
      explanation: '1 つのメッセージを複数のシステムが独立して確実に処理するには、SNS トピックにシステムごとの SQS キューをサブスクライブするファンアウト構成にします。受け取るメッセージの絞り込みは、サブスクリプションのフィルターポリシーで行えます。',
      choiceNotes: [
        '正解。注文サービスはトピックへ 1 回発行するだけになり、各システムは自分のキューから自分のペースで取り出します。停止中の注文もキューに保持されます。',
        'キューのメッセージは、1 つの受信側が処理して削除すると他の受信側には届きません。3 つのシステムすべてに同じ注文を渡すことができません。',
        '正解。フィルターポリシーに一致するメッセージだけがそのサブスクリプションへ配信されるので、通関システムにコードを追加する必要がありません。',
        '遅延キューは、すべてのメッセージの配信を一定時間遅らせる機能です。メッセージの内容によって受け取るかどうかを選ぶことはできません。',
        'SNS はメッセージを保持しないので、システムが長く停止すると配信の再試行が尽きた注文は失われます。各システムが自分のペースで処理するためのバッファもありません。'
      ],
      ref: { title: 'Amazon SNS から Amazon SQS キューへのファンアウト', url: 'https://docs.aws.amazon.com/ja_jp/sns/latest/dg/sns-sqs-as-subscriber.html' }
    },
    {
      id: 'c08-q06',
      domain: 2,
      type: 'single',
      text: 'ある企業は、契約している SaaS のサポートチケット管理サービスで起きた出来事（チケットの作成、優先度の変更など）に応じて、AWS 上の処理を起動したいと考えています。この SaaS は AWS のパートナーとしてイベントの発行に対応しています。優先度が「緊急」のチケットは AWS Lambda 関数へ、それ以外は Amazon SQS キューへ送ります。SaaS をポーリングするコードは書かず、運用するインフラストラクチャも持たない方針です。最も適切な解決策はどれですか。',
      choices: [
        'Amazon EventBridge でパートナーイベントソースを受け入れ、イベントの内容に一致するルールごとにターゲットを設定する',
        'Amazon AppFlow のフローをスケジュールで実行し、チケットのデータを Amazon S3 バケットへ定期的に転送する',
        'Amazon EC2 インスタンスで SaaS の API を定期的に呼び出すプログラムを動かし、結果を Amazon SNS トピックへ発行する',
        'Amazon MQ のブローカーを作成し、SaaS からのイベントをブローカーのキューで受信して各処理へ配信する'
      ],
      answer: [0],
      explanation: 'EventBridge は、対応している SaaS 事業者のイベントをパートナーイベントソースとして直接受け取れます。ルールのイベントパターンでイベントの内容（優先度など）を判定し、一致したターゲットへ振り分けられるので、コードもサーバーも要りません。',
      choiceNotes: [
        '正解。SaaS のイベントをポーリングなしで受け取り、優先度に応じたルールで Lambda 関数と SQS キューへ振り分けられます。サーバーレスなので運用するインフラもありません。',
        'AppFlow は SaaS のデータを AWS へ転送するサービスです。スケジュール実行では出来事にすぐ反応できず、内容に応じて Lambda 関数や SQS キューへ振り分ける機能もありません。',
        'ポーリングするコードを書くことになり、EC2 インスタンスの運用も発生します。どちらも方針に反します。',
        'Amazon MQ は、既存のメッセージブローカーを使うアプリケーションの移行先です。SaaS パートナーのイベントを直接受け取る統合はなく、ブローカーの管理も必要になります。'
      ],
      ref: { title: 'Amazon EventBridge とは', url: 'https://docs.aws.amazon.com/ja_jp/eventbridge/latest/userguide/eb-what-is.html' }
    },
    {
      id: 'c08-q07',
      domain: 2,
      type: 'single',
      text: 'ある保険会社は、保険金請求の処理を複数の AWS Lambda 関数で実装しています。現在は関数が次の関数を直接呼び出しており、途中で失敗したときの再試行や、どこまで進んだかの把握が難しくなっています。新しい要件として、高額の請求では担当者の承認を最長 5 日間待ってから処理を続ける必要があります。各ステップの実行履歴を確認でき、運用負荷が最も小さい解決策はどれですか。',
      choices: [
        'AWS Step Functions の標準ワークフローで各関数を順に呼び出し、Retry と Catch、コールバックによる承認待ちを定義する',
        'AWS Step Functions の Express ワークフローで各関数を順に呼び出し、Retry と Catch、コールバックによる承認待ちを定義する',
        '関数と関数の間に Amazon SQS キューを置き、承認待ちの請求は可視性タイムアウトを延長してキューに保持する',
        'すべてのステップを 1 つの Lambda 関数にまとめ、タイムアウトを最大値に設定して、関数の中で担当者の承認が得られるまで待機する'
      ],
      answer: [0],
      explanation: 'Step Functions は、ステップの順序、再試行（Retry）、失敗時の分岐（Catch）を定義でき、実行の進み具合と履歴を確認できます。標準ワークフローは最長 1 年実行でき、コールバックで外部からの応答を待てるので、数日間の承認待ちに対応できます。',
      choiceNotes: [
        '正解。標準ワークフローは長時間の実行とコールバックによる待機に対応し、各ステップの実行履歴も確認できます。',
        'Express ワークフローの実行時間は最長 5 分で、コールバックによる待機にも対応していません。5 日間の承認待ちはできません。',
        '可視性タイムアウトは最大 12 時間なので、5 日間の待機には使えません。処理全体の進み具合を一か所で把握することもできません。',
        'Lambda 関数の実行時間には上限（最大 30 分）があり、5 日間待機できません。待機中も実行時間として課金され、ステップごとの履歴も残りません。'
      ],
      ref: { title: 'Step Functions のワークフロータイプの選択', url: 'https://docs.aws.amazon.com/ja_jp/step-functions/latest/dg/choosing-workflow-type.html' }
    },
    {
      id: 'c08-q08',
      domain: 2,
      type: 'single',
      text: 'ある製造業の企業は、オンプレミスで Apache ActiveMQ を使う基幹アプリケーション群を AWS へ移行します。アプリケーションは JMS API でブローカーに接続しており、メッセージング部分のコードは書き換えない方針です。移行後は、ブローカーのパッチ適用や障害時の切り替えにかかる運用作業を減らし、アベイラビリティーゾーンの障害にも耐える必要があります。最も適切な移行先はどれですか。',
      choices: [
        'Amazon MQ for ActiveMQ のブローカーを、アクティブ/スタンバイ構成で作成する',
        'Amazon SQS の FIFO キューと Amazon SNS の FIFO トピックを作成する',
        '2 つのアベイラビリティーゾーンの Amazon EC2 インスタンスに、ActiveMQ を自分で構築する',
        'Amazon EventBridge のカスタムイベントバスとルールを作成する'
      ],
      answer: [0],
      explanation: 'Amazon MQ は ActiveMQ と RabbitMQ のマネージドブローカーで、JMS などの標準 API とプロトコルにそのまま対応します。既存のアプリケーションは接続先を変えるだけで移行でき、アクティブ/スタンバイ構成では 2 つのアベイラビリティーゾーンにブローカーが配置されます。',
      choiceNotes: [
        '正解。メッセージングのコードを書き換えずに移行でき、パッチ適用やフェイルオーバーは Amazon MQ が行います。アクティブ/スタンバイ構成でアベイラビリティーゾーンの障害にも耐えられます。',
        'SQS と SNS は独自の API を使うので、JMS で書かれたメッセージング部分を書き換える必要があります。新規のアプリケーションには適していますが、今回の方針に合いません。',
        'コードは変えずに済みますが、ブローカーのパッチ適用や冗長構成の維持を自分で行うことになり、運用作業を減らすという要件を満たしません。',
        'EventBridge はイベントをルールで振り分けるサービスで、JMS や ActiveMQ のプロトコルには対応していません。アプリケーションの書き換えが必要です。'
      ],
      ref: { title: 'Amazon MQ とは', url: 'https://docs.aws.amazon.com/ja_jp/amazon-mq/latest/developer-guide/welcome.html' }
    },
    {
      id: 'c08-q09',
      domain: 2,
      type: 'single',
      text: 'ある企業は、Amazon S3 バケットに画像がアップロードされると AWS Lambda 関数が起動し、外部の画像解析 API を呼び出して結果を保存する仕組みを運用しています。外部 API が一時的に長く停止すると、関数は再試行のあとも失敗し、そのイベントは破棄されて一部の画像が未処理のままになります。失敗したイベントを失わずに保持し、外部 API の復旧後に再処理できるようにする必要があります。最も運用負荷の小さい方法はどれですか。',
      choices: [
        '関数の非同期呼び出しの設定で、失敗時の送信先として Amazon SQS キューを指定する',
        '関数にプロビジョンド同時実行を設定して、初期化済みの実行環境を常に確保する',
        '関数のタイムアウトを最大値に延長して、外部 API の応答を長く待てるようにする',
        '関数の予約済み同時実行数を引き上げて、同時に処理できるイベントの数を増やす'
      ],
      answer: [0],
      explanation: 'S3 は Lambda 関数を非同期で呼び出します。非同期呼び出しでは、失敗すると Lambda が 2 回再試行し、それでも失敗したイベントは破棄されます。失敗時の送信先（またはデッドレターキュー）を設定しておけば、破棄されるはずのイベントが保持され、後から再処理できます。',
      choiceNotes: [
        '正解。再試行がすべて失敗したイベントの記録が SQS キューに送られるので、失われません。外部 API の復旧後にキューから取り出して再処理できます。',
        'プロビジョンド同時実行はコールドスタートをなくすための機能です。外部 API の停止による失敗も、失敗したイベントの破棄も防げません。',
        'タイムアウトを延ばしても、外部 API がそれより長く停止すれば失敗します。待っている間の実行時間にも課金され、失敗したイベントが破棄される点は変わりません。',
        '同時実行数を増やしても、外部 API が停止している間はどの実行も失敗します。失敗したイベントを保持する仕組みにはなりません。'
      ],
      ref: { title: 'Lambda の非同期呼び出しのエラー処理と再試行', url: 'https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/invocation-async-error-handling.html' }
    },
    {
      id: 'c08-q10',
      domain: 2,
      type: 'multi',
      text: 'ある企業は、オンプレミスの Linux サーバーで常時稼働している Java の Web アプリケーションを AWS へ移行します。アプリケーションのコードは大きく変えず、移行後はサーバーの OS のパッチ適用やクラスターの容量管理を行わない方針です。アベイラビリティーゾーンの障害に耐え、リクエスト数に応じて自動的に増減する必要があります。この企業は Kubernetes の利用経験がありません。要件を満たす手順の組み合わせはどれですか。（2つ選択）',
      choices: [
        'アプリケーションのコンテナイメージを作成し、Amazon ECR のリポジトリに保存する',
        'Amazon ECS のサービスを AWS Fargate で複数のアベイラビリティーゾーンに配置し、Application Load Balancer とサービスの Auto Scaling を設定する',
        'Amazon ECS のサービスを EC2 起動タイプで複数のアベイラビリティーゾーンに配置し、Application Load Balancer とサービスの Auto Scaling を設定する',
        'アプリケーションを AWS Lambda 関数として書き直し、Amazon API Gateway の背後に配置する',
        'Amazon EKS Distro を Amazon EC2 インスタンスに導入して Kubernetes クラスターを構築し、アプリケーションを配置する'
      ],
      answer: [0, 1],
      explanation: '既存のアプリケーションをコードを大きく変えずに移すにはコンテナ化が適しています。イメージを ECR に保存し、Fargate 上の ECS サービスとして動かせば、サーバーやクラスター容量の管理が不要になり、複数のアベイラビリティーゾーンへの配置と自動スケーリングも行えます。',
      choiceNotes: [
        '正解。コンテナイメージにすればアプリケーションをほぼそのまま動かせます。ECR は ECS から直接利用できるマネージドのレジストリです。',
        '正解。Fargate ではサーバーの OS のパッチ適用も容量管理も不要です。ECS のサービスがタスク数を維持し、負荷に応じて増減します。',
        'EC2 起動タイプでは、コンテナインスタンスの OS のパッチ適用と台数の管理が利用者に残ります。運用の方針に反します。',
        '常時稼働の Web アプリケーションを Lambda のイベント駆動の形に書き直すことになり、コードを大きく変えないという方針に反します。',
        'EKS Distro は Kubernetes を自分で構築・運用するためのディストリビューションです。クラスターとサーバーの運用がすべて利用者に残り、Kubernetes の経験も必要です。'
      ],
      ref: { title: 'Amazon ECS 向け AWS Fargate', url: 'https://docs.aws.amazon.com/ja_jp/AmazonECS/latest/developerguide/AWS_Fargate.html' }
    },
    {
      id: 'c08-q11',
      domain: 3,
      type: 'single',
      text: 'ある企業の AWS Lambda 関数は、Amazon S3 にアップロードされた画像に対して CPU を多く使う変換処理を行います。メモリは 512 MB に設定されており、実際の最大使用量は 300 MB 程度ですが、1 件の処理に 40 秒かかっていて、利用者から遅いという声が出ています。関数のコードは変更せずに、1 件あたりの処理時間を短くする必要があります。最も適切な方法はどれですか。',
      choices: [
        '関数のメモリ設定を引き上げて、割り当てられる CPU の性能を増やす',
        '関数にプロビジョンド同時実行を設定して、実行環境の初期化にかかる時間をなくす',
        '関数のタイムアウトを延長して、処理が途中で打ち切られないようにする',
        '関数の一時ストレージ（/tmp）のサイズを最大まで増やす'
      ],
      answer: [0],
      explanation: 'Lambda では、CPU の性能は設定したメモリ量に比例して割り当てられます。メモリの使用量に余裕があっても、CPU を多く使う処理はメモリ設定を増やすことで速くなります。',
      choiceNotes: [
        '正解。メモリ設定を上げると CPU も比例して増えるので、CPU を多く使う変換処理の時間が短くなります。コードの変更は不要です。',
        'プロビジョンド同時実行が短縮するのは、実行環境の初期化（コールドスタート）の時間だけです。40 秒かかっている変換処理そのものは速くなりません。',
        'タイムアウトは処理を打ち切るまでの時間を決めるだけで、処理の速度には影響しません。',
        '一時ストレージはファイルを置く領域の大きさです。CPU を多く使う処理の速度は変わりません。'
      ],
      ref: { title: 'Lambda 関数のメモリを設定する', url: 'https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/configuration-memory.html' }
    },
    {
      id: 'c08-q12',
      domain: 3,
      type: 'single',
      text: 'あるチケット販売企業は、Amazon API Gateway と AWS Lambda で予約 API を提供しています。普段のリクエストは少ないものの、発売開始の時刻には一斉にアクセスが集まり、新しい実行環境の初期化に数秒かかるため、最初の応答が遅れて苦情が出ています。発売開始の時刻はあらかじめ分かっています。発売開始の直後から一貫して低い遅延で応答できるようにする方法はどれですか。',
      choices: [
        '発売開始の時刻に合わせて、関数にプロビジョンド同時実行を設定する',
        '関数に予約済み同時実行を設定して、この関数専用の同時実行数を確保する',
        '関数のタイムアウトを延長して、初期化に時間がかかっても失敗しないようにする',
        'API Gateway の使用量プランで、クライアントごとのリクエスト数を制限する'
      ],
      answer: [0],
      explanation: '応答の遅れの原因は、新しい実行環境の初期化（コールドスタート）です。プロビジョンド同時実行は、指定した数の実行環境を初期化済みの状態で待機させるので、アクセスが集中した瞬間からすぐに応答できます。',
      choiceNotes: [
        '正解。初期化済みの実行環境があらかじめ用意されるので、発売開始の直後のリクエストもコールドスタートなしで処理されます。',
        '予約済み同時実行は、関数が使える同時実行数の枠を確保し、上限を決める設定です。実行環境を事前に初期化するわけではないので、コールドスタートは起きます。',
        'タイムアウトを延ばしても初期化にかかる時間は変わらず、応答の遅れは解消しません。',
        '使用量プランはクライアントごとのリクエスト数を抑える機能です。予約したい利用者のリクエストを拒否することになり、応答も速くなりません。'
      ],
      ref: { title: 'Lambda 関数の予約済み同時実行とプロビジョンド同時実行', url: 'https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/configuration-concurrency.html' }
    },
    {
      id: 'c08-q13',
      domain: 3,
      type: 'single',
      text: 'ある企業は、Amazon SQS キューにたまった解析ジョブを、Auto Scaling グループの EC2 インスタンスで処理しています。スケーリングは平均 CPU 使用率のターゲット追跡で行っていますが、ジョブは外部システムの応答待ちが多く CPU 使用率が上がらないため、キューに数万件たまってもインスタンスが増えません。ジョブの投入量は日によって大きく変わり、予測できません。たまったジョブの量に見合う台数に調整する、最も適切な方法はどれですか。',
      choices: [
        'キューのメッセージ数をインスタンス数で割った、インスタンスあたりのバックログを指標にしてターゲット追跡スケーリングを行う',
        '平均 CPU 使用率のターゲット値を現在より低く設定して、ターゲット追跡スケーリングを続ける',
        '過去の実績から時間帯ごとの必要台数を決めて、スケジュールに基づくスケーリングを行う',
        'インスタンスをより大きなインスタンスタイプに変更して、1 台で処理できるジョブの数を増やす'
      ],
      answer: [0],
      explanation: 'キューを処理するワーカーは、たまっている仕事の量に応じてスケーリングするのが適切です。インスタンスあたりのバックログを指標にすれば、キューの長さと現在の台数の両方を踏まえて、必要な台数に調整できます。',
      choiceNotes: [
        '正解。たまったメッセージが増えれば指標が上がってインスタンスが追加され、処理が進めば減ります。CPU 使用率に表れない負荷にも対応できます。',
        'このジョブでは CPU 使用率が仕事の量を表していません。ターゲット値を下げても、キューの長さとは無関係にしか増減しません。',
        '投入量は日によって大きく変わり予測できないので、あらかじめ決めた台数では不足や過剰が起きます。',
        '応答待ちが多いジョブではインスタンスを大きくしても処理できる量はあまり増えず、キューの長さに応じた調整にもなりません。'
      ],
      ref: { title: 'Amazon SQS に基づくスケーリングポリシー', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/as-using-sqs-queue.html' }
    },
    {
      id: 'c08-q14',
      domain: 3,
      type: 'multi',
      text: 'ある企業は、Amazon API Gateway の REST API と AWS Lambda で商品カタログ API を提供し、複数の提携企業が利用しています。商品情報は 1 時間に 1 回しか更新されませんが、同じ商品への GET リクエストが大量に届き、そのたびに Lambda 関数とデータベースが呼び出されて応答が遅くなっています。また、特定の提携企業が短時間に大量のリクエストを送ると、他の提携企業への応答まで遅くなります。この 2 つの問題を解決する方法の組み合わせはどれですか。（2つ選択）',
      choices: [
        'API のステージでキャッシュを有効にして、同じリクエストへの応答を API Gateway から返す',
        '提携企業ごとに API キーを発行し、使用量プランでスロットリングとクォータを設定する',
        'REST API を HTTP API に作り替えて、リクエストあたりの料金と遅延を下げる',
        'Lambda 関数に予約済み同時実行を設定して、関数の同時実行数に上限を設ける',
        'REST API を WebSocket API に作り替えて、提携企業との接続を維持する'
      ],
      answer: [0, 1],
      explanation: '同じ応答を繰り返し生成している問題には、API Gateway のキャッシュが有効です。特定のクライアントの大量アクセスが他へ影響する問題には、API キーと使用量プランによるクライアントごとのスロットリングで対処します。どちらも REST API の機能です。',
      choiceNotes: [
        '正解。TTL の間は API Gateway がキャッシュから応答するので、Lambda 関数とデータベースの呼び出しが減り、応答も速くなります。',
        '正解。API キーで提携企業を識別し、企業ごとにレートと総リクエスト数の上限を設けられるので、1 社の大量アクセスが他社に影響しなくなります。',
        'HTTP API には、キャッシュも API キー・使用量プランもありません。どちらの問題も解決できなくなります。',
        '関数全体の同時実行数を抑えるだけで、提携企業ごとの制限にはなりません。上限に達すると、すべての提携企業のリクエストが等しく失敗します。',
        'WebSocket API は双方向のリアルタイム通信のための API です。同じ GET リクエストの繰り返しや、クライアントごとの流量制御の解決にはなりません。'
      ],
      ref: { title: 'API Gateway の REST API と HTTP API の選択', url: 'https://docs.aws.amazon.com/ja_jp/apigateway/latest/developerguide/http-api-vs-rest.html' }
    },
    {
      id: 'c08-q15',
      domain: 4,
      type: 'single',
      text: 'ある企業は、毎晩 1 回、売上データを集計するバッチ処理を実行しています。処理はコンテナイメージとして用意されており、1 回の実行に約 3 時間かかり、アプリケーションは変更しません。処理が途中で中断されても、最初からやり直せば問題ありません。それ以外の時間帯に、この処理のためのリソースは必要ありません。サーバーを管理せずに、最もコスト効率よく実行する方法はどれですか。',
      choices: [
        'Amazon EventBridge Scheduler で毎晩 Amazon ECS のタスクを起動し、Fargate Spot で実行する',
        'Amazon EventBridge Scheduler で毎晩 AWS Lambda 関数を起動し、同じコンテナイメージを関数として実行する',
        'Amazon ECS のサービスを AWS Fargate で常時 1 タスク稼働させ、アプリケーションが実行時刻まで待機する',
        'オンデマンドの Amazon EC2 インスタンスを常時稼働させ、cron で毎晩コンテナを実行する'
      ],
      answer: [0],
      explanation: 'Fargate はタスクが動いている間だけ課金されるので、スケジュールでタスクを起動し、終わったら終了する形にすれば、1 日 3 時間分しかかかりません。中断されてもやり直せる処理なので、割引価格の Fargate Spot を使えます。サーバーの管理もありません。',
      choiceNotes: [
        '正解。必要な時刻にだけタスクが起動し、処理が終われば課金も止まります。中断に耐えられる処理なので、Fargate Spot でさらに費用を下げられます。',
        'Lambda 関数の実行時間には上限（最大 30 分）があり、約 3 時間かかる処理は完了できません。',
        'サーバーの管理は不要ですが、処理をしていない約 21 時間もタスクが動き続け、その分の料金がかかります。',
        'インスタンスを 24 時間動かす料金がかかり、OS のパッチ適用などサーバーの管理も必要になります。'
      ],
      ref: { title: 'Amazon ECS 向け AWS Fargate', url: 'https://docs.aws.amazon.com/ja_jp/AmazonECS/latest/developerguide/AWS_Fargate.html' }
    }
  ]
});
