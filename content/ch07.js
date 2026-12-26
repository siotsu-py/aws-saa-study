SAA.register({
  id: 7,
  title: 'DNSとコンテンツ配信',
  summary: 'Amazon Route 53 のルーティングポリシーとヘルスチェック、Amazon CloudFront によるキャッシュ配信とエッジでの保護、AWS Global Accelerator の固定 IP と高速なフェイルオーバーを学び、要件に応じてこの 3 つを使い分けられるようにします。',
  tasks: ['1.2', '2.2', '3.4', '4.4'],
  sections: [
    {
      id: 's1',
      title: 'Route 53 の基本: ホストゾーンとレコード',
      html: `
<p>Amazon Route 53 は、可用性と拡張性の高い <strong>DNS（ドメインネームシステム）</strong>のマネージドサービスです。<span class="k">ドメイン名の登録</span>、DNS によるルーティング、<span class="k">ヘルスチェック</span>の 3 つの機能を持ち、これらを組み合わせて「利用者をどのリソースへ案内するか」を制御します。特定のリージョンに属さないグローバルサービスなので、マルチリージョン構成の入り口としても使われます。</p>

<h3>ホストゾーン</h3>
<p><span class="k">ホストゾーン</span>は、1 つのドメイン（example.com など）とそのサブドメインのレコードをまとめて入れる容器です。誰からの問い合わせに答えるかで 2 種類に分かれます。</p>
<table>
<thead><tr><th>種類</th><th>答える相手</th><th>使う場面</th></tr></thead>
<tbody>
<tr><th><span class="k">パブリックホストゾーン</span></th><td>インターネット上のすべての問い合わせ</td><td>公開する Web サイトや API の名前解決</td></tr>
<tr><th><span class="k">プライベートホストゾーン</span></th><td>関連付けた <strong>VPC の中</strong>からの問い合わせだけ</td><td>db.example.internal のような、社内システム用の名前を VPC 内だけで解決する</td></tr>
</tbody>
</table>
<p>プライベートホストゾーンを使うには、VPC の DNS 属性である <span class="k">enableDnsHostnames</span> と enableDnsSupport の両方を true にしておく必要があります。1 つのプライベートホストゾーンには複数の VPC を関連付けられます。また、同じ名前のパブリックホストゾーンとプライベートホストゾーンを両方作ると、社外と社内で別の応答を返す<strong>スプリットビュー DNS</strong> を構成できます。</p>

<h3>主なレコードタイプ</h3>
<table>
<thead><tr><th>タイプ</th><th>値として持つもの</th></tr></thead>
<tbody>
<tr><th>A</th><td>IPv4 アドレス</td></tr>
<tr><th><span class="k">AAAA</span></th><td>IPv6 アドレス</td></tr>
<tr><th>CNAME</th><td>別のドメイン名（その名前に対する問い合わせを別の名前へ付け替える）</td></tr>
<tr><th>MX</th><td>メールサーバー</td></tr>
<tr><th>TXT</th><td>任意のテキスト（ドメインの所有確認など）</td></tr>
<tr><th>NS</th><td>そのゾーンを担当するネームサーバー</td></tr>
</tbody>
</table>

<h3>エイリアスレコードと CNAME の違い</h3>
<p><span class="k">エイリアスレコード</span>は Route 53 独自の拡張で、CloudFront ディストリビューション、ELB のロードバランサー、静的ウェブサイトとして設定した S3 バケット、API Gateway、Global Accelerator などの <strong>AWS リソース</strong>や、同じホストゾーン内の別のレコードへトラフィックを向けるためのレコードです。CNAME と似ていますが、試験で問われる違いが 3 つあります。</p>
<table>
<thead><tr><th>比較する点</th><th>エイリアスレコード</th><th>CNAME レコード</th></tr></thead>
<tbody>
<tr><th>向け先</th><td>特定の AWS リソースか、同じホストゾーン内のレコード</td><td>任意のドメイン名（AWS の外でもよい）</td></tr>
<tr><th><span class="k">Zone Apex</span>（example.com そのもの）</th><td><strong>作成できる</strong></td><td><span class="k">作成できない</span></td></tr>
<tr><th>クエリの料金</th><td>AWS リソースへのエイリアスは<span class="k">無料</span></td><td>課金される</td></tr>
<tr><th>TTL</th><td>AWS リソース向けは設定できない（リソースの既定値が使われる）</td><td>自分で設定する</td></tr>
</tbody>
</table>
<p>ロードバランサーの IP アドレスは変わることがありますが、エイリアスレコードなら Route 53 が向け先の変化に自動的に追従します。「サブドメインのないドメイン名（Zone Apex）を ALB や CloudFront に向けたい」という要件が出たら、答えはエイリアスレコードです。</p>
<div class="note"><h4>S3 の静的ウェブサイトへ向ける場合</h4>
<p>エイリアスレコードで S3 の静的ウェブサイトへ向けるときは、<strong>バケット名とレコード名を同じ</strong>にする必要があります（www.example.com のレコードなら、バケット名も www.example.com）。</p></div>

<h3>TTL</h3>
<p><span class="k">TTL（Time to Live）</span>は、DNS リゾルバーがレコードの応答をキャッシュしてよい秒数です。TTL を長くすると Route 53 への問い合わせが減るので料金と遅延が下がりますが、レコードを変更しても古い応答がキャッシュに残る時間が長くなります。サーバーの切り替えなどを予定しているときは、事前に TTL を<span class="k">短く</span>しておき、切り替えが落ち着いてから長く戻します。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>Zone Apex（example.com）を ALB・CloudFront・S3 ウェブサイトに向ける → エイリアスレコード。CNAME は Zone Apex に作れない。</li>
<li>AWS リソースへのエイリアスクエリは無料で、リソースの IP アドレスの変化にも自動で追従する。</li>
<li>VPC の中だけで使う名前 → プライベートホストゾーン（VPC の DNS 属性 2 つを有効にする）。</li>
<li>切り替えを速く反映したい → TTL を短く。クエリ数と料金を減らしたい → TTL を長く。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'ルーティングポリシー',
      html: `
<p>ルーティングポリシーは、同じ名前のレコードが複数あるときに、Route 53 が<strong>どのレコードを応答として返すか</strong>を決める設定です。レコードを作るときに 1 つ選びます。試験では「この要件に合うポリシーはどれか」という形で繰り返し問われます。</p>
<table>
<thead><tr><th>ポリシー</th><th>応答の決め方</th><th>選ぶ要件</th></tr></thead>
<tbody>
<tr><th><span class="k">シンプル</span></th><td>登録された値をそのまま返す。複数の値を入れるとすべてを順不同で返す。ヘルスチェックは使えない</td><td>1 つのリソースに向けるだけ</td></tr>
<tr><th><span class="k">加重</span></th><td>各レコードに設定した重みの比率で振り分ける</td><td>新しい環境に一部の利用者だけを流す（段階的な移行、Blue/Green、A/B テスト）</td></tr>
<tr><th><span class="k">レイテンシー</span></th><td>利用者から見てネットワーク遅延が最も小さいリージョンのレコードを返す</td><td>複数リージョンに展開し、応答時間を最小にしたい</td></tr>
<tr><th><span class="k">フェイルオーバー</span></th><td>プライマリが正常ならプライマリ、異常ならセカンダリを返す</td><td>アクティブ／パッシブ構成で待機系に切り替えたい</td></tr>
<tr><th><span class="k">位置情報</span></th><td>利用者の所在地（大陸、国、米国の州）で決める</td><td>国ごとに言語や内容を変える、配信権のある地域だけに届ける</td></tr>
<tr><th><span class="k">地理的近接性</span></th><td>利用者とリソースの地理的な距離で決める。バイアスで担当範囲を広げたり狭めたりできる</td><td>近いリソースへ送りつつ、拠点間で負荷を寄せたい</td></tr>
<tr><th><span class="k">複数値回答</span></th><td>正常なレコードを最大 8 個、ランダムに返す</td><td>複数の IP アドレスをヘルスチェック付きで返したい</td></tr>
<tr><th><span class="k">IP ベース</span></th><td>問い合わせ元の IP アドレス範囲（CIDR）で決める</td><td>特定の ISP や拠点の利用者を、決まったエンドポイントへ送りたい</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 290" role="img" aria-label="3 つのルーティングポリシーの比較。加重ルーティングは現行版に 90%、新版に 10% のように重みの比率で振り分ける。レイテンシールーティングは遅延が 20 ミリ秒の東京と 180 ミリ秒のバージニアのうち遅延の小さい東京を返す。位置情報ルーティングは欧州からの問い合わせを欧州向け、米国からの問い合わせを米国向けのリソースに送る">
  <text class="t-b" x="130" y="30" text-anchor="middle">加重ルーティング</text>
  <rect class="b-o" x="70" y="48" width="120" height="42" rx="6"/>
  <text class="t" x="130" y="74" text-anchor="middle">Route 53</text>
  <line class="ln" x1="105" y1="90" x2="74" y2="186" marker-end="url(#arr)"/>
  <line class="ln" x1="155" y1="90" x2="186" y2="186" marker-end="url(#arr)"/>
  <text class="t" x="58" y="142" text-anchor="middle">90%</text>
  <text class="t" x="202" y="142" text-anchor="middle">10%</text>
  <rect class="b-b" x="24" y="190" width="96" height="46" rx="6"/>
  <text class="t" x="72" y="218" text-anchor="middle">現行版</text>
  <rect class="b-g" x="140" y="190" width="96" height="46" rx="6"/>
  <text class="t" x="188" y="218" text-anchor="middle">新版</text>
  <text class="t-s" x="130" y="264" text-anchor="middle">重みの比率で振り分ける</text>
  <line class="ln-d" x1="245" y1="16" x2="245" y2="274"/>
  <text class="t-b" x="360" y="30" text-anchor="middle">レイテンシールーティング</text>
  <rect class="b-o" x="300" y="48" width="120" height="42" rx="6"/>
  <text class="t" x="360" y="74" text-anchor="middle">Route 53</text>
  <line class="ln" x1="335" y1="90" x2="306" y2="186" marker-end="url(#arr)"/>
  <line class="ln-d" x1="385" y1="90" x2="414" y2="186"/>
  <text class="t" x="284" y="142" text-anchor="middle">20 ms</text>
  <text class="t" x="438" y="142" text-anchor="middle">180 ms</text>
  <rect class="b-g" x="254" y="190" width="100" height="46" rx="6"/>
  <text class="t" x="304" y="218" text-anchor="middle">東京</text>
  <rect class="b" x="366" y="190" width="100" height="46" rx="6"/>
  <text class="t" x="416" y="218" text-anchor="middle">バージニア</text>
  <text class="t-s" x="360" y="264" text-anchor="middle">日本の利用者は遅延の小さい東京へ</text>
  <line class="ln-d" x1="475" y1="16" x2="475" y2="274"/>
  <text class="t-b" x="590" y="30" text-anchor="middle">位置情報ルーティング</text>
  <rect class="b-o" x="530" y="48" width="120" height="42" rx="6"/>
  <text class="t" x="590" y="74" text-anchor="middle">Route 53</text>
  <line class="ln" x1="565" y1="90" x2="536" y2="186" marker-end="url(#arr)"/>
  <line class="ln" x1="615" y1="90" x2="644" y2="186" marker-end="url(#arr)"/>
  <text class="t" x="522" y="142" text-anchor="middle">欧州</text>
  <text class="t" x="658" y="142" text-anchor="middle">米国</text>
  <rect class="b-b" x="484" y="190" width="100" height="46" rx="6"/>
  <text class="t" x="534" y="218" text-anchor="middle">欧州向け</text>
  <rect class="b-b" x="596" y="190" width="100" height="46" rx="6"/>
  <text class="t" x="646" y="218" text-anchor="middle">米国向け</text>
  <text class="t-s" x="590" y="264" text-anchor="middle">利用者の所在地で決める</text>
</svg><figcaption>図7-1 加重・レイテンシー・位置情報ルーティングの違い</figcaption></figure>

<h3>紛らわしいポリシーの見分け方</h3>
<p><strong>レイテンシー・位置情報・地理的近接性</strong>はどれも「場所」に関係しますが、基準が違います。レイテンシーは<span class="k">遅延の小ささ</span>で選ぶので、地理的に最も近いリージョンが選ばれるとは限りません。位置情報は<span class="k">利用者がどこにいるか</span>で固定的に決めるので、「ドイツの利用者には必ずドイツ語のサイトを」のような要件に合います。地理的近接性は距離で決めたうえで、<span class="k">バイアス</span>という値（1〜99 で拡大、-1〜-99 で縮小）によって各リソースが担当する地理的な範囲を調整できます。</p>
<p>位置情報ルーティングでは、どの場所のレコードにも当てはまらない問い合わせのために<span class="k">デフォルトのレコード</span>を作っておきます。作らない場合、当てはまらない場所からの問い合わせには「回答なし」が返ります。</p>
<p><strong>シンプルと複数値回答</strong>はどちらも複数の IP アドレスを返せますが、<span class="k">ヘルスチェック</span>を関連付けて正常なものだけを返せるのは複数値回答です。ただし複数値回答はロードバランサーの代わりにはなりません。DNS の応答に複数の候補を入れることで、可用性と負荷分散を補助する機能です。</p>
<p><strong>加重ルーティング</strong>では、各レコードへの割合は「そのレコードの重み ÷ 重みの合計」になります。重みを <span class="k">0</span> にすればそのレコードへは通常送られなくなるので、重みを少しずつ変えれば段階的に移行でき、問題があればすぐ戻せます。</p>
<div class="note"><h4>プライベートホストゾーンと新しいポリシー</h4>
<p>IP ベースルーティングだけは、プライベートホストゾーンでは使えません。なお現在は、問い合わせ元と同じアベイラビリティーゾーンのリソースを優先して返す AZ アフィニティルーティングも追加されていますが、まずは上の表の 8 つを確実に区別できるようにしてください。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>一部の利用者だけを新環境へ、割合を変えながら移行 → 加重。</li>
<li>複数リージョンで応答時間を最小に → レイテンシー。</li>
<li>国や地域ごとに内容を変える、地域を限定する → 位置情報（デフォルトのレコードを忘れない）。</li>
<li>距離で決めつつ拠点間でトラフィックを寄せたい → 地理的近接性とバイアス。</li>
<li>待機系への切り替え → フェイルオーバー。複数の IP をヘルスチェック付きで返す → 複数値回答。</li>
<li>シンプルルーティングにはヘルスチェックがない。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: 'ヘルスチェックと DNS フェイルオーバー',
      html: `
<p>Route 53 のヘルスチェックは、リソースが正常に動いているかを監視し、<strong>異常なリソースを DNS の応答から外す</strong>ための仕組みです。ルーティングポリシーと組み合わせることで、リージョンをまたいだフェイルオーバーを DNS のレベルで実現できます。</p>

<h3>ヘルスチェックの種類</h3>
<table>
<thead><tr><th>種類</th><th>何を監視するか</th><th>使う場面</th></tr></thead>
<tbody>
<tr><th><span class="k">エンドポイント</span>の監視</th><td>世界各地にあるヘルスチェッカーが、指定した IP アドレスかドメイン名へ HTTP・HTTPS・TCP で定期的に要求を送る</td><td>インターネットから到達できる Web サーバーなど</td></tr>
<tr><th><span class="k">計算されたヘルスチェック</span></th><td>ほかの複数のヘルスチェック（子）の結果をまとめ、「正常な子が N 個以上なら正常」と判定する</td><td>複数のリソースを 1 つの判定にまとめたい</td></tr>
<tr><th><span class="k">CloudWatch アラーム</span>の監視</th><td>CloudWatch アラームが見ているメトリクスのデータをもとに判定する</td><td>プライベートなリソースや、メトリクスで正常性を判断したいもの</td></tr>
</tbody>
</table>
<p>エンドポイントを監視するヘルスチェックの間隔は、標準の <span class="k">30 秒</span>か、追加料金のかかる高速の <span class="k">10 秒</span>から選びます。連続して何回失敗したら異常とみなすか（失敗しきい値）も指定できます。</p>
<p>公開エンドポイント用のヘルスチェッカーは <strong>VPC の外（インターネット側）</strong>にあるので、プライベート IP アドレスしか持たないリソースには届きません。プライベートサブネットのリソースを監視したいときの定番は、そのリソースの状態を表す CloudWatch メトリクスにアラームを設定し、<span class="k">アラームに基づくヘルスチェック</span>を作る方法です。</p>
<div class="note"><h4>プライベートエンドポイントのヘルスチェック</h4>
<p>現在は、VPC の中に作った「ヘルスチェックソース」からプライベートなエンドポイントを直接監視する種類も追加されています。試験対策としては、「標準のヘルスチェッカーは VPC の外にある」「プライベートなリソースは CloudWatch アラーム経由で監視できる」の 2 点をまず押さえてください。</p></div>

<h3>エイリアスレコードと「ターゲットの正常性を評価」</h3>
<p>ALB などの AWS リソースへ向けたエイリアスレコードでは、ヘルスチェックを別に作る必要はありません。レコードの<span class="k">ターゲットの正常性を評価</span>（Evaluate Target Health）を有効にすると、Route 53 が向け先のリソースの正常性を見て、異常なら応答から外します。</p>

<h3>アクティブ／アクティブとアクティブ／パッシブ</h3>
<p>ヘルスチェックを使ったフェイルオーバーには 2 つの型があります。</p>
<ul>
<li><span class="k">アクティブ／アクティブ</span>: すべてのリソースが普段から要求を処理します。フェイルオーバー<strong>以外</strong>のポリシー（加重、レイテンシーなど）にヘルスチェックを組み合わせて構成し、異常になったレコードだけが応答から外れます。</li>
<li><span class="k">アクティブ／パッシブ</span>: 普段はプライマリだけが処理し、プライマリがすべて異常になったときだけセカンダリを返します。<strong>フェイルオーバールーティング</strong>で構成します。</li>
</ul>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="フェイルオーバールーティングによるアクティブ／パッシブ構成。Route 53 はプライマリである東京リージョンの ALB の異常を検知すると、セカンダリである大阪リージョンの ALB を応答として返すように切り替える。プライマリが正常な間はプライマリだけを応答する">
  <rect class="b" x="24" y="24" width="130" height="42" rx="6"/>
  <text class="t" x="89" y="50" text-anchor="middle">ユーザー</text>
  <line class="ln" x1="89" y1="66" x2="89" y2="121" marker-end="url(#arr)"/>
  <text class="t" x="99" y="98">名前解決</text>
  <rect class="b-o" x="24" y="125" width="130" height="50" rx="6"/>
  <text class="t-b" x="89" y="155" text-anchor="middle">Route 53</text>
  <line class="ln-d" x1="154" y1="140" x2="336" y2="86" marker-end="url(#arr)"/>
  <text class="t" x="215" y="92" text-anchor="middle">異常を検知</text>
  <line class="ln" x1="154" y1="160" x2="336" y2="232" marker-end="url(#arr)"/>
  <text class="t" x="215" y="226" text-anchor="middle">切り替え</text>
  <text class="t-s" x="24" y="240">プライマリが正常な間は</text>
  <text class="t-s" x="24" y="258">プライマリだけを応答</text>
  <rect class="zone" x="320" y="20" width="380" height="112" rx="8"/>
  <text class="t-b" x="334" y="44">東京リージョン（プライマリ）</text>
  <rect class="b-r" x="340" y="60" width="150" height="52" rx="6"/>
  <text class="t" x="415" y="91" text-anchor="middle">ALB（異常）</text>
  <line class="ln" x1="490" y1="86" x2="526" y2="86" marker-end="url(#arr)"/>
  <rect class="b" x="530" y="60" width="150" height="52" rx="6"/>
  <text class="t" x="605" y="91" text-anchor="middle">EC2 インスタンス</text>
  <rect class="zone" x="320" y="168" width="380" height="112" rx="8"/>
  <text class="t-b" x="334" y="192">大阪リージョン（セカンダリ）</text>
  <rect class="b-g" x="340" y="208" width="150" height="52" rx="6"/>
  <text class="t" x="415" y="239" text-anchor="middle">ALB（正常）</text>
  <line class="ln" x1="490" y1="234" x2="526" y2="234" marker-end="url(#arr)"/>
  <rect class="b-b" x="530" y="208" width="150" height="52" rx="6"/>
  <text class="t" x="605" y="239" text-anchor="middle">EC2 インスタンス</text>
</svg><figcaption>図7-2 フェイルオーバールーティングによるアクティブ／パッシブ構成</figcaption></figure>
<p>セカンダリは同じ構成の待機系である必要はありません。プライマリを Web サーバー、セカンダリを<span class="k">S3 の静的ウェブサイト</span>にして、障害時には「ただいまメンテナンス中です」というページを表示する構成もよく使われます。</p>

<h3>DNS によるフェイルオーバーの限界</h3>
<p>DNS の応答は TTL の間、利用者側のリゾルバーや端末にキャッシュされます。そのため、Route 53 が異常を検知して応答を切り替えても、<strong>キャッシュが切れるまでは古い宛先に接続し続ける利用者がいます</strong>。フェイルオーバーさせたいレコードの TTL は短めにしておきます。DNS のキャッシュに左右されない素早い切り替えが必要な場合は、後で学ぶ <span class="k">AWS Global Accelerator</span> が候補になります。災害対策（DR）の戦略全体は第 10 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>待機系や「メンテナンス中」ページへ自動で切り替える → フェイルオーバールーティング（アクティブ／パッシブ）。</li>
<li>複数リージョンで常に処理し、障害リージョンだけ外す → レイテンシーや加重とヘルスチェック（アクティブ／アクティブ）。</li>
<li>ALB などへのエイリアスレコードは「ターゲットの正常性を評価」を有効にする。</li>
<li>プライベートサブネットのリソースの正常性 → CloudWatch アラームに基づくヘルスチェック。</li>
<li>DNS の切り替えは TTL の分だけ遅れる。DNS キャッシュに依存しない切り替え → Global Accelerator。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'Route 53 VPC Resolver とハイブリッド DNS',
      html: `
<p>Route 53 VPC Resolver は、VPC の中からの DNS の問い合わせに答えるリゾルバーです。オンプレミスと AWS をつないだ<strong>ハイブリッド構成で、互いの名前を解決できるようにする</strong>のが、試験で問われる主な役割です。以前は Route 53 Resolver と呼ばれていたので、問題文や古い資料ではこの旧称で書かれていることがあります。</p>

<h3>VPC の中の名前解決</h3>
<p>VPC Resolver はすべての VPC に最初から用意されていて、VPC の CIDR の先頭アドレスに <span class="k">2 を足した IP アドレス</span>（10.0.0.0/16 なら 10.0.0.2）で問い合わせを受け付けます。次の 3 種類の名前には、何も設定しなくても答えます。</p>
<ul>
<li>VPC 内の EC2 インスタンスなどに付く、VPC 固有の DNS 名</li>
<li>その VPC に関連付けた<span class="k">プライベートホストゾーン</span>のレコード</li>
<li>インターネット上のパブリックなドメイン名</li>
</ul>
<p>一方、オンプレミスの DNS サーバーが管理している社内ドメインの名前は、そのままでは VPC から解決できません。逆に、オンプレミスのサーバーからはプライベートホストゾーンの名前を解決できません。この 2 方向を<strong>Resolver エンドポイント</strong>でつなぎます。</p>

<h3>インバウンドエンドポイントとアウトバウンドエンドポイント</h3>
<table>
<thead><tr><th>エンドポイント</th><th>問い合わせの向き</th><th>設定すること</th></tr></thead>
<tbody>
<tr><th><span class="k">インバウンドエンドポイント</span></th><td>オンプレミス → AWS</td><td>社内の DNS サーバーに、AWS 側のドメインの問い合わせをエンドポイントの IP アドレスへ転送する設定を入れる</td></tr>
<tr><th><span class="k">アウトバウンドエンドポイント</span></th><td>AWS → オンプレミス</td><td>「このドメインの問い合わせは社内の DNS サーバーへ送る」という<span class="k">転送ルール</span>を作り、VPC に関連付ける</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="ハイブリッド DNS の構成。オンプレミスの社内 DNS サーバーは、AWS 側の名前の問い合わせを VPC 内のインバウンドエンドポイントへ転送する。VPC 内の Route 53 VPC Resolver は、転送ルールに一致する社内の名前の問い合わせを、アウトバウンドエンドポイントを通じて社内の DNS サーバーへ転送する。両者は Direct Connect または VPN で接続されている">
  <rect class="zone" x="20" y="20" width="210" height="260" rx="8"/>
  <text class="t-b" x="34" y="44">オンプレミス</text>
  <rect class="b" x="60" y="60" width="130" height="190" rx="6"/>
  <text class="t" x="125" y="150" text-anchor="middle">社内の</text>
  <text class="t" x="125" y="170" text-anchor="middle">DNS サーバー</text>
  <rect class="zone" x="396" y="20" width="308" height="260" rx="8"/>
  <text class="t-b" x="410" y="44">VPC</text>
  <rect class="b-o" x="412" y="60" width="130" height="56" rx="6"/>
  <text class="t" x="477" y="84" text-anchor="middle">インバウンド</text>
  <text class="t" x="477" y="104" text-anchor="middle">エンドポイント</text>
  <rect class="b-o" x="412" y="194" width="130" height="56" rx="6"/>
  <text class="t" x="477" y="218" text-anchor="middle">アウトバウンド</text>
  <text class="t" x="477" y="238" text-anchor="middle">エンドポイント</text>
  <rect class="b-b" x="572" y="122" width="120" height="66" rx="6"/>
  <text class="t" x="632" y="150" text-anchor="middle">Route 53</text>
  <text class="t" x="632" y="170" text-anchor="middle">VPC Resolver</text>
  <line class="ln" x1="190" y1="88" x2="408" y2="88" marker-end="url(#arr)"/>
  <text class="t" x="301" y="76" text-anchor="middle">AWS 側の名前を解決</text>
  <line class="ln" x1="412" y1="222" x2="194" y2="222" marker-end="url(#arr)"/>
  <text class="t" x="301" y="210" text-anchor="middle">社内の名前を解決</text>
  <text class="t-s" x="313" y="150" text-anchor="middle">Direct Connect</text>
  <text class="t-s" x="313" y="166" text-anchor="middle">または VPN で接続</text>
  <line class="ln" x1="542" y1="92" x2="606" y2="119" marker-end="url(#arr)"/>
  <line class="ln" x1="606" y1="188" x2="546" y2="218" marker-end="url(#arr)"/>
  <text class="t" x="640" y="226" text-anchor="middle">転送ルール</text>
</svg><figcaption>図7-3 Resolver エンドポイントによるハイブリッド DNS</figcaption></figure>
<p>問い合わせは、AWS Direct Connect や Site-to-Site VPN などの<strong>プライベートな接続</strong>を通ります（接続方法は第 3 章）。各エンドポイントには、可用性のために<span class="k">異なるアベイラビリティーゾーンの IP アドレスを 2 つ以上</span>指定します。転送ルールは AWS Resource Access Manager（AWS RAM）でほかのアカウントと共有できます。</p>
<p>なお、オンプレミスの DNS サーバーから VPC の「CIDR + 2」のアドレスへ問い合わせを直接転送する構成はサポートされていません。オンプレミスからの問い合わせは、必ずインバウンドエンドポイントで受けます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>オンプレミスから AWS 側の名前（プライベートホストゾーンなど）を解決したい → インバウンドエンドポイント。</li>
<li>VPC からオンプレミスの社内ドメインを解決したい → アウトバウンドエンドポイントと転送ルール。</li>
<li>双方向で解決したい → 両方を作る。EC2 に DNS サーバーを自前で立てる選択肢は、運用負荷の面で外れやすい。</li>
<li>プライベートホストゾーンは、関連付けた VPC の中からしか解決できない。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'Amazon CloudFront の仕組み',
      html: `
<p>Amazon CloudFront は、世界中の拠点にコンテンツをキャッシュして利用者の近くから配信する <span class="k">CDN（コンテンツ配信ネットワーク）</span>です。画像や動画のような静的コンテンツだけでなく、API やログイン後のページのような動的コンテンツの配信も速くできます。</p>

<h3>構成要素</h3>
<dl>
<dt><span class="k">ディストリビューション</span></dt>
<dd>配信の設定をまとめた単位です。作成すると d111111abcdef8.cloudfront.net のようなドメイン名が割り当てられます。自分のドメイン名（代替ドメイン名）を追加することもできます。</dd>
<dt><span class="k">オリジン</span></dt>
<dd>コンテンツの原本がある場所です。S3 バケットのほか、ALB、EC2 インスタンス、オンプレミスの Web サーバーなどの HTTP サーバー（<strong>カスタムオリジン</strong>）を指定できます。1 つのディストリビューションに複数のオリジンを登録できます。</dd>
<dt><span class="k">エッジロケーション</span></dt>
<dd>利用者に最も近い場所でコンテンツをキャッシュし、応答を返す拠点です。POP とも呼ばれます。</dd>
<dt><span class="k">リージョン別エッジキャッシュ</span></dt>
<dd>エッジロケーションとオリジンの間にある、より容量の大きなキャッシュです。人気が落ちてエッジロケーションから消えたコンテンツも長く保持し、オリジンへ取りに行く回数を減らします。</dd>
<dt><span class="k">キャッシュ動作</span>（ビヘイビア）</dt>
<dd>URL のパスパターンごとに、どのオリジンへ送るか、どうキャッシュするかを決める設定です。パスパターンは並べた順に評価され、最初に一致したものが使われます。どれにも一致しない要求にはデフォルトのキャッシュ動作が使われます。</dd>
</dl>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="CloudFront の配信の流れ。ユーザーの要求は最も近いエッジロケーションに届き、キャッシュにあればそこから返される。なければリージョン別エッジキャッシュを経てオリジンから取得して保存する。キャッシュ動作のパスパターンにより、/static/* は S3 バケット、それ以外は ALB のオリジンへ送られる">
  <rect class="b" x="20" y="120" width="90" height="50" rx="6"/>
  <text class="t" x="65" y="150" text-anchor="middle">ユーザー</text>
  <line class="ln" x1="110" y1="145" x2="160" y2="145" marker-end="url(#arr)"/>
  <rect class="zone" x="150" y="30" width="330" height="240" rx="8"/>
  <text class="t-b" x="166" y="56">CloudFront ディストリビューション</text>
  <rect class="b-o" x="164" y="110" width="142" height="70" rx="6"/>
  <text class="t" x="235" y="141" text-anchor="middle">エッジロケーション</text>
  <text class="t-s" x="235" y="161" text-anchor="middle">利用者に最も近い拠点</text>
  <line class="ln" x1="306" y1="145" x2="342" y2="145" marker-end="url(#arr)"/>
  <rect class="b-o" x="346" y="110" width="120" height="70" rx="6"/>
  <text class="t" x="406" y="141" text-anchor="middle">リージョン別</text>
  <text class="t" x="406" y="161" text-anchor="middle">エッジキャッシュ</text>
  <text class="t" x="315" y="218" text-anchor="middle">キャッシュにあればエッジから返し、</text>
  <text class="t" x="315" y="240" text-anchor="middle">なければオリジンから取得して保存</text>
  <rect class="b-g" x="570" y="56" width="130" height="60" rx="6"/>
  <text class="t" x="635" y="82" text-anchor="middle">S3 バケット</text>
  <text class="t-s" x="635" y="102" text-anchor="middle">静的コンテンツ</text>
  <rect class="b-b" x="570" y="184" width="130" height="60" rx="6"/>
  <text class="t" x="635" y="210" text-anchor="middle">ALB</text>
  <text class="t-s" x="635" y="230" text-anchor="middle">動的コンテンツ</text>
  <line class="ln" x1="466" y1="135" x2="566" y2="90" marker-end="url(#arr)"/>
  <line class="ln" x1="466" y1="155" x2="566" y2="210" marker-end="url(#arr)"/>
  <text class="t" x="522" y="80" text-anchor="middle">/static/*</text>
  <text class="t" x="522" y="226" text-anchor="middle">それ以外</text>
</svg><figcaption>図7-4 CloudFront の配信の流れとキャッシュ動作によるオリジンの選択</figcaption></figure>

<h3>キャッシュの制御</h3>
<p>コンテンツをエッジにどれだけの時間キャッシュするかは、オリジンが応答に付ける <span class="k">Cache-Control ヘッダー</span>（max-age など）と、CloudFront 側の最小・最大・デフォルトの TTL の組み合わせで決まります。キャッシュの時間が長いほどエッジから返せる割合が増え、利用者への応答は速くなり、オリジンの負荷は下がります。</p>
<p><span class="k">キャッシュキー</span>は、キャッシュの中の 1 つひとつのオブジェクトを識別する値です。キャッシュキーにどのヘッダー・Cookie・クエリ文字列を含めるかは<span class="k">キャッシュポリシー</span>で決めます。応答の内容に関係のない値までキーに含めると、同じ内容が別々のものとしてキャッシュされ、<strong>キャッシュヒット率</strong>が下がります。キーに含める値は必要最小限にします。キャッシュキーには含めたくないがオリジンには渡したい値は、<span class="k">オリジンリクエストポリシー</span>で転送します。</p>
<p>TTL が切れる前にコンテンツを差し替えたいときは、2 つの方法があります。</p>
<ul>
<li><span class="k">無効化（Invalidation）</span>: 指定したパスのキャッシュをエッジから削除します。毎月 1,000 パスまでは無料で、それを超えた分はパスの数に応じて課金されます（/images/* のようなワイルドカードは 1 パスと数えます）。</li>
<li><span class="k">バージョン付きのファイル名</span>: logo_v2.png のように名前を変えて公開します。頻繁に更新するコンテンツでは、こちらが推奨されています。利用者のブラウザや途中のプロキシに残った古いキャッシュの影響も受けません。</li>
</ul>

<h3>動的コンテンツの高速化</h3>
<p>キャッシュできない応答でも、CloudFront を通すと速くなります。利用者に近いエッジで TLS 接続を終端し、オリジンとの間では維持された接続を再利用し、途中の経路は<span class="k">AWS のバックボーンネットワーク</span>を通るからです。そのため、静的ファイルのパスは S3 オリジンへ長い TTL で、それ以外のパスは ALB オリジンへ、というように 1 つのディストリビューションでサイト全体を配信する構成が定番です。WebSocket の通信も CloudFront 経由で扱えます。</p>

<h3>オリジングループによるオリジンフェイルオーバー</h3>
<p><span class="k">オリジングループ</span>は、プライマリとセカンダリの 2 つのオリジンを組にしたものです。プライマリが、あらかじめ指定した HTTP ステータスコード（500 番台など）を返したとき、または接続できない・タイムアウトしたときに、CloudFront はその要求を自動的にセカンダリへ送り直します。フェイルオーバーの対象になるのは <span class="k">GET・HEAD・OPTIONS</span> の要求です。2 つのリージョンの S3 バケットを組にしておけば（バケット間の複製は第 5 章のクロスリージョンレプリケーション）、一方のリージョンの障害時にも配信を続けられます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>世界中の利用者への Web コンテンツの配信を速くする → CloudFront。静的は S3、動的は ALB をオリジンにし、キャッシュ動作のパスパターンで分ける。</li>
<li>キャッシュヒット率が低い → キャッシュポリシーを見直し、キャッシュキーに含める値を必要最小限にする。</li>
<li>すぐに差し替えたい → 無効化。頻繁に更新する → バージョン付きのファイル名。</li>
<li>オリジンの障害時にも配信を続けたい → オリジングループ（プライマリとセカンダリ）。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'CloudFront のセキュリティとエッジでの処理',
      html: `
<p>CloudFront は利用者が最初に接続する入り口になるので、<strong>オリジンを隠す・閲覧者を絞る・攻撃をエッジで止める</strong>という 3 つの役割を担います。ここは第 1 分野（セキュアな設計）でよく出題されます。</p>

<h3>オリジンを保護する</h3>
<p>CloudFront を置いても、利用者がオリジンの URL へ直接アクセスできてしまえば、CloudFront で設定した制限は意味を失います。S3 をオリジンにする場合は<span class="k">オリジンアクセスコントロール（OAC）</span>を使います。バケットは非公開のままにし、バケットポリシーで <strong>CloudFront のサービスプリンシパル</strong>に対して、特定のディストリビューションからの要求だけを許可します。</p>
<figure class="fig"><svg viewBox="0 0 720 262" role="img" aria-label="オリジンアクセスコントロールによる S3 オリジンの保護。ユーザーは HTTPS で CloudFront にアクセスし、CloudFront は OAC で署名した要求を非公開の S3 バケットへ送る。ユーザーが S3 へ直接アクセスしても拒否される。バケットポリシーでは CloudFront のサービスプリンシパルに、このディストリビューションからの要求だけを許可する">
  <rect class="b" x="20" y="40" width="110" height="52" rx="6"/>
  <text class="t" x="75" y="71" text-anchor="middle">ユーザー</text>
  <line class="ln" x1="130" y1="66" x2="246" y2="66" marker-end="url(#arr)"/>
  <text class="t" x="188" y="54" text-anchor="middle">HTTPS</text>
  <rect class="b-o" x="250" y="40" width="170" height="52" rx="6"/>
  <text class="t-b" x="335" y="71" text-anchor="middle">CloudFront</text>
  <line class="ln" x1="420" y1="66" x2="536" y2="66" marker-end="url(#arr)"/>
  <text class="t" x="478" y="54" text-anchor="middle">OAC で署名</text>
  <rect class="b-g" x="540" y="36" width="160" height="60" rx="6"/>
  <text class="t" x="620" y="62" text-anchor="middle">S3 バケット</text>
  <text class="t-s" x="620" y="82" text-anchor="middle">非公開のまま</text>
  <polyline class="ln-d" points="75,92 75,160 235,160"/>
  <rect class="b-r" x="235" y="138" width="200" height="44" rx="6"/>
  <text class="t" x="335" y="165" text-anchor="middle">S3 への直接アクセスは拒否</text>
  <polyline class="ln-d" points="435,160 620,160 620,100" marker-end="url(#arr)"/>
  <text class="t" x="360" y="222" text-anchor="middle">バケットポリシーで、CloudFront のサービスプリンシパルに</text>
  <text class="t" x="360" y="244" text-anchor="middle">このディストリビューションからの要求だけを許可する</text>
</svg><figcaption>図7-5 オリジンアクセスコントロール（OAC）による S3 オリジンの保護</figcaption></figure>
<p>以前からある<span class="k">オリジンアクセスアイデンティティ（OAI）</span>も同じ目的の機能ですが、SSE-KMS で暗号化したバケットやすべてのリージョンに対応している OAC が現在は推奨されています。なお、S3 の<strong>静的ウェブサイトエンドポイント</strong>をオリジンにする場合はカスタムオリジンの扱いになり、OAC は使えません。</p>
<p>ALB をオリジンにする場合の方法は 2 つです。インターネット向けの ALB なら、CloudFront がオリジンへの要求に秘密の<span class="k">カスタムヘッダー</span>を付け、ALB 側ではそのヘッダーを持つ要求だけを転送します。もう 1 つは <span class="k">VPC オリジン</span>で、プライベートサブネットにある ALB・NLB・EC2 インスタンスをオリジンにでき、アプリケーションをインターネットに公開せずに済みます。</p>

<h3>閲覧者を制限する</h3>
<table>
<thead><tr><th>機能</th><th>何を制限するか</th><th>選ぶ要件</th></tr></thead>
<tbody>
<tr><th><span class="k">署名付き URL</span></th><td>有効期限などを含む署名を URL に付け、その URL を持つ人だけに配信する</td><td><strong>個別のファイル</strong>へのアクセスを制限する（インストーラーのダウンロードなど）。Cookie を扱えないクライアント</td></tr>
<tr><th><span class="k">署名付き Cookie</span></th><td>署名を Cookie で渡す。URL は変わらない</td><td><strong>複数のファイル</strong>をまとめて制限する（HLS 動画の全セグメント、会員専用エリア全体）。今の URL を変えたくない</td></tr>
<tr><th><span class="k">地理的制限</span></th><td>閲覧者の国を判定し、許可リストか拒否リストで配信を制御する</td><td>配信権のない国からのアクセスを<strong>国単位</strong>で止める</td></tr>
</tbody>
</table>
<p>署名は、アプリケーションが認証済みの利用者に対して発行します。署名付き URL・Cookie で閲覧者を絞るときは、OAC などでオリジンへの直接アクセスも塞いでおかないと、制限を迂回されてしまいます。S3 自体にも署名付き URL（presigned URL）がありますが、これは S3 へ直接アクセスさせる別の仕組みです（第 5 章）。</p>

<h3>HTTPS と証明書</h3>
<p>閲覧者と CloudFront の間のプロトコルは、キャッシュ動作の<span class="k">ビューワープロトコルポリシー</span>で「HTTP と HTTPS の両方」「HTTP を HTTPS にリダイレクト」「HTTPS のみ」から選びます。自分のドメイン名で HTTPS 配信をするには、そのドメインの SSL/TLS 証明書が必要です。AWS Certificate Manager（ACM）の証明書を CloudFront で使う場合は、ディストリビューションやオリジンがどのリージョンにあっても、証明書を<span class="k">米国東部（バージニア北部、us-east-1）</span>リージョンで要求またはインポートします。ALB に付ける証明書は ALB と同じリージョンで用意する、という点と混同しないでください。ACM の詳細は第 9 章で扱います。</p>

<h3>AWS WAF・AWS Shield との連携</h3>
<p>ディストリビューションに <span class="k">AWS WAF</span> の Web ACL を関連付けると、SQL インジェクションのような悪意のある要求をオリジンに届く前にエッジで遮断できます。また、CloudFront・Route 53・Global Accelerator は <span class="k">AWS Shield Standard</span> によって、追加料金なしで一般的な DDoS 攻撃から自動的に保護されます。どちらも詳細は第 9 章で扱います。</p>

<h3>エッジでコードを実行する</h3>
<p>要求や応答をエッジで加工したいときは、<span class="k">CloudFront Functions</span> と <span class="k">Lambda@Edge</span> の 2 つから選びます。軽い処理は CloudFront Functions、それでは足りない処理は Lambda@Edge、と覚えます。</p>
<table>
<thead><tr><th>比較する点</th><th>CloudFront Functions</th><th>Lambda@Edge</th></tr></thead>
<tbody>
<tr><th>言語</th><td>JavaScript</td><td>Node.js、Python</td></tr>
<tr><th>実行できるタイミング</th><td><span class="k">ビューワーリクエスト</span>とビューワーレスポンス</td><td>ビューワー側に加えて、<span class="k">オリジンリクエスト</span>とオリジンレスポンス</td></tr>
<tr><th>実行時間</th><td><span class="k">1 ミリ秒未満</span></td><td>最大 30 秒</td></tr>
<tr><th>規模</th><td>毎秒数百万件の要求</td><td>リージョンあたり毎秒 10,000 件まで</td></tr>
<tr><th>できること</th><td>ヘッダーの操作、URL のリダイレクトや書き換え、キャッシュキーの正規化、トークンの簡単な検証</td><td>リクエスト本文の参照、AWS SDK やサードパーティライブラリの利用、複数回のネットワーク呼び出し</td></tr>
</tbody>
</table>
<p>CloudFront Functions は 1 回あたりの料金も Lambda@Edge より安く設定されています。Lambda@Edge の関数は us-east-1 リージョンで作成します。オリジンリクエスト・オリジンレスポンスに関連付けた関数は、<strong>キャッシュにない要求をオリジンへ送るときだけ</strong>実行されます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>S3 へは CloudFront 経由でだけアクセスさせる → OAC とバケットポリシー。バケットは公開しない。</li>
<li>個別ファイルの限定配信 → 署名付き URL。多数のファイルをまとめて・URL を変えずに → 署名付き Cookie。</li>
<li>特定の国からのアクセスを止める → CloudFront の地理的制限。</li>
<li>CloudFront で使う ACM 証明書は us-east-1 で用意する。</li>
<li>ヘッダー操作やリダイレクトのような軽い処理を大量に → CloudFront Functions。本文の加工、外部サービスの呼び出し、オリジン側のイベント → Lambda@Edge。</li>
<li>SQL インジェクションなどの遮断 → AWS WAF を CloudFront に関連付ける。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: 'AWS Global Accelerator',
      html: `
<p>AWS Global Accelerator は、<strong>固定の IP アドレス</strong>を入り口にして、利用者の通信を最寄りのエッジロケーションから AWS のグローバルネットワークに乗せ、最適なリージョンのエンドポイントまで運ぶサービスです。CloudFront と同じくエッジを使いますが、コンテンツをキャッシュするのではなく、<span class="k">TCP と UDP</span> の通信そのものを中継します。</p>

<h3>構成要素</h3>
<dl>
<dt>固定の IP アドレス</dt>
<dd>アクセラレーターを作ると、<span class="k">2 つの静的な IPv4 アドレス</span>が割り当てられます（デュアルスタックにすると IPv6 アドレスも 2 つ加わります）。これらは<span class="k">エニーキャスト</span>で世界中のエッジロケーションから広報され、利用者の通信は最寄りのエッジに入ります。2 つのアドレスは互いに独立したネットワークゾーンから提供されるので、片方が使えなくなっても、もう片方で接続できます。</dd>
<dt>リスナー</dt>
<dd>受け付けるポートとプロトコル（TCP、UDP、またはその両方）を指定します。</dd>
<dt><span class="k">エンドポイントグループ</span></dt>
<dd>リージョンごとに 1 つ作る、エンドポイントの集まりです。<span class="k">トラフィックダイヤル</span>（0〜100%）で、そのリージョンに送るトラフィックの割合を調整できます。0 にすればそのリージョンへの新しい接続を止められるので、リージョン単位のメンテナンスや Blue/Green デプロイに使えます。</dd>
<dt>エンドポイント</dt>
<dd>標準アクセラレーターでは、<span class="k">ALB、NLB、EC2 インスタンス、Elastic IP アドレス</span>を登録できます。エンドポイントごとの重みで、グループ内の配分を変えられます。</dd>
</dl>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="AWS Global Accelerator の構成。世界中のユーザーの TCP・UDP の通信は、2 つの固定 IP アドレスを入り口として最寄りのエッジロケーションから AWS のグローバルネットワークに入り、東京と大阪のエンドポイントグループにある ALB や NLB へ運ばれる。エンドポイントグループごとにトラフィックダイヤルで割合を調整できる">
  <rect class="b" x="20" y="118" width="100" height="56" rx="6"/>
  <text class="t" x="70" y="143" text-anchor="middle">世界中の</text>
  <text class="t" x="70" y="162" text-anchor="middle">ユーザー</text>
  <text class="t-s" x="70" y="194" text-anchor="middle">TCP / UDP</text>
  <line class="ln" x1="120" y1="146" x2="156" y2="146" marker-end="url(#arr)"/>
  <rect class="b-o" x="160" y="108" width="184" height="76" rx="6"/>
  <text class="t-b" x="252" y="140" text-anchor="middle">Global Accelerator</text>
  <text class="t" x="252" y="164" text-anchor="middle">固定 IP アドレス 2 つ</text>
  <line class="ln" x1="344" y1="134" x2="436" y2="92" marker-end="url(#arr)"/>
  <line class="ln" x1="344" y1="158" x2="436" y2="232" marker-end="url(#arr)"/>
  <rect class="zone" x="420" y="20" width="284" height="118" rx="8"/>
  <text class="t-b" x="434" y="44">エンドポイントグループ（東京）</text>
  <rect class="b-b" x="440" y="64" width="110" height="54" rx="6"/>
  <text class="t" x="495" y="96" text-anchor="middle">ALB</text>
  <text class="t-s" x="626" y="86" text-anchor="middle">トラフィック</text>
  <text class="t-s" x="626" y="102" text-anchor="middle">ダイヤル 100%</text>
  <rect class="zone" x="420" y="162" width="284" height="118" rx="8"/>
  <text class="t-b" x="434" y="186">エンドポイントグループ（大阪）</text>
  <rect class="b-b" x="440" y="206" width="110" height="54" rx="6"/>
  <text class="t" x="495" y="238" text-anchor="middle">NLB</text>
  <text class="t-s" x="626" y="228" text-anchor="middle">トラフィック</text>
  <text class="t-s" x="626" y="244" text-anchor="middle">ダイヤル 100%</text>
  <text class="t" x="215" y="232" text-anchor="middle">最寄りのエッジロケーションから</text>
  <text class="t" x="215" y="254" text-anchor="middle">AWS のグローバルネットワークで運ぶ</text>
</svg><figcaption>図7-6 AWS Global Accelerator の構成</figcaption></figure>

<h3>何が良くなるのか</h3>
<ul>
<li><strong>性能</strong>: 利用者の通信が、混雑することもあるインターネット上の経路ではなく、利用者の近くから AWS のネットワークを通るので、遅延とその揺らぎ（ジッター）が小さくなります。</li>
<li><strong>可用性</strong>: エンドポイントの正常性を常に監視し、異常を検知すると新しい接続を<span class="k">すぐに</span>別の正常なエンドポイント（別のリージョンを含む）へ振り向けます。入り口の IP アドレスは変わらないので、<span class="k">DNS のキャッシュ</span>が切れるのを待つ必要がありません。</li>
<li><strong>固定 IP</strong>: 接続先を取引先のファイアウォールの許可リストに登録してもらう場合や、IP アドレスを書き込んだ機器から接続させる場合に、リージョンやエンドポイントを入れ替えても入り口を変えずに済みます。</li>
</ul>

<h3>標準アクセラレーターとカスタムルーティングアクセラレーター</h3>
<p>ここまでの説明は<span class="k">標準アクセラレーター</span>のものです。標準アクセラレーターは、利用者の位置、エンドポイントの正常性、設定した重みをもとに、最適なエンドポイントを自動的に選びます。もう一方の<span class="k">カスタムルーティングアクセラレーター</span>は、アプリケーション側のロジックで「この利用者たちはこの EC2 インスタンスのこのポートへ」と<strong>決まった宛先に割り当てたい</strong>ときに使います。対戦ゲームで複数のプレイヤーを同じセッションのサーバーに集める場合や、VoIP の通話が代表例です。カスタムルーティングでは宛先を利用者側が決めるので、ヘルスチェックによる自動のフェイルオーバーはありません。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>固定の IP アドレスが必要（ファイアウォールの許可リスト、IP を埋め込んだ機器）→ Global Accelerator。</li>
<li>HTTP 以外のプロトコル（UDP のゲーム、VoIP、MQTT など）を世界中から低遅延で → Global Accelerator。</li>
<li>リージョン間のフェイルオーバーを、DNS キャッシュに左右されず素早く → Global Accelerator。</li>
<li>リージョンごとの流量を調整する → エンドポイントグループのトラフィックダイヤル。</li>
<li>Global Accelerator はキャッシュしない。コンテンツのキャッシュが目的なら CloudFront。</li>
</ul></div>
`
    },
    {
      id: 's8',
      title: 'サービスの使い分けとコスト',
      html: `
<p>CloudFront、Global Accelerator、Route 53 のレイテンシールーティングは、試験で同じ問題の選択肢に並びます。<strong>何を扱うサービスか</strong>と<strong>得意な要件</strong>で区別します。</p>

<h3>CloudFront・Global Accelerator・Route 53 の比較</h3>
<table>
<thead><tr><th>比較する点</th><th>CloudFront</th><th>Global Accelerator</th><th>Route 53 レイテンシールーティング</th></tr></thead>
<tbody>
<tr><th>扱うもの</th><td><span class="k">HTTP・HTTPS</span>（WebSocket を含む）</td><td>TCP・UDP の通信全般</td><td>DNS の応答</td></tr>
<tr><th>キャッシュ</th><td><span class="k">する</span></td><td>しない</td><td>しない</td></tr>
<tr><th>入り口</th><td>ディストリビューションのドメイン名</td><td><span class="k">固定の IP アドレス</span></td><td>リージョンごとのエンドポイントの IP アドレスを返す</td></tr>
<tr><th>通信の経路</th><td>エッジから AWS のネットワークでオリジンへ</td><td>エッジから AWS のネットワークでエンドポイントへ</td><td>名前解決の後は、インターネットを通ってリージョンへ直接</td></tr>
<tr><th>障害時の切り替え</th><td>オリジングループ（要求ごと）</td><td>新しい接続をすぐに切り替える。DNS キャッシュに依存しない</td><td>ヘルスチェックで切り替えるが、TTL の分だけ遅れる</td></tr>
<tr><th>選ぶ要件</th><td>Web コンテンツのキャッシュ配信、静的・動的を含むサイト全体の高速化</td><td>非 HTTP、固定 IP、素早いリージョン間フェイルオーバー</td><td>追加の中継を置かずに、近いリージョンへ案内するだけでよい</td></tr>
</tbody>
</table>
<div class="note"><h4>固定 IP についての補足</h4>
<p>CloudFront にも、エニーキャストの静的 IP アドレスを割り当てるオプションがあります。ただし、試験で「固定 IP」「HTTP 以外のプロトコル」「即時のフェイルオーバー」が決め手として書かれていれば、選ぶのは Global Accelerator です。なお、エッジロケーションを使って S3 への長距離のアップロードを速くする S3 Transfer Acceleration は第 5 章で扱います。</p></div>

<h3>コストの考え方</h3>
<p><strong>CloudFront</strong> は、主にエッジからインターネットへのデータ転送量とリクエスト数に課金されます。S3・EC2・ELB などの <span class="k">AWS のオリジンから CloudFront へのデータ転送は無料</span>です。キャッシュヒット率が上がるほどオリジンに届く要求が減るので、オリジン側のインスタンス数やリクエスト課金も減らせます。</p>
<p>CloudFront の配信料金は地域によって異なります。<span class="k">料金クラス</span>を選ぶと、料金の高い地域のエッジロケーションを配信に使わないようにして、コストを下げられます。</p>
<table>
<thead><tr><th>料金クラス</th><th>使うエッジロケーション</th></tr></thead>
<tbody>
<tr><th>すべて（既定）</th><td>全世界。性能が最優先のとき</td></tr>
<tr><th>料金クラス 200</th><td>南米、オーストラリア・ニュージーランドを除く地域</td></tr>
<tr><th><span class="k">料金クラス 100</span></th><td>北米とヨーロッパなど、料金の最も安い地域だけ</td></tr>
</tbody>
</table>
<p>料金クラスの対象外の地域にいる利用者も、<strong>配信そのものは受けられます</strong>。離れたエッジロケーションから配信されるので、遅延が大きくなることがあるだけです。アクセスを拒否する地理的制限とは目的が違います。</p>
<p><strong>Route 53</strong> では、AWS リソースへのエイリアスレコードのクエリが無料です。それ以外のレコードは TTL を長くするとクエリ数が減ります。高速（10 秒間隔）のヘルスチェックには追加料金がかかります。</p>
<p><strong>Global Accelerator</strong> は、アクセラレーターごとの<span class="k">時間あたりの固定料金</span>に加えて、通常のデータ転送料金に上乗せされる料金（Data Transfer-Premium）がかかります。固定 IP も素早いフェイルオーバーも必要のない Web サイトの配信であれば、キャッシュで転送量を減らせる CloudFront のほうがコスト面で適しています。</p>

<h3>CDN を使うかどうかの判断</h3>
<p>CDN の効果が大きいのは、利用者が地理的に分散している、同じコンテンツが繰り返し要求される、オリジンの負荷が大きい、という場合です。反対に、応答が利用者ごとに異なってほとんどキャッシュできず、利用者もオリジンのリージョンの近くに集まっている場合は、キャッシュの効果は小さくなります。その場合でも、AWS WAF や DDoS 対策の入り口として CloudFront を置く価値は残ります。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>HTTP のコンテンツをキャッシュして速く・安く配る → CloudFront。</li>
<li>非 HTTP・固定 IP・即時フェイルオーバー → Global Accelerator。</li>
<li>近いリージョンへ案内するだけでよく、費用を抑えたい → Route 53 のレイテンシールーティング。</li>
<li>利用者が特定の地域に偏っていて配信コストを下げたい → 料金クラスを絞る（アクセスは拒否されない）。</li>
<li>オリジンの負荷やデータ転送のコストが高い → CloudFront でキャッシュし、TTL を長くしてヒット率を上げる。</li>
<li>AWS リソースへ向ける DNS レコードは、クエリが無料のエイリアスレコードにする。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'Amazon Route 53 とは', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/Welcome.html' },
    { title: 'エイリアスレコードと非エイリアスレコードの選択', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html' },
    { title: 'プライベートホストゾーンの使用に関する考慮事項', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/hosted-zone-private-considerations.html' },
    { title: 'ルーティングポリシーの選択', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/routing-policy.html' },
    { title: 'Amazon Route 53 ヘルスチェックの種類', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/health-checks-types.html' },
    { title: 'アクティブ／アクティブフェイルオーバーとアクティブ／パッシブフェイルオーバー', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/dns-failover-types.html' },
    { title: 'プライベートホストゾーンでのフェイルオーバーの設定', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/dns-failover-private-hosted-zones.html' },
    { title: 'Route 53 VPC Resolver とは', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/resolver.html' },
    { title: 'Amazon CloudFront とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/Introduction.html' },
    { title: 'CloudFront がコンテンツを配信する方法（リージョン別エッジキャッシュ）', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html' },
    { title: 'キャッシュキーについて理解する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html' },
    { title: 'コンテンツをキャッシュに保持する期間（有効期限）を管理する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/Expiration.html' },
    { title: 'ファイルを無効化してコンテンツを削除する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html' },
    { title: 'CloudFront オリジンフェイルオーバーによる高可用性の最適化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/high_availability_origin_failover.html' },
    { title: 'Amazon S3 オリジンへのアクセスを制限する（OAC）', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html' },
    { title: 'Application Load Balancer へのアクセスを制限する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/restrict-access-to-load-balancer.html' },
    { title: '署名付き URL と署名付き Cookie のどちらを使うかを決める', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html' },
    { title: 'コンテンツの地理的ディストリビューションを制限する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/georestrictions.html' },
    { title: 'CloudFront で SSL/TLS 証明書を使用するための要件', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html' },
    { title: 'CloudFront Functions と Lambda@Edge の違い', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/edge-functions-choosing.html' },
    { title: 'Amazon CloudFront の料金（料金クラス、オリジンからの転送）', url: 'https://aws.amazon.com/jp/cloudfront/pricing/pay-as-you-go/' },
    { title: 'AWS Global Accelerator とは', url: 'https://docs.aws.amazon.com/ja_jp/global-accelerator/latest/dg/what-is-global-accelerator.html' },
    { title: 'AWS Global Accelerator の仕組み', url: 'https://docs.aws.amazon.com/ja_jp/global-accelerator/latest/dg/introduction-how-it-works.html' },
    { title: 'AWS Global Accelerator のよくある質問（CloudFront との違い）', url: 'https://aws.amazon.com/jp/global-accelerator/faqs/' }
  ],
  questions: [
    {
      id: 'c07-q01',
      domain: 1,
      type: 'multi',
      text: 'ある出版社が、東京リージョンの Amazon S3 バケットに置いた電子書籍のサンプルファイルを、Amazon CloudFront を使って www.example.com という自社のドメイン名から HTTPS で配信しようとしています。セキュリティ部門は、S3 バケットを非公開のままにし、利用者が S3 の URL へ直接アクセスしてもファイルを取得できないようにすることを求めています。必要な設定はどれですか。（2つ選択）',
      choices: [
        'オリジンアクセスコントロール（OAC）を設定し、バケットポリシーでこのディストリビューションからの要求だけを許可する',
        'AWS Certificate Manager（ACM）の証明書を米国東部（バージニア北部）リージョンで要求し、ディストリビューションに関連付ける',
        'AWS Certificate Manager（ACM）の証明書を S3 バケットと同じ東京リージョンで要求し、ディストリビューションに関連付ける',
        'S3 バケットの静的ウェブサイトホスティングを有効にしてバケットを公開し、ウェブサイトエンドポイントをオリジンにする',
        'CloudFront の署名付き URL を必須にしたうえで、S3 バケットのパブリックアクセスを許可する'
      ],
      answer: [0, 1],
      explanation: '決め手は「バケットは非公開のまま、S3 への直接アクセスを防ぐ」と「自社ドメインで HTTPS」の 2 点です。前者は OAC とバケットポリシーで、後者は us-east-1 で用意した ACM 証明書をディストリビューションに関連付けることで満たせます。',
      choiceNotes: [
        '正解。OAC を使うと、バケットを非公開にしたまま、CloudFront の特定のディストリビューションからの要求だけをバケットポリシーで許可できます。',
        '正解。CloudFront で使う ACM 証明書は、オリジンのリージョンに関係なく、米国東部（バージニア北部）リージョンで要求またはインポートする必要があります。',
        '東京リージョンの ACM 証明書は CloudFront のディストリビューションには関連付けられません。CloudFront 用の証明書は us-east-1 で用意します。',
        'バケットを公開することになり、非公開のままにするという要件に反します。ウェブサイトエンドポイントはカスタムオリジンの扱いで、OAC も使えません。',
        '署名付き URL は CloudFront 経由の閲覧者を制限する機能です。バケットを公開すれば、S3 の URL から直接ファイルを取得できてしまいます。'
      ],
      ref: { title: 'Amazon S3 オリジンへのアクセスを制限する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html' }
    },
    {
      id: 'c07-q02',
      domain: 1,
      type: 'multi',
      text: 'ある動画配信会社が、有料会員向けの動画を HLS 形式で Amazon S3 に保存し、Amazon CloudFront で配信しています。1 本の動画は数百個のセグメントファイルでできています。S3 バケットへの直接アクセスは、オリジンアクセスコントロールですでに禁止しています。会員だけが視聴できるようにしたいのですが、プレーヤーが参照している現在の URL は変更したくありません。また、配信の権利が日本国内に限られているため、国外からの視聴は拒否する必要があります。これらの要件を満たす方法はどれですか。（2つ選択）',
      choices: [
        'ログインした会員に CloudFront の署名付き Cookie を発行し、キャッシュ動作で署名を必須にする',
        'セグメントファイルごとに CloudFront の署名付き URL を発行し、プレーヤーに渡す',
        'CloudFront の地理的制限で、日本だけを許可リストに登録する',
        'ディストリビューションの料金クラスを、日本のエッジロケーションを含むクラスに変更する',
        'キャッシュ動作のビューワープロトコルポリシーを「HTTPS のみ」に設定する'
      ],
      answer: [0, 2],
      explanation: '多数のファイルを URL を変えずにまとめて制限するには署名付き Cookie が適しています。国単位でのアクセス拒否は CloudFront の地理的制限で行います。',
      choiceNotes: [
        '正解。署名付き Cookie は、複数のファイルへのアクセスをまとめて制限でき、URL を変更する必要がありません。HLS のように多数のファイルで構成されるコンテンツに向いています。',
        '署名付き URL は個別のファイルの制限に向いた方法です。数百個のセグメントそれぞれの URL が変わるので、現在の URL を変更したくないという要件を満たしません。',
        '正解。地理的制限の許可リストに日本だけを登録すると、それ以外の国からの要求を CloudFront が拒否します。',
        '料金クラスは配信に使うエッジロケーションの範囲を決めてコストを調整する設定です。対象外の地域の利用者も配信を受けられるので、アクセスの拒否にはなりません。',
        '通信の暗号化を強制する設定で、会員かどうかや、どの国からのアクセスかは判定しません。'
      ],
      ref: { title: '署名付き URL と署名付き Cookie のどちらを使うかを決める', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/private-content-choosing-signed-urls-cookies.html' }
    },
    {
      id: 'c07-q03',
      domain: 2,
      type: 'single',
      text: 'ある企業の Web サイトは、東京リージョンの Application Load Balancer（ALB）と Amazon EC2 インスタンスで動いており、Amazon Route 53 で example.com を ALB に向けています。ALB の背後のアプリケーションが利用できなくなったときには、Amazon S3 の静的ウェブサイトに用意した「メンテナンス中」のページを自動的に表示したいと考えています。アプリケーションが正常な間は、すべての利用者を ALB に案内します。最も適切な構成はどれですか。',
      choices: [
        'フェイルオーバールーティングで、ALB へのエイリアスレコードをプライマリに、S3 のウェブサイトエンドポイントへのエイリアスレコードをセカンダリにする',
        '複数値回答ルーティングで、ALB と S3 の静的ウェブサイトの両方の IP アドレスを返すレコードを作成し、ヘルスチェックを関連付ける',
        'シンプルルーティングのレコードを 1 つ作成し、ALB と S3 の静的ウェブサイトの両方の値を登録する',
        '位置情報ルーティングで、日本からの問い合わせを ALB に、デフォルトのレコードを S3 のウェブサイトエンドポイントに向ける'
      ],
      answer: [0],
      explanation: '「普段はプライマリだけ、異常のときだけ待機先へ」というアクティブ／パッシブの要件です。フェイルオーバールーティングでは、プライマリが正常な間はプライマリだけが応答に使われ、異常になるとセカンダリが返されます。',
      choiceNotes: [
        '正解。プライマリのエイリアスレコードでターゲットの正常性を評価すれば、ALB が異常のときだけ、セカンダリである S3 の静的ウェブサイトが応答として返されます。',
        '複数値回答ルーティングは正常な値をすべてまとめて返すので、アプリケーションが正常な間も一部の利用者がメンテナンス中のページに案内されてしまいます。',
        'シンプルルーティングにはヘルスチェックがなく、登録した値がすべて返されます。障害の有無で宛先を切り替えることはできません。',
        '位置情報ルーティングは利用者の所在地で応答を決めます。日本以外の利用者は、アプリケーションが正常なときにもメンテナンス中のページに案内されます。'
      ],
      ref: { title: 'アクティブ／アクティブフェイルオーバーとアクティブ／パッシブフェイルオーバー', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/dns-failover-types.html' }
    },
    {
      id: 'c07-q04',
      domain: 2,
      type: 'single',
      text: 'ある SaaS 企業は、同じアプリケーションを東京リージョンとフランクフルトリージョンの Application Load Balancer（ALB）の背後で稼働させています。普段は両方のリージョンで要求を処理し、利用者を応答の速いほうのリージョンへ案内したいと考えています。一方のリージョンのアプリケーションが利用できなくなった場合は、利用者を自動的にもう一方のリージョンへ案内する必要があります。Amazon Route 53 の構成として最も適切なものはどれですか。',
      choices: [
        '各リージョンの ALB に対するレイテンシールーティングのエイリアスレコードを作成し、ターゲットの正常性の評価を有効にする',
        'フェイルオーバールーティングで、東京の ALB をプライマリ、フランクフルトの ALB をセカンダリにする',
        '各リージョンの ALB に対するレイテンシールーティングのエイリアスレコードを作成し、ターゲットの正常性の評価は無効にする',
        'シンプルルーティングのレコードを 1 つ作成し、両方の ALB の現在の IP アドレスを値として登録する'
      ],
      answer: [0],
      explanation: '両リージョンで常に処理するアクティブ／アクティブ構成で、かつ応答の速いリージョンへ案内するという要件です。レイテンシールーティングに正常性の評価を組み合わせると、異常なリージョンのレコードだけが応答から外れます。',
      choiceNotes: [
        '正解。レイテンシールーティングが遅延の小さいリージョンを選び、ターゲットの正常性の評価によって、異常なリージョンは自動的に応答から外れます。',
        'フェイルオーバールーティングはアクティブ／パッシブの構成です。普段はプライマリの東京だけが使われるので、両方のリージョンで処理するという要件を満たしません。',
        '正常性を評価しないと、アプリケーションが利用できないリージョンのレコードも返され続けるので、自動的な切り替えになりません。',
        'シンプルルーティングにはヘルスチェックがなく、遅延も考慮されません。ALB の IP アドレスは変わることがあるので、値として直接登録するのも適切ではありません。'
      ],
      ref: { title: '複雑な Amazon Route 53 設定でのヘルスチェックの動作', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/dns-failover-complex-configs.html' }
    },
    {
      id: 'c07-q05',
      domain: 2,
      type: 'single',
      text: 'ある企業が、オンプレミスのデータセンターで運用している Web アプリケーションを AWS に移行します。AWS 側の環境は Application Load Balancer の背後に構築済みです。移行に伴う障害の影響を抑えるため、最初は全体の 5% 程度の利用者だけを AWS 側に案内し、問題がなければ割合を段階的に増やし、問題があればすぐに元へ戻せるようにしたいと考えています。ドメインは Amazon Route 53 で管理しています。最も適切な方法はどれですか。',
      choices: [
        '加重ルーティングで、オンプレミスと AWS のレコードに重みを設定し、重みを少しずつ変更する',
        'フェイルオーバールーティングで、オンプレミスをプライマリ、AWS をセカンダリにする',
        '位置情報ルーティングで、一部の国からの問い合わせだけを AWS のレコードに向ける',
        '複数値回答ルーティングで、オンプレミスと AWS の両方の IP アドレスを返す'
      ],
      answer: [0],
      explanation: '決め手は「割合を指定して少しずつ移す」ことです。加重ルーティングは、レコードごとの重みの比率でトラフィックを振り分け、重みを変えるだけで割合を増減できます。',
      choiceNotes: [
        '正解。たとえば重みを 95 と 5 にすれば約 5% が AWS 側に案内されます。重みを変えるだけで割合を増やすことも、0 にして戻すこともできます。',
        'フェイルオーバールーティングでは、プライマリが正常な間はセカンダリに利用者が案内されません。一定の割合を流すことはできません。',
        '位置情報ルーティングは利用者の所在地で決めるので、全体に対する割合を指定したり、少しずつ変えたりすることはできません。',
        '複数値回答ルーティングは複数の値をまとめて返すだけで、どちらにどれだけ案内するかの比率は指定できません。'
      ],
      ref: { title: '加重ルーティング', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/routing-policy-weighted.html' }
    },
    {
      id: 'c07-q06',
      domain: 2,
      type: 'single',
      text: 'ある報道機関は、ニュースサイトの画像を東京リージョンの Amazon S3 バケットに保存し、Amazon CloudFront で配信しています。東京リージョンの S3 で障害が起きた場合でも、エッジにキャッシュされていない画像を含めて配信を続ける必要があります。画像は S3 のクロスリージョンレプリケーションで大阪リージョンのバケットにも複製済みです。運用負荷を最小にして要件を満たす方法はどれですか。',
      choices: [
        '東京のバケットをプライマリ、大阪のバケットをセカンダリとするオリジングループを作成し、キャッシュ動作のオリジンに指定する',
        'キャッシュポリシーの TTL を延長して、画像がエッジロケーションのキャッシュにできるだけ長く残るようにする',
        '大阪のバケットを 2 つ目のオリジンとして追加し、別のパスパターンのキャッシュ動作に割り当てる',
        'AWS Global Accelerator を作成し、エンドポイントグループに 2 つの S3 バケットを登録する'
      ],
      answer: [0],
      explanation: 'CloudFront のオリジングループを使うと、プライマリのオリジンがエラーを返したり接続できなかったりしたときに、要求が自動的にセカンダリのオリジンへ送り直されます。',
      choiceNotes: [
        '正解。オリジンフェイルオーバーにより、東京のバケットから取得できない画像は自動的に大阪のバケットから取得されます。切り替えの操作は必要ありません。',
        'TTL を延ばしても、キャッシュにない画像や、エッジから消えた画像はオリジンへ取りに行く必要があります。オリジンの障害時にはその要求が失敗します。',
        'パスパターンによる振り分けは、URL のパスごとに決まったオリジンへ送る機能です。同じパスの要求を障害時に別のオリジンへ切り替えることはできません。',
        'Global Accelerator のエンドポイントに登録できるのは ALB、NLB、EC2 インスタンス、Elastic IP アドレスで、S3 バケットは登録できません。'
      ],
      ref: { title: 'CloudFront オリジンフェイルオーバーによる高可用性の最適化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/high_availability_origin_failover.html' }
    },
    {
      id: 'c07-q07',
      domain: 2,
      type: 'single',
      text: 'ある決済代行会社は、加盟店のシステムから TCP の独自プロトコルで接続を受けるアプリケーションを、東京リージョンと大阪リージョンの Network Load Balancer（NLB）の背後で運用しています。加盟店は接続先の IP アドレスをファイアウォールの許可リストに登録するので、接続先は変わることのない少数の IP アドレスでなければなりません。また、一方のリージョンで障害が起きたときは、加盟店側の DNS キャッシュに左右されずに、速やかにもう一方へ切り替える必要があります。最も適切な解決策はどれですか。',
      choices: [
        'AWS Global Accelerator の標準アクセラレーターを作成し、両リージョンの NLB をエンドポイントとして登録する',
        'Amazon Route 53 のフェイルオーバールーティングで 2 つの NLB を登録し、レコードの TTL を短くする',
        'Amazon CloudFront ディストリビューションを作成し、2 つの NLB をオリジングループに設定する',
        'Amazon Route 53 のレイテンシールーティングで 2 つの NLB を登録し、ヘルスチェックを関連付ける'
      ],
      answer: [0],
      explanation: '決め手は「固定の少数の IP アドレス」「DNS キャッシュに依存しない素早い切り替え」「HTTP ではない TCP」の 3 点です。Global Accelerator は 2 つの固定 IP アドレスを入り口とし、エンドポイントの異常を検知すると新しい接続をすぐに正常なリージョンへ振り向けます。',
      choiceNotes: [
        '正解。入り口の固定 IP アドレスはリージョンを切り替えても変わらず、切り替えに DNS の変更を伴わないので、加盟店側のキャッシュの影響を受けません。',
        'TTL を短くしても、切り替えは加盟店側の DNS キャッシュが切れるまで反映されません。切り替えのたびに接続先の IP アドレスも変わります。',
        'CloudFront は HTTP・HTTPS のコンテンツを配信するサービスで、TCP の独自プロトコルは扱えません。',
        'ヘルスチェックで異常なリージョンは外れますが、DNS による切り替えなのでキャッシュの影響を受けます。接続先の IP アドレスもリージョンによって変わります。'
      ],
      ref: { title: 'AWS Global Accelerator とは', url: 'https://docs.aws.amazon.com/ja_jp/global-accelerator/latest/dg/what-is-global-accelerator.html' }
    },
    {
      id: 'c07-q08',
      domain: 3,
      type: 'single',
      text: 'ある旅行予約サイトは、東京リージョンの Application Load Balancer（ALB）と Amazon EC2 インスタンスで動いています。画像・CSS・JavaScript は Amazon S3 バケットに置かれ、検索結果や予約画面などの動的なページは EC2 インスタンスが生成します。北米とヨーロッパの利用者が増え、ページの表示が遅いという指摘が出ています。アプリケーションを他のリージョンに展開せずに、世界中の利用者に対する表示速度を最も改善できる方法はどれですか。',
      choices: [
        'Amazon CloudFront を導入し、静的ファイルのパスは S3 オリジンへ、それ以外は ALB オリジンへ送るキャッシュ動作を設定する',
        'AWS Global Accelerator の標準アクセラレーターを作成し、東京リージョンの ALB をエンドポイントとして登録する',
        'Amazon Route 53 のレイテンシールーティングで ALB へのエイリアスレコードを作成し、ターゲットの正常性を評価する',
        'ALB の背後の EC2 インスタンスをより大きなインスタンスタイプに変更し、Auto Scaling グループの最大台数を増やす'
      ],
      answer: [0],
      explanation: '遅さの原因は利用者とリージョンの距離です。CloudFront は静的ファイルを利用者の近くのエッジにキャッシュし、キャッシュできない動的なページも、エッジから AWS のネットワークを通してオリジンへ運ぶことで速くします。',
      choiceNotes: [
        '正解。1 つのディストリビューションで、静的ファイルはエッジのキャッシュから返し、動的なページは ALB へ中継できます。サイト全体の表示が速くなります。',
        '通信の経路は改善されますが、Global Accelerator はコンテンツをキャッシュしません。画像などを毎回東京から運ぶことになり、CloudFront ほどの効果は得られません。',
        'レイテンシールーティングは複数のリージョンのうち遅延の小さいほうを選ぶ機能です。リージョンが 1 つだけでは効果がありません。',
        'サーバー側の処理は速くなりますが、遠くの利用者との間の通信にかかる時間は変わりません。'
      ],
      ref: { title: 'Amazon CloudFront とは', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/Introduction.html' }
    },
    {
      id: 'c07-q09',
      domain: 3,
      type: 'single',
      text: 'あるゲーム会社は、UDP を使うリアルタイム対戦ゲームのサーバーを、バージニア北部リージョンとシンガポールリージョンの Network Load Balancer（NLB）の背後で運用しています。世界各地のプレイヤーから、インターネットの経路の状態によって遅延やその揺らぎが大きくなるという報告があります。プレイヤーを近いリージョンへ案内しつつ、通信の遅延と揺らぎを小さくしたいと考えています。最も適切な解決策はどれですか。',
      choices: [
        'AWS Global Accelerator を作成し、UDP のリスナーと、各リージョンの NLB を含むエンドポイントグループを設定する',
        'Amazon CloudFront ディストリビューションを作成し、各リージョンの NLB をオリジンに設定する',
        'Amazon Route 53 のレイテンシールーティングで、各リージョンの NLB へのレコードを作成する',
        'Amazon Route 53 の地理的近接性ルーティングで、各リージョンの NLB へのレコードを作成する'
      ],
      answer: [0],
      explanation: '決め手は「UDP」と「インターネットの経路による遅延と揺らぎを小さくする」です。Global Accelerator は TCP と UDP に対応し、プレイヤーの通信を最寄りのエッジロケーションから AWS のグローバルネットワークで近いリージョンまで運びます。',
      choiceNotes: [
        '正解。通信が利用者の近くで AWS のネットワークに入るので、インターネット上の経路の影響を受けにくくなり、遅延と揺らぎが小さくなります。',
        'CloudFront は HTTP・HTTPS のコンテンツを配信するサービスで、UDP を使うゲームの通信は扱えません。',
        '近いリージョンへの案内はできますが、名前解決の後の通信はインターネットを通ってリージョンへ届くので、経路による遅延や揺らぎは改善されません。',
        '地理的に近いリージョンを返せますが、これも DNS の応答を決めるだけで、通信の経路そのものは変わりません。'
      ],
      ref: { title: 'AWS Global Accelerator のユースケース', url: 'https://docs.aws.amazon.com/ja_jp/global-accelerator/latest/dg/introduction-benefits-of-migrating.html' }
    },
    {
      id: 'c07-q10',
      domain: 3,
      type: 'multi',
      text: 'ある企業は、オンプレミスのデータセンターと VPC を AWS Direct Connect で接続しています。VPC 内のリソースの名前は Amazon Route 53 のプライベートホストゾーン（aws.example.internal）で、オンプレミスのサーバーの名前は社内の DNS サーバー（corp.example.internal）で管理しています。オンプレミスのサーバーと VPC 内の Amazon EC2 インスタンスが、互いの名前を解決できるようにする必要があります。これらの名前をインターネットに公開してはなりません。必要な設定はどれですか。（2つ選択）',
      choices: [
        'Route 53 VPC Resolver のインバウンドエンドポイントを作成し、社内の DNS サーバーから aws.example.internal の問い合わせをそこへ転送する',
        'Route 53 VPC Resolver のアウトバウンドエンドポイントと、corp.example.internal の問い合わせを社内の DNS サーバーへ送る転送ルールを作成する',
        'Route 53 VPC Resolver のアウトバウンドエンドポイントを作成し、社内の DNS サーバーから aws.example.internal の問い合わせをそこへ転送する',
        'aws.example.internal のパブリックホストゾーンを作成し、社内の DNS サーバーからインターネット経由で解決する',
        '社内の DNS サーバーから、VPC の CIDR の先頭に 2 を足したアドレスへ問い合わせを直接転送する'
      ],
      answer: [0, 1],
      explanation: '双方向の名前解決には、向きごとにエンドポイントが必要です。オンプレミスから AWS への問い合わせはインバウンドエンドポイントで受け、AWS からオンプレミスへの問い合わせはアウトバウンドエンドポイントと転送ルールで送ります。',
      choiceNotes: [
        '正解。インバウンドエンドポイントは、オンプレミスの DNS サーバーから転送された問い合わせを受け取り、プライベートホストゾーンの名前を解決して返します。',
        '正解。転送ルールに一致するドメインの問い合わせが、アウトバウンドエンドポイントを通じて社内の DNS サーバーへ転送されます。',
        'アウトバウンドエンドポイントは VPC から外への問い合わせを送り出すためのものです。オンプレミスからの問い合わせを受けるのはインバウンドエンドポイントです。',
        'パブリックホストゾーンのレコードはインターネットから解決できるので、名前を公開してはならないという要件に反します。',
        'オンプレミスの DNS サーバーから VPC の「CIDR + 2」のアドレスへ直接転送する構成はサポートされていません。インバウンドエンドポイントを使います。'
      ],
      ref: { title: 'Route 53 VPC Resolver とは', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/resolver.html' }
    },
    {
      id: 'c07-q11',
      domain: 3,
      type: 'single',
      text: 'あるメディア企業は、Application Load Balancer をオリジンとする Amazon CloudFront ディストリビューションで記事ページを配信しています。キャッシュヒット率が低く、応答が遅いうえにオリジンの負荷も高い状態です。調査したところ、キャッシュキーにすべてのクエリ文字列と Cookie が含まれていて、広告の流入元を示すパラメータが違うだけの同じ記事が、別々にキャッシュされていました。オリジンが返す内容は、記事 ID を示すクエリ文字列だけで決まります。最も適切な対応はどれですか。',
      choices: [
        'キャッシュポリシーを変更し、キャッシュキーに含めるのを記事 ID のクエリ文字列だけにする',
        'オリジンリクエストポリシーを変更し、すべてのクエリ文字列と Cookie をオリジンへ転送する',
        'ディストリビューションの料金クラスを、すべてのエッジロケーションを使うクラスに変更する',
        'すべてのパスを対象にしたキャッシュの無効化を、定期的に実行する'
      ],
      answer: [0],
      explanation: '応答の内容に影響しない値がキャッシュキーに含まれていると、同じ内容が別のオブジェクトとしてキャッシュされ、ヒット率が下がります。キャッシュポリシーで、キーに含める値を必要なものだけに絞ります。',
      choiceNotes: [
        '正解。キャッシュキーが記事 ID だけで決まるようになるので、流入元のパラメータが違う要求にも同じキャッシュを返せます。',
        'オリジンリクエストポリシーはオリジンへ転送する値を決めるもので、キャッシュキーは変わりません。ヒット率は改善しません。',
        '料金クラスは配信に使うエッジロケーションの範囲を決める設定です。同じ記事が別々にキャッシュされる問題は解決しません。',
        '無効化はキャッシュを削除する操作です。実行するたびにオリジンへの要求が増え、ヒット率はかえって下がります。'
      ],
      ref: { title: 'キャッシュキーについて理解する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/understanding-the-cache-key.html' }
    },
    {
      id: 'c07-q12',
      domain: 3,
      type: 'single',
      text: 'ある EC サイトは Amazon CloudFront でコンテンツを配信しており、セール時には毎秒数十万件の要求があります。旧サイトの URL へのアクセスを新しい URL へリダイレクトする処理と、すべての応答にセキュリティ関連の HTTP ヘッダーを追加する処理を、利用者に近い場所で実行したいと考えています。どちらも URL とヘッダーだけを参照する単純な処理で、外部のサービスは呼び出しません。遅延とコストを最も小さくできる方法はどれですか。',
      choices: [
        'CloudFront Functions の関数を作成し、ビューワーリクエストとビューワーレスポンスのイベントに関連付ける',
        'Lambda@Edge の関数を作成し、ビューワーリクエストとビューワーレスポンスのイベントに関連付ける',
        'Lambda@Edge の関数を作成し、オリジンリクエストとオリジンレスポンスのイベントに関連付ける',
        'オリジンの Application Load Balancer のリスナールールで、リダイレクトを設定する'
      ],
      answer: [0],
      explanation: 'URL やヘッダーだけを扱う軽い処理を大量にさばく、という要件です。CloudFront Functions は 1 ミリ秒未満で実行され、毎秒数百万件の要求に対応でき、Lambda@Edge より料金も安く設定されています。',
      choiceNotes: [
        '正解。ヘッダーの操作や URL のリダイレクトは CloudFront Functions の代表的な用途で、ビューワー側のイベントですべての要求と応答に対して実行できます。',
        '処理としては実現できますが、Lambda@Edge は CloudFront Functions より実行に時間がかかり、料金も高くなります。対応できる規模にもリージョンあたり毎秒 10,000 件という上限があります。',
        'オリジン側のイベントは、キャッシュにない要求をオリジンへ送るときだけ実行されます。キャッシュから返す応答には処理が適用されず、コストも CloudFront Functions より高くなります。',
        'リダイレクトがオリジンのあるリージョンで処理されるので、利用者に近い場所で実行するという要件を満たしません。'
      ],
      ref: { title: 'CloudFront Functions と Lambda@Edge の違い', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/edge-functions-choosing.html' }
    },
    {
      id: 'c07-q13',
      domain: 4,
      type: 'single',
      text: 'ある企業は Amazon Route 53 でドメイン example.com を管理しています。現在は www.example.com の CNAME レコードで、Application Load Balancer（ALB）の DNS 名を指定しています。新たに、サブドメインを付けない example.com でも同じ ALB にアクセスできるようにする必要があります。あわせて、DNS クエリにかかる料金をできるだけ抑えたいと考えています。最も適切な方法はどれですか。',
      choices: [
        'example.com と www.example.com の両方に、ALB を向け先とするエイリアスレコードを作成する',
        'example.com に、ALB の DNS 名を値とする CNAME レコードを作成する',
        'example.com に、ALB の現在の IP アドレスを値とする A レコードを作成する',
        'AWS Global Accelerator を作成して ALB を登録し、その固定 IP アドレスを example.com の A レコードに設定する'
      ],
      answer: [0],
      explanation: 'Zone Apex（example.com）には CNAME レコードを作成できませんが、エイリアスレコードなら作成できます。さらに、AWS リソースへのエイリアスレコードのクエリは無料です。',
      choiceNotes: [
        '正解。エイリアスレコードは Zone Apex にも作成でき、ALB の IP アドレスの変化にも自動で追従します。www も CNAME からエイリアスに替えれば、クエリの料金がかからなくなります。',
        'ホストゾーンと同じ名前（Zone Apex）には CNAME レコードを作成できません。',
        'ALB の IP アドレスは変わることがあるので、固定の値として登録すると、いずれ接続できなくなるおそれがあります。',
        '接続はできますが、Global Accelerator には時間あたりの固定料金とデータ転送の追加料金がかかります。料金を抑えるという要件に合いません。'
      ],
      ref: { title: 'エイリアスレコードと非エイリアスレコードの選択', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html' }
    },
    {
      id: 'c07-q14',
      domain: 4,
      type: 'single',
      text: 'ある企業は、ソフトウェアのインストーラーを Amazon CloudFront で配信しています。利用者のほとんどは北米とヨーロッパにいます。南米やアジアにもごく少数の利用者がいますが、これらの地域ではダウンロードが多少遅くなってもかまいません。ただし、どの地域の利用者もダウンロードできる状態は維持する必要があります。配信にかかるコストを下げる最も適切な方法はどれですか。',
      choices: [
        'ディストリビューションの料金クラスを、北米とヨーロッパのエッジロケーションだけを使うクラスに変更する',
        'CloudFront の地理的制限で、北米とヨーロッパ以外の国からのアクセスを拒否する',
        'キャッシュポリシーの TTL を短くして、エッジロケーションに保持されるファイルを減らす',
        'AWS Global Accelerator を追加し、北米とヨーロッパのリージョンにだけエンドポイントグループを設定する'
      ],
      answer: [0],
      explanation: '料金クラスを絞ると、料金の高い地域のエッジロケーションが配信に使われなくなり、配信コストが下がります。対象外の地域の利用者も配信は受けられ、遅延が大きくなることがあるだけです。',
      choiceNotes: [
        '正解。料金の最も安い地域のエッジロケーションだけを使うクラスにすることで、コストを下げつつ、すべての地域の利用者がダウンロードできる状態を保てます。',
        '地理的制限はアクセスそのものを拒否する機能です。どの地域の利用者もダウンロードできるようにするという要件に反します。',
        'TTL を短くするとオリジンへ取りに行く回数が増えます。配信コストは下がらず、オリジンの負荷と遅延が増えます。',
        'Global Accelerator には固定料金とデータ転送の追加料金がかかります。コンテンツのキャッシュもしないので、配信コストの削減にはなりません。'
      ],
      ref: { title: 'Amazon CloudFront の料金', url: 'https://aws.amazon.com/jp/cloudfront/pricing/pay-as-you-go/' }
    },
    {
      id: 'c07-q15',
      domain: 4,
      type: 'single',
      text: 'ある教育サービス企業は、講義資料の PDF と動画ファイルを、Application Load Balancer（ALB）の背後にある Amazon EC2 インスタンスから世界中の受講者へ直接配信しています。同じファイルが繰り返しダウンロードされるため、配信のための EC2 インスタンスの台数が増え続け、コストが膨らんでいます。ファイルの内容はめったに変わりません。コストを最も効果的に削減できる方法はどれですか。',
      choices: [
        'Amazon CloudFront を ALB の前段に配置し、ファイルを長い TTL でエッジロケーションにキャッシュする',
        'AWS Global Accelerator を ALB の前段に配置し、AWS のグローバルネットワーク経由で配信する',
        'EC2 インスタンスをより大きなインスタンスタイプに変更して、台数を減らす',
        'Amazon Route 53 の複数値回答ルーティングで、各 EC2 インスタンスの IP アドレスを返す'
      ],
      answer: [0],
      explanation: '同じファイルが繰り返し要求され、内容もほとんど変わらないので、キャッシュの効果が大きいワークロードです。CloudFront がエッジのキャッシュから応答することでオリジンに届く要求が減り、配信用のインスタンスを減らせます。AWS のオリジンから CloudFront へのデータ転送は無料です。',
      choiceNotes: [
        '正解。長い TTL でキャッシュすれば、ほとんどの要求がエッジで処理され、オリジンの EC2 インスタンスの台数を減らせます。',
        'Global Accelerator はコンテンツをキャッシュしないので、すべての要求が引き続き EC2 インスタンスに届きます。固定料金とデータ転送の追加料金も加わります。',
        '台数は減っても、1 台あたりの料金が上がります。繰り返しのダウンロードをすべてオリジンで処理する構造は変わりません。',
        'DNS で要求を分散させるだけで、オリジンが処理する要求の総量は変わりません。コストの削減にはなりません。'
      ],
      ref: { title: 'コンテンツをキャッシュに保持する期間（有効期限）を管理する', url: 'https://docs.aws.amazon.com/ja_jp/AmazonCloudFront/latest/DeveloperGuide/Expiration.html' }
    }
  ]
});
