/* Shared helpers for every page. Plain JS, no dependencies. */
(function () {
  "use strict";

  var DEFAULTS = {
    brand: "JMI Hub",
    legalName: "",
    location: "",
    defaultCity: "",
    defaultState: "",
    email: "",
    phone: "",
    formEndpoint: "",
    payLinks: { starter: "", pro: "", full: "" }
  };
  var user = window.JMI_CONFIG || {};
  var cfg = Object.assign({}, DEFAULTS, user);
  cfg.payLinks = Object.assign({}, DEFAULTS.payLinks, user.payLinks || {});
  cfg.legalName = cfg.legalName || cfg.brand;

  var SVGNS = "http://www.w3.org/2000/svg";

  /* ---------- DOM ---------- */

  /** <svg><use/></svg> from the icon sprite. Names come from our own code only. */
  function icon(name, cls) {
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("class", "i" + (cls ? " " + cls : ""));
    svg.setAttribute("aria-hidden", "true");
    var use = document.createElementNS(SVGNS, "use");
    use.setAttribute("href", "/assets/icons.svg#" + name);
    svg.appendChild(use);
    return svg;
  }

  function append(node, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { append(node, c); }); return; }
    node.appendChild(child.nodeType ? child : document.createTextNode(String(child)));
  }

  /** el("div", {class: "x", text: "hi"}, child, "text", [more]) - never uses innerHTML. */
  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === false || v == null) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k.slice(0, 2) === "on" && typeof v === "function") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }

  /* ---------- text / phone / place ---------- */

  function clamp(s, n) {
    s = String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
    return s.length > n ? s.slice(0, n).trim() : s;
  }

  /** US phone digits only (10). Drops a leading 1. */
  function digits(s) {
    var d = String(s == null ? "" : s).replace(/\D/g, "");
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    return d.slice(0, 10);
  }

  function fmtPhone(s) {
    var d = digits(s);
    return d.length === 10 ? "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6) : "";
  }

  function telHref(s) {
    var d = digits(s);
    return d.length === 10 ? "tel:+1" + d : "";
  }

  /** "Panama City, FL" -> {city: "Panama City", state: "FL"} */
  function parsePlace(s) {
    s = clamp(s, 60);
    var m = /^(.*\S)\s*,\s*([A-Za-z]{2})$/.exec(s);
    return m ? { city: m[1], state: m[2].toUpperCase() } : { city: s, state: "" };
  }

  /* ---------- color ---------- */

  function normHex(s) {
    s = String(s == null ? "" : s).trim().replace(/^#/, "");
    if (/^[0-9a-f]{3}$/i.test(s)) s = s.replace(/(.)/g, "$1$1");
    return /^[0-9a-f]{6}$/i.test(s) ? "#" + s.toLowerCase() : "";
  }
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function toHex(c) {
    return "#" + c.map(function (v) {
      v = Math.max(0, Math.min(255, Math.round(v)));
      return (v < 16 ? "0" : "") + v.toString(16);
    }).join("");
  }
  function mix(a, b, t) {
    var x = rgb(a), y = rgb(b);
    return toHex([0, 1, 2].map(function (i) { return x[i] + (y[i] - x[i]) * t; }));
  }
  function lum(hex) {
    var c = rgb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var l1 = lum(a), l2 = lum(b);
    if (l1 < l2) { var t = l1; l1 = l2; l2 = t; }
    return (l1 + 0.05) / (l2 + 0.05);
  }
  /** Mix toward navy until relative luminance <= maxLum (keeps text readable). */
  function darkenTo(hex, maxLum) {
    var out = hex, t = 0;
    while (lum(out) > maxLum && t < 1) { t += 0.05; out = mix(hex, "#0b1220", t); }
    return out;
  }
  /** Darken `hex` toward navy until it reads at `min`:1 or better on `bg` (for accent-colored text). */
  function inkOn(hex, bg, min) {
    var out = hex, t = 0;
    while (contrast(out, bg) < min && t < 1) { t += 0.05; out = mix(hex, "#0b1220", t); }
    return out;
  }
  /** White text whenever it passes AA (4.5:1) on bg; near-black only for light brand colors. */
  function onColor(bg) {
    var w = contrast(bg, "#ffffff");
    return w >= 4.5 || w >= contrast(bg, "#0b1220") ? "#ffffff" : "#0b1220";
  }

  /* ---------- preview links ---------- */

  /** Root-relative URL of the free-preview page for a prospect. */
  function previewPath(o) {
    var q = new URLSearchParams();
    if (o.name) q.set("n", clamp(o.name, 80));
    if (o.trade && o.trade !== "other") q.set("t", o.trade);
    if (o.city) q.set("c", clamp(o.city, 60));
    if (o.state) q.set("st", clamp(o.state, 2).toUpperCase());
    var d = digits(o.phone);
    if (d.length === 10) q.set("p", d);
    var a = normHex(o.accent);
    if (a) q.set("a", a.slice(1));
    return "/preview/?" + q.toString();
  }

  /* ---------- scaled iframes (hero mock-ups, builder preview) ---------- */

  function fitFrames() {
    document.querySelectorAll("[data-frame-w]").forEach(function (box) {
      var f = box.querySelector("iframe");
      var w = +box.getAttribute("data-frame-w");
      var cw = box.clientWidth;
      if (!f || !w || !cw) return;
      var s = cw / w;
      f.style.width = w + "px";
      f.style.height = Math.ceil(box.clientHeight / s) + "px";
      f.style.transform = "scale(" + s + ")";
    });
  }
  function watchFrames() {
    fitFrames();
    window.addEventListener("resize", fitFrames);
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(fitFrames);
      document.querySelectorAll("[data-frame-w]").forEach(function (b) { ro.observe(b); });
    }
  }

  /* ---------- clipboard ---------- */

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy failed")); }
      catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  window.JMI = {
    cfg: cfg,
    icon: icon, el: el,
    clamp: clamp, digits: digits, fmtPhone: fmtPhone, telHref: telHref, parsePlace: parsePlace,
    normHex: normHex, mix: mix, lum: lum, darkenTo: darkenTo, inkOn: inkOn, onColor: onColor,
    previewPath: previewPath, fitFrames: fitFrames, watchFrames: watchFrames,
    copy: copy
  };
})();
