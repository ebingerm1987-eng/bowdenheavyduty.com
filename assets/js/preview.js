/*
 * Free-preview page. Reads a prospect's details from the URL and renders a
 * sample contractor website. Every URL value is untrusted: it is clamped,
 * whitelisted, and only ever inserted as TEXT (never innerHTML).
 *
 *   /preview/?n=Bayside+Plumbing&t=plumbing&c=Panama+City&st=FL&p=8505550142&a=0284c7
 *   n=name  t=trade key  c=city  st=state  p=phone  a=brand color (hex)  embed=1
 */
(function () {
  "use strict";

  var J = window.JMI, el = J.el, ic = J.icon, TR = window.JMI_TRADES, cfg = J.cfg;
  var q = new URLSearchParams(location.search);

  /* A few real neighbors, so local prospects see their own area. */
  var BAY = ["Panama City", "Lynn Haven", "Callaway", "Parker", "Springfield", "Panama City Beach"];
  function neighbors(city) {
    var c = city.toLowerCase();
    if (BAY.map(function (x) { return x.toLowerCase(); }).indexOf(c) === -1) return [];
    var out = BAY.filter(function (x) { return x.toLowerCase() !== c; });
    return c === "panama city beach" || c === "panama city" ? out.concat(["Mexico Beach"]) : out;
  }

  /* ---------- inputs ---------- */
  var tkey = Object.prototype.hasOwnProperty.call(TR, q.get("t") || "") ? q.get("t") : "other";
  var T = TR[tkey];
  var name = J.clamp(q.get("n"), 80) || "Your Business Name";
  var pl = J.parsePlace(q.get("c"));
  var city = pl.city || "your area";
  var state = J.clamp(q.get("st"), 2).toUpperCase().replace(/[^A-Z]/g, "") || pl.state;
  if (!state && pl.city && cfg.defaultCity && pl.city.toLowerCase() === cfg.defaultCity.toLowerCase()) state = cfg.defaultState || "";
  var where = pl.city && state ? city + ", " + state : city;
  var phone = J.fmtPhone(q.get("p"));
  var tel = J.telHref(q.get("p"));
  var accent = J.normHex(q.get("a")) || T.accent;

  /* Embed mode (hero mock-ups on our own storefront) only works when our own
     page is the parent, so a third party can't frame this and hide the banner. */
  var embed = false;
  try { embed = q.get("embed") === "1" && window.parent !== window && !!window.parent.location.origin; } catch (e) { embed = false; }

  function fill(s) {
    return String(s).replace(/\{city\}/g, city).replace(/\{where\}/g, where).replace(/\{name\}/g, name);
  }

  /* ---------- theme ---------- */
  var deep = J.darkenTo(accent, 0.16);
  var rs = document.documentElement.style;
  rs.setProperty("--accent", accent);
  rs.setProperty("--on-accent", J.onColor(accent));
  rs.setProperty("--accent-deep", deep);
  rs.setProperty("--accent-dark", J.mix(deep, "#0b1220", 0.45));
  var soft = J.mix(accent, "#ffffff", 0.9);
  rs.setProperty("--accent-ink", J.inkOn(accent, soft, 4.8)); // accent-colored text must read on the pale tint too
  rs.setProperty("--accent-soft", soft);
  document.title = name + " | " + (tkey === "other" ? "Home" : T.label) + " in " + where;
  if (embed) document.body.classList.add("embed");

  /* ---------- small builders ---------- */
  function wrap() { return el.apply(null, ["div", { class: "pv-wrap" }].concat([].slice.call(arguments))); }
  function head(kicker, title, sub, center) {
    return el("div", { class: "pv-head" + (center ? " center" : "") },
      el("p", { class: "pv-kicker" }, kicker), el("h2", {}, title), sub ? el("p", {}, sub) : null);
  }
  function field(label, control) { return el("label", { class: "pv-field" }, label, control); }

  /* ---------- sections ---------- */
  function banner() {
    return el("div", { class: "jmi-banner" },
      ic("eye"),
      el("span", { class: "long" }, "Free website preview made for ", el("b", {}, name)),
      el("span", { class: "short" }, "Preview for ", el("b", {}, name)),
      el("a", { class: "jmi-btn", href: "/#pricing" },
        el("span", { class: "long" }, "Get this site live"), el("span", { class: "short" }, "Get it live"), ic("arrow-right")));
  }

  function header() {
    var call = phone
      ? el("a", { class: "pv-btn pv-call", href: tel }, ic("phone"), el("span", { class: "num" }, phone), el("span", { class: "word" }, "Call"))
      : el("a", { class: "pv-btn pv-call", href: "#quote" }, "Free quote");
    return el("header", { class: "pv-header" }, wrap(
      el("a", { class: "pv-logo", href: "#top" }, el("span", { class: "pv-mark" }, ic(T.icon)), el("span", { class: "pv-name" }, name)),
      el("nav", { class: "pv-nav", "aria-label": "Sample site menu" },
        el("a", { href: "#services" }, "Services"), el("a", { href: "#why" }, "Why us"),
        el("a", { href: "#reviews" }, "Reviews"), el("a", { href: "#faq" }, "FAQ")),
      call));
  }

  function quote() {
    var select = el("select", { name: "service" },
      el("option", { value: "" }, "Choose a service"),
      T.services.map(function (s) { return el("option", {}, s[1]); }),
      el("option", {}, "Something else"));
    var form = el("form", { class: "pv-quote", id: "quote", novalidate: true },
      el("h2", {}, "Get a free quote"),
      el("p", { class: "pv-qsub" }, "Tell us what you need and we'll get back to you fast."),
      field("Your name", el("input", { name: "name", autocomplete: "name", placeholder: "Jane Smith" })),
      field("Phone", el("input", { name: "phone", type: "tel", autocomplete: "tel", placeholder: "(555) 555-5555" })),
      field("How can we help?", select),
      el("button", { class: "pv-btn", type: "submit" }, "Request free quote", ic("arrow-right")),
      el("p", { class: "pv-fine" }, "Preview only. On your live site this goes straight to your inbox."));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.replaceChildren(el("div", { class: "pv-ok", role: "status" },
        ic("check-circle"), el("h3", {}, "That's how it works"),
        el("p", {}, "On your live site, this request lands in your inbox and your phone gets the alert.")));
    });
    return form;
  }

  function hero() {
    var actions = el("div", { class: "pv-actions" });
    if (phone) actions.appendChild(el("a", { class: "pv-btn white lg", href: tel }, ic("phone"), "Call " + phone));
    actions.appendChild(el("a", { class: "pv-btn lg " + (phone ? "ghost" : "white"), href: "#quote" }, "Get a free quote"));
    var mark = ic(T.icon, "mark");
    return el("section", { class: "pv-hero" }, mark, wrap(
      el("div", { class: "pv-copy" },
        el("span", { class: "pv-chip" }, ic("map-pin"), tkey === "other" ? "Serving " + where : T.label + " \u00b7 " + where),
        el("h1", {}, fill(T.headline)),
        el("p", { class: "sub" }, fill(T.sub)),
        actions,
        el("ul", { class: "pv-points" }, T.chips.map(function (c) { return el("li", {}, ic("check"), c); }))),
      quote()));
  }

  function services() {
    return el("section", { class: "pv-sec", id: "services" }, wrap(
      head("What we do", "Our services",
        tkey === "other" ? "Friendly, professional help from a local team." : "Everything you need from a trusted local " + T.noun + "."),
      el("div", { class: "pv-grid g3" }, T.services.map(function (s) {
        return el("article", { class: "pv-card" },
          el("div", { class: "pv-ico" }, ic(s[0])), el("h3", {}, s[1]), el("p", {}, s[2]));
      }))));
  }

  function why() {
    var items = [
      ["tag", "Upfront pricing", "Know the cost before we start. No surprise add-ons."],
      ["clock", "On time, every time", "We show up when we say we will and respect your time."],
      ["shield", "Work you can trust", "Careful, quality workmanship and clear communication."]
    ];
    return el("section", { class: "pv-sec pv-soft", id: "why" }, wrap(
      head("Why choose us", "Why " + name + "?", "", true),
      el("div", { class: "pv-grid g3" }, items.map(function (s) {
        return el("article", { class: "pv-card" }, el("div", { class: "pv-ico" }, ic(s[0])), el("h3", {}, s[1]), el("p", {}, s[2]));
      }))));
  }

  function process() {
    var steps = [
      ["Request a quote", "Call or fill out the quick form. It takes less than a minute."],
      ["Get a clear price", "We confirm the details and give you an upfront quote."],
      ["We get it done", "Our team shows up on time and finishes the job right."]
    ];
    return el("section", { class: "pv-sec" }, wrap(
      head("How it works", "Simple from start to finish", "", true),
      el("div", { class: "pv-grid g3" }, steps.map(function (s, i) {
        return el("article", { class: "pv-card pv-step" }, el("div", { class: "pv-num" }, String(i + 1)), el("h3", {}, s[0]), el("p", {}, s[1]));
      }))));
  }

  function reviews() {
    var list = [
      "Showed up on time, explained everything and the final price matched the quote. Highly recommend!",
      "Fast, friendly and professional. They even cleaned up after themselves.",
      "Called in the morning and it was taken care of by the afternoon. Couldn't ask for better service."
    ];
    return el("section", { class: "pv-sec pv-soft", id: "reviews" }, wrap(
      head("Reviews", "What customers say", "Sample reviews shown here. Your real Google reviews go in this spot.", true),
      el("div", { class: "pv-grid g3" }, list.map(function (t) {
        var stars = el("div", { class: "pv-stars", role: "img", "aria-label": "5 out of 5 stars" });
        for (var i = 0; i < 5; i++) stars.appendChild(ic("star", "fill"));
        return el("article", { class: "pv-card pv-review" },
          el("span", { class: "pv-tag" }, "Sample"), stars, el("blockquote", {}, "\u201c" + t + "\u201d"), el("cite", {}, "Sample customer"));
      }))));
  }

  function area() {
    var near = pl.city ? neighbors(pl.city) : [];
    var chips = el("div", { class: "pv-chips" }, el("span", {}, ic("map-pin"), where),
      near.map(function (n) { return el("span", {}, n); }),
      near.length ? null : el("span", {}, "and nearby communities"));
    return el("section", { class: "pv-sec" }, wrap(el("div", { class: "pv-area" },
      head("Service area", "Proudly serving " + (pl.city ? city : "your area"), "Call or send a request and we'll confirm we can get to you."),
      chips)));
  }

  function faq() {
    return el("section", { class: "pv-sec pv-soft", id: "faq" }, wrap(
      head("FAQ", "Questions, answered", "", true),
      el("div", { class: "pv-faq" }, T.faqs.map(function (f, i) {
        return el("details", { open: i === 0 }, el("summary", {}, f[0], ic("chevron-down")), el("p", {}, fill(f[1])));
      }))));
  }

  function cta() {
    var actions = el("div", { class: "pv-actions" });
    if (phone) actions.appendChild(el("a", { class: "pv-btn white lg", href: tel }, ic("phone"), "Call " + phone));
    actions.appendChild(el("a", { class: "pv-btn lg " + (phone ? "ghost" : "white"), href: "#quote" }, "Get a free quote"));
    return el("section", { class: "pv-cta" }, wrap(
      el("h2", {}, "Ready to get started?"),
      el("p", {}, "Reach out today and we'll take it from here."),
      actions));
  }

  function footer() {
    return el("footer", { class: "pv-footer" }, wrap(
      el("div", {}, el("b", {}, name), phone ? " \u00b7 " + phone : ""),
      el("div", {}, "\u00a9 " + new Date().getFullYear() + " " + name + ". All rights reserved."),
      el("p", { class: "pv-disc" },
        "This is a sample website preview made by " + cfg.brand + ". It is a mock-up with placeholder content and has not been reviewed or approved by " + name + ".")));
  }

  function callbar() {
    var bar = el("div", { class: "pv-callbar" });
    if (phone) bar.appendChild(el("a", { class: "pv-btn", href: tel }, ic("phone"), "Call now"));
    bar.appendChild(el("a", { class: "pv-btn" + (phone ? " alt" : ""), href: "#quote" }, "Free quote"));
    return bar;
  }

  /* ---------- render ---------- */
  var app = document.getElementById("app");
  app.appendChild(banner());
  app.appendChild(header());
  app.appendChild(el("main", { id: "top" }, hero(), services(), why(), process(), reviews(), area(), faq(), cta()));
  app.appendChild(footer());
  app.appendChild(callbar());
})();
