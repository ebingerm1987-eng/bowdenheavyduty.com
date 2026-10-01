/* Outreach builder: preview link + ready-to-send messages for a prospect. */
(function () {
  "use strict";

  var J = window.JMI, cfg = J.cfg, el = J.el, ic = J.icon, TR = window.JMI_TRADES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var STORE = "jmi.builder.v1";

  var form = $("#b-form"), f = form.elements;
  var linkInput = $("#b-link"), copyBtn = $("#b-copy"), openBtn = $("#b-open");
  var previewBox = $("#b-preview"), frame = $("#b-frame"), msgBox = $("#b-msgs");

  /* ---------- message templates ----------
     {first} greeting name   {biz} business   {city}   {link} preview link
     {me} you   {brand}   {contact} your phone/email   {address} your mailing address */
  var TEMPLATES = [
    {
      title: "In person", when: "Walk-in or at the job site",
      body: [
        "Hi, I'm {me} with {brand}. We build websites for local service businesses here in {city}.",
        "",
        "I looked up {biz} and put together a free mock-up of what a new site could look like. Can I show you on my phone? It takes 30 seconds.",
        "",
        "(Show them: {link})",
        "",
        "If you like it, I can have the real thing live in about a week. If not, no hard feelings."
      ].join("\n")
    },
    {
      title: "Email", when: "First touch", subject: "Quick website idea for {biz}",
      body: [
        "Hi {first},",
        "",
        "I'm {me} with {brand} in {city}. I put together a free mock-up of a new website for {biz}. It takes about 30 seconds to look at:",
        "",
        "{link}",
        "",
        "If you like it, I can have the real thing live in about a week, with hosting and updates for one flat monthly fee. If not, no hard feelings.",
        "",
        "Worth a quick look?",
        "",
        "{me}",
        "{brand} | {contact}",
        "{address}",
        "",
        "Not interested? Just reply \"no thanks\" and I won't email you again."
      ].join("\n")
    },
    {
      title: "Social DM", when: "Facebook, Instagram or Google chat",
      body: [
        "Hey {first}, I'm {me}, a local web designer here in {city}. I made a free mock-up of a new website for {biz}: {link}",
        "",
        "No pressure. If you like it, I can make it real. Happy to answer any questions!"
      ].join("\n")
    },
    {
      title: "Phone opener", when: "Call the business line (not a cell phone)",
      body: [
        "\"Hi, is this {first}? ... Hi, it's {me}. I'm a local web designer here in {city}, and I know I'm calling out of the blue. Can I take 30 seconds to tell you why I called, and you can tell me if it's worth continuing?\"",
        "",
        "\"I put together a free mock-up of a new website for {biz}. Would it be okay if I sent you the link by text or email?\"",
        "",
        "(Only text or email the link after they say yes.)"
      ].join("\n")
    },
    {
      title: "Follow-up #1", when: "3 days later",
      body: [
        "Hi {first}, {me} here. Just checking that you saw the mock-up I made for {biz}: {link}",
        "",
        "Happy to tweak the colors, wording or services. Whatever you'd like."
      ].join("\n")
    },
    {
      title: "Follow-up #2", when: "7 days later",
      body: [
        "Last note from me, {first}. The preview for {biz} will stay up at {link} if you ever want it.",
        "",
        "If a new site isn't a priority right now, no worries at all. Good luck with a busy season!",
        "",
        "{me}"
      ].join("\n")
    },
    {
      title: "They said yes", when: "Next steps",
      body: [
        "Great, let's do it! To build your site I need:",
        "",
        "1. Your logo, if you have one",
        "2. 5 to 10 photos of your work (phone pictures are fine)",
        "3. The services you offer and the areas you cover",
        "4. Any Google reviews you'd like featured",
        "",
        "Here's the secure link for the setup fee: [paste your Stripe payment link]",
        "",
        "Once that's in, I'll start building and send you a draft within about a week.",
        "",
        "{me}"
      ].join("\n")
    }
  ];

  /* ---------- setup ---------- */
  window.JMI_TRADE_ORDER.forEach(function (k) { f.trade.appendChild(el("option", { value: k }, TR[k].label)); });
  if (cfg.defaultCity) f.city.value = cfg.defaultState ? cfg.defaultCity + ", " + cfg.defaultState : cfg.defaultCity;
  f.base.value = location.origin;

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch (e) { saved = {}; }
  ["me", "contact", "address"].forEach(function (k) { if (typeof saved[k] === "string") f[k].value = saved[k]; });

  function syncColor() {
    f.color.disabled = f.auto.checked;
    if (f.auto.checked) f.color.value = TR[f.trade.value].accent;
  }

  function read() {
    var pl = J.parsePlace(f.city.value);
    var state = pl.state;
    if (!state && pl.city && cfg.defaultCity && pl.city.toLowerCase() === cfg.defaultCity.toLowerCase()) state = cfg.defaultState || "";
    return {
      name: J.clamp(f.name.value, 80), first: J.clamp(f.first.value, 40), trade: f.trade.value,
      city: pl.city, state: state, phone: f.phone.value, accent: f.auto.checked ? "" : f.color.value,
      me: J.clamp(f.me.value, 60), contact: J.clamp(f.contact.value, 80), address: J.clamp(f.address.value, 120),
      base: (f.base.value || location.origin).trim().replace(/\/+$/, "")
    };
  }

  function fillTemplate(text, v) {
    return text.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; });
  }

  function flash(btn, label) {
    if (!btn._orig) btn._orig = Array.prototype.slice.call(btn.childNodes);
    btn.replaceChildren(ic("check"), label);
    window.clearTimeout(btn._t);
    btn._t = window.setTimeout(function () { btn.replaceChildren.apply(btn, btn._orig); }, 1500);
  }
  function copyButton(getText, label) {
    var btn = el("button", { class: "btn btn-outline btn-sm", type: "button" }, ic("copy"), label || "Copy");
    btn.addEventListener("click", function () {
      J.copy(getText()).then(function () { flash(btn, "Copied"); }, function () { flash(btn, "Copy manually"); });
    });
    return btn;
  }

  /* ---------- render ---------- */
  var frameTimer = null, lastFrame = "";
  function render() {
    var d = read();
    var path = J.previewPath({ name: d.name, trade: d.trade, city: d.city, state: d.state, phone: d.phone, accent: d.accent });
    var url = d.name ? d.base + path : "";

    linkInput.value = url;
    copyBtn.disabled = !url;
    openBtn.hidden = !url;
    if (url) openBtn.href = url;
    previewBox.hidden = !url;

    window.clearTimeout(frameTimer);
    if (url) {
      frameTimer = window.setTimeout(function () {
        var src = path + "&embed=1";
        if (src !== lastFrame) { lastFrame = src; frame.src = src; }
        J.fitFrames();
      }, 350);
    }

    var v = {
      first: d.first || "there", biz: d.name || "[business name]", city: d.city || "[city]", link: url || "[preview link]",
      me: d.me || "[your name]", brand: cfg.brand, contact: d.contact || "[your phone or email]", address: d.address || "[your mailing address]"
    };

    msgBox.replaceChildren.apply(msgBox, TEMPLATES.map(function (t) {
      var body = fillTemplate(t.body, v);
      var subject = t.subject ? fillTemplate(t.subject, v) : "";
      var top = el("div", { class: "msg-top" },
        el("div", {}, el("h3", {}, t.title), el("span", { class: "when" }, t.when)),
        copyButton(function () { return body; }, subject ? "Copy email" : "Copy"));
      var card = el("article", { class: "msg" }, top);
      if (subject) {
        card.appendChild(el("div", { class: "msg-top" },
          el("span", {}, el("b", {}, "Subject: "), subject),
          copyButton(function () { return subject; }, "Copy subject")));
      }
      card.appendChild(el("pre", {}, body));
      return card;
    }));
  }

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify({ me: f.me.value, contact: f.contact.value, address: f.address.value })); } catch (e) { /* private mode */ }
  }

  form.addEventListener("input", function (e) {
    if (e.target === f.trade || e.target === f.auto) syncColor();
    if (e.target === f.me || e.target === f.contact || e.target === f.address) save();
    render();
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  copyBtn.addEventListener("click", function () {
    J.copy(linkInput.value).then(function () { flash(copyBtn, "Copied"); }, function () { linkInput.select(); });
  });

  syncColor();
  render();
  J.watchFrames();
})();
