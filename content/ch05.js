SAA.register({
  id: 5,
  title: 'ストレージ',
  summary: 'オブジェクト・ファイル・ブロックという 3 種類のストレージの違いを押さえ、Amazon S3、Amazon EBS、Amazon EFS、Amazon FSx、AWS Storage Gateway を、性能・耐久性・コストの要件から選び分けられるようにします。',
  tasks: ['1.3', '2.2', '3.1', '4.1'],
  sections: [
    {
      id: 's1',
      title: 'ストレージの 3 種類と選び方',
      html: `
<p>AWS のストレージは、データの扱い方によって<strong>オブジェクト・ファイル・ブロック</strong>の 3 種類に分かれます。試験では、まず「どの種類が要件に合うか」を見極め、次にその中でクラスやタイプを選びます。</p>
<table>
<thead><tr><th>種類</th><th>代表的なサービス</th><th>アクセス方法と特徴</th><th>向く用途</th></tr></thead>
<tbody>
<tr><th><span class="k">オブジェクトストレージ</span></th><td>Amazon S3</td><td>データとメタデータをキーで識別し、HTTPS の API で読み書きする。容量は事実上無制限。更新はオブジェクト単位の置き換え</td><td>バックアップ、静的コンテンツ、データレイク、アーカイブ</td></tr>
<tr><th><span class="k">ファイルストレージ</span></th><td>Amazon EFS、Amazon FSx</td><td>ディレクトリ階層を持つ共有ファイルシステム。NFS や SMB でマウントし、複数のサーバーから同時に読み書きできる</td><td>共有ファイルサーバー、CMS、ホームディレクトリ、HPC</td></tr>
<tr><th><span class="k">ブロックストレージ</span></th><td>Amazon EBS、インスタンスストア</td><td>OS がディスクとして認識し、ブロック単位で読み書きする。遅延が小さい。基本は 1 台のインスタンスにアタッチして使う</td><td>OS のブートボリューム、データベース</td></tr>
</tbody>
</table>
<figure class="fig"><svg viewBox="0 0 720 266" role="img" aria-label="ストレージの 3 種類の比較。オブジェクトストレージは Amazon S3 で、キーで 1 個ずつ読み書きし、HTTP の API でアクセスする。ファイルストレージは Amazon EFS と Amazon FSx で、NFS や SMB でマウントして複数のサーバーから共有する。ブロックストレージは Amazon EBS とインスタンスストアで、OS がディスクとして認識し、1 台の EC2 にアタッチする">
  <rect class="b-g" x="24" y="20" width="210" height="58" rx="6"/>
  <text class="t-b" x="129" y="45" text-anchor="middle">オブジェクトストレージ</text>
  <text class="t" x="129" y="66" text-anchor="middle">Amazon S3</text>
  <text class="t" x="129" y="108" text-anchor="middle">キーで 1 個ずつ読み書き</text>
  <text class="t" x="129" y="132" text-anchor="middle">HTTP の API でアクセス</text>
  <text class="t" x="129" y="156" text-anchor="middle">容量は事実上無制限</text>
  <rect class="b" x="24" y="176" width="210" height="70" rx="6"/>
  <text class="t-s" x="129" y="196" text-anchor="middle">向く用途</text>
  <text class="t" x="129" y="216" text-anchor="middle">バックアップ、静的コンテンツ</text>
  <text class="t" x="129" y="236" text-anchor="middle">データレイク、アーカイブ</text>

  <rect class="b-b" x="255" y="20" width="210" height="58" rx="6"/>
  <text class="t-b" x="360" y="45" text-anchor="middle">ファイルストレージ</text>
  <text class="t" x="360" y="66" text-anchor="middle">Amazon EFS / Amazon FSx</text>
  <text class="t" x="360" y="108" text-anchor="middle">ディレクトリ階層とファイル</text>
  <text class="t" x="360" y="132" text-anchor="middle">NFS / SMB でマウント</text>
  <text class="t" x="360" y="156" text-anchor="middle">複数のサーバーから同時に共有</text>
  <rect class="b" x="255" y="176" width="210" height="70" rx="6"/>
  <text class="t-s" x="360" y="196" text-anchor="middle">向く用途</text>
  <text class="t" x="360" y="216" text-anchor="middle">共有ファイルサーバー、CMS</text>
  <text class="t" x="360" y="236" text-anchor="middle">ホームディレクトリ、HPC</text>

  <rect class="b-o" x="486" y="20" width="210" height="58" rx="6"/>
  <text class="t-b" x="591" y="45" text-anchor="middle">ブロックストレージ</text>
  <text class="t" x="591" y="66" text-anchor="middle">EBS / インスタンスストア</text>
  <text class="t" x="591" y="108" text-anchor="middle">OS がディスクとして認識</text>
  <text class="t" x="591" y="132" text-anchor="middle">基本は 1 台の EC2 にアタッチ</text>
  <text class="t" x="591" y="156" text-anchor="middle">低遅延・高 IOPS</text>
  <rect class="b" x="486" y="176" width="210" height="70" rx="6"/>
  <text class="t-s" x="591" y="196" text-anchor="middle">向く用途</text>
  <text class="t" x="591" y="216" text-anchor="middle">OS のブートボリューム</text>
  <text class="t" x="591" y="236" text-anchor="middle">データベース</text>
</svg><figcaption>図5-1 オブジェクト・ファイル・ブロックの違い</figcaption></figure>

<h3>問題文から種類を見分ける</h3>
<p>決め手になるのは、<strong>誰が・どのように</strong>データへアクセスするかです。「複数の EC2 インスタンスから同じファイルを同時に読み書きする」「アプリケーションは通常のファイルシステムを前提にしている」とあれば、ファイルストレージを選びます。Linux なら <span class="k">Amazon EFS</span>、Windows の SMB 共有なら Amazon FSx for Windows File Server です。</p>
<p>「OS やデータベースを載せる低遅延のディスク」であれば <span class="k">Amazon EBS</span> です。「大量のデータを安く、高い耐久性で保存する」「静的ファイルを HTTP で配信する」であれば Amazon S3 を選びます。ファイルシステムを前提に書かれたアプリケーションを、S3 の API で読み書きするように切り替えるには、コードの変更が必要になる点に注意してください。</p>

<h3>拡張性と障害に耐える範囲の違い</h3>
<p>S3 と EFS は容量を事前に確保する必要がなく、自動的に伸び、<strong>保存した分だけ</strong>課金されます。データは<span class="k">複数のアベイラビリティーゾーン</span>に冗長化されます（One Zone 系を除く）。EBS は<strong>確保したサイズ</strong>に課金され、ボリュームは既定で <span class="k">1 つのアベイラビリティーゾーン</span>に属し、その AZ のインスタンスにしかアタッチできません。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>複数のインスタンスから同時にマウントして共有する → ファイルストレージ（Linux は EFS、Windows は FSx for Windows File Server）。</li>
<li>OS のブートやデータベース用の低遅延ディスク → EBS。</li>
<li>容量無制限・高耐久・低コストでの保存、静的コンテンツの配信 → S3。</li>
<li>「アプリケーションを変更せずに」とあるのに S3 の API へ書き換える選択肢は外す。</li>
</ul></div>
`
    },
    {
      id: 's2',
      title: 'Amazon S3 の基本とストレージクラス',
      html: `
<p>Amazon S3 は、容量を気にせずデータを保存できるオブジェクトストレージです。アクセス頻度に合わせた<strong>ストレージクラス</strong>を選ぶことで、同じデータをより安く保存できます。</p>

<h3>バケットとオブジェクト</h3>
<p>データは<span class="k">バケット</span>という入れ物に、オブジェクトとして保存します。バケットはリージョンを指定して作成します。オブジェクトは<span class="k">キー</span>（名前）で識別し、フォルダのように見える部分は、実際にはキーの先頭部分（<strong>プレフィックス</strong>）です。</p>
<p>1 回の PUT でアップロードできるのは 5 GB までで、それより大きいオブジェクトはマルチパートアップロードで分割して送ります。S3 は<span class="k">強い整合性</span>を提供するので、書き込みや削除が成功した直後の読み取りには、必ず最新の状態が返ります。</p>

<h3>耐久性と可用性</h3>
<p>S3 は、どのストレージクラスでも <span class="k">99.999999999%（イレブンナイン）</span>の耐久性を持つように設計されています。One Zone 系を除くクラスは、データを<span class="k">3 つ以上</span>のアベイラビリティーゾーンに冗長に保存するので、AZ が 1 つ失われてもデータは残ります。可用性はクラスによって異なり、S3 Standard は 99.99% です。</p>

<h3>ストレージクラスの比較</h3>
<table>
<thead><tr><th>ストレージクラス</th><th>向くデータ</th><th>取り出し</th><th>AZ 数</th><th>最小保存期間</th></tr></thead>
<tbody>
<tr><th>S3 Standard</th><td>頻繁にアクセスするデータ。既定のクラス</td><td>ミリ秒</td><td>3 以上</td><td>なし</td></tr>
<tr><th><span class="k">S3 Intelligent-Tiering</span></th><td>アクセスパターンが不明、または変化するデータ</td><td>ミリ秒</td><td>3 以上</td><td>なし</td></tr>
<tr><th><span class="k">S3 Standard-IA</span></th><td>アクセスは月 1 回程度だが、必要なときはすぐに読みたいデータ</td><td>ミリ秒</td><td>3 以上</td><td><span class="k">30 日</span></td></tr>
<tr><th><span class="k">S3 One Zone-IA</span></th><td>低頻度アクセスで、失っても再作成できるデータ</td><td>ミリ秒</td><td>1</td><td>30 日</td></tr>
<tr><th><span class="k">S3 Glacier Instant Retrieval</span></th><td>四半期に 1 回程度しか読まないが、ミリ秒で取り出したいアーカイブ</td><td>ミリ秒</td><td>3 以上</td><td>90 日</td></tr>
<tr><th><span class="k">S3 Glacier Flexible Retrieval</span></th><td>年に 1〜2 回読むアーカイブ。バックアップ、災害対策</td><td>数分〜12 時間（復元が必要）</td><td>3 以上</td><td>90 日</td></tr>
<tr><th><span class="k">S3 Glacier Deep Archive</span></th><td>年に 1 回も読まない長期保管。保存料金が最も安い</td><td>12〜48 時間以内（復元が必要）</td><td>3 以上</td><td><span class="k">180 日</span></td></tr>
<tr><th><span class="k">S3 Express One Zone</span></th><td>遅延に最も敏感な処理。1 桁ミリ秒で一貫してアクセスできる</td><td>1 桁ミリ秒</td><td>1</td><td>なし</td></tr>
</tbody>
</table>
<p>IA と Glacier 系のクラスは保存料金が安い代わりに、<strong>取り出し料金</strong>と<strong>最小保存期間</strong>が付きます。最小保存期間より前に削除や移行をすると、残りの期間分も課金されます。Standard-IA、One Zone-IA、Glacier Instant Retrieval には <span class="k">128 KB</span> の最小課金サイズもあるので、小さなオブジェクト、短期間で消すデータ、頻繁に読むデータを置くと、かえって高くつきます。S3 Express One Zone は性格が違い、ディレクトリバケットという専用のバケットを使う性能重視のクラスです。</p>

<h3>アーカイブの取り出し</h3>
<p>Glacier Flexible Retrieval と Glacier Deep Archive のオブジェクトは、そのままでは読めません。先に<span class="k">復元（リストア）</span>を要求し、一時的なコピーができてから読み取ります。復元の速さは料金と引き換えに選べます。</p>
<table>
<thead><tr><th>取り出しオプション</th><th>Glacier Flexible Retrieval</th><th>Glacier Deep Archive</th></tr></thead>
<tbody>
<tr><th>迅速（Expedited）</th><td><span class="k">1〜5 分</span></td><td>利用不可</td></tr>
<tr><th>標準（Standard）</th><td>3〜5 時間</td><td><span class="k">12 時間以内</span></td></tr>
<tr><th>大容量（Bulk）</th><td>5〜12 時間（無料）</td><td>48 時間以内</td></tr>
</tbody>
</table>

<h3>S3 Intelligent-Tiering</h3>
<p>S3 Intelligent-Tiering は、オブジェクトごとのアクセス状況を監視し、<strong>自動的に</strong>安い階層へ移すクラスです。30 日連続でアクセスがなければ低頻度アクセス階層へ、90 日連続でなければアーカイブインスタントアクセス階層へ移り、再びアクセスされると高頻度アクセス階層に戻ります。この 3 つの階層はどれもミリ秒で読めます。</p>
<p><span class="k">取り出し料金はかからず</span>、代わりにオブジェクト数に応じた少額の監視・自動化料金がかかります。128 KB 未満のオブジェクトは監視の対象外です。復元が必要なアーカイブ階層は、明示的に有効にした場合だけ使われます。</p>

<h3>ライフサイクルルール</h3>
<p>アクセス頻度が<strong>時間の経過とともに下がると分かっている</strong>データには、<span class="k">S3 ライフサイクル</span>を使います。ルールには 2 種類のアクションがあります。<span class="k">移行アクション</span>は、作成から一定日数が過ぎたオブジェクトを別のストレージクラスへ移します。<span class="k">有効期限アクション</span>は、一定日数が過ぎたオブジェクトを自動的に削除します。</p>
<figure class="fig"><svg viewBox="0 0 720 240" role="img" aria-label="ライフサイクルルールの例。ログファイルを、作成から 30 日までは S3 Standard、30 日から 90 日は S3 Standard-IA、90 日から 365 日は S3 Glacier Flexible Retrieval、365 日以降は S3 Glacier Deep Archive へ順に移行し、保管期限を過ぎたら有効期限アクションで自動的に削除する。右へ行くほど保存料金は安くなり、取り出しは遅く高くなる">
  <text class="t-b" x="16" y="28">ライフサイクルルールの例（ログファイル）</text>
  <text class="t" x="94" y="60" text-anchor="middle">作成〜30 日</text>
  <text class="t" x="270" y="60" text-anchor="middle">30〜90 日</text>
  <text class="t" x="446" y="60" text-anchor="middle">90〜365 日</text>
  <text class="t" x="622" y="60" text-anchor="middle">365 日〜</text>
  <rect class="b-g" x="16" y="72" width="156" height="80" rx="6"/>
  <text class="t-b" x="94" y="106" text-anchor="middle">S3 Standard</text>
  <text class="t-s" x="94" y="130" text-anchor="middle">頻繁に参照</text>
  <line class="ln" x1="172" y1="112" x2="190" y2="112" marker-end="url(#arr)"/>
  <rect class="b-g" x="192" y="72" width="156" height="80" rx="6"/>
  <text class="t-b" x="270" y="106" text-anchor="middle">S3 Standard-IA</text>
  <text class="t-s" x="270" y="130" text-anchor="middle">たまに参照（即時）</text>
  <line class="ln" x1="348" y1="112" x2="366" y2="112" marker-end="url(#arr)"/>
  <rect class="b-b" x="368" y="72" width="156" height="80" rx="6"/>
  <text class="t-b" x="446" y="96" text-anchor="middle">S3 Glacier</text>
  <text class="t-b" x="446" y="116" text-anchor="middle">Flexible Retrieval</text>
  <text class="t-s" x="446" y="138" text-anchor="middle">まれに参照（数時間）</text>
  <line class="ln" x1="524" y1="112" x2="542" y2="112" marker-end="url(#arr)"/>
  <rect class="b-p" x="544" y="72" width="156" height="80" rx="6"/>
  <text class="t-b" x="622" y="96" text-anchor="middle">S3 Glacier</text>
  <text class="t-b" x="622" y="116" text-anchor="middle">Deep Archive</text>
  <text class="t-s" x="622" y="138" text-anchor="middle">ほぼ参照しない</text>
  <line class="ln" x1="16" y1="176" x2="700" y2="176" marker-end="url(#arr)"/>
  <text class="t" x="358" y="198" text-anchor="middle">右へ行くほど保存料金は安く、取り出しは遅く・高くなる</text>
  <text class="t" x="358" y="224" text-anchor="middle">保管期限を過ぎたら、有効期限アクションで自動的に削除する</text>
</svg><figcaption>図5-2 ライフサイクルルールによるストレージクラスの移行</figcaption></figure>
<p>移行は「Standard → Standard-IA → Glacier 系」という<strong>一方向</strong>で、ライフサイクルで上のクラスへ戻すことはできません。ルールの対象は、プレフィックスやオブジェクトタグで絞れます。128 KB 未満のオブジェクトは、既定では移行されません。移行の時期を決める材料が欲しいときは、アクセス状況を観察する<span class="k">ストレージクラス分析</span>が使えます。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>アクセスパターンが不明・予測できない → S3 Intelligent-Tiering。時間とともに下がると分かっている → ライフサイクルルール。</li>
<li>低頻度だがすぐに読みたい → Standard-IA。さらに「再作成できる」「可用性は低くてよい」→ One Zone-IA。</li>
<li>アーカイブでもミリ秒で取り出したい → Glacier Instant Retrieval。数分〜数時間でよい → Glacier Flexible Retrieval。12〜48 時間でよく最安 → Glacier Deep Archive。</li>
<li>IA と Glacier 系には最小保存期間（30 日・90 日・180 日）と取り出し料金がある。短命・頻繁に読むデータには向かない。</li>
<li>一定期間後に自動で削除する → ライフサイクルの有効期限アクション。</li>
</ul></div>
`
    },
    {
      id: 's3',
      title: 'S3 のデータ保護とアクセス制御',
      html: `
<p>S3 には、誤操作や災害からデータを守る機能（バージョニング、レプリケーション、オブジェクトロック）と、見せてよい相手だけに見せる機能（暗号化、ポリシー、署名付き URL）があります。</p>

<h3>バージョニングと MFA 削除</h3>
<p><span class="k">バージョニング</span>を有効にすると、同じキーへの上書きや削除のたびに、古い内容が別のバージョンとして残ります。削除は実際には<span class="k">削除マーカー</span>を置くだけなので、マーカーを取り除けば元に戻せます。誤って上書き・削除したオブジェクトを復旧する、最も基本的な手段です。</p>
<p>バージョニングは一度有効にすると無効には戻せず、<strong>停止</strong>だけができます。各バージョンは差分ではなく丸ごとのオブジェクトとして課金されるので、ライフサイクルルールで古いバージョン（非現行バージョン）を期限切れにして費用を抑えます。</p>
<p><span class="k">MFA 削除</span>を追加すると、バージョンの完全な削除と、バージョニングの状態の変更に、MFA デバイスのコードが必要になります。認証情報が漏れた場合でも、データを完全に消されにくくなります。</p>

<h3>レプリケーション</h3>
<p>S3 レプリケーションは、バケットに書き込まれたオブジェクトを別のバケットへ<strong>非同期で自動的に</strong>コピーする機能です。コピー先が別のリージョンなら<span class="k">クロスリージョンレプリケーション（CRR）</span>で、コンプライアンス要件や災害対策に使います。同じリージョンなら<span class="k">同一リージョンレプリケーション（SRR）</span>で、ログの集約などに使います。</p>
<figure class="fig"><svg viewBox="0 0 720 292" role="img" aria-label="東京リージョンのバージョニングを有効にしたバケットから、大阪リージョンのバージョニングを有効にしたバケットへ、クロスリージョンレプリケーションでオブジェクトの各バージョンが非同期に複製される。上書きや削除をしても旧バージョンが残る">
  <rect class="zone" x="20" y="20" width="290" height="210" rx="8"/>
  <text class="t-b" x="36" y="44">東京リージョン（複製元）</text>
  <rect class="b-g" x="40" y="58" width="250" height="156" rx="6"/>
  <text class="t-b" x="165" y="82" text-anchor="middle">バケット（バージョニング有効）</text>
  <rect class="b" x="60" y="96" width="210" height="30" rx="4"/>
  <text class="t" x="165" y="116" text-anchor="middle">report.pdf v3（現行）</text>
  <rect class="b" x="60" y="134" width="210" height="30" rx="4"/>
  <text class="t" x="165" y="154" text-anchor="middle">report.pdf v2（旧）</text>
  <rect class="b" x="60" y="172" width="210" height="30" rx="4"/>
  <text class="t" x="165" y="192" text-anchor="middle">report.pdf v1（旧）</text>

  <rect class="zone" x="410" y="20" width="290" height="210" rx="8"/>
  <text class="t-b" x="426" y="44">大阪リージョン（複製先）</text>
  <rect class="b-g" x="430" y="58" width="250" height="156" rx="6"/>
  <text class="t-b" x="555" y="82" text-anchor="middle">バケット（バージョニング有効）</text>
  <rect class="b" x="450" y="96" width="210" height="30" rx="4"/>
  <text class="t" x="555" y="116" text-anchor="middle">report.pdf v3（現行）</text>
  <rect class="b" x="450" y="134" width="210" height="30" rx="4"/>
  <text class="t" x="555" y="154" text-anchor="middle">report.pdf v2（旧）</text>
  <rect class="b" x="450" y="172" width="210" height="30" rx="4"/>
  <text class="t" x="555" y="192" text-anchor="middle">report.pdf v1（旧）</text>

  <line class="ln" x1="290" y1="136" x2="428" y2="136" marker-end="url(#arr)"/>
  <text class="t" x="360" y="122" text-anchor="middle">非同期で複製</text>
  <text class="t" x="360" y="158" text-anchor="middle">（CRR）</text>
  <text class="t" x="360" y="256" text-anchor="middle">上書き・削除をしても旧バージョンが残るので、誤操作から復旧できる</text>
  <text class="t-s" x="360" y="278" text-anchor="middle">同じリージョンのバケットへ複製する場合は SRR。削除マーカーは既定では複製されない</text>
</svg><figcaption>図5-3 バージョニングとクロスリージョンレプリケーション</figcaption></figure>
<ul>
<li>複製元と複製先の<strong>両方のバケットでバージョニングが必須</strong>です。</li>
<li>複製されるのは設定後に書き込まれたオブジェクトです。既存のオブジェクトは <span class="k">S3 バッチレプリケーション</span>で複製します。</li>
<li>削除マーカーは既定では複製されないので、複製元での誤削除が複製先に波及しません。</li>
<li>複製先は別のアカウントや別のストレージクラスにできます。複製にかかる時間を保証したいときは、新しいオブジェクトの 99.99% を <span class="k">15 分以内</span>に複製する S3 Replication Time Control を使います。</li>
</ul>

<h3>オブジェクトロック</h3>
<p><span class="k">S3 オブジェクトロック</span>は、オブジェクトを一定期間（または無期限に）上書きも削除もできない状態にする <span class="k">WORM</span>（Write Once Read Many）の機能です。バージョニングが有効なバケットでだけ使えます。</p>
<table>
<thead><tr><th>設定</th><th>保護の強さ</th></tr></thead>
<tbody>
<tr><th><span class="k">コンプライアンスモード</span></th><td>保持期間中は、<strong>ルートユーザーを含め誰も</strong>上書き・削除できない。保持期間の短縮もモードの変更もできない</td></tr>
<tr><th><span class="k">ガバナンスモード</span></th><td>ほとんどのユーザーは上書き・削除できないが、特別な権限を与えられたユーザーは保持設定を解除できる</td></tr>
<tr><th><span class="k">リーガルホールド</span></th><td>保持期間とは独立した、期限のない保護。明示的に解除するまで続く</td></tr>
</tbody>
</table>

<h3>暗号化</h3>
<p>S3 のすべてのバケットは既定で暗号化が設定されていて、新しいオブジェクトは追加料金なしで自動的に暗号化されます。違いは<strong>鍵を誰が管理するか</strong>です。</p>
<table>
<thead><tr><th>方式</th><th>鍵の管理</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">SSE-S3</span></th><td>S3 が管理する。既定の方式</td><td>暗号化されていればよく、鍵の管理をしたくない</td></tr>
<tr><th><span class="k">SSE-KMS</span></th><td>AWS KMS の鍵を使う。カスタマーマネージドキーなら、鍵ポリシー・ローテーション・無効化を自分で制御できる</td><td>鍵を使える人を制限したい、<strong>鍵の使用を CloudTrail で監査したい</strong></td></tr>
<tr><th><span class="k">DSSE-KMS</span></th><td>AWS KMS の鍵を使い、暗号化を 2 層で行う</td><td>多層の暗号化を求める規制に対応する</td></tr>
<tr><th><span class="k">SSE-C</span></th><td>利用者がリクエストごとに鍵を渡す。S3 は鍵を保存しない</td><td>鍵を AWS の外で自分で管理しなければならない</td></tr>
<tr><th><span class="k">クライアント側暗号化</span></th><td>利用者が送信前に暗号化する。S3 は暗号化済みのデータを受け取るだけ</td><td>AWS に平文を一切渡したくない</td></tr>
</tbody>
</table>
<p>SSE-KMS はリクエストが多いと KMS の料金が増えますが、<span class="k">S3 バケットキー</span>を有効にすると KMS の呼び出しを減らして費用を抑えられます。SSE-C は鍵を失うとデータも失うことになり、新しいバケットでは既定で無効になっています。KMS の鍵の種類やポリシーの詳細は第 9 章で扱います。</p>

<h3>アクセス制御</h3>
<p>バケットとオブジェクトは、既定では非公開です。アクセスを広げる・絞る手段を、目的別に整理します。</p>
<dl>
<dt><span class="k">バケットポリシー</span></dt>
<dd>バケットに付けるリソースベースのポリシーです。別のアカウントへの許可や、送信元 IP アドレスなどの条件による許可・拒否を書けます。IAM ポリシーとの関係は第 2 章で扱います。</dd>
<dt><span class="k">ブロックパブリックアクセス</span></dt>
<dd>バケットポリシーや ACL が公開を許していても、それより優先して公開を遮断する安全装置です。バケット単位のほか、アカウント全体や組織全体に適用できます。公開が必要なバケット以外では有効のままにします。</dd>
<dt><span class="k">S3 アクセスポイント</span></dt>
<dd>1 つのバケットに対して、アプリケーションごとに専用の入口を作り、入口ごとにポリシーを持たせる機能です。多数の利用者が共有するバケットで、巨大なバケットポリシーを分割できます。特定の VPC からのアクセスだけに限定することもできます。</dd>
<dt><span class="k">署名付き URL</span></dt>
<dd>AWS の認証情報を持たない相手に、<strong>特定のオブジェクト</strong>のダウンロードやアップロードを<strong>期限付き</strong>で許可する URL です。URL を生成した IAM プリンシパルの権限で動作し、バケットを公開する必要がありません。</dd>
</dl>
<p>バケットへの直接アクセスを禁止し、Amazon CloudFront 経由でだけ配信する構成（オリジンアクセスコントロール）は第 7 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>誤った上書き・削除から復旧したい → バージョニング。完全な削除に追加の認証を求める → MFA 削除。</li>
<li>別のリージョンにも自動で複製する → CRR。両方のバケットでバージョニングが必要。既存のオブジェクトは S3 バッチレプリケーション。</li>
<li>規制により誰も削除できない状態で保管する → オブジェクトロックのコンプライアンスモード。管理者には解除を認める → ガバナンスモード。期限を決めずに保全する → リーガルホールド。</li>
<li>鍵の使用を監査したい、鍵のアクセス権を制御したい → SSE-KMS。鍵の管理を一切したくない → SSE-S3。</li>
<li>認証情報を持たない相手に一時的に特定のオブジェクトを渡す → 署名付き URL。</li>
<li>設定ミスによる公開を確実に防ぐ → ブロックパブリックアクセスをアカウント単位で有効にする。</li>
</ul></div>
`
    },
    {
      id: 's4',
      title: 'S3 の機能とパフォーマンス',
      html: `
<p>S3 は保存するだけでなく、処理の起点になったり、Web サイトを配信したりできます。ここでは、要件の言葉からすぐに思い出せるようにしておきたい機能をまとめます。</p>

<h3>イベント通知</h3>
<p><span class="k">S3 イベント通知</span>は、オブジェクトの作成や削除などをきっかけに、ほかのサービスへ通知を送る機能です。送信先は <span class="k">Amazon SNS トピック、Amazon SQS キュー、AWS Lambda 関数</span>、Amazon EventBridge です。「画像がアップロードされたら Lambda でサムネイルを作る」といった、サーバーを常時動かさないイベント駆動の処理を作れます。</p>

<h3>静的ウェブサイトホスティング</h3>
<p>HTML、CSS、JavaScript、画像のような<strong>サーバー側の処理が不要な</strong>コンテンツは、S3 の<span class="k">静的ウェブサイトホスティング</span>だけで公開でき、Web サーバーの運用が不要になります。ただし、S3 のウェブサイトエンドポイントは <span class="k">HTTPS に対応していません</span>。HTTPS が必要なら、前段に Amazon CloudFront を置きます（第 7 章）。</p>

<h3>大きなファイルを速く確実に送る</h3>
<p><span class="k">マルチパートアップロード</span>は、1 つのオブジェクトを複数のパートに分けて送る方法で、100 MB 以上のオブジェクトで推奨されています。パートを並列に送れるのでスループットが上がり、途中で失敗しても<strong>失敗したパートだけ</strong>を再送すれば済みます。完了しなかったアップロードのパートは残り続けて課金されるので、ライフサイクルルールで自動的に中止する設定を入れておきます。</p>
<p><span class="k">S3 Transfer Acceleration</span> は、クライアントとバケットが地理的に遠いときの転送を速くする機能です。データは最寄りの CloudFront の<span class="k">エッジロケーション</span>で受け取られ、そこから AWS の最適化されたネットワーク経路でバケットまで運ばれます。世界各地から 1 つのバケットへアップロードする構成で効果があります。</p>

<h3>リクエスタ支払い</h3>
<p>通常、保存・リクエスト・データ転送の料金はすべてバケットの所有者が支払います。<span class="k">リクエスタ支払い</span>を有効にしたバケットでは、<strong>リクエストとダウンロードの料金をアクセスした側</strong>が支払い、所有者は保存料金だけを負担します。請求先を特定するため、匿名のアクセスはできず、すべてのリクエストに認証が必要です。</p>

<h3>リクエストレート</h3>
<p>S3 は、<span class="k">プレフィックス</span>ごとに毎秒少なくとも 3,500 回の PUT/COPY/POST/DELETE、11,000 回の GET/HEAD を処理でき、負荷の増加に合わせて自動的に拡張します。非常に高いリクエストレートが必要なら、オブジェクトを多数のプレフィックスに分散させて並列に処理させます。</p>

<p>S3 上のデータへ SQL で問い合わせる Amazon Athena は、第 11 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>オブジェクトの作成をきっかけに処理する → S3 イベント通知から Lambda や SQS へ。</li>
<li>静的サイトを最小の運用で公開 → S3 の静的ウェブサイトホスティング。HTTPS が必要 → CloudFront を前段に置く。</li>
<li>大陸をまたぐアップロードが遅い → Transfer Acceleration。大きなファイル・不安定な回線 → マルチパートアップロード。</li>
<li>データ提供側が転送料金を負担したくない → リクエスタ支払い。署名付き URL や CloudFront では所有者の負担のまま。</li>
<li>リクエストレートの上限はプレフィックスごと。足りなければプレフィックスを増やして分散させる。</li>
</ul></div>
`
    },
    {
      id: 's5',
      title: 'Amazon EBS とインスタンスストア',
      html: `
<p>Amazon EBS は、EC2 インスタンスにアタッチして使う<strong>永続的なブロックストレージ</strong>です。インスタンスを停止してもデータは残ります。試験では、ボリュームタイプの選び方と、AZ に属するという制約がよく問われます。</p>

<h3>EBS ボリュームと AZ</h3>
<p>EBS ボリュームは、アタッチするインスタンスと<span class="k">同じアベイラビリティーゾーン</span>に作る必要があります。別の AZ で使いたいときは、スナップショットを取り、そこから目的の AZ に新しいボリュームを作ります。サイズの拡張、ボリュームタイプの変更、性能の調整は、<span class="k">Elastic Volumes</span> によりデタッチやインスタンスの再起動なしで行えます。</p>
<div class="note"><h4>マルチ AZ ボリューム</h4>
<p>現在は、gp3 と io2 を 2 つの AZ に同期的に複製される「マルチ AZ ボリューム」として構成することもできます。試験対策としては「EBS は既定で 1 つの AZ に属する。複数の AZ のインスタンスで共有するなら EFS」という基本を押さえておけば十分です。</p></div>

<h3>ボリュームタイプ</h3>
<table>
<thead><tr><th>タイプ</th><th>種類</th><th>最大 IOPS</th><th>最大スループット</th><th>向く用途</th></tr></thead>
<tbody>
<tr><th><span class="k">gp3</span></th><td>汎用 SSD</td><td>80,000</td><td>2,000 MiB/s</td><td>ほとんどのワークロード、ブートボリューム。3,000 IOPS と 125 MiB/s が容量の料金に含まれ、<strong>容量とは独立に</strong>性能を追加できる</td></tr>
<tr><th>gp2</th><td>汎用 SSD（旧世代）</td><td>16,000</td><td>250 MiB/s</td><td>性能が容量に比例する（1 GiB あたり 3 IOPS）。gp3 のほうが GiB 単価が安い</td></tr>
<tr><th><span class="k">io2 Block Express</span></th><td>プロビジョンド IOPS SSD</td><td>256,000</td><td>4,000 MiB/s</td><td>基幹データベースなど、高い IOPS を安定して必要とする処理。サブミリ秒の遅延、耐久性 <span class="k">99.999%</span></td></tr>
<tr><th>io1</th><td>プロビジョンド IOPS SSD（旧世代）</td><td>64,000</td><td>1,000 MiB/s</td><td>io2 と同じ用途の旧世代</td></tr>
<tr><th><span class="k">st1</span></th><td>スループット最適化 HDD</td><td>500</td><td>500 MiB/s</td><td>頻繁にアクセスする大きなシーケンシャル I/O（ビッグデータ、データウェアハウス、ログ処理）</td></tr>
<tr><th><span class="k">sc1</span></th><td>コールド HDD</td><td>250</td><td>250 MiB/s</td><td>アクセス頻度の低いデータ。最も安いボリューム</td></tr>
</tbody>
</table>
<p>io2 以外のタイプの耐久性は 99.8〜99.9% です。HDD の 2 種類（st1 と sc1）は<span class="k">ブートボリュームにできません</span>。小さなランダム I/O には向かないので、HDD を選ぶのは「大きなファイルを順番に読み書きする」処理に限ります。</p>
<figure class="fig"><svg viewBox="0 0 720 318" role="img" aria-label="EBS ボリュームタイプの選び方。小さなランダム I/O が中心なら SSD を選び、ほとんどの用途は gp3、最高の IOPS と低遅延と高い耐久性が必要なら io2 Block Express。大きなシーケンシャル I/O が中心なら HDD を選び、頻繁にアクセスするなら st1、低頻度で最も安くしたいなら sc1">
  <rect class="b" x="235" y="16" width="250" height="40" rx="6"/>
  <text class="t-b" x="360" y="41" text-anchor="middle">I/O の特性は？</text>
  <polyline class="ln" points="235,36 180,36 180,108" marker-end="url(#arr)"/>
  <text class="t" x="172" y="74" text-anchor="end">小さなランダム I/O が中心</text>
  <text class="t-s" x="172" y="92" text-anchor="end">DB、ブートボリューム</text>
  <polyline class="ln" points="485,36 540,36 540,108" marker-end="url(#arr)"/>
  <text class="t" x="548" y="74">シーケンシャル I/O が中心</text>
  <text class="t-s" x="548" y="92">ログ処理、データウェアハウス</text>

  <rect class="b" x="40" y="110" width="280" height="54" rx="6"/>
  <text class="t-b" x="180" y="142" text-anchor="middle">SSD: 性能の要求は？</text>
  <rect class="b" x="400" y="110" width="280" height="54" rx="6"/>
  <text class="t-b" x="540" y="142" text-anchor="middle">HDD: アクセス頻度は？</text>

  <line class="ln" x1="95" y1="164" x2="95" y2="228" marker-end="url(#arr)"/>
  <text class="t-s" x="103" y="200">ほとんどの用途</text>
  <line class="ln" x1="265" y1="164" x2="265" y2="228" marker-end="url(#arr)"/>
  <text class="t-s" x="273" y="192">最高の IOPS・低遅延・</text>
  <text class="t-s" x="273" y="208">高い耐久性</text>
  <line class="ln" x1="455" y1="164" x2="455" y2="228" marker-end="url(#arr)"/>
  <text class="t-s" x="463" y="200">頻繁にアクセス</text>
  <line class="ln" x1="625" y1="164" x2="625" y2="228" marker-end="url(#arr)"/>
  <text class="t-s" x="633" y="200">低頻度・最安</text>

  <rect class="b-g" x="15" y="230" width="160" height="72" rx="6"/>
  <text class="t-b" x="95" y="254" text-anchor="middle">gp3</text>
  <text class="t" x="95" y="274" text-anchor="middle">汎用 SSD</text>
  <text class="t-s" x="95" y="292" text-anchor="middle">まず選ぶ既定の選択肢</text>
  <rect class="b-o" x="185" y="230" width="160" height="72" rx="6"/>
  <text class="t-b" x="265" y="254" text-anchor="middle">io2 Block Express</text>
  <text class="t" x="265" y="274" text-anchor="middle">高性能 SSD</text>
  <text class="t-s" x="265" y="292" text-anchor="middle">基幹 DB、マルチアタッチ</text>
  <rect class="b-b" x="375" y="230" width="160" height="72" rx="6"/>
  <text class="t-b" x="455" y="254" text-anchor="middle">st1</text>
  <text class="t" x="455" y="274" text-anchor="middle">高スループット HDD</text>
  <text class="t-s" x="455" y="292" text-anchor="middle">ブートボリューム不可</text>
  <rect class="b-p" x="545" y="230" width="160" height="72" rx="6"/>
  <text class="t-b" x="625" y="254" text-anchor="middle">sc1</text>
  <text class="t" x="625" y="274" text-anchor="middle">低コスト HDD</text>
  <text class="t-s" x="625" y="292" text-anchor="middle">ブートボリューム不可</text>
</svg><figcaption>図5-4 EBS ボリュームタイプの選び方</figcaption></figure>
<div class="note"><h4>数値より順序で覚える</h4>
<p>gp3 の上限は 2025 年に引き上げられました（それまでは 16,000 IOPS、1,000 MiB/s、16 TiB）。以前の上限を前提にした教材や問題も残っています。数値よりも、「まず gp3。それで足りない IOPS、サブミリ秒の安定した遅延、99.999% の耐久性が必要なら io2」という順序で判断してください。</p></div>

<h3>スナップショット</h3>
<p><span class="k">EBS スナップショット</span>は、ボリュームのある時点の内容を保存するバックアップです。<span class="k">増分</span>で保存されるので、2 回目以降は前回から変更されたブロックだけが保存され、時間も費用も抑えられます。スナップショットはリージョン内の複数の AZ に自動的に複製されるので、そのリージョンの<strong>どの AZ にも</strong>ボリュームを復元できます。別のリージョンへコピーすれば、災害対策やリージョン間の移行に使えます。</p>
<p>スナップショットは自動では取得されません。<span class="k">Amazon Data Lifecycle Manager</span> を使うと、タグで対象を指定して、スナップショットの作成・保持・削除を追加料金なしで自動化でき、別のリージョンへのコピーもポリシーに含められます。EBS 以外も含めてバックアップを一元管理する AWS Backup は、第 10 章で扱います。</p>

<h3>暗号化</h3>
<p>EBS の暗号化は AWS KMS の鍵を使い、ボリューム上のデータ、インスタンスとボリュームの間を流れるデータ、そのボリュームから作るスナップショットのすべてを暗号化します。アプリケーションの変更は不要です。</p>
<p>既存の暗号化されていないボリュームを<strong>直接</strong>暗号化することはできません。<span class="k">スナップショットを作成し、暗号化を指定してコピーまたは復元</span>することで、暗号化されたボリュームを作ります。リージョンごとの設定で<span class="k">デフォルトの暗号化</span>を有効にしておけば、以後に作る新しいボリュームは必ず暗号化されます。</p>

<h3>マルチアタッチ</h3>
<p><span class="k">EBS マルチアタッチ</span>は、1 つのプロビジョンド IOPS SSD（io1、io2）ボリュームを、<strong>同じ AZ</strong> の最大 16 台の Nitro ベースのインスタンスに同時にアタッチする機能です。一般的なファイルシステムは複数のサーバーからの同時書き込みを想定していないので、クラスタ対応のファイルシステムが必要です。単にファイルを共有したいだけなら、EFS のほうが適しています。</p>

<h3>インスタンスストア</h3>
<p><span class="k">インスタンスストア</span>は、インスタンスが動いているホストコンピュータに物理的に接続されたディスクを使う、<strong>一時的な</strong>ブロックストレージです。ネットワークを経由しないので非常に高い I/O 性能が得られ、料金はインスタンスの料金に含まれます。</p>
<p>データはインスタンスの再起動では残りますが、<span class="k">停止・休止・終了</span>すると失われます。したがって、バッファ、キャッシュ、スクラッチデータ、ほかのノードに複製されているデータなど、<strong>失っても困らないデータ</strong>にだけ使います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>特別な要件がなければ gp3。高い IOPS を安定して必要とする基幹データベース、サブミリ秒の遅延、99.999% の耐久性 → io2 Block Express。</li>
<li>大きなシーケンシャル I/O でスループット重視 → st1。アクセス頻度が低く最安にしたい → sc1。どちらもブートボリュームにはできない。</li>
<li>スナップショットの取得と削除を自動化 → Amazon Data Lifecycle Manager。別リージョンへのコピーで災害対策。</li>
<li>暗号化されていないボリュームを暗号化する → スナップショット経由で暗号化したボリュームを作り直す。</li>
<li>最高の I/O 性能で、データは失ってもよい → インスタンスストア。停止・終了でデータは消える。</li>
<li>EBS は AZ に属する。複数の AZ のインスタンスから共有 → EFS。マルチアタッチは同じ AZ の io1/io2 だけ。</li>
</ul></div>
`
    },
    {
      id: 's6',
      title: 'Amazon EFS と Amazon FSx',
      html: `
<p>複数のサーバーから同時にマウントする共有ファイルシステムが必要なときは、Amazon EFS か Amazon FSx を使います。どちらもフルマネージドです。選び分けの決め手は<strong>プロトコルとクライアントの OS、そして必要な性能</strong>です。</p>

<h3>Amazon EFS</h3>
<p><span class="k">Amazon EFS</span> は、<span class="k">NFS</span>（NFSv4）でマウントする、Linux 向けのサーバーレスな共有ファイルシステムです。容量の確保は不要で、ファイルを追加・削除すると自動的に伸縮し、<strong>保存した分だけ</strong>課金されます。EC2 のほか、Amazon ECS、Amazon EKS、AWS Lambda からもマウントでき、多数のクライアントが同時に読み書きできます。Windows インスタンスでは使えません。</p>
<p>ファイルシステムのタイプは 2 つあります。<span class="k">リージョナル</span>は、データを複数の AZ に冗長に保存し、AZ の障害があっても使い続けられる推奨の構成です。<span class="k">One Zone</span> は 1 つの AZ にだけ保存するので安価ですが、その AZ が失われるとデータを失う可能性があります。</p>
<figure class="fig"><svg viewBox="0 0 720 300" role="img" aria-label="リージョナルの Amazon EFS ファイルシステム。VPC 内の 3 つのアベイラビリティーゾーンにそれぞれ EC2 インスタンスとマウントターゲットがあり、各インスタンスは同じ AZ のマウントターゲットに NFS で接続して、1 つのファイルシステムを共有する">
  <rect class="zone" x="20" y="16" width="680" height="268" rx="10"/>
  <text class="t-b" x="36" y="40">VPC（1 つのリージョン）</text>
  <rect class="zone" x="40" y="54" width="200" height="150" rx="8"/>
  <text class="t-b" x="140" y="76" text-anchor="middle">AZ-a</text>
  <rect class="b-b" x="60" y="86" width="160" height="36" rx="6"/>
  <text class="t" x="140" y="109" text-anchor="middle">EC2 インスタンス</text>
  <line class="ln" x1="140" y1="122" x2="140" y2="152" marker-end="url(#arr)"/>
  <text class="t-s" x="148" y="142">NFS</text>
  <rect class="b-o" x="60" y="154" width="160" height="36" rx="6"/>
  <text class="t" x="140" y="177" text-anchor="middle">マウントターゲット</text>

  <rect class="zone" x="260" y="54" width="200" height="150" rx="8"/>
  <text class="t-b" x="360" y="76" text-anchor="middle">AZ-c</text>
  <rect class="b-b" x="280" y="86" width="160" height="36" rx="6"/>
  <text class="t" x="360" y="109" text-anchor="middle">EC2 インスタンス</text>
  <line class="ln" x1="360" y1="122" x2="360" y2="152" marker-end="url(#arr)"/>
  <text class="t-s" x="368" y="142">NFS</text>
  <rect class="b-o" x="280" y="154" width="160" height="36" rx="6"/>
  <text class="t" x="360" y="177" text-anchor="middle">マウントターゲット</text>

  <rect class="zone" x="480" y="54" width="200" height="150" rx="8"/>
  <text class="t-b" x="580" y="76" text-anchor="middle">AZ-d</text>
  <rect class="b-b" x="500" y="86" width="160" height="36" rx="6"/>
  <text class="t" x="580" y="109" text-anchor="middle">EC2 インスタンス</text>
  <line class="ln" x1="580" y1="122" x2="580" y2="152" marker-end="url(#arr)"/>
  <text class="t-s" x="588" y="142">NFS</text>
  <rect class="b-o" x="500" y="154" width="160" height="36" rx="6"/>
  <text class="t" x="580" y="177" text-anchor="middle">マウントターゲット</text>

  <line class="ln" x1="140" y1="190" x2="140" y2="224"/>
  <line class="ln" x1="360" y1="190" x2="360" y2="224"/>
  <line class="ln" x1="580" y1="190" x2="580" y2="224"/>
  <rect class="b-g" x="40" y="224" width="640" height="44" rx="6"/>
  <text class="t-b" x="360" y="251" text-anchor="middle">Amazon EFS ファイルシステム（複数 AZ に冗長保存・容量は自動で伸縮）</text>
</svg><figcaption>図5-5 複数の AZ から 1 つの EFS ファイルシステムを共有する</figcaption></figure>
<p>クライアントは、VPC 内に作る<span class="k">マウントターゲット</span>を通じてファイルシステムに接続します。マウントターゲットは AZ ごとに 1 つ作れ、インスタンスは自分と同じ AZ のものを使います。AWS Direct Connect や Site-to-Site VPN で VPC とつながっていれば、オンプレミスのサーバーからもマウントできます。</p>

<h3>EFS のストレージクラスと性能</h3>
<p>EFS にも、アクセス頻度に応じたストレージクラスがあります。Standard は頻繁に使うファイル向けで、<span class="k">低頻度アクセス（IA）</span>は四半期に数回、Archive は年に数回以下しか読まないファイル向けの安価なクラスです。<span class="k">ライフサイクル管理</span>を設定すると、一定期間アクセスのないファイル（既定では 30 日で IA、90 日で Archive）が自動的に移されます。アプリケーションの変更は不要です。</p>
<p>スループットモードは 3 つあります。既定の <span class="k">Elastic</span> は、負荷に合わせてスループットが自動的に増減するので、変動が大きい・予測しにくいワークロードに向きます。Provisioned は必要なスループットを指定して確保するモード、Bursting は保存量に比例してスループットが決まるモードです。</p>

<h3>Amazon FSx</h3>
<p>Amazon FSx は、広く使われている 4 種類のファイルシステムをマネージドで提供するサービスです。アプリケーションが求めるプロトコルに合わせて選びます。</p>
<table>
<thead><tr><th>サービス</th><th>プロトコル</th><th>特徴</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">FSx for Windows File Server</span></th><td><span class="k">SMB</span></td><td>Windows ネイティブのファイルシステム。<span class="k">Active Directory</span> と統合して認証・アクセス制御を行う。マルチ AZ 配置に対応</td><td>Windows のファイルサーバーの移行、Windows アプリケーションの共有ストレージ</td></tr>
<tr><th><span class="k">FSx for Lustre</span></th><td>Lustre（Linux、POSIX 準拠）</td><td>サブミリ秒の遅延と非常に高いスループットを持つ並列ファイルシステム。<span class="k">S3 バケットとリンク</span>して、オブジェクトをファイルとして読み書きできる</td><td>HPC、機械学習、動画処理、金融モデリング</td></tr>
<tr><th><span class="k">FSx for NetApp ONTAP</span></th><td>NFS、SMB、iSCSI</td><td>複数のプロトコルで同じデータにアクセスできる。スナップショット、クローン、レプリケーション、低コストの階層への自動階層化</td><td>オンプレミスの NetApp からの移行、Linux と Windows の両方から同じデータを使う</td></tr>
<tr><th>FSx for OpenZFS</th><td>NFS</td><td>スナップショットとクローン、非常に高い IOPS</td><td>オンプレミスの ZFS や Linux のファイルサーバーの移行</td></tr>
</tbody>
</table>
<div class="point"><h4>試験のポイント</h4><ul>
<li>Linux の複数のインスタンス・複数の AZ から共有、容量は自動で伸縮 → EFS。</li>
<li>Windows、SMB、Active Directory、NTFS のアクセス権 → FSx for Windows File Server。EFS は Windows では使えない。</li>
<li>HPC や機械学習で、S3 のデータを高速な共有ファイルシステムとして処理 → FSx for Lustre。</li>
<li>NFS と SMB の両方で同じデータを使う、NetApp の機能をそのまま使う → FSx for NetApp ONTAP。</li>
<li>EFS のコストを下げる → ライフサイクル管理で IA や Archive へ自動で移す。再作成できるデータなら One Zone。</li>
<li>EFS のスループットが予測できない → Elastic スループット。</li>
</ul></div>
`
    },
    {
      id: 's7',
      title: 'AWS Storage Gateway とハイブリッドストレージ',
      html: `
<p><span class="k">AWS Storage Gateway</span> は、オンプレミスのアプリケーションが<strong>これまでと同じプロトコル</strong>（NFS、SMB、iSCSI）のまま、AWS のストレージを使えるようにするサービスです。ゲートウェイは、オンプレミスに仮想マシンやハードウェアアプライアンスとして配置します。「オンプレミスのストレージ容量が足りない」「バックアップをクラウドに置きたい」という要件で登場します。</p>
<figure class="fig"><svg viewBox="0 0 720 322" role="img" aria-label="AWS Storage Gateway の 3 つのタイプ。S3 ファイルゲートウェイは NFS や SMB で受け取ったファイルを Amazon S3 のオブジェクトとして保存する。ボリュームゲートウェイは iSCSI のボリュームを提供し、データを S3 に保存して EBS スナップショットとして復元できる。テープゲートウェイはバックアップソフトウェアに仮想テープライブラリを提供し、仮想テープを S3 に保存して Glacier 系のクラスへアーカイブする">
  <rect class="zone" x="16" y="16" width="350" height="290" rx="8"/>
  <text class="t-b" x="32" y="40">オンプレミス</text>
  <rect class="zone" x="470" y="16" width="234" height="290" rx="8"/>
  <text class="t-b" x="486" y="40">AWS</text>

  <rect class="b" x="28" y="56" width="130" height="60" rx="6"/>
  <text class="t" x="93" y="91" text-anchor="middle">アプリケーション</text>
  <line class="ln" x1="158" y1="86" x2="234" y2="86" marker-end="url(#arr)"/>
  <text class="t-s" x="196" y="76" text-anchor="middle">NFS / SMB</text>
  <rect class="b-o" x="236" y="56" width="118" height="60" rx="6"/>
  <text class="t" x="295" y="82" text-anchor="middle">S3 ファイル</text>
  <text class="t" x="295" y="102" text-anchor="middle">ゲートウェイ</text>
  <line class="ln" x1="354" y1="86" x2="484" y2="86" marker-end="url(#arr)"/>
  <rect class="b-g" x="486" y="56" width="206" height="60" rx="6"/>
  <text class="t" x="589" y="82" text-anchor="middle">Amazon S3</text>
  <text class="t-s" x="589" y="102" text-anchor="middle">ファイルがオブジェクトになる</text>

  <rect class="b" x="28" y="134" width="130" height="60" rx="6"/>
  <text class="t" x="93" y="169" text-anchor="middle">アプリケーション</text>
  <line class="ln" x1="158" y1="164" x2="234" y2="164" marker-end="url(#arr)"/>
  <text class="t-s" x="196" y="154" text-anchor="middle">iSCSI</text>
  <rect class="b-o" x="236" y="134" width="118" height="60" rx="6"/>
  <text class="t" x="295" y="160" text-anchor="middle">ボリューム</text>
  <text class="t" x="295" y="180" text-anchor="middle">ゲートウェイ</text>
  <line class="ln" x1="354" y1="164" x2="484" y2="164" marker-end="url(#arr)"/>
  <rect class="b-g" x="486" y="134" width="206" height="60" rx="6"/>
  <text class="t" x="589" y="160" text-anchor="middle">S3 にボリュームを保存</text>
  <text class="t-s" x="589" y="180" text-anchor="middle">EBS スナップショットで復元可能</text>

  <rect class="b" x="28" y="212" width="130" height="60" rx="6"/>
  <text class="t" x="93" y="238" text-anchor="middle">バックアップ</text>
  <text class="t" x="93" y="258" text-anchor="middle">ソフトウェア</text>
  <line class="ln" x1="158" y1="242" x2="234" y2="242" marker-end="url(#arr)"/>
  <text class="t-s" x="196" y="232" text-anchor="middle">iSCSI VTL</text>
  <rect class="b-o" x="236" y="212" width="118" height="60" rx="6"/>
  <text class="t" x="295" y="238" text-anchor="middle">テープ</text>
  <text class="t" x="295" y="258" text-anchor="middle">ゲートウェイ</text>
  <line class="ln" x1="354" y1="242" x2="484" y2="242" marker-end="url(#arr)"/>
  <rect class="b-g" x="486" y="212" width="206" height="60" rx="6"/>
  <text class="t" x="589" y="238" text-anchor="middle">仮想テープを S3 に保存</text>
  <text class="t-s" x="589" y="258" text-anchor="middle">Glacier 系クラスへアーカイブ</text>

  <text class="t-s" x="191" y="294" text-anchor="middle">ゲートウェイは、よく使うデータをローカルにキャッシュする</text>
</svg><figcaption>図5-6 Storage Gateway の 3 つのタイプ</figcaption></figure>
<table>
<thead><tr><th>タイプ</th><th>オンプレミス側のインターフェイス</th><th>動作</th><th>選ぶ場面</th></tr></thead>
<tbody>
<tr><th><span class="k">S3 ファイルゲートウェイ</span></th><td>NFS / SMB のファイル共有</td><td>ファイルを S3 の<strong>オブジェクトとして</strong>保存する。最近使ったデータはローカルにキャッシュされる</td><td>オンプレミスのファイル共有の保存先を S3 にする。保存したデータを AWS 側のサービスから S3 オブジェクトとして使う</td></tr>
<tr><th><span class="k">ボリュームゲートウェイ（キャッシュ型）</span></th><td><span class="k">iSCSI</span> のブロックボリューム</td><td>データ全体を S3 に置き、よく使う部分だけをローカルに保持する</td><td>オンプレミスのストレージの増設を避けたい</td></tr>
<tr><th><span class="k">ボリュームゲートウェイ（保管型）</span></th><td>iSCSI のブロックボリューム</td><td>データ全体をローカルに置き、スナップショットを非同期で S3 へバックアップする</td><td>全データへの低遅延アクセスを保ちつつ、オフサイトにバックアップしたい</td></tr>
<tr><th><span class="k">テープゲートウェイ</span></th><td>iSCSI の仮想テープライブラリ（VTL）</td><td>仮想テープを S3 に保存し、S3 Glacier Flexible Retrieval や S3 Glacier Deep Archive へアーカイブする</td><td>既存のバックアップソフトウェアと運用を変えずに、物理テープを廃止したい</td></tr>
</tbody>
</table>
<p>ボリュームゲートウェイが保存するのはブロックボリュームのデータなので、ファイル単位の S3 オブジェクトとして読むことはできません。「保存したファイルを S3 のオブジェクトとして分析に使う」のであれば、S3 ファイルゲートウェイを選びます。</p>
<div class="note"><h4>FSx ファイルゲートウェイ</h4>
<p>FSx ファイルゲートウェイは、AWS 上の FSx for Windows File Server のファイル共有に、オンプレミスから SMB で低遅延にアクセスするためのゲートウェイです。現在は新規の顧客への提供が終了しているので、役割だけ押さえておきます。</p></div>
<p>Storage Gateway は「オンプレミスから継続的に使い続ける」ための仕組みです。データを AWS へ<strong>転送・移行</strong>するためのサービス（AWS DataSync、AWS Transfer Family、AWS Snow ファミリー）は第 11 章で扱います。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>オンプレミスのアプリケーションを変えずに、NFS / SMB のファイルを S3 に保存 → S3 ファイルゲートウェイ。</li>
<li>iSCSI のブロックボリュームが必要で、ローカルの容量を減らしたい → ボリュームゲートウェイのキャッシュ型。全データをローカルに置いたままバックアップしたい → 保管型。</li>
<li>テープバックアップの運用を変えずに物理テープをなくす → テープゲートウェイ。</li>
<li>どのタイプも、よく使うデータをローカルにキャッシュして低遅延でアクセスできる。</li>
<li>継続的なハイブリッド利用は Storage Gateway、データの移行・転送は DataSync など（第 11 章）。</li>
</ul></div>
`
    },
    {
      id: 's8',
      title: 'ストレージのコスト最適化',
      html: `
<p>ストレージのコスト最適化の問題は、「アクセスパターンに合ったクラスやタイプを選ぶ」「不要なものを自動で消す」の 2 つにほぼ集約されます。ここまでの内容を、費用の観点でまとめ直します。</p>

<h3>S3: アクセスパターンからクラスを選ぶ</h3>
<table>
<thead><tr><th>アクセスパターン</th><th>選ぶもの</th></tr></thead>
<tbody>
<tr><th>頻繁にアクセスする</th><td>S3 Standard</td></tr>
<tr><th>不明、または予測できない</th><td>S3 Intelligent-Tiering（自動で階層を移動、取り出し料金なし）</td></tr>
<tr><th>時間とともに下がると分かっている</th><td>ライフサイクルルールで段階的に移行し、最後は期限切れで削除</td></tr>
<tr><th>低頻度だが即時に必要</th><td>S3 Standard-IA（再作成できるデータなら One Zone-IA）</td></tr>
<tr><th>長期保管で、取り出しに半日〜2 日かかってよい</th><td>S3 Glacier Deep Archive</td></tr>
</tbody>
</table>
<p>安いクラスへ移せば必ず得になるわけではありません。IA と Glacier 系には取り出し料金と最小保存期間があるので、頻繁に読むデータや、すぐに消すデータを置くと高くなります。</p>
<p>見落としやすい費用が 2 つあります。バージョニングを有効にしたバケットの<span class="k">非現行バージョン</span>と、<span class="k">未完了のマルチパートアップロード</span>のパートです。どちらもライフサイクルルールで自動的に削除できます。</p>

<h3>EBS: タイプとサイズを見直す</h3>
<ul>
<li>gp2 を使っているなら <span class="k">gp3 へ変更</span>します。GiB 単価が安く、Elastic Volumes で稼働中に変更できます。</li>
<li>スループット重視のシーケンシャルな処理は、SSD より安い HDD（st1、sc1）にできないかを検討します。</li>
<li>EBS は確保したサイズに課金されます。<span class="k">未アタッチのボリューム</span>や、不要になった古いスナップショットを整理します。スナップショットの世代管理は Amazon Data Lifecycle Manager で自動化します。</li>
</ul>

<h3>EFS: 使われていないファイルを安いクラスへ</h3>
<p>EFS は、ライフサイクル管理で使われていないファイルを IA や Archive へ自動的に移すだけで、アプリケーションに影響を与えずに費用を下げられます。開発環境や再作成できるデータには One Zone を検討します。</p>
<div class="point"><h4>試験のポイント</h4><ul>
<li>「最もコスト効率が高い」ストレージの問題は、まずアクセス頻度と、取り出しに許される時間を読み取る。</li>
<li>バージョニング有効のバケットの費用が増え続ける → 非現行バージョンを期限切れにするライフサイクルルール。</li>
<li>EBS の費用を下げる → gp2 から gp3 へ、未アタッチのボリュームと古いスナップショットを削除。</li>
<li>共有ファイルシステムの費用を下げる → EFS のライフサイクル管理（IA、Archive）。</li>
</ul></div>
`
    }
  ],
  refs: [
    { title: 'Amazon S3 ストレージクラスの理解と管理', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/storage-class-intro.html' },
    { title: 'S3 Glacier ストレージクラスについて', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/glacier-storage-classes.html' },
    { title: 'アーカイブの取り出しオプションについて', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/restoring-objects-retrieval-options.html' },
    { title: 'S3 Intelligent-Tiering のしくみ', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/intelligent-tiering-overview.html' },
    { title: 'オブジェクトのライフサイクルの管理', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/object-lifecycle-mgmt.html' },
    { title: 'S3 ライフサイクルを使用したオブジェクトの移行', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html' },
    { title: 'Amazon S3 でのデータ保護（耐久性）', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/DataDurability.html' },
    { title: 'S3 バージョニングによる複数バージョンの保持', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/Versioning.html' },
    { title: 'MFA 削除の設定', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/MultiFactorAuthenticationDelete.html' },
    { title: 'リージョン内およびリージョン間でのオブジェクトのレプリケーション', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/replication.html' },
    { title: 'オブジェクトロックによるオブジェクトのロック', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/object-lock.html' },
    { title: 'サーバー側の暗号化によるデータの保護', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/serv-side-encryption.html' },
    { title: 'Amazon S3 ストレージへのパブリックアクセスのブロック', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/access-control-block-public-access.html' },
    { title: 'アクセスポイントによる共有データセットへのアクセスの管理', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/access-points.html' },
    { title: '署名付き URL を使用したオブジェクトのダウンロードとアップロード', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/using-presigned-url.html' },
    { title: 'Amazon S3 イベント通知', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/EventNotifications.html' },
    { title: 'ウェブサイトエンドポイント', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/WebsiteEndpoints.html' },
    { title: 'Amazon S3 Transfer Acceleration による高速で安全なファイル転送', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/transfer-acceleration.html' },
    { title: 'マルチパートアップロードを使用したオブジェクトのアップロードとコピー', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/mpuoverview.html' },
    { title: 'リクエスタ支払いバケットの使用', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/RequesterPaysBuckets.html' },
    { title: '設計パターンのベストプラクティス: Amazon S3 のパフォーマンスの最適化', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/optimizing-performance.html' },
    { title: 'Amazon EBS ボリュームの種類', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/ebs-volume-types.html' },
    { title: 'Amazon EBS スナップショット', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/ebs-snapshots.html' },
    { title: 'Amazon Data Lifecycle Manager によるバックアップの自動化', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/snapshot-lifecycle.html' },
    { title: 'Amazon EBS 暗号化', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/ebs-encryption.html' },
    { title: 'マルチアタッチによる複数の EC2 インスタンスへの EBS ボリュームのアタッチ', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/ebs-volumes-multi.html' },
    { title: 'EC2 インスタンスのインスタンスストア（一時ブロックストレージ）', url: 'https://docs.aws.amazon.com/ja_jp/AWSEC2/latest/UserGuide/InstanceStorage.html' },
    { title: 'Amazon Elastic File System とは', url: 'https://docs.aws.amazon.com/ja_jp/efs/latest/ug/whatisefs.html' },
    { title: 'Amazon EFS の機能（ファイルシステムタイプとストレージクラス）', url: 'https://docs.aws.amazon.com/ja_jp/efs/latest/ug/features.html' },
    { title: 'Amazon EFS のストレージライフサイクルの管理', url: 'https://docs.aws.amazon.com/ja_jp/efs/latest/ug/lifecycle-management-efs.html' },
    { title: 'Amazon EFS のパフォーマンス仕様', url: 'https://docs.aws.amazon.com/ja_jp/efs/latest/ug/performance.html' },
    { title: 'Amazon EFS のマウントターゲットの管理', url: 'https://docs.aws.amazon.com/ja_jp/efs/latest/ug/accessing-fs.html' },
    { title: 'FSx for Windows File Server とは', url: 'https://docs.aws.amazon.com/ja_jp/fsx/latest/WindowsGuide/what-is.html' },
    { title: 'Amazon FSx for Lustre とは', url: 'https://docs.aws.amazon.com/ja_jp/fsx/latest/LustreGuide/what-is.html' },
    { title: 'Amazon FSx for NetApp ONTAP とは', url: 'https://docs.aws.amazon.com/ja_jp/fsx/latest/ONTAPGuide/what-is-fsx-ontap.html' },
    { title: 'Amazon FSx for OpenZFS とは', url: 'https://docs.aws.amazon.com/ja_jp/fsx/latest/OpenZFSGuide/what-is-fsx.html' },
    { title: 'Amazon S3 ファイルゲートウェイとは', url: 'https://docs.aws.amazon.com/ja_jp/filegateway/latest/files3/what-is-file-s3.html' },
    { title: 'ボリュームゲートウェイとは', url: 'https://docs.aws.amazon.com/ja_jp/storagegateway/latest/vgw/WhatIsStorageGateway.html' },
    { title: 'テープゲートウェイとは', url: 'https://docs.aws.amazon.com/ja_jp/storagegateway/latest/tgw/WhatIsStorageGateway.html' }
  ],
  questions: [
    {
      id: 'c05-q01',
      domain: 1,
      type: 'single',
      text: 'ある証券会社は、取引記録を Amazon S3 に保存しています。規制により、記録は作成から 7 年間、上書きも削除もできない状態で保管しなければなりません。この制限は、管理者権限を持つユーザーや AWS アカウントのルートユーザーに対しても例外なく適用される必要があります。この要件を満たす方法はどれですか。',
      choices: [
        'バケットで S3 オブジェクトロックを有効にし、保持期間 7 年のコンプライアンスモードを既定の保持設定にする',
        'バケットで S3 オブジェクトロックを有効にし、保持期間 7 年のガバナンスモードを既定の保持設定にする',
        'バケットのバージョニングと MFA 削除を有効にし、MFA デバイスを社内の金庫で保管する',
        'すべてのプリンシパルに対してオブジェクトの削除を拒否するバケットポリシーを設定する'
      ],
      answer: [0],
      explanation: '決め手は「ルートユーザーを含め誰も削除できない」ことです。オブジェクトロックのコンプライアンスモードでは、保持期間中はどのユーザーもオブジェクトバージョンを上書き・削除できず、保持期間の短縮やモードの変更もできません。',
      choiceNotes: [
        '正解。コンプライアンスモードで保護されたオブジェクトバージョンは、保持期間が終わるまで、ルートユーザーを含むどのユーザーも上書き・削除できません。',
        'ガバナンスモードでは、特別な権限を与えられたユーザーが保持設定を解除して削除できます。管理者にも例外を認めないという要件を満たしません。',
        'MFA 削除は完全な削除に追加の認証を求める機能です。MFA デバイスを使えるルートユーザーは削除できるので、例外なく禁止することにはなりません。',
        'バケットポリシーは、権限を持つ管理者やルートユーザーが変更・削除できます。7 年間の保持を強制する仕組みにはなりません。'
      ],
      ref: { title: 'オブジェクトロックによるオブジェクトのロック', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/object-lock.html' }
    },
    {
      id: 'c05-q02',
      domain: 1,
      type: 'multi',
      text: 'ある法律事務所は、契約書を非公開の Amazon S3 バケットに保存しています。セキュリティ部門は、保管時の暗号化に使う鍵のアクセス権を自社で制御し、誰がいつ鍵を使ったかを監査できることを求めています。また、AWS の認証情報を持たない外部の監査人に、特定の契約書だけを 24 時間に限ってダウンロードさせる必要があります。運用負荷を最小にして両方の要件を満たすには、どの組み合わせが適切ですか。（2つ選択）',
      choices: [
        'バケットの既定の暗号化を、AWS KMS のカスタマーマネージドキーを使う SSE-KMS に設定する',
        'バケットの既定の暗号化を SSE-S3 のままにして、S3 が管理する鍵で暗号化する',
        'SSE-C を有効にし、アプリケーションがリクエストごとに暗号化キーを送信するように変更する',
        '対象のオブジェクトについて、有効期限を 24 時間にした署名付き URL を生成して監査人に渡す',
        '対象のオブジェクトを公開読み取り可能にし、24 時間後に手動で非公開に戻す',
        '監査人ごとに IAM ユーザーとアクセスキーを作成し、24 時間後に手動で削除する'
      ],
      answer: [0, 3],
      explanation: '鍵のアクセス権の制御と使用の監査が必要なら SSE-KMS（カスタマーマネージドキー）を選びます。認証情報を持たない相手に、特定のオブジェクトを期限付きで渡すには署名付き URL が最も手間がかかりません。',
      choiceNotes: [
        '正解。カスタマーマネージドキーは鍵ポリシーで利用者を制御でき、鍵の使用は AWS CloudTrail に記録されるので監査できます。',
        'SSE-S3 でも暗号化はされますが、鍵は S3 が管理するので、鍵のアクセス権を自社で制御したり、鍵の使用を個別に監査したりできません。',
        'SSE-C は鍵の保管・受け渡し・紛失対策をすべて自社で行う必要があり、運用負荷が大きくなります。AWS KMS による鍵の使用の監査もできません。',
        '正解。署名付き URL は、バケットを公開せずに、特定のオブジェクトへの期限付きのアクセスを認証情報を持たない相手に与えられます。',
        '公開している間は URL を知る誰もが契約書を読めてしまいます。戻し忘れの危険もあり、機密文書の共有方法として不適切です。',
        '技術的には可能ですが、ユーザーとアクセスキーの作成・配布・削除の手間がかかり、長期の認証情報を社外に渡すことにもなります。'
      ],
      ref: { title: '署名付き URL を使用したオブジェクトのダウンロードとアップロード', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/using-presigned-url.html' }
    },
    {
      id: 'c05-q03',
      domain: 2,
      type: 'single',
      text: 'ある製薬会社は、研究データを東京リージョンの Amazon S3 バケット（S3 Standard）に保存しています。新しい社内規程により、データの複製を地理的に離れた別の AWS リージョンにも保管し、新しく書き込まれたオブジェクトは人手を介さずに複製されることが求められました。運用負荷が最も小さい解決策はどれですか。',
      choices: [
        '別のリージョンにバケットを作成し、両方のバケットでバージョニングを有効にして、クロスリージョンレプリケーションを設定する',
        '東京リージョンに 2 つ目のバケットを作成し、両方のバケットでバージョニングを有効にして、同一リージョンレプリケーションを設定する',
        '追加の構成は行わず、S3 Standard が複数のアベイラビリティーゾーンにデータを保存する仕組みに任せる',
        '別のリージョンにバケットを作成し、EC2 インスタンスで 1 時間ごとに同期コマンドを実行してオブジェクトをコピーする'
      ],
      answer: [0],
      explanation: '別のリージョンへの自動的な複製が要件なので、クロスリージョンレプリケーション（CRR）を使います。レプリケーションには、複製元と複製先の両方のバケットでバージョニングが必要です。',
      choiceNotes: [
        '正解。CRR は、新しく書き込まれたオブジェクトを別のリージョンのバケットへ非同期で自動的に複製します。サーバーやスクリプトの運用は不要です。',
        '同一リージョンレプリケーションの複製先は同じリージョン内です。別のリージョンに保管するという規程を満たしません。',
        'S3 Standard は 3 つ以上のアベイラビリティーゾーンに保存しますが、すべて同じリージョン内です。別のリージョンに複製は作られません。',
        '複製はできますが、インスタンスとスクリプトの運用・監視が必要になります。書き込みのたびに自動で複製される CRR より運用負荷が大きくなります。'
      ],
      ref: { title: 'リージョン内およびリージョン間でのオブジェクトのレプリケーション', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/replication.html' }
    },
    {
      id: 'c05-q04',
      domain: 2,
      type: 'single',
      text: 'ある企業のコンテンツ管理システムは、1 台の Linux の Amazon EC2 インスタンスで動いており、アップロードされた画像を EBS ボリュームに保存しています。可用性を高めるため、複数のアベイラビリティーゾーンにまたがる Auto Scaling グループへ移行することになりました。すべてのインスタンスが同じ画像ファイルを通常のファイルシステムとして読み書きできる必要があり、アプリケーションのコードは変更できません。最も適切なストレージはどれですか。',
      choices: [
        'Amazon EFS のリージョナルファイルシステムを作成し、各アベイラビリティーゾーンのマウントターゲットを通じて全インスタンスからマウントする',
        'マルチアタッチを有効にした io2 の EBS ボリュームを作成し、すべてのインスタンスにアタッチする',
        '各インスタンスのインスタンスストアに画像を保存し、インスタンス間で定期的にファイルを同期する',
        'Amazon S3 バケットに画像を保存し、アプリケーションが S3 の API で読み書きするようにする'
      ],
      answer: [0],
      explanation: '複数のアベイラビリティーゾーンにある複数の Linux インスタンスから、同じファイルをファイルシステムとして共有する要件には Amazon EFS が合います。NFS でマウントするだけなので、アプリケーションの変更は不要です。',
      choiceNotes: [
        '正解。EFS のリージョナルファイルシステムはデータを複数のアベイラビリティーゾーンに冗長に保存し、各ゾーンのマウントターゲットを通じて多数のインスタンスから同時にマウントできます。',
        'マルチアタッチは同じアベイラビリティーゾーン内のインスタンスに限られます。また、クラスタ対応のファイルシステムが必要で、通常のファイルシステムのままでは使えません。',
        'インスタンスストアは一時的なストレージで、インスタンスの停止や終了でデータが失われます。同期の仕組みも自分で作る必要があります。',
        'S3 はオブジェクトストレージです。この選択肢のように S3 の API で読み書きするには、コードを書き換える必要があり、要件に反します。'
      ],
      ref: { title: 'Amazon Elastic File System とは', url: 'https://docs.aws.amazon.com/ja_jp/efs/latest/ug/whatisefs.html' }
    },
    {
      id: 'c05-q05',
      domain: 2,
      type: 'single',
      text: 'ある企業は、本番環境にある約 200 個の Amazon EBS ボリュームのスナップショットを、担当者が毎日手作業で作成しています。作成漏れが起きており、古いスナップショットも削除されずに残っています。今後は、Backup というタグが付いたボリュームのスナップショットを毎日自動で作成し、14 日を過ぎたものを自動で削除し、災害対策として別のリージョンにもコピーしたいと考えています。運用負荷が最も小さい方法はどれですか。',
      choices: [
        'Amazon Data Lifecycle Manager で、タグを対象とするスナップショットのポリシーを作成し、保持期間とクロスリージョンコピーを設定する',
        'スケジュールで起動する AWS Lambda 関数を自作し、スナップショットの作成・コピー・削除をコードで実装する',
        '各ボリュームでマルチアタッチを有効にし、別のリージョンのインスタンスにもアタッチしてデータを保持する',
        'S3 ライフサイクルルールを設定し、スナップショットを 14 日後に期限切れにして別のリージョンへ複製する'
      ],
      answer: [0],
      explanation: 'EBS スナップショットの作成・保持・削除の自動化は、Amazon Data Lifecycle Manager の役割です。タグで対象を指定でき、別のリージョンへのコピーもポリシーに含められるので、コードを書く必要がありません。',
      choiceNotes: [
        '正解。Data Lifecycle Manager は、タグの付いたボリュームのスナップショットを定期的に作成し、保持期間を過ぎたものを削除し、別のリージョンへコピーするところまで自動化できます。',
        '実現はできますが、コードの開発・保守、失敗時の再試行や監視を自分で行う必要があり、運用負荷が大きくなります。',
        'マルチアタッチは同じアベイラビリティーゾーンのインスタンスに同時にアタッチする機能です。別のリージョンにはアタッチできず、バックアップにもなりません。',
        'スナップショットは S3 に保存されますが、利用者の S3 バケットからは見えず、S3 のライフサイクルルールやレプリケーションの対象にはできません。'
      ],
      ref: { title: 'Amazon Data Lifecycle Manager によるバックアップの自動化', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/snapshot-lifecycle.html' }
    },
    {
      id: 'c05-q06',
      domain: 3,
      type: 'single',
      text: 'ある金融機関は、Nitro ベースの Amazon EC2 インスタンス上で基幹のリレーショナルデータベースを運用します。ストレージには、1 つのボリュームで 150,000 IOPS を安定して出せること、サブミリ秒の遅延、99.999% のボリューム耐久性が求められています。データは、インスタンスを停止しても保持されなければなりません。どのストレージを選ぶべきですか。',
      choices: [
        'プロビジョンド IOPS SSD（io2 Block Express）の EBS ボリュームを使う',
        '汎用 SSD（gp3）の EBS ボリュームに、上限まで IOPS を追加して使う',
        'スループット最適化 HDD（st1）の EBS ボリュームを使う',
        'NVMe SSD のインスタンスストアボリュームを使う'
      ],
      answer: [0],
      explanation: '150,000 IOPS、サブミリ秒の遅延、99.999% の耐久性をすべて満たす EBS ボリュームは io2 Block Express です。最大 256,000 IOPS までプロビジョニングでき、基幹データベース向けに設計されています。',
      choiceNotes: [
        '正解。io2 Block Express は最大 256,000 IOPS、サブミリ秒の遅延、99.999% の耐久性を持ち、データはインスタンスの停止後も保持されます。',
        'gp3 の最大は 80,000 IOPS で、要求される 150,000 IOPS に届きません。耐久性も 99.8〜99.9% です。',
        'st1 は大きなシーケンシャル I/O のスループットに最適化された HDD で、最大 500 IOPS です。ランダム I/O が中心のデータベースには向きません。',
        'インスタンスストアは高い I/O 性能を持ちますが、インスタンスを停止するとデータが失われるので、データを保持する要件を満たしません。'
      ],
      ref: { title: 'Amazon EBS ボリュームの種類', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/ebs-volume-types.html' }
    },
    {
      id: 'c05-q07',
      domain: 3,
      type: 'single',
      text: 'ある研究機関は、Amazon S3 に保存された数百 TB のゲノムデータを、数百台の Linux の Amazon EC2 インスタンスで並列に解析します。解析ソフトウェアは POSIX 準拠の共有ファイルシステムを前提としており、サブミリ秒の遅延と非常に高いスループットが必要です。解析結果は S3 に書き戻します。運用負荷を抑えて要件を満たすストレージはどれですか。',
      choices: [
        'S3 バケットをデータリポジトリとしてリンクした Amazon FSx for Lustre ファイルシステムを使う',
        'Amazon EFS のファイルシステムを作成し、解析の前に S3 から全データをコピーするスクリプトを実行する',
        'Amazon FSx for Windows File Server のマルチ AZ ファイルシステムを作成して、全インスタンスからマウントする',
        '各インスタンスに gp3 の EBS ボリュームをアタッチし、起動時に S3 から必要なデータをダウンロードする'
      ],
      answer: [0],
      explanation: 'HPC のような並列処理で、サブミリ秒の遅延と高スループットを持つ POSIX 準拠の共有ファイルシステムが必要な場合は FSx for Lustre を選びます。S3 バケットとリンクでき、オブジェクトをファイルとして読み、結果を S3 に書き戻せます。',
      choiceNotes: [
        '正解。FSx for Lustre は高性能な並列ファイルシステムで、リンクした S3 バケットのオブジェクトをファイルとして扱い、結果を S3 へエクスポートできます。',
        'EFS は共有ファイルシステムですが、この方法では S3 との間でデータをコピーする仕組みを自分で作って運用する必要があります。HPC 向けの性能も FSx for Lustre に及びません。',
        'FSx for Windows File Server は SMB でアクセスする Windows 向けのファイルシステムです。Linux の HPC ワークロード向けではありません。',
        'EBS ボリュームはインスタンスごとに別々で、共有ファイルシステムになりません。数百台それぞれにデータをダウンロードする時間と容量も無駄になります。'
      ],
      ref: { title: 'Amazon FSx for Lustre とは', url: 'https://docs.aws.amazon.com/ja_jp/fsx/latest/LustreGuide/what-is.html' }
    },
    {
      id: 'c05-q08',
      domain: 3,
      type: 'single',
      text: 'ある企業は、オンプレミスの Windows ファイルサーバーを AWS に移行します。利用者は Windows の業務アプリケーションから SMB で共有フォルダにアクセスしており、アクセス権は社内の Active Directory のユーザーとグループで管理しています。移行後も同じ方法で認証とアクセス制御を行い、アベイラビリティーゾーンの障害時にも自動的に継続できる必要があります。運用負荷が最も小さい解決策はどれですか。',
      choices: [
        'Active Directory に参加させた Amazon FSx for Windows File Server のマルチ AZ ファイルシステムを作成する',
        'Amazon EFS のリージョナルファイルシステムを作成し、Windows のインスタンスからマウントする',
        'Amazon FSx for Lustre の永続ファイルシステムを作成し、Windows のクライアントから接続する',
        '2 つのアベイラビリティーゾーンの EC2 インスタンスに Windows ファイルサーバーを構築し、相互に複製する'
      ],
      answer: [0],
      explanation: 'SMB、Windows ネイティブのアクセス権、Active Directory による認証という要件は、FSx for Windows File Server の用途そのものです。マルチ AZ 配置にすると、別のアベイラビリティーゾーンのスタンバイへ自動でフェイルオーバーします。',
      choiceNotes: [
        '正解。FSx for Windows File Server はフルマネージドの Windows ファイルサーバーで、SMB と Active Directory に対応し、マルチ AZ 配置で自動フェイルオーバーします。',
        'EFS は NFS でアクセスする Linux 向けのファイルシステムで、Windows インスタンスでは使えません。SMB や Active Directory によるアクセス権管理にも対応しません。',
        'FSx for Lustre は Linux の HPC ワークロード向けの並列ファイルシステムです。SMB による Windows のファイル共有の代わりにはなりません。',
        '要件は満たせますが、OS のパッチ適用、複製の構成、フェイルオーバーの仕組みを自分で運用する必要があり、運用負荷が最も大きくなります。'
      ],
      ref: { title: 'FSx for Windows File Server とは', url: 'https://docs.aws.amazon.com/ja_jp/fsx/latest/WindowsGuide/what-is.html' }
    },
    {
      id: 'c05-q09',
      domain: 3,
      type: 'multi',
      text: 'ある動画制作会社は、世界各地の拠点から、1 本あたり最大 4 GB の動画ファイルを東京リージョンの 1 つの Amazon S3 バケットへアップロードしています。欧州や南米の拠点ではアップロードに非常に時間がかかり、回線が一時的に切れると最初からやり直しになっています。バケットを 1 つに保ったままアップロードを高速化し、中断しても続きから再開できるようにするには、どの対策を組み合わせればよいですか。（2つ選択）',
      choices: [
        'バケットで S3 Transfer Acceleration を有効にし、高速化用のエンドポイントへアップロードする',
        'マルチパートアップロードを使い、パートを並列に送信して、失敗したパートだけを再送する',
        'バケットでリクエスタ支払いを有効にし、各拠点のアカウントからアップロードする',
        'アップロード時のストレージクラスを S3 One Zone-IA に指定して書き込みを軽くする',
        'オブジェクトキーの先頭にハッシュ値を付けて、プレフィックスを分散させる'
      ],
      answer: [0, 1],
      explanation: '遠い地域からの転送が遅い問題には Transfer Acceleration、大きなファイルの並列送信と中断からの再開にはマルチパートアップロードが対応します。2 つは併用できます。',
      choiceNotes: [
        '正解。Transfer Acceleration は最寄りのエッジロケーションでデータを受け取り、AWS の最適化された経路でバケットへ運ぶので、遠距離のアップロードが速くなります。',
        '正解。マルチパートアップロードはパートを並列に送れるのでスループットが上がり、回線が切れても失敗したパートだけを再送すれば済みます。',
        'リクエスタ支払いは、料金を誰が負担するかを変える設定です。転送の速度や再開のしやすさには影響しません。',
        'ストレージクラスは保存先の冗長性と料金を決めるもので、アップロードの速度は変わりません。One Zone-IA はデータを 1 つのアベイラビリティーゾーンにしか保存しません。',
        'プレフィックスの分散は、毎秒のリクエスト数が非常に多いときの対策です。少数の大きなファイルを遠距離から送る場合の転送速度は改善しません。'
      ],
      ref: { title: 'Amazon S3 Transfer Acceleration による高速で安全なファイル転送', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/transfer-acceleration.html' }
    },
    {
      id: 'c05-q10',
      domain: 3,
      type: 'single',
      text: 'ある製造業の企業では、工場内のアプリケーションが NFS でファイルサーバーに検査画像を書き込んでいます。ファイルサーバーの容量が不足してきたため、データを AWS に保存することにしました。工場のアプリケーションは変更できず、最近書き込んだファイルには工場内から低遅延でアクセスする必要があります。また、AWS 上の分析処理が、保存された画像を Amazon S3 のオブジェクトとして直接読み取れなければなりません。最も適切な解決策はどれですか。',
      choices: [
        '工場に S3 ファイルゲートウェイを配置し、S3 バケットを保存先とする NFS ファイル共有をアプリケーションに提供する',
        '工場にキャッシュ型のボリュームゲートウェイを配置し、iSCSI ボリュームをファイルサーバーのディスクとして接続する',
        '工場にテープゲートウェイを配置し、検査画像を仮想テープにバックアップしてアーカイブする',
        '工場のアプリケーションを改修し、検査画像を S3 の API で直接アップロードするようにする'
      ],
      answer: [0],
      explanation: 'NFS のまま書き込めること、ローカルキャッシュによる低遅延、そして保存したファイルが S3 のオブジェクトとして使えること、の 3 つを満たすのは S3 ファイルゲートウェイです。',
      choiceNotes: [
        '正解。S3 ファイルゲートウェイは NFS や SMB のファイル共有を提供し、ファイルを S3 のオブジェクトとして保存します。最近使ったデータはローカルにキャッシュされます。',
        'ボリュームゲートウェイが S3 に保存するのはブロックボリュームのデータです。個々の画像を S3 のオブジェクトとして分析処理から読み取ることはできません。',
        'テープゲートウェイはバックアップソフトウェア向けの仮想テープライブラリです。アプリケーションが NFS で書き込む用途にも、オブジェクトとしての利用にも合いません。',
        'S3 のオブジェクトにはなりますが、アプリケーションを変更できないという制約に反します。工場内からの低遅延アクセスのためのキャッシュもありません。'
      ],
      ref: { title: 'Amazon S3 ファイルゲートウェイとは', url: 'https://docs.aws.amazon.com/ja_jp/filegateway/latest/files3/what-is-file-s3.html' }
    },
    {
      id: 'c05-q11',
      domain: 4,
      type: 'single',
      text: 'ある企業は、アプリケーションのログファイル（1 ファイルあたり数 MB）を Amazon S3 に保存しています。ログは作成から 30 日間は頻繁に分析されます。31 日目から 90 日目までは月に 1〜2 回の調査で参照され、その際はすぐに読み取れる必要があります。91 日目以降は監査のために保管しますが、参照はほとんどなく、取り出しに 2 日かかっても問題ありません。作成から 7 年を過ぎたログは不要です。最もコスト効率の高い方法はどれですか。',
      choices: [
        'ライフサイクルルールで、30 日後に S3 Standard-IA、90 日後に S3 Glacier Deep Archive へ移行し、7 年後に期限切れにする',
        'ライフサイクルルールで、30 日後に S3 Standard-IA、90 日後に S3 Glacier Flexible Retrieval へ移行し、7 年後に期限切れにする',
        'ライフサイクルルールで、30 日後に S3 Glacier Deep Archive へ移行し、7 年後に期限切れにする',
        'すべてのログを S3 Standard に保存し、7 年後に期限切れにするライフサイクルルールだけを設定する'
      ],
      answer: [0],
      explanation: 'アクセス頻度が時間とともに下がると分かっているので、ライフサイクルルールで段階的に移行します。即時の読み取りが必要な期間は Standard-IA、取り出しに 2 日かけてよい長期保管は最も安い Glacier Deep Archive が適しています。',
      choiceNotes: [
        '正解。31〜90 日目はミリ秒で読める Standard-IA、それ以降は保存料金が最も安い Deep Archive に置き、7 年後に自動で削除します。各期間の要件を満たす最も安い組み合わせです。',
        '要件は満たしますが、Glacier Flexible Retrieval は Deep Archive より保存料金が高くなります。取り出しに 2 日かけてよいので、数時間で取り出せる必要はありません。',
        'Deep Archive のオブジェクトは復元が必要で、標準の取り出しでも 12 時間以内という時間がかかります。31〜90 日目の「すぐに読み取れる」という要件を満たしません。',
        '要件は満たしますが、ほとんど読まれないログを 7 年間ずっと最も高い Standard に置くことになり、コスト効率が最も悪くなります。'
      ],
      ref: { title: 'S3 ライフサイクルを使用したオブジェクトの移行', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/lifecycle-transition-general-considerations.html' }
    },
    {
      id: 'c05-q12',
      domain: 4,
      type: 'single',
      text: 'ある写真共有サービスは、ユーザーがアップロードした画像（1 枚あたり数 MB）を S3 Standard に保存しています。ほとんどの画像は数週間でアクセスされなくなりますが、一部は突然話題になって再び頻繁に読まれるようになり、どの画像がそうなるかは予測できません。すべての画像は、いつでもミリ秒単位で取得できる必要があります。運用の手間をかけずにストレージコストを最適化する方法はどれですか。',
      choices: [
        '画像を S3 Intelligent-Tiering に保存し、アクセス状況に応じて階層を自動的に移動させる',
        'ライフサイクルルールで、作成から 30 日後に画像を S3 Standard-IA へ移行する',
        'ライフサイクルルールで、作成から 30 日後に画像を S3 Glacier Flexible Retrieval へ移行する',
        'アクセスログを毎週分析し、読まれなくなった画像を S3 One Zone-IA へ手作業で移動する'
      ],
      answer: [0],
      explanation: 'アクセスパターンが予測できず、変化するデータには S3 Intelligent-Tiering が適しています。アクセスのないオブジェクトは自動で安い階層へ移り、再びアクセスされると高頻度の階層に戻ります。取り出し料金はかかりません。',
      choiceNotes: [
        '正解。Intelligent-Tiering はオブジェクトごとにアクセスを監視して階層を自動で移動し、どの階層でもミリ秒で読めます。運用作業は不要です。',
        '再び頻繁に読まれるようになった画像にも取り出し料金がかかり続け、ライフサイクルでは Standard に戻せません。予測できないアクセスには向きません。',
        'Glacier Flexible Retrieval のオブジェクトは、読む前に復元が必要で数分から数時間かかります。いつでもミリ秒で取得するという要件を満たしません。',
        '毎週の分析と手作業での移動が必要で、運用の手間をかけないという要件に反します。One Zone-IA は 1 つのアベイラビリティーゾーンにしか保存しません。'
      ],
      ref: { title: 'S3 Intelligent-Tiering のしくみ', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/intelligent-tiering-overview.html' }
    },
    {
      id: 'c05-q13',
      domain: 4,
      type: 'single',
      text: 'あるメディア企業は、Amazon EC2 インスタンス上でログの集計バッチを 1 日中連続して実行しています。データ用に 16 TiB の EBS ボリュームが 1 つ必要で、I/O のほとんどは大きなシーケンシャル読み書きです。300 MiB/s 以上のスループットを継続して出せる必要がありますが、高い IOPS は必要ありません。このボリュームはブートボリュームとしては使いません。要件を満たす最も低コストのボリュームタイプはどれですか。',
      choices: [
        'スループット最適化 HDD（st1）',
        'コールド HDD（sc1）',
        '汎用 SSD（gp3）',
        'プロビジョンド IOPS SSD（io2 Block Express）'
      ],
      answer: [0],
      explanation: '頻繁にアクセスする大きなシーケンシャル I/O で、IOPS よりスループットが重要なワークロードには、SSD より安い st1 が適しています。st1 は最大 500 MiB/s のスループットを出せます。',
      choiceNotes: [
        '正解。st1 は、ログ処理やデータウェアハウスのようなスループット重視のシーケンシャルな処理向けの低コストな HDD で、最大 500 MiB/s に対応します。',
        'sc1 は最も安いボリュームですが、アクセス頻度の低いデータ向けで、最大スループットは 250 MiB/s です。300 MiB/s 以上を継続して出す要件を満たしません。',
        'gp3 でも性能は満たせますが、HDD の st1 より容量あたりの料金が高くなります。高い IOPS が不要なこの処理では割高です。',
        'io2 Block Express は高い IOPS と低遅延を必要とする基幹データベース向けで、この中で最も高価です。IOPS が不要な処理には過剰です。'
      ],
      ref: { title: 'Amazon EBS ボリュームの種類', url: 'https://docs.aws.amazon.com/ja_jp/ebs/latest/userguide/ebs-volume-types.html' }
    },
    {
      id: 'c05-q14',
      domain: 4,
      type: 'single',
      text: 'ある研究機関は、数百 TB の気象観測データを Amazon S3 バケットに保存し、AWS アカウントを持つ世界中の大学や企業に提供しています。利用者によるダウンロードが増え、データ転送とリクエストの料金が研究機関の予算を圧迫するようになりました。研究機関は保存料金だけを負担し、ダウンロードにかかる料金は利用する側に負担させたいと考えています。どの方法が要件を満たしますか。',
      choices: [
        'バケットでリクエスタ支払いを有効にし、利用者には自分の AWS アカウントで認証したリクエストでアクセスしてもらう',
        '利用者ごとに署名付き URL を発行し、その URL からデータをダウンロードしてもらう',
        'バケットの前段に Amazon CloudFront ディストリビューションを配置し、そこからデータを配信する',
        'データを S3 Glacier Deep Archive へ移行し、利用者には復元を依頼してからダウンロードしてもらう'
      ],
      answer: [0],
      explanation: 'リクエスタ支払いを有効にしたバケットでは、リクエストとデータのダウンロードの料金をアクセスした側が支払い、バケットの所有者は保存料金だけを負担します。請求先を特定するため、リクエストには認証が必要です。',
      choiceNotes: [
        '正解。リクエスタ支払いバケットでは、認証されたリクエストを行った利用者のアカウントに、リクエストとデータ転送の料金が請求されます。',
        '署名付き URL は URL を生成した側の権限でアクセスする仕組みで、料金はバケットの所有者である研究機関に請求されたままです。',
        'CloudFront を置いても、配信にかかる料金は研究機関のアカウントに請求されます。利用者に負担を移すことにはなりません。',
        '保存料金は下がりますが、取り出しとデータ転送の料金を利用者に負担させる仕組みではありません。データをすぐに利用することもできなくなります。'
      ],
      ref: { title: 'リクエスタ支払いバケットの使用', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/RequesterPaysBuckets.html' }
    },
    {
      id: 'c05-q15',
      domain: 4,
      type: 'multi',
      text: 'ある企業の Amazon S3 バケットは、誤削除に備えてバージョニングを有効にしています。請求を調べたところ、頻繁に上書きされるファイルの古いバージョンが大量に残っていることと、途中で失敗した大容量アップロードのパートが残っていることが、保存料金を押し上げていると分かりました。直近 30 日分の旧バージョンは復旧用に残す必要があります。誤削除への備えを維持したままコストを下げるには、どの設定を行えばよいですか。（2つ選択）',
      choices: [
        'ライフサイクルルールで、非現行になってから 30 日を過ぎたオブジェクトバージョンを期限切れにする',
        'ライフサイクルルールで、開始から一定の日数が過ぎた未完了のマルチパートアップロードを中止する',
        'バケットのバージョニングを停止して、新しいバージョンが作られないようにする',
        'バケットで MFA 削除を有効にして、バージョンの削除に追加の認証を求める',
        'バケットで S3 Transfer Acceleration を有効にして、アップロードの失敗を減らす'
      ],
      answer: [0, 1],
      explanation: 'バージョニングを有効にしたバケットでは、非現行バージョンと未完了のマルチパートアップロードのパートが課金され続けます。どちらもライフサイクルルールで自動的に削除でき、バージョニングによる保護は維持されます。',
      choiceNotes: [
        '正解。非現行バージョンを対象にした有効期限アクションで、30 日より古い旧バージョンだけを自動的に削除できます。直近 30 日分は復旧用に残ります。',
        '正解。未完了のマルチパートアップロードを中止するルールを設定すると、残っているパートが削除され、その分の保存料金がなくなります。',
        '停止しても既存の旧バージョンは残るので料金は下がりません。以後の上書きや削除から復旧できなくなり、誤削除への備えも失われます。',
        'MFA 削除は意図しない完全削除を防ぐセキュリティ機能で、保存料金は下がりません。',
        'Transfer Acceleration は遠距離の転送を速くする機能で、追加の料金がかかります。すでに残っているパートや旧バージョンは削除されません。'
      ],
      ref: { title: 'オブジェクトのライフサイクルの管理', url: 'https://docs.aws.amazon.com/ja_jp/AmazonS3/latest/userguide/object-lifecycle-mgmt.html' }
    }
  ]
});
