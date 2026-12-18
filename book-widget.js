/*
 * ワンプッシュでアポ（オンライン説明30分の予約。2026-12-14）
 * <div data-reposul-book data-src="start"></div> を置くと、2週間分の日付のボタンを並べ、押した日の空いている時間を出す（2026-12-18）。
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
    '.rb-dates{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}' +
    '.rb-dates button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;height:54px;border:2px solid #1c9d68;border-radius:10px;background:#fff;color:#14784f;font-weight:800;line-height:1.15}' +
    '.rb-dates button small{font-size:11px;font-weight:700}' +
    '.rb-dates button span{font-size:16px}' +
    '.rb-dates button:hover{background:#eaf6ef}' +
    '.rb-dates button[aria-pressed="true"]{background:#1c9d68;color:#fff}' +
    '.rb-dates button:disabled{cursor:default;border-color:#ddd;background:#f3f3f3;color:#aaa}' +
    '.rb-dates button:focus-visible{outline:3px solid #ffe14d}' +
    '.rb-day{margin:14px 0 0}' +
    '.rb-day b{display:block;font-size:14px;margin-bottom:6px}' +
    '.rb-hint{margin:12px 0 0;font-size:13px;font-weight:700;color:#14784f;text-align:center}' +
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
      '<p class="rb-sub">日付と時間を押して、会社名・お名前・メールを入れるだけ。無理な営業はしません。</p>';
    var list = days || [];
    if (list.some(function (d) { return d.slots && d.slots.length; })) {
      // 日付（2週間分。空きの無い日は押せない）→ 押した日の時間
      html += '<div class="rb-dates">';
      list.forEach(function (d, i) {
        var wd = (/（(.)）/.exec(d.label) || [])[1] || '';
        var md = Number(d.date.slice(5, 7)) + '/' + Number(d.date.slice(8, 10));
        var full = !(d.slots && d.slots.length);
        html += '<button type="button" data-day="' + i + '" aria-pressed="false"' + (full ? ' disabled aria-label="' + esc(d.label) + ' 満席"' : '') + '><span>' + esc(md) + '</span><small>' + esc(wd) + (full ? '・満席' : '') + '</small></button>';
      });
      html += '</div><div class="rb-times"><p class="rb-hint">日付を押すと、空いている時間が出ます</p></div>';
    } else {
      html += '<a class="rb-main" href="' + base + '" target="_blank" rel="noopener" data-rb>日時を選んで予約する</a>';
    }
    html += '<p class="rb-note">会議の URL は前日までにメールでお送りします（Google Meet など）。</p>';
    box.innerHTML = '<div class="rb">' + html + '</div>';
    function bind(root) {
      Array.prototype.forEach.call(root.querySelectorAll('[data-rb]'), function (a) {
        a.addEventListener('click', function () { click(src); });
      });
    }
    bind(box);
    var times = box.querySelector('.rb-times');
    Array.prototype.forEach.call(box.querySelectorAll('[data-day]'), function (btn) {
      btn.addEventListener('click', function () {
        var d = list[Number(btn.getAttribute('data-day'))];
        Array.prototype.forEach.call(box.querySelectorAll('[data-day]'), function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        var h = '<div class="rb-day"><b>' + esc(d.label) + '</b><div class="rb-grid">';
        d.slots.forEach(function (s) {
          h += '<a href="' + base + '&at=' + encodeURIComponent(s.at) + '" target="_blank" rel="noopener" data-rb>' + esc(s.time) + '</a>';
        });
        times.innerHTML = h + '</div></div>';
        bind(times);
      });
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
