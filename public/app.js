(function () {
  "use strict";

  var STAMP_MAX = 10;
  var STAMP_QR_TEXT = "MINIAPP-STAMP"; // 店頭に置くQRの中身
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  var demo = params.get("demo") === "1";
  var liffId = params.get("liffId") || (window.APP_CONFIG && window.APP_CONFIG.liffId);
  var user = null;

  // ---------- 共通 ----------
  function showStatus(text) { $("status").textContent = text; $("status").hidden = false; }

  var toastTimer;
  function toast(text) {
    $("toast").textContent = text;
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $("toast").hidden = true; }, 2200);
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // userId から 10桁の会員番号を作る(表示用)
  function memberNo(userId) {
    var h = 0;
    for (var i = 0; i < userId.length; i++) h = (h * 31 + userId.charCodeAt(i)) >>> 0;
    var s = String(h).padStart(10, "0").slice(-10);
    return s.slice(0, 4) + "-" + s.slice(4, 7) + "-" + s.slice(7);
  }

  // ---------- 保存(この端末だけ) ----------
  function storeKey() { return "miniapp:" + (user ? user.userId : "guest"); }
  function load() {
    try { return JSON.parse(localStorage.getItem(storeKey())) || null; } catch (e) { return null; }
  }
  function save(state) {
    try { localStorage.setItem(storeKey(), JSON.stringify(state)); } catch (e) { /* 保存できなくても表示は続ける */ }
  }
  var state = { stamps: 0, lastStamp: "", coupons: [] };

  // ---------- 画面切り替え ----------
  function route() {
    var page = (location.hash || "#card").slice(1);
    if (!$("page-" + page)) page = "card";
    document.querySelectorAll(".page").forEach(function (el) { el.hidden = el.dataset.page !== page; });
    document.querySelectorAll(".tabbar a").forEach(function (a) {
      a.classList.toggle("active", a.dataset.tab === page);
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  // ---------- 会員証 ----------
  function renderCard() {
    $("name").textContent = user.displayName + " さん";
    if (user.pictureUrl) $("avatar").src = user.pictureUrl; else $("avatar").classList.add("empty");
    var no = memberNo(user.userId);
    $("member-no").textContent = no;

    var qr = qrcode(0, "M");
    qr.addData("MEMBER:" + no.replace(/-/g, ""));
    qr.make();
    $("qr").innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
  }

  // ---------- スタンプ ----------
  function renderStamps() {
    var box = $("stamps");
    box.innerHTML = "";
    for (var i = 0; i < STAMP_MAX; i++) {
      var c = document.createElement("div");
      c.className = "stamp" + (i < state.stamps ? " on" : "");
      c.textContent = i < state.stamps ? "済" : String(i + 1);
      box.appendChild(c);
    }
    $("sum-stamps").textContent = state.stamps;
    var unused = state.coupons.filter(function (c) { return !c.used; });
    $("sum-coupons").textContent = unused.length;
    $("rank").textContent = state.coupons.length >= 3 ? "ゴールド" : state.coupons.length >= 1 ? "シルバー" : "一般";

    var already = state.lastStamp === today();
    $("stamp-msg").textContent = already ? "今日のスタンプは押しました。また来てくださいね。" : "今日はまだ押していません。";

    var list = $("coupons");
    list.innerHTML = "";
    if (!state.coupons.length) {
      var li = document.createElement("li");
      li.className = "empty";
      li.textContent = "まだクーポンはありません";
      list.appendChild(li);
    }
    state.coupons.forEach(function (c, idx) {
      var li = document.createElement("li");
      var t = document.createElement("div");
      t.innerHTML = "<p class='item-title'></p><p class='item-sub'></p>";
      t.querySelector(".item-title").textContent = "次回 10%オフ";
      t.querySelector(".item-sub").textContent = c.date + " 発行" + (c.used ? "(使用済み)" : "");
      li.appendChild(t);
      if (!c.used) {
        var b = document.createElement("button");
        b.className = "mini-btn";
        b.textContent = "使う";
        b.addEventListener("click", function () {
          if (!confirm("店員さんに見せてから押してください。使用済みにしますか?")) return;
          state.coupons[idx].used = true;
          save(state); renderStamps(); toast("クーポンを使いました");
        });
        li.appendChild(b);
      } else {
        li.classList.add("used");
      }
      list.appendChild(li);
    });
  }

  function addStamp() {
    if (state.lastStamp === today()) { toast("スタンプは1日1個までです"); return; }
    state.stamps += 1;
    state.lastStamp = today();
    if (state.stamps >= STAMP_MAX) {
      state.stamps = 0;
      state.coupons.push({ date: today(), used: false });
      toast("10個たまりました。クーポンを1枚お渡しします");
    } else {
      toast("スタンプを1個押しました");
    }
    save(state);
    renderStamps();
  }

  $("scan").addEventListener("click", function () {
    if (demo || !liff.scanCodeV2) { toast("この環境では読み取れません"); return; }
    liff.scanCodeV2().then(function (res) {
      if (res && res.value === STAMP_QR_TEXT) addStamp();
      else toast("スタンプ用のQRではありません");
    }).catch(function (e) { toast("読み取りできませんでした: " + e.message); });
  });

  $("stamp-demo").addEventListener("click", addStamp);

  // ---------- 紹介 ----------
  $("share").addEventListener("click", function () {
    var url = "https://miniapp.line.me/" + liffId;
    if (demo || !liff.isApiAvailable("shareTargetPicker")) {
      toast("この環境では紹介できません");
      return;
    }
    liff.shareTargetPicker([{ type: "text", text: "会員証とスタンプカードのミニアプリです\n" + url }])
      .then(function (res) { if (res) toast("紹介を送りました"); })
      .catch(function (e) { toast("送れませんでした: " + e.message); });
  });

  // ---------- お知らせ ----------
  function renderNews() {
    var list = $("news");
    (window.APP_NEWS || []).forEach(function (n) {
      var li = document.createElement("li");
      li.innerHTML = "<div><p class='item-sub'></p><p class='item-title'></p><p class='item-body'></p></div>";
      li.querySelector(".item-sub").textContent = n.date;
      li.querySelector(".item-title").textContent = n.title;
      li.querySelector(".item-body").textContent = n.body;
      list.appendChild(li);
    });
  }

  // ---------- API一覧 ----------
  window.__liffToast = toast;
  function show(out, ok, value) {
    out.hidden = false;
    out.className = "api-out " + (ok ? "ok" : "ng");
    var text;
    if (!ok) text = "エラー: " + (value && value.code ? "[" + value.code + "] " : "") + (value && value.message ? value.message : value);
    else if (value === undefined) text = "(戻り値なし)";
    else if (typeof value === "object") text = JSON.stringify(value, null, 2);
    else text = String(value);
    out.textContent = text;
  }
  function renderApis() {
    var root = $("api-list");
    (window.LIFF_API_GROUPS || []).forEach(function (g) {
      var sec = document.createElement("section");
      sec.className = "api-group";
      var h = document.createElement("h2"); h.textContent = g.title; sec.appendChild(h);
      g.items.forEach(function (it) {
        var box = document.createElement("div"); box.className = "api-item";
        box.innerHTML = "<div class='api-row'><div><p class='api-name'></p><p class='api-desc'></p></div><button class='mini-btn'>実行</button></div><pre class='api-out' hidden></pre>";
        box.querySelector(".api-name").textContent = it.name;
        box.querySelector(".api-desc").textContent = it.desc;
        if (it.note) { var n = document.createElement("span"); n.className = "api-note"; n.textContent = it.note; box.querySelector(".api-desc").after(n); }
        var out = box.querySelector(".api-out");
        box.querySelector("button").addEventListener("click", function () {
          if (demo) { show(out, false, "お試し表示ではAPIを呼べません"); return; }
          try {
            Promise.resolve(it.run()).then(function (v) { show(out, true, v); }, function (e) { show(out, false, e); });
          } catch (e) { show(out, false, e); }
        });
        sec.appendChild(box);
      });
      root.appendChild(sec);
    });
  }

  // ---------- 起動 ----------
  function start(profile) {
    user = profile;
    state = load() || state;
    renderCard();
    renderStamps();
    renderNews();
    renderApis();
    route();
  }

  if (demo) {
    start({ userId: "Udemo0000000000000000000000000000", displayName: "お試しユーザー", pictureUrl: "" });
    return;
  }
  if (!liffId) { showStatus("LIFF ID が未設定です。"); return; }
  if (typeof liff === "undefined") { showStatus("LIFF SDK を読み込めませんでした。"); return; }

  // liff.use の例: init の前に自作プラグインを登録する
  liff.use({ name: "hello", install: function () { return { say: function () { return "プラグインからこんにちは"; } }; } });

  liff.init({ liffId: liffId })
    .then(function () {
      if (!liff.isLoggedIn()) { liff.login(); return; }
      return liff.getProfile().then(start);
    })
    .catch(function (err) { showStatus("エラー: " + (err && err.message ? err.message : err)); });
})();
