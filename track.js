/* 広告の計測（2026-12-06 利用者と決定）
   「LINEで相談」「デモを試す」「お問い合わせ・資料請求」を押したとき、home.html のフォームを送ったときに Google 広告へ印を送る。
   - イベント名：cta_line・cta_demo・cta_contact・form_contact（Google 広告の「コンバージョン」に使える）
   - Google 広告でコンバージョンを作ってラベル（AW-16769513601/xxxx の xxxx）をもらったら LABELS に入れる。空なら印だけ送る
   - 問い合わせを送り終えた画面（app.reposul.com/demo/contact?…&sent=1）にもアプリ側でタグを置いてある
   すべてのページの </body> の前で読む（Google タグのあと） */
(function () {
  var AW = "AW-16769513601";
  var LABELS = { line: "", demo: "", contact: "" };

  function kindOf(href) {
    if (/\/\/(lin\.ee|line\.me|liff\.line\.me)\//.test(href)) return "line";
    if (/\/\/app\.reposul\.com\/demo\/contact/.test(href)) return "contact";
    if (/\/\/app\.reposul\.com\/demo(\/|\?|#|$)/.test(href)) return "demo";
    return null;
  }

  function send(kind, extra) {
    if (typeof window.gtag !== "function") return;
    var p = { page_path: location.pathname, transport_type: "beacon" };
    for (var k in extra || {}) p[k] = extra[k];
    window.gtag("event", "cta_" + kind, p);
    if (LABELS[kind]) window.gtag("event", "conversion", { send_to: AW + "/" + LABELS[kind], transport_type: "beacon" });
  }

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var kind = kindOf(a.href);
    if (kind) send(kind, { link_url: a.href });
  }, true);

  var form = document.getElementById("contact-form");
  if (form) form.addEventListener("submit", function () { send("contact", { form: "home" }); });
})();
