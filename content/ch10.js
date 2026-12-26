SAA.register({
  id: 10,
  title: '高可用性と災害対策',
  summary: 'これまでの章のサービスを組み合わせて、可用性と復旧の要件を満たす設計を学びます。RTO・RPO から災害対策の戦略を選ぶ考え方、マルチ AZ とマルチリージョンの構成、AWS Backup、自動化と分散システムの設計パターンを扱います。',
  tasks: ['2.2', '1.3', '3.4', '4.1', '4.3'],
  sections: [
    {
      id: 's1',
      title: '高可用性・耐障害性・災害対策',
      html: `
<p>この章は、個別のサービスの機能ではなく、それらを<strong>組み合わせて可用性と復旧の要件を満たす設計</strong>を扱います。最初に、混同しやすい 3 つの言葉を区別します。備える障害の大きさと、許される中断の長さが違います。</p>
<table>
<thead><tr><th>用語</th><th>目指すこと</th><th>代表的な手段</th></tr></thead>
<tbody>
<tr><th><span class="k">高可用性</span>（HA）</th><td>一部が故障しても、短い時間でサービスを再開する。切り替えの間の短い中断は許容する</td><td>複数の AZ への冗長化と自動フェイルオーバー</td></tr>
<tr><th><span class="k">耐障害性</span>（フォールトトレランス）</th><td>故障が起きても、中断も性能の低下もなく動き続ける</td><td>故障分の余力を含めた容量を、複数の場所で常に動かしておく</td></tr>
<tr><th><span class="k">災害対策</span>（DR）</th><td>リージョン全体の障害やデータの破壊といった大規模な事象から、ワークロード全体を復旧する</td><td>別のリージョンへのバックアップや複製と、復旧の手順</td></tr>
</tbody>
</table>
<p>高可用性はワークロードを構成する<strong>部品の冗長化</strong>に注目し、災害対策は<strong>ワークロード全体の独立したコピー</strong>を別の場所に持つことに注目します。試験では、問題文が「AZ の障害でも継続」なら高可用性（マルチ AZ）、「リージョンの障害から復旧」「データを誤って削除した」なら災害対策の話だと読み分けます。</p>

<h3>高可用性だけではデータは守れない</h3>
<p>データを別の場所へ常に複製していれば、機器や AZ の故障には耐えられます。しかし、誤操作や不正なプログラムによる<strong>削除や破損も、そのまま複製先に伝わります</strong>。このため、複製とは別に、過去の特定の時点の状態へ戻せる<span class="k">ポイントインタイムのバックアップ</span>が必要です。「レプリケーションはバックアップの代わりにならない」という点は、この章を通じて何度も出てきます。</p>

<h3>可用性の指標</h3>
<p>可用性は、ある期間のうちワークロードが使える状態だった時間の割合で表します。「99.9%」のような数字は、<strong>1 年間に止まってよい時間の上限</strong>に置き換えると意味がつかめます。</p>
<table>
<thead><tr><th>可用性</th><th>1 年間に止まってよい時間</th><th>該当するシステムの例</th></tr></thead>
<tbody>
<tr><th>99%</th><td>3 日 15 時間</td><td>バッチ処理、データの抽出・変換</td></tr>
<tr><th>99.9%</th><td><span class="k">8 時間 45 分</span></td><td>社内向けのツール</td></tr>
<tr><th>99.95%</th><td>4 時間 22 分</td><td>オンラインの商取引、店舗の販売管理</td></tr>
<tr><th>99.99%</th><td><span class="k">52 分</span></td><td>動画配信、放送</td></tr>
<tr><th>99.999%</th><td>5 分</td><td>ATM の取引、通信</td></tr>
</tbody>
</table>
<p>年間 52 分しか止まれないシステムでは、人が障害に気づいて手作業で復旧していては間に合いません。目標が高くなるほど、<span class="k">自動での検知と切り替え</span>が前提になります。</p>

<h3>構成から可用性を見積もる</h3>
<p>あるコンポーネントが止まると呼び出し元も止まる関係を<strong>ハードな依存</strong>と呼びます。ハードな依存が直列につながると、全体の可用性はそれぞれの可用性の<span class="k">掛け算</span>になり、どの部品よりも低くなります。逆に、互いに独立した複数の系統に冗長化すると、全体が止まるのは<strong>すべての系統が同時に止まったとき</strong>だけになります。</p>
<figure class="fig"><svg viewBox="0 0 720 236" role="img" aria-label="可用性の見積もり方。可用性 99.9% の Web 層とデータベースが直列に依存すると、全体は 99.9% 掛ける 99.9% で約 99.8% に下がる。可用性 99.9% の系統を 2 つの AZ に冗長化すると、両方が同時に止まる 0.1% 掛ける 0.1% の分だけが残り、全体は 99.9999% になる">
  <text class="t-b" x="180" y="34" text-anchor="middle">直列の依存: 掛け算で下がる</text>
  <rect class="b-b" x="36" y="64" width="124" height="60" rx="6"/>
  <text class="t" x="98" y="90" text-anchor="middle">Web 層</text>
  <text class="t-b" x="98" y="112" text-anchor="middle">99.9%</text>
  <line class="ln" x1="164" y1="94" x2="196" y2="94" marker-end="url(#arr)"/>
  <rect class="b-p" x="200" y="64" width="124" height="60" rx="6"/>
  <text class="t" x="262" y="90" text-anchor="middle">データベース</text>
  <text class="t-b" x="262" y="112" text-anchor="middle">99.9%</text>
  <text class="t-b" x="180" y="166" text-anchor="middle">99.9% × 99.9% ≒ 99.8%</text>
  <text class="t-s" x="180" y="192" text-anchor="middle">どちらかが止まれば全体が止まる</text>
  <line class="ln-d" x1="360" y1="16" x2="360" y2="220"/>
  <text class="t-b" x="540" y="34" text-anchor="middle">冗長化: 同時故障の分だけ残る</text>
  <rect class="b-g" x="456" y="52" width="168" height="38" rx="6"/>
  <text class="t" x="540" y="76" text-anchor="middle">AZ-a の系統 99.9%</text>
  <rect class="b-g" x="456" y="98" width="168" height="38" rx="6"/>
  <text class="t" x="540" y="122" text-anchor="middle">AZ-c の系統 99.9%</text>
  <text class="t-b" x="540" y="166" text-anchor="middle">100% −（0.1% × 0.1%）= 99.9999%</text>
  <text class="t-s" x="540" y="192" text-anchor="middle">両方が同時に止まったときだけ全体が止まる</text>
</svg><figcaption>図10-1 直列の依存と冗長化による可用性の変化</figcaption></figure>
<p>ここから、可用性を高める方針が 2 つ導かれます。すべての層を冗長化して単一障害点をなくすことと、依存先が止まっても中核の機能は動き続けるようにしてハードな依存を減らすこと（最後の節で扱います）です。</p>

<h3>指標はビジネス要件から決める</h3>
<p>可用性の目標は、<strong>止まったときの事業への影響</strong>（失う売上や信用、法令上の義務）から決め、可用性、<span class="k">RTO</span>（どれだけ早く戻すか）、<span class="k">RPO</span>（どこまでのデータを失ってよいか）の形で定めます。必要以上に厳しい目標は、費用と複雑さを増やすだけです。達成度は、リクエストの成功率、エラー率、応答時間などの指標を監視して確かめます。</p>

<h3>単一障害点の見つけ方</h3>
<p><span class="k">単一障害点</span>は、利用者のリクエストが通る経路を端からたどると見つかります。DNS、ロードバランサー、サーバー、データベース、外部への出口の順に、「これが 1 つ止まったら」「この AZ が丸ごと止まったら」を問い、全体が止まる箇所を冗長化します。次の箇所は見落としやすいので注意します。</p>
<ul>
<li>1 つの AZ にしかない NAT ゲートウェイ（ほかの AZ のプライベートサブネットも外へ出られなくなる）</li>
<li>単一 AZ 配置のデータベース</li>
<li>インスタンスのローカルディスクに保存されたファイルやセッション情報</li>
<li>1 本だけの専用線や VPN 接続（第 3 章）</li>
<li>手作業でしか再構築できない環境</li>
</ul>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「AZ の障害でも継続」→ マルチ AZ（高可用性）。「リージョンの障害から復旧」→ マルチリージョン（災害対策）。</li>
<li>レプリケーションは削除や破損も複製する。誤削除やランサムウェアへの備えには、時点を指定して戻せるバックアップが必要。</li>
<li>直列の依存は可用性を下げ、冗長化は上げる。すべての層について「1 つ止まったら」「AZ が止まったら」を確認する。</li>
<li>可用性の目標・RTO・RPO はビジネス要件から決める。要件より厳しい構成は「最もコスト効率が高い」選択肢にならない。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'RTO と RPO',
      html: `
<p>災害対策の要件は、<strong>時間に関する 2 つの目標</strong>で表します。どちらも「障害が起きた時刻」を基準にしていて、RPO は過去へ、RTO は未来へ向かって測ります。</p>
<ul>
<li><span class="k">RTO（目標復旧時間）</span>: サービスが中断してから再開するまでに許される最大の時間。「どれだけ止まっていてよいか」を表します。</li>
<li><span class="k">RPO（目標復旧時点）</span>: 最後の復旧ポイント（バックアップや複製が済んだ時点）から障害発生までに許される最大の時間。「どれだけのデータを失ってよいか」を表します。</li>
</ul>
<figure class="fig"><svg viewBox="0 0 720 236" role="img" aria-label="RTO と RPO の関係を示す時間軸。最後の復旧ポイントから障害発生までの間隔が RPO で、失ってもよいデータの範囲を表す。障害発生からサービス再開までの間隔が RTO で、止まっていてもよい時間を表す">
  <text class="t-b" x="255" y="34" text-anchor="middle">RPO（目標復旧時点）</text>
  <text class="t-s" x="255" y="52" text-anchor="middle">失ってもよいデータの範囲</text>
  <line class="ln" x1="150" y1="68" x2="360" y2="68" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <text class="t-b" x="485" y="34" text-anchor="middle">RTO（目標復旧時間）</text>
  <text class="t-s" x="485" y="52" text-anchor="middle">止まっていてもよい時間</text>
  <line class="ln" x1="380" y1="68" x2="590" y2="68" marker-start="url(#arr)" marker-end="url(#arr)"/>
  <line class="ln-d" x1="140" y1="60" x2="140" y2="110"/>
  <line class="ln-d" x1="370" y1="60" x2="370" y2="110"/>
  <line class="ln-d" x1="600" y1="60" x2="600" y2="110"/>
  <line class="ln" x1="30" y1="120" x2="690" y2="120" marker-end="url(#arr)"/>
  <circle class="b-g" cx="140" cy="120" r="8"/>
  <circle class="b-r" cx="370" cy="120" r="8"/>
  <circle class="b-b" cx="600" cy="120" r="8"/>
  <text class="t" x="140" y="150" text-anchor="middle">最後の復旧ポイント</text>
  <text class="t-s" x="140" y="168" text-anchor="middle">（バックアップ・複製）</text>
  <text class="t" x="370" y="150" text-anchor="middle">障害発生</text>
  <text class="t" x="600" y="150" text-anchor="middle">サービス再開</text>
  <text class="t-s" x="690" y="106" text-anchor="end">時間</text>
  <text class="t" x="30" y="200">RPO を短くする: バックアップの頻度を上げる、継続的に複製する</text>
  <text class="t" x="30" y="222">RTO を短くする: 復旧先を事前に用意して動かしておく、切り替えを自動化する</text>
</svg><figcaption>図10-2 RTO と RPO</figcaption></figure>

<h3>RPO はデータの保護方法で決まる</h3>
<p>1 日 1 回のバックアップしかなければ、障害の直前にバックアップが終わっていない限り、最大で <span class="k">24 時間分</span>のデータを失います。RPO を短くするには、バックアップの間隔を詰めるか、変更を継続的に別の場所へ送ります。</p>
<table>
<thead><tr><th>求められる RPO</th><th>データの保護方法</th></tr></thead>
<tbody>
<tr><th>1 日〜数時間</th><td>定期的なスナップショットやバックアップを取得し、別のリージョンへコピーする</td></tr>
<tr><th>数分</th><td>トランザクションログを継続的に保存する<span class="k">ポイントインタイムリカバリ（PITR）</span>を使う</td></tr>
<tr><th>数秒</th><td>別のリージョンへ<span class="k">非同期レプリケーション</span>で継続的に複製する（Aurora Global Database、S3 クロスリージョンレプリケーションなど）</td></tr>
<tr><th>ゼロ</th><td>書き込みの完了前に複数の場所へ保存する<span class="k">同期レプリケーション</span>を使う（RDS マルチ AZ など、主に同じリージョンの AZ 間）</td></tr>
</tbody>
</table>

<h3>RTO は復旧先の準備の度合いで決まる</h3>
<p>復旧にかかる時間は、障害の検知、切り替えの判断、復旧先の環境の用意、データの復元、トラフィックの切り替えの合計です。復旧先に何もなければ、環境の構築とデータの復元から始めるので時間がかかります。あらかじめ環境を作って動かしておくほど RTO は短くなりますが、<strong>平常時の費用は増えます</strong>。この釣り合いを段階的に整理したものが、次の節の 4 つの戦略です。</p>

<h3>問題文の読み方</h3>
<p>問題文では、RTO や RPO という言葉を使わずに要件が書かれることもあります。「失われるデータは最大 15 分まで」は RPO、「1 時間以内にサービスを再開する」は RTO です。現在の構成がどちらの目標を満たしていないのかを見極めてから、選択肢を読みます。<strong>バックアップの頻度を上げても RTO は縮まらず、復旧先のサーバーを増やしても RPO は縮まりません</strong>。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>RTO は「止まっていてよい時間」、RPO は「失ってよいデータの時間幅」。</li>
<li>RPO を満たせない → バックアップの間隔を短くする、または継続的なレプリケーションに変える。</li>
<li>RTO を満たせない → 復旧先の環境を事前に用意する、Infrastructure as Code と自動化で復旧作業を短くする。</li>
<li>RTO と RPO が緩いほど安い戦略を選べる。要件を満たす中で最も安いものが正解になる。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: '災害対策の 4 つの戦略',
      html: `
<p>AWS は、別のリージョンを復旧先とする災害対策を、<strong>復旧先に平常時から何を用意しておくか</strong>によって 4 つの戦略に整理しています。右へ行くほど RTO と RPO は短くなり、費用と複雑さは増えます。</p>
<figure class="fig"><svg viewBox="0 0 720 296" role="img" aria-label="災害対策の 4 つの戦略の比較。バックアップ＆リストアは DR 側にバックアップだけを置き、サーバーは復旧時に構築する。RPO は時間単位、RTO は 24 時間以内。パイロットライトはデータを常時複製し、サーバーは復旧時に起動する。RPO は分単位、RTO は数十分。ウォームスタンバイはデータを常時複製し、縮小した構成で稼働させる。RPO は秒単位、RTO は分単位。マルチサイト アクティブ／アクティブはデータを常時複製し、フル容量で稼働させる。RPO も RTO もほぼ 0。右へ行くほど RTO と RPO は短くなり、コストと複雑さは増える">
  <rect class="b" x="19" y="14" width="166" height="50" rx="6"/>
  <text class="t-b" x="102" y="35" text-anchor="middle">バックアップ</text>
  <text class="t-b" x="102" y="54" text-anchor="middle">＆リストア</text>
  <rect class="b-b" x="191" y="14" width="166" height="50" rx="6"/>
  <text class="t-b" x="274" y="44" text-anchor="middle">パイロットライト</text>
  <rect class="b-o" x="363" y="14" width="166" height="50" rx="6"/>
  <text class="t-b" x="446" y="44" text-anchor="middle">ウォームスタンバイ</text>
  <rect class="b-p" x="535" y="14" width="166" height="50" rx="6"/>
  <text class="t-b" x="618" y="35" text-anchor="middle">マルチサイト</text>
  <text class="t" x="618" y="54" text-anchor="middle">アクティブ/アクティブ</text>

  <rect class="b" x="19" y="74" width="166" height="52" rx="6"/>
  <text class="t-s" x="102" y="94" text-anchor="middle">DR 側のデータ</text>
  <text class="t" x="102" y="114" text-anchor="middle">バックアップのみ</text>
  <rect class="b-g" x="191" y="74" width="166" height="52" rx="6"/>
  <text class="t-s" x="274" y="94" text-anchor="middle">DR 側のデータ</text>
  <text class="t" x="274" y="114" text-anchor="middle">常時レプリケーション</text>
  <rect class="b-g" x="363" y="74" width="166" height="52" rx="6"/>
  <text class="t-s" x="446" y="94" text-anchor="middle">DR 側のデータ</text>
  <text class="t" x="446" y="114" text-anchor="middle">常時レプリケーション</text>
  <rect class="b-g" x="535" y="74" width="166" height="52" rx="6"/>
  <text class="t-s" x="618" y="94" text-anchor="middle">DR 側のデータ</text>
  <text class="t" x="618" y="114" text-anchor="middle">常時レプリケーション</text>

  <rect class="b" x="19" y="134" width="166" height="52" rx="6"/>
  <text class="t-s" x="102" y="154" text-anchor="middle">DR 側のサーバー</text>
  <text class="t" x="102" y="174" text-anchor="middle">なし（復旧時に構築）</text>
  <rect class="b" x="191" y="134" width="166" height="52" rx="6"/>
  <text class="t-s" x="274" y="154" text-anchor="middle">DR 側のサーバー</text>
  <text class="t" x="274" y="174" text-anchor="middle">停止（復旧時に起動）</text>
  <rect class="b-b" x="363" y="134" width="166" height="52" rx="6"/>
  <text class="t-s" x="446" y="154" text-anchor="middle">DR 側のサーバー</text>
  <text class="t" x="446" y="174" text-anchor="middle">縮小した構成で稼働</text>
  <rect class="b-b" x="535" y="134" width="166" height="52" rx="6"/>
  <text class="t-s" x="618" y="154" text-anchor="middle">DR 側のサーバー</text>
  <text class="t" x="618" y="174" text-anchor="middle">フル容量で稼働</text>

  <text class="t" x="102" y="212" text-anchor="middle">RPO: 時間単位</text>
  <text class="t" x="102" y="232" text-anchor="middle">RTO: 24 時間以内</text>
  <text class="t" x="274" y="212" text-anchor="middle">RPO: 分単位</text>
  <text class="t" x="274" y="232" text-anchor="middle">RTO: 数十分</text>
  <text class="t" x="446" y="212" text-anchor="middle">RPO: 秒単位</text>
  <text class="t" x="446" y="232" text-anchor="middle">RTO: 分単位</text>
  <text class="t" x="618" y="212" text-anchor="middle">RPO: ほぼ 0</text>
  <text class="t" x="618" y="232" text-anchor="middle">RTO: ほぼ 0</text>
  <line class="ln" x1="19" y1="254" x2="699" y2="254" marker-end="url(#arr)"/>
  <text class="t" x="360" y="280" text-anchor="middle">右へ行くほど RTO・RPO は短くなり、コストと複雑さは増える</text>
</svg><figcaption>図10-3 災害対策の 4 つの戦略</figcaption></figure>
<table>
<thead><tr><th>戦略</th><th>復旧先に平常時からあるもの</th><th>復旧時に行うこと</th><th>RPO／RTO の目安</th></tr></thead>
<tbody>
<tr><th><span class="k">バックアップ＆リストア</span></th><td>データのバックアップ、AMI、インフラを定義したテンプレート</td><td>インフラを構築し、アプリケーションをデプロイし、データを復元する</td><td>時間単位／<span class="k">24 時間以内</span></td></tr>
<tr><th><span class="k">パイロットライト</span></th><td>常時複製されている稼働中のデータベースやストレージ、ネットワークなどの中核のインフラ</td><td>アプリケーションサーバーを起動し、本番の規模までスケールアウトする</td><td>分単位／<span class="k">数十分</span></td></tr>
<tr><th><span class="k">ウォームスタンバイ</span></th><td>縮小した規模で、全機能が稼働している環境</td><td>本番の規模までスケールアウトする</td><td>秒単位／<span class="k">分単位</span></td></tr>
<tr><th><span class="k">マルチサイト アクティブ／アクティブ</span></th><td>本番と同じ環境。すべてのリージョンが平常時からリクエストを処理する</td><td>障害のあるリージョンへのトラフィックを止める（切り替え作業は不要）</td><td>ほぼゼロ／ほぼゼロ</td></tr>
</tbody>
</table>

<h3>戦略ごとの補足</h3>
<ul>
<li><strong>バックアップ＆リストア</strong>: 平常時にかかるのはバックアップの保管料だけなので<strong>最も安く</strong>、データの破損や誤削除への備えにもなります。復旧を速く確実にするために、インフラは AWS CloudFormation のテンプレートで管理し、EC2 の AMI も復旧先のリージョンへコピーしておきます。</li>
<li><strong>パイロットライト</strong>: 種火だけを灯しておく戦略です。データは復旧先へ<strong>常に複製</strong>し、中核のインフラも用意しますが、アプリケーションサーバーは<span class="k">起動していません</span>。常時動かすサーバーがない分だけ、ウォームスタンバイより安くなります。</li>
<li><strong>ウォームスタンバイ</strong>: 復旧先は切り替えた直後からリクエストを処理でき、その後 Auto Scaling で本番の規模まで増やします。本番と同じ容量まで常時動かしておく形は<span class="k">ホットスタンバイ</span>と呼ばれます。</li>
<li><strong>マルチサイト アクティブ／アクティブ</strong>: 障害時は残りのリージョンへトラフィックを寄せるだけです。費用と複雑さは最大で、複数のリージョンで同じデータに書き込んだときの整合性の扱いも設計しなければなりません。</li>
</ul>
<div class="note"><h4>パイロットライトとウォームスタンバイの違い</h4>
<p>決め手は、復旧先が<strong>追加の作業なしにリクエストを処理できるか</strong>です。パイロットライトはサーバーを起動しないと処理できません。ウォームスタンバイは（処理能力は低いものの）すぐに処理でき、必要なのはスケールアウトだけです。</p></div>

<h3>どの戦略でも必要なこと</h3>
<p>複製だけの構成では破損や削除が復旧先にも伝わるので、アクティブ／アクティブであっても<strong>時点を指定できるバックアップ</strong>は必要です。また、切り替えの手順は自動化し、<strong>定期的に訓練</strong>して、実際にかかった復旧時間を RTO と比べます。</p>
<div class="note"><h4>オンプレミスのサーバーを AWS へ複製する</h4>
<p>AWS Elastic Disaster Recovery は、オンプレミスや EC2 のサーバーをブロックレベルで継続的に AWS へ複製し、災害時に復旧用のインスタンスを起動するサービスです。考え方はパイロットライトにあたります。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>RTO・RPO が時間単位でよく、費用を最小にしたい → バックアップ＆リストア（バックアップを別リージョンへコピーし、CloudFormation で再構築）。</li>
<li>データは常に複製しておきたいが、平常時の費用は抑えたい。RTO は数十分 → パイロットライト。</li>
<li>切り替え直後からリクエストを処理したい。RTO は数分 → ウォームスタンバイ。</li>
<li>停止もデータ損失もほぼ許されない、複数のリージョンで同時に処理する → マルチサイト アクティブ／アクティブ。</li>
<li>「復旧先でサーバーが動いているか」がパイロットライトとウォームスタンバイを分ける。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'マルチ AZ で単一障害点をなくす',
      html: `
<p>高可用性の基本は、<strong>すべての層を複数の AZ に冗長化し、異常を検知して自動で切り替える</strong>ことです。ここでは層ごとの実現方法をまとめます。各サービスの詳しい機能は、それぞれの章で扱います。</p>
<table>
<thead><tr><th>層</th><th>マルチ AZ の実現方法</th><th>障害時の動き</th></tr></thead>
<tbody>
<tr><th>Web・アプリケーション</th><td><span class="k">Elastic Load Balancing</span> と、複数の AZ にまたがる Auto Scaling グループ（第 4 章）</td><td>ヘルスチェックに失敗したインスタンスへの振り分けを止め、代わりのインスタンスを起動する</td></tr>
<tr><th>リレーショナルデータベース</th><td><span class="k">RDS マルチ AZ 配置</span>（第 6 章）</td><td>別の AZ のスタンバイへ自動でフェイルオーバーする。通常 60〜120 秒で、接続先のエンドポイントは変わらない</td></tr>
<tr><th>Aurora</th><td>複数の AZ にまたがる <span class="k">6 つ</span>のストレージノードへデータを同期的に複製。別の AZ に Aurora レプリカを置く</td><td>レプリカがプライマリに昇格する。クラスターエンドポイントが常に現在のプライマリを指す</td></tr>
<tr><th>共有ファイル</th><td><span class="k">Amazon EFS</span>（リージョナル）。データを複数の AZ に冗長に保存し、各 AZ のマウントターゲットから接続する（第 5 章）</td><td>ほかの AZ のインスタンスから引き続き読み書きできる</td></tr>
<tr><th>アウトバウンド通信</th><td>従来型（ゾーン型）の NAT ゲートウェイを <span class="k">AZ ごとに</span>作成し、各 AZ のプライベートサブネットのルートを同じ AZ の NAT ゲートウェイへ向ける。リージョナル NAT ゲートウェイなら、1 つがワークロードのある AZ へ自動的に広がる（第 3 章）</td><td>ある AZ が止まっても、ほかの AZ の通信は影響を受けない</td></tr>
<tr><th>オブジェクト・キュー・NoSQL</th><td>S3、SQS、DynamoDB、Lambda などのリージョンサービス</td><td>最初から複数の AZ で動いているので、利用者の設定は不要</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 340" role="img" aria-label="マルチ AZ の 3 層構成。Application Load Balancer が 2 つの AZ の EC2 インスタンスへ振り分ける。NAT ゲートウェイは AZ ごとに配置する。RDS は一方の AZ にプライマリ、もう一方の AZ にスタンバイを置き、同期レプリケーションを行う。Amazon EFS と、S3、DynamoDB、SQS は複数の AZ にまたがって動く">
  <rect class="zone" x="14" y="14" width="692" height="312" rx="10"/>
  <text class="t-b" x="30" y="42">リージョン（VPC）</text>
  <rect class="b-b" x="240" y="26" width="240" height="40" rx="6"/>
  <text class="t" x="360" y="51" text-anchor="middle">Application Load Balancer</text>
  <rect class="zone" x="30" y="84" width="322" height="172" rx="8"/>
  <text class="t-b" x="46" y="108">AZ-a</text>
  <rect class="zone" x="368" y="84" width="322" height="172" rx="8"/>
  <text class="t-b" x="384" y="108">AZ-c</text>
  <line class="ln" x1="310" y1="66" x2="140" y2="116" marker-end="url(#arr)"/>
  <line class="ln" x1="410" y1="66" x2="470" y2="116" marker-end="url(#arr)"/>
  <rect class="b-b" x="46" y="118" width="150" height="40" rx="6"/>
  <text class="t" x="121" y="143" text-anchor="middle">EC2 インスタンス</text>
  <rect class="b-o" x="206" y="118" width="132" height="40" rx="6"/>
  <text class="t" x="272" y="143" text-anchor="middle">NAT ゲートウェイ</text>
  <text class="t-s" x="272" y="174" text-anchor="middle">AZ ごとに配置</text>
  <rect class="b-b" x="384" y="118" width="150" height="40" rx="6"/>
  <text class="t" x="459" y="143" text-anchor="middle">EC2 インスタンス</text>
  <rect class="b-o" x="544" y="118" width="132" height="40" rx="6"/>
  <text class="t" x="610" y="143" text-anchor="middle">NAT ゲートウェイ</text>
  <text class="t-s" x="610" y="174" text-anchor="middle">AZ ごとに配置</text>
  <rect class="b-p" x="46" y="196" width="150" height="40" rx="6"/>
  <text class="t" x="121" y="221" text-anchor="middle">RDS プライマリ</text>
  <rect class="b-p" x="384" y="196" width="150" height="40" rx="6"/>
  <text class="t" x="459" y="221" text-anchor="middle">RDS スタンバイ</text>
  <line class="ln" x1="198" y1="216" x2="380" y2="216" marker-end="url(#arr)"/>
  <text class="t-s" x="275" y="206" text-anchor="middle">同期レプリケーション</text>
  <rect class="b-g" x="30" y="270" width="322" height="40" rx="6"/>
  <text class="t" x="191" y="295" text-anchor="middle">Amazon EFS（複数 AZ に冗長化）</text>
  <rect class="b-g" x="368" y="270" width="322" height="40" rx="6"/>
  <text class="t" x="529" y="295" text-anchor="middle">S3・DynamoDB・SQS（最初から複数 AZ）</text>
</svg><figcaption>図10-4 層ごとに複数の AZ へ冗長化した構成</figcaption></figure>

<h3>静的安定性: 障害が起きてから増やさない</h3>
<p>AZ の障害の最中に、残りの AZ で新しいインスタンスを希望どおり起動できるとは限りません。そこで、<strong>1 つの AZ を失っても足りる台数を、あらかじめ各 AZ に配置しておく</strong>設計が推奨されます。障害の前後でシステムのふるまいを変えずに済むこの性質を<span class="k">静的安定性</span>と呼びます。</p>
<p>たとえばピーク時に 6 台が必要なワークロードを 3 つの AZ で動かすなら、各 AZ に <span class="k">3 台</span>ずつ、合計 9 台を配置します。1 つの AZ を失っても 6 台が残ります。2 つの AZ で同じことをするには各 AZ に 6 台、合計 12 台が必要なので、AZ の数が多いほど余分に持つ容量は少なくて済みます。</p>

<p>なお、マルチ AZ 配置は可用性のための仕組みです。誤って削除したデータはスタンバイからも消えるので、<strong>可用性には冗長化、データの復旧にはバックアップ</strong>と、両方を用意します。</p>

<h3>アプリケーションを変更できないシステムの信頼性を高める</h3>
<p>パッケージ製品や古い社内システムのようにソースコードを変更できないアプリケーションでも、<strong>外側のインフラを置き換える</strong>ことで信頼性を高められます。</p>
<table>
<thead><tr><th>課題</th><th>コードを変更せずにできる対策</th></tr></thead>
<tbody>
<tr><th>サーバーが 1 台しかない</th><td>AMI を作成し、ロードバランサーと複数 AZ の <span class="k">Auto Scaling グループ</span>の構成にする。複数台で動かせない場合は、最小・最大とも 1 台のグループにして、故障時に自動で作り直させる</td></tr>
<tr><th>ファイルをローカルディスクに保存している</th><td>保存先のディレクトリに <span class="k">EFS</span> をマウントする。NFS の共有ファイルシステムなので、アプリケーションからは通常のディレクトリに見える（S3 に置き換えるにはコードの書き換えが必要）</td></tr>
<tr><th>データベースが単一 AZ にある</th><td>RDS の<span class="k">マルチ AZ 配置</span>に変更する。フェイルオーバーしてもエンドポイントは同じなので、接続先の設定は変えなくてよい</td></tr>
<tr><th>フェイルオーバーのたびに接続エラーが長引く、接続数が上限に達する</th><td><span class="k">RDS Proxy</span> を間に置く。接続をプールして共有し、フェイルオーバー時もアプリケーションからの接続を保ったまま新しいプライマリへつなぐ。接続先をプロキシのエンドポイントに変えるだけで使える</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>Web 層は ELB＋複数 AZ の Auto Scaling、データベースは RDS マルチ AZ または Aurora、共有ファイルは EFS、NAT ゲートウェイは AZ ごと。</li>
<li>「AZ を 1 つ失っても、新しいインスタンスの起動に頼らずに処理できる」→ 失った後に必要な台数が残るよう、各 AZ に余力を持たせて配置する。</li>
<li>マルチ AZ は可用性の仕組み。誤削除からの復旧にはバックアップが必要。</li>
<li>「アプリケーションの変更なしで」→ ELB＋Auto Scaling、EFS、RDS マルチ AZ、RDS Proxy。S3 や DynamoDB へ保存先を変える選択肢はコードの変更が必要になる。</li>
<li>データベースのフェイルオーバー時の接続断を小さくしたい、接続数を抑えたい → RDS Proxy。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'マルチリージョンの構成要素',
      html: `
<p>リージョン全体の障害に備える構成は、<strong>トラフィックを切り替える仕組み</strong>と、<strong>データをリージョン間で運ぶ仕組み</strong>の組み合わせでできています。それぞれの部品と選び方を整理します。</p>

<h3>トラフィックを切り替える</h3>
<p><span class="k">Amazon Route 53</span> は、ヘルスチェックの結果に応じて DNS の応答を変えることで、トラフィックを正常なリージョンへ向けます。平常時は片方だけを使う<strong>アクティブ／パッシブ</strong>構成には<span class="k">フェイルオーバールーティング</span>を使い、プライマリのレコードにヘルスチェックを関連付けます。プライマリが異常と判定されると、セカンダリのレコードを応答します。ロードバランサーなどを指すエイリアスレコードでは、ヘルスチェックを作る代わりに「ターゲットのヘルスを評価」を有効にします。</p>
<p>複数のリージョンを同時に使う<strong>アクティブ／アクティブ</strong>構成には、加重やレイテンシーなどのルーティングポリシーにヘルスチェックを組み合わせ、異常なリージョンを応答から外します（第 7 章）。</p>
<p><span class="k">AWS Global Accelerator</span> は、DNS ではなく<strong>固定の IP アドレス</strong>でトラフィックを切り替えます。2 つの静的なエニーキャスト IP アドレスが入口になり、利用者に近いエッジロケーションから AWS のネットワークに入って、正常なリージョンのエンドポイント（ALB、NLB、EC2 インスタンス、Elastic IP アドレス）へ届きます。</p>
<table>
<thead><tr><th>比較</th><th>Route 53</th><th>Global Accelerator</th></tr></thead>
<tbody>
<tr><th>切り替えの仕組み</th><td>DNS の応答を変える</td><td>同じ IP アドレスのまま、届け先のエンドポイントを変える</td></tr>
<tr><th>切り替えの速さ</th><td>レコードの TTL と、利用者側の <span class="k">DNS キャッシュ</span>に左右される</td><td>DNS キャッシュの影響を受けない</td></tr>
<tr><th>入口のアドレス</th><td>ドメイン名</td><td><span class="k">2 つの静的 IP アドレス</span>（ファイアウォールの許可リストに登録しやすい）</td></tr>
<tr><th>通信経路と対象</th><td>名前解決だけを担い、通信そのものには関与しない</td><td>AWS のバックボーンを通るので遅延が安定する。TCP と UDP に対応する</td></tr>
</tbody>
</table>

<h3>データをリージョン間で運ぶ</h3>
<table>
<thead><tr><th>手段</th><th>特徴</th></tr></thead>
<tbody>
<tr><th><span class="k">Aurora Global Database</span></th><td>1 つのプライマリリージョンで書き込み、セカンダリリージョンは読み取り専用。専用のインフラによる非同期の複製で、遅延は通常 <span class="k">1 秒未満</span>。障害時にセカンダリを昇格させる（RPO は通常秒単位、RTO は分単位）</td></tr>
<tr><th>RDS のクロスリージョンリードレプリカ</th><td>別のリージョンに非同期のリードレプリカを置く。障害時は手動で昇格させ、独立した DB インスタンスにする</td></tr>
<tr><th><span class="k">DynamoDB グローバルテーブル</span></th><td>マルチアクティブ。<strong>どのリージョンのレプリカでも読み書きできる</strong>。既定では非同期に複製し、同じ項目への同時更新は「最後の書き込みが勝つ」方式で解決する</td></tr>
<tr><th><span class="k">S3 クロスリージョンレプリケーション（CRR）</span></th><td>オブジェクトを別のリージョンのバケットへ非同期に複製する。複製元と複製先の両方で<span class="k">バージョニング</span>の有効化が必要。既定では削除マーカーは複製されない</td></tr>
<tr><th>EBS スナップショット・AMI のリージョン間コピー</th><td>スナップショットも AMI もリージョンごとのリソース。復旧先のリージョンでインスタンスを起動するには、<span class="k">事前にコピー</span>しておく</td></tr>
</tbody>
</table>
<p>リレーショナルデータベースで「RPO 数秒、数分で復旧」とあれば Aurora Global Database、「複数のリージョンで同時に書き込む」とあれば DynamoDB グローバルテーブルが候補になります。Aurora Global Database で書き込めるのはプライマリリージョンだけである点が決め手です。各サービスの詳細は第 5 章と第 6 章で扱います。</p>
<figure class="fig"><svg viewBox="0 0 720 346" role="img" aria-label="マルチリージョンのウォームスタンバイ構成。Amazon Route 53 のフェイルオーバールーティングが、通常時はプライマリリージョン（東京）へ、障害時は DR リージョン（大阪）へトラフィックを向ける。東京では ALB と Auto Scaling が本番と同じ容量で、大阪では縮小した構成で稼働する。Aurora Global Database と S3 クロスリージョンレプリケーションが、東京から大阪へデータを非同期に複製する">
  <rect class="b-o" x="250" y="14" width="220" height="50" rx="6"/>
  <text class="t-b" x="360" y="36" text-anchor="middle">Amazon Route 53</text>
  <text class="t-s" x="360" y="54" text-anchor="middle">フェイルオーバールーティング</text>
  <text class="t-s" x="484" y="34">ヘルスチェックでプライマリを監視し、</text>
  <text class="t-s" x="484" y="50">異常時はセカンダリを応答する</text>
  <line class="ln" x1="300" y1="64" x2="250" y2="134" marker-end="url(#arr)"/>
  <text class="t-s" x="266" y="88" text-anchor="end">通常時はこちらへ</text>
  <line class="ln-d" x1="420" y1="64" x2="470" y2="134" marker-end="url(#arr)"/>
  <text class="t-s" x="454" y="88">障害時はこちらへ</text>
  <rect class="zone" x="14" y="104" width="272" height="228" rx="10"/>
  <text class="t-b" x="26" y="126">プライマリリージョン（東京）</text>
  <rect class="zone" x="434" y="104" width="272" height="228" rx="10"/>
  <text class="t-b" x="694" y="126" text-anchor="end">DR リージョン（大阪）</text>
  <rect class="b-b" x="26" y="136" width="248" height="52" rx="6"/>
  <text class="t" x="150" y="158" text-anchor="middle">ALB＋Auto Scaling</text>
  <text class="t-s" x="150" y="176" text-anchor="middle">本番と同じ容量で稼働</text>
  <rect class="b-b" x="446" y="136" width="248" height="52" rx="6"/>
  <text class="t" x="570" y="158" text-anchor="middle">ALB＋Auto Scaling</text>
  <text class="t-s" x="570" y="176" text-anchor="middle">縮小した構成で稼働</text>
  <rect class="b-p" x="26" y="200" width="248" height="52" rx="6"/>
  <text class="t" x="150" y="222" text-anchor="middle">Aurora Global Database</text>
  <text class="t-s" x="150" y="240" text-anchor="middle">プライマリ（読み書き）</text>
  <rect class="b-p" x="446" y="200" width="248" height="52" rx="6"/>
  <text class="t" x="570" y="222" text-anchor="middle">Aurora Global Database</text>
  <text class="t-s" x="570" y="240" text-anchor="middle">セカンダリ（読み取り専用）</text>
  <line class="ln" x1="276" y1="226" x2="442" y2="226" marker-end="url(#arr)"/>
  <text class="t-s" x="360" y="216" text-anchor="middle">非同期で複製</text>
  <text class="t-s" x="360" y="244" text-anchor="middle">（通常 1 秒未満の遅延）</text>
  <rect class="b-g" x="26" y="264" width="248" height="52" rx="6"/>
  <text class="t" x="150" y="286" text-anchor="middle">Amazon S3 バケット</text>
  <text class="t-s" x="150" y="304" text-anchor="middle">バージョニング有効</text>
  <rect class="b-g" x="446" y="264" width="248" height="52" rx="6"/>
  <text class="t" x="570" y="286" text-anchor="middle">Amazon S3 バケット</text>
  <text class="t-s" x="570" y="304" text-anchor="middle">バージョニング有効</text>
  <line class="ln" x1="276" y1="290" x2="442" y2="290" marker-end="url(#arr)"/>
  <text class="t-s" x="360" y="280" text-anchor="middle">クロスリージョン</text>
  <text class="t-s" x="360" y="308" text-anchor="middle">レプリケーション</text>
</svg><figcaption>図10-5 Route 53 とデータの複製を組み合わせたウォームスタンバイ構成</figcaption></figure>

<h3>暗号化されたスナップショットをリージョン間でコピーする</h3>
<p>AWS KMS のキーは<span class="k">リージョン固有</span>で、あるリージョンのキーを別のリージョンで使うことはできません。このため、暗号化されたスナップショットを別のリージョンへコピーするときは、<strong>コピー先のリージョンにある KMS キーを指定</strong>します。暗号化された DB インスタンスのスナップショットは必ず暗号化されていて、暗号化を外してコピーすることはできません。</p>

<h3>スタンバイ環境のサービスクォータ</h3>
<p><span class="k">サービスクォータ</span>は、アカウントで作成できるリソースの数や API の呼び出し頻度の上限で、多くは<span class="k">リージョンごと</span>に別々に管理されます。本番のリージョンで引き上げてきたクォータも、スタンバイのリージョンでは既定値のままになりがちです。この状態でフェイルオーバーすると、スケールアウトの途中で上限に達し、インスタンスを起動できなくなります。</p>
<p>対策は、復旧先のリージョンのクォータを、<strong>本番の全負荷を引き受けられる値まで事前に引き上げておく</strong>ことです。申請は Service Quotas から行い、承認には時間がかかることがあるので、災害が起きてからでは間に合いません。EC2 のオンデマンドインスタンスのクォータは、台数ではなく実行中の <span class="k">vCPU 数</span>で管理されます。API の呼び出しが上限を超えた場合は、リクエストが<strong>スロットリング</strong>（拒否）されます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>平常時は片方のリージョンだけを使い、異常時に自動で切り替える → Route 53 のフェイルオーバールーティング＋ヘルスチェック。</li>
<li>固定の IP アドレスが必要、DNS キャッシュに左右されずに切り替えたい、TCP／UDP の通信を AWS のネットワークで運びたい → Global Accelerator。</li>
<li>複数のリージョンで読み書きする → DynamoDB グローバルテーブル。リレーショナルで RPO 数秒の複製 → Aurora Global Database（書き込みはプライマリリージョンのみ）。</li>
<li>S3 のレプリケーションには両方のバケットでバージョニングが必要。</li>
<li>暗号化されたスナップショットを別リージョンへコピーする → コピー先リージョンの KMS キーを指定する。</li>
<li>フェイルオーバー後にスケールアウトできない → 復旧先リージョンのサービスクォータを事前に引き上げておく。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'データの保護と AWS Backup',
      html: `
<p>データを失わないための手段は、<strong>レプリケーション、バックアップ、バージョニング</strong>の 3 つに分けられます。守れるものが違うので、どれか 1 つで済ませるのではなく、組み合わせて使います。</p>
<table>
<thead><tr><th>手段</th><th>守れるもの</th><th>守れないもの</th></tr></thead>
<tbody>
<tr><th><span class="k">レプリケーション</span></th><td>機器、AZ、リージョンの障害。複製先にほぼ最新のデータがあるので、RPO が短い</td><td>誤削除や破損。変更がそのまま複製先に伝わる</td></tr>
<tr><th><span class="k">バックアップ</span></th><td>誤削除、破損、ランサムウェア。過去の時点の状態へ戻せる</td><td>最後のバックアップより後の変更。復元に時間がかかる</td></tr>
<tr><th>バージョニング（S3）</th><td>オブジェクトの上書きと削除。以前のバージョンを取り出せる</td><td>バケットやリージョンそのものの障害（レプリケーションと併用する）</td></tr>
</tbody>
</table>

<h3>AWS Backup でバックアップを一元管理する</h3>
<p><span class="k">AWS Backup</span> は、複数の AWS サービスのバックアップを<strong>1 か所でポリシーとして管理・自動化</strong>するフルマネージドサービスです。サービスごとにスクリプトを書いて運用する必要がなくなります。EC2、EBS、S3、RDS、Aurora、DynamoDB、EFS、FSx、Storage Gateway などに対応しています。</p>
<dl>
<dt><span class="k">バックアッププラン</span></dt>
<dd>「いつ、どのくらいの頻度で取得し、どれだけ保持し、どこへコピーするか」を定めたポリシーです。定期的なバックアップは最短で 1 時間ごとに取得でき、一定期間が過ぎたバックアップを低コストのコールドストレージへ移すライフサイクルも設定できます。対応するリソースでは、継続的バックアップによって最大 <span class="k">35 日</span>前までの任意の時点へ戻せます。</dd>
<dt>リソースの割り当て</dt>
<dd>プランの対象は、リソースを個別に指定するほか、<span class="k">タグ</span>で指定できます。「backup=daily のタグが付いたリソースすべて」のように指定しておけば、後から作られたリソースもタグを付けるだけで自動的に対象になります。</dd>
<dt><span class="k">バックアップボールト</span></dt>
<dd>バックアップ（復旧ポイント）を保管する入れ物です。作成時に暗号化に使う KMS キーを指定し、アクセスポリシーで操作できる人を制限できます。</dd>
</dl>
<figure class="fig"><svg viewBox="0 0 720 292" role="img" aria-label="AWS Backup の仕組み。本番アカウントの東京リージョンで、タグで選択した EC2、EBS、RDS、Aurora、DynamoDB、EFS、S3、FSx のリソースを、バックアッププランに従ってバックアップボールトへ保存する。ボールトは KMS キーで暗号化され、Vault Lock で削除を防止する。バックアップは別リージョンのボールトと、別アカウントのボールトへコピーできる">
  <rect class="zone" x="14" y="14" width="462" height="264" rx="10"/>
  <text class="t-b" x="28" y="38">本番アカウント（東京リージョン）</text>
  <rect class="b-b" x="28" y="56" width="140" height="34" rx="6"/>
  <text class="t" x="98" y="78" text-anchor="middle">EC2・EBS</text>
  <rect class="b-p" x="28" y="98" width="140" height="34" rx="6"/>
  <text class="t" x="98" y="120" text-anchor="middle">RDS・Aurora</text>
  <rect class="b-p" x="28" y="140" width="140" height="34" rx="6"/>
  <text class="t" x="98" y="162" text-anchor="middle">DynamoDB</text>
  <rect class="b-g" x="28" y="182" width="140" height="34" rx="6"/>
  <text class="t" x="98" y="204" text-anchor="middle">EFS・S3・FSx</text>
  <text class="t-s" x="28" y="240">タグで対象を選択</text>
  <text class="t-s" x="28" y="256">（例: backup=daily）</text>
  <line class="ln" x1="170" y1="136" x2="198" y2="136" marker-end="url(#arr)"/>
  <rect class="b-o" x="202" y="96" width="116" height="80" rx="6"/>
  <text class="t-b" x="260" y="131" text-anchor="middle">バックアップ</text>
  <text class="t-b" x="260" y="151" text-anchor="middle">プラン</text>
  <text class="t-s" x="260" y="196" text-anchor="middle">頻度・保持期間・</text>
  <text class="t-s" x="260" y="212" text-anchor="middle">コピー先を定義</text>
  <line class="ln" x1="320" y1="136" x2="344" y2="136" marker-end="url(#arr)"/>
  <rect class="b-o" x="348" y="96" width="116" height="80" rx="6"/>
  <text class="t-b" x="406" y="131" text-anchor="middle">バックアップ</text>
  <text class="t-b" x="406" y="151" text-anchor="middle">ボールト</text>
  <text class="t-s" x="406" y="196" text-anchor="middle">KMS キーで暗号化</text>
  <text class="t-s" x="406" y="212" text-anchor="middle">Vault Lock で削除防止</text>
  <rect class="zone" x="530" y="14" width="176" height="124" rx="10"/>
  <text class="t-b" x="618" y="38" text-anchor="middle">別リージョンへコピー</text>
  <rect class="b-g" x="548" y="56" width="140" height="64" rx="6"/>
  <text class="t" x="618" y="84" text-anchor="middle">バックアップ</text>
  <text class="t" x="618" y="104" text-anchor="middle">ボールト（大阪）</text>
  <rect class="zone" x="530" y="154" width="176" height="124" rx="10"/>
  <text class="t-b" x="618" y="178" text-anchor="middle">別アカウントへコピー</text>
  <rect class="b-g" x="548" y="196" width="140" height="64" rx="6"/>
  <text class="t" x="618" y="224" text-anchor="middle">バックアップ</text>
  <text class="t" x="618" y="244" text-anchor="middle">ボールト</text>
  <line class="ln" x1="466" y1="124" x2="544" y2="92" marker-end="url(#arr)"/>
  <line class="ln" x1="466" y1="148" x2="544" y2="224" marker-end="url(#arr)"/>
</svg><figcaption>図10-6 AWS Backup によるバックアップの一元管理とコピー</figcaption></figure>

<h3>別のリージョン・別のアカウントへコピーする</h3>
<p>バックアッププランには、取得したバックアップを<span class="k">別のリージョン</span>のボールトへ自動でコピーする設定を含められます。これが、バックアップ＆リストア戦略でリージョン障害に備える最も手軽な方法です。</p>
<p>バックアップは<span class="k">別の AWS アカウント</span>のボールトへもコピーできます。本番アカウントが侵害されても、別アカウントのコピーには手が届きません。クロスアカウントのコピーには、コピー元とコピー先のアカウントが <strong>AWS Organizations の同じ組織</strong>に属している必要があります。</p>

<h3>組織全体に同じバックアップを適用する</h3>
<p>AWS Organizations と連携すると、管理アカウントから<span class="k">バックアップポリシー</span>を組織全体や特定の OU にアタッチし、配下のすべてのアカウントに同じバックアッププランを自動で適用できます。各アカウントのバックアップジョブの状況も 1 か所で監視できます。</p>

<h3>Vault Lock でバックアップの削除と改ざんを防ぐ</h3>
<p><span class="k">AWS Backup Vault Lock</span> は、ボールト内のバックアップを<strong>保持期間が終わるまで削除も変更もできない</strong>状態（WORM: 一度書いたら読み取りのみ）にする機能です。最小・最大の保持期間を設定でき、範囲に合わないバックアップはそのボールトに保存できません。モードは 2 つあります。</p>
<table>
<thead><tr><th>モード</th><th>ロックを解除できる人</th><th>向いている場面</th></tr></thead>
<tbody>
<tr><th><span class="k">ガバナンスモード</span></th><td>十分な IAM 権限を持つ利用者</td><td>社内の統制。限られた担当者だけが変更できればよい</td></tr>
<tr><th><span class="k">コンプライアンスモード</span></th><td>誰も解除できない。<strong>ルートユーザーも AWS も</strong>、猶予期間（最短 3 日）が過ぎた後はロックの変更も、保持期間中のバックアップの削除もできない</td><td>法令や規制で改ざん防止が求められる。ランサムウェアや内部不正からバックアップを守る</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>複数のサービスのバックアップを一元的に、運用負荷を最小にして管理する → AWS Backup のバックアッププラン。自作の Lambda 関数やスクリプトは選ばない。</li>
<li>対象を自動で追従させる → タグによるリソースの割り当て。</li>
<li>組織の全アカウントに同じバックアップを適用する → AWS Organizations のバックアップポリシー。</li>
<li>リージョン障害に備える → 別リージョンへのコピー。アカウントの侵害に備える → 別アカウントへのコピー。</li>
<li>「ルートユーザーでも削除できない」「規制で変更不可」→ Vault Lock のコンプライアンスモード。権限のある管理者が解除できてよいならガバナンスモード。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: '自動化でインフラの完全性を保つ',
      html: `
<p>復旧先の環境が本番と少しでも違っていれば、フェイルオーバーは失敗します。人の手による変更は必ずずれを生むので、<strong>インフラをコードで定義し、修復も置き換えも自動で行う</strong>ことが、信頼性の高い設計の前提になります。</p>

<h3>Infrastructure as Code で環境を再現する</h3>
<p><span class="k">AWS CloudFormation</span> は、VPC、ロードバランサー、Auto Scaling グループ、データベースなどのリソースをテンプレートに記述し、そのとおりに作成・更新するサービスです。同じテンプレートを使えば、復旧先のリージョンにも本番と同じ構成を何度でも正確に作れます。</p>
<p><span class="k">CloudFormation StackSets</span> を使うと、1 つのテンプレートから<strong>複数のアカウントと複数のリージョン</strong>へ、1 回の操作でスタックを作成・更新・削除できます。本番だけ設定を変えてスタンバイに反映し忘れる、という事故を防げます（詳細は第 12 章）。</p>

<h3>イミュータブルインフラストラクチャ</h3>
<p><span class="k">イミュータブル（不変）インフラストラクチャ</span>は、<strong>稼働中のサーバーに手を加えない</strong>という運用の考え方です。パッチの適用や設定の変更が必要になったら、変更を取り込んだ新しい AMI やコンテナイメージからリソースを新しく作り、動作を確認してからトラフィックを切り替え、古いリソースを捨てます。</p>
<ul>
<li>すべてのサーバーが同じイメージから作られるので、サーバーごとに設定が少しずつずれていく<span class="k">構成ドリフト</span>が起きません。</li>
<li>古い環境に手を加えていないので、問題があれば切り替え前の環境へすぐに戻せます。</li>
<li>故障したサーバーは修理せず、同じイメージから作り直せば済みます。Auto Scaling による自己修復の前提です。</li>
</ul>

<h3>Auto Scaling による自己修復</h3>
<p>Auto Scaling グループは、負荷に合わせて台数を増減させるだけでなく、<strong>決めた台数を保ち続ける</strong>仕組みでもあります。インスタンスが異常と判定されると、それを終了して新しいインスタンスに<span class="k">置き換え</span>ます。既定では EC2 のステータスチェックだけを見ますが、<span class="k">ELB のヘルスチェック</span>も使うように設定すると、インスタンスは動いているがアプリケーションが応答しない、という状態も検知して置き換えられます。ある AZ が使えなくなったときは、残りの AZ でインスタンスを起動して台数を保ちます。</p>

<h3>EC2 の自動復旧</h3>
<p>Auto Scaling グループに入れられない単体のインスタンスには、<span class="k">EC2 の自動復旧</span>が使えます。基盤となるハードウェアなどの問題でシステムステータスチェックが失敗すると、インスタンスを別のホストへ移して復旧させます（メモリ上のデータは失われます）。</p>
<table>
<thead><tr><th>比較</th><th>Auto Scaling による置き換え</th><th>EC2 の自動復旧</th></tr></thead>
<tbody>
<tr><th>復旧後のインスタンス</th><td>新しいインスタンス（ID も IP アドレスも変わる）</td><td>同じインスタンス（<strong>インスタンス ID、プライベート IP アドレス、Elastic IP アドレス、接続している EBS ボリュームを保持</strong>）</td></tr>
<tr><th>AZ の障害</th><td>ほかの AZ で起動できる</td><td>対応できない（<span class="k">同じ AZ</span> の別のホストへ移るだけ）</td></tr>
<tr><th>向いているもの</th><td>ステートレスで、複数台で動かせるアプリケーション</td><td>IP アドレスや接続したボリュームに依存し、作り直せない単体のインスタンス</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>復旧先のリージョンに同じ環境をすばやく正確に作る → CloudFormation テンプレート。</li>
<li>複数のリージョンや複数のアカウントへ同じ構成を 1 回の操作で展開する → CloudFormation StackSets。</li>
<li>サーバーごとの設定のずれをなくす、確実にロールバックしたい → イミュータブルインフラストラクチャ（新しい AMI から作り直して切り替える）。</li>
<li>故障したインスタンスを自動で置き換える → Auto Scaling グループ。アプリケーションの無応答も検知する → ELB のヘルスチェックを Auto Scaling グループで有効にする。</li>
<li>単体のインスタンスを、同じ ID と IP アドレスのままハードウェア障害から復旧させる → EC2 の自動復旧。AZ の障害には対応できない。</li>
</ul></div>
`
    },
    {
      id: 's8',
      title: '分散システムの設計パターンと可視化',
      html: `
<p>クラウド上のシステムは、ネットワーク越しに呼び合う多数の部品でできています。部品の一時的な失敗や遅延は必ず起きるので、<strong>失敗を前提にして、それが全体に広がらないようにする</strong>設計のパターンが必要になります。</p>
<table>
<thead><tr><th>パターン</th><th>内容</th><th>防げること</th></tr></thead>
<tbody>
<tr><th><span class="k">タイムアウト</span></th><td>接続とリクエストの待ち時間に上限を設け、応答のない呼び出しを打ち切る</td><td>遅い依存先を待ち続けて、呼び出し元のスレッドや接続が枯渇すること</td></tr>
<tr><th>再試行と<span class="k">エクスポネンシャルバックオフ</span></th><td>失敗した呼び出しを、間隔を倍々に延ばしながら再試行する。回数には上限を設ける</td><td>一時的なエラーによる失敗。回復途中の依存先に負荷をかけ続けること</td></tr>
<tr><th><span class="k">ジッター</span></th><td>再試行の間隔にランダムな揺らぎを加える</td><td>多数のクライアントの再試行が同じタイミングに重なり、負荷の波を作ること</td></tr>
<tr><th><span class="k">スロットリング</span></th><td>処理できる量を超えたリクエストを拒否する（API Gateway は 429 エラーを返す）</td><td>急増したリクエストでサービス全体が過負荷になること</td></tr>
<tr><th>サーキットブレーカー</th><td>失敗が続く依存先への呼び出しを一定の間やめ、すぐにエラーを返す</td><td>止まっている依存先を呼び続けて資源を浪費すること</td></tr>
<tr><th><span class="k">グレースフルデグラデーション</span></th><td>依存先が使えないときは、古いデータや既定値で代替するなどして、中核の機能だけは提供し続ける</td><td>補助的な機能の障害で全体が止まること</td></tr>
</tbody>
</table>

<h3>再試行は「間隔を延ばし、ばらつかせ、上限を設ける」</h3>
<p>失敗したらすぐに同じ間隔で再試行する実装は、依存先が過負荷のときに、全クライアントの再試行が一斉に押し寄せて復旧を妨げます。エクスポネンシャルバックオフ、ジッター、回数の上限の 3 つをそろえた再試行は AWS SDK に組み込まれています。また、再試行する操作は、何度実行しても結果が同じになる<span class="k">冪等（べきとう）</span>な操作でなければなりません。そうでないと、注文が二重に登録されるような副作用が起きます。</p>

<h3>グレースフルデグラデーション: ハードな依存をソフトな依存に変える</h3>
<p>EC サイトのトップページが、おすすめ商品や注文状況を別々のサービスから取得しているとします。おすすめ商品のサービスが止まったときに、ページ全体をエラーにせず、その欄だけを省けば、利用者は買い物を続けられます。このように、依存先の障害を呼び出し側で吸収できる関係を<strong>ソフトな依存</strong>と呼びます。ハードな依存が減れば、全体の可用性は上がります。</p>

<h3>ヘルスチェック</h3>
<p>自動での切り替えは、すべてヘルスチェックから始まります。ロードバランサーは異常なターゲットへの振り分けを止め、Auto Scaling は異常なインスタンスを置き換え、Route 53 と Global Accelerator は異常なリージョンを外します。ヘルスチェックは、<strong>アプリケーションが実際にリクエストを処理できるか</strong>を確認できる URL に対して行います。</p>

<h3>ワークロードを可視化する</h3>
<p>障害への対処にも、目標の達成度の確認にも、ワークロードの状態が見えている必要があります。メトリクスの収集とアラームには <strong>Amazon CloudWatch</strong> を、多数のサービスにまたがるリクエストの流れを追うには <span class="k">AWS X-Ray</span> を使います。X-Ray はリクエストがたどった経路をトレースとして記録し、<strong>どの呼び出し先でエラーや遅延が起きているか</strong>を特定できます。どちらも第 12 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>一時的なエラーやスロットリングへの対処 → エクスポネンシャルバックオフとジッターを伴う再試行。即時の再試行や無制限の再試行は誤り。</li>
<li>応答しない依存先のせいで呼び出し元まで止まる → タイムアウトを設定する。</li>
<li>急増するリクエストからバックエンドを守る → スロットリング（API Gateway）や、SQS キューによる緩衝（第 8 章）。</li>
<li>一部の機能が止まっても中核の機能は提供し続ける → グレースフルデグラデーション。</li>
<li>マイクロサービスのどこで遅延やエラーが起きているかを特定する → AWS X-Ray。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'AWS でのワークロードの災害対策: クラウドでの災害対策オプション', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html' },
    { title: 'AWS でのワークロードの災害対策: 事業継続計画（RTO と RPO）', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/disaster-recovery-workloads-on-aws/business-continuity-plan-bcp.html' },
    { title: 'AWS でのワークロードの災害対策: 高可用性は災害対策ではない', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/disaster-recovery-workloads-on-aws/high-availability-is-not-disaster-recovery.html' },
    { title: '信頼性の柱: 可用性', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/availability.html' },
    { title: '信頼性の柱: REL13-BP02 定義された復旧戦略を使用して復旧目標を達成する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html' },
    { title: '信頼性の柱: REL11-BP05 静的安定性を使用してバイモーダル動作を防止する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_withstand_component_failures_static_stability.html' },
    { title: '信頼性の柱: REL05-BP03 再試行呼び出しを制御および制限する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_limit_retries.html' },
    { title: '信頼性の柱: REL05-BP01 グレースフルデグラデーションを実装する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_graceful_degradation.html' },
    { title: '信頼性の柱: REL01-BP02 アカウントおよびリージョンをまたいでサービスクォータを管理する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_manage_service_limits_limits_considered.html' },
    { title: '信頼性の柱: REL08-BP04 イミュータブルなインフラストラクチャを使用してデプロイする', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_tracking_change_management_immutable_infrastructure.html' },
    { title: 'AWS Backup とは', url: 'https://docs.aws.amazon.com/ja_jp/aws-backup/latest/devguide/whatisbackup.html' },
    { title: 'AWS Backup Vault Lock', url: 'https://docs.aws.amazon.com/ja_jp/aws-backup/latest/devguide/vault-lock.html' },
    { title: 'AWS Backup: AWS アカウント間でのバックアップコピーの作成', url: 'https://docs.aws.amazon.com/ja_jp/aws-backup/latest/devguide/create-cross-account-backup.html' },
    { title: 'AWS Backup: 複数の AWS アカウントにわたるリソースの管理', url: 'https://docs.aws.amazon.com/ja_jp/aws-backup/latest/devguide/manage-cross-account.html' },
    { title: 'アクティブ／アクティブおよびアクティブ／パッシブフェイルオーバー（Route 53）', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/dns-failover-types.html' },
    { title: 'AWS Global Accelerator とは', url: 'https://docs.aws.amazon.com/ja_jp/global-accelerator/latest/dg/what-is-global-accelerator.html' },
    { title: 'Amazon Aurora Global Database の使用', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html' },
    { title: 'DynamoDB グローバルテーブル', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/GlobalTables.html' },
    { title: 'Amazon S3: リージョン内およびリージョン間でのオブジェクトのレプリケート', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/replication.html' },
    { title: 'Amazon RDS リソースの暗号化（暗号化されたスナップショットのコピー）', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Overview.Encryption.html' },
    { title: 'Amazon EC2 AMI のコピー', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/CopyingAMIs.html' },
    { title: 'Amazon RDS のマルチ AZ DB インスタンスのフェイルオーバー', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html' },
    { title: 'Amazon RDS Proxy', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/rds-proxy.html' },
    { title: 'NAT ゲートウェイの基本', url: 'https://docs.aws.amazon.com/ja_jp/vpc/latest/userguide/nat-gateway-basics.html' },
    { title: 'Service Quotas とは', url: 'https://docs.aws.amazon.com/ja_jp/servicequotas/latest/userguide/intro.html' },
    { title: 'StackSets を使用したアカウントとリージョン全体のスタックの管理', url: 'https://docs.aws.amazon.com/ja_jp/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html' },
    { title: 'Auto Scaling グループ内のインスタンスのヘルスチェック', url: 'https://docs.aws.amazon.com/ja_jp/autoscaling/ec2/userguide/ec2-auto-scaling-health-checks.html' },
    { title: 'Amazon EC2 の自動インスタンス復旧', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/ec2-instance-recover.html' },
    { title: 'AWS X-Ray とは', url: 'https://docs.aws.amazon.com/ja_jp/xray/latest/devguide/aws-xray.html' }
  ],
  questions: [
    {
      id: 'c10-q01',
      domain: 1,
      type: 'single',
      text: 'ある金融機関は、AWS Backup で Amazon RDS と Amazon EBS のバックアップを毎日取得しています。規制により、バックアップは取得から 7 年間、変更も削除もできない状態で保持しなければなりません。監査では、管理者権限を持つ利用者や AWS アカウントのルートユーザーであっても、保持期間中のバックアップを削除したり、保護の設定を解除したりできないことを示す必要があります。この要件を満たす方法はどれですか。',
      choices: [
        'バックアップボールトに AWS Backup Vault Lock をコンプライアンスモードで設定し、最小保持期間を 7 年にする',
        'バックアップボールトに AWS Backup Vault Lock をガバナンスモードで設定し、最小保持期間を 7 年にする',
        'バックアップボールトのアクセスポリシーで、すべてのプリンシパルに対して復旧ポイントの削除を拒否する',
        'バックアッププランで別のリージョンのバックアップボールトへのコピーを設定し、保持期間を 7 年にする'
      ],
      answer: [0],
      explanation: '決め手は「ルートユーザーでも削除も設定の解除もできない」ことです。Vault Lock のコンプライアンスモードは、猶予期間が過ぎるとロックを誰も変更・解除できなくなり、保持期間中のバックアップの削除は拒否されます。',
      choiceNotes: [
        '正解。コンプライアンスモードのロックは、猶予期間の後はルートユーザーも AWS も解除できず、ボールト内のバックアップは保持期間が終わるまで削除できません。',
        'ガバナンスモードのロックは、十分な IAM 権限を持つ利用者が解除できます。管理者でも解除できないことを示すという要件を満たしません。',
        'アクセスポリシーは、それを編集できる権限を持つ管理者やルートユーザーが変更できます。ポリシーを書き換えれば削除できてしまいます。',
        '別のリージョンへのコピーはリージョン障害への備えです。コピー元もコピー先も、権限のある利用者が削除できる状態のままです。'
      ],
      ref: { title: 'AWS Backup Vault Lock', url: 'https://docs.aws.amazon.com/ja_jp/aws-backup/latest/devguide/vault-lock.html' }
    },
    {
      id: 'c10-q02',
      domain: 1,
      type: 'single',
      text: 'ある企業は、東京リージョンで Amazon RDS for PostgreSQL の DB インスタンスを運用しています。DB インスタンスは、東京リージョンの AWS KMS のカスタマーマネージドキーで暗号化されています。災害対策として、手動スナップショットを大阪リージョンにコピーして保管することになりました。社内規程により、コピーしたスナップショットも暗号化されていなければなりません。スナップショットを大阪リージョンにコピーするには、どうすればよいですか。',
      choices: [
        'スナップショットのコピー時に、大阪リージョンにある KMS キーを指定する',
        'スナップショットのコピー時に、東京リージョンで使っている KMS キーの ARN を指定する',
        'DB インスタンスの暗号化を無効にしてからスナップショットを取得し、大阪リージョンにコピーした後で暗号化する',
        '自動バックアップの保持期間を最長に延ばし、災害時には大阪リージョンでポイントインタイムリカバリを実行する'
      ],
      answer: [0],
      explanation: 'KMS キーはリージョン固有で、別のリージョンでは使えません。暗号化されたスナップショットを別のリージョンへコピーするときは、コピー先のリージョンにある KMS キーを指定します。',
      choiceNotes: [
        '正解。コピー先である大阪リージョンの KMS キーを指定すると、コピーはそのキーで暗号化され、大阪リージョンで復元できるようになります。',
        'KMS キーは作成したリージョンでしか使えません。東京リージョンのキーを、大阪リージョンに作るコピーの暗号化に指定することはできません。',
        '暗号化された DB インスタンスの暗号化を無効にすることはできず、そのスナップショットは必ず暗号化されます。暗号化されていないコピーを作る手順は成り立ちません。',
        '自動バックアップは、レプリケーションを設定しない限り DB インスタンスと同じリージョンに保存されます。保持期間を延ばしても大阪リージョンにデータは置かれません。'
      ],
      ref: { title: 'Amazon RDS リソースの暗号化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Overview.Encryption.html' }
    },
    {
      id: 'c10-q03',
      domain: 2,
      type: 'single',
      text: 'ある企業の受注システムは、東京リージョンの Amazon EC2 と Amazon RDS で動いていて、受注データはすべて RDS に保存されています。事業継続計画では、リージョン障害時に「失われるデータは最大 1 時間分まで」「4 時間以内にサービスを再開する」と定めています。現在は、毎日午前 2 時に取得したスナップショットを大阪リージョンにコピーしています。復旧訓練では、AWS CloudFormation による環境の構築とデータの復元が合計 3 時間で完了しました。事業継続計画の要件を満たすために必要な変更はどれですか。',
      choices: [
        'RDS のクロスリージョンリードレプリカを大阪リージョンに作成し、データを継続的に複製する',
        '大阪リージョンにアプリケーションサーバーを常時起動しておき、復旧にかかる時間を短くする',
        'スナップショットの保持期間を延ばし、より古い時点のスナップショットからも復元できるようにする',
        '大阪リージョンで復元する DB インスタンスを、本番より大きなインスタンスクラスにする'
      ],
      answer: [0],
      explanation: '復旧に 3 時間かかるので、4 時間という RTO は満たしています。満たしていないのは RPO です。1 日 1 回のスナップショットでは最大 24 時間分のデータを失うので、データを継続的に複製する必要があります。',
      choiceNotes: [
        '正解。リードレプリカへ継続的に複製しておけば、障害時に失うのは複製の遅延の分だけになり、1 時間という RPO を満たせます。',
        '復旧時間（RTO）を短くする対策です。RTO はすでに満たしていて、1 日 1 回のスナップショットによるデータ損失の大きさは変わりません。',
        '保持期間は、どれだけ古い時点まで戻せるかを決めるものです。最新のスナップショットから障害までの間隔は縮まりません。',
        'インスタンスクラスを大きくしても、復元されるデータは最後のスナップショットの時点のままです。RPO は改善しません。'
      ],
      ref: { title: 'AWS でのワークロードの災害対策: 事業継続計画（RTO と RPO）', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/disaster-recovery-workloads-on-aws/business-continuity-plan-bcp.html' }
    },
    {
      id: 'c10-q04',
      domain: 2,
      type: 'single',
      text: 'ある企業は、東京リージョンで稼働する予約サイトの災害対策を設計しています。要件は次の 3 つです。リージョン障害時には数分以内にサービスを再開すること。切り替えた直後から、サーバーの起動や追加のデプロイを待たずに大阪リージョンでリクエストを処理できること（当初は処理能力が下がってもよい）。平常時に 2 つのリージョンで本番と同じ容量を動かし続ける予算はないこと。どの災害対策の戦略が最も適切ですか。',
      choices: [
        'ウォームスタンバイ: 大阪リージョンで、縮小した規模の全機能が動く環境を常時稼働させ、障害時にスケールアウトする',
        'パイロットライト: 大阪リージョンにデータを常時複製し、アプリケーションサーバーは障害時に起動する',
        'バックアップ＆リストア: 大阪リージョンにバックアップをコピーし、障害時に環境を構築してデータを復元する',
        'マルチサイト アクティブ／アクティブ: 両方のリージョンで本番と同じ容量を常時稼働させ、両方でリクエストを処理する'
      ],
      answer: [0],
      explanation: '「切り替えた直後から、サーバーの起動を待たずに処理できる」ことと「本番と同じ容量は動かせない」ことが決め手です。縮小した規模で全機能を動かしておくウォームスタンバイだけが、両方を満たします。',
      choiceNotes: [
        '正解。ウォームスタンバイは復旧先で全機能が動いているので、切り替え直後から処理でき、必要なのはスケールアウトだけです。',
        'パイロットライトではアプリケーションサーバーが起動していないので、起動を待たなければリクエストを処理できません。',
        '環境の構築とデータの復元から始めるので、復旧に時間単位の時間がかかります。数分以内の再開という要件を満たしません。',
        '復旧時間の要件は満たしますが、2 つのリージョンで本番と同じ容量を常時動かすことになり、予算の制約に反します。'
      ],
      ref: { title: 'AWS でのワークロードの災害対策: クラウドでの災害対策オプション', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html' }
    },
    {
      id: 'c10-q05',
      domain: 2,
      type: 'single',
      text: 'あるモバイルゲーム会社は、プレイヤーのプロフィールとスコアを Amazon DynamoDB に保存しています。プレイヤーは北米、欧州、アジアにいて、アプリケーションは 3 つのリージョンで稼働しています。どのリージョンのアプリケーションも、自分のリージョンにあるテーブルに対して読み取りと書き込みの両方を行う必要があります。1 つのリージョンが利用できなくなっても、残りのリージョンで読み書きを続けなければなりません。運用の負荷が最も小さい解決策はどれですか。',
      choices: [
        'DynamoDB グローバルテーブルを作成し、3 つのリージョンにレプリカを配置する',
        '各リージョンに独立したテーブルを作成し、DynamoDB Streams と AWS Lambda でリージョン間の複製処理を実装する',
        'AWS Backup で 1 時間ごとにテーブルをバックアップし、ほかの 2 つのリージョンにコピーする',
        'Amazon Aurora Global Database に移行し、ほかの 2 つのリージョンにセカンダリクラスターを配置する'
      ],
      answer: [0],
      explanation: '「どのリージョンでも読み書きできる」「運用の負荷が最も小さい」が決め手です。DynamoDB グローバルテーブルは、どのレプリカでも読み書きできるマルチアクティブの複製を、フルマネージドで提供します。',
      choiceNotes: [
        '正解。グローバルテーブルは各リージョンのレプリカで読み書きでき、リージョン間の複製は DynamoDB が自動で行います。',
        '技術的には複製できますが、複製処理の開発、競合の解決、監視を自分で行うことになり、運用の負荷が大きくなります。',
        'バックアップのコピーは、ほかのリージョンで読み書きできるテーブルにはなりません。復元するまで使えず、最大 1 時間分のデータも失います。',
        'Aurora Global Database で書き込めるのはプライマリリージョンだけです。データベースの移行とアプリケーションの書き換えも必要になります。'
      ],
      ref: { title: 'DynamoDB グローバルテーブル', url: 'https://docs.aws.amazon.com/ja_jp/amazondynamodb/latest/developerguide/GlobalTables.html' }
    },
    {
      id: 'c10-q06',
      domain: 2,
      type: 'multi',
      text: 'ある企業は、東京リージョンの Application Load Balancer で公開している Web アプリケーションについて、大阪リージョンにウォームスタンバイ環境を用意しました。平常時はすべてのトラフィックを東京リージョンに送り、東京リージョンのアプリケーションが応答しなくなったときだけ、自動的に大阪リージョンへ切り替えたいと考えています。ドメインは Amazon Route 53 のパブリックホストゾーンで管理しています。この要件を満たすために必要な設定の組み合わせはどれですか。（2つ選択）',
      choices: [
        '同じ名前のレコードをフェイルオーバールーティングポリシーで 2 つ作成し、東京をプライマリ、大阪をセカンダリにする',
        '同じ名前のレコードを加重ルーティングポリシーで 2 つ作成し、東京と大阪の重みを同じ値にする',
        'プライマリのレコードで東京リージョンの正常性を評価する（ヘルスチェックを関連付けるか、エイリアスレコードの「ターゲットのヘルスを評価」を有効にする）',
        '同じ名前のレコードをレイテンシールーティングポリシーで 2 つ作成し、それぞれのリージョンを指定する',
        'レコードの TTL を 24 時間に延ばし、DNS リゾルバーにキャッシュを長く保持させる'
      ],
      answer: [0, 2],
      explanation: '平常時は片方だけを使い、異常時に切り替えるアクティブ／パッシブ構成です。Route 53 ではフェイルオーバールーティングポリシーを使い、プライマリの正常性を評価させることで、異常時にセカンダリが応答されます。',
      choiceNotes: [
        '正解。フェイルオーバールーティングは、プライマリが正常な間はプライマリだけを応答し、異常なときにセカンダリを応答します。',
        '重みが同じ加重ルーティングでは、平常時からトラフィックの半分が大阪リージョンに送られます。平常時は東京だけを使うという要件に合いません。',
        '正解。プライマリの正常性を Route 53 が評価できなければ、異常を検知できず、自動での切り替えは起きません。',
        'レイテンシールーティングでは、大阪リージョンに近い利用者は平常時から大阪へ送られます。アクティブ／アクティブ向けの設定です。',
        'TTL を長くすると、切り替え後も古い応答がキャッシュに残り、東京リージョンへ送られ続ける時間が長くなります。'
      ],
      ref: { title: 'アクティブ／アクティブおよびアクティブ／パッシブフェイルオーバー', url: 'https://docs.aws.amazon.com/ja_jp/Route53/latest/DeveloperGuide/dns-failover-types.html' }
    },
    {
      id: 'c10-q07',
      domain: 2,
      type: 'single',
      text: 'ある企業は、AWS Organizations で 30 個のアカウントを管理しています。各アカウントでは Amazon EBS、Amazon RDS、Amazon DynamoDB、Amazon EFS を使っていて、バックアップの方法はチームごとにばらばらです。セキュリティ部門は、全アカウントで「backup=daily」というタグが付いたリソースを毎日バックアップし、そのコピーを別のリージョンにも保管することを求めています。今後追加されるアカウントやリソースにも自動で適用されなければなりません。運用の負荷を最小にしてこの要件を満たす方法はどれですか。',
      choices: [
        'AWS Organizations のバックアップポリシーで、タグ「backup=daily」のリソースを対象とする日次バックアップと別リージョンへのコピーを定義し、組織全体にアタッチする',
        '各アカウントで、サービスごとにスナップショットの取得とコピーを行う AWS Lambda 関数を作成し、Amazon EventBridge のスケジュールで毎日実行する',
        '各アカウントで Amazon Data Lifecycle Manager のポリシーを作成し、タグ「backup=daily」のリソースのスナップショットを毎日取得する',
        '各アカウントで、サービスごとにクロスリージョンのレプリケーションを設定し、別のリージョンにデータを常時複製する'
      ],
      answer: [0],
      explanation: '複数のサービス、全アカウント、タグによる対象の指定、別リージョンへのコピー、運用負荷の最小化がそろっています。AWS Backup を Organizations のバックアップポリシーで組織全体に適用すれば、1 つの定義ですべてを満たせます。',
      choiceNotes: [
        '正解。バックアップポリシーを組織にアタッチすると、配下の全アカウントに同じバックアッププランが適用されます。タグで対象を指定するので、新しいリソースもタグを付けるだけで対象になります。',
        '技術的には可能ですが、サービスごと・アカウントごとの関数の開発と保守が必要で、運用の負荷が最も大きい方法です。',
        'Data Lifecycle Manager が扱うのは EBS スナップショットと AMI です。RDS、DynamoDB、EFS のバックアップは取得できず、アカウントごとの設定も必要です。',
        'レプリケーションはバックアップではなく、削除や破損もそのまま複製されます。サービスごと・アカウントごとの設定が必要で、タグによる一元管理もできません。'
      ],
      ref: { title: 'AWS Backup: 複数の AWS アカウントにわたるリソースの管理', url: 'https://docs.aws.amazon.com/ja_jp/aws-backup/latest/devguide/manage-cross-account.html' }
    },
    {
      id: 'c10-q08',
      domain: 2,
      type: 'single',
      text: 'ある企業は、東京リージョンの本番環境に対するウォームスタンバイ環境を大阪リージョンに構築しました。大阪リージョンの Auto Scaling グループは、平常時は 2 台で動いていて、最大サイズは本番と同じ 40 台に設定してあります。復旧訓練で希望する容量を 40 台に引き上げたところ、十数台を起動した時点で、vCPU の上限を超えたというエラーでインスタンスの起動が失敗しました。実際の災害時に同じ問題を起こさないためには、どうすればよいですか。',
      choices: [
        'Service Quotas で、大阪リージョンの EC2 オンデマンドインスタンスのクォータを、本番と同じ台数を起動できる値まで事前に引き上げる',
        '東京リージョンのクォータの引き上げを申請する。クォータはアカウント全体で共有されるので、大阪リージョンにも反映される',
        '大阪リージョンの Auto Scaling グループの最大サイズを 80 台に引き上げる',
        'Auto Scaling グループのヘルスチェックの猶予期間を延ばし、インスタンスの起動が完了するまで待つ時間を長くする'
      ],
      answer: [0],
      explanation: 'サービスクォータはリージョンごとに管理されます。スタンバイのリージョンのクォータが既定値のままだと、フェイルオーバー時に本番の規模までスケールアウトできません。復旧先のクォータを事前に引き上げておきます。',
      choiceNotes: [
        '正解。復旧先のリージョンのクォータを、本番の全負荷を引き受けられる値まで事前に引き上げておく必要があります。承認に時間がかかることがあるので、災害の前に行います。',
        'EC2 オンデマンドインスタンスのクォータはリージョンごとに別々です。東京リージョンで引き上げても、大阪リージョンの上限は変わりません。',
        '起動を止めているのはアカウントのクォータです。Auto Scaling グループの最大サイズを増やしても、クォータを超えるインスタンスは起動できません。',
        'ヘルスチェックの猶予期間は、起動したインスタンスの正常性の判定を待つ時間です。クォータの上限による起動の失敗とは関係がありません。'
      ],
      ref: { title: '信頼性の柱: REL01-BP02 アカウントおよびリージョンをまたいでサービスクォータを管理する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_manage_service_limits_limits_considered.html' }
    },
    {
      id: 'c10-q09',
      domain: 2,
      type: 'single',
      text: 'ある企業は、東京リージョンの本番環境と同じ構成のスタンバイ環境を、大阪リージョンにも維持しています。どちらの環境も、担当者がマネジメントコンソールから手作業で変更してきました。先日の復旧訓練では、大阪リージョンにだけセキュリティグループのルールとロードバランサーのリスナーの設定漏れがあり、切り替えに失敗しました。今後は、2 つのリージョンのインフラを同じ構成に保ち、変更を 1 回の操作で両方に反映したいと考えています。最も適切な解決策はどれですか。',
      choices: [
        'インフラを AWS CloudFormation テンプレートで定義し、StackSets を使って両方のリージョンにスタックをデプロイする',
        '東京リージョンの EC2 インスタンスから AMI を作成し、変更のたびに大阪リージョンへコピーする',
        '両方のリージョンで AWS Config ルールを有効にし、設定の違いを検出したら担当者に通知する',
        '変更手順書を整備し、東京リージョンで変更した後に、同じ手順を大阪リージョンで実施する'
      ],
      answer: [0],
      explanation: '原因は手作業による構成のずれです。インフラをテンプレートとして定義し、StackSets で複数のリージョンへ 1 回の操作で展開すれば、両方の環境が同じ定義から作られ、変更も同時に反映されます。',
      choiceNotes: [
        '正解。StackSets は 1 つのテンプレートから複数のリージョン（と複数のアカウント）へスタックを作成・更新できるので、構成のずれが生じません。',
        'AMI に含まれるのはインスタンスの中身だけです。設定漏れのあったセキュリティグループやロードバランサーのリスナーは AMI では複製されません。',
        '違いを検出して通知するだけで、構成をそろえる作業は手作業のままです。1 回の操作で両方に反映するという要件を満たしません。',
        '手作業を 2 回行う方法では、今回と同じ設定漏れが再び起こりえます。1 回の操作で両方に反映することもできません。'
      ],
      ref: { title: 'StackSets を使用したアカウントとリージョン全体のスタックの管理', url: 'https://docs.aws.amazon.com/ja_jp/AWSCloudFormation/latest/UserGuide/what-is-cfnstacksets.html' }
    },
    {
      id: 'c10-q10',
      domain: 2,
      type: 'multi',
      text: 'ある企業は、パッケージ製品の業務アプリケーションを 1 台の Amazon EC2 インスタンス（Linux）で動かしています。アプリケーションは、利用者がアップロードしたファイルをローカルのディレクトリに保存し、業務データとセッション情報を単一 AZ の Amazon RDS for MySQL に保存しています。製品のソースコードは変更できませんが、ファイルの保存先のディレクトリは設定で指定できます。AZ の障害が起きてもサービスを継続できるようにするには、どの変更を組み合わせればよいですか。（3つ選択）',
      choices: [
        'ファイルの保存先のディレクトリに Amazon EFS のファイルシステムをマウントし、すべてのインスタンスで共有する',
        'インスタンスから AMI を作成し、複数の AZ にまたがる Auto Scaling グループと Application Load Balancer の構成にする',
        'RDS の DB インスタンスをマルチ AZ 配置に変更する',
        'アップロードされたファイルを Amazon S3 に保存するように、ファイルの保存処理を S3 の API の呼び出しに置き換える',
        'RDS の DB インスタンスと同じ AZ に、リードレプリカを 1 つ追加する',
        'EC2 インスタンスをより大きなインスタンスタイプに変更し、Amazon EBS スナップショットを 1 時間ごとに取得する'
      ],
      answer: [0, 1, 2],
      explanation: '決め手は「ソースコードは変更できない」「AZ の障害でも継続する」です。サーバー、ファイル、データベースの 3 つの単一障害点を、コードを変更せずにそれぞれ複数の AZ に冗長化します。',
      choiceNotes: [
        '正解。EFS は NFS でマウントする共有ファイルシステムで、アプリケーションからは通常のディレクトリに見えます。データは複数の AZ に保存され、どのインスタンスからも同じファイルを読み書きできます。',
        '正解。複数の AZ に複数台を配置し、ロードバランサーで振り分ければ、1 つの AZ が止まっても残りのインスタンスで処理を続けられます。',
        '正解。マルチ AZ 配置では別の AZ のスタンバイへ自動でフェイルオーバーし、エンドポイントも変わらないので、アプリケーションの変更は不要です。',
        'S3 はファイルシステムではなく API で操作するオブジェクトストレージです。保存処理の書き換えが必要になり、ソースコードを変更できないという条件に反します。',
        '同じ AZ のリードレプリカは、その AZ の障害でプライマリと一緒に止まります。リードレプリカへの自動フェイルオーバーも行われません。',
        'インスタンスを大きくしても 1 台構成のままです。スナップショットは復旧の手段で、AZ の障害時の停止は防げません。'
      ],
      ref: { title: 'Amazon RDS のマルチ AZ DB インスタンスのフェイルオーバー', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html' }
    },
    {
      id: 'c10-q11',
      domain: 2,
      type: 'multi',
      text: 'ある企業の注文サービスは、在庫サービスの API を同期的に呼び出しています。在庫サービスが一時的に過負荷になったとき、注文サービスの各インスタンスは応答を待ち続けてスレッドを使い果たしました。さらに、失敗した呼び出しを全インスタンスが 1 秒おきに一斉に再試行したため、在庫サービスの復旧が遅れました。依存先の一時的な障害が全体に広がらないようにするには、注文サービスの呼び出し方をどのように変更すべきですか。（2つ選択）',
      choices: [
        '接続とリクエストにタイムアウトを設定し、応答のない呼び出しを早めに打ち切る',
        '再試行の間隔を回を追うごとに延ばしてランダムな揺らぎを加え、再試行の回数に上限を設ける',
        '再試行の間隔を 1 秒から 100 ミリ秒に短くして、在庫サービスの復旧をすばやく検知する',
        'タイムアウトを設定せず、在庫サービスが応答するまで確実に待つ',
        '再試行の回数の上限をなくし、成功するまで同じ間隔で繰り返す'
      ],
      answer: [0, 1],
      explanation: '問題は 2 つあります。応答を待ち続けてスレッドが枯渇したことにはタイムアウトで、一斉の再試行が復旧を妨げたことには、エクスポネンシャルバックオフとジッターを伴う回数制限付きの再試行で対処します。',
      choiceNotes: [
        '正解。タイムアウトで待ち時間に上限を設ければ、遅い依存先のために呼び出し元のスレッドが占有され続けることを防げます。',
        '正解。間隔を延ばすことで依存先に回復の時間を与え、揺らぎを加えることで再試行が同じタイミングに重なるのを防ぎます。上限により再試行の滞留も防げます。',
        '間隔を短くすると、過負荷の在庫サービスへ届く再試行がさらに増え、復旧がいっそう遅れます。',
        '待ち時間に上限がないと、在庫サービスが遅い間、注文サービスのスレッドは占有されたままになります。スレッドの枯渇が解消しません。',
        '同じ間隔の無制限の再試行は、全インスタンスの再試行が重なって負荷の波を作り続けます。今回の問題をそのまま残します。'
      ],
      ref: { title: '信頼性の柱: REL05-BP03 再試行呼び出しを制御および制限する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_mitigate_interaction_failure_limit_retries.html' }
    },
    {
      id: 'c10-q12',
      domain: 2,
      type: 'single',
      text: 'ある企業の Web アプリケーションは、3 つの AZ にまたがる Auto Scaling グループの EC2 インスタンスで動いています。ピーク時の負荷を処理するには、同じインスタンスタイプで 6 台が必要です。過去の AZ 障害では、残りの AZ で新しいインスタンスを起動しようとしても容量を確保できず、復旧が遅れました。そこで、1 つの AZ が失われた直後でも、新しいインスタンスの起動に頼らずにピーク時の負荷を処理できるようにしたいと考えています。この要件を満たす構成のうち、最もコストの低いものはどれですか。',
      choices: [
        '各 AZ に 3 台ずつ、合計 9 台を常時稼働させる',
        '各 AZ に 2 台ずつ、合計 6 台を常時稼働させる',
        '各 AZ に 6 台ずつ、合計 18 台を常時稼働させる',
        '1 つの AZ に 6 台を配置し、ほかの 2 つの AZ は障害時にだけ使う'
      ],
      answer: [0],
      explanation: '障害の後で容量を増やすことに頼らない設計（静的安定性）が求められています。3 つの AZ のうち 1 つを失っても 6 台が残るには、各 AZ に 3 台が必要です。それより多い台数は要件を満たしますが、コストが余分にかかります。',
      choiceNotes: [
        '正解。1 つの AZ を失っても残りの 2 つの AZ に 3 台ずつ、合計 6 台が残り、新しいインスタンスを起動しなくてもピーク時の負荷を処理できます。',
        '1 つの AZ を失うと 4 台しか残りません。不足する 2 台を障害の最中に起動しなければならず、要件を満たしません。',
        '1 つの AZ を失っても 12 台が残るので要件は満たしますが、必要な台数の 2 倍を常時動かすことになり、最もコストが低い構成ではありません。',
        'インスタンスのある AZ が失われると 0 台になり、ほかの AZ での起動に全面的に頼ることになります。'
      ],
      ref: { title: '信頼性の柱: REL11-BP05 静的安定性を使用してバイモーダル動作を防止する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_withstand_component_failures_static_stability.html' }
    },
    {
      id: 'c10-q13',
      domain: 3,
      type: 'single',
      text: 'あるオンラインゲーム会社は、UDP を使うゲームサーバーを、東京リージョンとバージニア北部リージョンの Network Load Balancer の背後で運用しています。世界中のプレイヤーから、インターネット上の経路が不安定で遅延が大きいという報告が寄せられています。また、提携企業のファイアウォールで許可してもらうために、接続先は変わることのない少数の IP アドレスでなければなりません。片方のリージョンに障害が起きたときは、DNS のキャッシュに左右されずに、もう一方のリージョンへ切り替えたいと考えています。最も適切な解決策はどれですか。',
      choices: [
        'AWS Global Accelerator のアクセラレーターを作成し、2 つのリージョンの Network Load Balancer をエンドポイントとして登録する',
        'Amazon Route 53 のレイテンシールーティングポリシーで、ヘルスチェックを付けて 2 つの Network Load Balancer に振り分ける',
        'Amazon CloudFront ディストリビューションを作成し、2 つの Network Load Balancer をオリジングループに設定する',
        '各 Network Load Balancer に Elastic IP アドレスを割り当て、Route 53 のフェイルオーバールーティングポリシーで切り替える'
      ],
      answer: [0],
      explanation: '「UDP」「遅延の改善」「固定の IP アドレス」「DNS キャッシュに左右されない切り替え」のすべてを満たすのは Global Accelerator です。2 つの静的 IP アドレスを入口に、AWS のネットワークを通って正常なリージョンへトラフィックを届けます。',
      choiceNotes: [
        '正解。Global Accelerator は 2 つの静的 IP アドレスを提供し、利用者に近いエッジから AWS のバックボーンを通って正常なエンドポイントへ届けます。TCP と UDP に対応します。',
        '近いリージョンへ振り分けられますが、通信はインターネットの経路を通るままです。入口の IP アドレスはリージョンごとに別々で、切り替えも DNS のキャッシュに左右されます。',
        'CloudFront は HTTP と HTTPS のコンテンツを配信するサービスで、UDP のゲーム通信は扱えません。',
        'IP アドレスは固定されますが、リージョンごとに別のアドレスになり、切り替えは DNS のキャッシュに左右されます。経路の遅延も改善されません。'
      ],
      ref: { title: 'AWS Global Accelerator とは', url: 'https://docs.aws.amazon.com/ja_jp/global-accelerator/latest/dg/what-is-global-accelerator.html' }
    },
    {
      id: 'c10-q14',
      domain: 4,
      type: 'single',
      text: 'ある企業は、社内向けの経費精算システムを東京リージョンで運用しています。事業継続計画では、リージョン障害時の目標復旧時間（RTO）は 24 時間、目標復旧時点（RPO）は 12 時間と定められています。インフラは AWS CloudFormation テンプレートで管理されていて、過去の訓練では、テンプレートからの環境の構築とデータの復元を 4 時間で完了できました。この RTO と RPO を満たす災害対策のうち、最もコスト効率の高いものはどれですか。',
      choices: [
        'データのバックアップを 6 時間ごとに取得して大阪リージョンにコピーし、障害時に CloudFormation で環境を構築してデータを復元する',
        '大阪リージョンにデータベースのレプリカを常時稼働させてデータを複製し、アプリケーションサーバーは障害時に起動する',
        '大阪リージョンで縮小した規模の環境を常時稼働させ、障害時に本番の規模までスケールアウトする',
        '両方のリージョンで本番と同じ容量の環境を常時稼働させ、Amazon Route 53 で両方にトラフィックを振り分ける'
      ],
      answer: [0],
      explanation: 'RTO 24 時間、RPO 12 時間という緩い目標は、バックアップ＆リストアで満たせます。平常時の費用がバックアップの保管料だけで済むので、要件を満たす中で最も安い戦略です。',
      choiceNotes: [
        '正解。6 時間ごとのバックアップで RPO 12 時間を、4 時間で終わる構築と復元で RTO 24 時間を満たします。復旧先で常時動かすリソースがなく、最も安くなります。',
        'パイロットライトにあたります。目標は満たしますが、復旧先でデータベースを常時動かす費用がかかり、この目標に対しては過剰です。',
        'ウォームスタンバイにあたります。目標は満たしますが、復旧先で環境全体を常時動かす費用がかかります。',
        'マルチサイト アクティブ／アクティブにあたります。目標は満たしますが、費用が最も高い戦略です。'
      ],
      ref: { title: '信頼性の柱: REL13-BP02 定義された復旧戦略を使用して復旧目標を達成する', url: 'https://docs.aws.amazon.com/ja_jp/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_disaster_recovery.html' }
    },
    {
      id: 'c10-q15',
      domain: 4,
      type: 'single',
      text: 'ある EC サイトは、東京リージョンの Application Load Balancer、Auto Scaling グループの EC2 インスタンス、Amazon Aurora で構成されています。経営陣は、リージョン障害時の目標として「データの損失は 5 分以内」「1 時間以内にサービスを再開」を定めました。過去の訓練では、スナップショットからの復元と環境の構築に約 5 時間かかりました。平常時にかかる災害対策の費用は、できるだけ抑えたいと考えています。この目標を満たす構成のうち、最もコスト効率の高いものはどれですか。',
      choices: [
        'Aurora Global Database で大阪リージョンにデータを常時複製し、アプリケーションサーバーは AMI と起動テンプレートを用意しておいて障害時に起動する',
        'Aurora のスナップショットを 1 時間ごとに大阪リージョンにコピーし、障害時に環境を構築してデータを復元する',
        'Aurora Global Database で大阪リージョンにデータを常時複製し、縮小した台数のアプリケーションサーバーも常時稼働させる',
        '両方のリージョンでアプリケーションサーバーを本番と同じ台数で常時稼働させ、両方でリクエストを処理する'
      ],
      answer: [0],
      explanation: 'RPO 5 分には継続的なデータの複製が、RTO 1 時間には復元を伴わない復旧が必要です。データだけを常時複製し、サーバーは障害時に起動するパイロットライトが、目標を満たす中で平常時の費用が最も小さい構成です。',
      choiceNotes: [
        '正解。パイロットライトにあたります。データは通常 1 秒未満の遅延で複製され、サーバーの起動とスケールアウトは数十分で済みます。平常時に動かすアプリケーションサーバーはありません。',
        '1 時間ごとのコピーでは最大 1 時間分のデータを失い、復元と構築にも約 5 時間かかります。RPO も RTO も満たしません。',
        'ウォームスタンバイにあたります。目標は満たしますが、アプリケーションサーバーを常時動かす分だけ、パイロットライトより費用がかかります。',
        'マルチサイト アクティブ／アクティブにあたります。目標は満たしますが、本番と同じ容量を 2 つのリージョンで動かすので費用が最も高くなります。'
      ],
      ref: { title: 'AWS でのワークロードの災害対策: クラウドでの災害対策オプション', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html' }
    }
  ]
});
