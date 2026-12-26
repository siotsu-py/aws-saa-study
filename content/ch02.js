SAA.register({
  id: 2,
  title: 'IAMとマルチアカウント管理',
  summary: 'IAM のユーザー・グループ・ロール・ポリシーと評価ロジックを土台に、ロールと AWS STS によるクロスアカウントアクセス、IAM Identity Center とディレクトリのフェデレーション、AWS Organizations・SCP・AWS Control Tower・AWS RAM によるマルチアカウント管理までを学びます。',
  tasks: ['1.1'],
  sections: [
    {
      id: 's1',
      title: 'IAM の基本: ユーザー・グループ・ロール・ポリシー',
      html: `
<p>AWS Identity and Access Management（IAM）は、AWS のリソースに対して<strong>「誰が」「何を」できるか</strong>を制御するサービスです。「誰が」を確かめるのが<span class="k">認証</span>、「何をできるか」を決めるのが<span class="k">認可</span>で、IAM はこの両方を担います。</p>

<h3>アイデンティティ: ユーザー・グループ・ロール</h3>
<table>
<thead><tr><th>種類</th><th>何を表すか</th><th>認証情報</th></tr></thead>
<tbody>
<tr><th>IAM ユーザー</th><td>1 人の人、または 1 つのアプリケーション</td><td>パスワードやアクセスキーという<span class="k">長期的な認証情報</span></td></tr>
<tr><th>IAM グループ</th><td>IAM ユーザーの集まり。グループにポリシーをアタッチすると、所属するユーザー全員に適用される</td><td>なし（グループとしてサインインすることはできない）</td></tr>
<tr><th>IAM ロール</th><td>特定の人に結び付かず、必要とする人やサービスが一時的に「引き受ける」権限の入れ物</td><td><span class="k">一時的な認証情報</span>（引き受けるたびに発行される）</td></tr>
</tbody>
</table>
<p>権限は個々のユーザーに直接付けるのではなく、職務ごとの<span class="k">グループ</span>にアタッチして管理します。担当が変わったときはユーザーを別のグループへ移すだけで済み、付け忘れや外し忘れが起きにくくなります。なお、グループは入れ子にできず、後で説明するリソースベースのポリシーで「相手」として指定することもできません。グループは権限をまとめる仕組みであって、認証される主体ではないからです。</p>

<h3>ポリシーの種類</h3>
<p>権限は<strong>ポリシー</strong>という JSON 形式の文書で定義します。ポリシーは、どこにアタッチするかで大きく 2 種類に分かれます。</p>
<ul>
<li><span class="k">ID ベースのポリシー</span>: ユーザー、グループ、ロールにアタッチし、そのアイデンティティが「何をできるか」を定義します。</li>
<li><span class="k">リソースベースのポリシー</span>: S3 バケットや SQS キューなどのリソースにアタッチし、「誰が」そのリソースに何をできるかを定義します。S3 のバケットポリシー、KMS のキーポリシー、IAM ロールの信頼ポリシーが代表例で、<strong>ほかのアカウントのプリンシパル</strong>を相手に指定できます。</li>
</ul>
<figure class="fig"><svg viewBox="0 0 720 270" role="img" aria-label="ID ベースのポリシーは IAM ユーザー、IAM グループ、IAM ロールにアタッチして何ができるかを定義する。リソースベースのポリシーは S3 バケットなどのリソースにアタッチし、Principal で相手を指定する">
  <rect class="zone" x="20" y="20" width="370" height="230" rx="8"/>
  <text class="t-b" x="36" y="44">アイデンティティ（誰が）</text>
  <rect class="b" x="36" y="62" width="120" height="46" rx="6"/>
  <text class="t" x="96" y="90" text-anchor="middle">IAM ユーザー</text>
  <rect class="b" x="36" y="127" width="120" height="46" rx="6"/>
  <text class="t" x="96" y="155" text-anchor="middle">IAM グループ</text>
  <rect class="b" x="36" y="192" width="120" height="46" rx="6"/>
  <text class="t" x="96" y="220" text-anchor="middle">IAM ロール</text>
  <rect class="b-p" x="216" y="105" width="158" height="90" rx="6"/>
  <text class="t" x="295" y="140" text-anchor="middle">ID ベースのポリシー</text>
  <text class="t-s" x="295" y="162" text-anchor="middle">何ができるかを定義</text>
  <text class="t-s" x="295" y="180" text-anchor="middle">管理／インライン</text>
  <line class="ln-d" x1="216" y1="130" x2="156" y2="88"/>
  <line class="ln-d" x1="216" y1="150" x2="156" y2="150"/>
  <line class="ln-d" x1="216" y1="170" x2="156" y2="212"/>
  <rect class="zone" x="470" y="20" width="230" height="230" rx="8"/>
  <text class="t-b" x="486" y="44">リソース（何に対して）</text>
  <rect class="b-g" x="490" y="62" width="190" height="46" rx="6"/>
  <text class="t" x="585" y="90" text-anchor="middle">S3 バケットなど</text>
  <rect class="b-p" x="490" y="150" width="190" height="88" rx="6"/>
  <text class="t" x="585" y="183" text-anchor="middle">リソースベースのポリシー</text>
  <text class="t-s" x="585" y="205" text-anchor="middle">Principal で相手を指定</text>
  <text class="t-s" x="585" y="223" text-anchor="middle">他アカウントも指定できる</text>
  <line class="ln-d" x1="585" y1="150" x2="585" y2="108"/>
  <line class="ln" x1="392" y1="85" x2="488" y2="85" marker-end="url(#arr)"/>
  <text class="t-s" x="431" y="74" text-anchor="middle">リクエスト</text>
</svg><figcaption>図2-1 ID ベースのポリシーとリソースベースのポリシー</figcaption></figure>
<p>ID ベースのポリシーは、作り方によってさらに 3 つに分かれます。</p>
<table>
<thead><tr><th>種類</th><th>特徴</th><th>使う場面</th></tr></thead>
<tbody>
<tr><th>AWS 管理ポリシー</th><td>AWS が作成・更新する。複数のアイデンティティにアタッチできる</td><td>まず使い始めるとき。すべての利用者向けなので権限は広めになりやすい</td></tr>
<tr><th><span class="k">カスタマー管理ポリシー</span></th><td>利用者が作成する。複数のアイデンティティにアタッチして再利用できる</td><td>自社の要件に合わせて最小権限に絞るとき</td></tr>
<tr><th><span class="k">インラインポリシー</span></th><td>1 つのアイデンティティに直接埋め込む。そのアイデンティティを削除すると一緒に消える</td><td>ポリシーとアイデンティティを厳密に 1 対 1 で結び付けたいとき</td></tr>
</tbody>
</table>

<h3>ポリシーの JSON 構造</h3>
<p>ポリシーは 1 つ以上のステートメントでできていて、各ステートメントは次の要素で構成されます。</p>
<table>
<thead><tr><th>要素</th><th>意味</th><th>例</th></tr></thead>
<tbody>
<tr><th>Effect</th><td>許可するか拒否するか</td><td><code>Allow</code> または <span class="k">Deny</span></td></tr>
<tr><th><span class="k">Principal</span></th><td>誰に対する許可・拒否か（アカウント、ユーザー、ロール、AWS サービス）。<strong>リソースベースのポリシーにだけ</strong>書く</td><td>別アカウントのロールの ARN</td></tr>
<tr><th>Action</th><td>対象の操作</td><td><code>s3:GetObject</code></td></tr>
<tr><th>Resource</th><td>対象のリソース。<span class="k">ARN</span>（Amazon リソースネーム）で指定する</td><td><code>arn:aws:s3:::example-bucket/*</code></td></tr>
<tr><th><span class="k">Condition</span></th><td>ステートメントが適用される条件（省略できる）</td><td>送信元 IP、MFA の有無、タグ</td></tr>
</tbody>
</table>
<p>ID ベースのポリシーに Principal を書かないのは、アタッチ先のアイデンティティ自身が主体だからです。Condition では、すべてのサービスで共通に使える<strong>グローバル条件キー</strong>がよく問われます。</p>
<table>
<thead><tr><th>やりたいこと</th><th>条件キー</th></tr></thead>
<tbody>
<tr><th>社内ネットワークの IP アドレスからの操作だけを許可する</th><td><span class="k">aws:SourceIp</span></td></tr>
<tr><th>MFA で認証されたときだけ重要な操作を許可する</th><td><span class="k">aws:MultiFactorAuthPresent</span></td></tr>
<tr><th>HTTPS を使わないリクエストを拒否する</th><td><span class="k">aws:SecureTransport</span></td></tr>
<tr><th>操作できるリージョンを限定する</th><td><span class="k">aws:RequestedRegion</span></td></tr>
<tr><th>自社の組織（AWS Organizations）に属するアカウントからのアクセスだけを許可する</th><td><span class="k">aws:PrincipalOrgID</span></td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>権限はユーザーに個別に付けず、グループにアタッチしてまとめて管理する。</li>
<li>ID ベースのポリシーは「アイデンティティに付けて、何ができるかを決める」。リソースベースのポリシーは「リソースに付けて、誰に許すかを Principal で決める」。</li>
<li>複数のアイデンティティで使い回して最小権限に絞る → カスタマー管理ポリシー。</li>
<li>「特定の IP から」「MFA 済みのときだけ」「HTTPS のみ」「組織内のアカウントだけ」といった条件付きの要件 → ポリシーの Condition 要素で実現する。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'ポリシー評価のロジック',
      html: `
<p>1 つのリクエストには、ID ベースのポリシー、リソースベースのポリシー、組織のポリシーなど複数のポリシーが同時に関係します。AWS がそれらをどの順序でどう組み合わせて許可・拒否を決めるかを理解すると、「なぜアクセスできないのか」「どこに設定すれば確実に防げるのか」という問題が解けるようになります。</p>

<h3>3 つの基本ルール</h3>
<ol>
<li>リクエストは、既定ではすべて拒否されます。これを<span class="k">暗黙の Deny</span> といいます（すべての権限を持つルートユーザーは例外です）。</li>
<li>ポリシーに<strong>明示的な Allow</strong> があって初めて許可されます。</li>
<li>適用されるポリシーのどこか 1 か所にでも<span class="k">明示的な Deny</span> があれば、ほかにいくつ Allow があっても必ず拒否されます。</li>
</ol>
<p>3 番目のルールが重要です。「誰にどんな権限が追加されても、この操作だけは絶対にさせない」という要件は、Allow を取り除いて回るのではなく、Deny を 1 つ書くことで確実に満たせます。</p>

<h3>権限を付与するポリシーと、上限を決めるポリシー</h3>
<p>ポリシーには、権限を<strong>付与する</strong>ものと、付与はせずに<strong>上限を決める</strong>だけのものがあります。上限を決めるポリシーで許可されていても、それだけでは何もできません。</p>
<table>
<thead><tr><th>ポリシー</th><th>権限を付与するか</th><th>役割</th></tr></thead>
<tbody>
<tr><th>ID ベースのポリシー</th><td>する</td><td>アイデンティティに権限を与える</td></tr>
<tr><th>リソースベースのポリシー</th><td>する</td><td>指定したプリンシパルに、そのリソースへの権限を与える</td></tr>
<tr><th><span class="k">アクセス許可の境界</span></th><td>しない</td><td>特定のユーザー・ロールについて、ID ベースのポリシーで与えられる権限の上限を決める</td></tr>
<tr><th><span class="k">サービスコントロールポリシー（SCP）</span></th><td>しない</td><td>組織のメンバーアカウント全体について、ユーザーとロールが使える権限の上限を決める</td></tr>
</tbody>
</table>
<p>最終的に有効になる権限は、付与するポリシーで許可され、<strong>かつ</strong>すべての上限の内側にあるものだけです。たとえばユーザーの ID ベースのポリシーが EC2 と S3 を許可していても、アクセス許可の境界が S3 だけなら、使えるのは<span class="k">両方に含まれる</span> S3 だけになります。</p>
<figure class="fig"><svg viewBox="0 0 720 440" role="img" aria-label="ポリシー評価の流れ。明示的な Deny に一致すれば拒否。SCP が許可していなければ拒否。同一アカウントでリソースベースのポリシーが許可していれば許可。ID ベースのポリシーが許可していなければ暗黙の Deny で拒否。アクセス許可の境界が許可していなければ拒否。すべて通過すれば許可">
  <rect class="b" x="40" y="24" width="320" height="44" rx="6"/>
  <text class="t" x="200" y="51" text-anchor="middle">明示的な Deny に一致する？</text>
  <line class="ln" x1="360" y1="46" x2="468" y2="46" marker-end="url(#arr)"/>
  <text class="t-s" x="414" y="36" text-anchor="middle">はい</text>
  <rect class="b-r" x="470" y="24" width="220" height="44" rx="6"/>
  <text class="t" x="580" y="51" text-anchor="middle">拒否（最優先）</text>
  <line class="ln" x1="200" y1="68" x2="200" y2="94" marker-end="url(#arr)"/>
  <text class="t-s" x="212" y="85">いいえ</text>

  <rect class="b" x="40" y="96" width="320" height="44" rx="6"/>
  <text class="t" x="200" y="123" text-anchor="middle">SCP が許可している？</text>
  <line class="ln" x1="360" y1="118" x2="468" y2="118" marker-end="url(#arr)"/>
  <text class="t-s" x="414" y="108" text-anchor="middle">いいえ</text>
  <rect class="b-r" x="470" y="96" width="220" height="44" rx="6"/>
  <text class="t" x="580" y="123" text-anchor="middle">拒否</text>
  <line class="ln" x1="200" y1="140" x2="200" y2="166" marker-end="url(#arr)"/>
  <text class="t-s" x="212" y="157">はい（組織に属さない場合も）</text>

  <rect class="b" x="40" y="168" width="320" height="44" rx="6"/>
  <text class="t" x="200" y="195" text-anchor="middle">リソースベースのポリシーが許可？</text>
  <line class="ln" x1="360" y1="190" x2="468" y2="190" marker-end="url(#arr)"/>
  <text class="t-s" x="414" y="180" text-anchor="middle">はい</text>
  <rect class="b-g" x="470" y="168" width="220" height="44" rx="6"/>
  <text class="t" x="580" y="195" text-anchor="middle">許可（同一アカウントの場合）</text>
  <line class="ln" x1="200" y1="212" x2="200" y2="238" marker-end="url(#arr)"/>
  <text class="t-s" x="212" y="229">いいえ</text>

  <rect class="b" x="40" y="240" width="320" height="44" rx="6"/>
  <text class="t" x="200" y="267" text-anchor="middle">ID ベースのポリシーが許可？</text>
  <line class="ln" x1="360" y1="262" x2="468" y2="262" marker-end="url(#arr)"/>
  <text class="t-s" x="414" y="252" text-anchor="middle">いいえ</text>
  <rect class="b-r" x="470" y="240" width="220" height="44" rx="6"/>
  <text class="t" x="580" y="267" text-anchor="middle">拒否（暗黙の Deny）</text>
  <line class="ln" x1="200" y1="284" x2="200" y2="310" marker-end="url(#arr)"/>
  <text class="t-s" x="212" y="301">はい</text>

  <rect class="b" x="40" y="312" width="320" height="44" rx="6"/>
  <text class="t" x="200" y="339" text-anchor="middle">アクセス許可の境界が許可？</text>
  <line class="ln" x1="360" y1="334" x2="468" y2="334" marker-end="url(#arr)"/>
  <text class="t-s" x="414" y="324" text-anchor="middle">いいえ</text>
  <rect class="b-r" x="470" y="312" width="220" height="44" rx="6"/>
  <text class="t" x="580" y="339" text-anchor="middle">拒否（暗黙の Deny）</text>
  <line class="ln" x1="200" y1="356" x2="200" y2="382" marker-end="url(#arr)"/>
  <text class="t-s" x="212" y="373">はい（境界が未設定の場合も）</text>

  <rect class="b-g" x="40" y="384" width="320" height="40" rx="6"/>
  <text class="t-b" x="200" y="409" text-anchor="middle">許可</text>
</svg><figcaption>図2-2 ポリシー評価の流れ（主要な段階）</figcaption></figure>

<h3>同一アカウントとクロスアカウントの違い</h3>
<p>リクエスト元とリソースが<strong>同じアカウント</strong>にある場合、ID ベースのポリシーとリソースベースのポリシーは<span class="k">どちらか一方</span>が許可していれば足ります（明示的な Deny がないことが前提です）。たとえば同じアカウントのロールに S3 の権限がなくても、バケットポリシーがそのロールを名指しで許可していればアクセスできます。ただし、IAM ロールの信頼ポリシーと KMS のキーポリシーは例外で、リソース側で明示的に許可されている必要があります。</p>
<p>リクエスト元とリソースが<strong>別のアカウント</strong>にある場合は、<span class="k">両方</span>の許可が必要です。リクエスト元のアカウントで ID ベースのポリシーが許可し、さらにリソースのあるアカウントでリソースベースのポリシーがそのプリンシパルを許可して、初めてアクセスできます。「バケットポリシーで別アカウントを許可したのにアクセスできない」という場合は、相手側の ID ベースのポリシーが不足しています。</p>
<figure class="fig"><svg viewBox="0 0 720 250" role="img" aria-label="同一アカウントでは、IAM ロールの ID ベースのポリシーと S3 バケットのバケットポリシーのどちらか一方の Allow で許可される。クロスアカウントでは、アカウント A の ID ベースのポリシーとアカウント B のバケットポリシーの両方の Allow が必要">
  <text class="t-b" x="182" y="30" text-anchor="middle">同一アカウント</text>
  <rect class="zone" x="20" y="44" width="325" height="140" rx="8"/>
  <text class="t-s" x="34" y="64">アカウント A</text>
  <rect class="b-b" x="34" y="84" width="130" height="60" rx="6"/>
  <text class="t" x="99" y="110" text-anchor="middle">IAM ロール</text>
  <text class="t-s" x="99" y="130" text-anchor="middle">ID ベースのポリシー</text>
  <line class="ln" x1="164" y1="114" x2="198" y2="114" marker-end="url(#arr)"/>
  <rect class="b-g" x="200" y="84" width="130" height="60" rx="6"/>
  <text class="t" x="265" y="110" text-anchor="middle">S3 バケット</text>
  <text class="t-s" x="265" y="130" text-anchor="middle">バケットポリシー</text>
  <text class="t" x="182" y="214" text-anchor="middle">どちらか一方の Allow で許可</text>
  <line class="ln-d" x1="360" y1="16" x2="360" y2="236"/>
  <text class="t-b" x="537" y="30" text-anchor="middle">クロスアカウント</text>
  <rect class="zone" x="375" y="44" width="150" height="140" rx="8"/>
  <text class="t-s" x="389" y="64">アカウント A</text>
  <rect class="b-b" x="385" y="84" width="130" height="60" rx="6"/>
  <text class="t" x="450" y="110" text-anchor="middle">IAM ロール</text>
  <text class="t-s" x="450" y="130" text-anchor="middle">ID ベースのポリシー</text>
  <line class="ln" x1="515" y1="114" x2="558" y2="114" marker-end="url(#arr)"/>
  <rect class="zone" x="550" y="44" width="150" height="140" rx="8"/>
  <text class="t-s" x="564" y="64">アカウント B</text>
  <rect class="b-g" x="560" y="84" width="130" height="60" rx="6"/>
  <text class="t" x="625" y="110" text-anchor="middle">S3 バケット</text>
  <text class="t-s" x="625" y="130" text-anchor="middle">バケットポリシー</text>
  <text class="t" x="537" y="214" text-anchor="middle">両方の Allow が必要</text>
</svg><figcaption>図2-3 同一アカウントとクロスアカウントでの許可の条件</figcaption></figure>

<h3>アクセス許可の境界の使いどころ</h3>
<p>アクセス許可の境界は、管理ポリシーを 1 つ指定して、ユーザーまたはロールが持てる権限の<strong>上限</strong>を決める機能です。主な用途は<span class="k">権限管理の委任</span>です。たとえば開発者にロールの作成を任せたいが、強すぎる権限のロールを作られては困る、という場合に、「指定した境界を付けたロールだけ作成できる」という条件で権限を渡します。こうすれば、開発者がどんなポリシーをロールに付けても、境界を超える権限は有効になりません。SCP がアカウント単位の上限であるのに対し、境界は<strong>個々のユーザー・ロール単位</strong>の上限です。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>明示的な Deny は、どの Allow よりも優先される。「例外なく禁止する」→ Deny ステートメントを書く。</li>
<li>何も書かれていなければ暗黙の Deny。Allow が 1 つもなければアクセスできない。</li>
<li>アクセス許可の境界と SCP は権限を付与しない。上限の内側で、ID ベースやリソースベースのポリシーによる Allow が別途必要。</li>
<li>同一アカウントは ID ベースとリソースベースの「どちらか」、クロスアカウントは「両方」。</li>
<li>開発者にロールやユーザーの作成を任せつつ権限昇格を防ぐ → アクセス許可の境界。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: '認証情報の保護とベストプラクティス',
      html: `
<p>IAM のベストプラクティスは、突き詰めると<strong>「強い権限と長期的な認証情報をできるだけ減らす」</strong>ことです。この節では、ルートユーザーの保護、多要素認証、最小権限、そして現状を点検するためのツールをまとめます。</p>

<h3>ルートユーザーを守る</h3>
<p><span class="k">ルートユーザー</span>は、AWS アカウントを作成したときのメールアドレスとパスワードでサインインするアイデンティティで、アカウント内のすべてのサービスとリソースに完全にアクセスできます。IAM ポリシーでその権限を絞ることはできないので、使う場面そのものを減らします。</p>
<ul>
<li><strong>日常の作業に使わない</strong>。管理者用のアイデンティティを別に用意し、ルートユーザーは、スタンドアロンのアカウントの閉鎖のように<span class="k">ルートユーザーにしかできない作業</span>だけに使います。</li>
<li><span class="k">多要素認証（MFA）</span>を必ず設定します。</li>
<li>ルートユーザーの<span class="k">アクセスキー</span>は作成しません。すでにある場合は削除します。</li>
<li>パスワードや MFA デバイスを、業務上どうしても必要な人以外と共有しません。</li>
</ul>
<p>AWS Organizations を使っている場合は、メンバーアカウントのルートユーザーの認証情報を管理アカウントから一元的に管理し、削除しておくこともできます。</p>

<h3>多要素認証（MFA）</h3>
<p>MFA は、パスワードに加えて、利用者が持っているデバイスによる確認を求める仕組みです。パスワードが漏れても、デバイスがなければサインインできません。AWS では、パスキーやセキュリティキー（FIDO）、スマートフォンなどの仮想認証アプリ、ハードウェア TOTP トークンが使えます。ルートユーザーと IAM ユーザーには、それぞれ最大 <span class="k">8 台</span>の MFA デバイスを登録できるので、紛失に備えて複数登録しておけます。</p>
<p>MFA はサインイン時だけでなく、ポリシーの条件にも使えます。「インスタンスの終了のような重要な操作は、MFA で認証されたセッションに限って許可する」という要件は、Condition に <code>aws:MultiFactorAuthPresent</code> を指定して実現します。</p>

<h3>最小権限と、長期的な認証情報を避けること</h3>
<p><span class="k">最小権限の原則</span>とは、作業に必要な権限だけを与えることです。最初は AWS 管理ポリシーで始め、実際の利用状況に合わせてカスタマー管理ポリシーへ絞り込んでいきます。使われていないユーザー、ロール、権限、認証情報は定期的に見直して削除します。</p>
<p>もう 1 つの柱は、パスワードやアクセスキーといった長期的な認証情報をできるだけ作らないことです。漏えいしたアクセスキーは、無効化するまで使われ続けるからです。</p>
<table>
<thead><tr><th>誰がアクセスするか</th><th>推奨される方法</th></tr></thead>
<tbody>
<tr><th>従業員などの人</th><td>ID プロバイダーとのフェデレーション（複数アカウントなら AWS IAM Identity Center）でサインインし、一時的な認証情報を使う</td></tr>
<tr><th>AWS 上のワークロード（EC2、Lambda、ECS など）</th><td><span class="k">IAM ロール</span>を割り当てる。アクセスキーをコードや設定ファイルに埋め込まない</td></tr>
<tr><th>ロールを使えない外部のツールなど</th><td>やむを得ない場合に限り IAM ユーザーのアクセスキーを使い、必要に応じて更新する</td></tr>
</tbody>
</table>

<h3>現状を点検するツール</h3>
<table>
<thead><tr><th>ツール</th><th>分かること</th></tr></thead>
<tbody>
<tr><th><span class="k">IAM Access Analyzer</span></th><td>S3 バケットや IAM ロールなどのリソースが、<strong>アカウントや組織の外部</strong>と共有されていないかを、リソースベースのポリシーを分析して検出する。未使用のアクセスの検出、ポリシーの検証、CloudTrail の記録に基づく最小権限ポリシーの生成もできる</td></tr>
<tr><th><span class="k">認証情報レポート</span></th><td>アカウント内の<strong>すべての IAM ユーザー</strong>について、パスワード、アクセスキー、MFA デバイスの状態（MFA が有効か、アクセスキーをいつ更新したか、など）を CSV で一覧できる</td></tr>
<tr><th>最終アクセス情報</th><td>ユーザーやロールが、許可されたサービスを最後にいつ使ったか。使われていない権限を見つけて削除するのに使う</td></tr>
</tbody>
</table>
<p>IAM Access Analyzer の外部アクセスの分析では、アナライザーを作成したアカウントまたは組織を<span class="k">信頼ゾーン</span>とし、その外側のプリンシパルにアクセスを許しているリソースを検出結果として報告します。「意図せず公開・共有されているリソースを見つけたい」という要件に対応するサービスです。API 呼び出しの記録そのものを残す AWS CloudTrail と、設定の変更履歴を追う AWS Config は、第 12 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>ルートユーザーは日常の作業に使わず、MFA を設定し、アクセスキーを作らない。</li>
<li>EC2 や Lambda から AWS のサービスを呼ぶ → アクセスキーではなく IAM ロール。</li>
<li>S3 バケットやロールが外部のアカウントと共有されていないかを継続的に検出する → IAM Access Analyzer。</li>
<li>全 IAM ユーザーの MFA の有無やアクセスキーの更新状況を一覧で監査する → 認証情報レポート。</li>
<li>重要な操作に MFA を必須にする → ポリシーの Condition で MFA の有無を確認する。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'IAM ロールと AWS STS',
      html: `
<p>IAM ロールは、パスワードもアクセスキーも持たず、<strong>引き受けた（assume した）ときだけ有効な一時的な認証情報</strong>を受け取る仕組みです。この認証情報を発行するサービスが <span class="k">AWS Security Token Service（AWS STS）</span>です。AWS のサービスに権限を持たせる、別のアカウントのリソースを操作する、外部の ID でサインインする、といった場面はすべてロールで実現します。</p>

<h3>ロールを構成する 2 つのポリシー</h3>
<ul>
<li><span class="k">信頼ポリシー</span>: <strong>誰がこのロールを引き受けられるか</strong>を定義します。ロールにアタッチするリソースベースのポリシーで、Principal に AWS のサービス、別のアカウント、ID プロバイダーなどを指定します。</li>
<li><strong>アクセス許可ポリシー</strong>: ロールを引き受けた後に<strong>何ができるか</strong>を定義する、ID ベースのポリシーです。</li>
</ul>
<p>ロールを引き受けると、アクセスキー ID、シークレットアクセスキー、セッショントークンの 3 つからなる一時的な認証情報が発行されます。有効期限があり、期限が切れると使えなくなるので、漏えいしたときの影響を小さくできます。<code>AssumeRole</code> で得た認証情報の有効期間は既定で <span class="k">1 時間</span>で、15 分から、ロールに設定した最大セッション時間（1〜12 時間）までの範囲で指定できます。</p>

<h3>AWS のサービスにロールを渡す</h3>
<p>EC2 インスタンス上のアプリケーションが S3 や DynamoDB を呼び出すときは、インスタンスに IAM ロールを関連付けます。ロールは<span class="k">インスタンスプロファイル</span>という入れ物を通してインスタンスに渡され、AWS SDK を使うアプリケーションは、自動的に更新される一時的な認証情報をそこから取得します。アクセスキーをインスタンスに配る必要も、更新する必要もありません。ロールは稼働中のインスタンスにも後から関連付けられますが、1 つのインスタンスに関連付けられるロールは 1 つだけです。</p>
<p>このように、AWS のサービスが利用者に代わって操作を行うために引き受けるロールを<span class="k">サービスロール</span>といいます。Lambda 関数の実行ロールや ECS のタスクロールも同じ考え方です。このうち、特定のサービスにあらかじめ結び付けられ、サービス側が権限を定義しているものを<span class="k">サービスにリンクされたロール</span>と呼び、管理者はその権限を編集できません。</p>

<h3>ロールの切り替えとクロスアカウントアクセス</h3>
<p>別のアカウントのリソースを操作させたいとき、相手のアカウントに IAM ユーザーを作る必要はありません。リソースのあるアカウント（信頼する側）にロールを作り、その信頼ポリシーで相手のアカウント（信頼される側）を指定します。相手のアカウントでは、ユーザーやロールにそのロールを引き受ける権限（<span class="k">sts:AssumeRole</span>）を与えます。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="アカウント A の IAM ユーザーまたはロールが、アカウント B の IAM ロールに対して AssumeRole を呼び出す。アカウント B のロールは信頼ポリシーでアカウント A を信頼しており、AWS STS が一時的な認証情報を返す。その認証情報でアカウント B のリソースを操作する">
  <rect class="zone" x="20" y="20" width="200" height="260" rx="8"/>
  <text class="t-b" x="36" y="44">アカウント A</text>
  <text class="t-s" x="36" y="62">信頼される側</text>
  <rect class="b" x="35" y="110" width="170" height="64" rx="6"/>
  <text class="t" x="120" y="137" text-anchor="middle">IAM ユーザー／ロール</text>
  <text class="t-s" x="120" y="157" text-anchor="middle">sts:AssumeRole を許可</text>
  <rect class="zone" x="352" y="20" width="348" height="260" rx="8"/>
  <text class="t-b" x="368" y="44">アカウント B</text>
  <text class="t-s" x="368" y="62">信頼する側（リソースを持つ）</text>
  <rect class="b-o" x="368" y="98" width="164" height="88" rx="6"/>
  <text class="t-b" x="450" y="126" text-anchor="middle">IAM ロール</text>
  <text class="t-s" x="450" y="148" text-anchor="middle">信頼ポリシー: A を信頼</text>
  <text class="t-s" x="450" y="166" text-anchor="middle">許可ポリシー: 操作を定義</text>
  <rect class="b-g" x="582" y="110" width="104" height="64" rx="6"/>
  <text class="t" x="634" y="137" text-anchor="middle">EC2 などの</text>
  <text class="t" x="634" y="157" text-anchor="middle">リソース</text>
  <line class="ln" x1="205" y1="128" x2="366" y2="128" marker-end="url(#arr)"/>
  <text class="t-s" x="286" y="118" text-anchor="middle">1. AssumeRole</text>
  <line class="ln" x1="368" y1="158" x2="207" y2="158" marker-end="url(#arr)"/>
  <text class="t-s" x="286" y="176" text-anchor="middle">2. 一時的な認証情報</text>
  <line class="ln" x1="532" y1="142" x2="580" y2="142" marker-end="url(#arr)"/>
  <text class="t-s" x="556" y="132" text-anchor="middle">3. 操作</text>
  <text class="t-s" x="526" y="244" text-anchor="middle">ロールを引き受けている間は、元の権限は使えない</text>
  <text class="t-s" x="120" y="244" text-anchor="middle">AWS STS が認証情報を発行</text>
</svg><figcaption>図2-4 AssumeRole によるクロスアカウントアクセス</figcaption></figure>
<p>ロールに切り替えている間、利用者は<strong>元の権限を手放して</strong>、ロールの権限だけで操作します。ロールを抜けると元の権限に戻ります。同じ仕組みは 1 つのアカウントの中でも使えます。普段は読み取り専用の権限で作業し、本番環境の変更のような重要な操作のときだけ、強い権限のロールに切り替える運用です。信頼ポリシーの条件で MFA を必須にしておけば、誤操作と不正利用の両方を防ぎやすくなります。</p>

<h3>第三者へのアクセスの委任と外部 ID</h3>
<p>監視やコスト分析の SaaS など、第三者のベンダーに自社のアカウントを操作させるときも、アクセスキーを渡すのではなく、ベンダーのアカウントを信頼するロールを作ります。このとき問題になるのが<span class="k">混乱した代理（confused deputy）</span>です。ロールの ARN は秘密ではないので、ベンダーの別の顧客が自分の設定に他社のロールの ARN を登録すると、ベンダーのサービスを経由して他社のリソースにアクセスできてしまうおそれがあります。</p>
<p>これを防ぐのが<span class="k">外部 ID</span> です。ベンダーが顧客ごとに一意の値を発行し、顧客は信頼ポリシーの条件に「この外部 ID が指定されたときだけ引き受けを許可する」と書きます。ベンダーは顧客ごとに決まった外部 ID を付けてロールを引き受けるので、別の顧客が ARN だけを知っていても悪用できません。</p>

<h3>タグを使った属性ベースのアクセス制御（ABAC）</h3>
<p>職務ごとにポリシーを作る従来の方式（RBAC）では、新しいプロジェクトやリソースが増えるたびに、ポリシーの Resource を書き足す必要があります。<span class="k">属性ベースのアクセス制御（ABAC）</span>は、<strong>プリンシパルに付けたタグとリソースに付けたタグが一致するときだけ許可する</strong>という 1 つのポリシーで済ませる方式です。条件キー <code>aws:PrincipalTag</code> と <code>aws:ResourceTag</code> を比較するので、リソースやプロジェクトが増えても、正しいタグを付けるだけでポリシーを変更せずに対応できます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>EC2 上のアプリケーションに AWS の権限を与える → IAM ロール（インスタンスプロファイル）。アクセスキーを置く選択肢は外す。</li>
<li>別アカウントのリソースを操作する → リソース側にロールを作り、信頼ポリシーで相手を指定し、相手側に sts:AssumeRole を許可する。相手のアカウントにユーザーを作らない。</li>
<li>第三者のベンダーに委任する → ロール＋外部 ID。外部 ID は混乱した代理の問題を防ぐ。</li>
<li>ロールの「誰が引き受けられるか」は信頼ポリシー、「何ができるか」はアクセス許可ポリシー。</li>
<li>プロジェクトが増えてもポリシーを書き換えたくない → タグを使った ABAC。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'フェデレーションとディレクトリサービス',
      html: `
<p><span class="k">フェデレーション</span>とは、AWS の外にある ID 基盤（社内のディレクトリや外部の ID プロバイダー）で認証された利用者に、IAM ユーザーを作らずに AWS へのアクセスを与える仕組みです。利用者は既存の ID でサインインし、AWS 側ではロールを引き受けて一時的な認証情報を受け取ります。入社・退職・異動の管理を既存の ID 基盤に一本化できるのが利点です。</p>

<h3>AWS IAM Identity Center</h3>
<p><span class="k">AWS IAM Identity Center</span>（旧称 AWS Single Sign-On）は、従業員が<strong>複数の AWS アカウントやアプリケーションにシングルサインオン</strong>できるようにするサービスです。AWS Organizations の複数アカウントに対するアクセスを 1 か所で管理でき、人のアクセス管理の方法として AWS が推奨しています。</p>
<p>利用者の情報をどこで管理するか（ID ソース）は、次の 3 つから 1 つを選びます。</p>
<ul>
<li>Identity Center ディレクトリ（既定。Identity Center の中でユーザーとグループを作る）</li>
<li>Active Directory（AWS Managed Microsoft AD、または AD Connector 経由のオンプレミスの AD）</li>
<li><span class="k">外部の ID プロバイダー</span>（Okta や Microsoft Entra ID など、SAML 2.0 に対応したもの）</li>
</ul>
<p>権限は<span class="k">許可セット</span>で定義します。許可セットは IAM ポリシーをまとめたテンプレートで、「どのユーザー・グループに」「どのアカウントで」「どの許可セットを」割り当てるかを指定すると、Identity Center が各アカウントに対応する <span class="k">IAM ロールを自動的に作成</span>して管理します。利用者は AWS アクセスポータルにサインインし、割り当てられたアカウントとロールを選んで使います。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="従業員が ID ソースである外部 IdP や Active Directory にサインインし、認証結果が IAM Identity Center に渡される。IAM Identity Center は許可セットを組織の各アカウントに割り当て、各アカウントに IAM ロールが自動作成される">
  <rect class="b" x="20" y="30" width="160" height="44" rx="6"/>
  <text class="t" x="100" y="57" text-anchor="middle">従業員</text>
  <line class="ln" x1="100" y1="74" x2="100" y2="103" marker-end="url(#arr)"/>
  <text class="t-s" x="110" y="93">サインイン</text>
  <rect class="b" x="20" y="105" width="160" height="84" rx="6"/>
  <text class="t-b" x="100" y="132" text-anchor="middle">ID ソース</text>
  <text class="t-s" x="100" y="154" text-anchor="middle">外部 IdP（SAML 2.0）</text>
  <text class="t-s" x="100" y="172" text-anchor="middle">Active Directory など</text>
  <line class="ln" x1="180" y1="147" x2="248" y2="147" marker-end="url(#arr)"/>
  <text class="t-s" x="214" y="137" text-anchor="middle">認証</text>
  <rect class="b-o" x="250" y="82" width="190" height="130" rx="6"/>
  <text class="t-b" x="345" y="112" text-anchor="middle">IAM Identity Center</text>
  <text class="t" x="345" y="142" text-anchor="middle">許可セット</text>
  <text class="t-s" x="345" y="164" text-anchor="middle">ポリシーのテンプレート</text>
  <text class="t-s" x="345" y="186" text-anchor="middle">アクセスポータルで SSO</text>
  <line class="ln" x1="440" y1="147" x2="498" y2="147" marker-end="url(#arr)"/>
  <text class="t-s" x="469" y="137" text-anchor="middle">割り当て</text>
  <rect class="zone" x="500" y="20" width="200" height="260" rx="8"/>
  <text class="t-b" x="516" y="44">組織のアカウント</text>
  <rect class="b-b" x="520" y="58" width="160" height="56" rx="6"/>
  <text class="t" x="600" y="82" text-anchor="middle">アカウント A</text>
  <text class="t-s" x="600" y="100" text-anchor="middle">IAM ロール（自動作成）</text>
  <rect class="b-b" x="520" y="130" width="160" height="56" rx="6"/>
  <text class="t" x="600" y="154" text-anchor="middle">アカウント B</text>
  <text class="t-s" x="600" y="172" text-anchor="middle">IAM ロール（自動作成）</text>
  <rect class="b-b" x="520" y="202" width="160" height="56" rx="6"/>
  <text class="t" x="600" y="226" text-anchor="middle">アカウント C</text>
  <text class="t-s" x="600" y="244" text-anchor="middle">IAM ロール（自動作成）</text>
</svg><figcaption>図2-5 IAM Identity Center による複数アカウントへのシングルサインオン</figcaption></figure>

<h3>IAM での SAML 2.0 フェデレーション</h3>
<p>IAM Identity Center を使わず、IAM に直接 ID プロバイダーを登録する方法もあります。IAM に <span class="k">SAML 2.0</span> の ID プロバイダーを作成し、その ID プロバイダーを信頼するロールを用意すると、利用者は社内のポータルで認証された後、ロールを引き受けてコンソールや API を使えます（STS の <code>AssumeRoleWithSAML</code>）。従業員ごとに IAM ユーザーを作る必要がなくなる点は Identity Center と同じですが、設定はアカウントごとに行います。</p>
<table>
<thead><tr><th>方法</th><th>向いている場面</th></tr></thead>
<tbody>
<tr><th>IAM Identity Center</th><td>AWS Organizations で管理する<strong>複数のアカウント</strong>に、従業員をシングルサインオンさせる。権限を 1 か所で定義して配りたい</td></tr>
<tr><th>IAM のフェデレーション（SAML 2.0 / OIDC）</th><td><strong>単一のアカウント</strong>での小規模な利用や、AWS の外で動くワークロードへのアクセス付与</td></tr>
<tr><th>Amazon Cognito</th><td>自社で開発する Web・モバイル<strong>アプリケーションの利用者</strong>の認証（第 9 章で扱います）</td></tr>
</tbody>
</table>
<p>「社内のディレクトリをいつ IAM ロールとフェデレーションするか」の答えは、<strong>すでに ID 基盤があり、従業員に AWS を使わせたいとき</strong>です。IAM ユーザーを人数分作ると、パスワードの二重管理や退職者のアカウントの消し忘れが起きます。問題文に「既存の社内の認証情報で」「IAM ユーザーを個別に作らずに」とあれば、フェデレーションを選びます。</p>

<h3>AWS Directory Service</h3>
<p>AWS Directory Service は、Microsoft Active Directory（AD）を AWS のサービスやワークロードで使うためのサービスで、3 つの選択肢があります。</p>
<table>
<thead><tr><th>種類</th><th>何か</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">AWS Managed Microsoft AD</span></th><td>AWS が運用する<strong>本物の Microsoft AD</strong>。オンプレミスの AD と<span class="k">信頼関係</span>を結べる</td><td>AD の機能を必要とするワークロード（Amazon RDS for SQL Server など）を AWS で動かす。AWS 上に独立したディレクトリが欲しい</td></tr>
<tr><th><span class="k">AD Connector</span></th><td>認証要求を<strong>オンプレミスの既存の AD へ転送するプロキシ</strong>。ディレクトリの同期は不要</td><td>ユーザーの管理はオンプレミスの AD のまま、既存の認証情報で Amazon WorkSpaces などの AWS のサービスにサインインさせたい</td></tr>
<tr><th><span class="k">Simple AD</span></th><td>Samba 4 による AD 互換の小規模なディレクトリ。信頼関係や MFA には対応しない</td><td>基本的な AD 機能だけが必要な、低コスト・小規模の独立したディレクトリ</td></tr>
</tbody>
</table>
<p>AD Connector は AWS 上にディレクトリを作らない代わりに、オンプレミスの AD へ届くネットワーク（AWS Site-to-Site VPN または AWS Direct Connect）が必要です。Simple AD は実際の Microsoft AD ではないので、IAM Identity Center の ID ソースには使えません。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>Organizations の複数アカウントに、既存の ID でシングルサインオン＋権限を一元管理 → IAM Identity Center と許可セット。</li>
<li>各アカウントの IAM に個別に ID プロバイダーやユーザーを作る選択肢は、「運用負荷を最小に」の要件で外れる。</li>
<li>オンプレミスの AD をそのまま使い、AWS 上にディレクトリを作りたくない → AD Connector。</li>
<li>本物の AD の機能、オンプレミスの AD との信頼関係、RDS for SQL Server との連携 → AWS Managed Microsoft AD。</li>
<li>アプリケーションの一般利用者の認証は Cognito、従業員の AWS へのアクセスは Identity Center、と用途で区別する。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'AWS Organizations とサービスコントロールポリシー',
      html: `
<p><span class="k">AWS Organizations</span> は、複数の AWS アカウントを 1 つの<strong>組織</strong>にまとめて、一元的に管理・統制するサービスです。アカウントの作成、グループ化、ポリシーによる統制、請求の集約を、1 か所から行えます。</p>

<h3>なぜアカウントを分けるのか</h3>
<p>AWS アカウントは、権限・セキュリティ・コスト・ワークロードの<strong>自然な境界</strong>です。1 つのアカウントに本番も開発も同居させると、IAM の設定ミスや誤操作が本番に届きやすくなります。アカウントを分ければ、あるアカウントで起きた設定ミス、誤操作、不正な操作の影響を、<span class="k">そのアカウントの中に閉じ込める</span>ことができます。サービスクォータ（リソース数などの上限）や API のリクエストレートの制限もアカウントごとに割り当てられるので、開発環境の負荷試験が本番環境の上限を食いつぶすこともなくなります。コストもアカウント単位で自然に分かれます。</p>

<h3>組織の構成要素</h3>
<ul>
<li><strong>管理アカウント</strong>: 組織を作成したアカウント。メンバーアカウントの作成・招待と、組織全体の請求の支払いを行います。</li>
<li><strong>メンバーアカウント</strong>: 組織に属する、管理アカウント以外のアカウント。</li>
<li><span class="k">組織単位（OU）</span>: アカウントをまとめるグループ。OU の中に OU を作って階層にでき、ポリシーは上位から下位へ継承されます。</li>
<li><strong>ルート</strong>: 階層の最上位。ここにアタッチしたポリシーは組織全体に及びます（IAM のルートユーザーとは別のものです）。</li>
</ul>
<p>組織の機能セットには「すべての機能」と「一括請求のみ」があり、次に説明する SCP を使うには<span class="k">すべての機能</span>を有効にしておく必要があります。</p>

<h3>サービスコントロールポリシー（SCP）</h3>
<p>SCP は、組織のルート、OU、またはアカウントにアタッチして、その配下のアカウントの IAM ユーザーとロールが使える<strong>権限の上限</strong>を決めるポリシーです。性質を正確に覚えておきます。</p>
<ul>
<li>SCP は<span class="k">権限を付与しない</span>。SCP で許可されていても、各アカウントで ID ベースやリソースベースのポリシーによる許可が別に必要です。</li>
<li>SCP で許可されていない操作は、そのアカウントで <code>AdministratorAccess</code> を持つユーザーにもできません。<span class="k">メンバーアカウントのルートユーザー</span>も制限を受けます。</li>
<li><span class="k">管理アカウント</span>のユーザーとロールには、SCP は影響しません。</li>
<li>サービスにリンクされたロールにも影響しません。</li>
</ul>
<p>SCP を有効にすると、すべてを許可する <span class="k">FullAWSAccess</span> という SCP がルート、各 OU、各アカウントにアタッチされます。ある操作が許可されるには、ルートからそのアカウントまでの<strong>すべての階層</strong>で許可されている必要があり、どこか 1 か所に Deny があれば、その配下ではすべて拒否されます。</p>
<table>
<thead><tr><th>方式</th><th>やり方</th><th>向いている場面</th></tr></thead>
<tbody>
<tr><th><span class="k">拒否リスト</span>方式</th><td>FullAWSAccess を残したまま、禁止したい操作だけを Deny する SCP を追加する</td><td>「特定のリージョン以外は使わせない」「監査ログの設定を変更させない」など、一部だけを禁止したいとき。一般的な方式</td></tr>
<tr><th>許可リスト方式</th><td>FullAWSAccess を外し、使ってよいサービスだけを Allow する SCP に置き換える</td><td>使えるサービスを厳密に限定したいとき。新しいサービスは明示的に追加するまで使えない</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 344" role="img" aria-label="組織の階層と SCP の継承。ルートに FullAWSAccess がアタッチされ、その下に管理アカウント、本番 OU、開発 OU がある。管理アカウントは SCP の影響を受けない。本番 OU には東京リージョン以外を拒否する SCP がアタッチされ、配下のアカウント A と B は東京リージョンだけ利用できる。開発 OU には追加の SCP がなく、アカウント C にはリージョンの制限がない">
  <rect class="b-o" x="270" y="20" width="180" height="50" rx="6"/>
  <text class="t-b" x="360" y="42" text-anchor="middle">ルート</text>
  <text class="t-s" x="360" y="60" text-anchor="middle">SCP: FullAWSAccess</text>
  <line class="ln" x1="360" y1="70" x2="360" y2="95"/>
  <line class="ln" x1="120" y1="95" x2="600" y2="95"/>
  <line class="ln" x1="120" y1="95" x2="120" y2="120"/>
  <line class="ln" x1="360" y1="95" x2="360" y2="120"/>
  <line class="ln" x1="600" y1="95" x2="600" y2="120"/>
  <rect class="b" x="30" y="120" width="180" height="56" rx="6"/>
  <text class="t" x="120" y="144" text-anchor="middle">管理アカウント</text>
  <text class="t-s" x="120" y="162" text-anchor="middle">SCP の影響を受けない</text>
  <rect class="b-p" x="270" y="120" width="180" height="56" rx="6"/>
  <text class="t-b" x="360" y="144" text-anchor="middle">OU: 本番</text>
  <text class="t-s" x="360" y="162" text-anchor="middle">SCP: 東京以外を Deny</text>
  <rect class="b-p" x="510" y="120" width="180" height="56" rx="6"/>
  <text class="t-b" x="600" y="144" text-anchor="middle">OU: 開発</text>
  <text class="t-s" x="600" y="162" text-anchor="middle">追加の SCP なし</text>
  <line class="ln" x1="360" y1="176" x2="360" y2="205"/>
  <line class="ln" x1="245" y1="205" x2="410" y2="205"/>
  <line class="ln" x1="245" y1="205" x2="245" y2="230"/>
  <line class="ln" x1="410" y1="205" x2="410" y2="230"/>
  <line class="ln" x1="600" y1="176" x2="600" y2="230"/>
  <rect class="b-b" x="170" y="230" width="150" height="60" rx="6"/>
  <text class="t" x="245" y="256" text-anchor="middle">アカウント A</text>
  <text class="t-s" x="245" y="274" text-anchor="middle">東京のみ利用できる</text>
  <rect class="b-b" x="335" y="230" width="150" height="60" rx="6"/>
  <text class="t" x="410" y="256" text-anchor="middle">アカウント B</text>
  <text class="t-s" x="410" y="274" text-anchor="middle">東京のみ利用できる</text>
  <rect class="b-b" x="525" y="230" width="150" height="60" rx="6"/>
  <text class="t" x="600" y="256" text-anchor="middle">アカウント C</text>
  <text class="t-s" x="600" y="274" text-anchor="middle">リージョン制限なし</text>
  <text class="t" x="360" y="324" text-anchor="middle">SCP は上の階層から継承され、権限の上限だけを決める</text>
</svg><figcaption>図2-6 組織の階層と SCP の継承</figcaption></figure>
<div class="note"><h4>リソースコントロールポリシー（RCP）</h4>
<p>SCP が「アカウント内のプリンシパルが何をできるか」の上限であるのに対し、RCP は「アカウント内の<strong>リソース</strong>に対して何が許されるか」の上限を決める組織ポリシーです。どちらも権限は付与しません。</p></div>

<h3>一括請求（コンソリデーティッドビリング）</h3>
<p>組織を作ると、すべてのメンバーアカウントの料金を管理アカウントがまとめて支払う<span class="k">一括請求</span>が使えます。追加料金はかかりません。請求書が 1 つになってアカウントごとの費用を追跡しやすくなるだけでなく、料金そのものが下がる効果があります。</p>
<ul>
<li>請求上、組織全体が 1 つのアカウントのように扱われ、S3 やデータ転送などの<span class="k">ボリューム割引</span>の段階が、全アカウントの使用量の合計で決まります。</li>
<li>あるアカウントが購入した<span class="k">リザーブドインスタンスや Savings Plans の割引</span>が、組織内のほかのアカウントの使用量にも適用されます（共有は管理アカウントで無効にもできます）。</li>
</ul>
<p>コストの可視化や予算管理のツール（AWS Cost Explorer、AWS Budgets など）は第 12 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>本番と開発の影響範囲を分けたい、クォータや権限を分離したい → アカウントを分けて Organizations で管理する。</li>
<li>「アカウントの管理者でも回避できない制限を、複数アカウントにまとめて」→ SCP を OU にアタッチする。</li>
<li>SCP は権限を付与しない。SCP で許可されていても IAM の許可がなければ使えず、IAM で許可されていても SCP で許可されていなければ使えない。</li>
<li>SCP は管理アカウントには効かない。メンバーアカウントのルートユーザーには効く。</li>
<li>複数アカウントの料金をまとめ、ボリューム割引とリザーブドインスタンス・Savings Plans の割引を共有する → 一括請求。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: 'AWS Control Tower・AWS RAM・リソースポリシーの使い分け',
      html: `
<p>最後に、マルチアカウント環境を「素早く正しく立ち上げる」ための AWS Control Tower と、アカウントをまたいでリソースを使わせるための方法を整理します。</p>

<h3>AWS Control Tower</h3>
<p><span class="k">AWS Control Tower</span> は、ベストプラクティスに沿ったマルチアカウント環境を自動で構築し、統制し続けるサービスです。AWS Organizations、AWS IAM Identity Center、AWS Service Catalog などを裏側で組み合わせて動きます。Organizations が「部品」だとすれば、Control Tower はそれらを推奨構成で組み立ててくれる上位のサービスです。</p>
<table>
<thead><tr><th>機能</th><th>内容</th></tr></thead>
<tbody>
<tr><th><span class="k">ランディングゾーン</span></th><td>セキュリティとコンプライアンスのベストプラクティスに基づいて設計された、マルチアカウント環境の全体。OU、アカウント、ユーザーなどを含む</td></tr>
<tr><th><span class="k">コントロール</span>（ガードレール）</th><td>環境全体に継続的に適用される統制ルール。OU 単位で有効にする</td></tr>
<tr><th><span class="k">Account Factory</span></th><td>あらかじめ承認した設定のテンプレートから、新しいアカウントを標準化された形で払い出す仕組み</td></tr>
</tbody>
</table>
<p>コントロールには動作の違う 3 種類があります。</p>
<table>
<thead><tr><th>種類</th><th>動作</th><th>実装</th></tr></thead>
<tbody>
<tr><th><span class="k">予防的</span>コントロール</th><td>ルールに違反する操作そのものをできなくする</td><td>SCP など</td></tr>
<tr><th><span class="k">発見的</span>コントロール</th><td>ルールに違反しているリソースを検出して知らせる（操作は止めない）</td><td>AWS Config ルール</td></tr>
<tr><th>プロアクティブコントロール</th><td>リソースが作成される前に検査し、違反していれば作成させない</td><td>AWS CloudFormation フック</td></tr>
</tbody>
</table>
<p>試験では、「複数アカウントの環境をベストプラクティスに沿って<strong>最小の労力で</strong>立ち上げ、統制したい」「新しいアカウントを標準設定で自動的に払い出したい」という要件で Control Tower を選びます。Organizations と SCP を使って同じことを自作する選択肢は、技術的には可能でも運用負荷で劣ります。</p>

<h3>AWS Resource Access Manager（AWS RAM）</h3>
<p><span class="k">AWS RAM</span> は、あるアカウントで作ったリソースを、ほかのアカウントから<strong>そのまま使えるように共有</strong>するサービスです。同じリソースをアカウントごとに作らずに済むので、運用の手間と重複が減ります。共有先には個別のアカウントのほか、<span class="k">組織全体や OU</span> を指定でき、その場合はアカウント ID を列挙する必要がありません。組織内での共有を有効にしておけば、招待の承諾も不要です。</p>
<p>共有できるのは RAM が対応しているリソースタイプに限られます。代表例は、<span class="k">VPC のサブネット</span>（ネットワークチームが一元管理する VPC に、各アカウントがリソースを起動する構成）、AWS Transit Gateway、Route 53 VPC Resolver のルール、AWS License Manager のライセンス設定などです。通常の S3 バケットは RAM の対象ではなく、バケットポリシーで共有します。</p>

<h3>アカウントをまたぐアクセスの 3 つの方法</h3>
<table>
<thead><tr><th>方法</th><th>特徴</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th>リソースベースのポリシー</th><td>リソースに直接、相手のアカウントやロールを許可する。相手は<strong>自分の権限を保ったまま</strong>アクセスできる</td><td>S3 バケット、SQS キュー、KMS キーなど、リソースベースのポリシーに対応したリソースを共有する</td></tr>
<tr><th>IAM ロール（AssumeRole）</th><td>相手はロールに切り替えて操作する。切り替えている間は元の権限を使えない</td><td>EC2 のようにリソースベースのポリシーに対応しないサービスを操作させる。複数のサービスへの権限をまとめて委任する</td></tr>
<tr><th>AWS RAM</th><td>対応するリソースを、組織や OU の単位で共有する。共有先からは自分のアカウントのリソースのように見える</td><td>サブネットや Transit Gateway などを、多数のアカウントに一元的に共有する</td></tr>
</tbody>
</table>

<h3>リソースベースのポリシーの典型的な使い方</h3>
<p>S3 のバケットポリシーを例に、よく出る書き方を押さえます。</p>
<ul>
<li><strong>組織内のアカウントだけに許可する</strong>: 条件に <code>aws:PrincipalOrgID</code> を指定します。アカウント ID を列挙しないので、組織にアカウントが増えてもポリシーを変更する必要がありません。</li>
<li><strong>特定のロール以外に操作させない</strong>: Deny ステートメントと条件を組み合わせます。明示的な Deny なので、ID ベースのポリシーでどれだけ広い権限を持つ相手でも拒否できます。</li>
</ul>
<p>リソースベースのポリシーの強みは、<span class="k">リソースの所有者の側で</span>アクセスを制御できることです。相手のアカウントの IAM の設定がどう変わっても、リソース側に書いた Deny や条件は有効であり続けます。S3 のアクセス制御の詳細（ブロックパブリックアクセスなど）は第 5 章と第 9 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>ベストプラクティスに沿ったマルチアカウント環境を最小の労力で構築・統制する → AWS Control Tower（ランディングゾーン、コントロール、Account Factory）。</li>
<li>予防的コントロールは SCP で操作を止め、発見的コントロールは AWS Config ルールで違反を検出する。</li>
<li>サブネットや Transit Gateway を組織内の多数のアカウントで共用する → AWS RAM。</li>
<li>S3 バケットを組織内のすべてのアカウントに、アカウント ID を列挙せずに共有する → バケットポリシー＋ aws:PrincipalOrgID。</li>
<li>リソースベースのポリシーに対応しないサービスを別アカウントから操作する → IAM ロールを引き受けさせる。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'IAM とは', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/introduction.html' },
    { title: 'IAM のポリシーとアクセス許可（ポリシーの種類）', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/access_policies.html' },
    { title: 'ID ベースのポリシーとリソースベースのポリシー', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/access_policies_identity-vs-resource.html' },
    { title: 'IAM ユーザーグループ', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_groups.html' },
    { title: 'ポリシーの評価ロジック', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/reference_policies_evaluation-logic.html' },
    { title: 'AWS がリクエストの許可・拒否を評価する方法', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html' },
    { title: 'クロスアカウントのポリシー評価ロジック', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/reference_policies_evaluation-logic-cross-account.html' },
    { title: 'IAM エンティティのアクセス許可の境界', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/access_policies_boundaries.html' },
    { title: 'IAM でのセキュリティのベストプラクティス', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/best-practices.html' },
    { title: 'AWS アカウントのルートユーザーのベストプラクティス', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/root-user-best-practices.html' },
    { title: 'IAM の多要素認証（MFA）', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_credentials_mfa.html' },
    { title: 'IAM Access Analyzer の使用', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/what-is-access-analyzer.html' },
    { title: 'AWS アカウントの認証情報レポートの生成', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_credentials_getting-report.html' },
    { title: 'IAM ロール', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_roles.html' },
    { title: 'IAM の一時的な認証情報', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_credentials_temp.html' },
    { title: 'Amazon EC2 インスタンスで実行されるアプリケーションに IAM ロールでアクセス許可を付与する', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_roles_use_switch-role-ec2.html' },
    { title: '所有している別の AWS アカウントの IAM ユーザーへのアクセス', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_roles_common-scenarios_aws-accounts.html' },
    { title: 'IAM でのクロスアカウントのリソースへのアクセス', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/access_policies-cross-account-resource-access.html' },
    { title: '混乱した代理問題（外部 ID）', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/confused-deputy.html' },
    { title: 'ABAC 認可で属性に基づいてアクセス許可を定義する', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/introduction_attribute-based-access-control.html' },
    { title: 'ID プロバイダーと AWS へのフェデレーション', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_roles_providers.html' },
    { title: 'SAML 2.0 フェデレーション', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_roles_providers_saml.html' },
    { title: 'IAM Identity Center とは', url: 'https://docs.aws.amazon.com/ja_jp/singlesignon/latest/userguide/what-is.html' },
    { title: '許可セットで AWS アカウントを管理する', url: 'https://docs.aws.amazon.com/ja_jp/singlesignon/latest/userguide/permissionsetsconcept.html' },
    { title: 'IAM Identity Center の ID ソースを管理する', url: 'https://docs.aws.amazon.com/ja_jp/singlesignon/latest/userguide/manage-your-identity-source.html' },
    { title: 'AWS Directory Service とは', url: 'https://docs.aws.amazon.com/ja_jp/directoryservice/latest/admin-guide/what_is.html' },
    { title: 'AWS Organizations とは', url: 'https://docs.aws.amazon.com/ja_jp/organizations/latest/userguide/orgs_introduction.html' },
    { title: 'AWS Organizations の用語と概念', url: 'https://docs.aws.amazon.com/ja_jp/organizations/latest/userguide/orgs_getting-started_concepts.html' },
    { title: 'サービスコントロールポリシー（SCP）', url: 'https://docs.aws.amazon.com/ja_jp/organizations/latest/userguide/orgs_manage_policies_scps.html' },
    { title: 'SCP の評価', url: 'https://docs.aws.amazon.com/ja_jp/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html' },
    { title: '複数の AWS アカウントを使用する利点（英語）', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/organizing-your-aws-environment/benefits-of-using-multiple-aws-accounts.html' },
    { title: 'AWS Organizations の一括請求', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/consolidated-billing.html' },
    { title: '一括請求でのボリューム割引', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/useconsolidatedbilling-effective.html' },
    { title: '一括請求でのリザーブドインスタンス', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/ri-behavior.html' },
    { title: 'AWS Control Tower とは', url: 'https://docs.aws.amazon.com/ja_jp/controltower/latest/userguide/what-is-control-tower.html' },
    { title: 'AWS Control Tower のコントロールの動作とガイダンス（英語）', url: 'https://docs.aws.amazon.com/ja_jp/controltower/latest/controlreference/control-behavior.html' },
    { title: 'AWS Resource Access Manager とは', url: 'https://docs.aws.amazon.com/ja_jp/ram/latest/userguide/what-is.html' },
    { title: 'AWS RAM で共有できるリソース', url: 'https://docs.aws.amazon.com/ja_jp/ram/latest/userguide/shareable.html' },
    { title: 'Amazon S3 バケットポリシーの例', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/example-bucket-policies.html' }
  ],
  questions: [
    {
      id: 'c02-q01',
      domain: 1,
      type: 'single',
      text: 'ある企業が、Amazon EC2 インスタンス上で動くアプリケーションから Amazon S3 バケットのファイルを読み書きしています。現在は IAM ユーザーのアクセスキーをインスタンス上の設定ファイルに保存しており、セキュリティ監査で、長期的な認証情報をインスタンスに置かないよう指摘されました。認証情報を定期的に入れ替える作業もなくしたいと考えています。最も適切な解決策はどれですか。',
      choices: [
        '必要な S3 の権限を持つ IAM ロールを作成し、インスタンスプロファイルとして EC2 インスタンスに関連付ける',
        'アクセスキーを AWS Secrets Manager に保存し、アプリケーションが起動時に取得して使うようにする',
        'アクセスキーをインスタンスの環境変数に設定し、90 日ごとに新しいキーへ手動で入れ替える',
        'アクセスキーを AMI に含めてインスタンスを起動し、設定ファイルからは削除する'
      ],
      answer: [0],
      explanation: 'EC2 上のアプリケーションには IAM ロールを割り当てます。ロールの一時的な認証情報がインスタンスプロファイルを通じて提供され、自動的に更新されるので、長期的なアクセスキーを置く必要も、入れ替える必要もなくなります。',
      choiceNotes: [
        '正解。アプリケーションは自動的に更新される一時的な認証情報を使うので、インスタンスに長期的な認証情報が残らず、入れ替え作業も不要です。',
        '保存場所が変わるだけで、長期的なアクセスキーを使い続けることに変わりはありません。Secrets Manager から取得するための権限も、結局インスタンスに与える必要があります。',
        '長期的な認証情報がインスタンス上に残り、手動の入れ替え作業も続きます。どちらの要件も満たしません。',
        'AMI に含めても、起動したインスタンスの中に長期的な認証情報が存在することは同じです。AMI を共有した場合に漏えいする危険も増えます。'
      ],
      ref: { title: 'Amazon EC2 インスタンスで実行されるアプリケーションに IAM ロールでアクセス許可を付与する', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_roles_use_switch-role-ec2.html' }
    },
    {
      id: 'c02-q02',
      domain: 1,
      type: 'single',
      text: 'ある企業は、監査ログを 1 つの Amazon S3 バケットに集約しています。同じアカウントには S3 のフルアクセス権限を持つ管理者グループが複数あり、今後も新しいロールやポリシーが追加される見込みです。コンプライアンス要件により、ログ管理用の 1 つの IAM ロールを除き、アカウント内のどの IAM ユーザーやロールもこのバケットのオブジェクトを削除できないことを、将来の権限の追加に左右されずに保証しなければなりません。最も確実な方法はどれですか。',
      choices: [
        'バケットポリシーに、ログ管理用ロール以外によるオブジェクトの削除を拒否する Deny ステートメントを追加する',
        '既存の各グループのポリシーから、オブジェクトを削除するアクションの Allow を取り除く',
        'バケットポリシーに、ログ管理用ロールだけにオブジェクトの削除を許可する Allow ステートメントを追加する',
        '既存のすべてのユーザーとロールに、オブジェクトの削除を含まないアクセス許可の境界を設定する'
      ],
      answer: [0],
      explanation: '明示的な Deny は、どのポリシーの Allow よりも優先されます。リソース側のバケットポリシーに Deny を書いておけば、今後どんな権限が誰に追加されても、対象外のプリンシパルによる削除は拒否されます。',
      choiceNotes: [
        '正解。明示的な Deny は常に Allow に優先するので、将来 S3 のフルアクセスが新しいロールに付与されても、削除は拒否されます。',
        '現時点の Allow をなくしても暗黙の Deny になるだけです。今後だれかに削除を許可するポリシーが追加されれば、その時点で削除できるようになります。',
        '同一アカウントでは、ID ベースのポリシーとリソースベースのポリシーのどちらかに Allow があれば許可されます。ロールへの Allow を足しても、管理者グループがすでに持っている権限はなくなりません。',
        '境界は設定したユーザーとロールにしか効かず、今後作成されるものには個別に設定する必要があります。将来の権限追加に左右されないという要件を満たせません。'
      ],
      ref: { title: 'AWS がリクエストの許可・拒否を評価する方法', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/reference_policies_evaluation-logic_policy-eval-denyallow.html' }
    },
    {
      id: 'c02-q03',
      domain: 1,
      type: 'single',
      text: 'ある企業は、AWS Organizations を使わずに 1 つの AWS アカウントで複数の開発チームのシステムを運用しています。これまで IAM ロールの作成は中央の管理チームだけが行ってきましたが、依頼が集中して開発が滞るため、開発者が自分で Lambda 関数用のロールを作成できるようにします。ただし、開発者が作成したロールを通じて、IAM の管理など、定められた範囲を超える権限を得ることは防がなければなりません。最も適切な方法はどれですか。',
      choices: [
        '権限の上限を定めたポリシーをアクセス許可の境界として設定したロールだけを、開発者が作成できるようにする',
        '開発者に IAM のフルアクセス権限を付与し、AWS CloudTrail でロールの作成を記録して定期的に確認する',
        'このアカウントで AWS Organizations の組織を作成し、アカウントに SCP をアタッチして権限の上限を定める',
        '開発者にロールを作成する権限を付与し、作成後に IAM Access Analyzer でポリシーを検証するよう義務付ける'
      ],
      answer: [0],
      explanation: 'アクセス許可の境界は、ロールやユーザーが持てる権限の上限を決める機能で、権限管理を安全に委任するために使います。境界付きのロールしか作れないようにすれば、開発者がどんなポリシーを付けても境界を超える権限は有効になりません。',
      choiceNotes: [
        '正解。ロールに有効な権限は、ID ベースのポリシーと境界の両方で許可されたものだけになるので、権限昇格を防ぎながらロールの作成を任せられます。',
        '開発者は強い権限のロールを自由に作成でき、権限昇格を防げません。CloudTrail は操作を記録するだけで、事後にしか気付けません。',
        '組織を作成したアカウントは管理アカウントになり、SCP は管理アカウントのユーザーとロールには影響しません。また SCP はアカウント全体の上限で、開発者が作るロールだけを絞る用途には向きません。',
        'ポリシーの検証は問題の指摘にとどまり、範囲を超える権限を持つロールの作成そのものは防げません。'
      ],
      ref: { title: 'IAM エンティティのアクセス許可の境界', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/access_policies_boundaries.html' }
    },
    {
      id: 'c02-q04',
      domain: 1,
      type: 'multi',
      text: 'あるスタートアップ企業が、新しい AWS アカウントを作成して本番システムの構築を始めます。現在は、創業者がアカウント作成時のメールアドレスとパスワード（ルートユーザー）でサインインして、すべての作業を行っています。セキュリティのベストプラクティスに沿ってアカウントを保護するために、実施すべきことはどれですか。（3つ選択）',
      choices: [
        'ルートユーザーに多要素認証（MFA）を設定する',
        'ルートユーザーのアクセスキーを作成し、CLI での管理作業に使う',
        '日常の作業用に管理者権限を持つ別のアイデンティティを用意し、ルートユーザーは必要な作業だけに使う',
        'ルートユーザーのパスワードを開発チーム全員で共有し、誰でも緊急対応できるようにする',
        'ルートユーザーのアクセスキーは作成せず、すでにある場合は削除する',
        'ルートユーザーに、権限を必要最小限に絞った IAM ポリシーをアタッチする'
      ],
      answer: [0, 2, 4],
      explanation: 'ルートユーザーはアカウントのすべてに完全にアクセスでき、IAM ポリシーで権限を絞れません。MFA で保護し、アクセスキーを持たせず、日常の作業には別のアイデンティティを使って、ルートユーザーを使う場面そのものを減らします。',
      choiceNotes: [
        '正解。ルートユーザーは最も強い権限を持つので、パスワードに加えて MFA による保護が欠かせません。',
        'ルートユーザーのアクセスキーが漏えいすると、アカウント全体を操作されてしまいます。作成しないことが強く推奨されています。',
        '正解。日常の作業は管理者用の別のアイデンティティで行い、ルートユーザーはルートユーザーにしかできない作業だけに使います。',
        'ルートユーザーの認証情報は、業務上どうしても必要な人以外と共有してはいけません。共有すると、誰が操作したのかも追跡できなくなります。',
        '正解。ルートユーザーにはアクセスキーを持たせず、ルートユーザーが必要な作業はコンソールにサインインして行います。',
        'ルートユーザーには IAM ポリシーをアタッチして権限を制限することができません。だからこそ、使う場面を減らすことが対策になります。'
      ],
      ref: { title: 'AWS アカウントのルートユーザーのベストプラクティス', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/root-user-best-practices.html' }
    },
    {
      id: 'c02-q05',
      domain: 1,
      type: 'multi',
      text: 'ある企業のセキュリティチームが、AWS アカウントの定期監査の仕組みを整えています。監査では、S3 バケットや IAM ロールのうち、アカウントの外部のプリンシパルからアクセスできる設定になっているものを継続的に洗い出すことが求められています。あわせて、すべての IAM ユーザーについて、MFA の設定状況とアクセスキーを最後に更新した日時を一覧で確認する必要があります。これらの要件を満たすために使うべきものはどれですか。（2つ選択）',
      choices: [
        'IAM Access Analyzer の外部アクセスの分析',
        'IAM の認証情報レポート',
        'AWS Artifact のコンプライアンスレポート',
        'Amazon Inspector の検出結果',
        'AWS Organizations のサービスコントロールポリシー（SCP）'
      ],
      answer: [0, 1],
      explanation: '外部と共有されているリソースの検出は IAM Access Analyzer、IAM ユーザーごとの認証情報の状態の一覧は認証情報レポートの役割です。',
      choiceNotes: [
        '正解。リソースベースのポリシーを分析し、信頼ゾーン（アカウントまたは組織）の外部のプリンシパルにアクセスを許しているリソースを検出結果として報告します。',
        '正解。アカウント内のすべての IAM ユーザーについて、MFA が有効かどうかやアクセスキーの更新日時などを CSV で一覧できます。',
        'AWS Artifact は、AWS 自身のコンプライアンスに関する監査レポートを入手するサービスです。利用者のアカウントの設定は分析しません。',
        'Amazon Inspector は EC2 インスタンスやコンテナイメージなどのワークロードをスキャンして、ソフトウェアの脆弱性や意図しないネットワーク露出を検出するサービスで、リソースの共有設定や IAM ユーザーの認証情報の監査には使いません。',
        'SCP は権限の上限を強制する仕組みです。現在の共有設定や認証情報の状態を洗い出す機能はありません。'
      ],
      ref: { title: 'IAM Access Analyzer の使用', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/what-is-access-analyzer.html' }
    },
    {
      id: 'c02-q06',
      domain: 1,
      type: 'single',
      text: 'ある企業は、運用チームの IAM ユーザーを「運用アカウント」で一元管理しています。運用チームは、別の「本番アカウント」にある Amazon EC2 インスタンスの停止と起動を行う必要があります。セキュリティポリシーにより、本番アカウントに新しい IAM ユーザーやアクセスキーを作成することは認められていません。最も適切な方法はどれですか。',
      choices: [
        '本番アカウントに運用アカウントを信頼する IAM ロールを作成し、運用チームのユーザーにそのロールを引き受ける権限を付与する',
        '本番アカウントに運用チーム用の IAM ユーザーを人数分作成し、それぞれにコンソールのパスワードを設定する',
        '本番アカウントの管理者がアクセスキーを 1 組発行し、運用チームの全員で共有して使う',
        '運用アカウントと本番アカウントの VPC をピアリング接続し、運用チームのユーザーに EC2 の操作権限を付与する'
      ],
      answer: [0],
      explanation: '別アカウントのリソースを操作させるには、リソースのあるアカウントにロールを作り、信頼ポリシーで相手のアカウントを指定します。相手側のユーザーは AssumeRole で一時的な認証情報を受け取るので、新しい長期的な認証情報は不要です。',
      choiceNotes: [
        '正解。運用チームは既存のユーザーのままロールに切り替えて操作でき、本番アカウントにユーザーもアクセスキーも増えません。',
        '本番アカウントに新しい IAM ユーザーを作成することになり、セキュリティポリシーに反します。認証情報の二重管理も発生します。',
        '本番アカウントに長期的なアクセスキーを作成することになります。共有すると、誰が操作したのかも区別できません。',
        'VPC ピアリングはネットワークをつなぐ機能で、AWS の API を操作する権限とは関係がありません。運用アカウント側のポリシーだけでは、本番アカウントのインスタンスを操作できません。'
      ],
      ref: { title: '所有している別の AWS アカウントの IAM ユーザーへのアクセス', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/id_roles_common-scenarios_aws-accounts.html' }
    },
    {
      id: 'c02-q07',
      domain: 1,
      type: 'single',
      text: 'ある企業が、SaaS 型のコスト分析サービスを契約しました。このサービスは、提供元ベンダーの AWS アカウントから、契約した各顧客の AWS アカウントの利用状況を読み取ります。企業は、長期的な認証情報をベンダーに渡したくありません。また、ベンダーの別の顧客が、このサービスを経由してこの企業のアカウントの情報を不正に取得できないようにする必要があります。最も適切な方法はどれですか。',
      choices: [
        'ベンダーのアカウントを信頼する IAM ロールを作成し、信頼ポリシーの条件でベンダーが発行した外部 ID を要求する',
        '読み取り専用の IAM ユーザーを作成し、そのアクセスキーを暗号化してベンダーに渡す',
        'ベンダーのアカウントを信頼する IAM ロールを作成し、ロールの ARN をベンダーの担当者だけに伝える',
        'ベンダーのアカウントを信頼する IAM ロールを作成し、信頼ポリシーの条件で MFA による認証を要求する'
      ],
      answer: [0],
      explanation: '第三者への委任にはロールを使い、信頼ポリシーで外部 ID を要求します。外部 ID はベンダーが顧客ごとに発行する一意の値で、別の顧客がロールの ARN を指定してもロールを引き受けられないようにし、混乱した代理の問題を防ぎます。',
      choiceNotes: [
        '正解。ベンダーはこの企業用の外部 ID を付けてロールを引き受けます。別の顧客が同じ ARN を登録しても、外部 ID が一致しないので引き受けは失敗します。',
        'アクセスキーは長期的な認証情報です。渡し方を安全にしても、ベンダーに長期的な認証情報を渡したくないという要件を満たしません。',
        'ロールの ARN は秘密の情報ではなく、推測や流出がありえます。ARN を知った別の顧客がベンダーのサービスに登録すれば、混乱した代理の問題が起こります。',
        'MFA はサインインする人の確認には有効ですが、ベンダーの自動化されたサービスからの利用には向かず、別の顧客による悪用を防ぐ仕組みでもありません。'
      ],
      ref: { title: '混乱した代理問題（外部 ID）', url: 'https://docs.aws.amazon.com/ja_jp/IAM/latest/UserGuide/confused-deputy.html' }
    },
    {
      id: 'c02-q08',
      domain: 1,
      type: 'single',
      text: 'ある企業は、AWS Organizations で 40 個の AWS アカウントを管理しています。従業員の ID は、SAML 2.0 に対応した外部の ID プロバイダーで管理されています。従業員が既存の ID で各アカウントにシングルサインオンでき、職務ごとの権限を 1 か所で定義して複数のアカウントにまとめて適用できる仕組みが必要です。運用負荷が最も小さい解決策はどれですか。',
      choices: [
        'AWS IAM Identity Center で外部の ID プロバイダーを ID ソースに設定し、許可セットをアカウントとグループに割り当てる',
        '各アカウントの IAM に SAML ID プロバイダーとロールを個別に作成し、アカウントごとにフェデレーションを設定する',
        '各アカウントに従業員の IAM ユーザーを作成し、同じパスワードポリシーをすべてのアカウントに設定する',
        'Amazon Cognito ユーザープールを作成して外部の ID プロバイダーと連携し、従業員をユーザープールで管理する'
      ],
      answer: [0],
      explanation: 'IAM Identity Center は、Organizations の複数アカウントへの従業員のアクセスを一元管理するサービスです。許可セットを割り当てると各アカウントに IAM ロールが自動的に作成されるので、権限を 1 か所で定義して配れます。',
      choiceNotes: [
        '正解。既存の ID プロバイダーで認証し、許可セットで職務ごとの権限を定義して、40 個のアカウントにまとめて割り当てられます。',
        '技術的には可能ですが、ID プロバイダーの登録とロールの作成・更新を 40 個のアカウントで個別に続ける必要があり、運用負荷が大きくなります。',
        '既存の ID を使えず、アカウントの数だけパスワードが増えます。入社や退職のたびにすべてのアカウントで作業が必要になります。',
        'Amazon Cognito は、自社で開発するアプリケーションの利用者を認証するためのサービスです。従業員が AWS アカウントへシングルサインオンする用途のものではありません。'
      ],
      ref: { title: 'IAM Identity Center とは', url: 'https://docs.aws.amazon.com/ja_jp/singlesignon/latest/userguide/what-is.html' }
    },
    {
      id: 'c02-q09',
      domain: 1,
      type: 'single',
      text: 'ある企業は、オンプレミスのデータセンターで Microsoft Active Directory を運用しており、VPC とは AWS Site-to-Site VPN で接続済みです。新たに Amazon WorkSpaces を導入し、従業員が既存の Active Directory の認証情報でサインインできるようにします。ユーザーの管理は今後もオンプレミスの Active Directory だけで行い、AWS 上に新しいディレクトリやドメインを構築することは避けたいと考えています。最も適切な解決策はどれですか。',
      choices: [
        'AD Connector を作成し、認証要求をオンプレミスの Active Directory に転送する',
        'AWS Managed Microsoft AD を作成し、オンプレミスの Active Directory との間に信頼関係を設定する',
        'Simple AD を作成し、従業員のユーザーアカウントを新たに登録する',
        'Amazon EC2 インスタンスにドメインコントローラーを構築し、オンプレミスからレプリケーションする'
      ],
      answer: [0],
      explanation: 'AD Connector は、AWS のサービスからの認証要求をオンプレミスの既存の Active Directory に転送するプロキシです。ディレクトリの同期が不要で、ユーザーの管理をオンプレミスに残したまま既存の認証情報を使えます。',
      choiceNotes: [
        '正解。AWS 上にディレクトリを持たず、VPN 経由でオンプレミスの Active Directory に認証を転送します。WorkSpaces は AD Connector に対応しています。',
        '既存の認証情報は使えますが、AWS 上に新しい Active Directory のドメインを構築して運用することになり、要件に反します。',
        'Simple AD はオンプレミスの Active Directory と信頼関係を結べない独立したディレクトリです。ユーザーを登録し直すことになり、既存の認証情報を使えません。',
        'AWS 上にドメインコントローラーを自分で構築して運用することになります。新しいディレクトリ基盤を AWS に作らないという要件に反し、運用負荷も増えます。'
      ],
      ref: { title: 'AWS Directory Service とは', url: 'https://docs.aws.amazon.com/ja_jp/directoryservice/latest/admin-guide/what_is.html' }
    },
    {
      id: 'c02-q10',
      domain: 1,
      type: 'single',
      text: 'ある企業は、AWS Organizations で事業部ごとの AWS アカウントを管理しています。データの所在地に関する社内規程により、「国内事業」OU に属するすべてのメンバーアカウントで、東京リージョンと大阪リージョン以外にリソースを作成できないようにする必要があります。この制限は、各アカウントの管理者権限を持つユーザーにも回避できず、今後この OU に追加されるアカウントにも自動的に適用されなければなりません。最も適切な方法はどれですか。',
      choices: [
        '許可したリージョン以外での操作を拒否する SCP を作成し、「国内事業」OU にアタッチする',
        '許可したリージョン以外での操作を拒否する IAM ポリシーを、各アカウントのすべてのユーザーとロールにアタッチする',
        '許可したリージョン以外にあるリソースを検出する AWS Config ルールを、各アカウントで有効にする',
        '許可したリージョン以外での操作を拒否するアクセス許可の境界を、各アカウントのすべてのユーザーとロールに設定する'
      ],
      answer: [0],
      explanation: 'SCP は、OU 配下のメンバーアカウントのユーザーとロールが使える権限の上限を決めます。アカウントの管理者にも変更や回避ができず、OU に追加されたアカウントには自動的に継承されます。',
      choiceNotes: [
        '正解。OU にアタッチした SCP は配下のすべてのメンバーアカウントに継承され、AdministratorAccess を持つユーザーにも適用されます。',
        'アカウントの管理者はポリシーをデタッチしたり、ポリシーの付いていない新しいロールを作成したりできます。アカウントが増えるたびに設定も必要です。',
        'AWS Config ルールは違反しているリソースを検出して知らせるもので、作成そのものは止められません。',
        '境界は個々のユーザーとロールに設定するもので、管理者権限があれば外すことができます。新しいロールやアカウントへの自動適用もできません。'
      ],
      ref: { title: 'サービスコントロールポリシー（SCP）', url: 'https://docs.aws.amazon.com/ja_jp/organizations/latest/userguide/orgs_manage_policies_scps.html' }
    },
    {
      id: 'c02-q11',
      domain: 1,
      type: 'single',
      text: 'ある企業の「検証」OU には、利用できるサービスを Amazon EC2、Amazon S3、Amazon CloudWatch だけに限定する許可リスト方式の SCP がアタッチされています。この OU のメンバーアカウントで、開発者用の IAM ロールに Amazon DynamoDB のフルアクセスを許可する ID ベースのポリシーをアタッチしましたが、テーブルを作成しようとするとアクセスが拒否されます。会社は「検証」OU で DynamoDB の利用を認めることにしました。開発者が DynamoDB を使えるようにするには、どうすればよいですか。',
      choices: [
        '「検証」OU にアタッチされている SCP の許可リストに、DynamoDB のアクションを追加する',
        '開発者用のロールに、AdministratorAccess の AWS 管理ポリシーをアタッチする',
        '開発者用のロールに、DynamoDB のアクションを許可するアクセス許可の境界を設定する',
        'メンバーアカウントのルートユーザーでサインインして、DynamoDB のテーブルを作成する'
      ],
      answer: [0],
      explanation: '有効な権限は、SCP が許可する範囲と IAM のポリシーが許可する範囲の重なりです。ロールにはすでに DynamoDB の許可があるので、不足しているのは上限を決めている SCP 側の許可です。',
      choiceNotes: [
        '正解。SCP の許可リストに DynamoDB が含まれていないことが拒否の原因です。SCP で許可すれば、ロールにすでにある ID ベースのポリシーの許可が有効になります。',
        'SCP で許可されていない操作は、AdministratorAccess を持つロールにもできません。IAM 側の権限を広げても結果は変わりません。',
        'アクセス許可の境界は上限を決めるだけで権限を付与しません。SCP による制限を緩めることもできません。',
        'SCP はメンバーアカウントのルートユーザーにも適用されるので、ルートユーザーでも DynamoDB は使えません。日常の作業にルートユーザーを使うこと自体も避けるべきです。'
      ],
      ref: { title: 'SCP の評価', url: 'https://docs.aws.amazon.com/ja_jp/organizations/latest/userguide/orgs_manage_policies_scps_evaluation.html' }
    },
    {
      id: 'c02-q12',
      domain: 1,
      type: 'single',
      text: 'ある企業が、これから AWS の利用を本格化させ、部門ごとに AWS アカウントを分けて運用する計画です。AWS のベストプラクティスに沿ったマルチアカウント環境を短期間で用意し、すべてのアカウントに共通の予防的・発見的なルールを適用し、新しいアカウントを標準化された設定で払い出せるようにしたいと考えています。構築と運用の労力が最も少ない解決策はどれですか。',
      choices: [
        'AWS Control Tower でランディングゾーンを設定し、コントロールを有効にして、Account Factory でアカウントを払い出す',
        'AWS Organizations で組織を作成し、SCP と AWS Config ルールを自作して、アカウント作成用のスクリプトを開発する',
        'AWS CloudFormation StackSets のテンプレートを自作し、手動で作成した各アカウントに共通の設定を展開する',
        '1 つの AWS アカウントに部門ごとの VPC と IAM グループを作成し、リソースにタグを付けて部門を区別する'
      ],
      answer: [0],
      explanation: 'AWS Control Tower は、Organizations などを組み合わせて、ベストプラクティスに沿ったマルチアカウント環境（ランディングゾーン）を自動で構築します。予防的・発見的なコントロールと、Account Factory による標準化されたアカウントの払い出しが最初から用意されています。',
      choiceNotes: [
        '正解。ランディングゾーン、コントロール、Account Factory が用意されており、同じ仕組みを自作する場合に比べて構築と運用の労力が最も少なくなります。',
        '同等の環境は作れますが、ルールの設計と実装、アカウントを払い出す仕組みの開発と保守をすべて自分で行うことになり、労力が大きくなります。',
        '共通設定の展開は自動化できますが、アカウントの作成は手動のままで、予防的なルールの仕組みもテンプレートの保守も自前になります。',
        'アカウントを分けていないので、権限や障害の影響範囲、コストの境界が部門間で共有されたままです。部門ごとにアカウントを分ける計画にも合いません。'
      ],
      ref: { title: 'AWS Control Tower とは', url: 'https://docs.aws.amazon.com/ja_jp/controltower/latest/userguide/what-is-control-tower.html' }
    },
    {
      id: 'c02-q13',
      domain: 1,
      type: 'multi',
      text: 'ある企業は、AWS Organizations で数十個のアカウントを管理しており、アカウントは今後も増えていきます。共通基盤チームのアカウントには、全社で参照する設定ファイルを置いた Amazon S3 バケットと、各チームが自分のリソースを起動するために一元管理している VPC のサブネットがあります。どちらも組織内のアカウントだけが利用でき、アカウントが増えても共有の設定を変更しなくて済むことが求められます。要件を満たす方法はどれですか。（2つ選択）',
      choices: [
        'バケットポリシーで aws:PrincipalOrgID 条件キーを使い、組織に属するプリンシパルだけに読み取りを許可する',
        'バケットポリシーに組織内のすべてのアカウントの ID を列挙し、それらのアカウントに読み取りを許可する',
        'AWS RAM でサブネットのリソース共有を作成し、共有先として組織全体を指定する',
        '各アカウントに VPC を作成し、共通基盤チームの VPC との間に VPC ピアリング接続をそれぞれ設定する',
        'S3 バケットのブロックパブリックアクセスを無効にし、すべてのユーザーに読み取りを許可する'
      ],
      answer: [0, 2],
      explanation: 'S3 バケットはバケットポリシーで共有し、aws:PrincipalOrgID を条件にすればアカウント ID を列挙せずに組織内だけに限定できます。サブネットは AWS RAM で組織全体に共有でき、どちらもアカウントが増えても設定の変更は不要です。',
      choiceNotes: [
        '正解。組織の ID を条件にするので、新しいアカウントが組織に加わっても、バケットポリシーを変更せずにアクセスを許可できます。',
        'アクセスは制御できますが、アカウントが増えるたびにバケットポリシーへ ID を追加する必要があり、設定を変更しないという要件を満たしません。',
        '正解。AWS RAM はサブネットを組織や OU の単位で共有でき、組織に加わったアカウントは共有されたサブネットにリソースを起動できます。',
        'ピアリングは VPC 同士をつなぐもので、同じサブネットを共用する構成にはなりません。アカウントが増えるたびに VPC と接続の追加も必要です。',
        'インターネット上の誰でも読み取れるようになり、組織内のアカウントだけに限定するという要件に反します。'
      ],
      ref: { title: 'Amazon S3 バケットポリシーの例', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/example-bucket-policies.html' }
    },
    {
      id: 'c02-q14',
      domain: 2,
      type: 'single',
      text: 'ある企業は、1 つの AWS アカウントの東京リージョンで、本番環境と開発環境の両方を運用しています。先日、開発者が検証用のスクリプトを誤って実行して本番環境のリソースを削除し、サービスが停止しました。別の日には、開発環境の負荷試験によって API のリクエストレートの制限に達し、本番環境のスケールアウトが失敗しました。データの所在地の要件により、どちらの環境も東京リージョンで運用する必要があります。開発環境で起きた誤操作や問題が本番環境に波及しないようにするには、どの設計が最も適切ですか。',
      choices: [
        'AWS Organizations で本番用と開発用の AWS アカウントを分け、それぞれの環境を別のアカウントで運用する',
        '同じアカウントの中で本番用と開発用の VPC を分け、VPC 間の通信をネットワーク ACL で遮断する',
        'すべてのリソースに環境を示すタグを付け、開発者の IAM ポリシーで本番のタグが付いたリソースの操作を拒否する',
        '本番環境のすべての EC2 インスタンスで終了保護を有効にし、毎日バックアップを取得する'
      ],
      answer: [0],
      explanation: 'AWS アカウントは、権限、サービスクォータ、API のレート制限の境界です。本番と開発を別のアカウントに分ければ、一方で起きた誤操作や上限の超過の影響を、そのアカウントの中に閉じ込められます。',
      choiceNotes: [
        '正解。開発アカウントの認証情報では本番アカウントのリソースを操作できず、クォータや API のレート制限もアカウントごとに分かれるので、影響が波及しません。',
        'VPC を分けて遮断できるのはネットワークの通信だけです。IAM の権限、サービスクォータ、API のレート制限は同じアカウントの中で共有されたままです。',
        '誤操作の危険は下げられますが、タグの付け忘れがあれば防げません。API のレート制限も共有されたままで、負荷試験の影響は残ります。',
        '終了保護とバックアップは一部の誤操作からの保護と復旧の手段です。影響の波及そのものは防げず、API のレート制限の問題も解決しません。'
      ],
      ref: { title: '複数の AWS アカウントを使用する利点（英語）', url: 'https://docs.aws.amazon.com/ja_jp/whitepapers/latest/organizing-your-aws-environment/benefits-of-using-multiple-aws-accounts.html' }
    },
    {
      id: 'c02-q15',
      domain: 4,
      type: 'single',
      text: 'ある企業では、5 つの事業部がそれぞれ独立した AWS アカウントを契約し、個別に料金を支払っています。ある事業部ではリザーブドインスタンスの一部が使われていない一方で、別の事業部は同じ条件のインスタンスをオンデマンド料金で利用しています。また、Amazon S3 の使用量は事業部ごとに見ると少なく、ボリューム割引の段階に届いていません。ワークロードを別のアカウントへ移行することなく、全社の AWS 料金を下げる最も効果的な方法はどれですか。',
      choices: [
        'AWS Organizations で組織を作成して 5 つのアカウントを参加させ、一括請求で使用量と割引を組織全体で合算する',
        'すべての事業部のワークロードを 1 つの AWS アカウントに移行し、使用量を 1 つのアカウントに集める',
        '各アカウントで AWS Budgets の予算とアラートを設定し、事業部ごとに支出を監視する',
        'オンデマンド料金で利用している事業部のアカウントで、Savings Plans を新たに購入する'
      ],
      answer: [0],
      explanation: '一括請求では、請求上、組織全体が 1 つのアカウントのように扱われます。ボリューム割引の段階は全アカウントの使用量の合計で決まり、あるアカウントのリザーブドインスタンスの割引は、ほかのアカウントの該当する使用量にも適用されます。',
      choiceNotes: [
        '正解。アカウントは分けたまま、使われていないリザーブドインスタンスの割引を別の事業部の使用量に適用でき、S3 の使用量も合算されてボリューム割引を受けやすくなります。追加料金もかかりません。',
        '割引の効果は得られますが、すべてのワークロードを移行する必要があり、移行しないという条件に反します。事業部ごとの権限やコストの境界も失われます。',
        'AWS Budgets は支出を監視して通知するサービスです。支出の把握には役立ちますが、割引の共有やボリューム割引の合算は行われません。',
        '新しい契約を追加で購入することになり、すでに支払っている未使用のリザーブドインスタンスは無駄なままです。ボリューム割引の問題も解決しません。'
      ],
      ref: { title: 'AWS Organizations の一括請求', url: 'https://docs.aws.amazon.com/ja_jp/awsaccountbilling/latest/aboutv2/consolidated-billing.html' }
    }
  ]
});
