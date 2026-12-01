# LINEミニアプリ試作

LIFF SDK を読み込んで初期化し、動作環境とプロフィールを表示するだけの最小構成です。
ビルドは不要で、`public/` の静的ファイルをそのまま公開します。

## 構成

- `public/index.html` 画面
- `public/app.js` LIFF の初期化と表示
- `public/config.js` LIFF ID の設定
- `public/style.css` 見た目
- `.github/workflows/pages.yml` main に入ると GitHub Pages へ公開

## 公開URL

GitHub Pages を有効にすると、次のURLで公開されます。

```
https://nguekwang.github.io/pjt-bd-line-miniapp/
```

このURLを、LINE Developers コンソールのミニアプリチャネルの「エンドポイントURL」に入れます。

## 進め方

1. LINE Developers にログインし、開発者情報を登録する
2. プロバイダーを作る
3. LINEミニアプリチャネルを作る(サービス提供地域は日本)
4. このリポジトリで GitHub Pages を有効にする(Settings → Pages → Source を「GitHub Actions」)
5. チャネルの「エンドポイントURL」に上の公開URLを入れる
6. チャネルに表示される LIFF ID を `public/config.js` の `liffId` に入れ、main に反映する
7. チャネルの LIFF URL(`https://miniapp.line.me/{LIFF ID}`)をスマホのLINEで開く

公開前(未審査)のミニアプリは、チャネルの開発者・テスターとして登録したアカウントだけが開けます。

## 手元で見る

```
npx serve public
```

LIFF ID はURLの `?liffId=...` でも上書きできます。

## 注意

- 顧客の案件情報はこのリポジトリに入れない
- LIFF ID は公開されても問題ない値だが、チャネルシークレット等は入れない
