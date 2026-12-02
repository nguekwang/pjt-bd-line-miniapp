// LIFF API を1つずつ試すページ
// 参照: @line/liff 2.32.0 の型定義(全モジュール)
(function () {
  "use strict";

  var self = function () { return location.origin + location.pathname; };
  var mask = function (s) { return s ? s.slice(0, 10) + "…(" + s.length + "文字)" : s; };
  var day = function (offset) { var d = new Date(); d.setDate(d.getDate() + offset); return d; };

  // run: 戻り値か Promise を返す。note: 使える条件
  window.LIFF_API_GROUPS = [
    { title: "環境を知る", items: [
      { name: "liff.id", desc: "このアプリのLIFF ID", run: function () { return liff.id; } },
      { name: "liff.ready", desc: "初期化の完了を待つ", run: function () { return liff.ready.then(function () { return "初期化済み"; }); } },
      { name: "liff.getOS", desc: "端末のOS", run: function () { return liff.getOS(); } },
      { name: "liff.getAppLanguage", desc: "LINEアプリの言語", run: function () { return liff.getAppLanguage(); } },
      { name: "liff.getLanguage", desc: "ブラウザの言語(旧API)", run: function () { return liff.getLanguage(); } },
      { name: "liff.getVersion", desc: "LIFF SDKの版", run: function () { return liff.getVersion(); } },
      { name: "liff.getLineVersion", desc: "LINEアプリの版", run: function () { return liff.getLineVersion(); } },
      { name: "liff.isInClient", desc: "LINEの中で開いているか", run: function () { return liff.isInClient(); } },
      { name: "liff.isLoggedIn", desc: "ログイン済みか", run: function () { return liff.isLoggedIn(); } },
      { name: "liff.isSubWindow", desc: "サブウィンドウの中か", run: function () { return liff.isSubWindow(); } },
      { name: "liff.getContext", desc: "起動元の情報", run: function () { return liff.getContext(); } },
      { name: "liff.getIsVideoAutoPlay", desc: "動画の自動再生設定", run: function () { return liff.getIsVideoAutoPlay(); } },
      { name: "liff.isApiAvailable", desc: "各APIが使えるか", run: function () {
        var names = ["shareTargetPicker", "multipleLiffTransition", "subwindowOpen", "scanCode", "scanCodeV2", "getAdvertisingId", "addToHomeScreen", "bluetoothLeFunction", "skipChannelVerificationScreen", "createShortcutOnHomeScreen", "iap"];
        var out = {};
        names.forEach(function (n) { try { out[n] = liff.isApiAvailable(n); } catch (e) { out[n] = "判定不可"; } });
        return out;
      } }
    ] },

    { title: "ユーザーを知る", items: [
      { name: "liff.getProfile", desc: "名前・アイコン・ひとこと", run: function () { return liff.getProfile(); } },
      { name: "liff.getFriendship", desc: "公式アカウントと友だちか", note: "公式アカウントのリンクが必要", run: function () { return liff.getFriendship(); } },
      { name: "liff.getDecodedIDToken", desc: "IDトークンの中身", note: "openid が必要", run: function () { return liff.getDecodedIDToken(); } },
      { name: "liff.getIDToken", desc: "IDトークン(先頭だけ表示)", run: function () { return mask(liff.getIDToken()); } },
      { name: "liff.getAccessToken", desc: "アクセストークン(先頭だけ表示)", run: function () { return mask(liff.getAccessToken()); } },
      { name: "liff.getProfilePlus", desc: "追加のプロフィール", note: "一部のチャネルのみ", run: function () { return liff.getProfilePlus(); } },
      { name: "liff.getAId", desc: "広告ID", note: "一部のチャネルのみ", run: function () { return liff.getAId(); } },
      { name: "liff.permission.query", desc: "権限ごとの許可状態", run: function () {
        var names = ["profile", "chat_message.write", "openid", "email"];
        return Promise.all(names.map(function (n) {
          return liff.permission.query(n).then(function (r) { return [n, r.state]; }, function (e) { return [n, e.message]; });
        })).then(function (rows) { var o = {}; rows.forEach(function (r) { o[r[0]] = r[1]; }); return o; });
      } },
      { name: "liff.permission.getGrantedAll", desc: "許可済みの権限", run: function () { return liff.permission.getGrantedAll(); } },
      { name: "liff.permission.requestAll", desc: "未許可の権限をまとめて求める", run: function () { return liff.permission.requestAll().then(function () { return "許可画面を出しました"; }); } },
      { name: "liff.login", desc: "ログインし直す", run: function () { liff.login({ redirectUri: self() + "#api" }); return "ログイン画面へ移動"; } },
      { name: "liff.logout", desc: "ログアウト", note: "外部ブラウザのみ意味あり", run: function () { liff.logout(); return "ログアウトしました"; } }
    ] },

    { title: "メッセージ・紹介", items: [
      { name: "liff.sendMessages", desc: "開いたトークに送る", note: "トークから開いたときのみ", run: function () {
        return liff.sendMessages([{ type: "text", text: "ミニアプリから送りました" }]).then(function () { return "送信しました"; });
      } },
      { name: "liff.shareTargetPicker", desc: "友だちを選んで送る", note: "コンソールで有効化が必要", run: function () {
        return liff.shareTargetPicker([{ type: "text", text: "ミニアプリの紹介です\n" + liff.permanentLink.createUrl() }], { isMultiple: true })
          .then(function (r) { return r ? r : "キャンセルされました"; });
      } },
      { name: "liff.requestFriendship", desc: "公式アカウントの友だち追加を促す", note: "公式アカウントのリンクが必要", run: function () {
        return liff.requestFriendship().then(function () { return "友だち追加の画面を出しました"; });
      } }
    ] },

    { title: "画面・URL", items: [
      { name: "liff.openWindow", desc: "LINE内ブラウザで開く", run: function () { liff.openWindow({ url: "https://developers.line.biz/ja/docs/line-mini-app/develop/develop-overview/", external: false }); return "開きました"; } },
      { name: "liff.openWindow external", desc: "外部ブラウザで開く", run: function () { liff.openWindow({ url: "https://developers.line.biz/ja/docs/line-mini-app/develop/develop-overview/", external: true }); return "開きました"; } },
      { name: "liff.permanentLink.createUrl", desc: "今のページの共有URL", run: function () { return liff.permanentLink.createUrl(); } },
      { name: "liff.permanentLink.createUrlBy", desc: "指定ページの共有URL", run: function () { return liff.permanentLink.createUrlBy(self() + "#stamp"); } },
      { name: "liff.permanentLink.setExtraQueryParam", desc: "共有URLに値を足す", run: function () {
        liff.permanentLink.setExtraQueryParam("from=api");
        var url = liff.permanentLink.createUrl();
        liff.permanentLink.setExtraQueryParam("");
        return url;
      } },
      { name: "liff.createShortcutOnHomeScreen", desc: "ホーム画面に追加", note: "認証済みミニアプリのみ", run: function () {
        return liff.createShortcutOnHomeScreen({ url: "https://miniapp.line.me/" + liff.id }).then(function () { return "追加画面を出しました"; });
      } },
      { name: "liff.subWindow.open", desc: "サブウィンドウで開く", note: "ミニアプリのみ", run: function () {
        liff.subWindow.on("submit", function (m) { window.__liffToast && window.__liffToast("サブウィンドウから: " + JSON.stringify(m)); });
        liff.subWindow.on("close", function () { window.__liffToast && window.__liffToast("サブウィンドウを閉じました"); });
        return liff.subWindow.open({ url: self() + "?sub=1#api", appData: { from: "main" } }).then(function () { return "開きました"; });
      } },
      { name: "liff.subWindow.getAppData", desc: "親から渡された値", note: "サブウィンドウ内のみ", run: function () { return liff.subWindow.getAppData(); } },
      { name: "liff.subWindow.submit", desc: "親に値を返して閉じる", note: "サブウィンドウ内のみ", run: function () { return liff.subWindow.submit({ result: "ok" }); } },
      { name: "liff.subWindow.cancel", desc: "親にキャンセルを返す", note: "サブウィンドウ内のみ", run: function () { return liff.subWindow.cancel({ result: "cancel" }); } },
      { name: "liff.subWindow.close", desc: "サブウィンドウを閉じる", note: "サブウィンドウ内のみ", run: function () { return liff.subWindow.close(); } },
      { name: "liff.closeWindow", desc: "ミニアプリを閉じる", run: function () { liff.closeWindow(); return "閉じます"; } }
    ] },

    { title: "端末の機能", items: [
      { name: "liff.scanCodeV2", desc: "QRコードを読む", note: "コンソールでON", run: function () { return liff.scanCodeV2(); } },
      { name: "liff.calendar.getEvents", desc: "端末の予定を読む(今日から7日)", note: "新しいAPI", run: function () {
        return liff.calendar.getEvents({ startTime: day(0), endTime: day(7) });
      } },
      { name: "liff.calendar.showEventCreationModal", desc: "予定の登録画面を出す", note: "新しいAPI", run: function () {
        var s = day(1); s.setHours(12, 0, 0, 0); var e = new Date(s); e.setHours(13);
        return liff.calendar.showEventCreationModal({ title: "ミニアプリから登録", startTime: s, endTime: e, isAllDay: false })
          .then(function () { return "登録画面を出しました"; });
      } },
      { name: "liff.activity.getCallState", desc: "通話中か", note: "新しいAPI", run: function () { return liff.activity.getCallState(); } },
      { name: "liff.activity.getRecordingState", desc: "録音中か", note: "新しいAPI", run: function () { return liff.activity.getRecordingState(); } },
      { name: "liff.i18n.setLang", desc: "LIFFの表示言語を英語に", run: function () { return liff.i18n.setLang("en").then(function () { return "en にしました"; }); } }
    ] },

    { title: "課金(アプリ内課金)", items: [
      { name: "liff.iap.requestConsentAgreement", desc: "課金の同意画面", note: "課金の申請が必要", run: function () { return liff.iap.requestConsentAgreement().then(function () { return "同意画面を出しました"; }); } },
      { name: "liff.iap.getPlatformProducts", desc: "商品の価格を取る", note: "課金の申請が必要", run: function () { return liff.iap.getPlatformProducts({ productIds: ["sample_item"] }); } },
      { name: "liff.iap.createPayment", desc: "支払いを始める", note: "注文番号はサーバーで発行", run: function () {
        throw new Error("注文番号を発行するサーバーが無いため実行しません");
      } }
    ] },

    { title: "プラグイン", items: [
      { name: "liff.use", desc: "自作プラグインを呼ぶ", run: function () { return liff.$hello ? liff.$hello.say() : "未登録"; } }
    ] }
  ];
})();
