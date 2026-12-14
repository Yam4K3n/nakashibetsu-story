# 中標津浦島物語 — 公式サイト

GitHub Pages で公開する静的サイトです（HTML / CSS / JavaScript のみ。ビルド不要）。

## フォルダ構成

```
index.html            トップページ（構造・SEO・OGP）
check.html            公開前チェック（公開URLで開くと設定を自動確認。検索結果には出ません）
MEDIA-GUIDE.md        写真・動画の差し替えガイド（初心者向け）
PUBLISH-CHECKLIST.md  公開前に用意するもののチェックリスト
DEVICE-CHECK.md       動作確認の結果と、実機での確認手順
PHOTO-CREDITS.md      第三者の写真の出典・ライセンス・加工内容の記録（写真を差し替えるときは更新）
tools/                写真の色調をそろえて書き出す道具（photo_grade.py。サイトの表示には不要）
404.html              見つからないページ
robots.txt / sitemap.xml
assets/
  css/style.css       デザイン
  js/data.js          ★ エピソード・スポット・SNS・写真/動画の設定（普段はここだけ編集）
  js/main.js          動作（通常は編集不要）
  img/                写真（ogp.jpg / favicon.svg / apple-touch-icon.png を含む）
    episodes/         エピソードのポスター写真（例: ep-01.jpg）
    places/           スポットの写真（例: kaiyodai.jpg）
    media/            PROLOGUE・ABOUT の写真
  video/              ファーストビューの動画（例: hero.mp4）
※ 各フォルダの README.txt に、推奨サイズとファイル名のルールを書いています。
```

## 公開URL

公開URLは **`https://yam4k3n.github.io/nakashibetsu-story/`**（GitHub: `yam4k3n/nakashibetsu-story`）に設定済みです。
公開後に **`https://yam4k3n.github.io/nakashibetsu-story/check.html`** を開くと、URL設定が一致しているかを自動で確認できます。
将来リポジトリ名を変えた場合は、次のファイルの URL を置き換えてください（check.html が正しいURLを表示します）。

- `index.html`（canonical / og:url / og:image / twitter:image / JSON-LD）
- `404.html`
- `robots.txt` と `sitemap.xml`

## エピソードを追加する（assets/js/data.js）

`episodes` の末尾に1件追加します。古い順に並べると、サイトでは新しい順に表示されます。

```js
{
  id: "ep-04", no: "04",
  title: "（エピソード名）", titleEn: "（英語タイトル）",
  category: "MEET", categoryJa: "人に会う",   // RETURN / FIND / MEET / ASK など
  copy: "（メインコピー。「」は不要）",
  lead: "（2〜3行の紹介文）",
  image: "assets/img/ep-04.jpg",              // ポスター写真（縦長がおすすめ）
  scene: "road",                              // 写真が無い間の仮ビジュアル
  tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/...",  // 投稿URL
  instagram: "https://www.instagram.com/p/...",
  published: "2026-11-01",
  places: ["spot-id"]                         // 登場スポットの id
}
```

- `copy`（メインコピー）は詳細画面・トップのカード・全話一覧に「」付きで表示されます。空欄なら表示しません。
- `tiktok` / `instagram` にはその回の**個別投稿URL**を入れます（空欄の間はアカウントページが開きます）。公開後に check.html を開くと、URLの形式・重複・話数順を自動で確認できます。
- `places` にスポットの id を書くと、エピソード ⇔ スポットが自動で相互リンクされます。
- エピソード詳細は `index.html#ep-04` のURLで直接開けます（SNSのプロフィールリンクなどに使えます）。
- トップページには最新の **4本** だけが表示されます（`homeEpisodes` で変更可）。全話は「すべてのエピソードを見る」（`index.html#episodes`）から、カテゴリ別に見られます。何十本に増えてもトップページの長さは変わりません。

## 番外編（SPECIAL EPISODE）を追加する

`episodes` の末尾に、`special: true` を付けて追加します。番外編は話数に数えず、「SPECIAL」と表示されます（ポスター左上は「SP」、くすんだ金の SPECIAL ラベル付き）。

```js
{
  id: "sp-xxxx", no: "SP", special: true,
  title: "（タイトル）", titleEn: "（英語タイトル）",
  category: "SPECIAL", categoryJa: "番外編",
  copy: "…", lead: "…\n…",
  image: "assets/img/episodes/sp-xxxx.webp", imageAlt: "…", imageKeep: [],
  scene: "snow",
  tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/...",
  instagram: null,          // 投稿がない場合は null（ボタンを表示しない）
  related: ["ep-03"],       // 関連エピソード（関連先の回にも自動でリンクが付きます）
  places: ["kaiyodai"]      // 既存のスポットに紐づける（新しいピンは増えません）
}
```

- トップの最新4作品には番外編も新しい順に入ります。LATEST ラベルは通常回の最新話に付きます。
- 前後の回への移動（PREV／NEXT）は通常回どうしで、番外編は「関連エピソード」でつながります。
- マップの順路（点線）は通常回だけで結びます。

## 季節のお知らせ（期限付き）

スポットに `seasonal` を書くと、期間中だけ「所在地」などの下にお知らせを表示し、期限を過ぎると自動で表示されなくなります。

```js
seasonal: [{ text: "（お知らせ）", url: "（公式のお知らせのURL）", label: "中標津町のお知らせ", from: "2026-11-02", until: "2027-04-30" }]
```

## スポットを追加する

`places` に追加します。**確認できていない情報は `null` のまま**にしてください。未入力の項目は画面に表示されず、確認できた情報だけが並びます。所在地（`address`）のすぐ下には「Googleマップで開く」が自動で付きます（`mapQuery` の語句で検索）。

| 項目 | 内容 |
|---|---|
| `address` / `hours` / `closed` / `price` | 所在地・営業時間・定休日・料金 |
| `access` / `parking` / `phone` | アクセス・駐車場・電話番号 |
| `official` / `sns` | 公式サイト・公式SNSのURL（`officialLabel` / `snsLabel` で表示名を変更可） |
| `ref` | 参考にした情報源のURL（サイトには表示しません） |
| `checkedAt` | 情報を確認した日（例: `"2026-11-01"`）。「◯時点の情報」と表示 |
| `mapQuery` | Googleマップで検索する語句（施設名など） |
| `lat`, `lng` | 確認済みの座標。入れるとGoogleマップでその地点が開きます |
| `schematic` | サイト内の概略図での表示位置 `[横%, 縦%]`（演出用で、実際の位置ではありません） |
| `desc` | スポットの紹介文（エピソードの紹介文とは別）。`\n` で段落を区切ると、スポット詳細では段落ごとに表示、一覧カードとマップのパネルでは1段落目を表示 |
| `season` | 開園期間（公園など）。公園全体の期間を書き、個別施設・遊具の利用期間とは分けてください |
| `notice` | 所在地などの下に出す短い案内（例：「施設の利用状況は、訪問前に公式情報をご確認ください。」） |
| `cat` | `FOOD` / `NATURE` / `CULTURE` / `ACTIVITY` / `LOCAL`（スポットが1件もないカテゴリは、PLACES の絞り込みボタンに表示されません。そのカテゴリのスポットを追加すると自動で表示されます） |

スポット詳細は `index.html#spot-（id）` で直接開けます。

## 写真・動画を差し替える

**詳しい手順（サイズ・形式・保存先・書き方）は `MEDIA-GUIDE.md` にまとめています。** 概要は次のとおりです。

1. `assets/img/` や `assets/video/` にファイルをアップロード
2. `data.js` の該当箇所にパスを書く

- ファーストビュー動画：`media.hero.video`（PC用・横長）、`media.hero.videoMobile`（スマホ用・縦長）、`media.hero.poster`（読み込み前に出る静止画）
  - 目安：無音・10〜20秒・mp4（H.264）・5MB前後。動きを減らす設定や省データ設定の端末では静止画を表示します。
- そのほかの写真：`media` の各項目、各エピソード・スポットの `image`（`imageAlt` に写真の説明、`imageKeep` に看板など欠けてはいけない範囲）
- 写真の読み込みに失敗した場合は、自動で仮ビジュアルに戻ります。

## 演出用ビジュアルについて

- 写真が未設定の場所には、シーンごとの演出用ビジュアル（Canvasで描いた絵）が表示されます。フッターに「サイト内には演出用ビジュアルが含まれます」と記載しています。
- 公開中は `data.js` の `showDraftLabels` を `false` にしています（「仮テキスト」「仮イメージ」などの制作中ラベルを出さない設定）。制作中の確認でラベルを見たいときだけ `true` にしてください。
- 写真を `image` に設定すると、その場所は写真に置き換わります。

## SNS・フォーム

`links` に設定します。`form`（情報提供フォーム）は、URLを入れたときだけボタンが表示されます（未設定の間は表示しません）。`contact` は制作者の個人サイトのお問い合わせ欄（https://yam4k3n.github.io/Y4maguchi-K3nto/#contact）で、ABOUT の「CREATOR / CONTACT ↗」とフッター PROJECT 欄の「CONTACT ↗」のリンク先です（新しいタブで開きます。空欄にすると2か所とも非表示）。

## 検索対策（SEO）と Google Search Console

### サイトの構成と検索エンジン
- このサイトは1ページ構成です。エピソード・スポットの詳細（`#ep-12`、`#spot-kaiyodai` など）は同じページ内の表示で、別のURLではありません。そのため sitemap.xml にはトップのURLだけを載せています（存在しないURLは載せないでください）。
- エピソードやスポットの一覧は JavaScript で表示しています。JavaScript を実行しない検索エンジンにも内容が伝わるよう、index.html の `<head>` に、全エピソード（紹介文・動画URL）と全スポット（紹介文・所在地・公式サイト）の構造化データ（JSON-LD）を入れています。画面の見た目には影響しません。
- **エピソードやスポットを追加・修正したら、公開前に次を1回実行**してください。構造化データと sitemap.xml の更新日（lastmod）を data.js から作り直します（Python 3 と Node.js が必要）。

  ```
  python3 tools/build_seo.py
  ```

  実行し忘れると、check.html の「検索用の構造化データ」が「要修正」になります。
- robots.txt：検索エンジンが読むのはホストの一番上（`https://yam4k3n.github.io/robots.txt`）だけで、このフォルダの robots.txt は使われません。ほかの GitHub Pages サイトに影響するため、`yam4k3n.github.io` という名前のリポジトリは作らないでください（作っていない現在は、検索エンジンのアクセスは制限されていません）。
- Google のサイト名（検索結果に出るサイト名）は、ドメイン単位のサイトにしか対応していません。このサイトは `yam4k3n.github.io/nakashibetsu-story/` というフォルダ単位なので、構造化データで「中標津浦島物語」を指定していても、サイト名は「github.io」などと表示される場合があります。ページのタイトルは「中標津浦島物語｜…」と表示されます。

### Google Search Console への登録手順
1. https://search.google.com/search-console を開き、「プロパティを追加」→「**URL プレフィックス**」を選び、`https://yam4k3n.github.io/nakashibetsu-story/` を入力する（「ドメイン」は github.io の DNS を設定できないため使えません）。
2. 確認方法で「**HTML ファイル**」を選び、`google○○○○.html` をダウンロードする。
3. そのファイルを、このリポジトリの **index.html と同じ場所**にアップロードする（`https://yam4k3n.github.io/nakashibetsu-story/google○○○○.html` で開ければOK。反映まで数分かかります）。
4. Search Console で「確認」を押す。
5. `assets/js/data.js` の `seo.googleVerificationFile` にファイル名を書いてアップロードする（check.html で公開されているか確認できます）。
6. 左のメニュー「サイトマップ」で、`sitemap.xml` と入力して送信する（送信するURLは `https://yam4k3n.github.io/nakashibetsu-story/sitemap.xml`）。
7. 「URL 検査」にトップのURLを入れ、「インデックス登録をリクエスト」を押す（任意）。

### 確認ファイルを消さないために
- 確認用の HTML ファイルは、**削除すると所有権の確認が外れます**。サイトを更新するときは、ZIP の中身を「Add files via upload」で**上書き**してください（上書きでは、ZIP にない google○○○○.html は消えません）。
- リポジトリの中身を全部消してから入れ直す更新はしないでください。どうしても全部入れ直すときは、google○○○○.html も一緒にアップロードしてください。
- 制作側へ更新を依頼するときは、google○○○○.html も渡してもらえれば、以後の ZIP に必ず同梱します。
- HTML ファイルの代わりに「HTMLタグ」方式を使う場合は、index.html の `<head>` にある案内コメントの下に meta タグを貼ります。

## 公開手順（GitHub Pages）

1. リポジトリ（例: `nakashibetsu-story`）を作成し、`nakashibetsu-story` フォルダの**中身**（index.html と同じ階層のファイル・フォルダすべて）をアップロード（Add file → Upload files。フォルダごとドラッグできます）
2. Settings → Pages → Branch を `main` / `(root)` に設定

## 動作確認済みの項目（2026-10-23）

GitHub Pagesと同じ「/nakashibetsu-story/」配下での配信を再現し、Chromium（Chrome・Edgeと同じエンジン）で自動チェックしました。機能テスト98項目・画面サイズ別のレイアウト検査14画面、すべて合格。
詳しい結果と、実機での確認手順は `DEVICE-CHECK.md` を見てください。

- EP.01〜EP.10 の登録順、トップは新しい順に4話（10・09・08・07）、「すべてのエピソードを見る」で全10話
- 各エピソード ⇔ スポット詳細 ⇔ 浦島マップ（ピン10個）の連携
- （2026-12-14）検索対策：ページタイトル・説明文の見直し、全エピソード・全スポットの構造化データ（tools/build_seo.py で自動生成）、sitemap.xml の更新日、Search Console の確認ファイルの扱い（「検索対策（SEO）と Google Search Console」参照）
- （2026-12-14）制作者へのお問い合わせ導線を追加：ABOUT の STORYTELLER の下に「CREATOR / CONTACT ↗」、フッターの PROJECT 欄に「CONTACT ↗」（リンク先は制作者の個人サイトのお問い合わせ欄）
- （2026-12-13）EP.12「むらかみうどん」（12番目のスポット）と、初の番外編 SPECIAL EPISODE「冬の開陽台」を追加。番外編は話数に数えず（EP.13 にしない）、トップは SPECIAL→EP.12→11→10、全作品一覧は「全12話＋番外編1」。開陽台のスポットに EP.03 と番外編の2作品と、期限付きの冬季休館のお知らせ
- （2026-12-01）EP.11「丸山公園」と11番目のスポット「中標津町丸山公園」を追加（トップは EP.11→10→09→08、全話一覧11話、PLACES・マップ11件）。360px以下の画面ではマップのピンを少し小さくし、11個になっても重ならないように
- （2026-11-26）浦島マップ：360px以下の画面で「演出用の概略図」の表示を小さくし、320px幅でもピン01と重ならないように。PLACES：スポットが0件のカテゴリは絞り込みボタンを出さない（追加すると自動で表示）
- （2026-11-26）PROLOGUE の「帰郷の日」「防風林」を、トップの一本道と同じスタイルの演出用イラスト（Canvas）に変更。使わなくなった写真2枚を削除し、PHOTO CREDITS から防風林の写真のクレジットを外した
- （2026-11-26）EP.01〜07 の写真7枚と、PROLOGUE の防風林・ABOUT の冬景色を、フィルム調に加工済みの新しい写真へ差し替え（追加の色調補正なし）。ABOUT のキャプションを「同じ故郷、違う季節。」に変更。PHOTO CREDITS の加工内容を更新
- （2026-11-25 夜）EP.08〜10 の写真を反映し、全10話の写真を同じ色調（CINEMATIC × NOSTALGIC）にそろえた。写真の取り違え・看板の欠け・文字との重なり・ぼかし余白を全12画面・全表示箇所で確認
- （2026-11-25）EP.08〜10（森林公園・旭ヶ丘ふれあい公園・ゆめの森公園）と3公園のスポットを追加。個別投稿URL6本、所在地・Googleマップ検索・公式案内リンク、開園期間、マップのピン10個が重ならないこと（12画面）。既存の7話・写真・PROLOGUE／ABOUT・クレジットは変更なし
- 320 / 375 / 390 / 412 / 430 / 768 / 1024 / 1280 / 1440px と、スマホ横向き（667・844・915・932px）、iPad縦（1024×1366）
- ノッチ・ホームバー（セーフエリア）の余白を再現した状態で、ヘッダー・下部ナビ・詳細画面が重ならないこと
- （2026-10-24）全7話の個別投稿URL・メインコピー・紹介文の表示、各話の「TikTok／Instagramで動画を見る」がその回の投稿を新しいタブで開くこと
- （2026-10-28）PROLOGUE（帰郷の日・格子状防風林）と ABOUT（冬）に写真を反映。看板・防風林・冬の木立が全画面幅で欠けないこと、フッターの PHOTO CREDITS（リンク3件）、ABOUT の写真枠を 2:3 → 3:4 に変更（ほかの写真・テキスト・デザインは変更なし）
- （2026-10-28）EP.07 GLOW の店内写真：スクリーンの映像面だけを判別できないよう加工（ほかの写真は変更なし）
- （2026-10-27）EP.01〜07 の撮影写真（色調補正・WebP）を、エピソード一覧・全話一覧・エピソード詳細・スポット一覧・スポット詳細・マップのパネルに反映。取り違え・看板の欠け・文字との重なり・はみ出しを全画面幅で確認
- （2026-10-27）EP.01〜03 のスポット紹介文を更新し、全7スポットで同じ表示（一覧・マップは最初の一文、詳細は段落ごと）
- （2026-10-26）EP.04〜07 の店舗スポット紹介文（段落表示・文節での改行）、エピソード紹介文は変更なし
- （2026-10-26）制作中の仮表示がどの画面にも残っていないこと、全7スポットの所在地とGoogleマップ検索リンク、未設定のフォーム／Contactを非表示
- （2026-10-24）横スクロールの帯（PLACESカテゴリ／マップのスポット／ALL STORIESカテゴリ）：横スワイプ中に縦がぐらつかないこと、帯の上からでも縦にページをスクロールできること、慣性スクロール、タップでの切り替え
