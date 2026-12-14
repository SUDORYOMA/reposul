# レポスル 製品サイト（reposul.com のLP）

建設業向け日報・工数管理アプリ「レポスル」（株式会社SIXMATE）の製品サイト。静的HTML/CSS/JS、ビルドなし、GitHub Pages で公開（`CNAME` を消さない）。

## 構成
- `index.html` トップ（LP）、`case.html` 導入事例、`agent.html` 代理店募集
- `blog/` ブログ記事（連番で公開中）
- AI の読み込みは学習・検索とも robots.txt で断る（2026-12-04 利用者と決定。llms.txt はやめた。GitHub Pages なので名乗ってくる AI を門前払いにはできない）
- 詳細は README.md

## ルール
- main に push すると即公開。表示（PC・スマホ）を確認してから push
- 盛った表現・誇大広告はしない。機能は実装済みのものだけ書く
- アプリ本体は別リポジトリ `reposul-next`。機能名・画面名はそちらに合わせる

## 名前と入口（2026-11-20 利用者と決定）
- lp.reposul.com（index.html）は「レポスル日報」。ヘッダーに料金・お問い合わせ（すぐ問い合わせの画面へ）・「詳しくはこちら！」（home.html）。広い PC はロゴの横に日報管理／工事原価／労務管理の切り替え（工事原価・労務管理は「近日公開！」で genka.html・roumu.html）
- スライドは6つ（LINEログイン・ホワイトボード感覚の予定表と作業車・予定から日報・QR・集計と請求書・他にもこんな機能が！）。スマホのヘッダーはお問い合わせとメニューだけ（料金はメニューの中）
- アプリの紹介：原価＝案件ごとの原価管理・人工は日報管理から同期・工事原価の案件は日報管理にも同期／労務＝日報管理と打刻で勤怠管理まで。※セット契約で割引あり
- home.html はシン・レポスルの内容。旧レポスルのログイン・スマホアプリ（ストア）の案内は載せない
- スライドは動く（2026-11-20）：01 LINE の「予定表を見る」→ 予定表／02 ホワイトボード（画面と同じ形の HTML の見本。割り振りされていない作業員をドラッグして現場へ）／03 予定の「日報を作る」→ 日報 → 同意 → サインを書く／04 QR を読む → 「○○さんを追加しました」／05 出勤簿 →「出面帳」を押して切り替え。今のシーンだけくり返す。画面は公開デモから `reposul-next/docs/flow/lp-capture.mjs` で撮り、押す場所（画像の中の％）は lp1/img/spots.json。アニメの状態のクラスに `show` は使わない（舞台の `.show` とぶつかる）
- はじめのコマ：「建設業の事務作業は レポスルで完結」「スマホひとつで全てができる」「デモを試す」「お問い合わせ」

## Google 広告のタグ（2026-11-24）
- すべてのページの </head> の直前に Google タグ（gtag.js・AW-16769513601）。新しいページを足したら同じものを入れる
- アイコン（2026-11-24）：favicon.ico・favicon.png（512）・apple-touch-icon.png はアプリ（reposul-next）と同じ、余白を切ったスマホと日報・作業員・グラフの絵。全ページの </head> の前に3つの link を入れる

## シェアしたときの画像（og-image.png。2026-11-27）
- LINE・SNS に URL を貼ると出る画像。トップのはじめのコマと同じ漫画の形（網点の現場・コマ枠・「ドン！！」・黄色の「レポスルで完結」・スマホの予定表・「LINEから日報！」）
- アプリの公開デモ（app.reposul.com/demo）の画像の元は `og/demo.html`（`node og/build.mjs demo` で reposul-next/src/app/demo/opengraph-image.png に書く。向こうでコミットする）。ログインは `og/login.html`（`node og/build.mjs login`。スマホの中身は `node og/shot-login.mjs` で本番のログインの画面を撮る）
- 元は `og/og.html`。直したら `node og/build.mjs`（reposul-next の docs/flow/cdp.mjs で Chrome を使う）で 1200×630 に撮り直す

## AIで自社制作との比べ（#vs-ai。2026-12-05 利用者と決定）
- index.html と home.html の料金のすぐ下。AIで自社制作（初期費用＝製作費＋制作時間・毎月の6項目で合計5万円以上・データが増えるほど上がる・保守の知識と時間）とレポスル（初期費用 最大20万円・月額 最大5.5万円のみ・データが増えても変わらない・サポート／保守 0円）
- 同じ中身を営業資料（OneDrive の「レポスルのご案内.pdf」16ページ・「レポスル代理店募集資料.pptx」8枚目）にも入れた。金額を変えるときは3か所とも

## 広告から問い合わせを増やす（2026-12-06 利用者と決定）
- 広告から来た人のための短いページ `start.html`（noindex。スライドなしで お悩み → できること → 料金 → 安心 → ボタン。スマホは下に「LINEで相談」「デモを試す」が残る）。広告のリンク先はここにする
- 「LINEで相談」はレポスル公式の LINE https://lin.ee/vdqIVphA（2026-12-06 利用者が指定。現場の人のログイン用の公式LINE lin.ee/6gVJ9Q2 とは別）（start.html・トップの最後・詳しくの問い合わせ欄）。代理店募集（agent.html）は代理店応募用の LINE のまま（lin.ee/ub2rCEa）
- 計測は `track.js`（全ページの </body> の前）：LINE・デモ・問い合わせのボタンを押したら Google 広告へ cta_line・cta_demo・cta_contact。コンバージョンのラベルをもらったら track.js の LABELS に入れる
- 問い合わせを送り終えた画面（app.reposul.com/demo/contact?…&sent=1）はアプリ側でタグを置いた。電話番号は任意

## ワンプッシュでアポ（2026-12-14 利用者と決定）
- `book-widget.js`：`<div data-reposul-book data-src="どこ"></div>` を置くと、オンライン説明（30分）の空いている日時（app.reposul.com/demo/slots から読む。直近3日）をボタンで出す。押すとその日時を選んだ予約の画面（app.reposul.com/demo/book?at=&src=）が開く。読めないときは「日時を選んで予約する」のボタンだけ。押したら Google 広告へ cta_book
- 置いている所：start.html（ヒーローの下・最後）、blog/nippou-app-hikaku.html と nippou-app-hikaku-lp.html（比較表のあと・相談フォームの前）

## トップ（index.html）の uo10.jp 風の飾り（2026-12-14 利用者と決定）
- メニュー：右上の「MENU ＝」（PC もスマホも）→ 黒い網点の全画面。項目の文字はタイプライターのように左から出る（.tw・--i の順番。動きを減らす設定では出さない）。ヘッダーはメニューの上に残り、2本線が × になる
- 選択枠の飾り（.sel：細い枠と四隅の小さな四角）：動画2本・比べるカードのレポスル側・シリーズのカード（触れたときだけ）
- 白抜きの大きな番号（01 と右下の小さな四角）：お悩みの6つ（CSS の counter）・シリーズの3つ（.num-o）

## ワンプッシュ問い合わせ（2026-12-15 利用者と決定）
- `quick-ask.js`：右下にずっと浮かぶ「ワンプッシュ問い合わせ」→ メールアドレスの欄1つ → app.reposul.com/demo/quick が運営にメール（返信先はお客様）。成功で Google 広告へ generate_lead（place: quick_ask）
- 下に固定の帯（.dock・#cv-bar・トップの .count）があれば、その上に浮かべる
- 置いている所：index.html・start.html・blog/nippou-app-hikaku.html・nippou-app-hikaku-lp.html
