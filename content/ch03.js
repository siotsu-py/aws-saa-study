SAA.register({
  id: 3,
  title: 'VPCとネットワーク接続',
  summary: 'VPC のサブネット設計と通信制御（セキュリティグループ・ネットワーク ACL）、NAT や VPC エンドポイントによる外部・AWS サービスへの接続、VPC 同士やオンプレミスとの接続方法を学び、セキュリティ・性能・コストの要件から構成を選べるようにします。',
  tasks: ['1.2', '3.4', '4.4'],
  sections: [
    {
      id: 's1',
      title: 'VPC の基本構成',
      html: `
<p>Amazon VPC（Virtual Private Cloud）は、AWS クラウドの中に<strong>論理的に分離された自分専用の仮想ネットワーク</strong>を作るサービスです。IP アドレスの範囲、サブネット、経路、外部との出入口を自分で決められるので、「どこからどこへ通信できるか」を設計する土台になります。</p>

<h3>VPC と CIDR ブロック</h3>
<p>VPC は 1 つのリージョンの中に作り、作成時に IPv4 のアドレス範囲を CIDR 表記（例: 10.0.0.0/16）で指定します。指定できる大きさは <span class="k">/16</span>（65,536 個）から <span class="k">/28</span>（16 個）までです。アドレスは 10.0.0.0/8 などのプライベートアドレスの範囲から選ぶことが推奨されており、後から足りなくなった場合はセカンダリの CIDR ブロックを追加できます。</p>
<p>設計時に最も注意するのは、<strong>ほかのネットワークとアドレス範囲を<span class="k">重複</span>させない</strong>ことです。後で説明する VPC ピアリングは CIDR が重複する VPC 同士では作成できず、オンプレミスと VPN や専用線でつなぐときも、重複があると経路を決められません。将来つなぐ可能性のあるネットワークとは、最初から範囲を分けておきます。</p>

<h3>サブネットと予約されるアドレス</h3>
<p>サブネットは VPC のアドレス範囲を切り分けたもので、EC2 インスタンスなどのリソースはサブネットの中に配置します。1 つのサブネットは必ず <span class="k">1 つのアベイラビリティーゾーン（AZ）</span>の中に収まり、AZ をまたぐことはできません。したがって、AZ の障害に耐える構成にするには、<strong>複数の AZ にそれぞれサブネットを作り</strong>、リソースを分散させます。</p>
<p>サブネットの大きさも /16 から /28 までです。各サブネットでは、<strong>最初の 4 個と最後の 1 個</strong>、合わせて <span class="k">5 個</span>の IP アドレスが AWS によって予約され、リソースには割り当てられません。たとえば 10.0.0.0/24 のサブネットで使えるのは 256 − 5 ＝ 251 個、/28 では 16 − 5 ＝ <span class="k">11 個</span>です。多くの IP アドレスを消費するリソースを置くサブネットは、余裕を持った大きさにします。</p>

<h3>ルートテーブルとインターネットゲートウェイ</h3>
<p><span class="k">ルートテーブル</span>は、サブネットから出ていく通信の行き先を決める経路の一覧です。各経路は「送信先の CIDR」と「ターゲット（転送先）」の組で、どのルートテーブルにも VPC 内の通信を届ける <span class="k">local</span> ルートが最初から入っています。サブネットは必ず 1 つのルートテーブルに関連付けられ、明示的に関連付けなければ VPC のメインルートテーブルが使われます。複数の経路に一致する場合は、最も範囲の狭い（プレフィックスの長い）経路が優先されます。</p>
<p><span class="k">インターネットゲートウェイ</span>（IGW）は、VPC とインターネットの間の通信を可能にする出入口です。水平にスケールする冗長な構成で提供されるので、帯域や可用性を利用者が心配する必要はなく、それ自体に料金もかかりません。</p>

<h3>パブリックサブネットとプライベートサブネット</h3>
<p>サブネットに「パブリック」「プライベート」という設定項目があるわけではありません。違いを決めるのは<strong>ルートテーブル</strong>です。関連付けられたルートテーブルに<span class="k">インターネットゲートウェイへの経路</span>があるサブネットをパブリックサブネット、ないサブネットをプライベートサブネットと呼びます。</p>
<table>
<thead><tr><th>種類</th><th>ルートテーブル</th><th>置くもの</th></tr></thead>
<tbody>
<tr><th>パブリックサブネット</th><td>0.0.0.0/0 → インターネットゲートウェイ</td><td>インターネット向けのロードバランサー、NAT ゲートウェイ、踏み台サーバー</td></tr>
<tr><th>プライベートサブネット</th><td>インターネットゲートウェイへの経路がない（外向きの通信は NAT ゲートウェイを経由する）</td><td>アプリケーションサーバー、データベース</td></tr>
<tr><th>分離されたサブネット</th><td>VPC の外への経路がまったくない</td><td>外部と通信させる必要のないデータベースなど</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 360" role="img" aria-label="VPC 10.0.0.0/16 の中に 2 つのアベイラビリティーゾーンがあり、それぞれにパブリックサブネットとプライベートサブネットがある。パブリックサブネット用のルートテーブルにはインターネットゲートウェイへの経路があり、プライベートサブネット用のルートテーブルにはない">
  <rect class="b" x="190" y="12" width="120" height="34" rx="6"/>
  <text class="t" x="250" y="34" text-anchor="middle">インターネット</text>
  <line class="ln" x1="250" y1="48" x2="250" y2="66" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <rect class="zone" x="20" y="86" width="460" height="262" rx="10"/>
  <rect class="b-o" x="150" y="68" width="200" height="36" rx="6"/>
  <text class="t" x="250" y="91" text-anchor="middle">インターネットゲートウェイ</text>
  <rect class="zone" x="34" y="120" width="208" height="196" rx="8"/>
  <text class="t-b" x="46" y="140">AZ-a</text>
  <rect class="b-g" x="46" y="150" width="184" height="66" rx="6"/>
  <text class="t" x="138" y="178" text-anchor="middle">パブリックサブネット</text>
  <text class="t-s" x="138" y="198" text-anchor="middle">10.0.0.0/24</text>
  <rect class="b-b" x="46" y="232" width="184" height="66" rx="6"/>
  <text class="t" x="138" y="260" text-anchor="middle">プライベートサブネット</text>
  <text class="t-s" x="138" y="280" text-anchor="middle">10.0.1.0/24</text>
  <rect class="zone" x="258" y="120" width="208" height="196" rx="8"/>
  <text class="t-b" x="270" y="140">AZ-c</text>
  <rect class="b-g" x="270" y="150" width="184" height="66" rx="6"/>
  <text class="t" x="362" y="178" text-anchor="middle">パブリックサブネット</text>
  <text class="t-s" x="362" y="198" text-anchor="middle">10.0.2.0/24</text>
  <rect class="b-b" x="270" y="232" width="184" height="66" rx="6"/>
  <text class="t" x="362" y="260" text-anchor="middle">プライベートサブネット</text>
  <text class="t-s" x="362" y="280" text-anchor="middle">10.0.3.0/24</text>
  <line class="ln" x1="200" y1="106" x2="152" y2="148" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <line class="ln" x1="300" y1="106" x2="348" y2="148" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text class="t-b" x="34" y="337">VPC 10.0.0.0/16</text>
  <text class="t-b" x="602" y="108" text-anchor="middle">ルートテーブル</text>
  <rect class="b-g" x="496" y="124" width="212" height="88" rx="6"/>
  <text class="t-b" x="602" y="148" text-anchor="middle">パブリックサブネット用</text>
  <text class="t" x="602" y="172" text-anchor="middle">10.0.0.0/16 → local</text>
  <text class="t" x="602" y="194" text-anchor="middle">0.0.0.0/0 → IGW</text>
  <rect class="b-b" x="496" y="228" width="212" height="88" rx="6"/>
  <text class="t-b" x="602" y="252" text-anchor="middle">プライベートサブネット用</text>
  <text class="t" x="602" y="276" text-anchor="middle">10.0.0.0/16 → local</text>
  <text class="t-s" x="602" y="298" text-anchor="middle">IGW への経路なし</text>
  <line class="ln-d" x1="454" y1="183" x2="496" y2="172"/>
  <line class="ln-d" x1="454" y1="265" x2="496" y2="272"/>
</svg><figcaption>図3-1 VPC・サブネット・ルートテーブルの関係</figcaption></figure>
<p>パブリックサブネットに置いただけでは、インスタンスはインターネットと通信できません。次の条件がすべて必要です。</p>
<ul>
<li>VPC にインターネットゲートウェイがアタッチされている</li>
<li>サブネットのルートテーブルに、インターネットゲートウェイへの経路（0.0.0.0/0）がある</li>
<li>インスタンスが<span class="k">パブリック IPv4 アドレス</span>（または Elastic IP アドレス）を持っている</li>
<li>セキュリティグループとネットワーク ACL が、その通信を許可している</li>
</ul>
<p>「インスタンスにインターネットから接続できない」という問題では、この 4 点を順に確認します。</p>

<h3>Elastic IP アドレス</h3>
<p>インスタンスに自動で割り当てられるパブリック IPv4 アドレスは、インスタンスを停止して起動し直すと別のアドレスに変わります。<span class="k">Elastic IP アドレス</span>は、アカウントに割り当てて保持できる<strong>固定のパブリック IPv4 アドレス</strong>で、インスタンスを停止しても変わらず、別のインスタンスやネットワークインターフェイスへ付け替えることもできます。取引先のファイアウォールに自社の送信元 IP アドレスを登録してもらう、といった場面で使います。パブリック IPv4 アドレスは、リソースに関連付けて使用中のものにも、未使用のまま保持しているものにも料金がかかるため、不要なものは解放します。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>サブネットは 1 つの AZ に属する。高可用性が要件なら、複数の AZ にサブネットを作って分散する。</li>
<li>パブリックかプライベートかは、ルートテーブルにインターネットゲートウェイへの経路があるかどうかで決まる。</li>
<li>各サブネットで 5 個の IP アドレスが予約される。/28 のサブネットで使えるのは 11 個。</li>
<li>インターネットから接続できない → インターネットゲートウェイのアタッチ、ルートテーブルの経路、パブリック IP アドレス、セキュリティグループとネットワーク ACL を確認する。</li>
<li>変わらないパブリック IP アドレスが必要 → Elastic IP アドレス。</li>
<li>将来つなぐ VPC やオンプレミスとは CIDR を重複させない。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'プライベートサブネットからの外向き通信',
      html: `
<p>プライベートサブネットのインスタンスも、OS の更新や外部 API の呼び出しのためにインターネットへ出ていく必要があります。<span class="k">NAT ゲートウェイ</span>は、プライベートサブネットから<strong>外向きの接続だけ</strong>を可能にし、外部から開始される接続は受け付けない、マネージドの NAT（ネットワークアドレス変換）サービスです。</p>

<h3>NAT ゲートウェイの仕組み</h3>
<p>インターネットへ出るための NAT ゲートウェイ（パブリック NAT ゲートウェイ）は、<span class="k">パブリックサブネット</span>に作成し、<span class="k">Elastic IP アドレス</span>を関連付けます。そのうえで、プライベートサブネットのルートテーブルに「0.0.0.0/0 → NAT ゲートウェイ」という経路を追加します。プライベートサブネットのインスタンスからの通信は NAT ゲートウェイでアドレス変換され、インターネットゲートウェイを通って外へ出ていきます。外部から見える送信元は、NAT ゲートウェイの Elastic IP アドレスです。</p>
<p>NAT ゲートウェイは AWS が運用し、帯域は最大 100 Gbps まで自動的に拡張されます。利用者がパッチを当てたりサイズを選んだりする必要はありません。なお、NAT ゲートウェイにセキュリティグループは関連付けられないので、通信の制御は背後のインスタンスのセキュリティグループや、サブネットのネットワーク ACL で行います。</p>
<div class="note"><h4>プライベート NAT ゲートウェイ</h4>
<p>NAT ゲートウェイには、Elastic IP アドレスを持たない<span class="k">プライベート NAT ゲートウェイ</span>という接続タイプもあります。こちらはインターネットではなく、Transit Gateway や仮想プライベートゲートウェイを経由して<strong>ほかの VPC やオンプレミスへ</strong>出ていく通信のアドレス変換に使います。</p></div>

<h3>NAT ゲートウェイはアベイラビリティーゾーンごとに置く</h3>
<p>通常の NAT ゲートウェイは<strong>特定の AZ の中</strong>に作られ、その AZ の中では冗長化されています。しかし、複数の AZ のプライベートサブネットが 1 つの NAT ゲートウェイを共有していると、その NAT ゲートウェイのある AZ が障害になったとき、<strong>ほかの AZ のリソースまで</strong>インターネットへ出られなくなります。</p>
<p>可用性を重視する構成では、<span class="k">AZ ごとに NAT ゲートウェイ</span>を作成し、各 AZ のプライベートサブネットのルートテーブルを<span class="k">同じ AZ</span> の NAT ゲートウェイへ向けます。こうすれば、1 つの AZ の障害がほかの AZ の外向き通信に影響しません。そのために、プライベートサブネットのルートテーブルは AZ ごとに分けて作ります。</p>
<figure class="fig"><svg viewBox="0 0 720 376" role="img" aria-label="2 つのアベイラビリティーゾーンそれぞれのパブリックサブネットに NAT ゲートウェイがあり、各ゾーンのプライベートサブネットの EC2 インスタンスは同じゾーンの NAT ゲートウェイを経由し、インターネットゲートウェイからインターネットへ出る">
  <rect class="b" x="300" y="10" width="120" height="32" rx="6"/>
  <text class="t" x="360" y="31" text-anchor="middle">インターネット</text>
  <line class="ln" x1="360" y1="62" x2="360" y2="45" marker-end="url(#arr)"/>
  <rect class="zone" x="20" y="80" width="680" height="256" rx="10"/>
  <rect class="b-o" x="260" y="62" width="200" height="36" rx="6"/>
  <text class="t" x="360" y="85" text-anchor="middle">インターネットゲートウェイ</text>
  <text class="t-b" x="34" y="104">VPC</text>
  <rect class="zone" x="36" y="114" width="316" height="208" rx="8"/>
  <text class="t-b" x="48" y="134">AZ-a</text>
  <rect class="b-g" x="50" y="144" width="288" height="66" rx="6"/>
  <text class="t-s" x="62" y="173">パブリック</text>
  <text class="t-s" x="62" y="189">サブネット</text>
  <rect class="b-o" x="160" y="156" width="160" height="42" rx="6"/>
  <text class="t" x="240" y="182" text-anchor="middle">NAT ゲートウェイ</text>
  <rect class="b-b" x="50" y="242" width="288" height="66" rx="6"/>
  <text class="t-s" x="62" y="271">プライベート</text>
  <text class="t-s" x="62" y="287">サブネット</text>
  <rect class="b" x="160" y="254" width="160" height="42" rx="6"/>
  <text class="t" x="240" y="280" text-anchor="middle">EC2 インスタンス</text>
  <line class="ln" x1="240" y1="254" x2="240" y2="201" marker-end="url(#arr)"/>
  <text class="t-s" x="250" y="231">同じ AZ の NAT へ</text>
  <line class="ln" x1="240" y1="156" x2="308" y2="101" marker-end="url(#arr)"/>
  <rect class="zone" x="368" y="114" width="316" height="208" rx="8"/>
  <text class="t-b" x="380" y="134">AZ-c</text>
  <rect class="b-g" x="382" y="144" width="288" height="66" rx="6"/>
  <text class="t-s" x="394" y="173">パブリック</text>
  <text class="t-s" x="394" y="189">サブネット</text>
  <rect class="b-o" x="492" y="156" width="160" height="42" rx="6"/>
  <text class="t" x="572" y="182" text-anchor="middle">NAT ゲートウェイ</text>
  <rect class="b-b" x="382" y="242" width="288" height="66" rx="6"/>
  <text class="t-s" x="394" y="271">プライベート</text>
  <text class="t-s" x="394" y="287">サブネット</text>
  <rect class="b" x="492" y="254" width="160" height="42" rx="6"/>
  <text class="t" x="572" y="280" text-anchor="middle">EC2 インスタンス</text>
  <line class="ln" x1="572" y1="254" x2="572" y2="201" marker-end="url(#arr)"/>
  <text class="t-s" x="582" y="231">同じ AZ の NAT へ</text>
  <line class="ln" x1="572" y1="156" x2="414" y2="101" marker-end="url(#arr)"/>
  <text class="t" x="360" y="360" text-anchor="middle">1 つの AZ が障害になっても、ほかの AZ の外向き通信は止まらない</text>
</svg><figcaption>図3-2 アベイラビリティーゾーンごとに配置した NAT ゲートウェイ</figcaption></figure>
<div class="note"><h4>リージョナル NAT ゲートウェイ</h4>
<p>NAT ゲートウェイの作成時に可用性モードとして「リージョナル」を選ぶと、1 つの NAT ゲートウェイが、ワークロードのある AZ へ自動的に広がります。パブリックサブネットを用意する必要がなく、AZ ごとにルートテーブルを分ける必要もありません（プライベート NAT には対応していません）。試験ガイドが挙げている「単一の共有 NAT ゲートウェイ」と「AZ ごとの NAT ゲートウェイ」の比較は、AZ の中に作る従来型（ゾーン型）の NAT ゲートウェイを前提にしたものと考えられるので、試験対策としてはまずゾーン型の考え方を押さえておきます。</p></div>

<h3>NAT インスタンスとの比較</h3>
<p>NAT ゲートウェイの代わりに、NAT 用に設定した EC2 インスタンス（<span class="k">NAT インスタンス</span>）を自分で運用することもできます。ただし AWS は、可用性・帯域・運用の手間の面から NAT ゲートウェイを推奨しています。</p>
<table>
<thead><tr><th>項目</th><th>NAT ゲートウェイ</th><th>NAT インスタンス</th></tr></thead>
<tbody>
<tr><th>可用性</th><td>AZ の中で冗長化されている。AZ ごとに作成すれば AZ の障害にも耐える</td><td>フェイルオーバーの仕組みを<span class="k">自分でスクリプトなどで用意</span>する</td></tr>
<tr><th>帯域</th><td>最大 100 Gbps まで自動で拡張</td><td>インスタンスタイプの帯域に依存する</td></tr>
<tr><th>保守</th><td>AWS が管理する。<span class="k">パッチ適用は不要</span></td><td>OS やソフトウェアの更新を自分で行う</td></tr>
<tr><th>料金</th><td>時間料金＋処理したデータ量に応じた料金</td><td>インスタンスの時間料金（タイプとサイズで決まる）</td></tr>
<tr><th>セキュリティグループ</th><td>関連付けられない</td><td>関連付けられる</td></tr>
<tr><th>そのほか</th><td>ポートフォワーディングや踏み台としては使えない</td><td>ポートフォワーディングや踏み台を兼ねられる。<span class="k">送信元/送信先チェック</span>を無効にする必要がある</td></tr>
</tbody>
</table>
<p>「運用上のオーバーヘッドを最小に」「高可用性」という要件なら NAT ゲートウェイを選びます。NAT インスタンスは、小さなインスタンスタイプを選べば料金を抑えられる場合がありますが、可用性の確保と保守は自分の責任になります。</p>

<h3>IPv6 の外向き通信: Egress-Only インターネットゲートウェイ</h3>
<p>IPv6 アドレスはグローバルに一意で、既定でインターネットから到達できるアドレスです。そのため IPv6 では、「外向きだけ」を実現する専用のゲートウェイを使います。<span class="k">Egress-Only インターネットゲートウェイ</span>は、VPC 内のインスタンスから IPv6 でインターネットへ出る通信を許可し、インターネット側から開始される IPv6 の接続を防ぎます。<span class="k">IPv6 専用</span>なので、IPv4 の外向き通信には NAT ゲートウェイを使います。</p>
<table>
<thead><tr><th>目的</th><th>使うもの</th></tr></thead>
<tbody>
<tr><th>インターネットと双方向に通信する（IPv4・IPv6）</th><td>インターネットゲートウェイ</td></tr>
<tr><th>プライベートサブネットから IPv4 で外向きだけ通信する</th><td>NAT ゲートウェイ</td></tr>
<tr><th>IPv6 で外向きだけ通信する</th><td>Egress-Only インターネットゲートウェイ</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>プライベートサブネットからインターネットへ外向きだけ通信させる → パブリックサブネットに NAT ゲートウェイを置き、プライベートサブネットのデフォルトルートを向ける。</li>
<li>NAT ゲートウェイのある AZ の障害でほかの AZ も外へ出られなくなる → AZ ごとに NAT ゲートウェイを作り、同じ AZ の NAT ゲートウェイへルーティングする。</li>
<li>「運用負荷を最小に」「高可用性」→ NAT インスタンスではなく NAT ゲートウェイ。</li>
<li>IPv6 で外向きだけ → Egress-Only インターネットゲートウェイ。IPv4 には使えない。</li>
<li>NAT ゲートウェイは外部からの接続の入口にはならない。外部から接続を受けるには、ロードバランサーなどをパブリックサブネットに置く。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: 'セキュリティグループとネットワーク ACL',
      html: `
<p>VPC の通信を許可・拒否する基本の仕組みが、<strong>セキュリティグループ</strong>と<strong>ネットワーク ACL</strong> です。どちらも追加料金のない仮想ファイアウォールですが、適用される単位と動作が違い、その違いが試験で繰り返し問われます。</p>

<h3>セキュリティグループ</h3>
<p><span class="k">セキュリティグループ</span>は、EC2 インスタンスなどのリソース（正確にはそのネットワークインターフェイス）に関連付けて、<strong>リソース単位</strong>で通信を制御します。特徴は次のとおりです。</p>
<ul>
<li><strong>許可ルールだけ</strong>を書きます。<span class="k">拒否ルールは書けません</span>。どのルールにも一致しない通信は通りません。</li>
<li><span class="k">ステートフル</span>です。許可された通信への応答は、逆方向のルールがなくても自動的に通ります。</li>
<li>新しく作ったセキュリティグループには、インバウンドルールがなく（何も通さない）、アウトバウンドにはすべてを許可するルールが入っています。</li>
<li>ルールの送信元・送信先には、CIDR のほかに<span class="k">別のセキュリティグループの ID</span> を指定できます。</li>
</ul>
<p>最後の点が設計上とても重要です。送信元にセキュリティグループを指定すると、「そのセキュリティグループが関連付けられたリソースからの通信」を許可する意味になります。Auto Scaling でインスタンスが増減して IP アドレスが変わっても、ルールを書き換える必要がありません。</p>

<h3>ネットワーク ACL</h3>
<p><span class="k">ネットワーク ACL</span> は<strong>サブネット単位</strong>で、サブネットに出入りする通信を制御します。</p>
<ul>
<li><strong>許可と拒否の両方</strong>のルールを書けます。</li>
<li>ルールには番号があり、<span class="k">番号の小さい順</span>に評価されます。最初に一致したルールが適用され、それより後のルールは評価されません。</li>
<li><span class="k">ステートレス</span>です。行きの通信を許可しても、応答は自動では通りません。応答用のルールを逆方向にも書く必要があります。</li>
<li>VPC に最初からあるデフォルトのネットワーク ACL は、すべての通信を許可します。自分で作ったカスタムのネットワーク ACL は、ルールを追加するまですべての通信を拒否します。</li>
</ul>
<p>ステートレスであることで実際に問題になるのが、<span class="k">エフェメラルポート</span>です。クライアントは応答を受け取るために一時的なポート（範囲は OS によって異なり、広く取るなら 1024〜65535）を使います。たとえば Web サーバーのサブネットでインバウンドの 443 番を許可した場合、クライアントへ返す応答のために、アウトバウンドでエフェメラルポートの範囲を許可しておかなければなりません。</p>
<table>
<thead><tr><th>項目</th><th>セキュリティグループ</th><th>ネットワーク ACL</th></tr></thead>
<tbody>
<tr><th>適用される単位</th><td><span class="k">リソース（インスタンス）</span></td><td><span class="k">サブネット</span></td></tr>
<tr><th>ルールの種類</th><td>許可のみ</td><td>許可と拒否</td></tr>
<tr><th>応答の扱い</th><td>ステートフル（応答は自動で許可）</td><td>ステートレス（応答も明示的に許可する）</td></tr>
<tr><th>ルールの評価</th><td>すべてのルールを評価して判断する</td><td>番号の小さい順に評価し、最初に一致したルールを適用する</td></tr>
<tr><th>送信元・送信先の指定</th><td>CIDR、セキュリティグループ、プレフィックスリスト</td><td>CIDR のみ</td></tr>
</tbody>
</table>
<p>通常の設計では、<strong>セキュリティグループを主な制御手段</strong>にして、ネットワーク ACL はデフォルト（すべて許可）のままにしておくか、サブネット全体に対する補助的な防御として使います。ネットワーク ACL でなければできないのは<strong>明示的な拒否</strong>です。「特定の IP アドレスからの通信を遮断したい」という要件には、ネットワーク ACL に、許可ルールより<span class="k">小さい番号</span>で拒否ルールを追加します。</p>

<h3>多層アーキテクチャのネットワーク分割</h3>
<p>Web アプリケーションでは、役割ごとにサブネットの階層を分けるのが定石です。インターネットから直接到達できる必要があるのはロードバランサーだけなので、それだけを<span class="k">パブリックサブネット</span>に置き、アプリケーションサーバーとデータベースは<span class="k">プライベートサブネット</span>に置きます。各階層のサブネットは複数の AZ に作ります。</p>
<p>階層の間の通信は、セキュリティグループを<strong>数珠つなぎ</strong>に参照して絞ります。ロードバランサーのセキュリティグループはインターネットからの 443 番だけを許可し、アプリケーション層は<span class="k">ロードバランサーのセキュリティグループ</span>からの通信だけを、データベース層は<span class="k">アプリケーション層のセキュリティグループ</span>からのデータベースのポートだけを許可します。こうすると、データベースに到達できるのはアプリケーションサーバーだけになります。</p>
<figure class="fig"><svg viewBox="0 0 720 290" role="img" aria-label="3 層構成のセキュリティグループ。パブリックサブネットの ALB はインターネットからの 443 番を許可し、プライベートサブネットのアプリケーション用 EC2 は ALB のセキュリティグループからの通信だけを許可し、プライベートサブネットのデータベースはアプリケーションのセキュリティグループからの 3306 番だけを許可する">
  <rect class="b" x="16" y="100" width="116" height="50" rx="6"/>
  <text class="t" x="74" y="130" text-anchor="middle">インターネット</text>
  <rect class="zone" x="160" y="20" width="544" height="250" rx="10"/>
  <text class="t-b" x="176" y="44">VPC</text>
  <rect class="b-g" x="178" y="58" width="156" height="160" rx="6"/>
  <text class="t-s" x="256" y="80" text-anchor="middle">パブリックサブネット</text>
  <rect class="b" x="194" y="100" width="124" height="50" rx="6"/>
  <text class="t-b" x="256" y="130" text-anchor="middle">ALB</text>
  <text class="t-s" x="256" y="176" text-anchor="middle">SG-ALB の許可</text>
  <text class="t" x="256" y="198" text-anchor="middle">443 ← 0.0.0.0/0</text>
  <rect class="b-b" x="356" y="58" width="156" height="160" rx="6"/>
  <text class="t-s" x="434" y="80" text-anchor="middle">プライベートサブネット</text>
  <rect class="b" x="372" y="100" width="124" height="50" rx="6"/>
  <text class="t-b" x="434" y="130" text-anchor="middle">EC2（アプリ）</text>
  <text class="t-s" x="434" y="176" text-anchor="middle">SG-App の許可</text>
  <text class="t" x="434" y="198" text-anchor="middle">8080 ← SG-ALB</text>
  <rect class="b-p" x="534" y="58" width="156" height="160" rx="6"/>
  <text class="t-s" x="612" y="80" text-anchor="middle">プライベートサブネット</text>
  <rect class="b" x="550" y="100" width="124" height="50" rx="6"/>
  <text class="t-b" x="612" y="130" text-anchor="middle">RDS（DB）</text>
  <text class="t-s" x="612" y="176" text-anchor="middle">SG-DB の許可</text>
  <text class="t" x="612" y="198" text-anchor="middle">3306 ← SG-App</text>
  <line class="ln" x1="132" y1="125" x2="191" y2="125" marker-end="url(#arr)"/>
  <line class="ln" x1="318" y1="125" x2="369" y2="125" marker-end="url(#arr)"/>
  <line class="ln" x1="496" y1="125" x2="547" y2="125" marker-end="url(#arr)"/>
  <text class="t" x="432" y="250" text-anchor="middle">送信元には IP アドレスではなく、前段のセキュリティグループを指定する</text>
</svg><figcaption>図3-3 3 層構成でのサブネットの分割とセキュリティグループの参照</figcaption></figure>
<p>インターネット向けのロードバランサー（Elastic Load Balancing）の種類と使い分けは第 4 章で、AWS WAF、AWS Shield、AWS Network Firewall による追加の防御は第 9 章で扱います。</p>

<h3>踏み台サーバーと Session Manager</h3>
<p>プライベートサブネットのインスタンスに管理者がログインするための昔からの方法が、<span class="k">踏み台サーバー</span>（bastion host）です。パブリックサブネットに中継用のインスタンスを置き、管理者はまず踏み台に SSH で接続してから、そこを経由して内部のインスタンスに入ります。この方式では、踏み台の SSH ポートをインターネット側に開け、SSH キーを管理し、踏み台自体にもパッチを当て続けなければなりません。</p>
<p>AWS Systems Manager の <span class="k">Session Manager</span> を使うと、これらが不要になります。インスタンス上の SSM Agent が Systems Manager へ外向きに接続する仕組みなので、<span class="k">インバウンドのポートを開ける必要がなく</span>、踏み台も SSH キーも要りません。誰がどのインスタンスに接続できるかは <span class="k">IAM ポリシー</span>で制御します。セッションに関する API 呼び出しは AWS CloudTrail に記録され、セッション中の操作のログは Amazon S3 や CloudWatch Logs に保存できます。</p>
<p>Session Manager を使うには、インスタンスに SSM Agent が入っていること、Systems Manager を利用する権限を持つ IAM ロールがインスタンスに付いていること、そしてインスタンスから Systems Manager のエンドポイントへ HTTPS で出ていけること（NAT ゲートウェイ経由、または次の節で説明するインターフェイスエンドポイント経由）が必要です。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>リソース単位・許可のみ・ステートフル → セキュリティグループ。サブネット単位・拒否も書ける・ステートレス・番号順に評価 → ネットワーク ACL。</li>
<li>特定の IP アドレスからの通信を拒否する → ネットワーク ACL の拒否ルール（許可ルールより小さい番号）。セキュリティグループでは拒否できない。</li>
<li>階層間の通信を前段の層だけに絞る → 送信元に前段のセキュリティグループを指定する。IP アドレスが変わってもルールの変更が要らない。</li>
<li>ネットワーク ACL を変更したら通信できなくなった → 応答用のエフェメラルポートの許可漏れを疑う。</li>
<li>インターネットに公開するのはロードバランサーだけ。アプリケーションとデータベースはプライベートサブネットに置く。</li>
<li>踏み台をなくしたい、SSH ポートを開けたくない、キーを管理したくない、操作を記録したい → Session Manager。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'VPC エンドポイントと AWS PrivateLink',
      html: `
<p>Amazon S3 や Amazon SQS などの AWS サービスの API は、通常はパブリックなエンドポイントで提供されています。<span class="k">VPC エンドポイント</span>は、インターネットゲートウェイや NAT ゲートウェイを使わずに、VPC の中から AWS サービスへ<strong>プライベートに接続</strong>するための仕組みです。</p>
<p>VPC エンドポイントがない場合、プライベートサブネットのインスタンスが AWS サービスを呼び出すには NAT ゲートウェイを経由します。この通信は AWS のネットワークの外には出ませんが、サブネットにインターネットへ向かう経路を持たせることになり、NAT ゲートウェイのデータ処理料金もかかります。「インターネットへの経路を持たないサブネットから S3 を使いたい」「NAT ゲートウェイの費用を下げたい」という要件の答えが VPC エンドポイントです。</p>

<h3>ゲートウェイエンドポイント</h3>
<p><span class="k">ゲートウェイエンドポイント</span>は、<span class="k">Amazon S3 と DynamoDB</span> の 2 つのサービスだけが対応している種類です。作成時にルートテーブルを選ぶと、そのサービス宛ての経路（送信先はサービスのプレフィックスリスト、ターゲットはエンドポイント）が自動で追加されます。アプリケーションの変更は不要で、<span class="k">追加料金がかかりません</span>。</p>
<p>制約は、<strong>その VPC の中からしか使えない</strong>ことです。VPN や Direct Connect でつないだオンプレミス、別のリージョンにあるピアリング先の VPC、Transit Gateway の先からは、ゲートウェイエンドポイントを経由できません。</p>

<h3>インターフェイスエンドポイント（AWS PrivateLink）</h3>
<p><span class="k">インターフェイスエンドポイント</span>は、<span class="k">AWS PrivateLink</span> という技術を使う種類で、指定したサブネットにエンドポイント用の<span class="k">ネットワークインターフェイス（ENI）</span>が作られます。この ENI はサブネットのプライベート IP アドレスを持ち、サービス宛ての通信はそこへ送られます。多くの AWS サービスが対応していて、S3 と DynamoDB でもインターフェイスエンドポイントを使えます。</p>
<p><span class="k">プライベート DNS</span> を有効にすると、サービスの通常の DNS 名（パブリックエンドポイントの名前）が ENI のプライベート IP アドレスに解決されるので、アプリケーションを変更する必要がありません。ENI にはセキュリティグループを関連付けて、エンドポイントへ到達できる送信元を絞れます。プライベート IP アドレスを持つので、VPN や Direct Connect でつないだ<strong>オンプレミスからも利用できます</strong>。料金は、エンドポイントを置いた AZ ごとの時間料金と、処理したデータ量に応じた料金がかかります。可用性のためには 2 つ以上の AZ に作成します。</p>
<table>
<thead><tr><th>項目</th><th>ゲートウェイエンドポイント</th><th>インターフェイスエンドポイント</th></tr></thead>
<tbody>
<tr><th>対応するサービス</th><td>S3 と DynamoDB のみ</td><td>多くの AWS サービス（S3・DynamoDB を含む）と、PrivateLink で公開されたサービス</td></tr>
<tr><th>仕組み</th><td><span class="k">ルートテーブル</span>に経路を追加する</td><td>サブネットに ENI（プライベート IP アドレス）を作成する</td></tr>
<tr><th>料金</th><td>追加料金なし</td><td><span class="k">時間料金＋データ処理料金</span></td></tr>
<tr><th>オンプレミスなど VPC の外から</th><td>利用できない</td><td>利用できる</td></tr>
<tr><th>アクセス制御</th><td>エンドポイントポリシー</td><td>エンドポイントポリシー、セキュリティグループ</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 340" role="img" aria-label="VPC エンドポイントの 2 種類。ゲートウェイエンドポイントはルートテーブルの経路で S3 と DynamoDB へ接続し、追加料金がなく VPC の中からだけ使える。インターフェイスエンドポイントはサブネットにプライベート IP を持つ ENI を作り、AWS PrivateLink で多くのサービスへ接続し、料金がかかるがオンプレミスからも使える">
  <text class="t-b" x="180" y="30" text-anchor="middle">ゲートウェイエンドポイント</text>
  <rect class="zone" x="30" y="46" width="300" height="170" rx="10"/>
  <text class="t-b" x="44" y="68">VPC</text>
  <rect class="b-b" x="46" y="78" width="268" height="62" rx="6"/>
  <text class="t-s" x="58" y="105">プライベート</text>
  <text class="t-s" x="58" y="121">サブネット</text>
  <rect class="b" x="150" y="90" width="130" height="38" rx="6"/>
  <text class="t" x="215" y="114" text-anchor="middle">EC2 インスタンス</text>
  <line class="ln" x1="215" y1="128" x2="215" y2="195" marker-end="url(#arr)"/>
  <text class="t-s" x="46" y="166">ルートテーブルに</text>
  <text class="t-s" x="46" y="182">S3 宛ての経路を追加</text>
  <rect class="b-o" x="123" y="198" width="184" height="36" rx="6"/>
  <text class="t" x="215" y="221" text-anchor="middle">ゲートウェイエンドポイント</text>
  <line class="ln" x1="215" y1="234" x2="215" y2="261" marker-end="url(#arr)"/>
  <rect class="b-g" x="100" y="264" width="230" height="38" rx="6"/>
  <text class="t" x="215" y="288" text-anchor="middle">Amazon S3・DynamoDB</text>
  <text class="t-s" x="180" y="324" text-anchor="middle">追加料金なし・VPC の中からだけ使える</text>
  <line class="ln-d" x1="360" y1="14" x2="360" y2="328"/>
  <text class="t-b" x="540" y="30" text-anchor="middle">インターフェイスエンドポイント</text>
  <rect class="zone" x="390" y="46" width="300" height="170" rx="10"/>
  <text class="t-b" x="404" y="68">VPC</text>
  <rect class="b-b" x="406" y="78" width="268" height="128" rx="6"/>
  <text class="t-s" x="418" y="105">プライベート</text>
  <text class="t-s" x="418" y="121">サブネット</text>
  <rect class="b" x="510" y="88" width="130" height="36" rx="6"/>
  <text class="t" x="575" y="111" text-anchor="middle">EC2 インスタンス</text>
  <line class="ln" x1="575" y1="124" x2="575" y2="147" marker-end="url(#arr)"/>
  <rect class="b-o" x="490" y="150" width="170" height="46" rx="6"/>
  <text class="t" x="575" y="169" text-anchor="middle">エンドポイントの ENI</text>
  <text class="t-s" x="575" y="186" text-anchor="middle">プライベート IP・SG</text>
  <line class="ln" x1="575" y1="196" x2="575" y2="261" marker-end="url(#arr)"/>
  <text class="t-s" x="585" y="244">AWS PrivateLink</text>
  <rect class="b-p" x="450" y="264" width="250" height="38" rx="6"/>
  <text class="t" x="575" y="288" text-anchor="middle">SQS・KMS など多くのサービス</text>
  <text class="t-s" x="540" y="324" text-anchor="middle">時間料金＋データ処理料金・オンプレミスからも使える</text>
</svg><figcaption>図3-4 ゲートウェイエンドポイントとインターフェイスエンドポイント</figcaption></figure>

<h3>エンドポイントポリシーとバケットポリシー</h3>
<p><span class="k">エンドポイントポリシー</span>は、VPC エンドポイントに付けるリソースベースのポリシーで、「このエンドポイントを通って、誰が、どのリソースに、何をできるか」を制限します。既定のポリシーはすべてを許可します。たとえば「このエンドポイント経由では特定のバケットにしかアクセスさせない」と書けば、VPC からのデータの持ち出し先を絞れます。エンドポイントポリシーは IAM ポリシーやバケットポリシーを置き換えるものではなく、それらと合わせて評価されます。</p>
<p>逆に、S3 の側で「この VPC エンドポイントを通った要求以外は拒否する」と制限することもできます。バケットポリシーの条件キー <span class="k">aws:SourceVpce</span>（エンドポイントの ID）または aws:SourceVpc（VPC の ID）を使います。VPC エンドポイントを通る要求には、送信元の IP アドレスで判定する aws:SourceIp 条件は使えない点に注意してください。ポリシーの構文と評価の仕組みは第 2 章で扱います。</p>

<h3>自社のサービスを PrivateLink で公開する</h3>
<p>PrivateLink は、AWS のサービスへの接続だけでなく、<strong>自分のサービスをほかの VPC へ公開する</strong>ためにも使えます。サービスを提供する側（プロバイダー）は、サービスの前段に <span class="k">Network Load Balancer</span> を置き、それを指定して<span class="k">エンドポイントサービス</span>を作成し、接続を許可する AWS アカウントなどを指定します。利用する側（コンシューマー）は、自分の VPC にインターフェイスエンドポイントを作成して接続します。</p>
<p>この方式には、VPC 同士のネットワークをつなぐ方法にはない利点があります。</p>
<ul>
<li>公開されるのは<strong>そのサービスだけ</strong>で、VPC 同士のネットワーク全体はつながりません。</li>
<li>接続を開始できるのはコンシューマー側だけです。プロバイダー側からコンシューマーの VPC へ接続を開始することはできません。</li>
<li>双方の VPC の <span class="k">CIDR が重複していても</span>使えます。</li>
<li>通信は AWS のネットワークの中に留まり、インターネットを通りません。</li>
</ul>
<p>SaaS 事業者が多数の顧客の VPC にサービスを提供する場合や、社内の共通サービスを多数の VPC から使わせる場合に適しています。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>プライベートサブネットから S3 や DynamoDB へ、インターネットへの経路なし・追加料金なしで接続する → ゲートウェイエンドポイント。</li>
<li>S3・DynamoDB 以外の AWS サービスへプライベートに接続する → インターフェイスエンドポイント。</li>
<li>オンプレミスから Direct Connect や VPN を経由して S3 にプライベートに接続する → S3 のインターフェイスエンドポイント（ゲートウェイエンドポイントは VPC の外から使えない）。</li>
<li>バケットへのアクセスを特定の VPC エンドポイント経由だけに限定する → バケットポリシーの aws:SourceVpce 条件。</li>
<li>エンドポイントを通ってアクセスできる先を絞る → エンドポイントポリシー。</li>
<li>自社のサービスを、ネットワーク全体をつながずにほかのアカウントの VPC へ公開する、CIDR が重複している → PrivateLink（Network Load Balancer＋エンドポイントサービス）。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'VPC 同士の接続',
      html: `
<p>アカウントや環境、システムごとに VPC を分けると、今度は VPC 同士をつなぐ必要が出てきます。つなぎ方は、VPC の数と、ネットワーク全体をつなぐのか特定のサービスだけを見せるのかで選びます。</p>

<h3>VPC ピアリング</h3>
<p><span class="k">VPC ピアリング</span>は、2 つの VPC を 1 対 1 で接続し、プライベート IP アドレスで相互に通信できるようにする機能です。別の AWS アカウントの VPC とも、別のリージョンの VPC とも接続できます。リージョン間のピアリングの通信は AWS のバックボーンを通り、暗号化されます。専用のゲートウェイ機器を介さないので、単一障害点や帯域のボトルネックがなく、接続そのものに料金はかかりません。</p>
<p>設定では、一方がリクエストを送り、もう一方が承諾します。その後、<span class="k">双方の VPC のルートテーブル</span>に相手の CIDR 宛ての経路を追加し、セキュリティグループで通信を許可します。経路の追加を忘れると通信できません。</p>
<p>制約として次の 3 つを覚えます。</p>
<ul>
<li><span class="k">CIDR が重複</span>する VPC 同士はピアリングできません。</li>
<li><span class="k">推移的なルーティング</span>はできません。A と B、A と C をピアリングしても、B と C は A を経由して通信できません。B と C を通信させるには、B と C を直接ピアリングします。</li>
<li>ピアリング先のゲートウェイは使えません。相手の VPC のインターネットゲートウェイや NAT ゲートウェイを経由してインターネットへ出る、といった使い方はできません。</li>
</ul>
<p>推移的なルーティングができないため、すべての VPC を相互に通信させるには総当たり（フルメッシュ）でピアリングが必要です。VPC が 4 つなら 6 本、10 個なら 45 本になり、VPC が増えるほど管理しきれなくなります。</p>

<h3>AWS Transit Gateway</h3>
<p><span class="k">AWS Transit Gateway</span> は、多数の VPC とオンプレミスのネットワークを 1 か所でつなぐ、<strong>リージョン単位の仮想ルーター</strong>です。各 VPC を Transit Gateway にアタッチすると、Transit Gateway を中心とした<span class="k">ハブ＆スポーク</span>型のネットワークになり、VPC 同士が Transit Gateway を経由して通信できます。VPC が増えても、新しい VPC を 1 回アタッチするだけで済みます。</p>
<p>VPC のほかに、Site-to-Site VPN や Direct Connect（Direct Connect ゲートウェイ経由）もアタッチできるので、オンプレミスとの接続も同じハブに集約できます。別のリージョンの Transit Gateway とピアリングすれば、リージョンをまたいだネットワークも作れます。AWS Resource Access Manager（AWS RAM）で共有すれば、ほかのアカウントの VPC もアタッチできます。</p>
<p>Transit Gateway は独自のルートテーブルを持ち、アタッチメントごとに関連付けるルートテーブルを分けられます。これを使うと、「本番用の VPC と開発用の VPC は互いに通信させず、どちらも共有サービス用の VPC とは通信させる」といった分離ができます。料金は、<span class="k">アタッチメントごとの時間料金</span>と、処理したデータ量に応じた料金がかかります。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="VPC ピアリングでは 4 つの VPC を相互に接続するのに 6 本の接続が必要で、推移的なルーティングはできない。Transit Gateway ではハブとなる Transit Gateway に各 VPC とオンプレミスを 1 回ずつ接続するだけでよい">
  <text class="t-b" x="180" y="30" text-anchor="middle">VPC ピアリング（フルメッシュ）</text>
  <rect class="b-b" x="40" y="56" width="100" height="44" rx="6"/>
  <text class="t" x="90" y="83" text-anchor="middle">VPC A</text>
  <rect class="b-b" x="220" y="56" width="100" height="44" rx="6"/>
  <text class="t" x="270" y="83" text-anchor="middle">VPC B</text>
  <rect class="b-b" x="40" y="186" width="100" height="44" rx="6"/>
  <text class="t" x="90" y="213" text-anchor="middle">VPC C</text>
  <rect class="b-b" x="220" y="186" width="100" height="44" rx="6"/>
  <text class="t" x="270" y="213" text-anchor="middle">VPC D</text>
  <line class="ln" x1="140" y1="78" x2="220" y2="78"/>
  <line class="ln" x1="140" y1="208" x2="220" y2="208"/>
  <line class="ln" x1="90" y1="100" x2="90" y2="186"/>
  <line class="ln" x1="270" y1="100" x2="270" y2="186"/>
  <line class="ln" x1="140" y1="100" x2="220" y2="186"/>
  <line class="ln" x1="220" y1="100" x2="140" y2="186"/>
  <text class="t-s" x="180" y="258" text-anchor="middle">VPC が 4 つなら 6 本、10 個なら 45 本の接続が必要</text>
  <text class="t-s" x="180" y="276" text-anchor="middle">推移的なルーティングはできない</text>
  <line class="ln-d" x1="360" y1="14" x2="360" y2="286"/>
  <text class="t-b" x="540" y="30" text-anchor="middle">Transit Gateway（ハブ＆スポーク）</text>
  <rect class="b-o" x="465" y="121" width="150" height="44" rx="6"/>
  <text class="t" x="540" y="148" text-anchor="middle">Transit Gateway</text>
  <rect class="b-b" x="390" y="56" width="100" height="44" rx="6"/>
  <text class="t" x="440" y="83" text-anchor="middle">VPC A</text>
  <rect class="b-b" x="590" y="56" width="100" height="44" rx="6"/>
  <text class="t" x="640" y="83" text-anchor="middle">VPC B</text>
  <rect class="b-b" x="390" y="186" width="100" height="44" rx="6"/>
  <text class="t" x="440" y="213" text-anchor="middle">VPC C</text>
  <rect class="b" x="590" y="186" width="100" height="44" rx="6"/>
  <text class="t" x="640" y="213" text-anchor="middle">オンプレミス</text>
  <line class="ln" x1="440" y1="100" x2="500" y2="121"/>
  <line class="ln" x1="640" y1="100" x2="580" y2="121"/>
  <line class="ln" x1="440" y1="186" x2="500" y2="165"/>
  <line class="ln" x1="640" y1="186" x2="580" y2="165"/>
  <text class="t-s" x="540" y="258" text-anchor="middle">VPC は Transit Gateway に 1 回つなぐだけ</text>
  <text class="t-s" x="540" y="276" text-anchor="middle">VPN や Direct Connect も同じハブに集約できる</text>
</svg><figcaption>図3-5 VPC ピアリングと Transit Gateway</figcaption></figure>

<h3>VPC 共有（サブネットの共有）</h3>
<p>VPC の数そのものを減らす方法が <span class="k">VPC 共有</span>です。VPC を所有するアカウントが、<span class="k">AWS RAM</span> を使って同じ AWS Organizations の組織内のほかのアカウントにサブネットを共有すると、共有を受けたアカウント（参加者）は、そのサブネットの中に自分の EC2 インスタンスや RDS のデータベースを作成できます。ネットワークは中央のチームが 1 つの VPC として管理し、リソースの所有と請求はアカウントごとに分けたまま、という構成が取れます。参加者は、ほかの参加者や所有者のリソースを見たり変更したりできません。</p>

<h3>接続方法の選び方</h3>
<table>
<thead><tr><th>方法</th><th>つなぐ範囲</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th>VPC ピアリング</th><td>2 つの VPC のネットワーク全体</td><td>少数の VPC を安価に直接つなぐ</td></tr>
<tr><th>Transit Gateway</th><td>多数の VPC とオンプレミス</td><td>VPC が多い・今後も増える、オンプレミスとの接続も集約したい、経路を一元管理したい</td></tr>
<tr><th>PrivateLink</th><td>特定のサービスだけ（一方向）</td><td>ネットワーク全体は見せたくない、CIDR が重複している</td></tr>
<tr><th>VPC 共有</th><td>1 つの VPC を複数のアカウントで使う</td><td>VPC の数を増やさずにアカウントを分けたい</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>A–B、A–C のピアリングでは B と C は通信できない（推移的なルーティングは不可）。B–C を直接ピアリングするか、Transit Gateway を使う。</li>
<li>多数の VPC とオンプレミスを相互に接続する、VPC が今後も増える、運用を簡素にしたい → Transit Gateway。</li>
<li>少数の VPC を最も安くつなぐ → VPC ピアリング（接続の時間料金もデータ処理料金もない）。</li>
<li>ピアリングしたのに通信できない → 双方のルートテーブルの経路とセキュリティグループを確認する。</li>
<li>特定のサービスだけを見せたい、CIDR が重複している → PrivateLink。</li>
<li>複数のアカウントが 1 つの VPC のサブネットにリソースを置く → AWS RAM による VPC 共有。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'オンプレミスとの接続',
      html: `
<p>オンプレミスのデータセンターやオフィスと VPC をつなぐハイブリッド構成には、インターネット上に暗号化したトンネルを張る <strong>VPN</strong> と、専用の回線で直接つなぐ <strong>Direct Connect</strong> の 2 系統があります。帯域、安定性、暗号化、開通までの期間、費用が違うので、要件に合わせて選んだり組み合わせたりします。</p>

<h3>AWS Site-to-Site VPN</h3>
<p><span class="k">AWS Site-to-Site VPN</span> は、オンプレミスのネットワークと VPC を、インターネット経由の <span class="k">IPsec</span> トンネルで接続するマネージドサービスです。構成要素は次の 3 つです。</p>
<ul>
<li><span class="k">カスタマーゲートウェイ</span>: オンプレミス側の VPN 機器と、その情報を AWS に登録したリソース</li>
<li><span class="k">仮想プライベートゲートウェイ</span>: AWS 側の VPN の終端。1 つの VPC にアタッチする</li>
<li>Transit Gateway: 複数の VPC につなぎたいときに、仮想プライベートゲートウェイの代わりに AWS 側の終端にする</li>
</ul>
<p>1 つの VPN 接続には <span class="k">2 本のトンネル</span>があり、AWS 側ではそれぞれ別の AZ で終端されるので、AWS 側の障害やメンテナンスに備えられます。オンプレミス側の機器の故障にも備えるなら、2 台目のカスタマーゲートウェイ機器を用意して、VPN 接続をもう 1 つ作ります。</p>
<p>VPN の長所は、既存のインターネット回線を使って<span class="k">数分で設定でき</span>、費用が安いことです。短所は、インターネットを経由するので帯域や遅延が安定しないことと、1 本のトンネルの帯域が標準で最大 1.25 Gbps に限られることです。Transit Gateway を終端にすると、複数の VPN 接続に通信を分散する ECMP（等コストマルチパス）で帯域を増やせます。</p>

<h3>AWS Client VPN</h3>
<p><span class="k">AWS Client VPN</span> は、<strong>個々のユーザーの端末</strong>から AWS やオンプレミスのリソースへ安全に接続するための、マネージドのリモートアクセス VPN です。利用者は OpenVPN ベースのクライアントソフトウェアを使って、どこからでも接続できます。拠点のネットワーク同士をつなぐのが Site-to-Site VPN、在宅勤務の社員の PC などをつなぐのが Client VPN、と区別します。</p>

<h3>AWS Direct Connect</h3>
<p><span class="k">AWS Direct Connect</span> は、オンプレミスのネットワークと AWS を、<strong>インターネットを経由しない専用のネットワーク接続</strong>でつなぐサービスです。Direct Connect ロケーションと呼ばれる接続拠点で、利用者側のルーターと AWS のルーターを物理的に接続します。インターネットを通らないので、VPN に比べて帯域が大きく、通信の品質が安定しています。</p>
<table>
<thead><tr><th>接続の種類</th><th>内容</th><th>速度</th></tr></thead>
<tbody>
<tr><th><span class="k">専用接続</span></th><td>物理的なポートを 1 つの顧客が占有する。AWS に申請する</td><td>1・10・100・400 Gbps</td></tr>
<tr><th><span class="k">ホスト接続</span></th><td>AWS Direct Connect パートナーが用意した接続を利用する。パートナーに申し込む</td><td>50 Mbps〜25 Gbps</td></tr>
</tbody>
</table>
<p>接続の上には、用途別の<strong>仮想インターフェイス</strong>（VIF）を作成します。</p>
<ul>
<li><span class="k">プライベート仮想インターフェイス</span>: VPC の中のリソースへ、プライベート IP アドレスで接続する</li>
<li><span class="k">パブリック仮想インターフェイス</span>: S3 など AWS のパブリックなサービスへ、インターネットを通らずに接続する</li>
<li>トランジット仮想インターフェイス: Transit Gateway へ接続する</li>
</ul>
<p><span class="k">Direct Connect ゲートウェイ</span>はグローバルなリソースで、これを間に置くと、1 つの Direct Connect 接続から<strong>複数のリージョン・複数のアカウントの VPC</strong>（または Transit Gateway）へ接続できます。</p>

<h3>Direct Connect の注意点: 冗長化・暗号化・開通期間</h3>
<p><strong>冗長化</strong>: 1 本の Direct Connect 接続は単一障害点です。重要なワークロードでは、<span class="k">複数の Direct Connect ロケーション</span>にそれぞれ接続を用意して、機器や回線だけでなく、ロケーション全体の障害にも備えます。同じロケーションで別々の機器に 2 本つなぐ構成は、機器の故障には耐えますが、ロケーションの障害には耐えられません。なお、リンクアグリゲーショングループ（LAG）は同じ拠点の複数の接続を束ねて帯域を増やす機能で、ロケーションの障害への対策にはなりません。</p>
<p><strong>暗号化</strong>: Direct Connect の通信は、<span class="k">既定では暗号化されません</span>。専用の回線であることと、暗号化されていることは別です。転送中の暗号化が要件にある場合は、Direct Connect の上に <span class="k">Site-to-Site VPN を重ねて</span> IPsec で暗号化します。これにより、Direct Connect の安定した帯域と、IPsec による暗号化の両方が得られます。対応している接続では、利用者のルーターと Direct Connect ロケーションの間をレイヤー 2 で暗号化する MACsec も使えます。</p>
<p><strong>開通期間</strong>: Site-to-Site VPN は数分で設定できますが、Direct Connect は物理的な回線と機器の手配が必要なので、使い始めるまでに時間がかかります。「すぐに接続が必要」という要件には VPN が答えで、Direct Connect の開通を待つ間のつなぎとして VPN を使うこともできます。</p>

<h3>VPN を Direct Connect のバックアップにする</h3>
<p>Direct Connect を二重化すると費用が大きくなります。費用を抑えたい場合は、<strong>Direct Connect を主回線にし、<span class="k">Site-to-Site VPN をバックアップ</span>にする</strong>構成が使えます。同じ VPC に両方をつないでおくと、Direct Connect の経路が優先され、Direct Connect が使えなくなったときに VPN へ自動的に切り替わります。ただし、VPN はインターネット経由で帯域も小さいので、切り替わっている間は性能が下がることを許容できるのが前提です。性能を落とせない場合は、Direct Connect を複数用意します。</p>
<figure class="fig"><svg viewBox="0 0 720 320" role="img" aria-label="オンプレミスと VPC の 2 つの接続方法。Site-to-Site VPN はカスタマーゲートウェイからインターネットを経由して仮想プライベートゲートウェイへ IPsec で暗号化して接続し、数分で設定できる。Direct Connect は自社のルーターから Direct Connect ロケーションを経由して接続し、インターネットを通らず帯域が安定しているが、既定では暗号化されない">
  <rect class="zone" x="16" y="40" width="176" height="262" rx="10"/>
  <text class="t-b" x="30" y="64">オンプレミス</text>
  <rect class="b" x="21" y="90" width="166" height="44" rx="6"/>
  <text class="t" x="104" y="117" text-anchor="middle">カスタマーゲートウェイ</text>
  <rect class="b" x="39" y="200" width="130" height="44" rx="6"/>
  <text class="t" x="104" y="227" text-anchor="middle">自社のルーター</text>
  <text class="t-b" x="328" y="76" text-anchor="middle">AWS Site-to-Site VPN</text>
  <rect class="b" x="238" y="90" width="180" height="44" rx="6"/>
  <text class="t" x="328" y="117" text-anchor="middle">インターネット</text>
  <line class="ln" x1="189" y1="112" x2="236" y2="112" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <line class="ln" x1="420" y1="113" x2="476" y2="147" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text class="t-s" x="328" y="154" text-anchor="middle">IPsec で暗号化・数分で設定できる</text>
  <text class="t-b" x="328" y="188" text-anchor="middle">AWS Direct Connect</text>
  <rect class="b-p" x="238" y="200" width="180" height="44" rx="6"/>
  <text class="t" x="328" y="227" text-anchor="middle">ロケーション（接続拠点）</text>
  <line class="ln" x1="171" y1="222" x2="236" y2="222" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <line class="ln" x1="420" y1="221" x2="476" y2="179" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text class="t-s" x="328" y="264" text-anchor="middle">インターネットを通らない・帯域が安定</text>
  <text class="t-s" x="328" y="282" text-anchor="middle">既定では暗号化されない</text>
  <rect class="zone" x="540" y="40" width="164" height="262" rx="10"/>
  <text class="t-b" x="640" y="64" text-anchor="middle">VPC</text>
  <rect class="b-o" x="478" y="134" width="130" height="56" rx="6"/>
  <text class="t" x="543" y="158" text-anchor="middle">仮想プライベート</text>
  <text class="t" x="543" y="176" text-anchor="middle">ゲートウェイ</text>
  <rect class="b-b" x="624" y="141" width="68" height="42" rx="6"/>
  <text class="t" x="658" y="167" text-anchor="middle">EC2</text>
  <line class="ln" x1="608" y1="162" x2="624" y2="162"/>
</svg><figcaption>図3-6 Site-to-Site VPN と Direct Connect</figcaption></figure>
<table>
<thead><tr><th>項目</th><th>Site-to-Site VPN</th><th>Direct Connect</th></tr></thead>
<tbody>
<tr><th>経路</th><td>インターネット</td><td>専用の接続（インターネットを通らない）</td></tr>
<tr><th>暗号化</th><td>IPsec で暗号化される</td><td>既定では暗号化されない</td></tr>
<tr><th>帯域・品質</th><td>トンネルあたり標準で最大 1.25 Gbps。品質はインターネットに左右される</td><td>最大 400 Gbps。安定している</td></tr>
<tr><th>開通</th><td>数分で設定できる</td><td>物理的な手配が必要で、時間がかかる</td></tr>
<tr><th>費用</th><td>安い（VPN 接続の時間料金）</td><td>高い（ポートの時間料金。データ転送の単価はインターネット経由より低い）</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>すぐに接続したい、低コスト、通信量は少ない、暗号化が必要 → Site-to-Site VPN。</li>
<li>大容量のデータ、安定した帯域、一貫した遅延、インターネットを通さない → Direct Connect。</li>
<li>Direct Connect で転送中の暗号化が必要 → Direct Connect の上に Site-to-Site VPN（IPsec）を重ねる。</li>
<li>Direct Connect のバックアップを低コストで → Site-to-Site VPN。性能を落とせない、最大限の回復性 → 複数のロケーションに Direct Connect。</li>
<li>1 つの Direct Connect 接続から複数のリージョンや複数の VPC へ → Direct Connect ゲートウェイ。</li>
<li>個々のユーザーの端末からのリモートアクセス → Client VPN。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: 'フローログとネットワークのコスト',
      html: `
<p>最後に、ネットワークで「何が流れているか」を記録する VPC フローログと、設計によって大きく変わるネットワークのコストを整理します。コストの問題は、料金の金額ではなく<strong>どこに課金されるか</strong>を知っていれば解けます。</p>

<h3>VPC フローログ</h3>
<p><span class="k">VPC フローログ</span>は、VPC 内のネットワークインターフェイスを行き来する IP トラフィックの情報を記録する機能です。VPC 全体、サブネット、個々のネットワークインターフェイスのいずれかの単位で有効にでき、記録する対象を「許可された通信」「<span class="k">拒否された通信</span>」「すべて」から選べます。ログの出力先は <span class="k">CloudWatch Logs、Amazon S3</span>、Amazon Data Firehose です。</p>
<p>記録されるのは、送信元と送信先の IP アドレス、ポート、プロトコル、許可されたか拒否されたか、といった<strong>通信の概要</strong>で、パケットの中身は記録されません。ログの収集は通信の経路の外で行われるので、スループットや遅延に影響しません。「セキュリティグループが厳しすぎて通信できない原因を調べる」「不審な IP アドレスからの接続の試行を調べる」といった用途に使い、S3 に出力したログは Amazon Athena で検索できます。</p>

<h3>データ転送料金の基本</h3>
<table>
<thead><tr><th>通信の経路</th><th>料金</th></tr></thead>
<tbody>
<tr><th>同じ AZ の中（プライベート IP アドレスを使用）</th><td><span class="k">無料</span></td></tr>
<tr><th>同じリージョンの別の AZ との間</th><td>課金される（双方向）</td></tr>
<tr><th>同じリージョン内で、パブリック IP アドレスや Elastic IP アドレスを使って通信</th><td>課金される（同じ AZ の中でも）</td></tr>
<tr><th>別のリージョンとの間</th><td>課金される</td></tr>
<tr><th>AWS からインターネットへの送信</th><td>課金される</td></tr>
</tbody>
</table>
<p>ここから導かれる原則は 3 つです。同じリージョン内の通信には<span class="k">プライベート IP アドレス</span>を使うこと、通信量の多いコンポーネント同士は可用性の要件が許す範囲で同じ AZ に置くこと、そしてリージョンをまたぐ大量の転送が本当に必要かを確認することです。なお、同じリージョン内の EC2 と S3 の間のデータ転送そのものは無料ですが、途中に NAT ゲートウェイ、インターフェイスエンドポイント、Transit Gateway があると、それぞれのデータ処理料金がかかります。</p>

<h3>NAT ゲートウェイのコストを下げる</h3>
<p>NAT ゲートウェイには、<span class="k">存在している時間に対する料金</span>と、<span class="k">処理したデータ量（GB）に対する料金</span>の両方がかかります。プライベートサブネットから S3 へ大量のデータを送るような構成では、後者が大きくなります。</p>
<ul>
<li>S3 と DynamoDB への通信は、無料の<span class="k">ゲートウェイエンドポイント</span>へ振り向けます。NAT ゲートウェイを通らなくなるので、データ処理料金がかかりません。</li>
<li>そのほかの AWS サービスへの通信が多い場合は、インターフェイスエンドポイントを検討します。こちらは有料ですが、通信量によっては NAT ゲートウェイを通すより安くなります。</li>
<li>NAT ゲートウェイと、それを使うリソースは同じ AZ に置きます。別の AZ の NAT ゲートウェイを使うと、AZ 間のデータ転送料金が上乗せされます。</li>
</ul>

<h3>単一の NAT ゲートウェイか、AZ ごとの NAT ゲートウェイか</h3>
<table>
<thead><tr><th>構成</th><th>可用性</th><th>コスト</th><th>向いている環境</th></tr></thead>
<tbody>
<tr><th>1 つの NAT ゲートウェイをすべての AZ で共有</th><td>NAT ゲートウェイのある AZ の障害で、すべての AZ の外向き通信が止まる</td><td>時間料金は 1 つ分。ほかの AZ からの通信には AZ 間のデータ転送料金がかかる</td><td><span class="k">開発・検証環境</span>、外向き通信が止まっても困らないワークロード</td></tr>
<tr><th>AZ ごとに NAT ゲートウェイ</th><td>AZ の障害がほかの AZ に波及しない</td><td>時間料金が AZ の数だけかかる</td><td><span class="k">本番環境</span>、高可用性が必要なワークロード</td></tr>
</tbody>
</table>
<p>問題文が「高可用性」を求めていれば AZ ごと、「開発環境」「最もコスト効率よく」「一時的な停止は許容できる」とあれば共有、と読み分けます。</p>

<h3>接続方法とコスト</h3>
<ul>
<li><strong>VPC ピアリングと Transit Gateway</strong>: ピアリングには接続の時間料金もデータ処理料金もなく、かかるのは通常のデータ転送料金だけです（同じ AZ の中の通信は無料）。Transit Gateway は、アタッチメントの時間料金とデータ処理料金がかかります。少数の VPC を安くつなぐならピアリング、多数の VPC の管理を簡素にするなら Transit Gateway です。</li>
<li><strong>VPN と Direct Connect</strong>: 通信量が少ない、または一時的な接続なら、Site-to-Site VPN が安く済みます。Direct Connect はポートの時間料金がかかりますが、データ転送の単価がインターネット経由より低いので、<span class="k">大量のデータを継続的に</span>転送する場合は総額を下げられます。必要な帯域に合った速度を選ぶことも大切で、小さな帯域で足りるならホスト接続を選べます。</li>
<li><strong>インターネットへの配信</strong>: 利用者への配信が多い場合は、Amazon CloudFront でキャッシュして配信すると、オリジンからの転送を減らせます。CloudFront、Amazon Route 53、AWS Global Accelerator は第 7 章で扱います。</li>
</ul>
<div class="point"><h4>試験のポイント</h4><ul>
<li>拒否された通信の送信元を調べる、通信できない原因を調べる → VPC フローログ（CloudWatch Logs または S3 へ出力）。パケットの中身は記録されない。</li>
<li>NAT ゲートウェイのデータ処理料金が高く、宛先が S3 や DynamoDB → ゲートウェイエンドポイント（無料）。</li>
<li>開発環境で NAT ゲートウェイの費用を下げる → 1 つの NAT ゲートウェイを共有する。本番環境で高可用性 → AZ ごとに配置する。</li>
<li>同じリージョン内の通信はプライベート IP アドレスを使う。AZ をまたぐ通信、リージョンをまたぐ通信には料金がかかる。</li>
<li>通信量が少ない拠点の接続 → Site-to-Site VPN。大量のデータを継続的に転送 → Direct Connect。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'Amazon VPC とは', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/what-is-amazon-vpc.html' },
    { title: 'VPC の CIDR ブロック', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-cidr-blocks.html' },
    { title: 'サブネットの CIDR ブロック（予約される IP アドレス）', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/subnet-sizing.html' },
    { title: 'VPC のサブネット', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/configure-subnets.html' },
    { title: 'ルートテーブルの概念', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/RouteTables.html' },
    { title: 'インターネットゲートウェイを使用して VPC のインターネットアクセスを有効にする', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/VPC_Internet_Gateway.html' },
    { title: 'Elastic IP アドレスを VPC 内のリソースに関連付ける', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-eips.html' },
    { title: 'NAT ゲートウェイ', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-nat-gateway.html' },
    { title: 'NAT ゲートウェイの基本', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/nat-gateway-basics.html' },
    { title: 'リージョナル NAT ゲートウェイ', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/nat-gateways-regional.html' },
    { title: 'NAT ゲートウェイと NAT インスタンスの比較', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-nat-comparison.html' },
    { title: 'NAT ゲートウェイの料金', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/nat-gateway-pricing.html' },
    { title: 'Egress-Only インターネットゲートウェイ', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/egress-only-internet-gateway.html' },
    { title: 'セキュリティグループを使用してリソースへのトラフィックを制御する', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-security-groups.html' },
    { title: 'セキュリティグループのルール', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/security-group-rules.html' },
    { title: 'ネットワーク ACL を使用してサブネットのトラフィックを制御する', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-network-acls.html' },
    { title: 'Amazon VPC のインフラストラクチャセキュリティ（セキュリティグループとネットワーク ACL の比較）', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/infrastructure-security.html' },
    { title: 'AWS Systems Manager Session Manager', url: 'https://docs.aws.amazon.com/ja_jp/systems-manager/latest/userguide/session-manager.html' },
    { title: 'AWS PrivateLink の概念', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/privatelink/concepts.html' },
    { title: 'ゲートウェイエンドポイント', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/privatelink/gateway-endpoints.html' },
    { title: 'Amazon S3 のゲートウェイエンドポイント', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/privatelink/vpc-endpoints-s3.html' },
    { title: 'AWS PrivateLink を使用して AWS のサービスにアクセスする', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/privatelink/privatelink-access-aws-services.html' },
    { title: 'エンドポイントポリシーを使用して VPC エンドポイントへのアクセスを制御する', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/privatelink/vpc-endpoints-access.html' },
    { title: 'バケットポリシーを使用した VPC エンドポイントからのアクセスの制御', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/example-bucket-policies-vpc-endpoint.html' },
    { title: 'AWS PrivateLink を使用してサービスを共有する', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/privatelink/privatelink-share-your-services.html' },
    { title: 'VPC ピアリングとは', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/peering/what-is-vpc-peering.html' },
    { title: 'VPC ピアリング接続の仕組み（制限事項）', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/peering/vpc-peering-basics.html' },
    { title: 'AWS Transit Gateway とは', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/tgw/what-is-transit-gateway.html' },
    { title: 'AWS Transit Gateway の仕組み', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/tgw/how-transit-gateways-work.html' },
    { title: 'VPC サブネットを他のアカウントと共有する', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-sharing.html' },
    { title: 'AWS Site-to-Site VPN とは', url: 'https://docs.aws.amazon.com/ja_jp/vpn/latest/s2svpn/VPC_VPN.html' },
    { title: 'Site-to-Site VPN 接続のトンネルオプション', url: 'https://docs.aws.amazon.com/ja_jp/vpn/latest/s2svpn/VPNTunnels.html' },
    { title: 'AWS Client VPN とは', url: 'https://docs.aws.amazon.com/ja_jp/vpn/latest/clientvpn-admin/what-is.html' },
    { title: 'AWS Direct Connect とは', url: 'https://docs.aws.amazon.com/ja_jp/directconnect/latest/UserGuide/Welcome.html' },
    { title: 'Direct Connect の専用接続とホスト接続', url: 'https://docs.aws.amazon.com/ja_jp/directconnect/latest/UserGuide/WorkingWithConnections.html' },
    { title: 'Direct Connect ゲートウェイ', url: 'https://docs.aws.amazon.com/ja_jp/directconnect/latest/UserGuide/direct-connect-gateways-intro.html' },
    { title: 'AWS Direct Connect での暗号化', url: 'https://docs.aws.amazon.com/ja_jp/directconnect/latest/UserGuide/encryption-in-transit.html' },
    { title: 'AWS Direct Connect Resiliency Toolkit（回復性モデル）', url: 'https://docs.aws.amazon.com/ja_jp/directconnect/latest/UserGuide/resiliency_toolkit.html' },
    { title: 'AWS Direct Connect のよくある質問', url: 'https://aws.amazon.com/jp/directconnect/faqs/' },
    { title: 'VPC フローログを使用した IP トラフィックのログ記録', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/flow-logs.html' },
    { title: 'Amazon VPC の料金', url: 'https://aws.amazon.com/jp/vpc/pricing/' },
    { title: 'Amazon EC2 オンデマンド料金（データ転送）', url: 'https://aws.amazon.com/jp/ec2/pricing/on-demand/' }
  ],
  questions: [
    {
      id: 'c03-q01',
      domain: 1,
      type: 'single',
      text: 'ある企業が 3 層の Web アプリケーションを VPC で運用しています。アプリケーション層は Auto Scaling グループの EC2 インスタンスで、負荷に応じて台数とプライベート IP アドレスが頻繁に変わります。アプリケーション層のサブネットには、ほかの用途のインスタンスも配置されています。データベース層は Amazon RDS for MySQL です。セキュリティチームは、データベースへの接続（ポート 3306）をアプリケーション層のインスタンスだけに限定し、インスタンスが増減してもルールを変更しなくて済むようにしたいと考えています。最も適切な方法はどれですか。',
      choices: [
        'データベースのセキュリティグループのインバウンドルールで、送信元にアプリケーション層のサブネットの CIDR を指定して、ポート 3306 を許可する',
        'データベースのセキュリティグループのインバウンドルールで、送信元にアプリケーション層のセキュリティグループを指定して、ポート 3306 を許可する',
        'データベースのサブネットのネットワーク ACL で、アプリケーション層の各インスタンスの IP アドレスを送信元として、ポート 3306 を許可する',
        'データベースのセキュリティグループのインバウンドルールで、送信元に VPC 全体の CIDR を指定して、ポート 3306 を許可する'
      ],
      answer: [1],
      explanation: 'セキュリティグループのルールでは、送信元に別のセキュリティグループを指定できます。そのセキュリティグループが関連付けられたリソースからの通信だけが許可されるので、インスタンスの IP アドレスが変わってもルールを変更する必要がありません。',
      choiceNotes: [
        'ルールの変更は不要になりますが、同じサブネットにあるほかの用途のインスタンスからもデータベースに接続できてしまいます。',
        '正解。アプリケーション層のセキュリティグループが付いたインスタンスだけが接続でき、Auto Scaling で台数や IP アドレスが変わっても自動的に追従します。',
        'ネットワーク ACL の送信元には CIDR しか指定できません。インスタンスが増減するたびにルールの変更が必要になり、応答用のルールも別に書く必要があります。',
        'VPC 内のすべてのリソースからデータベースに接続できてしまい、アプリケーション層だけに限定するという要件を満たしません。'
      ],
      ref: { title: 'セキュリティグループのルール', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/security-group-rules.html' }
    },
    {
      id: 'c03-q02',
      domain: 1,
      type: 'single',
      text: 'ある企業の公開 Web サイトは、パブリックサブネットの EC2 インスタンスで動いています。インスタンスのセキュリティグループは、すべての送信元（0.0.0.0/0）からの HTTPS を許可しています。サブネットのネットワーク ACL には、ルール番号 100 ですべてのインバウンド通信を許可するルールがあります。ある特定の IP アドレス範囲から不正なアクセスが続いているため、この範囲からの通信だけをただちに遮断し、ほかの利用者には影響を与えないようにする必要があります。どの方法が要件を満たしますか。',
      choices: [
        'ネットワーク ACL に、その IP アドレス範囲からのインバウンド通信を拒否するルールを、ルール番号 200 で追加する',
        'セキュリティグループのアウトバウンドルールを変更して、その IP アドレス範囲を宛先とする通信を許可の対象から外す',
        'ネットワーク ACL に、その IP アドレス範囲からのインバウンド通信を拒否するルールを、ルール番号 50 で追加する',
        'サブネットに対して VPC フローログを有効にし、その IP アドレス範囲からの通信を記録の対象にする'
      ],
      answer: [2],
      explanation: '特定の送信元を明示的に拒否できるのはネットワーク ACL です。ネットワーク ACL のルールは番号の小さい順に評価され、最初に一致したルールが適用されるので、拒否ルールは既存の許可ルール（100）より小さい番号で追加します。',
      choiceNotes: [
        'ルールは番号の小さい順に評価されます。番号 100 の許可ルールが先に一致するので、番号 200 の拒否ルールは評価されず、通信は遮断されません。',
        'セキュリティグループはステートフルで、許可されたインバウンド通信への応答はアウトバウンドルールに関係なく通ります。不正なアクセスはインスタンスに届き続けます。',
        '正解。番号 50 の拒否ルールが番号 100 の許可ルールより先に評価されるので、その範囲からの通信だけがサブネットの入口で遮断されます。',
        'VPC フローログは通信の情報を記録する機能で、通信を遮断することはできません。'
      ],
      ref: { title: 'ネットワーク ACL を使用してサブネットのトラフィックを制御する', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-network-acls.html' }
    },
    {
      id: 'c03-q03',
      domain: 1,
      type: 'multi',
      text: 'ある企業は、プライベートサブネットの EC2 インスタンスから、同じリージョンの Amazon S3 バケットに機密データを保存しています。現在、S3 へのアクセスは NAT ゲートウェイを経由しています。セキュリティ部門から、S3 への通信にインターネットへ向かう経路を使わないこと、およびこのバケットにはこの VPC のエンドポイント経由でしかアクセスできないようにすることを求められました。追加のコストは最小限に抑える必要があります。この要件を満たす手順の組み合わせはどれですか。（2つ選択）',
      choices: [
        'S3 のゲートウェイエンドポイントを作成し、プライベートサブネットのルートテーブルに関連付ける',
        'S3 のインターフェイスエンドポイントを、各アベイラビリティーゾーンのプライベートサブネットに作成する',
        'バケットポリシーで aws:SourceVpce 条件を使い、作成した VPC エンドポイントを経由しない要求を拒否する',
        'バケットポリシーで aws:SourceIp 条件を使い、VPC の CIDR 以外の送信元からの要求を拒否する',
        'バケットポリシーで、NAT ゲートウェイの Elastic IP アドレスを送信元とする要求だけを許可する'
      ],
      answer: [0, 2],
      explanation: 'S3 のゲートウェイエンドポイントは追加料金なしで、NAT ゲートウェイやインターネットゲートウェイを通らずに S3 へ接続できます。バケット側では、バケットポリシーの aws:SourceVpce 条件で、そのエンドポイントを経由した要求だけに限定できます。',
      choiceNotes: [
        '正解。ルートテーブルに S3 宛ての経路が追加され、通信は NAT ゲートウェイを通らなくなります。ゲートウェイエンドポイントに追加料金はかかりません。',
        'プライベートに接続できますが、インターフェイスエンドポイントには時間料金とデータ処理料金がかかります。同じ VPC の中からの利用なら、無料のゲートウェイエンドポイントで足ります。',
        '正解。エンドポイントの ID を条件にして、そのエンドポイントを経由しない要求を拒否すれば、この VPC のエンドポイント経由以外ではバケットにアクセスできなくなります。',
        'VPC エンドポイントを経由する S3 への要求には、aws:SourceIp 条件は使えません。プライベート IP アドレスの範囲を aws:SourceIp で指定しても意図どおりに動きません。',
        'NAT ゲートウェイを経由する構成のままになり、インターネットへ向かう経路を使わないという要件を満たしません。NAT ゲートウェイのデータ処理料金もかかり続けます。'
      ],
      ref: { title: 'Amazon S3 のゲートウェイエンドポイント', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/privatelink/vpc-endpoints-s3.html' }
    },
    {
      id: 'c03-q04',
      domain: 1,
      type: 'single',
      text: 'ある企業の運用チームは、プライベートサブネットの Linux の EC2 インスタンスに、パブリックサブネットの踏み台サーバーを経由して SSH で接続しています。セキュリティ監査で、インターネットに対して SSH ポートを開けていること、SSH キーがチーム内で共有されていること、誰がどのような操作をしたかの記録がないことを指摘されました。インバウンドのポートを一切開けずに管理者がインスタンスを操作でき、操作の記録を残せる、最も運用負荷の小さい解決策はどれですか。',
      choices: [
        '踏み台サーバーのセキュリティグループで、SSH の送信元を社内の固定 IP アドレスだけに制限する',
        'AWS Client VPN エンドポイントを作成し、管理者は VPN に接続したあと SSH キーを使ってインスタンスへ直接接続する',
        '踏み台サーバーを Auto Scaling グループに入れて複数のアベイラビリティーゾーンに配置し、VPC フローログを有効にする',
        'AWS Systems Manager Session Manager で接続し、IAM ポリシーでアクセスを制御して、セッションのログを Amazon S3 に保存する'
      ],
      answer: [3],
      explanation: 'Session Manager は、インバウンドのポートを開けず、踏み台サーバーも SSH キーも使わずにインスタンスへ接続できるマネージドな機能です。アクセスは IAM ポリシーで制御でき、セッションのログを S3 や CloudWatch Logs に保存できます。',
      choiceNotes: [
        '送信元を絞っても SSH ポートは開いたままで、SSH キーの共有と操作の記録がないという指摘は解決しません。',
        '踏み台はなくせますが、インスタンスの SSH ポートへのインバウンドと SSH キーの管理が残り、操作の記録も残りません。',
        '踏み台の可用性は上がりますが、SSH ポートと SSH キーの問題はそのままです。フローログが記録するのは通信の概要で、操作の内容は記録されません。',
        '正解。インスタンス上のエージェントが外向きに接続する仕組みなのでインバウンドのポートが不要で、誰が接続できるかを IAM で制御し、セッションの内容をログとして残せます。'
      ],
      ref: { title: 'AWS Systems Manager Session Manager', url: 'https://docs.aws.amazon.com/ja_jp/systems-manager/latest/userguide/session-manager.html' }
    },
    {
      id: 'c03-q05',
      domain: 1,
      type: 'single',
      text: 'ある金融機関は、データセンターと VPC を 1 Gbps の AWS Direct Connect 専用接続（プライベート仮想インターフェイス）で接続し、基幹システムのデータを転送しています。新しい社内規程により、データセンターと AWS の間を流れるすべてのデータを、転送中に IPsec で暗号化することが義務付けられました。Direct Connect による安定した帯域と遅延は維持する必要があります。どの解決策が要件を満たしますか。',
      choices: [
        'Direct Connect 接続を廃止し、インターネット経由の AWS Site-to-Site VPN 接続に置き換える',
        '同じ Direct Connect ロケーションに 2 本目の専用接続を追加し、リンクアグリゲーショングループ（LAG）を構成する',
        'Direct Connect 接続の上に AWS Site-to-Site VPN 接続を確立し、その VPN トンネルを通してデータを転送する',
        'Direct Connect ゲートウェイを作成し、プライベート仮想インターフェイスをそのゲートウェイに関連付ける'
      ],
      answer: [2],
      explanation: 'Direct Connect の通信は既定では暗号化されません。Direct Connect の上に Site-to-Site VPN を重ねると、IPsec による暗号化と、Direct Connect の安定した帯域の両方が得られます。',
      choiceNotes: [
        'IPsec で暗号化はされますが、インターネットを経由するので、帯域と遅延が安定しなくなります。',
        'LAG は複数の接続を束ねて帯域を増やす機能です。通信は暗号化されません。',
        '正解。Direct Connect を経路として使いながら、その中を通る通信を IPsec の VPN トンネルで暗号化できます。',
        'Direct Connect ゲートウェイは、複数のリージョンや VPC へ接続を広げるためのものです。通信は暗号化されません。'
      ],
      ref: { title: 'AWS Direct Connect での暗号化', url: 'https://docs.aws.amazon.com/ja_jp/directconnect/latest/UserGuide/encryption-in-transit.html' }
    },
    {
      id: 'c03-q06',
      domain: 1,
      type: 'multi',
      text: 'ある SaaS 事業者は、自社の VPC 内の EC2 インスタンスで動く分析 API を、複数の顧客企業に提供しています。顧客はそれぞれ自社の AWS アカウントの VPC からこの API を利用します。通信はインターネットを経由させず、顧客の VPC から事業者の VPC 内のほかのリソースへは到達できないようにする必要があります。顧客の VPC の CIDR は、事業者の VPC と重複している場合があります。この要件を満たすために必要な手順の組み合わせはどれですか。（2つ選択）',
      choices: [
        '事業者と各顧客の VPC の間に VPC ピアリング接続を作成し、双方のルートテーブルに経路を追加する',
        '事業者が API の前段に Network Load Balancer を配置し、それを指定して VPC エンドポイントサービスを作成して、顧客のアカウントに接続を許可する',
        '事業者が Transit Gateway を作成して AWS RAM で顧客に共有し、顧客が自社の VPC をアタッチする',
        '顧客が自社の VPC に、事業者のエンドポイントサービスを指定したインターフェイスエンドポイントを作成する',
        '顧客が自社の VPC にゲートウェイエンドポイントを作成し、ルートテーブルに事業者の API 宛ての経路を追加する'
      ],
      answer: [1, 3],
      explanation: 'AWS PrivateLink を使うと、Network Load Balancer を前段にしたエンドポイントサービスとして自社のサービスを公開でき、顧客は自分の VPC のインターフェイスエンドポイントから接続します。公開されるのはそのサービスだけで、CIDR が重複していても利用でき、通信は AWS のネットワーク内に留まります。',
      choiceNotes: [
        'VPC ピアリングは CIDR が重複する VPC 同士では作成できません。また、VPC のネットワーク全体がつながるので、API 以外のリソースへの経路もできてしまいます。',
        '正解。サービスを提供する側は、Network Load Balancer を指定してエンドポイントサービスを作成し、接続を許可するアカウントを指定します。',
        'Transit Gateway は VPC のネットワーク同士をつなぐ仕組みです。CIDR が重複していると正しくルーティングできず、API 以外のリソースへの経路もできてしまいます。',
        '正解。サービスを利用する側は、エンドポイントサービスを指定したインターフェイスエンドポイントを作成し、そのプライベート IP アドレスへ接続します。',
        'ゲートウェイエンドポイントが対応しているのは Amazon S3 と DynamoDB だけです。ほかのアカウントが公開するサービスには接続できません。'
      ],
      ref: { title: 'AWS PrivateLink を使用してサービスを共有する', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/privatelink/privatelink-share-your-services.html' }
    },
    {
      id: 'c03-q07',
      domain: 1,
      type: 'single',
      text: 'ある企業のセキュリティチームは、VPC 内の特定のサブネットにある EC2 インスタンス群に対して、外部の不審な IP アドレスから接続の試行が繰り返されているという報告を受けました。チームは、セキュリティグループやネットワーク ACL によって拒否された通信の送信元 IP アドレスと宛先ポートを調査したいと考えています。通信の内容そのものは不要で、稼働中のアプリケーションの通信性能に影響を与えてはいけません。最も適切な方法はどれですか。',
      choices: [
        'AWS CloudTrail の証跡を作成し、そのサブネットの EC2 インスタンスに関する管理イベントを確認する',
        'そのサブネットに対して VPC フローログを有効にし、拒否された通信の記録を Amazon CloudWatch Logs または Amazon S3 に出力する',
        '各 EC2 インスタンスにパケットキャプチャのソフトウェアを導入し、取得したデータを Amazon S3 に送信する',
        'AWS Config を有効にして、セキュリティグループとネットワーク ACL の設定変更の履歴を確認する'
      ],
      answer: [1],
      explanation: 'VPC フローログは、ネットワークインターフェイスを行き来する IP トラフィックの送信元・送信先・ポート・許可か拒否かを記録します。拒否された通信だけを記録の対象にでき、収集は通信の経路の外で行われるので性能に影響しません。',
      choiceNotes: [
        'CloudTrail が記録するのは AWS の API 呼び出しです。インスタンスに届くネットワークの通信は記録されません。',
        '正解。サブネット単位でフローログを有効にすれば、拒否された通信の送信元 IP アドレスと宛先ポートを、アプリケーションに影響を与えずに記録できます。',
        'セキュリティグループやネットワーク ACL で拒否された通信はインスタンスに届かないので、インスタンス上では取得できません。導入と運用の手間もかかり、インスタンスに負荷がかかります。',
        'AWS Config が記録するのはリソースの設定とその変更の履歴です。実際に流れた通信は記録されません。'
      ],
      ref: { title: 'VPC フローログを使用した IP トラフィックのログ記録', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/flow-logs.html' }
    },
    {
      id: 'c03-q08',
      domain: 2,
      type: 'single',
      text: 'ある企業のアプリケーションは、3 つのアベイラビリティーゾーンのプライベートサブネットにある EC2 インスタンスで動いており、外部の決済 API を IPv4 で呼び出します。現在は、1 つ目のアベイラビリティーゾーンのパブリックサブネットに NAT ゲートウェイが 1 つあり、すべてのプライベートサブネットがそれを使っています。どのアベイラビリティーゾーンで障害が起きても、残りのゾーンのインスタンスが決済 API を呼び出し続けられるようにする必要があります。運用負荷を最小にしてこの要件を満たす方法はどれですか。',
      choices: [
        '1 つ目のアベイラビリティーゾーンのパブリックサブネットに NAT ゲートウェイをもう 1 つ追加し、2 つの NAT ゲートウェイを併用する',
        '各アベイラビリティーゾーンに NAT インスタンスを起動し、障害時に経路を切り替えるスクリプトを作成して運用する',
        'VPC に Egress-Only インターネットゲートウェイを作成し、プライベートサブネットのデフォルトルートをそこへ向ける',
        '各アベイラビリティーゾーンのパブリックサブネットに NAT ゲートウェイを作成し、各ゾーンのプライベートサブネットのルートテーブルを同じゾーンの NAT ゲートウェイへ向ける'
      ],
      answer: [3],
      explanation: 'NAT ゲートウェイは特定のアベイラビリティーゾーンの中に作られます。複数のゾーンが 1 つの NAT ゲートウェイを共有していると、そのゾーンの障害でほかのゾーンも外へ出られなくなるので、ゾーンごとに NAT ゲートウェイを作り、同じゾーンの NAT ゲートウェイを使うようにルーティングします。',
      choiceNotes: [
        '2 つとも同じアベイラビリティーゾーンにあるので、そのゾーンで障害が起きると両方とも使えなくなります。',
        'ゾーンごとの冗長化はできますが、インスタンスのパッチ適用やフェイルオーバーの仕組みを自分で運用する必要があり、運用負荷が最小になりません。',
        'Egress-Only インターネットゲートウェイは IPv6 専用です。IPv4 の外向き通信には使えません。',
        '正解。各ゾーンが自分のゾーンの NAT ゲートウェイを使うので、1 つのゾーンの障害がほかのゾーンの外向き通信に影響しません。NAT ゲートウェイは AWS が管理するので運用の手間もかかりません。'
      ],
      ref: { title: 'NAT ゲートウェイの基本', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/nat-gateway-basics.html' }
    },
    {
      id: 'c03-q09',
      domain: 2,
      type: 'single',
      text: 'ある製造業の企業は、本社のデータセンターと VPC を 1 本の AWS Direct Connect 接続でつなぎ、生産管理システムを運用しています。先月、回線事業者の障害で Direct Connect が数時間使えなくなり、業務が止まりました。同様の障害が起きても AWS との接続が自動的に維持されるようにしたいと考えていますが、予算は限られています。障害の間は通信速度が下がってもかまいません。最もコスト効率の高い解決策はどれですか。',
      choices: [
        'VPC に AWS Site-to-Site VPN 接続を追加し、Direct Connect が使えないときのバックアップ経路にする',
        '別の Direct Connect ロケーションに、同じ速度の 2 本目の Direct Connect 接続を追加する',
        '既存の Direct Connect 接続を、より高速なポートの接続に置き換える',
        'AWS Client VPN エンドポイントを作成し、障害時にはデータセンターの各サーバーから VPN で接続する'
      ],
      answer: [0],
      explanation: 'Direct Connect と Site-to-Site VPN を同じ VPC に接続しておくと、通常は Direct Connect が優先され、Direct Connect が使えなくなったときに VPN へ自動的に切り替わります。VPN は Direct Connect を二重化するより安価で、障害中の速度低下を許容できる場合に適したバックアップです。',
      choiceNotes: [
        '正解。VPN はインターネット経由なので性能は下がりますが、低コストで接続を自動的に維持できます。',
        '回復性は最も高くなりますが、Direct Connect の費用が 2 本分かかります。速度の低下を許容できて予算が限られているなら、VPN のバックアップのほうがコスト効率は高くなります。',
        '帯域が増えるだけで、接続が 1 本であることは変わりません。同じ障害が起きれば接続は失われます。',
        'Client VPN は個々のユーザーの端末からのリモートアクセス用です。ネットワーク同士の接続を自動で引き継ぐバックアップにはなりません。'
      ],
      ref: { title: 'AWS Direct Connect のよくある質問', url: 'https://aws.amazon.com/jp/directconnect/faqs/' }
    },
    {
      id: 'c03-q10',
      domain: 3,
      type: 'single',
      text: 'ある企業は、事業部ごとに分かれた 25 個の VPC を同じリージョンで運用しており、VPC は今後も増える見込みです。すべての VPC が相互に通信でき、さらにオンプレミスのデータセンターとも Site-to-Site VPN で通信できるようにする必要があります。ネットワークチームは、VPC を追加するたびに多数の接続や経路を設定する作業を避けたいと考えています。将来の拡張に対応でき、運用負荷が最も小さい構成はどれですか。',
      choices: [
        'すべての VPC の組み合わせに VPC ピアリング接続を作成し、各 VPC に仮想プライベートゲートウェイと VPN 接続を用意する',
        '共有用の VPC を 1 つ作成してほかのすべての VPC とピアリングし、共有用の VPC に VPN 接続を作成して通信を中継させる',
        'AWS Transit Gateway を作成してすべての VPC をアタッチし、VPN 接続も Transit Gateway にアタッチする',
        '各 VPC にインターフェイスエンドポイントを作成し、AWS PrivateLink でほかのすべての VPC と接続する'
      ],
      answer: [2],
      explanation: 'Transit Gateway は多数の VPC とオンプレミスの接続をハブ＆スポーク型で集約します。VPC を追加するときは Transit Gateway にアタッチするだけでよく、VPN 接続も 1 か所で済みます。',
      choiceNotes: [
        '技術的には可能ですが、25 個の VPC では 300 本のピアリングが必要になり、VPC を追加するたびに既存のすべての VPC との接続と経路の設定が必要です。VPN 接続も VPC の数だけ必要になります。',
        'VPC ピアリングは推移的なルーティングに対応していません。共有用の VPC を経由してほかの VPC やオンプレミスと通信することはできません。',
        '正解。各 VPC と VPN 接続を 1 つのハブにアタッチする構成なので、VPC が増えても設定は新しい VPC のアタッチと経路の追加だけで済みます。',
        'PrivateLink は特定のサービスを一方向に公開する仕組みです。VPC のネットワーク全体を相互に接続したり、オンプレミスとの接続を集約したりする用途には向きません。'
      ],
      ref: { title: 'AWS Transit Gateway とは', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/tgw/what-is-transit-gateway.html' }
    },
    {
      id: 'c03-q11',
      domain: 3,
      type: 'single',
      text: 'ある映像制作会社は、オンプレミスのスタジオから VPC 内のレンダリング環境へ、毎日数テラバイトの素材データを転送しています。現在はインターネット経由の AWS Site-to-Site VPN を使っていますが、時間帯によって転送速度が大きく変動し、作業の予定が立てにくくなっています。会社は、数 Gbps の帯域を安定して確保でき、遅延のばらつきが小さい接続を求めています。開通までの期間は問いません。最も適切な解決策はどれですか。',
      choices: [
        'AWS Direct Connect の専用接続を契約し、プライベート仮想インターフェイスで VPC に接続する',
        'AWS Transit Gateway を作成し、ECMP を有効にして複数の Site-to-Site VPN 接続を束ねる',
        'AWS Client VPN エンドポイントを作成し、スタジオの各端末から個別に接続してデータを転送する',
        'VPC に Amazon S3 のゲートウェイエンドポイントを作成し、スタジオから VPN 経由でそのエンドポイントへデータを送る'
      ],
      answer: [0],
      explanation: 'Direct Connect はインターネットを経由しない専用の接続なので、インターネット経由の VPN に比べて帯域が大きく、通信の品質が安定します。専用接続では 1 Gbps 以上の速度を選べます。',
      choiceNotes: [
        '正解。インターネットの混雑の影響を受けないので、大容量のデータを安定した速度と遅延で転送できます。',
        '複数の VPN 接続に分散すれば帯域の合計は増えますが、経路はインターネットのままです。時間帯による速度と遅延の変動は解消しません。',
        'Client VPN は個々のユーザーの端末からのリモートアクセス用で、これもインターネットを経由します。拠点間の大容量の転送には向きません。',
        'ゲートウェイエンドポイントは、VPN や Direct Connect でつないだオンプレミスからは利用できません。経路もインターネット経由の VPN のままです。'
      ],
      ref: { title: 'AWS Direct Connect とは', url: 'https://docs.aws.amazon.com/ja_jp/directconnect/latest/UserGuide/Welcome.html' }
    },
    {
      id: 'c03-q12',
      domain: 3,
      type: 'multi',
      text: 'ある企業が、インターネットに公開する 3 層の Web アプリケーションを新しい VPC に構築します。構成は Application Load Balancer、アプリケーションを実行する EC2 インスタンス、Amazon RDS のデータベースです。社内のセキュリティ基準により、EC2 インスタンスとデータベースにはパブリック IP アドレスを持たせず、インターネットゲートウェイへの経路がないサブネットに置かなければなりません。一方で、EC2 インスタンスは外部のサービスの API を IPv4 で呼び出す必要があります。1 つのアベイラビリティーゾーンの障害でサービスが止まらないことも求められています。この要件を満たすネットワーク設計はどれですか。（2つ選択）',
      choices: [
        '2 つのアベイラビリティーゾーンのパブリックサブネットに Application Load Balancer を配置し、EC2 インスタンスとデータベースは各ゾーンのプライベートサブネットに配置する',
        'EC2 インスタンスを 2 つのアベイラビリティーゾーンのパブリックサブネットに配置してパブリック IP アドレスを割り当て、セキュリティグループで受信を制限する',
        '各アベイラビリティーゾーンのパブリックサブネットに NAT ゲートウェイを作成し、EC2 インスタンスのあるプライベートサブネットのデフォルトルートを同じゾーンの NAT ゲートウェイへ向ける',
        'パブリック NAT ゲートウェイを EC2 インスタンスと同じプライベートサブネットに作成し、そのサブネットのデフォルトルートを NAT ゲートウェイへ向ける',
        'すべての階層を 1 つのアベイラビリティーゾーンに配置し、階層ごとにサブネットを分けてネットワーク ACL で通信を制限する'
      ],
      answer: [0, 2],
      explanation: 'インターネットから直接到達する必要があるのはロードバランサーだけなので、それだけをパブリックサブネットに置き、アプリケーションとデータベースはプライベートサブネットに置きます。プライベートサブネットからの外向き通信は、ゾーンごとの NAT ゲートウェイで実現します。',
      choiceNotes: [
        '正解。ロードバランサーだけをパブリックサブネットに置き、各階層を 2 つのゾーンに分散することで、セキュリティ基準とゾーン障害への耐性の両方を満たします。',
        'EC2 インスタンスがパブリック IP アドレスを持ち、インターネットゲートウェイへの経路があるサブネットに置かれるので、セキュリティ基準に違反します。',
        '正解。プライベートサブネットのインスタンスが外部の API を呼び出せるようになり、ゾーンごとに NAT ゲートウェイがあるので、1 つのゾーンの障害がほかのゾーンに波及しません。',
        'サブネットに作成するパブリック NAT ゲートウェイは、インターネットゲートウェイへの経路があるパブリックサブネットに置く必要があります。プライベートサブネットに置いてもインターネットへ出られません。',
        '1 つのアベイラビリティーゾーンにしか配置されていないので、そのゾーンの障害でサービスが止まります。'
      ],
      ref: { title: 'NAT ゲートウェイ', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/vpc-nat-gateway.html' }
    },
    {
      id: 'c03-q13',
      domain: 4,
      type: 'single',
      text: 'ある企業のデータ処理システムでは、プライベートサブネットの EC2 インスタンスが、同じリージョンの Amazon S3 バケットとの間で毎日数百 GB のデータを読み書きしています。インスタンスは NAT ゲートウェイを経由して S3 にアクセスしており、請求を確認したところ、NAT ゲートウェイのデータ処理料金が大きな割合を占めていました。インスタンスはほかの外部サービスにも少量の通信を行うため、NAT ゲートウェイ自体は残す必要があります。アプリケーションを変更せずに、コストを最も削減できる方法はどれですか。',
      choices: [
        'S3 のインターフェイスエンドポイントを作成し、プライベート DNS を有効にする',
        'NAT ゲートウェイを NAT インスタンスに置き換え、帯域の大きいインスタンスタイプを選択する',
        'S3 のゲートウェイエンドポイントを作成し、プライベートサブネットのルートテーブルに関連付ける',
        'NAT ゲートウェイを各アベイラビリティーゾーンに追加し、S3 への通信を分散させる'
      ],
      answer: [2],
      explanation: 'NAT ゲートウェイには処理したデータ量に応じた料金がかかります。S3 のゲートウェイエンドポイントは追加料金がなく、ルートテーブルに経路が追加されるだけなので、アプリケーションを変更せずに S3 への通信を NAT ゲートウェイから外せます。',
      choiceNotes: [
        'S3 への通信は NAT ゲートウェイを通らなくなりますが、インターフェイスエンドポイントには時間料金とデータ処理料金がかかります。無料のゲートウェイエンドポイントのほうが削減額は大きくなります。',
        'データ処理料金はなくなりますが、大きなインスタンスの料金がかかり、パッチ適用や可用性の確保を自分で行う必要があります。S3 への通信に料金をかけずに済むゲートウェイエンドポイントに及びません。',
        '正解。S3 宛ての通信がゲートウェイエンドポイントを通るようになり、その分の NAT ゲートウェイのデータ処理料金がかからなくなります。ゲートウェイエンドポイント自体は無料です。',
        'NAT ゲートウェイを増やすと時間料金が増えます。処理するデータ量は変わらないので、データ処理料金も減りません。'
      ],
      ref: { title: 'NAT ゲートウェイの料金', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/nat-gateway-pricing.html' }
    },
    {
      id: 'c03-q14',
      domain: 4,
      type: 'single',
      text: 'ある企業は、開発環境の VPC で、3 つのアベイラビリティーゾーンそれぞれに NAT ゲートウェイを配置しています。開発環境の EC2 インスタンスはプライベートサブネットにあり、IPv4 でソフトウェアの更新を取得するときだけ、少量の外向き通信を行います。開発環境では、外向き通信が一時的に止まっても業務への影響はありません。インスタンスにパブリック IP アドレスを持たせないという社内基準は維持する必要があります。運用負荷を増やさずに、ネットワークのコストを最も削減できる方法はどれですか。',
      choices: [
        'NAT ゲートウェイを 1 つだけ残し、すべてのプライベートサブネットのルートテーブルをその NAT ゲートウェイへ向ける',
        'すべての NAT ゲートウェイを削除し、インスタンスをパブリックサブネットに移してパブリック IP アドレスを割り当てる',
        '3 つの NAT ゲートウェイをそれぞれ NAT インスタンスに置き換え、アベイラビリティーゾーンごとに 1 台ずつ運用する',
        'すべての NAT ゲートウェイを削除し、Egress-Only インターネットゲートウェイを作成してデフォルトルートを向ける'
      ],
      answer: [0],
      explanation: 'NAT ゲートウェイは存在している時間に対して料金がかかるので、数を減らせばその分の時間料金がなくなります。1 つを共有すると、その NAT ゲートウェイのあるゾーンの障害ですべてのゾーンの外向き通信が止まりますが、この開発環境ではそれを許容できます。',
      choiceNotes: [
        '正解。時間料金が 3 つ分から 1 つ分に減ります。通信量が少ないので、ほかのゾーンからの通信にかかるゾーン間のデータ転送料金もわずかです。',
        'NAT ゲートウェイの料金はなくなりますが、インスタンスにパブリック IP アドレスを持たせないという社内基準に違反します。',
        'インスタンスのパッチ適用や障害時の対応を自分で行う必要があり、運用負荷が増えます。',
        'Egress-Only インターネットゲートウェイは IPv6 専用です。IPv4 で更新を取得する通信には使えません。'
      ],
      ref: { title: 'NAT ゲートウェイの基本', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/nat-gateway-basics.html' }
    },
    {
      id: 'c03-q15',
      domain: 4,
      type: 'single',
      text: 'ある小売企業は、新しく開設する小規模な支店のネットワークを、1 つの VPC に接続する必要があります。支店から AWS へ送るのは 1 日あたり数百 MB の販売データだけで、通信は暗号化しなければなりません。支店には既にインターネット回線があり、来週の開店までに接続を用意する必要があります。最もコスト効率の高い解決策はどれですか。',
      choices: [
        'AWS Direct Connect の専用接続を申し込み、プライベート仮想インターフェイスで VPC に接続する',
        'AWS Direct Connect パートナーのホスト接続を申し込み、その上に Site-to-Site VPN 接続を構成する',
        '支店のルーターをカスタマーゲートウェイとして、VPC の仮想プライベートゲートウェイとの間に AWS Site-to-Site VPN 接続を作成する',
        'AWS Transit Gateway を作成し、支店との Site-to-Site VPN 接続と VPC の両方をアタッチする'
      ],
      answer: [2],
      explanation: 'Site-to-Site VPN は既存のインターネット回線を使って短時間で設定でき、通信は IPsec で暗号化されます。通信量が少なく急いで接続が必要な拠点には、Direct Connect より VPN が適しています。',
      choiceNotes: [
        '専用接続は 1 Gbps 以上で、この通信量には過剰です。物理的な回線の手配に時間がかかり、既定では通信も暗号化されません。',
        '暗号化はできますが、ポートの時間料金がかかり、回線の手配にも時間がかかります。1 日数百 MB の通信には割高です。',
        '正解。VPN 接続の時間料金だけで暗号化された接続を用意でき、既存のインターネット回線を使ってすぐに開通できます。',
        '接続はできますが、接続先の VPC は 1 つだけなので Transit Gateway は不要です。アタッチメントの時間料金とデータ処理料金が余分にかかります。'
      ],
      ref: { title: 'AWS Site-to-Site VPN とは', url: 'https://docs.aws.amazon.com/ja_jp/vpn/latest/s2svpn/VPC_VPN.html' }
    }
  ]
});
