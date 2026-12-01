(function () {
  var $ = function (id) { return document.getElementById(id); };

  function setStatus(text, isError) {
    $("status").textContent = text;
    $("status").className = isError ? "status error" : "status";
  }

  function addEnv(label, value) {
    var dt = document.createElement("dt");
    dt.textContent = label;
    var dd = document.createElement("dd");
    dd.textContent = String(value);
    $("env").append(dt, dd);
  }

  // URL の ?liffId= で上書きできる(試すとき用)
  var params = new URLSearchParams(location.search);
  var liffId = params.get("liffId") || (window.APP_CONFIG && window.APP_CONFIG.liffId);

  if (!liffId) {
    setStatus("LIFF ID が未設定です。config.js に入れてください。", true);
    return;
  }
  if (typeof liff === "undefined") {
    setStatus("LIFF SDK を読み込めませんでした。", true);
    return;
  }

  liff.init({ liffId: liffId })
    .then(function () {
      setStatus("LIFF の初期化に成功しました。");

      addEnv("LINE内で起動", liff.isInClient() ? "はい" : "いいえ");
      addEnv("OS", liff.getOS());
      addEnv("言語", liff.getLanguage());
      addEnv("SDK版", liff.getVersion());
      addEnv("LINE版", liff.getLineVersion() || "-");
      addEnv("ログイン", liff.isLoggedIn() ? "済み" : "未");

      if (liff.isInClient()) $("close").hidden = false;

      if (!liff.isLoggedIn()) {
        $("login").hidden = false;
        return;
      }
      if (!liff.isInClient()) $("logout").hidden = false;

      return liff.getProfile().then(function (p) {
        $("name").textContent = p.displayName + " さん";
        if (p.pictureUrl) $("avatar").src = p.pictureUrl; else $("avatar").hidden = true;
        $("profile").hidden = false;
      });
    })
    .catch(function (err) {
      setStatus("エラー: " + (err && err.message ? err.message : err), true);
    });

  $("login").addEventListener("click", function () { liff.login(); });
  $("logout").addEventListener("click", function () { liff.logout(); location.reload(); });
  $("close").addEventListener("click", function () { liff.closeWindow(); });
})();
