/*
 * ワンプッシュでアポ（オンライン説明30分の予約。2026-12-14）
 * <div data-reposul-book data-src="start"></div> を置くと、空いている日時のボタンを並べる。
 * 空き日時はアプリ（app.reposul.com/demo/slots）から読み、押すとその日時を選んだ予約の画面（/demo/book?at=）が開く。
 * 読めなかったときは「日時を選んで予約する」のボタンだけ出す
 */
(function () {
  var APP = 'https://app.reposul.com';
  var boxes = document.querySelectorAll('[data-reposul-book]');
  if (!boxes.length) return;

  var css =
    '.rb{border:3px solid #1c1c1a;border-radius:14px;background:#fff;padding:18px 16px;box-shadow:5px 5px 0 #1c1c1a;max-width:760px;margin:28px auto;font-family:inherit;color:#1c1c1a;text-align:left}' +
    '.rb-tag{display:inline-block;background:#ffe14d;border:2px solid #1c1c1a;border-radius:999px;padding:2px 12px;font-size:12px;font-weight:900}' +
    '.rb h3{margin:8px 0 2px;font-size:clamp(19px,4.6vw,24px);font-weight:900;line-height:1.35}' +
    '.rb p.rb-sub{margin:0 0 12px;font-size:13px;color:#555}' +
    '.rb-day{margin:10px 0 0}' +
    '.rb-day b{display:block;font-size:14px;margin-bottom:6px}' +
    '.rb-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}' +
    '@media(min-width:620px){.rb-grid{grid-template-columns:repeat(7,1fr)}}' +
    '.rb-grid a{display:flex;align-items:center;justify-content:center;height:44px;border:2px solid #1c9d68;border-radius:10px;background:#fff;color:#14784f;font-weight:800;font-size:15px;text-decoration:none}' +
    '.rb-grid a:hover{background:#eaf6ef}' +
    '.rb-more{display:block;margin-top:14px;text-align:center;font-weight:800;color:#14784f;font-size:14px}' +
    '.rb-main{display:flex;align-items:center;justify-content:center;height:54px;margin-top:6px;border-radius:12px;background:#1c9d68;color:#fff;font-weight:900;font-size:17px;text-decoration:none;box-shadow:0 5px 0 #14784f}' +
    '.rb-note{margin-top:10px;font-size:12px;color:#666;text-align:center}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function click(where) {
    try { gtag('event', 'cta_book', { where: where }); } catch (e) {}
  }

  function render(box, days) {
    var src = (box.getAttribute('data-src') || 'site').replace(/[^\w-]/g, '');
    var base = APP + '/demo/book?src=' + encodeURIComponent(src);
    var html =
      '<span class="rb-tag">無料・30分・オンライン</span>' +
      '<h3>画面を見ながらの説明を、ワンプッシュで予約</h3>' +
      '<p class="rb-sub">ご都合のよい日時を押して、会社名・お名前・メールを入れるだけ。無理な営業はしません。</p>';
    var shown = (days || []).filter(function (d) { return d.slots && d.slots.length; }).slice(0, 3);
    if (shown.length) {
      shown.forEach(function (d) {
        html += '<div class="rb-day"><b>' + esc(d.label) + '</b><div class="rb-grid">';
        d.slots.forEach(function (s) {
          html += '<a href="' + base + '&at=' + encodeURIComponent(s.at) + '" target="_blank" rel="noopener" data-rb>' + esc(s.time) + '</a>';
        });
        html += '</div></div>';
      });
      html += '<a class="rb-more" href="' + base + '" target="_blank" rel="noopener" data-rb>ほかの日時を見る →</a>';
    } else {
      html += '<a class="rb-main" href="' + base + '" target="_blank" rel="noopener" data-rb>日時を選んで予約する</a>';
    }
    html += '<p class="rb-note">会議の URL は前日までにメールでお送りします（Google Meet など）。</p>';
    box.innerHTML = '<div class="rb">' + html + '</div>';
    Array.prototype.forEach.call(box.querySelectorAll('[data-rb]'), function (a) {
      a.addEventListener('click', function () { click(src); });
    });
  }

  Array.prototype.forEach.call(boxes, function (b) { render(b, null); });
  fetch(APP + '/demo/slots', { mode: 'cors' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j) return;
      Array.prototype.forEach.call(boxes, function (b) { render(b, j.days); });
    })
    .catch(function () {});
})();
