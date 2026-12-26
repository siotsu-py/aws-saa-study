SAA.register({
  id: 9,
  title: 'セキュリティとデータ保護',
  summary: '暗号化とキー・証明書・認証情報の管理（KMS、CloudHSM、ACM、Secrets Manager）と、外部からの攻撃を防ぐ・見つけるサービス（WAF、Shield、GuardDuty など）、アプリケーションの認証（Cognito）を、要件から選べるように整理します。',
  tasks: ['1.2', '1.3'],
  sections: [
    {
      id: 's1',
      title: '多層防御と暗号化の基本',
      html: `
<p>この章では、データを守る仕組み（暗号化、キーと証明書、認証情報の管理）と、外部からの攻撃を防ぎ、見つける仕組みを扱います。土台になる考え方は<span class="k">多層防御</span>です。1 つの対策に頼らず、入口からデータまでの各層に対策を重ねて、どこかが破られても次の層で止めます。</p>
<figure class="fig"><svg viewBox="0 0 720 290" role="img" aria-label="多層防御の全体像。インターネット側からエッジ、VPC、インスタンス、データの順に層があり、エッジには AWS Shield・AWS WAF・CloudFront、VPC には Network Firewall・セキュリティグループ・ネットワーク ACL、インスタンスには Amazon Inspector・Secrets Manager・Amazon Cognito、データには AWS KMS・ACM・Amazon Macie を置く。全体を GuardDuty、Security Hub、Detective が監視する">
  <text class="t-s" x="24" y="22">インターネット側</text>
  <text class="t-s" x="692" y="22" text-anchor="end">守りたいデータ側</text>
  <rect class="b-o" x="24" y="32" width="140" height="56" rx="6"/>
  <text class="t-b" x="94" y="56" text-anchor="middle">エッジ</text>
  <text class="t-s" x="94" y="76" text-anchor="middle">入口で攻撃を止める</text>
  <line class="ln" x1="166" y1="60" x2="196" y2="60" marker-end="url(#arr)"/>
  <rect class="b-b" x="200" y="32" width="140" height="56" rx="6"/>
  <text class="t-b" x="270" y="56" text-anchor="middle">VPC</text>
  <text class="t-s" x="270" y="76" text-anchor="middle">通信を絞り検査する</text>
  <line class="ln" x1="342" y1="60" x2="372" y2="60" marker-end="url(#arr)"/>
  <rect class="b-g" x="376" y="32" width="140" height="56" rx="6"/>
  <text class="t-b" x="446" y="56" text-anchor="middle">インスタンス</text>
  <text class="t-s" x="446" y="76" text-anchor="middle">弱点と秘密を管理する</text>
  <line class="ln" x1="518" y1="60" x2="548" y2="60" marker-end="url(#arr)"/>
  <rect class="b-p" x="552" y="32" width="140" height="56" rx="6"/>
  <text class="t-b" x="622" y="56" text-anchor="middle">データ</text>
  <text class="t-s" x="622" y="76" text-anchor="middle">暗号化して見張る</text>
  <text class="t" x="94" y="120" text-anchor="middle">AWS Shield</text>
  <text class="t" x="94" y="146" text-anchor="middle">AWS WAF</text>
  <text class="t" x="94" y="172" text-anchor="middle">CloudFront</text>
  <text class="t" x="270" y="120" text-anchor="middle">Network Firewall</text>
  <text class="t" x="270" y="146" text-anchor="middle">セキュリティグループ</text>
  <text class="t" x="270" y="172" text-anchor="middle">ネットワーク ACL</text>
  <text class="t" x="446" y="120" text-anchor="middle">Amazon Inspector</text>
  <text class="t" x="446" y="146" text-anchor="middle">Secrets Manager</text>
  <text class="t" x="446" y="172" text-anchor="middle">Amazon Cognito</text>
  <text class="t" x="622" y="120" text-anchor="middle">AWS KMS</text>
  <text class="t" x="622" y="146" text-anchor="middle">ACM（TLS）</text>
  <text class="t" x="622" y="172" text-anchor="middle">Amazon Macie</text>
  <rect class="b" x="24" y="200" width="668" height="64" rx="6"/>
  <text class="t" x="358" y="226" text-anchor="middle">全体を見張る: GuardDuty（脅威の検出）・Security Hub（集約）・Detective（調査）</text>
  <text class="t-s" x="358" y="248" text-anchor="middle">操作の記録と設定の評価は CloudTrail・Config（第 12 章）、権限の管理は IAM（第 2 章）</text>
</svg><figcaption>図9-1 多層防御: 各層に置くセキュリティサービス</figcaption></figure>
<p>IAM（第 2 章）とセキュリティグループ・ネットワーク ACL（第 3 章）は別の章で学ぶので、この章では図のそれ以外のサービスを順に見ていきます。試験では「どの層の、何を防ぐ（見つける）サービスか」を取り違えさせる選択肢が多いので、層と役割を対応させて覚えます。</p>

<h3>保管時の暗号化と転送中の暗号化</h3>
<p>暗号化は、守るデータの状態によって 2 つに分かれます。問題文がどちらを求めているのかを、最初に見分けてください。</p>
<table>
<thead><tr><th>種類</th><th>守る対象</th><th>主な手段</th></tr></thead>
<tbody>
<tr><th>保管時の暗号化</th><td>ディスクやオブジェクトとして保存されているデータ</td><td>各サービスの暗号化機能と <span class="k">AWS KMS</span> のキー</td></tr>
<tr><th>転送中の暗号化</th><td>ネットワークを流れているデータ</td><td><span class="k">TLS</span>（HTTPS）。証明書は ACM で管理する</td></tr>
</tbody>
</table>
<p>保管時の暗号化には、「どこで暗号化するか」の違いもあります。<span class="k">サーバー側の暗号化</span>は、AWS のサービスがデータを保存する直前に暗号化し、読み出すときに復号する方式で、アプリケーションの変更は要りません。<span class="k">クライアント側の暗号化</span>は、アプリケーションがデータを送る前に自分で暗号化する方式で、AWS には暗号化済みのデータしか渡りません。</p>

<h3>エンベロープ暗号化</h3>
<p>KMS キーで直接暗号化できるデータは <span class="k">4,096 バイト</span>までです。それより大きなデータは、<span class="k">データキー</span>という別のキーで暗号化し、そのデータキーを KMS キーで暗号化します。キーを「封筒」に入れて守るこの方式を<span class="k">エンベロープ暗号化</span>と呼びます。</p>
<figure class="fig"><svg viewBox="0 0 720 290" role="img" aria-label="エンベロープ暗号化の流れ。AWS KMS が平文のデータキーと暗号化されたデータキーを返す。平文のデータキーでデータを暗号化して破棄し、暗号化されたデータと暗号化されたデータキーを一緒に保存する。復号するときは暗号化されたデータキーを KMS に送って平文に戻す">
  <rect class="b-o" x="24" y="40" width="150" height="120" rx="6"/>
  <text class="t-b" x="99" y="84" text-anchor="middle">AWS KMS</text>
  <text class="t" x="99" y="108" text-anchor="middle">KMS キー</text>
  <text class="t-s" x="99" y="130" text-anchor="middle">KMS の外に出ない</text>
  <line class="ln" x1="174" y1="72" x2="296" y2="72" marker-end="url(#arr)"/>
  <text class="t-s" x="235" y="62" text-anchor="middle">GenerateDataKey</text>
  <line class="ln" x1="174" y1="132" x2="296" y2="132" marker-end="url(#arr)"/>
  <rect class="b-g" x="300" y="50" width="170" height="44" rx="6"/>
  <text class="t" x="385" y="77" text-anchor="middle">平文のデータキー</text>
  <rect class="b-p" x="300" y="110" width="170" height="44" rx="6"/>
  <text class="t" x="385" y="137" text-anchor="middle">暗号化されたデータキー</text>
  <rect class="zone" x="506" y="24" width="194" height="150" rx="8"/>
  <text class="t-b" x="603" y="46" text-anchor="middle">一緒に保存する</text>
  <rect class="b-p" x="518" y="56" width="170" height="40" rx="6"/>
  <text class="t" x="603" y="81" text-anchor="middle">暗号化されたデータ</text>
  <rect class="b-p" x="518" y="112" width="170" height="40" rx="6"/>
  <text class="t" x="603" y="137" text-anchor="middle">暗号化されたデータキー</text>
  <line class="ln" x1="470" y1="74" x2="514" y2="74" marker-end="url(#arr)"/>
  <line class="ln" x1="470" y1="132" x2="514" y2="132" marker-end="url(#arr)"/>
  <text class="t" x="24" y="208">暗号化: 平文のデータキーでデータを暗号化し、平文のキーはすぐに破棄する</text>
  <text class="t" x="24" y="236">保存: 暗号化されたデータと、暗号化されたデータキーを一緒に保存する</text>
  <text class="t" x="24" y="264">復号: 暗号化されたデータキーを KMS に送って平文に戻し、そのキーでデータを復号する</text>
</svg><figcaption>図9-2 エンベロープ暗号化（データキーと KMS キー）</figcaption></figure>
<p>KMS にデータキーの生成を頼むと、平文のデータキーと、KMS キーで暗号化されたデータキーの 2 つが返ります。平文のキーでデータを暗号化したらすぐに破棄し、暗号化されたデータキーをデータと一緒に保存します。大きなデータそのものを KMS に送らずに済み、KMS キーは KMS の外に出ないので、<strong>KMS キーへのアクセス権を管理すればデータ全体を守れる</strong>ことになります。S3 や EBS などの暗号化機能も、内部ではこの方式を使っています。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>保管時の暗号化 → KMS。転送中の暗号化 → TLS と ACM の証明書。問題文がどちらを求めているかを先に見分ける。</li>
<li>「アプリケーションを変更せずに暗号化」→ サービスのサーバー側の暗号化。「AWS に平文を渡さない」→ クライアント側の暗号化。</li>
<li>大きなデータはデータキーで暗号化し、データキーを KMS キーで暗号化する（エンベロープ暗号化）。</li>
<li>1 つの層の対策で済ませず、エッジ・ネットワーク・インスタンス・データの各層に対策を置くのが多層防御。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'AWS KMS によるキー管理',
      html: `
<p>AWS Key Management Service（AWS KMS）は、暗号化キーの作成、保管、使用の制御を行うマネージドサービスです。S3、EBS、RDS など多くのサービスの暗号化機能と連携していて、キーがいつ誰に使われたかは CloudTrail に記録されます。KMS キーは FIPS 140-3 レベル 3 の検証を受けた HSM（ハードウェアセキュリティモジュール）で保護され、暗号化されていない状態で KMS の外に出ることはありません。</p>

<h3>KMS キーの 3 つの種類</h3>
<table>
<thead><tr><th></th><th>カスタマーマネージドキー</th><th>AWS マネージドキー</th><th>AWS 所有キー</th></tr></thead>
<tbody>
<tr><th>作成と管理</th><td>利用者が作成し、管理する</td><td>AWS のサービスが利用者のアカウント内に作成する（エイリアスは aws/ebs のような形）</td><td>AWS のサービスが自分のアカウントで所有する。利用者からは見えない</td></tr>
<tr><th>キーポリシーの変更</th><td><span class="k">できる</span></td><td>できない</td><td>できない</td></tr>
<tr><th>別のアカウントからの使用</th><td>許可できる</td><td><span class="k">できない</span></td><td>—</td></tr>
<tr><th>自動ローテーション</th><td>任意で有効にする。間隔も選べる</td><td>毎年、自動で行われる（変更できない）</td><td>サービスが管理する</td></tr>
<tr><th>CloudTrail での監査</th><td>できる</td><td>できる</td><td>できない</td></tr>
<tr><th>料金</th><td>キーごとの月額とリクエスト</td><td>月額なし。リクエストに課金</td><td>なし</td></tr>
</tbody>
</table>
<p>選び方の基本は「自分で管理したいことがあるか」です。キーポリシーを自分で決めたい、別のアカウントと共有したい、ローテーションの間隔を決めたい、キーを無効化・削除できるようにしたい、という要件が 1 つでもあれば<span class="k">カスタマーマネージドキー</span>を選びます。そうした要件がなく、暗号化されていれば十分なら、AWS マネージドキーや AWS 所有キーのほうが手間も費用もかかりません。</p>
<p>KMS キーは<span class="k">リージョンごと</span>のリソースです。通常のキーは作成したリージョンの外では使えないので、暗号化したスナップショットを別のリージョンへコピーするときは、コピー先のリージョンにあるキーを指定します。</p>

<h3>キーへのアクセス制御</h3>
<p>KMS キーを使えるかどうかは、次の 3 つの仕組みで決まります。</p>
<ul>
<li><strong>キーポリシー</strong>: キーに付けるリソースベースのポリシーで、<span class="k">すべての KMS キーに必ず</span>存在します。キーへのアクセス制御の中心です。</li>
<li><strong>IAM ポリシー</strong>: <span class="k">キーポリシーが認めている場合に限って</span>有効です。既定のキーポリシーには「このアカウントの IAM ポリシーに任せる」という内容が入っているので、同じアカウント内では IAM ポリシーで権限を与えられます。</li>
<li><strong>グラント（権限付与）</strong>: ポリシーを書き換えずに、特定のプリンシパルへキーの使用を許可する仕組みです。作って、使って、消せるので<span class="k">一時的な権限</span>に向き、AWS のサービスが利用者に代わってキーを使うときにも使われます。</li>
</ul>

<h3>別のアカウントからキーを使う</h3>
<p>別のアカウントのユーザーやロールにキーを使わせるには、<strong>2 か所の許可</strong>が必要です。キーを所有するアカウントの<span class="k">キーポリシー</span>で相手のアカウント（またはロール）を許可し、相手のアカウントでは <span class="k">IAM ポリシー</span>でそのキーの使用を許可します。どちらか一方だけでは使えません。</p>
<figure class="fig"><svg viewBox="0 0 720 290" role="img" aria-label="別のアカウントから KMS キーを使うための 2 つの許可。キーを所有するアカウント A のキーポリシーでアカウント B に使用を許可し、アカウント B の IAM ポリシーでロールにそのキーの使用を許可する。両方がそろってはじめて使える">
  <rect class="zone" x="20" y="20" width="300" height="220" rx="8"/>
  <text class="t-b" x="36" y="46">アカウント A（キーの所有者）</text>
  <rect class="b-o" x="40" y="70" width="260" height="46" rx="6"/>
  <text class="t" x="170" y="98" text-anchor="middle">カスタマーマネージドキー</text>
  <line class="ln-d" x1="170" y1="116" x2="170" y2="150"/>
  <rect class="b-p" x="40" y="150" width="260" height="64" rx="6"/>
  <text class="t-b" x="170" y="177" text-anchor="middle">キーポリシー</text>
  <text class="t-s" x="170" y="198" text-anchor="middle">アカウント B に使用を許可する</text>
  <rect class="zone" x="400" y="20" width="300" height="220" rx="8"/>
  <text class="t-b" x="416" y="46">アカウント B（キーの利用者）</text>
  <rect class="b-b" x="420" y="70" width="260" height="46" rx="6"/>
  <text class="t" x="550" y="98" text-anchor="middle">IAM ロール（アプリケーション）</text>
  <line class="ln-d" x1="550" y1="116" x2="550" y2="150"/>
  <rect class="b-p" x="420" y="150" width="260" height="64" rx="6"/>
  <text class="t-b" x="550" y="177" text-anchor="middle">IAM ポリシー</text>
  <text class="t-s" x="550" y="198" text-anchor="middle">アカウント A のキーの使用を許可する</text>
  <line class="ln" x1="420" y1="93" x2="304" y2="93" marker-end="url(#arr)"/>
  <text class="t-s" x="360" y="83" text-anchor="middle">キーを使用</text>
  <text class="t" x="360" y="270" text-anchor="middle">キーポリシーと IAM ポリシーの両方がそろって、はじめてキーを使える</text>
</svg><figcaption>図9-3 別のアカウントから KMS キーを使うための 2 つの許可</figcaption></figure>
<p>AWS マネージドキーはキーポリシーを変更できないので、別のアカウントから使わせることができません。そのため、<strong>暗号化した EBS スナップショットや RDS スナップショットを別のアカウントと共有する</strong>には、カスタマーマネージドキーで暗号化し、そのキーの使用も相手に許可します。AWS マネージドキーで暗号化済みのスナップショットは、カスタマーマネージドキーを指定してコピーしてから共有します（EBS スナップショットでは、コピーせずにカスタマーマネージドキーを追加で関連付けて共有する方法もあります）。どの方法でも、相手に使用を許可するのはカスタマーマネージドキーです。</p>

<h3>キーのローテーション</h3>
<p>カスタマーマネージドキーでは<span class="k">自動キーローテーション</span>を有効にできます。既定の間隔は <span class="k">365 日</span>で、<span class="k">90〜2,560 日</span>の範囲で変更できます。すぐに切り替えたいときは、オンデマンドでローテーションを実行することもできます。</p>
<p>ローテーションで新しくなるのは<strong>キーマテリアル（暗号化に使う秘密の値）だけ</strong>で、キー ID、ARN、エイリアス、キーポリシーは変わりません。古いキーマテリアルは KMS が保持し続け、過去に暗号化したデータは自動的に正しいキーマテリアルで復号されます。したがって、<span class="k">アプリケーションの変更もデータの再暗号化も不要</span>です。</p>
<p>自動ローテーションの対象は、KMS が生成したキーマテリアルを持つ対称暗号化キーです。非対称キーや、次の節で扱うカスタムキーストアのキーは対象外なので、新しいキーを作ってエイリアスを付け替える<strong>手動ローテーション</strong>を行います。</p>

<h3>マルチリージョンキー</h3>
<p><span class="k">マルチリージョンキー</span>は、<strong>同じキー ID とキーマテリアル</strong>を持つキーを複数のリージョンに置ける機能です。プライマリキーを作り、必要なリージョンにレプリカキーを作成します。あるリージョンで暗号化したデータを、別のリージョンで再暗号化も KMS へのリージョンをまたぐ呼び出しもなしに復号できます。災害対策用のリージョンで暗号化データを読む構成や、複数のリージョンで動くアプリケーションのクライアント側の暗号化に向いています。</p>
<p>ただし、キーが自動で複製されるわけではなく、キーポリシーなどはリージョンごとに管理します。リージョンをまたいで同じキーを使う要件がなければ、リージョンごとに独立した通常のキーを使うほうが単純です。</p>

<h3>インポートしたキーマテリアル</h3>
<p>「キーは自社の設備で生成しなければならない」という要件には、KMS キーにキーマテリアルを<span class="k">インポート</span>する方法（BYOK）で対応します。キーマテリアルに有効期限を設定でき、必要なら即座に削除して後で再びインポートすることもできます。元のキーマテリアルを AWS の外で保管し続ける責任は利用者にあり、自動ローテーションは使えません。</p>

<h3>キーの削除</h3>
<p>KMS キーを削除すると、そのキーで暗号化したデータは二度と復号できません。そのため即時の削除はできず、<span class="k">7〜30 日</span>の待機期間（既定は 30 日）を指定して削除を予約します。待機期間中はキーを使えず、期間内なら削除を取り消せます。本当に不要か確信が持てないときは、いつでも元に戻せる<span class="k">無効化</span>を先に行います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>キーポリシーを制御したい、別アカウントと共有したい、ローテーションの間隔を決めたい → カスタマーマネージドキー。</li>
<li>別アカウントからキーを使う → キーポリシー（所有側）と IAM ポリシー（利用側）の両方が必要。</li>
<li>暗号化したスナップショットを別アカウントへ共有 → カスタマーマネージドキーで暗号化する。AWS マネージドキーのままでは共有できない。</li>
<li>「定期的にキーをローテーション。アプリケーションは変更しない」→ カスタマーマネージドキーの自動ローテーション。</li>
<li>別のリージョンで再暗号化なしに復号したい → マルチリージョンキー。自社で生成したキーを使いたい → キーマテリアルのインポート。</li>
<li>キーを誤って失いたくない → まず無効化。削除は 7〜30 日の待機期間つきで、期間内なら取り消せる。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: 'AWS CloudHSM と AWS Certificate Manager',
      html: `
<p>この節では、専有の HSM でキーを管理する AWS CloudHSM と、TLS 証明書を管理する AWS Certificate Manager（ACM）を扱います。前者は KMS では満たせない特別な要件のため、後者は転送中の暗号化のためのサービスです。</p>

<h3>AWS CloudHSM</h3>
<p><span class="k">AWS CloudHSM</span> は、利用者<span class="k">専有（シングルテナント）</span>の HSM を、自分の VPC 内のクラスターとして使えるサービスです。HSM 内のキーとユーザーは利用者だけが管理します。FIPS モードのクラスターの HSM は、FIPS 140-2 または FIPS 140-3 のレベル 3 の検証を受けています。</p>
<p>アプリケーションからは <span class="k">PKCS #11</span> や JCE などの業界標準の API で利用するので、オンプレミスの HSM を使っていたシステムを少ない変更で移行できます。Web サーバーの TLS 処理のオフロード、Oracle データベースの透過的データ暗号化（TDE）のキーの保管、自社の認証局の秘密鍵の保管が代表的な用途です。可用性は利用者の設計次第で、HSM を複数のアベイラビリティーゾーンに配置して冗長化します。</p>
<p>KMS のキーも HSM で保護されていますが、その HSM は AWS が運用する共有の設備です。「<strong>専有の HSM にキーを置く</strong>」「HSM を自社で直接管理する」ことが規制などで明示的に求められる場合に CloudHSM を選びます。さらに、その HSM のキーを S3 や EBS など AWS のサービスの暗号化に使いたい場合は、KMS の<span class="k">カスタムキーストア</span>（AWS CloudHSM キーストア）を使います。KMS の操作方法とサービス連携はそのままで、キーマテリアルは自分の CloudHSM クラスターの中で生成・保管されます。</p>
<table>
<thead><tr><th>要件</th><th>選ぶもの</th></tr></thead>
<tbody>
<tr><th>AWS のサービスのデータを暗号化したい。運用の手間は最小にしたい</th><td>AWS KMS（標準のキーストア）</td></tr>
<tr><th>専有の HSM にキーを置き、かつ AWS のサービスの暗号化に使いたい</th><td>KMS のカスタムキーストアと CloudHSM クラスター</td></tr>
<tr><th>PKCS #11 などの標準 API で、アプリケーションから直接 HSM を使いたい</th><td>AWS CloudHSM</td></tr>
</tbody>
</table>
<div class="note"><h4>カスタムキーストアの制約</h4>
<p>カスタムキーストアで使えるのは対称暗号化キーだけで、自動ローテーション、マルチリージョンキー、キーマテリアルのインポートは使えません。クラスターの運用と費用も利用者の負担になります。安全性が標準のキーストアより高いわけではないので、規制上の要件がある場合に限って選びます。</p></div>

<h3>AWS Certificate Manager（ACM）</h3>
<p><span class="k">AWS Certificate Manager（ACM）</span>は、TLS 証明書の発行、保管、更新を行うサービスです。パブリック証明書は追加料金なしで発行でき、<span class="k">Elastic Load Balancing、CloudFront、API Gateway</span> などの連携サービスに関連付けて HTTPS を終端します。</p>
<p>ACM が発行した証明書は<span class="k">自動で更新</span>されます。条件は、ドメインの所有確認を <span class="k">DNS 検証</span>（指定された CNAME レコードを DNS に登録する方法）で行ってそのレコードを残してあること、そして証明書がサービスで使われていることです。メール検証を選んだ証明書は、期限が近づくと届くメールに対応する必要があります。</p>
<p>他社の認証局で発行した証明書を ACM に<span class="k">インポート</span>して使うこともできますが、インポートした証明書は<strong>自動更新されません</strong>。期限を監視し、新しい証明書を取得して再インポートするのは利用者の責任です。期限が近づいたことは Amazon EventBridge のイベントで検知できます。</p>
<p>証明書は<span class="k">リージョンごと</span>のリソースで、リージョン間でコピーできません。ロードバランサーで使う証明書は、そのロードバランサーと同じリージョンで要求します。例外として覚えるのが CloudFront で、CloudFront に関連付ける証明書は必ず<span class="k">米国東部（バージニア北部）</span>リージョンで要求またはインポートします。</p>
<p>社内のシステム同士の通信など、インターネットから信頼される必要のない証明書には <span class="k">AWS Private CA</span> を使います。認証局のサーバーを自分で運用せずに、プライベートな認証局の階層（ルート CA と下位 CA）を作って証明書を発行できます。</p>
<div class="note"><h4>EC2 上のサーバーで証明書を使う</h4>
<p>ACM の通常のパブリック証明書は、連携サービスに関連付けて使うものです。EC2 インスタンスやオンプレミスのサーバーに証明書を直接導入したい場合は、「エクスポート可能」として発行したパブリック証明書か、AWS Private CA が発行した証明書をエクスポートして使います。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>専有（シングルテナント）の HSM、HSM の直接管理、PKCS #11 → CloudHSM。それ以外の暗号化の要件は KMS で足りる。</li>
<li>専有の HSM のキーを AWS のサービスの暗号化に使いたい → KMS のカスタムキーストア。</li>
<li>ALB や CloudFront で HTTPS を使い、証明書の更新作業をなくしたい → ACM が発行する証明書（DNS 検証）。</li>
<li>インポートした証明書は自動更新されない。期限の監視と再インポートが必要。</li>
<li>CloudFront 用の証明書はバージニア北部リージョン、ALB 用は ALB と同じリージョン。</li>
<li>社内向けのプライベートな証明書 → AWS Private CA。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: '認証情報の管理: Secrets Manager と Parameter Store',
      html: `
<p>データベースのパスワードや外部サービスの API キーをソースコードや設定ファイルに書き込むと、コードを読める人すべてに漏れ、変更のたびに再デプロイが必要になります。認証情報は専用のサービスに保管し、アプリケーションが<strong>実行時に取得</strong>する構成にします。</p>

<h3>AWS Secrets Manager</h3>
<p><span class="k">AWS Secrets Manager</span> は、データベースの認証情報、API キー、OAuth トークンなどのシークレットを保管し、取得とローテーションを管理するサービスです。シークレットは KMS のキーで暗号化され、誰が取得できるかは IAM ポリシーなどで制御します。</p>
<p>最大の特徴は<span class="k">自動ローテーション</span>です。スケジュールを設定すると、シークレットの値とデータベース側のパスワードの両方が定期的に更新されます。アプリケーションは毎回 Secrets Manager から最新の値を取得するので、ローテーションのたびにコードや設定を変える必要がありません。</p>
<figure class="fig"><svg viewBox="0 0 720 250" role="img" aria-label="Secrets Manager の利用の流れ。アプリケーションは実行時に Secrets Manager から認証情報を取得し、それを使って RDS データベースに接続する。自動ローテーションがスケジュールに従ってシークレットの値とデータベースのパスワードの両方を更新する">
  <polyline class="ln" points="110,70 110,38 610,38 610,66" marker-end="url(#arr)"/>
  <text class="t-s" x="360" y="28" text-anchor="middle">取得した認証情報で接続する</text>
  <rect class="b-b" x="30" y="70" width="160" height="50" rx="6"/>
  <text class="t" x="110" y="100" text-anchor="middle">アプリケーション</text>
  <line class="ln" x1="190" y1="95" x2="276" y2="95" marker-end="url(#arr)"/>
  <text class="t-s" x="233" y="85" text-anchor="middle">実行時に取得</text>
  <rect class="b-o" x="280" y="70" width="170" height="50" rx="6"/>
  <text class="t-b" x="365" y="100" text-anchor="middle">Secrets Manager</text>
  <rect class="b-p" x="530" y="70" width="160" height="50" rx="6"/>
  <text class="t" x="610" y="100" text-anchor="middle">RDS データベース</text>
  <rect class="b-g" x="280" y="180" width="170" height="54" rx="6"/>
  <text class="t-b" x="365" y="203" text-anchor="middle">自動ローテーション</text>
  <text class="t-s" x="365" y="222" text-anchor="middle">スケジュールで定期実行</text>
  <line class="ln" x1="365" y1="180" x2="365" y2="124" marker-end="url(#arr)"/>
  <text class="t-s" x="375" y="156">シークレットを更新</text>
  <polyline class="ln" points="450,207 610,207 610,124" marker-end="url(#arr)"/>
  <text class="t-s" x="530" y="197" text-anchor="middle">パスワードを変更</text>
  <text class="t-s" x="110" y="200" text-anchor="middle">コードや設定ファイルに</text>
  <text class="t-s" x="110" y="218" text-anchor="middle">パスワードを書かない</text>
</svg><figcaption>図9-4 Secrets Manager による認証情報の取得と自動ローテーション</figcaption></figure>
<p>ローテーションの方法は 2 つあります。<strong>マネージドローテーション</strong>は、シークレットを管理するサービスがローテーションまで行う方式で、Lambda 関数は要りません。たとえば Amazon RDS で「マスターユーザーのパスワードを Secrets Manager で管理する」設定にすると、RDS がパスワードを生成して Secrets Manager に保存し、既定では <span class="k">7 日</span>ごとにローテーションします。それ以外のシークレットには、<span class="k">Lambda 関数</span>によるローテーションを設定します。</p>
<p>シークレットは<span class="k">他のリージョンへレプリケート</span>でき、プライマリでローテーションされた値はレプリカにも伝わります。複数のリージョンで動くアプリケーションや、災害対策用のリージョンでも同じシークレットを使えます。</p>

<h3>Systems Manager Parameter Store</h3>
<p>AWS Systems Manager の <span class="k">Parameter Store</span> は、設定値を<span class="k">階層的な名前</span>（/app/prod/db-url のようなパス）で保管するサービスです。接続先の URL や機能の切り替えフラグのような設定値の保管に向いています。<span class="k">SecureString</span> 型を使えば、値を KMS で暗号化して保管できます。標準ティアのパラメータは追加料金なしで使えます。</p>
<p>ただし、Parameter Store には<strong>自動ローテーションの機能がありません</strong>。AWS も、パスワードや API キーなどの認証情報には Secrets Manager を使うことを推奨しています。</p>
<table>
<thead><tr><th></th><th>Secrets Manager</th><th>Parameter Store</th></tr></thead>
<tbody>
<tr><th>主な用途</th><td>認証情報（データベースのパスワード、API キーなど）</td><td>設定値。暗号化が必要な値は SecureString</td></tr>
<tr><th>自動ローテーション</th><td><span class="k">あり</span>（マネージド、または Lambda 関数）</td><td><span class="k">なし</span></td></tr>
<tr><th>料金</th><td>シークレットの数と API 呼び出しに課金</td><td>標準ティアは無料</td></tr>
</tbody>
</table>
<div class="note"><h4>AWS のサービスを呼び出すための認証情報</h4>
<p>AWS の API を呼ぶためのアクセスキーは、どちらのサービスにも保管しません。EC2 インスタンスや Lambda 関数には IAM ロールを割り当て、一時的な認証情報を使います（第 2 章）。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「データベースの認証情報を自動でローテーション」「コードに埋め込まない」→ Secrets Manager。</li>
<li>RDS のマスターパスワードを最小の手間で管理・ローテーション → RDS と Secrets Manager の連携（マネージドローテーション）。</li>
<li>ローテーションの要らない設定値を低コストで保管 → Parameter Store。暗号化するなら SecureString。</li>
<li>「Parameter Store に保存して、自作の仕組みでローテーションする」は、運用負荷を最小にする要件では選ばない。</li>
<li>AWS へのアクセスには、保管したアクセスキーではなく IAM ロールを使う。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'サービスごとの暗号化とデータの保護',
      html: `
<p>暗号化の設定方法はサービスごとに少しずつ違います。試験でよく問われるのは、<strong>既存の暗号化されていないリソースをどう暗号化するか</strong>と、<strong>転送中の暗号化をどう強制するか</strong>の 2 点です。</p>

<h3>保管時の暗号化の選択肢</h3>
<table>
<thead><tr><th>サービス</th><th>既定の状態と選択肢</th><th>暗号化されていない既存のリソースを暗号化するには</th></tr></thead>
<tbody>
<tr><th>Amazon S3</th><td>すべてのバケットで <span class="k">SSE-S3</span> による暗号化が既定で有効。KMS キーを使う SSE-KMS などに変更できる（詳細は第 5 章）</td><td>—（新しいオブジェクトは自動で暗号化される）</td></tr>
<tr><th>Amazon EBS</th><td>ボリュームの作成時に指定する。<span class="k">「デフォルトで暗号化」</span>をリージョン単位で有効にすると、新しいボリュームがすべて暗号化される</td><td><span class="k">スナップショット</span>を取り、暗号化を指定してコピーまたは復元し、新しいボリュームを作る</td></tr>
<tr><th>Amazon RDS</th><td>DB インスタンスの<span class="k">作成時</span>に指定する。バックアップ、スナップショット、リードレプリカも暗号化される</td><td>設定の変更では暗号化できない。スナップショットから KMS キーを指定して復元するなど、新しい DB インスタンスを作って切り替える</td></tr>
<tr><th>Amazon EFS</th><td>ファイルシステムの作成時に指定する。作成後は変更できない</td><td>暗号化した新しいファイルシステムを作り、データを移す</td></tr>
<tr><th>Amazon DynamoDB</th><td><span class="k">常に暗号化</span>される。既定は AWS 所有キーで、AWS マネージドキーやカスタマーマネージドキーに変更できる</td><td>—</td></tr>
</tbody>
</table>
<p>EBS と RDS に共通するのは、<strong>暗号化の有無は作成時に決まり、後から設定の変更では切り替えられない</strong>という点です。「稼働中の暗号化されていないデータベースを暗号化したい」という問題では、スナップショットなどを経由して暗号化された新しいリソースを作る選択肢が正解になります。EBS の「デフォルトで暗号化」も、既存のボリュームには影響しません。</p>

<h3>S3 バケットキーで KMS の費用を下げる</h3>
<p>SSE-KMS では、通常はオブジェクトへのリクエストのたびに S3 から KMS への呼び出しが発生します。オブジェクト数やアクセスが非常に多いワークロードでは、この KMS へのリクエストの料金が大きくなります。<span class="k">S3 バケットキー</span>を有効にすると、S3 がバケット単位の短期間のキーを使ってデータキーを作るようになり、KMS へのリクエストが減って、その費用を最大 99% 削減できます。アプリケーションの変更は要らず、KMS キーで暗号化するという要件も満たしたままです。なお、バケットキーが使われるのは有効にした後に書き込まれたオブジェクトで、既存のオブジェクトに適用するにはコピーし直します。</p>

<h3>転送中の暗号化を強制する</h3>
<p>AWS のサービスは TLS での接続に対応していますが、<strong>暗号化されていない接続を拒否する</strong>には明示的な設定が要ります。</p>
<ul>
<li><strong>S3</strong>: バケットポリシーで、条件キー <span class="k">aws:SecureTransport</span> が false のリクエストを拒否します。</li>
<li><strong>ALB・CloudFront</strong>: ACM の証明書で HTTPS を受け付けます。CloudFront では、ビューワープロトコルポリシーで HTTP を HTTPS へリダイレクトするか、HTTPS だけを許可します。</li>
<li><strong>RDS</strong>: クライアントから SSL/TLS で接続します。</li>
<li><strong>EFS</strong>: マウント時に TLS を有効にします（EFS マウントヘルパーを使います）。</li>
</ul>
<p>ALB で HTTPS を終端すると、ALB からターゲットまでは別の接続になります。クライアントからターゲットまで暗号化を解かずに届けたい場合は、Network Load Balancer の TCP リスナーで、暗号化されたままターゲットへ渡します。</p>

<h3>データの分類・保持・ガバナンス</h3>
<p>暗号化のほかに、データを守るために決めておくことが 3 つあります。どのデータが機密かを知る（分類）、必要な期間だけ確実に残す（保持）、決めたとおりに扱われているかを確かめる（ガバナンス）です。それぞれ詳しく扱う章を示します。</p>
<table>
<thead><tr><th>目的</th><th>使うサービス・機能</th></tr></thead>
<tbody>
<tr><th>機密データがどこにあるかを把握する</th><td>Amazon Macie（この章の後半）</td></tr>
<tr><th>削除や上書きができない状態で一定期間保持する</th><td>S3 オブジェクトロック（第 5 章）</td></tr>
<tr><th>バックアップを一元的に管理する</th><td>AWS Backup（第 10 章）</td></tr>
<tr><th>操作を記録し、設定がルールに沿っているかを評価する</th><td>AWS CloudTrail、AWS Config（第 12 章）</td></tr>
<tr><th>AWS 側の統制についての監査レポートを入手する</th><td>AWS Artifact（第 1 章）</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>暗号化されていない EBS ボリュームや RDS の DB インスタンスは、設定の変更では暗号化できない → スナップショットを経由して、暗号化された新しいリソースを作る。</li>
<li>今後作る EBS ボリュームを必ず暗号化する → EBS の「デフォルトで暗号化」（リージョン単位の設定）。</li>
<li>S3 への暗号化されていない接続を禁止 → バケットポリシーで aws:SecureTransport が false のリクエストを拒否。</li>
<li>SSE-KMS の KMS リクエスト料金が高い → S3 バケットキーを有効にする。</li>
<li>保持や改ざん防止は S3 オブジェクトロック（第 5 章）、記録と評価は CloudTrail と Config（第 12 章）。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: '外部からの攻撃を防ぐ: WAF・Shield・Firewall Manager・Network Firewall',
      html: `
<p>インターネットに公開したアプリケーションは、不正なリクエスト（SQL インジェクションなど）と、大量の通信でサービスを止めようとする DDoS 攻撃にさらされます。AWS には防ぐ対象の違うサービスがあり、<strong>どのレイヤーの何を防ぐか</strong>で使い分けます。</p>
<figure class="fig"><svg viewBox="0 0 720 310" role="img" aria-label="外部からの攻撃を防ぐサービスの配置。インターネットからのリクエストは CloudFront、ALB、EC2 の順に届き、CloudFront と ALB には AWS WAF と AWS Shield の保護を付ける。EC2 から外向きの通信は VPC 内の Network Firewall を通り、許可したドメインだけがインターネットへ出られる">
  <rect class="zone" x="345" y="20" width="355" height="270" rx="8"/>
  <text class="t-b" x="361" y="44">VPC</text>
  <rect class="b-o" x="180" y="56" width="120" height="50" rx="6"/>
  <text class="t-b" x="240" y="77" text-anchor="middle">AWS WAF</text>
  <text class="t-b" x="240" y="96" text-anchor="middle">AWS Shield</text>
  <line class="ln-d" x1="240" y1="106" x2="240" y2="124"/>
  <rect class="b-o" x="410" y="56" width="120" height="50" rx="6"/>
  <text class="t-b" x="470" y="77" text-anchor="middle">AWS WAF</text>
  <text class="t-b" x="470" y="96" text-anchor="middle">AWS Shield</text>
  <line class="ln-d" x1="470" y1="106" x2="470" y2="124"/>
  <rect class="b" x="20" y="124" width="110" height="50" rx="6"/>
  <text class="t" x="75" y="154" text-anchor="middle">インターネット</text>
  <line class="ln" x1="130" y1="149" x2="176" y2="149" marker-end="url(#arr)"/>
  <rect class="b-b" x="180" y="124" width="120" height="50" rx="6"/>
  <text class="t" x="240" y="154" text-anchor="middle">CloudFront</text>
  <line class="ln" x1="300" y1="149" x2="406" y2="149" marker-end="url(#arr)"/>
  <rect class="b-b" x="410" y="124" width="120" height="50" rx="6"/>
  <text class="t" x="470" y="154" text-anchor="middle">ALB</text>
  <line class="ln" x1="530" y1="149" x2="576" y2="149" marker-end="url(#arr)"/>
  <rect class="b-b" x="580" y="124" width="100" height="50" rx="6"/>
  <text class="t" x="630" y="154" text-anchor="middle">EC2</text>
  <rect class="b-p" x="375" y="214" width="180" height="56" rx="6"/>
  <text class="t-b" x="465" y="238" text-anchor="middle">Network Firewall</text>
  <text class="t-s" x="465" y="257" text-anchor="middle">ドメインや通信内容で制御</text>
  <polyline class="ln" points="630,174 630,242 559,242" marker-end="url(#arr)"/>
  <polyline class="ln" points="375,242 75,242 75,178" marker-end="url(#arr)"/>
  <text class="t-s" x="212" y="232" text-anchor="middle">外向きの通信（許可したドメインだけ）</text>
  <text class="t-s" x="75" y="114" text-anchor="middle">Web リクエスト</text>
</svg><figcaption>図9-5 外部からの攻撃を防ぐサービスの配置</figcaption></figure>

<h3>AWS WAF</h3>
<p><span class="k">AWS WAF</span> は、HTTP(S) のリクエストの中身を検査する<span class="k">レイヤー 7</span>（アプリケーション層）のファイアウォールです。ルールをまとめた<span class="k">ウェブ ACL</span> を作り、保護したいリソースに関連付けます。関連付けられるのは <span class="k">CloudFront、Application Load Balancer、API Gateway の REST API</span>、AWS AppSync、Amazon Cognito のユーザープールなどです。Network Load Balancer や EC2 インスタンスには直接関連付けられません。</p>
<table>
<thead><tr><th>ルールの種類</th><th>防ぐもの・できること</th></tr></thead>
<tbody>
<tr><th><span class="k">マネージドルール</span>グループ</th><td>AWS などが用意して更新するルール集。SQL インジェクション、既知の不正な入力、評判の悪い IP アドレスなどをまとめて防げる</td></tr>
<tr><th>SQL インジェクション、<span class="k">クロスサイトスクリプティング（XSS）</span>の検査</th><td>入力に悪意のあるコードを紛れ込ませる攻撃</td></tr>
<tr><th><span class="k">レートベースのルール</span></th><td>一定時間内のリクエスト数がしきい値を超えた送信元を制限する。総当たり攻撃や HTTP フラッドに有効</td></tr>
<tr><th>IP セット、<span class="k">地理的一致</span></th><td>特定の IP アドレスや国からのアクセスを許可または拒否する</td></tr>
</tbody>
</table>
<p>ルールに一致したリクエストには、許可、ブロック、カウントなどのアクションを適用します。新しいルールは、まず<strong>カウント</strong>にして正常なリクエストを誤って止めないかを確かめてから、ブロックに切り替えます。CloudFront に関連付けるウェブ ACL は、米国東部（バージニア北部）リージョンに作成します。</p>

<h3>AWS Shield</h3>
<p><span class="k">AWS Shield</span> は DDoS 攻撃からの保護を提供します。<span class="k">Shield Standard</span> はすべての利用者に追加料金なしで自動的に適用され、ネットワーク層とトランスポート層（レイヤー 3・4）の一般的な DDoS 攻撃を防ぎます。</p>
<p><span class="k">Shield Advanced</span> は有料のサブスクリプションで、CloudFront、Route 53 のホストゾーン、Global Accelerator、Elastic IP アドレス、ロードバランサーを対象に、より高度な検出と緩和を提供します。Standard にない主な特典は次のとおりです。</p>
<ul>
<li>攻撃を受けたときに、AWS の専門チーム（<span class="k">Shield Response Team</span>）の支援を受けられる（ビジネスまたはエンタープライズのサポートプランが必要）。</li>
<li>DDoS 攻撃が原因で増えた利用料金に対する<span class="k">コスト保護</span>（サービスクレジット）がある。</li>
<li>AWS WAF と連携して、アプリケーション層（レイヤー 7）の攻撃を自動的に緩和できる。保護対象のリソースで使う AWS WAF の標準的な料金も含まれる。</li>
</ul>

<h3>AWS Firewall Manager</h3>
<p><span class="k">AWS Firewall Manager</span> は、<span class="k">AWS Organizations</span> の組織全体にわたって、ファイアウォールのルールを一元管理するサービスです。AWS WAF のルール、Shield Advanced の保護、セキュリティグループ、Network Firewall などのポリシーを一度定義すると、対象のアカウントとリソースに自動で適用され、<strong>後から追加されたアカウントやリソースにも自動で適用</strong>されます。利用するには、Organizations に参加し、AWS Config を有効にしておく必要があります。</p>

<h3>AWS Network Firewall</h3>
<p><span class="k">AWS Network Firewall</span> は、VPC に出入りするトラフィックを検査する、マネージドなステートフルファイアウォール兼侵入検知・防止サービスです。ルートテーブルでトラフィックをファイアウォールエンドポイントへ向け、インターネットゲートウェイ、NAT ゲートウェイ、VPN、Direct Connect を通る通信を検査します。</p>
<p>セキュリティグループとネットワーク ACL が見るのは、IP アドレス、ポート、プロトコルだけです。Network Firewall はそれに加えて、<span class="k">ドメイン名</span>の許可リスト・拒否リストによるフィルタリング（「外向きの通信は承認したドメインだけ」）や、パケットの中身の検査、既知の攻撃パターンの遮断ができます。</p>
<table>
<thead><tr><th>サービス</th><th>防ぐ対象</th><th>適用する場所</th></tr></thead>
<tbody>
<tr><th>AWS WAF</th><td>SQL インジェクション、XSS、過剰なリクエスト（レイヤー 7）</td><td>CloudFront、ALB、API Gateway など</td></tr>
<tr><th>Shield Standard</th><td>一般的な DDoS 攻撃（レイヤー 3・4）</td><td>自動（すべての利用者）</td></tr>
<tr><th>Shield Advanced</th><td>大規模・高度な DDoS 攻撃。専門チームの支援とコスト保護</td><td>CloudFront、Route 53、ロードバランサー、Elastic IP など</td></tr>
<tr><th>Network Firewall</th><td>VPC の通信の検査、ドメイン名でのフィルタリング、侵入の防止</td><td>VPC（ファイアウォールエンドポイント）</td></tr>
<tr><th>Firewall Manager</th><td>上のサービスのルールを組織全体へ一元的に適用する</td><td>Organizations の組織</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>SQL インジェクションや XSS を防ぐ、特定の国や IP を遮断する、リクエスト数で制限する → AWS WAF。</li>
<li>AWS WAF を関連付けられるのは CloudFront、ALB、API Gateway など。NLB には関連付けられない。</li>
<li>DDoS 対策で「専門チームの支援」「攻撃による料金増加の保護」→ Shield Advanced。追加料金なしの基本的な保護 → Shield Standard。</li>
<li>複数のアカウントに WAF ルールなどを一括で適用し、新しいリソースにも自動で適用する → Firewall Manager。</li>
<li>外向きの通信をドメイン名で制限する、VPC のトラフィックを詳細に検査する → Network Firewall。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: '脅威と弱点を見つける: GuardDuty・Inspector・Macie・Detective・Security Hub',
      html: `
<p>防御をすり抜けた攻撃、設定の不備、放置された脆弱性は、早く見つけて対処するしかありません。この節の 5 つのサービスは名前も説明も似ていますが、<strong>「何を見つけるサービスか」</strong>がそれぞれ違います。</p>
<table>
<thead><tr><th>サービス</th><th>何を見つけるか</th><th>見る対象</th></tr></thead>
<tbody>
<tr><th>Amazon GuardDuty</th><td>進行中の<span class="k">脅威や不審な動き</span>（漏えいした認証情報の利用、不正な暗号通貨のマイニング、マルウェアなど）</td><td>CloudTrail のイベント、VPC フローログ、DNS ログなど</td></tr>
<tr><th>Amazon Inspector</th><td><span class="k">ソフトウェアの脆弱性</span>と、意図しないネットワークへの露出</td><td>EC2 インスタンス、ECR のコンテナイメージ、Lambda 関数</td></tr>
<tr><th>Amazon Macie</th><td><span class="k">機密データ</span>（個人情報など）と、バケットの公開などのリスク</td><td>S3 バケット</td></tr>
<tr><th>Amazon Detective</th><td>検出結果の<span class="k">根本原因</span>と影響範囲（見つけた後の調査）</td><td>ログから自動的に作られる関連のグラフ</td></tr>
<tr><th>AWS Security Hub</th><td>各サービスの検出結果の<span class="k">集約</span>と、ベストプラクティスへの準拠状況</td><td>複数のアカウントとリージョンの全体</td></tr>
</tbody>
</table>

<h3>Amazon GuardDuty</h3>
<p><span class="k">Amazon GuardDuty</span> は、脅威インテリジェンス（悪意のある IP アドレスやドメインのリスト）と機械学習を使って、AWS 環境内の不審な動きを継続的に検出するサービスです。有効にするだけで、CloudTrail の管理イベント、VPC フローログ、DNS ログの分析が始まり、これらのログを利用者が個別に有効化する必要はありません。エージェントの導入や構成の変更が要らないので、「最小の手間で脅威の検出を始める」という要件の答えになります。</p>
<p>S3、EKS、RDS、マルウェアスキャンなどの保護プランを追加で有効にすると、検出の範囲を広げられます。検出結果は <span class="k">Amazon EventBridge</span> に送られるので、SNS で通知したり、Lambda 関数で自動的に対処したりできます。</p>

<h3>Amazon Inspector</h3>
<p><span class="k">Amazon Inspector</span> は脆弱性管理のサービスです。EC2 インスタンス、Amazon ECR のコンテナイメージ、Lambda 関数を自動的に見つけ、既知の脆弱性（CVE）がないかを<strong>継続的に</strong>スキャンします。新しい CVE が公開されたときや、パッケージが追加されたときにも自動で再スキャンされます。GuardDuty が「いま起きている攻撃の兆候」を見るのに対し、Inspector は「攻撃される前の弱点」を見ます。</p>

<h3>Amazon Macie</h3>
<p><span class="k">Amazon Macie</span> は、機械学習とパターンマッチングで <strong>S3 内の機密データ</strong>を見つけるサービスです。個人を特定できる情報などがどのバケットにあるかを把握でき、バケットが公開されているといったリスクも報告します。「S3 に保存されたデータに個人情報が含まれていないか調べたい」という要件は Macie です。</p>

<h3>Amazon Detective と AWS Security Hub</h3>
<p><span class="k">Amazon Detective</span> は、見つかった問題を<strong>調べる</strong>ためのサービスです。ログを自動的に集めて関連付け、グラフとして可視化するので、GuardDuty の検出結果を起点に、関係するリソースや過去の活動をたどって根本原因と影響範囲を調べられます。</p>
<p><span class="k">AWS Security Hub</span> は、GuardDuty、Inspector、Macie などの検出結果を 1 か所に集約します。あわせて、AWS 基礎セキュリティのベストプラクティスや CIS、PCI DSS などのセキュリティ標準に照らして、アカウントの設定を自動的にチェックします（このチェックの機能は、現在の公式ドキュメントでは Security Hub CSPM という名前で説明されています）。</p>
<figure class="fig"><svg viewBox="0 0 720 280" role="img" aria-label="検出サービスの役割分担。GuardDuty が脅威を、Inspector が脆弱性を、Macie が S3 内の機密データを見つけ、Security Hub が検出結果を集約してベストプラクティスを確認する。その後 EventBridge で通知や自動対応を行い、Detective で原因と影響範囲を調査する">
  <text class="t-b" x="120" y="24" text-anchor="middle">見つける</text>
  <text class="t-b" x="390" y="24" text-anchor="middle">集めて評価する</text>
  <text class="t-b" x="620" y="24" text-anchor="middle">対応する・調べる</text>
  <rect class="b-o" x="20" y="40" width="200" height="60" rx="6"/>
  <text class="t-b" x="120" y="65" text-anchor="middle">Amazon GuardDuty</text>
  <text class="t-s" x="120" y="85" text-anchor="middle">脅威・不審な動き</text>
  <rect class="b-b" x="20" y="120" width="200" height="60" rx="6"/>
  <text class="t-b" x="120" y="145" text-anchor="middle">Amazon Inspector</text>
  <text class="t-s" x="120" y="165" text-anchor="middle">ソフトウェアの脆弱性</text>
  <rect class="b-g" x="20" y="200" width="200" height="60" rx="6"/>
  <text class="t-b" x="120" y="225" text-anchor="middle">Amazon Macie</text>
  <text class="t-s" x="120" y="245" text-anchor="middle">S3 内の機密データ</text>
  <line class="ln" x1="220" y1="70" x2="296" y2="128" marker-end="url(#arr)"/>
  <line class="ln" x1="220" y1="150" x2="296" y2="150" marker-end="url(#arr)"/>
  <line class="ln" x1="220" y1="230" x2="296" y2="172" marker-end="url(#arr)"/>
  <rect class="b-p" x="300" y="106" width="180" height="88" rx="6"/>
  <text class="t-b" x="390" y="134" text-anchor="middle">AWS Security Hub</text>
  <text class="t-s" x="390" y="156" text-anchor="middle">検出結果を集約</text>
  <text class="t-s" x="390" y="174" text-anchor="middle">ベストプラクティスを確認</text>
  <line class="ln" x1="480" y1="136" x2="536" y2="86" marker-end="url(#arr)"/>
  <line class="ln" x1="480" y1="164" x2="536" y2="214" marker-end="url(#arr)"/>
  <rect class="b" x="540" y="50" width="160" height="60" rx="6"/>
  <text class="t-b" x="620" y="75" text-anchor="middle">EventBridge</text>
  <text class="t-s" x="620" y="95" text-anchor="middle">通知・自動対応</text>
  <rect class="b-o" x="540" y="190" width="160" height="60" rx="6"/>
  <text class="t-b" x="620" y="215" text-anchor="middle">Amazon Detective</text>
  <text class="t-s" x="620" y="235" text-anchor="middle">原因と影響範囲を調査</text>
</svg><figcaption>図9-6 検出・集約・調査のサービスの役割分担</figcaption></figure>
<p>なお、リソースの設定変更の履歴や、設定がルールに合っているかの評価は AWS Config、API 操作の記録は AWS CloudTrail の役割です（第 12 章）。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>不審な API 呼び出し、悪意のある IP との通信、不正なマイニングなどの脅威を検出する → GuardDuty。</li>
<li>EC2 やコンテナイメージの脆弱性（CVE）を継続的にスキャンする → Inspector。</li>
<li>S3 内の個人情報・機密データを見つける → Macie。</li>
<li>検出結果の原因を調査する → Detective。検出結果を集約する、ベストプラクティスに照らしてチェックする → Security Hub。</li>
<li>検出結果に自動で対応する → EventBridge のルールから Lambda 関数や SNS を呼び出す。</li>
</ul></div>
`
    },
    {
      id: 's8',
      title: 'Amazon Cognito によるアプリケーションの認証',
      html: `
<p><span class="k">Amazon Cognito</span> は、Web アプリケーションやモバイルアプリの<strong>利用者（顧客）</strong>のための認証・認可のサービスです。Cognito には役割の違う 2 つの部品があり、この違いが試験でよく問われます。</p>
<table>
<thead><tr><th></th><th>ユーザープール</th><th>ID プール</th></tr></thead>
<tbody>
<tr><th>答える問い</th><td>この利用者は誰か（<span class="k">認証</span>）</td><td>この利用者はどの AWS リソースを使えるか（<span class="k">認可</span>）</td></tr>
<tr><th>機能</th><td>ユーザーディレクトリ。サインアップ、サインイン、多要素認証</td><td>トークンを AWS の認証情報に交換する</td></tr>
<tr><th>発行するもの</th><td><span class="k">JSON Web Token（JWT）</span></td><td>権限を絞った<span class="k">一時的な AWS 認証情報</span></td></tr>
<tr><th>外部の ID</th><td>Google や Apple などのソーシャル ID プロバイダー、SAML・OIDC の ID プロバイダーでサインインできる</td><td>ユーザープール、ソーシャル、SAML・OIDC のトークンを受け付ける。サインインしていないゲストにも限定的な認証情報を出せる</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 280" role="img" aria-label="Cognito のユーザープールと ID プールの違い。利用者はユーザープールにサインインして JWT を受け取り、API Gateway や ALB がそのトークンを検証する。AWS リソースを直接使う場合は、トークンを ID プールに渡して一時的な AWS 認証情報を受け取り、IAM ロールの権限で S3 や DynamoDB を操作する">
  <rect class="b" x="20" y="112" width="130" height="56" rx="6"/>
  <text class="t-b" x="85" y="145" text-anchor="middle">アプリの利用者</text>
  <text class="t-s" x="85" y="196" text-anchor="middle">ソーシャル ID や</text>
  <text class="t-s" x="85" y="212" text-anchor="middle">SAML・OIDC も使える</text>
  <line class="ln" x1="150" y1="130" x2="226" y2="74" marker-end="url(#arr)"/>
  <line class="ln" x1="150" y1="150" x2="226" y2="206" marker-end="url(#arr)"/>
  <rect class="b-o" x="230" y="30" width="220" height="70" rx="6"/>
  <text class="t-b" x="340" y="60" text-anchor="middle">ユーザープール</text>
  <text class="t-s" x="340" y="82" text-anchor="middle">サインイン → JWT を発行</text>
  <line class="ln" x1="340" y1="100" x2="340" y2="176" marker-end="url(#arr)"/>
  <text class="t-s" x="350" y="142">トークンを渡す</text>
  <rect class="b-p" x="230" y="180" width="220" height="70" rx="6"/>
  <text class="t-b" x="340" y="210" text-anchor="middle">ID プール</text>
  <text class="t-s" x="340" y="232" text-anchor="middle">トークン → 一時的な AWS 認証情報</text>
  <line class="ln" x1="450" y1="65" x2="536" y2="65" marker-end="url(#arr)"/>
  <text class="t-s" x="493" y="55" text-anchor="middle">JWT</text>
  <rect class="b-b" x="540" y="30" width="160" height="70" rx="6"/>
  <text class="t-b" x="620" y="60" text-anchor="middle">API Gateway・ALB</text>
  <text class="t-s" x="620" y="82" text-anchor="middle">トークンを検証して通す</text>
  <line class="ln" x1="450" y1="215" x2="536" y2="215" marker-end="url(#arr)"/>
  <text class="t-s" x="493" y="205" text-anchor="middle">AWS 認証情報</text>
  <rect class="b-g" x="540" y="180" width="160" height="70" rx="6"/>
  <text class="t-b" x="620" y="210" text-anchor="middle">S3・DynamoDB</text>
  <text class="t-s" x="620" y="232" text-anchor="middle">IAM ロールの権限で操作</text>
</svg><figcaption>図9-7 Cognito のユーザープールと ID プール</figcaption></figure>
<p>2 つは単独でも、組み合わせても使えます。アプリケーションが自前のバックエンドの API だけを呼ぶなら、ユーザープールが発行するトークンで足ります。アプリケーションから S3 や DynamoDB を<strong>直接</strong>呼び出すなら、ユーザープールで認証したあと、ID プールでトークンを AWS の認証情報に交換します。アクセスキーをアプリケーションに埋め込む必要はありません。</p>

<h3>API Gateway・ALB との連携</h3>
<ul>
<li><strong>API Gateway</strong>: REST API に <span class="k">Cognito ユーザープールオーソライザー</span>を設定すると、API Gateway がトークンを検証し、有効なトークンを持つリクエストだけを通します。</li>
<li><strong>Application Load Balancer</strong>: <span class="k">HTTPS リスナー</span>のルールに認証のアクションを設定すると、ALB が Cognito ユーザープール（または OIDC 対応の ID プロバイダー）で利用者を認証してから、リクエストをターゲットに転送します。アプリケーションに認証の処理を実装せずに済みます。</li>
</ul>
<div class="note"><h4>IAM Identity Center との違い</h4>
<p>従業員が複数の AWS アカウントや業務アプリケーションにシングルサインオンするためのサービスは AWS IAM Identity Center です（第 2 章）。Cognito は、自社で開発したアプリケーションの利用者を対象にします。</p></div>
<div class="point"><h4>試験のポイント</h4><ul>
<li>アプリケーションにサインアップ・サインインの機能を追加する、ソーシャルログインに対応する → Cognito ユーザープール。</li>
<li>サインインした利用者（やゲスト）に、S3 などへ直接アクセスするための一時的な AWS 認証情報を渡す → Cognito ID プール。</li>
<li>API Gateway の API を認証済みの利用者だけに公開する → Cognito ユーザープールオーソライザー。</li>
<li>アプリケーションを変更せずにロードバランサーで認証する → ALB の認証アクションと Cognito ユーザープール。</li>
<li>従業員の AWS アカウントへのシングルサインオン → IAM Identity Center（第 2 章）。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'AWS KMS の概念（キーの種類）', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/concepts.html' },
    { title: 'AWS KMS の暗号化の基本（エンベロープ暗号化）', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/kms-cryptography.html' },
    { title: 'AWS KMS のキーポリシー', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/key-policies.html' },
    { title: '他のアカウントのユーザーに KMS キーの使用を許可する', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/key-policy-modifying-external-accounts.html' },
    { title: 'AWS KMS のグラント', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/grants.html' },
    { title: 'AWS KMS キーのローテーション', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/rotate-keys.html' },
    { title: 'AWS KMS のマルチリージョンキー', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/multi-region-keys-overview.html' },
    { title: 'AWS KMS キーのキーマテリアルのインポート', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/importing-keys.html' },
    { title: 'AWS KMS キーの削除', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/deleting-keys.html' },
    { title: 'AWS KMS のキーストア（カスタムキーストア）', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/key-store-overview.html' },
    { title: 'AWS CloudHSM とは', url: 'https://docs.aws.amazon.com/ja_jp/cloudhsm/latest/userguide/introduction.html' },
    { title: 'AWS Certificate Manager とは', url: 'https://docs.aws.amazon.com/ja_jp/acm/latest/userguide/acm-overview.html' },
    { title: 'ACM のマネージド証明書更新', url: 'https://docs.aws.amazon.com/ja_jp/acm/latest/userguide/managed-renewal.html' },
    { title: 'ACM への証明書のインポート', url: 'https://docs.aws.amazon.com/ja_jp/acm/latest/userguide/import-certificate.html' },
    { title: 'AWS Private CA とは', url: 'https://docs.aws.amazon.com/ja_jp/privateca/latest/userguide/PcaWelcome.html' },
    { title: 'AWS Secrets Manager とは', url: 'https://docs.aws.amazon.com/ja_jp/secretsmanager/latest/userguide/intro.html' },
    { title: 'AWS Secrets Manager のシークレットのローテーション', url: 'https://docs.aws.amazon.com/ja_jp/secretsmanager/latest/userguide/rotating-secrets.html' },
    { title: 'Amazon RDS と AWS Secrets Manager によるパスワード管理', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/rds-secrets-manager.html' },
    { title: 'AWS Systems Manager Parameter Store', url: 'https://docs.aws.amazon.com/ja_jp/systems-manager/latest/userguide/systems-manager-parameter-store.html' },
    { title: 'Amazon RDS リソースの暗号化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Overview.Encryption.html' },
    { title: 'Amazon EBS 暗号化', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/ebs-encryption.html' },
    { title: 'Amazon S3 バケットキーによる SSE-KMS のコスト削減', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/bucket-key.html' },
    { title: 'Amazon S3 のセキュリティのベストプラクティス', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/security-best-practices.html' },
    { title: 'AWS WAF の仕組み', url: 'https://docs.aws.amazon.com/ja_jp/waf/latest/developerguide/how-aws-waf-works.html' },
    { title: 'AWS Shield と Shield Advanced の仕組み', url: 'https://docs.aws.amazon.com/ja_jp/waf/latest/developerguide/ddos-overview.html' },
    { title: 'AWS Firewall Manager', url: 'https://docs.aws.amazon.com/ja_jp/waf/latest/developerguide/fms-chapter.html' },
    { title: 'AWS Network Firewall とは', url: 'https://docs.aws.amazon.com/ja_jp/network-firewall/latest/developerguide/what-is-aws-network-firewall.html' },
    { title: 'Amazon GuardDuty とは', url: 'https://docs.aws.amazon.com/ja_jp/guardduty/latest/ug/what-is-guardduty.html' },
    { title: 'Amazon Inspector とは', url: 'https://docs.aws.amazon.com/ja_jp/inspector/latest/user/what-is-inspector.html' },
    { title: 'Amazon Macie とは', url: 'https://docs.aws.amazon.com/ja_jp/macie/latest/user/what-is-macie.html' },
    { title: 'Amazon Detective とは', url: 'https://docs.aws.amazon.com/ja_jp/detective/latest/userguide/what-is-detective.html' },
    { title: 'AWS Security Hub CSPM とは', url: 'https://docs.aws.amazon.com/ja_jp/securityhub/latest/userguide/what-is-securityhub.html' },
    { title: 'Amazon Cognito とは', url: 'https://docs.aws.amazon.com/ja_jp/cognito/latest/developerguide/what-is-amazon-cognito.html' }
  ],
  questions: [
    {
      id: 'c09-q01',
      domain: 1,
      type: 'single',
      text: 'ある保険会社が、契約データを保存する Amazon S3 バケットと Amazon EBS ボリュームを AWS KMS のキーで暗号化します。社内規程により、キーを使用できるプリンシパルを自社でキーポリシーに定義すること、キーの使用を AWS CloudTrail で監査すること、キーマテリアルを 90 日ごとにローテーションすることが求められています。運用上のオーバーヘッドを最小限に抑えてこれらの要件を満たす方法はどれですか。',
      choices: [
        'カスタマーマネージドキーを作成し、ローテーション間隔を 90 日に設定して自動キーローテーションを有効にする',
        'AWS マネージドキー（aws/s3 と aws/ebs）を使用し、キーポリシーを編集して使用できるプリンシパルを限定する',
        '自社で生成したキーマテリアルをインポートした KMS キーを作成し、自動キーローテーションを有効にする',
        'AWS CloudHSM クラスターを構築し、90 日ごとに新しいキーを作成するスクリプトを定期実行する'
      ],
      answer: [0],
      explanation: 'キーポリシーの定義とローテーション間隔の指定ができるのはカスタマーマネージドキーです。自動キーローテーションの間隔は 90〜2,560 日の範囲で設定でき、キー ID は変わらないのでアプリケーションやサービス側の変更も要りません。',
      choiceNotes: [
        '正解。カスタマーマネージドキーはキーポリシーを自由に定義でき、使用は CloudTrail に記録されます。自動ローテーションの間隔を 90 日に設定すれば、手作業なしで要件を満たせます。',
        'AWS マネージドキーのキーポリシーは変更できません。ローテーションも毎年に固定されていて、90 日ごとにはできません。',
        'インポートしたキーマテリアルを持つキーでは自動キーローテーションを使えません。キーマテリアルの生成と保管も自社の作業になり、運用負荷が増えます。',
        'CloudHSM は専有の HSM が必要な場合のサービスです。クラスターの運用とローテーションの仕組みを自社で維持することになり、運用負荷が最も大きくなります。'
      ],
      ref: { title: 'AWS KMS キーのローテーション', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/rotate-keys.html' }
    },
    {
      id: 'c09-q02',
      domain: 1,
      type: 'single',
      text: 'ある企業の本番アカウントには、AWS マネージドキー（aws/ebs）で暗号化された Amazon EBS スナップショットがあります。障害調査のため、このスナップショットを同じ組織内の検証アカウントと共有し、検証アカウント側でボリュームを作成できるようにする必要があります。データは暗号化された状態を保たなければなりません。どの方法が要件を満たしますか。',
      choices: [
        'カスタマーマネージドキーを指定してスナップショットをコピーし、キーポリシーで検証アカウントにキーの使用を許可したうえで、コピーしたスナップショットを共有する',
        'aws/ebs キーのキーポリシーを編集して検証アカウントにキーの使用を許可し、元のスナップショットをそのまま共有する',
        '検証アカウントの IAM ロールに、本番アカウントの aws/ebs キーに対する kms:Decrypt を許可する IAM ポリシーを付けて、元のスナップショットを共有する',
        '元のスナップショットの共有設定を「パブリック」に変更し、検証アカウントからスナップショット ID を指定してボリュームを作成する'
      ],
      answer: [0],
      explanation: 'AWS マネージドキーはキーポリシーを変更できず、別のアカウントから使えません。暗号化されたスナップショットを別のアカウントと共有するには、カスタマーマネージドキーで暗号化し、そのキーの使用も相手のアカウントに許可します。',
      choiceNotes: [
        '正解。カスタマーマネージドキーで暗号化し直したコピーなら共有できます。キーポリシーで検証アカウントを許可することで、検証アカウントは復号してボリュームを作成できます。',
        'AWS マネージドキーのキーポリシーは利用者が編集できません。別のアカウントに aws/ebs キーの使用を許可できないので、元のスナップショットをそのまま共有しても相手は復号できません。',
        '別のアカウントのキーを使うには、キーを所有する側のキーポリシーでの許可が必要です。利用側の IAM ポリシーだけでは使えず、aws/ebs キーにはその許可を追加できません。',
        '暗号化されたスナップショットはパブリックに共有できません。仮にできたとしても、すべてのアカウントにデータを公開することになります。'
      ],
      ref: { title: 'Amazon EBS スナップショットを他の AWS アカウントと共有する', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/ebs-modifying-snapshot-permissions.html' }
    },
    {
      id: 'c09-q03',
      domain: 1,
      type: 'multi',
      text: 'ある企業では、アカウント A の Amazon S3 バケットに、アカウント A のカスタマーマネージドキーを使った SSE-KMS で暗号化されたレポートを保存しています。アカウント B で動く分析アプリケーションの IAM ロールがこのレポートを読み取る必要があります。バケットポリシーではこのロールに読み取りを許可済みですが、オブジェクトの取得時に KMS のアクセス拒否エラーが発生します。最小権限の原則に従ってこの問題を解決するために必要な設定はどれですか。（2つ選択）',
      choices: [
        'アカウント A の KMS キーのキーポリシーに、アカウント B の IAM ロールによる kms:Decrypt を許可するステートメントを追加する',
        'アカウント B の IAM ロールの IAM ポリシーに、アカウント A の KMS キーに対する kms:Decrypt を許可するステートメントを追加する',
        'アカウント B に新しい KMS キーを作成し、アカウント A のキーと同じエイリアスを設定する',
        'アカウント A の KMS キーで自動キーローテーションを有効にする',
        'アカウント A の KMS キーをマルチリージョンキーとして作り直し、アカウント B と同じリージョンにレプリカキーを作成する'
      ],
      answer: [0, 1],
      explanation: '別のアカウントから KMS キーを使うには、キーを所有するアカウントのキーポリシーでの許可と、利用する側のアカウントの IAM ポリシーでの許可の両方が必要です。どちらか一方だけでは復号できません。',
      choiceNotes: [
        '正解。キーポリシーは、誰がそのキーを使えるかを決める中心の仕組みです。別のアカウントのプリンシパルは、キーポリシーで明示的に許可されなければキーを使えません。',
        '正解。キーポリシーで許可されたうえで、利用する側のアカウントでも IAM ポリシーでロールにキーの使用を許可する必要があります。',
        'エイリアスが同じでも、キーマテリアルの異なる別のキーです。アカウント A のキーで暗号化されたオブジェクトは復号できません。',
        'ローテーションはキーマテリアルを新しくする機能で、誰がキーを使えるかには影響しません。',
        'マルチリージョンキーは同じキーを複数のリージョンで使うための機能です。別のアカウントからのアクセス許可の問題は解決しません。'
      ],
      ref: { title: '他のアカウントのユーザーに KMS キーの使用を許可する', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/key-policy-modifying-external-accounts.html' }
    },
    {
      id: 'c09-q04',
      domain: 1,
      type: 'single',
      text: 'ある決済代行会社が、カード情報を扱うシステムを AWS に移行します。準拠すべき規制では、暗号化キーを自社専有のシングルテナントの HSM で生成・保管し、HSM を自社で管理することが明示的に求められています。一方で、Amazon S3 と Amazon EBS のデータは、各サービスの暗号化機能と連携した形でこのキーを使って暗号化したいと考えています。どの解決策が要件を満たしますか。',
      choices: [
        'AWS CloudHSM クラスターを作成し、それを AWS KMS のカスタムキーストアとして構成して、そのキーストアに KMS キーを作成する',
        'AWS KMS の標準のキーストアにカスタマーマネージドキーを作成し、キーポリシーで使用できるプリンシパルを限定する',
        '自社のオンプレミスの HSM で生成したキーマテリアルを、AWS KMS の標準のキーストアの KMS キーにインポートする',
        'AWS CloudHSM クラスターを作成し、AWS マネージドキーの保管先としてそのクラスターを指定する'
      ],
      answer: [0],
      explanation: '専有の HSM にキーを置くことと、AWS のサービスの暗号化機能との連携の両方を満たすのは、CloudHSM クラスターを裏付けとする KMS のカスタムキーストアです。キーマテリアルは自社のクラスター内で生成・保管され、KMS 経由で S3 や EBS の暗号化に使えます。',
      choiceNotes: [
        '正解。カスタムキーストアの KMS キーは、キーマテリアルが自社の CloudHSM クラスター内で生成・保管されます。KMS のキーとして S3 や EBS の暗号化に指定できます。',
        '標準のキーストアのキーは、AWS が運用する共有の HSM で保護されます。安全ですが、専有の HSM に置くという規制の要件を満たしません。',
        'キーの生成場所は自社になりますが、インポートしたキーマテリアルは KMS の標準のキーストアで使われます。専有の HSM で保管するという要件を満たしません。',
        'AWS マネージドキーは AWS のサービスが作成・管理するキーで、保管先を利用者が指定することはできません。'
      ],
      ref: { title: 'AWS KMS のキーストア', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/key-store-overview.html' }
    },
    {
      id: 'c09-q05',
      domain: 1,
      type: 'single',
      text: 'ある企業が、東京リージョンの Application Load Balancer をオリジンとする Amazon CloudFront ディストリビューションを作成し、独自ドメイン www.example.com で HTTPS 配信を行います。ドメインの DNS は Amazon Route 53 で管理しています。証明書はブラウザから信頼される必要があり、更新作業を自動化して期限切れを防ぎたいと考えています。CloudFront に設定する証明書の用意の仕方として最も適切なものはどれですか。',
      choices: [
        '米国東部（バージニア北部）リージョンの AWS Certificate Manager でパブリック証明書を要求し、DNS 検証を行って CloudFront に関連付ける',
        '東京リージョンの AWS Certificate Manager でパブリック証明書を要求し、その証明書を米国東部（バージニア北部）リージョンにコピーして CloudFront に関連付ける',
        '外部の認証局から購入した証明書を、米国東部（バージニア北部）リージョンの AWS Certificate Manager にインポートして CloudFront に関連付ける',
        'AWS Private CA でプライベート証明書を発行し、CloudFront に関連付ける'
      ],
      answer: [0],
      explanation: 'CloudFront で使う ACM の証明書は、米国東部（バージニア北部）リージョンで要求またはインポートする必要があります。ACM が発行し DNS 検証を行った証明書は、使用中であれば自動的に更新されます。',
      choiceNotes: [
        '正解。CloudFront 用の証明書はバージニア北部リージョンに置きます。ACM が発行した証明書を DNS 検証にしておけば、更新は自動で行われます。',
        'ACM の証明書はリージョンごとのリソースで、リージョン間でコピーすることはできません。',
        'CloudFront で使うことはできますが、インポートした証明書は ACM による自動更新の対象外です。期限の監視と再インポートが必要になります。',
        'プライベート証明書は公開の認証局として信頼されていないため、一般の利用者のブラウザでは警告が表示されます。'
      ],
      ref: { title: 'AWS Certificate Manager とは（サポートされるリージョン）', url: 'https://docs.aws.amazon.com/ja_jp/acm/latest/userguide/acm-overview.html' }
    },
    {
      id: 'c09-q06',
      domain: 1,
      type: 'single',
      text: 'ある企業の業務アプリケーションは Amazon EC2 インスタンスで動き、Amazon RDS for MySQL に接続します。データベースのユーザー名とパスワードは、アプリケーションの設定ファイルに平文で書かれています。セキュリティ部門から、認証情報をコードや設定ファイルから取り除き、パスワードを 30 日ごとに変更するよう求められました。運用上のオーバーヘッドが最も少ない解決策はどれですか。',
      choices: [
        '認証情報を AWS Secrets Manager に保存して自動ローテーションを有効にし、アプリケーションが実行時に Secrets Manager から取得するように変更する',
        '認証情報を AWS Systems Manager Parameter Store の SecureString パラメータに保存し、パスワードを変更する AWS Lambda 関数を自作して Amazon EventBridge で 30 日ごとに実行する',
        'カスタマーマネージドキーで自動キーローテーションを有効にし、そのキーで暗号化したパスワードを設定ファイルに書く',
        '暗号化した設定ファイルを Amazon S3 バケットに置き、インスタンスの起動時にダウンロードする。パスワードは担当者が 30 日ごとに変更して再アップロードする'
      ],
      answer: [0],
      explanation: 'Secrets Manager は認証情報の保管と自動ローテーションのためのサービスです。ローテーションのたびにシークレットとデータベースの両方が更新され、アプリケーションは実行時に最新の値を取得するので、設定の変更や再デプロイが要りません。',
      choiceNotes: [
        '正解。Secrets Manager のローテーション機能がパスワードの変更とシークレットの更新を行います。アプリケーションは取得するだけなので、30 日ごとの作業が発生しません。',
        'Parameter Store には自動ローテーションの機能がありません。ローテーションの仕組みを自作して保守する必要があり、運用負荷が大きくなります。',
        'KMS キーのローテーションで新しくなるのは暗号化キーのキーマテリアルで、データベースのパスワードは変わりません。認証情報が設定ファイルに残る点も解決しません。',
        '設定ファイルからは取り除けますが、パスワードの変更と配布が手作業のままです。変更のたびにインスタンスへの反映も必要になります。'
      ],
      ref: { title: 'AWS Secrets Manager とは', url: 'https://docs.aws.amazon.com/ja_jp/secretsmanager/latest/userguide/intro.html' }
    },
    {
      id: 'c09-q07',
      domain: 1,
      type: 'multi',
      text: 'ある企業の会員制サイトは、Application Load Balancer の背後の Amazon EC2 インスタンスで動いています。アクセスログを調べたところ、検索フォームへの SQL インジェクションの試みと、少数の IP アドレスからログインページへの短時間の大量リクエストが見つかりました。攻撃元の IP アドレスは日ごとに変わります。アプリケーションを変更せずにこれらの攻撃を防ぐために、どの対策を組み合わせればよいですか。（2つ選択）',
      choices: [
        'AWS WAF のウェブ ACL を Application Load Balancer に関連付け、SQL インジェクションを検査するマネージドルールグループを追加する',
        'AWS WAF のウェブ ACL に、一定時間内のリクエスト数がしきい値を超えた送信元をブロックするレートベースのルールを追加する',
        'EC2 インスタンスのセキュリティグループに、攻撃元の IP アドレスからの通信を拒否するルールを追加する',
        'サブネットのネットワーク ACL に、SQL 文を含むリクエストを拒否するルールを追加する',
        'Amazon GuardDuty を有効にして、SQL インジェクションを含むリクエストを自動的にブロックさせる'
      ],
      answer: [0, 1],
      explanation: 'SQL インジェクションのように HTTP リクエストの中身を見る必要がある攻撃と、リクエスト数にもとづく制限は、レイヤー 7 で動く AWS WAF の役割です。ウェブ ACL を ALB に関連付けるだけで、アプリケーションの変更なしに適用できます。',
      choiceNotes: [
        '正解。AWS WAF は ALB に関連付けられ、マネージドルールグループで SQL インジェクションのパターンを含むリクエストをブロックできます。',
        '正解。レートベースのルールは、送信元ごとのリクエスト数を数えてしきい値を超えたものを制限します。攻撃元の IP アドレスが変わっても対応できます。',
        'セキュリティグループには許可のルールしか書けず、特定の IP アドレスを拒否することはできません。攻撃元が日ごとに変わるため、IP アドレスの指定では追いつきません。',
        'ネットワーク ACL が判定できるのは IP アドレス、ポート、プロトコルだけです。リクエストの中身に SQL 文が含まれるかどうかは検査できません。',
        'GuardDuty は脅威を検出して知らせるサービスで、リクエストを検査してブロックする機能はありません。'
      ],
      ref: { title: 'AWS WAF の仕組み', url: 'https://docs.aws.amazon.com/ja_jp/waf/latest/developerguide/how-aws-waf-works.html' }
    },
    {
      id: 'c09-q08',
      domain: 1,
      type: 'single',
      text: 'あるオンラインチケット販売会社は、Amazon CloudFront と Application Load Balancer で販売サイトを公開しており、AWS のエンタープライズサポートに加入しています。過去の人気公演の発売時に大規模な DDoS 攻撃を受け、サイトが停止しました。今後は、攻撃を受けている最中に AWS の DDoS 対策の専門チームから支援を受けられること、攻撃が原因でリソースがスケールして増えた利用料金について保護を受けられることを求めています。どの解決策が要件を満たしますか。',
      choices: [
        'AWS Shield Advanced にサブスクライブし、CloudFront ディストリビューションと Application Load Balancer を保護対象に追加する',
        '追加の設定は行わず、すべての利用者に自動的に適用される AWS Shield Standard の保護を利用する',
        'AWS WAF のウェブ ACL を CloudFront に関連付け、レートベースのルールで過剰なリクエストをブロックする',
        'Amazon GuardDuty を有効にし、検出結果を Amazon EventBridge 経由で担当者に通知する'
      ],
      answer: [0],
      explanation: '専門チーム（Shield Response Team）の支援と、DDoS 攻撃による料金増加に対するコスト保護は、どちらも Shield Advanced の特典です。Shield Standard にはこれらは含まれません。',
      choiceNotes: [
        '正解。Shield Advanced は CloudFront や ALB を保護対象にでき、攻撃時の Shield Response Team による支援と、攻撃に起因する料金増加へのコスト保護を提供します。',
        'Shield Standard はネットワーク層とトランスポート層の一般的な DDoS 攻撃を自動で防ぎますが、専門チームの支援やコスト保護はありません。',
        'レートベースのルールはアプリケーション層の過剰なリクエストの緩和に役立ちますが、専門チームの支援とコスト保護という要件を満たしません。',
        'GuardDuty はアカウント内の不審な動きを検出するサービスで、DDoS 攻撃の緩和や料金の保護は行いません。'
      ],
      ref: { title: 'AWS Shield Advanced の機能とオプション', url: 'https://docs.aws.amazon.com/ja_jp/waf/latest/developerguide/ddos-advanced-summary-capabilities.html' }
    },
    {
      id: 'c09-q09',
      domain: 1,
      type: 'single',
      text: 'ある企業は AWS Organizations で 60 個の AWS アカウントを管理しており、各事業部が自分のアカウントで Application Load Balancer や Amazon CloudFront ディストリビューションを自由に作成しています。セキュリティチームは、全アカウントのこれらのリソースに共通の AWS WAF ルールを適用し、今後追加されるアカウントやリソースにも自動的に適用されるようにしたいと考えています。運用上のオーバーヘッドが最も少ない解決策はどれですか。',
      choices: [
        'AWS Firewall Manager で AWS WAF のポリシーを作成し、組織内の対象リソースに適用する',
        'AWS CloudFormation StackSets で各アカウントにウェブ ACL を作成し、各事業部がリソースを作成するたびに関連付ける運用にする',
        'AWS Config ルールで AWS WAF が関連付けられていないリソースを検出し、該当する事業部に修正を依頼する',
        'AWS Security Hub を全アカウントで有効にして、検出結果をセキュリティチームのアカウントに集約する'
      ],
      answer: [0],
      explanation: 'Firewall Manager は、Organizations の組織全体に AWS WAF などのルールを一元的に適用するサービスです。ポリシーを一度定義すれば、後から追加されたアカウントやリソースにも自動的に適用されます。',
      choiceNotes: [
        '正解。Firewall Manager の AWS WAF ポリシーは、対象のアカウントとリソースに自動で適用され、新しく作成されたリソースも自動的に保護対象になります。',
        'ウェブ ACL の配布はできますが、新しいリソースへの関連付けが各事業部の手作業に依存します。漏れが起こりやすく、運用負荷も残ります。',
        '未適用のリソースを見つけることはできますが、ルールの適用自体は自動化されません。検出のたびに人手での対応が必要です。',
        'Security Hub は検出結果の集約とベストプラクティスのチェックを行うサービスで、AWS WAF のルールをリソースに適用する機能はありません。'
      ],
      ref: { title: 'AWS Firewall Manager', url: 'https://docs.aws.amazon.com/ja_jp/waf/latest/developerguide/fms-chapter.html' }
    },
    {
      id: 'c09-q10',
      domain: 1,
      type: 'single',
      text: 'ある金融機関では、プライベートサブネットの Amazon EC2 インスタンスが NAT ゲートウェイ経由でインターネットに出ています。セキュリティ要件として、インスタンスからの外向きの HTTPS 通信を、承認済みの数個のドメイン（ソフトウェア更新サイトなど）だけに制限しなければなりません。これらのサイトの IP アドレスは頻繁に変わります。マネージドサービスを使ってこの要件を満たす解決策はどれですか。',
      choices: [
        'AWS Network Firewall を VPC に導入し、承認済みドメインの許可リストを持つルールグループを設定して、外向きのトラフィックをファイアウォールエンドポイント経由にする',
        'EC2 インスタンスのセキュリティグループのアウトバウンドルールに、承認済みのドメイン名を送信先として登録する',
        'プライベートサブネットのネットワーク ACL のアウトバウンドルールに、承認済みサイトの現在の IP アドレスだけを許可するルールを登録する',
        'AWS WAF のウェブ ACL を NAT ゲートウェイに関連付け、承認済みドメイン以外へのリクエストをブロックするルールを追加する'
      ],
      answer: [0],
      explanation: 'ドメイン名にもとづく外向き通信のフィルタリングは Network Firewall の機能です。セキュリティグループとネットワーク ACL は IP アドレス・ポート・プロトコルしか判定できず、IP アドレスが頻繁に変わる送信先には対応できません。',
      choiceNotes: [
        '正解。Network Firewall はドメイン名の許可リストで通信を制御できます。ルートテーブルでトラフィックをファイアウォールエンドポイントに向けることで、外向きの通信を検査します。',
        'セキュリティグループのルールにドメイン名は指定できません。指定できるのは IP アドレスの範囲や他のセキュリティグループなどです。',
        'ネットワーク ACL は IP アドレスでしか制御できません。送信先の IP アドレスが変わるたびにルールを更新する必要があり、要件を安定して満たせません。',
        'AWS WAF は CloudFront や ALB などに届く Web リクエストを検査するサービスで、NAT ゲートウェイには関連付けられません。'
      ],
      ref: { title: 'AWS Network Firewall のドメインリストのルールグループ', url: 'https://docs.aws.amazon.com/ja_jp/network-firewall/latest/developerguide/stateful-rule-groups-domain-names.html' }
    },
    {
      id: 'c09-q11',
      domain: 1,
      type: 'multi',
      text: 'ある企業がセキュリティ監査に向けて、次の 3 つを継続的に実施する仕組みを最小限の運用負荷で整えます。(1) 漏えいした認証情報の利用や、悪意のある IP アドレスとの通信といった、アカウント内の不審な動きを検出する。(2) Amazon EC2 インスタンスと Amazon ECR のコンテナイメージに含まれるソフトウェアの既知の脆弱性を検出する。(3) Amazon S3 バケットに個人情報が保存されていないかを検出する。有効にすべきサービスはどれですか。（3つ選択）',
      choices: [
        'Amazon GuardDuty',
        'Amazon Inspector',
        'Amazon Macie',
        'Amazon Detective',
        'AWS Shield Advanced',
        'AWS Artifact'
      ],
      answer: [0, 1, 2],
      explanation: '3 つの要件は、それぞれ別の検出サービスの役割です。脅威や不審な動きの検出は GuardDuty、ソフトウェアの脆弱性のスキャンは Inspector、S3 内の機密データの検出は Macie が担当します。',
      choiceNotes: [
        '正解。GuardDuty は CloudTrail のイベントや VPC フローログ、DNS ログを分析して、認証情報の不正利用や悪意のある IP アドレスとの通信などの脅威を検出します。',
        '正解。Inspector は EC2 インスタンスや ECR のコンテナイメージを自動的に見つけ、既知の脆弱性がないかを継続的にスキャンします。',
        '正解。Macie は機械学習とパターンマッチングで、S3 バケット内の個人情報などの機密データを検出します。',
        'Detective は、見つかった検出結果の根本原因や影響範囲を調査するためのサービスです。3 つの要件のいずれの検出も行いません。',
        'Shield Advanced は DDoS 攻撃からの保護を提供するサービスで、不審な動きや脆弱性、機密データの検出は行いません。',
        'Artifact は AWS 側の監査レポートなどのコンプライアンス文書を入手するサービスで、自社の環境の検出は行いません。'
      ],
      ref: { title: 'Amazon GuardDuty とは', url: 'https://docs.aws.amazon.com/ja_jp/guardduty/latest/ug/what-is-guardduty.html' }
    },
    {
      id: 'c09-q12',
      domain: 1,
      type: 'single',
      text: 'あるスタートアップが写真共有のモバイルアプリを開発しています。利用者はメールアドレスとパスワード、または Google アカウントでサインインします。サインイン後は、アプリから Amazon S3 バケットへ自分の写真を直接アップロードします。長期的な認証情報をアプリに埋め込むことは禁止されています。最も適切な解決策はどれですか。',
      choices: [
        'Amazon Cognito ユーザープールで利用者を認証し、Amazon Cognito ID プールでトークンを一時的な AWS 認証情報に交換して S3 にアクセスする',
        'Amazon Cognito ユーザープールで利用者を認証し、発行された JSON Web Token をそのまま S3 へのリクエストの認証情報として使う',
        '利用者ごとに IAM ユーザーを作成し、サインイン時にそのアクセスキーをアプリに配布して S3 にアクセスする',
        'AWS IAM Identity Center に利用者を登録し、割り当てたアクセス許可セットで S3 にアクセスする'
      ],
      answer: [0],
      explanation: 'サインアップやサインイン、ソーシャルログインはユーザープールの役割で、AWS のリソースへ直接アクセスするための一時的な認証情報を払い出すのは ID プールの役割です。2 つを組み合わせることで、アプリに長期的な認証情報を持たせずに S3 へアクセスできます。',
      choiceNotes: [
        '正解。ユーザープールがメールアドレスや Google アカウントでのサインインを処理し、ID プールがそのトークンを権限を絞った一時的な AWS 認証情報に交換します。',
        'ユーザープールが発行するトークンは利用者が誰かを示すもので、AWS の認証情報ではありません。S3 を直接呼び出すには、ID プールで AWS 認証情報に交換する必要があります。',
        'アクセスキーは長期的な認証情報で、アプリに配布することは要件に反します。利用者の数だけ IAM ユーザーを管理することも現実的ではありません。',
        'IAM Identity Center は、従業員が AWS アカウントや業務アプリケーションにシングルサインオンするためのサービスです。一般の利用者向けアプリの認証には使いません。'
      ],
      ref: { title: 'Amazon Cognito とは', url: 'https://docs.aws.amazon.com/ja_jp/cognito/latest/developerguide/what-is-amazon-cognito.html' }
    },
    {
      id: 'c09-q13',
      domain: 1,
      type: 'multi',
      text: 'ある企業が外部監査を受け、2 点の指摘を受けました。1 点目は、本番で稼働中の Amazon RDS for PostgreSQL の DB インスタンスが保管時に暗号化されていないこと。2 点目は、帳票を保存している Amazon S3 バケットに、暗号化されていない HTTP での接続が可能であることです。それぞれの指摘を解消するために必要な対応はどれですか。（2つ選択）',
      choices: [
        'DB インスタンスのスナップショットを取得し、KMS キーを指定して暗号化された新しい DB インスタンスとして復元して、アプリケーションの接続先を切り替える',
        'S3 バケットのバケットポリシーに、aws:SecureTransport が false のリクエストを拒否するステートメントを追加する',
        '稼働中の DB インスタンスの設定を変更して暗号化を有効にし、次のメンテナンスウィンドウで適用する',
        'S3 バケットのデフォルトの暗号化を、SSE-S3 から SSE-KMS に変更する',
        'AWS Certificate Manager で発行したパブリック証明書を S3 バケットに関連付ける'
      ],
      answer: [0, 1],
      explanation: 'RDS の DB インスタンスは、既存のインスタンスの設定変更では暗号化できないため、スナップショットから暗号化を指定して復元するなど、新しいインスタンスを作って切り替えます。S3 への暗号化されていない接続は、バケットポリシーで aws:SecureTransport を条件に拒否します。',
      choiceNotes: [
        '正解。スナップショットからの復元時に KMS キーを指定すれば、暗号化された新しい DB インスタンスを作成できます。アプリケーションは新しいインスタンスに切り替えます。',
        '正解。aws:SecureTransport が false、つまり HTTPS を使っていないリクエストを拒否することで、転送中の暗号化を強制できます。',
        '既存の DB インスタンスの設定を変更して暗号化を有効にすることはできません。暗号化の有無は作成時に決まります。',
        'これは保管時の暗号化の方式を変える設定です。HTTP での接続が可能という、転送中の暗号化についての指摘は解消しません。',
        'ACM の証明書は Elastic Load Balancing や CloudFront などの連携サービスに関連付けるもので、S3 バケットに直接関連付けることはできません。'
      ],
      ref: { title: 'Amazon RDS リソースの暗号化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonRDS/latest/UserGuide/Overview.Encryption.html' }
    },
    {
      id: 'c09-q14',
      domain: 2,
      type: 'single',
      text: 'ある企業の予約システムは東京リージョンで稼働し、大阪リージョンを災害対策用にしています。アプリケーションは、AWS KMS のキーから生成したデータキーで個人情報の項目をクライアント側で暗号化してから Amazon DynamoDB グローバルテーブルに書き込んでおり、データは両リージョンにレプリケートされます。災害対策訓練で、東京リージョンを利用できない想定にしたところ、大阪リージョンのアプリケーションが項目を復号できませんでした。データを再暗号化することなく、東京リージョンの障害時にも大阪リージョンで復号を続けられるようにするには、どうすればよいですか。',
      choices: [
        '東京リージョンにマルチリージョンキーのプライマリキーを作成し、大阪リージョンにレプリカキーを作成して、各リージョンのアプリケーションが自リージョンのキーを使うようにする',
        '大阪リージョンに新しい KMS キーを作成し、東京リージョンのキーと同じエイリアスを設定する',
        '東京リージョンの KMS キーのキーポリシーを変更し、大阪リージョンのアプリケーションの IAM ロールに kms:Decrypt を許可する',
        '東京リージョンの KMS キーで自動キーローテーションを有効にし、大阪リージョンのアプリケーションがローテーション後のキーを参照するようにする'
      ],
      answer: [0],
      explanation: 'マルチリージョンキーは、同じキー ID とキーマテリアルを持つキーを複数のリージョンに置ける機能です。一方のリージョンで暗号化したデータを、もう一方のリージョンで再暗号化も他リージョンの KMS の呼び出しもなしに復号できるので、リージョン障害時にも処理を続けられます。',
      choiceNotes: [
        '正解。プライマリキーとレプリカキーは同じキーマテリアルを持つので、東京で暗号化したデータを大阪のレプリカキーで復号できます。東京リージョンの KMS に依存しません。',
        'エイリアスが同じでも、キーマテリアルの異なる別のキーです。東京のキーで暗号化されたデータキーは復号できません。',
        '権限は与えられますが、復号のたびに東京リージョンの KMS を呼び出す必要があります。東京リージョンを利用できないときには復号できません。',
        'ローテーションは同じキーのキーマテリアルを新しくする機能で、キーを他のリージョンに複製するものではありません。通常の KMS キーは作成したリージョンでしか使えません。'
      ],
      ref: { title: 'AWS KMS のマルチリージョンキー', url: 'https://docs.aws.amazon.com/ja_jp/kms/latest/developerguide/multi-region-keys-overview.html' }
    },
    {
      id: 'c09-q15',
      domain: 4,
      type: 'single',
      text: 'あるデータ分析企業は、数億個のオブジェクトを Amazon S3 バケットに保存し、カスタマーマネージドキーを使った SSE-KMS で暗号化しています。分析ジョブがこれらのオブジェクトを頻繁に読み書きするため、AWS KMS へのリクエストの料金が急増しました。コンプライアンス上、自社が管理する KMS キーによる暗号化は継続しなければなりません。アプリケーションを変更せずに、最もコスト効率よくこの問題を解決する方法はどれですか。',
      choices: [
        'バケットのデフォルトの暗号化の設定で、S3 バケットキーを有効にする',
        'バケットのデフォルトの暗号化を、Amazon S3 マネージドキーによる暗号化（SSE-S3）に変更する',
        'バケットのデフォルトの暗号化に使うキーを、AWS マネージドキー（aws/s3）に変更する',
        'カスタマーマネージドキーの自動キーローテーションを無効にする'
      ],
      answer: [0],
      explanation: 'S3 バケットキーを有効にすると、S3 がバケット単位の短期間のキーを使うようになり、S3 から KMS へのリクエストが大幅に減ります。カスタマーマネージドキーによる SSE-KMS はそのまま維持され、アプリケーションの変更も要りません。',
      choiceNotes: [
        '正解。S3 バケットキーは SSE-KMS の KMS リクエストを減らし、その費用を最大 99% 削減できます。自社が管理するキーでの暗号化という要件も満たしたままです。',
        'KMS へのリクエストはなくなりますが、自社が管理する KMS キーで暗号化するというコンプライアンス要件を満たさなくなります。',
        '自社が管理するキーではなくなるので、コンプライアンス要件に反します。オブジェクトごとに KMS へのリクエストが発生する点も変わりません。',
        'ローテーションの有無は、オブジェクトの読み書きに伴う KMS へのリクエスト数に影響しません。料金は下がりません。'
      ],
      ref: { title: 'Amazon S3 バケットキーによる SSE-KMS のコスト削減', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/bucket-key.html' }
    }
  ]
});
