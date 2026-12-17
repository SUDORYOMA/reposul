/*
 * ワンプッシュ問い合わせ（2026-12-15）：画面の右下にずっと浮かぶボタン。
 * 押すとメールアドレスの欄が1つだけ出て、入れて押せば運営に届く（app.reposul.com/demo/quick）。
 * 下に固定の帯（.dock・#cv-bar）がある画面では、その上に浮かべる
 */
(function () {
  var API = 'https://app.reposul.com/demo/quick';
  var css =
    '.qa-root{position:fixed;z-index:60;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(var(--qa-b,16px) + env(safe-area-inset-bottom,0px));font-family:"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif;color:#1c1c1a}' +
    '.qa-btn{display:flex;align-items:center;gap:8px;height:52px;padding:0 18px 0 14px;border:2.5px solid #1c1c1a;border-radius:999px;background:#ffe07a;color:#1c1c1a;font:900 15px/1 inherit;cursor:pointer;box-shadow:4px 4px 0 #1c1c1a;font-family:inherit}' +
    '.qa-btn:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #1c1c1a}' +
    '.qa-btn svg{flex:none}' +
    '.qa-card{position:absolute;right:0;bottom:64px;width:min(330px,calc(100vw - 28px));background:#fff;border:2.5px solid #1c1c1a;border-radius:14px;box-shadow:5px 5px 0 #1c1c1a;padding:16px;animation:qa-in .25s cubic-bezier(.22,1,.36,1)}' +
    '@keyframes qa-in{from{opacity:0;transform:translateY(8px)}}' +
    '.qa-card[hidden]{display:none}' +
    '.qa-x{position:absolute;top:4px;right:6px;width:36px;height:36px;border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:#55554f}' +
    '.qa-card b{display:block;font-size:16px;font-weight:900;padding-right:28px}' +
    '.qa-card p{margin:4px 0 10px;font-size:12.5px;color:#55554f;line-height:1.6}' +
    '.qa-card input[type=email]{box-sizing:border-box;width:100%;height:48px;padding:0 12px;border:2px solid #1c1c1a;border-radius:8px;font-size:16px;font-family:inherit}' +
    '.qa-card input[type=email]:focus{outline:3px solid #ffe07a;outline-offset:1px}' +
    '.qa-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}' +
    '.qa-send{display:block;width:100%;height:50px;margin-top:10px;border:0;border-radius:10px;background:#1a7a4c;color:#fff;font:900 16px/1 inherit;font-family:inherit;cursor:pointer;box-shadow:0 4px 0 #125c38}' +
    '.qa-send:disabled{opacity:.6;cursor:default}' +
    '.qa-err{margin-top:8px;color:#c0392b;font-size:13px;font-weight:700}' +
    '.qa-done{font-size:14px;line-height:1.7}' +
    '.qa-done strong{display:block;font-size:17px;color:#1a7a4c;margin-bottom:2px}' +
    '@media print{.qa-root{display:none}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var mail = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
  var box = document.createElement('div');
  box.className = 'qa-root';
  box.innerHTML =
    '<div class="qa-card" id="qa-card" role="dialog" aria-labelledby="qa-t" hidden>' +
    '<button type="button" class="qa-x" aria-label="閉じる">×</button>' +
    '<form class="qa-f" novalidate>' +
    '<b id="qa-t">メールアドレスだけで問い合わせ</b>' +
    '<p>入れて押すだけ。担当者から1営業日以内にメールでご連絡します。売り込みの電話はしません。</p>' +
    '<input type="email" name="email" required autocomplete="email" inputmode="email" placeholder="example@company.co.jp" aria-label="メールアドレス">' +
    '<input type="text" name="website" class="qa-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<button type="submit" class="qa-send">この内容で問い合わせる</button>' +
    '<div class="qa-err" role="alert" hidden></div>' +
    '</form>' +
    '<div class="qa-done" hidden><strong>送りました！</strong>1営業日以内に、入れていただいたメールアドレスへご連絡します。</div>' +
    '</div>' +
    '<button type="button" class="qa-btn" aria-expanded="false" aria-controls="qa-card">' + mail + 'ワンプッシュ問い合わせ</button>';
  document.body.appendChild(box);

  var btn = box.querySelector('.qa-btn'), card = box.querySelector('.qa-card'), f = box.querySelector('.qa-f');
  var input = f.querySelector('[name=email]'), send = f.querySelector('.qa-send'), err = f.querySelector('.qa-err');
  var openedAt = 0;
  function ev(name, p) { try { gtag('event', name, p || {}); } catch (e) {} }
  function open() {
    card.hidden = false; btn.setAttribute('aria-expanded', 'true');
    if (!openedAt) openedAt = Date.now();
    if (!f.hidden) setTimeout(function () { input.focus(); }, 50);
    ev('quick_ask_open', {});
  }
  function close() { card.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', function () { card.hidden ? open() : close(); });
  box.querySelector('.qa-x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) { close(); btn.focus(); } });

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'メールアドレスを確かめてください'; err.hidden = false; input.focus(); return; }
    send.disabled = true; send.textContent = '送っています…';
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, page: location.href.split('#')[0], website: f.website.value, ms: Date.now() - openedAt })
    })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        if (!j.ok) throw new Error(j.error || '');
        f.hidden = true; box.querySelector('.qa-done').hidden = false;
        ev('generate_lead', { place: 'quick_ask' });
      })
      .catch(function (x) {
        err.textContent = (x && x.message) || '送れませんでした。時間をおいてお試しください';
        err.hidden = false; send.disabled = false; send.textContent = 'この内容で問い合わせる';
      });
  });

  // 下に固定の帯があれば、その上に浮かべる
  function place() {
    var h = 16, bw = btn.getBoundingClientRect(), left = innerWidth - Math.max(bw.width, 200) - 20;
    ['.dock', '#cv-bar', '.count'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el || el.classList.contains('hide') || el.classList.contains('off')) return;
      var cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || r.height === 0) return;
      if (r.bottom >= innerHeight - 60 && r.right > left) h = Math.max(h, innerHeight - r.top + 10);
    });
    box.style.setProperty('--qa-b', h + 'px');
  }
  place();
  addEventListener('resize', place);
  addEventListener('scroll', place, { passive: true });
  setInterval(place, 800);
})();
