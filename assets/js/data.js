/* =========================================================
   SITE DATA — このファイルを編集するだけで、サイトの内容を更新できます
   ---------------------------------------------------------
   ■ エピソードを追加する
     episodes の末尾に { ... } を1つ追加。no は "04" のように2桁。
     places に、そのエピソードに登場するスポットの id を並べると相互リンクされます。
   ■ スポットを追加する
     places に追加。確認できていない情報は null のまま（画面には「確認中」と表示）。
   ■ 写真を追加する（詳しくは MEDIA-GUIDE.md）
     image     : 写真のパス（エピソード＝ポスター用 4:5 / スポット＝元の構図のまま）
     imageAlt  : 写真の内容の説明（読み上げ・検索用）
     imageKeep : 看板や文字など、欠けてはいけない範囲 [左, 上, 右, 下]（写真の幅・高さを 1 とした位置）
                 表示枠に合わせて、この範囲が必ず入る位置で自動的に切り抜きます
   ■ 写真・動画を差し替える
     assets/img/ や assets/video/ にファイルを置き、image / media のパスを書き換えるだけ。
     空欄の間は、シーンごとの仮ビジュアルが自動で表示されます。
   ========================================================= */
const SITE = {
  /* 制作中の確認用ラベル（「仮テキスト」「仮イメージ」など）を表示するか。公開中は false */
  showDraftLabels: false,

  /* トップページに表示するエピソードの本数（それ以外は「すべてのエピソードを見る」から） */
  homeEpisodes: 4,

  /* SNS・フォーム */
  links: {
    tiktok: "https://www.tiktok.com/@nakashibetsu_story",
    instagram: "https://www.instagram.com/nakashibetsu_story/",
    form: "",      // 情報提供フォーム（Googleフォーム等）のURL。空欄の間はボタン自体を表示しません
    contact: "https://yam4k3n.github.io/Y4maguchi-K3nto/#contact"    // 制作者（山口健斗）の個人サイトのお問い合わせ欄。ABOUT の CREATOR / CONTACT とフッターの CONTACT のリンク先。空欄にすると両方とも非表示
  },

  /* 検索対策（Google Search Console）
     googleVerificationFile : Search Console の所有権確認用 HTML ファイルの名前（例: "google1234abcd.html"）。
                              ファイルは index.html と同じ場所に置き、以後のアップロードでも消さないでください。
                              ここに名前を書いておくと、check.html でファイルが公開されているかを確認できます */
  seo: {
    googleVerificationFile: ""
  },

  /* ページ固定の写真・映像（パスを入れるだけで差し替わります） */
  media: {
    hero: {
      video: "",          // 例: "assets/video/hero.mp4"（横長・無音・10〜20秒・5MB程度が目安）
      videoMobile: "",    // 例: "assets/video/hero-sp.mp4"（縦長。空欄ならPC用を使用）
      poster: "",         // 例: "assets/img/hero.jpg"（動画読み込み前・省データ時に表示）
      alt: "中標津の一本道に立つ主人公"
    },
    /* keep：欠けてはいけない範囲 [左, 上, 右, 下]（写真の幅・高さに対する 0〜1）。
       枠の形が変わっても、この範囲が必ず入る位置で自動的に切り抜きます */
    /* PROLOGUE の2枚は、トップの一本道と同じスタイルの演出用イラスト（Canvas）で描画（2026-11-26〜）
       index.html の data-scene="arrival"（帰郷の日）／"horizon"（格子状防風林）。写真に戻す場合は src に写真のパスを書く */
    "prologue-portrait": { src: "", alt: "" },   // 縦長 3:4
    "prologue-wide":     { src: "", alt: "" },   // 横長 2.39:1（スマホは 16:10）
    "about": {               // 縦長 3:4
      src: "assets/img/media/about-winter.webp?v=2",   // ?v=2：2026-11-26 差し替え（ピンク・紫系のフィルム調に加工した版）
      alt: "一面の雪原に並んで立つ冬の木立",
      keep: [0.465, 0.415, 0.92, 0.735]  // 木立（枝先〜根元）
      // 写真：写真AC（撮影者 w.aoki・素材ID 28835032）→ フッターの PHOTO CREDITS に表記
    }
  },

  categories: [
    { id: "ALL",      en: "ALL",          ja: "すべて" },
    { id: "FOOD",     en: "FOOD & DRINK", ja: "食べる・飲む" },
    { id: "NATURE",   en: "NATURE",       ja: "自然・風景" },
    { id: "CULTURE",  en: "CULTURE",      ja: "カルチャー" },
    { id: "ACTIVITY", en: "ACTIVITY",     ja: "体験" },
    { id: "LOCAL",    en: "LOCAL SPOTS",  ja: "まちの場所" }
  ],

  /* ---------- エピソード（古い順に並べる） ---------- */
  /* ---------- エピソード（古い順に並べる） ----------
     copy  : メインコピー（詳細画面とトップのカードに大きく表示。「」は不要）
     lead  : 紹介文（あらすじ）
     ※ 紹介文は暫定の掲載案です。ここを書き換えるだけでサイト全体に反映されます。
     tiktok / instagram : その回の個別投稿URL（空欄の間はアカウントページが開きます）
  */
  episodes: [
    {
      id: "ep-01", no: "01",
      title: "根室中標津空港", titleEn: "ARRIVAL",
      category: "RETURN", categoryJa: "帰ってくる",
      copy: "物語は、ここから始まる。",
      lead: "10年ぶりに降り立った故郷。懐かしいはずの場所から、まだ知らない中標津を探す旅が始まる。",
      draft: false,         // 文章が仮置きの場合は true（「仮テキスト」ラベルが付きます）
      image: "assets/img/episodes/ep-01-airport.webp?v=4",   // ?v=4：2026-11-26 差し替え（古い写真がブラウザに残らないよう版番号を付与）
      imageAlt: "根室中標津空港のターミナルビル。赤い「中標津空港」の文字と入口の屋根",
      imageKeep: [0.1, 0.269, 0.6, 0.566],   // 看板「中標津空港」と入口の屋根
      scene: "airport",     // 写真が無い間の仮ビジュアル
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7691546741308443924",
      instagram: "https://www.instagram.com/reel/Dd764AyTPXG/",
      published: "",        // 公開日 例: "2026-10-01"（空欄なら表示しません）
      places: ["airport"]
    },
    {
      id: "ep-02", no: "02",
      title: "ミルクロード", titleEn: "MILK ROAD",
      category: "FIND", categoryJa: "違いを探す",
      copy: "この道は、どこまで続くんだろう。",
      lead: "どこまでもまっすぐに伸びるミルクロード。見慣れたはずの景色が、10年という時間を経て、少し違って見えた。",
      draft: false,
      image: "assets/img/episodes/ep-02-milk-road.webp?v=4",   // ?v=4：2026-11-26 差し替え（古い写真がブラウザに残らないよう版番号を付与）
      imageAlt: "青空と雲の下、牧草地のあいだを地平線までまっすぐに延びるミルクロード",
      imageKeep: [0.35, 0.396, 0.65, 0.736],   // 道の消失点と地平線
      scene: "road",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7692364849640131860",
      instagram: "https://www.instagram.com/reel/DeB66Atzu2_/",
      published: "",
      places: ["milk-road"]
    },
    {
      id: "ep-03", no: "03",
      title: "開陽台", titleEn: "KAIYODAI",
      category: "FIND", categoryJa: "違いを探す",
      copy: "変わらない景色に、変わった自分がいた。",
      lead: "目の前に広がる開陽台の大パノラマ。あの頃と同じ景色を、今の自分はどう感じるのだろう。",
      draft: false,
      image: "assets/img/episodes/ep-03-kaiyodai.webp?v=4",   // ?v=4：2026-11-26 差し替え（古い写真がブラウザに残らないよう版番号を付与）
      imageAlt: "「地球が丸く見える」の輪と「開陽台」の文字がある白い塔と、牧草地の柵",
      imageKeep: [0.04, 0.24, 0.47, 0.678],   // 塔の輪の文字と「開陽台」
      scene: "panorama",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7693161377418038534",
      instagram: "https://www.instagram.com/reel/DeHOjtKTYFS/",
      published: "",
      places: ["kaiyodai"]
    },
    {
      id: "ep-04", no: "04",
      title: "ラ・キンコ", titleEn: "",   // titleEn：英語表記（未定なら空欄のままでOK）
      category: "MEET", categoryJa: "人に会う",   // カテゴリは仮（変更可）
      copy: "あの味は、まだここにあった。",
      lead: "故郷で再び訪れたラ・キンコ。懐かしさと新しい発見が交差する、思い出の一皿。",
      draft: false,
      image: "assets/img/episodes/ep-04-la-kinko.webp?v=4",   // ?v=4：2026-11-26 差し替え（古い写真がブラウザに残らないよう版番号を付与）
      imageAlt: "タイル張りの外壁に掲げられたラ・キンコの楕円形の看板",
      imageKeep: [0.07, 0.213, 0.93, 0.751],   // 楕円形の看板
      scene: "town",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7694579820864392468",
      instagram: "https://www.instagram.com/reel/DeRlw7PT_5q/",
      published: "",
      places: ["la-kinko"]
    },
    {
      id: "ep-05", no: "05",
      title: "夢みるケーキ屋 ポルテ", titleEn: "",   // titleEn：英語表記（未定なら空欄のままでOK）
      category: "MEET", categoryJa: "人に会う",   // カテゴリは仮（変更可）
      copy: "選べない幸せが、ここにある。",
      lead: "ショーケースに並ぶ、色とりどりのケーキたち。どれにしようか迷う時間さえ楽しい。ポルテで見つけた、小さな幸せ。",
      draft: false,
      image: "assets/img/episodes/ep-05-porte.webp?v=4",   // ?v=4：2026-11-26 差し替え（古い写真がブラウザに残らないよう版番号を付与）
      imageAlt: "夢みるケーキ屋 ポルテの壁に掲げられた「Porte du bonheur」の看板",
      imageKeep: [0.03, 0.256, 0.92, 0.869],   // 看板「Porte du bonheur」と「夢みるケーキ屋」
      scene: "cafe",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7697191292333214996",
      instagram: "https://www.instagram.com/reel/DejMiCCzt5l/",
      published: "",
      places: ["porte"]
    },
    {
      id: "ep-06", no: "06",
      title: "らー麺 たら福", titleEn: "",   // titleEn：英語表記（未定なら空欄のままでOK）
      category: "MEET", categoryJa: "人に会う",   // カテゴリは仮（変更可）
      copy: "変わらない一杯に、会いに行く。",
      lead: "故郷で味わう、らー麺 たら福の一杯。湯気の向こうに広がる、また食べたくなる味。",
      draft: false,
      image: "assets/img/episodes/ep-06-tarafuku.webp?v=4",   // ?v=4：2026-11-26 差し替え（古い写真がブラウザに残らないよう版番号を付与）
      imageAlt: "らー麺 たら福のラーメン。箸で持ち上げた麺と、のり・メンマ",
      imageKeep: [0.2, 0.239, 0.9, 0.732],   // 持ち上げた麺
      scene: "food",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7698307003323567380",
      instagram: "https://www.instagram.com/reel/Deq8LDQT4Kw/",
      published: "",
      places: ["tarafuku"]
    },
    {
      id: "ep-07", no: "07",
      title: "GLOW -Amusement Bar-", titleEn: "GLOW -AMUSEMENT BAR-",
      posterTitle: "GLOW",   // ポスターの縦書きタイトル（長い名前を短く見せたいときだけ指定）
      category: "MEET", categoryJa: "人に会う",   // カテゴリは仮（変更可）
      copy: "この街の夜は、まだまだ面白い。",
      lead: "豊富なボードゲームと、気軽に遊べる驚きの価格。GLOWで出会った、中標津の夜の新しい楽しみ方。",
      draft: false,
      image: "assets/img/episodes/ep-07-glow.webp?v=4",   // ?v=4：2026-11-26 差し替え（古い写真がブラウザに残らないよう版番号を付与）
      imageAlt: "ネオンの照明に照らされた GLOW -Amusement Bar- の店内とカウンター",
      imageKeep: [0.0, 0.427, 0.98, 0.715],   // 棚・青く光るカウンター・ネオン「GLOW」
      scene: "shelf",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7699788500802997525",
      instagram: "https://www.instagram.com/reel/De1NtArT_mv/",
      published: "",
      places: ["glow"]
    },
    {
      id: "ep-08", no: "08",
      title: "森林公園", titleEn: "MIDORIGAOKA FOREST PARK",
      category: "FIND", categoryJa: "違いを探す",   // カテゴリは仮（変更可）
      copy: "森の中には、忘れていた時間が流れていた。",
      lead: "街のすぐそばにあるのに、そこには少し別の時間が流れていた。\n木々のあいだを歩きながら、慌ただしい毎日では気づけなかった静けさに触れていく。\n何気ない故郷の景色が、今日は少しだけ特別に見えた。",
      draft: false,
      image: "assets/img/episodes/ep-08-midorigaoka.webp?v=3",
      imageAlt: "紅葉したカエデと白樺の林、ウッドデッキに置かれたベンチ",
      imageKeep: [0.29, 0.62, 0.885, 0.86],   // ベンチと椅子
      scene: "field",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7700901387663658261",
      instagram: "https://www.instagram.com/p/De8771gTDxh/",
      published: "",
      places: ["midorigaoka"]
    },
    {
      id: "ep-09", no: "09",
      title: "旭ヶ丘ふれあい公園", titleEn: "ASAHIGAOKA FUREAI PARK",
      category: "FIND", categoryJa: "違いを探す",   // カテゴリは仮（変更可）
      copy: "あの頃の遊び場は、今も誰かの思い出をつくっている。",
      lead: "子どもの頃に親しんだ公園。\n久しぶりに訪れると、景色は少し変わっていても、懐かしさだけはそのままだった。\nここで過ごす時間は、今も誰かの思い出になっていく。",
      draft: false,
      image: "assets/img/episodes/ep-09-asahigaoka.webp?v=3",
      imageAlt: "青空と白い雲の下、芝生の先に並ぶ旭ヶ丘ふれあい公園の大型遊具",
      imageKeep: [0.29, 0.50, 1.0, 0.77],      // 遊具
      scene: "town",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7707619095734144262",
      instagram: "https://www.instagram.com/p/Dfrj-afTTgq/",
      published: "",
      places: ["asahigaoka"]
    },
    {
      id: "ep-10", no: "10",
      title: "ゆめの森公園", titleEn: "YUME NO MORI PARK",
      category: "FIND", categoryJa: "違いを探す",   // カテゴリは仮（変更可）
      copy: "あの頃のワクワクは、大人になっても変わらない。",
      lead: "空港の近くに広がる、遊びと自然が出会う場所。\n子どもの頃に感じたワクワクは、大人になった今でもちゃんと残っていた。\n夢中になれる景色は、いつだって故郷の中にある。",
      draft: false,
      image: "assets/img/episodes/ep-10-yumenomori.webp?v=3",
      imageAlt: "「ゆめの森公園 ビジターセンター」の看板と、青空の下のドーム型の建物",
      imageKeep: [0.46, 0.64, 0.89, 0.835],    // 看板の文字「ゆめの森公園 ビジターセンター」とロゴ
      scene: "panorama",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7710571445444758790",
      instagram: "https://www.instagram.com/p/DgACLgwzBzE/",
      published: "",
      places: ["yumenomori"]
    },
    {
      id: "ep-11", no: "11",
      title: "丸山公園", titleEn: "MARUYAMA PARK",
      category: "FIND", categoryJa: "違いを探す",   // カテゴリは仮（EP.08〜10 と同じ）
      copy: "何気ない場所に、忘れていた景色がある。",
      lead: "木々に囲まれた道を歩き、ふと空を見上げる。\nいつもそこにあったはずの風景が、今日は少し違って見えた。\n季節の移ろいとともに、故郷の新しい表情を見つけていく。",
      draft: false,
      image: "assets/img/episodes/ep-11-maruyama.webp",
      imageAlt: "冬木立と雲の広がる空の下、丸山公園の橋の上に立って空を見上げる人物",
      imageKeep: [0.36, 0.63, 0.56, 0.975],   // 人物の全身と橋の中央
      scene: "field",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7712759549668625684",
      instagram: "https://www.instagram.com/p/DgPSoBfzZJ2/",
      published: "",
      places: ["maruyama"]
    },
    {
      id: "ep-12", no: "12",
      title: "むらかみうどん", titleEn: "MURAKAMI UDON",
      category: "MEET", categoryJa: "人に会う",   // 飲食店の回は EP.04〜07 と同じ（スポットのカテゴリは FOOD & DRINK）
      copy: "この街で、また食べたくなる一杯に出会った。",
      lead: "箸で持ち上げた、つややかな麺。\n一杯に込められた、作り手のこだわり。\n帰ってきた故郷には、まだ知らないおいしさがあった。",
      draft: false,
      image: "assets/img/episodes/ep-12-murakami-udon.webp",   // 依頼者提供の写真をそのまま使用（409×512px）
      imageAlt: "箸で持ち上げたつややかなうどんの麺と、器の中の麺",
      imageKeep: [0.30, 0.12, 0.92, 0.55],   // 持ち上げた麺
      scene: "food",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7715386058581560597",
      instagram: "https://www.instagram.com/p/DghcH5FTO38/",
      published: "",
      places: ["murakami-udon"]
    },
    /* ===== 番外編（SPECIAL EPISODE）=====
       special: true の作品は話数に数えず（EP.13 にしない）、「SPECIAL」と表示します。
       related：関連エピソードの id（詳細画面でリンク。関連先の回にも自動でこの番外編へのリンクが付きます）
       instagram: null ＝ Instagram の投稿なし（ボタンを表示しない） */
    {
      id: "sp-winter-kaiyodai", no: "SP", special: true,
      title: "冬の開陽台", titleEn: "WINTER KAIYODAI",
      category: "SPECIAL", categoryJa: "番外編",
      copy: "同じ場所なのに、まるで違う世界だった。",
      lead: "かつて訪れた、あの開陽台へ。\n雪に包まれた大地と、冬の静けさ。\n季節が変われば、見慣れた景色も新しくなる。\nまだ知らなかった故郷が、ここにもあった。",
      draft: false,
      image: "assets/img/episodes/sp-winter-kaiyodai.webp",   // 依頼者提供の写真をそのまま使用（409×512px）
      imageAlt: "雪の積もった開陽台の柵の前に立ち、雪原と遠くの大地を眺める人物の後ろ姿",
      imageKeep: [0.06, 0.30, 0.60, 0.97],   // 人物の後ろ姿と、手前の柵・雪原
      scene: "snow",
      tiktok: "https://www.tiktok.com/@nakashibetsu_story/video/7717984314096471302",
      instagram: null,
      published: "",
      related: ["ep-03"],
      places: ["kaiyodai"]
    }
  ],

  /* ---------- スポット ----------
     desc : スポットの紹介文（エピソードの紹介文とは別）。\n で段落を区切ります。
            スポット詳細では全段落を、一覧カードとマップのパネルでは1段落目を表示します。
     下の観光情報は「確認できたものだけ」記入してください。null や空欄の項目はサイトに表示されません。
       address  所在地      hours   営業時間（改行は \n）  closed  定休日
       price    料金        access  アクセス              parking 駐車場     phone 電話番号
       official 公式サイトURL（officialLabel で表示名を変更可）
       sns 公式SNSのURL（snsLabel で表示名を変更可）   ref 参考にした情報源（表示しません）
       checkedAt 情報を確認した日（例: "2026-11-01"）→「◯◯時点の情報」と表示されます
       season   開園期間（公園など。公園全体の期間を書き、個別施設・遊具の利用期間とは分ける）
       notice   所在地などの下に出す短い案内（例: 訪問前に公式情報をご確認ください）
     mapQuery : Googleマップで検索する語句（施設名など）
     lat, lng : 確認済みの座標。入れるとGoogleマップでピンポイント表示になります
     schematic: 概略図上の表示位置 [横%, 縦%]（演出用。実際の位置ではありません）
  */
  places: [
    {
      id: "airport", no: "01",
      name: "根室中標津空港", nameEn: "Nemuro Nakashibetsu Airport",
      cat: "LOCAL", scene: "airport",
      image: "assets/img/places/airport.webp?v=4", imageAlt: "根室中標津空港のターミナルビル。赤い「中標津空港」の文字と入口の屋根",
      imageKeep: [0.1, 0.41, 0.6, 0.62],   // 看板「中標津空港」と入口の屋根
      desc: "10年ぶりに帰ってきた、故郷の空の玄関口。\n見慣れたはずの場所が、今日は少し違って見える。\n懐かしい気持ちと、これから出会う景色への期待。\n変わったものも、変わらないものも。\n中標津浦島物語は、ここから始まる。",
      draft: false,          // 説明文が仮の場合は true
      address: "北海道標津郡中標津町北中16番地9",
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: "https://www.nakashibetsu-airport.jp/",
      sns: null,
      ref: null,   // 参考にした情報源（サイトには表示しません）
      checkedAt: null,
      mapQuery: "根室中標津空港 北海道標津郡中標津町北中16番地9",
      lat: null, lng: null,   // 座標は未確認のため空欄（Googleマップは mapQuery で検索）
      schematic: [44, 72]
    },
    {
      id: "milk-road", no: "02",
      name: "ミルクロード", nameEn: "Milk Road",
      cat: "NATURE", scene: "road", image: "assets/img/places/milk-road.webp?v=4", imageAlt: "青空と雲の下、牧草地のあいだを地平線までまっすぐに延びるミルクロード",
      imageKeep: [0.38, 0.40, 0.62, 0.58],   // 道の消失点と地平線
      desc: "どこまでもまっすぐに伸びる道と、その先まで広がる空。\n昔からそこにあった景色なのに、今はなぜか新鮮に映る。\n急ぐ理由なんてない。ただ、この道を走っていたい。\n何気ない景色さえ、帰ってきた今だからこそ特別に思える。\nこの道の先には、まだ知らない故郷が待っている。",
      draft: false,
      address: "北海道標津郡中標津町字開陽・町道北19号道路",   // 道路のため番地はありません
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: null,
      sns: null,
      ref: "https://kaiyoudai.jp/index.php/sightseeing/spot/milk_road/",   // 参考にした情報源（サイトには表示しません）
      checkedAt: null,
      mapQuery: "中標津 ミルクロード 開陽 北19号道路",
      lat: null, lng: null,   // 座標は未確認のため空欄（Googleマップは mapQuery で検索）
      schematic: [33, 32]
    },
    {
      id: "kaiyodai", no: "03",
      name: "開陽台", nameEn: "Kaiyodai",
      cat: "NATURE", scene: "panorama", image: "assets/img/places/kaiyodai.webp?v=4", imageAlt: "「地球が丸く見える」の輪と「開陽台」の文字がある白い塔と、牧草地の柵",
      imageKeep: [0.04, 0.29, 0.47, 0.6],   // 塔の輪の文字と「開陽台」
      desc: "見渡す限りの緑と、どこまでも続く地平線。\nあの頃も、きっと同じ景色がここに広がっていた。\n変わらずそこにある風景と、10年という時間を過ごした自分。\n同じ場所に立っているのに、見える世界は少し違う。\n変わらない景色が、故郷の魅力をもう一度教えてくれた。",
      draft: false,
      address: "北海道標津郡中標津町俣落2256番地17",
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: "https://nakashibetsu.jp/kankou/kankou_jouhou/kaiyoudai/", officialLabel: "中標津町 観光情報",
      sns: null,
      ref: null,   // 参考にした情報源（サイトには表示しません）
      checkedAt: null,
      mapQuery: "開陽台展望館 北海道中標津町俣落2256-17",
      lat: null, lng: null,   // 座標は未確認のため空欄（Googleマップは mapQuery で検索）
      /* 季節のお知らせ（期間を過ぎると自動で表示されなくなります） */
      seasonal: [
        { text: "開陽台展望館は冬季休館中です（2026年11月2日〜2027年4月下旬）。展望館の屋上は通年開放とされています。冬は道路・天候・除雪の状況を、訪問前にご確認ください。",
          url: "https://www.nakashibetsu.jp/topics/6031/", label: "中標津町のお知らせ", from: "2026-11-02", until: "2027-04-30" }
      ],
      schematic: [26, 17]
    },
    {
      id: "la-kinko", no: "04",
      name: "ラ・キンコ", nameEn: "",
      cat: "FOOD", scene: "town", image: "assets/img/places/la-kinko.webp?v=4", imageAlt: "タイル張りの外壁に掲げられたラ・キンコの楕円形の看板",
      imageKeep: [0.18, 0.32, 0.88, 0.60],   // 看板の文字（Là Kinko Restaurant.Pub／NAKASHIBETSU. CHEZ MOI 3-2）
      desc: "学生時代から通い続けた、思い出のレストラン。\n豊富なメニューと、どこか心がほっとする優しい空間。\n大人になった今も、あの頃と変わらない味が迎えてくれる。\n何度訪れても、また帰ってきたくなる場所。",
      draft: false,
      address: "北海道標津郡中標津町西3条北2丁目1",
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: null,
      sns: "https://www.instagram.com/la_kinko__/", snsLabel: "Instagram",
      ref: "https://kaiyoudai.jp/index.php/restaurant/gourmet-la-kinko/",   // 参考にした情報源（サイトには表示しません）
      checkedAt: null,
      mapQuery: "ラ・キンコ 中標津 西3条北2丁目1",
      lat: null, lng: null,   // 座標は未確認のため空欄（Googleマップは mapQuery で検索）
      schematic: [44, 45]
    },
    {
      id: "porte", no: "05",
      name: "夢みるケーキ屋 ポルテ", nameEn: "",
      cat: "FOOD", scene: "cafe", image: "assets/img/places/porte.webp?v=4", imageAlt: "夢みるケーキ屋 ポルテの壁に掲げられた「Porte du bonheur」の看板",
      imageKeep: [0.03, 0.27, 0.92, 0.845],   // 看板「Porte du bonheur」と「夢みるケーキ屋」
      desc: "目移りするほど色鮮やかなケーキたち。\nどれにしようか迷う時間さえ、ここでは幸せなひととき。\n誰かに愛され、その想いがまた誰かへとつながっていく。\nあの頃にはなかったケーキ屋が、今は誰かの大切な思い出になっている。",
      draft: false,
      address: "北海道標津郡中標津町大通南2丁目1-1",
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: "https://www.portecake.com/",
      sns: null,
      ref: null,   // 参考にした情報源（サイトには表示しません）
      checkedAt: null,
      mapQuery: "夢みるケーキ屋 ポルテ 中標津 大通南2丁目1-1",
      lat: null, lng: null,   // 座標は未確認のため空欄（Googleマップは mapQuery で検索）
      schematic: [60, 42]
    },
    {
      id: "tarafuku", no: "06",
      name: "らー麺 たら福", nameEn: "",
      cat: "FOOD", scene: "food", image: "assets/img/places/tarafuku.webp?v=4", imageAlt: "らー麺 たら福のラーメン。箸で持ち上げた麺と、のり・メンマ",
      imageKeep: [0.22, 0.33, 0.88, 0.53],   // 持ち上げた麺
      desc: "子どもの頃、家族とよく訪れたラーメン屋。\nあの頃は、いつも決まって同じメニューを頼んでいた。\n大人になった今も、気づけばまた同じ一杯を選んでいる。\n変わらない味、変わらない店内。\nここには、あの頃の自分に会える場所がある。",
      draft: false,
      address: "北海道標津郡中標津町西7条南1丁目",   // 番地は未確認（推測で補完しない）
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: null,
      sns: null,
      ref: "https://nakashibetsu-inshokugyo.com/navigation_meshi/",   // 参考にした情報源（サイトには表示しません）
      checkedAt: null,
      mapQuery: "らー麺 たら福 中標津 西7条南1丁目",
      lat: null, lng: null,   // 座標は未確認のため空欄（Googleマップは mapQuery で検索）
      schematic: [54, 57]
    },
    {
      id: "glow", no: "07",
      name: "GLOW -Amusement Bar-", nameEn: "",
      cat: "FOOD", scene: "shelf", image: "assets/img/places/glow.webp?v=4", imageAlt: "ネオンの照明に照らされた GLOW -Amusement Bar- の店内とカウンター",
      imageKeep: [0.0, 0.43, 0.98, 0.7],   // 棚・青く光るカウンター・ネオン「GLOW」
      desc: "中標津に生まれた、まるで大人の秘密基地のような遊び場。\nカラオケにレトロゲーム、そしてずらりと並ぶボードゲーム。\n遊び方は十人十色。誰と来るかで、夜の楽しみ方も変わっていく。\nさて、今夜は何して遊ぶ？",
      draft: false,
      address: "北海道標津郡中標津町大通北2丁目1番地 MYビル1階中央",   // MYビルの表記は公開前に店舗へ最終確認を推奨
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: null,
      sns: null,
      ref: "https://bodoge.hoobby.net/spaces/glow/access",   // 参考にした情報源（サイトには表示しません）
      checkedAt: null,
      mapQuery: "GLOW Amusement Bar 中標津 大通北2丁目1 MYビル",
      lat: null, lng: null,   // 座標は未確認のため空欄（Googleマップは mapQuery で検索）
      schematic: [67, 55]
    },
    {
      id: "midorigaoka", no: "08",
      name: "中標津町緑ヶ丘森林公園", nameEn: "Midorigaoka Forest Park",
      cat: "NATURE", scene: "field",
      image: "assets/img/places/midorigaoka.webp?v=3", imageAlt: "紅葉したカエデと白樺の林、ウッドデッキに置かれたベンチ",
      imageKeep: [0.49, 0.62, 0.85, 0.88],   // ベンチと椅子
      desc: "街のすぐそばに、こんなにも静かな森があった。\n木々に囲まれた道を進むたび、聞こえてくるのは風と葉の音。\n急がなくていい時間が、ここにはある。\n気づけば、心まで少し軽くなっていた。",
      draft: false,
      address: "北海道標津郡中標津町北中3番地16",
      season: "5月1日〜10月31日",   // 公園の開園期間（公式案内の記載。個別施設の利用期間とは別）
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: "https://www.nakashibetsu.jp/shisetsu_koutsu/shisetsu/kankou_kouen/midorigaoka_shirinpark/", officialLabel: "中標津町 施設案内",
      sns: null,
      ref: null,
      notice: "施設の利用状況は、訪問前に公式情報をご確認ください。",
      checkedAt: null,
      mapQuery: "中標津町緑ヶ丘森林公園 北海道標津郡中標津町北中3番地16",
      lat: null, lng: null,   // 座標は未確認のため空欄（Googleマップは mapQuery で検索）
      schematic: [29, 60]
    },
    {
      id: "asahigaoka", no: "09",
      name: "旭ヶ丘ふれあい公園", nameEn: "Asahigaoka Fureai Park",
      cat: "NATURE", scene: "town",
      image: "assets/img/places/asahigaoka.webp?v=3", imageAlt: "青空と白い雲の下、芝生の先に並ぶ旭ヶ丘ふれあい公園の大型遊具",
      imageKeep: [0.29, 0.42, 1.0, 0.725],   // 遊具と、そのすぐ上の空
      desc: "かつて遊んだ、思い出の公園。\nあの頃より少し広く、少し違って見える景色。\nそれでも、ここに流れる空気はどこか懐かしい。\n新しい思い出は、きっと今もこの場所で生まれている。",
      draft: false,
      address: "北海道標津郡中標津町東17条南7丁目",
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: "https://www.nakashibetsu.jp/shisetsu_koutsu/shisetsu/kankou_kouen/asahigaoka_fureaipark/", officialLabel: "中標津町 施設案内",
      sns: null,
      ref: null,
      notice: "施設の利用状況は、訪問前に公式情報をご確認ください。",
      checkedAt: null,
      mapQuery: "旭ヶ丘ふれあい公園 北海道標津郡中標津町東17条南7丁目",
      lat: null, lng: null,
      schematic: [76, 30]
    },
    {
      id: "yumenomori", no: "10",
      name: "道立ゆめの森公園", nameEn: "Yume no Mori Park",
      cat: "NATURE", scene: "panorama",
      image: "assets/img/places/yumenomori.webp?v=3", imageAlt: "「ゆめの森公園 ビジターセンター」の看板と、青空の下のドーム型の建物",
      imageKeep: [0.505, 0.47, 0.97, 0.705], // 看板「ゆめの森公園 ビジターセンター」
      desc: "広い空の下に広がる、遊びと自然の世界。\n外でも中でも、心が動く場所がいくつもある。\n子どもの頃に感じた高鳴りは、今もきっと変わらない。\nここには、大人になってから出会う新しいワクワクがある。",
      draft: false,
      address: "北海道標津郡中標津町北中2番5号",
      season: "通年（屋外の設備には、季節によって利用できない期間があります）",   // 公園は通年。屋外設備の季節制限と混同しない
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: "https://www.pref.hokkaido.lg.jp/kn/tkn/kgs/homepage/ko/itiran_nakasibetu_index.html", officialLabel: "北海道 道立公園案内",
      sns: null,
      ref: null,
      notice: "遊具・屋外設備の利用状況は、訪問前に公式情報をご確認ください。",
      checkedAt: null,
      mapQuery: "道立ゆめの森公園 北海道標津郡中標津町北中2番5号",
      lat: null, lng: null,
      schematic: [62, 82]
    },
    {
      id: "maruyama", no: "11",
      name: "中標津町丸山公園", nameEn: "Maruyama Park",
      cat: "NATURE", scene: "field",
      image: "assets/img/places/maruyama.webp", imageAlt: "冬木立と雲の広がる空の下、丸山公園の橋の上に立って空を見上げる人物",
      imageKeep: [0.36, 0.63, 0.56, 0.975],  // 人物の全身と橋の中央
      desc: "町の中にありながら、ゆったりとした時間が流れる丸山公園。\n木々の間を歩き、橋の上でふと立ち止まる。\n見上げた空も、季節とともに変わっていく風景も。\n何気ない場所にこそ、故郷の魅力が隠れているのかもしれない。",
      draft: false,
      address: "北海道標津郡中標津町丸山2丁目",
      hours: null, closed: null, price: null, access: null, parking: null, phone: null,
      official: "https://www.nakashibetsu.jp/shisetsu_koutsu/shisetsu/kankou_kouen/maruyamapark/", officialLabel: "中標津町 施設案内",
      sns: null,
      ref: null,
      notice: "施設の利用状況は、訪問前に公式情報をご確認ください。",
      checkedAt: null,
      mapQuery: "中標津町丸山公園 北海道標津郡中標津町丸山2丁目",
      lat: null, lng: null,
      schematic: [16, 44]
    },
    {
      id: "murakami-udon", no: "12",
      name: "むらかみうどん", nameEn: "Murakami Udon",
      cat: "FOOD", scene: "food",
      image: "assets/img/places/murakami-udon.webp", imageAlt: "箸で持ち上げたつややかなうどんの麺と、器の中の麺",
      imageKeep: [0.30, 0.12, 0.92, 0.55],   // 持ち上げた麺
      desc: "中標津の街なかで出会った、本場讃岐うどんの専門店。\nつややかな麺に、丁寧に仕上げられた一杯。\n何を食べようかと迷う時間さえ、楽しみのひとつ。\nこの街には、まだまだ出会っていない味がある。",
      draft: false,
      address: "北海道標津郡中標津町東2条北1丁目1-11",
      hours: "11:00〜15:00（麺がなくなり次第終了）",
      closed: "水曜日",
      price: null, access: null, parking: null, phone: null,
      official: "https://murakamiudon.com/", officialLabel: "むらかみうどん 公式サイト",
      sns: null,
      ref: null,
      notice: "営業日程は変わることがあります。訪問前に公式サイトで最新情報をご確認ください。",
      checkedAt: null,
      mapQuery: "むらかみうどん 北海道標津郡中標津町東2条北1丁目1-11",
      lat: null, lng: null,
      schematic: [52, 28]
    }
  ]
};
