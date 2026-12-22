import { Parser } from "budoux/module/parser.js";
import { model } from "budoux/module/data/models/ja.js";
(function () {
  var parser = new Parser(model);
  var JA = /[\u3040-\u30ff\u4e00-\u9fff]/;
  var SKIP = "script,style,noscript,textarea,select,option,pre,code,svg,label,input,button.st-close,[contenteditable],[data-no-kaigyo]";
  var css = document.createElement("style");
  css.textContent = "kz-t{display:block;min-width:0}td .kz,th .kz,td.kz,th.kz{overflow-wrap:break-word!important}.kz{word-break:keep-all;overflow-wrap:anywhere;line-break:strict;text-wrap:pretty}h1.kz,h2.kz,h3.kz,h4.kz,.kz-s{text-wrap:balance}p,li,dd{text-wrap:pretty}";
  document.head.appendChild(css);
  // 文字を持つ、いちばん内側のかたまり（中に別のかたまりがあるものは、その中だけを直す）
  function texts(el) {
    var out = [];
    (function walk(n) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) out.push(c);
        else if (c.nodeType === 1) {
          if (c.tagName === "BR") { out.push(null); continue; }
          if (c.tagName === "WBR" || c.matches(SKIP)) continue;
          var d = getComputedStyle(c).display;
          if (d === "inline" || d === "contents" ) walk(c);
          else if (d === "none") continue;
          else if (d.indexOf("inline") === 0) out.push(null);
          else { out.push(null); if (!JA.test(c.textContent)) continue; c.setAttribute("data-kz-in", ""); }
        }
      }
    })(el);
    return out;
  }
  function split(nodes) {
    var full = nodes.map(function (n) { return n.data; }).join("");
    if (!JA.test(full)) return false;
    // 「｜」「＋」などは行の頭に来ないように、その後ろで切る
    var cuts = parser.parseBoundaries(full).map(function (i) { while (i < full.length && /[｜|＋／・〜～\/]/.test(full[i])) i++; return i; })
      .filter(function (i, j, all) { return i < full.length && all.indexOf(i) === j; }), at = 0, k = 0;
    nodes.forEach(function (n) {
      var end = at + n.data.length, parts = [], from = at;
      while (k < cuts.length && cuts[k] < end) {
        if (cuts[k] >= from) { parts.push(full.slice(from, cuts[k])); from = cuts[k]; }
        k++;
      }
      if (parts.length) {
        parts.push(full.slice(from, end));
        var f = document.createDocumentFragment();
        parts.forEach(function (p, i) { if (i) f.appendChild(document.createElement("wbr")); if (p) f.appendChild(document.createTextNode(p)); });
        n.parentNode.replaceChild(f, n);
      }
      at = end;
    });
    return true;
  }
  function run(root) {
    var todo = [];
    // flex・grid の中に直接ある文字は、そのまま切ると別々の部品になってしまうので、先に1つに包む
    root.querySelectorAll("body *").forEach(function (el) {
      if (el.closest(SKIP) || !/flex|grid/.test(getComputedStyle(el).display)) return;
      [].slice.call(el.childNodes).forEach(function (n) {
        if (n.nodeType !== 3 || !JA.test(n.data)) return;
        var w = document.createElement("kz-t"); el.replaceChild(w, n); w.appendChild(n);
      });
    });
    root.querySelectorAll("body *").forEach(function (el) {
      if (el.closest(SKIP) ) return;
      var has = false;
      for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 ? JA.test(c.data) : c.nodeType === 1 && /^(A|B|STRONG|EM|MARK|SPAN|SMALL|I|U)$/.test(c.tagName)) { has = true; break; }
      if (!has) return;
      var st = getComputedStyle(el), d = st.display;
      if (d === "inline" || d === "none" || d === "contents" || /flex|grid/.test(d) || st.whiteSpace !== "normal" || st.writingMode !== "horizontal-tb") return;
      var t = texts(el);
      var len = t.reduce(function (n, x) { return n + (x ? x.data.trim().length : 0); }, 0);
      if (len) todo.push([el, t, len]);
    });
    todo.forEach(function (x) {
      var group = [], did = false;
      x[1].concat([null]).forEach(function (n) {
        if (n) group.push(n);
        else { if (group.length) did = split(group) || did; group = []; }
      });
      if (did) { x[0].classList.add("kz"); if (x[2] <= 40) x[0].classList.add("kz-s"); }
    });
    // 列の多い表は、文節でまとめると横にはみ出すことがある。そのときは表だけ元の折り返しに戻す
    root.querySelectorAll("table").forEach(function (tb) {
      if (tb.offsetWidth <= tb.parentNode.clientWidth + 1) return;
      tb.querySelectorAll(".kz").forEach(function (el) { el.classList.remove("kz", "kz-s"); });
    });
    // 切れ目を入れなかった中のかたまりには、折り返しの決まりを引き継がせない
    root.querySelectorAll("[data-kz-in]").forEach(function (el) { el.removeAttribute("data-kz-in"); if (!el.classList.contains("kz")) el.style.wordBreak = "normal"; });
  }
  function go() { try { run(document); } catch (e) { /* 改行だけの飾りなので、失敗しても画面はそのまま */ } }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
