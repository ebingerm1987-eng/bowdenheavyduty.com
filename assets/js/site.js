/* Shared page behavior: nav, config-driven details, and (on the home page)
   the ROI calculator, pricing buttons and contact form.
   Every block checks that its elements exist, so this file is safe on any page. */
(function () {
  "use strict";

  var J = window.JMI, cfg = J.cfg;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- brand, year, contact details (blank config = hidden) ---------- */
  $$("[data-brand]").forEach(function (n) { n.textContent = cfg.brand; });
  $$("[data-legal]").forEach(function (n) { n.textContent = cfg.legalName; });
  $$("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });

  if (cfg.location) {
    $$("[data-location]").forEach(function (n) { n.textContent = cfg.location; });
    $$("[data-location-row]").forEach(function (n) { n.hidden = false; });
  }

  var phoneHref = J.telHref(cfg.phone);
  $$("[data-phone]").forEach(function (n) {
    if (!phoneHref) return;
    n.hidden = false;
    var a = $("a", n);
    if (a) a.href = phoneHref;
    var t = $("[data-phone-text]", n);
    if (t) t.textContent = J.fmtPhone(cfg.phone);
  });

  if (cfg.email) {
    $$("[data-email]").forEach(function (n) {
      n.hidden = false;
      var a = $("a", n);
      if (a) a.href = "mailto:" + cfg.email;
      var t = $("[data-email-text]", n);
      if (t) t.textContent = cfg.email;
    });
  }

  /* ---------- mobile nav ---------- */
  var toggle = $(".nav-toggle"), nav = $("#nav");
  if (toggle && nav) {
    var setNav = function (open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () { setNav(!nav.classList.contains("open")); });
    $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { setNav(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });
  }

  /* ---------- hero mock-ups ---------- */
  if ($("[data-frame-w]")) J.watchFrames();

  /* ---------- free-preview form (works without JS; this just tidies the URL) ---------- */
  var pf = $("#preview-form");
  if (pf) {
    pf.addEventListener("submit", function () {
      $$("input, select", pf).forEach(function (c) { if (c.name && !c.value) c.disabled = true; });
    });
    window.addEventListener("pageshow", function () {
      $$("input, select", pf).forEach(function (c) { c.disabled = false; }); // back button restores the form
    });
  }

  /* ---------- pricing buttons ---------- */
  var planSelect = $("#cf-plan");
  $$("[data-plan-cta]").forEach(function (a) {
    var plan = a.getAttribute("data-plan-cta");
    var link = cfg.payLinks[plan];
    if (/^https:\/\//.test(link || "")) {
      a.href = link; a.target = "_blank"; a.rel = "noopener";
    } else if (planSelect) {
      a.addEventListener("click", function () { planSelect.value = plan; });
    }
  });

  /* ---------- ROI calculator (prices are read from the pricing cards) ---------- */
  var roiForm = $("#roi-form");
  if (roiForm) {
    var plans = $$(".plan[data-plan]").map(function (c) {
      return { key: c.getAttribute("data-plan"), name: $("h3", c).textContent, setup: +c.getAttribute("data-setup"), monthly: +c.getAttribute("data-monthly") };
    });
    var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
    var jobIn = $("#roi-job"), jobsIn = $("#roi-jobs"), planIn = $("#roi-plan");
    plans.forEach(function (p) {
      var o = J.el("option", { value: p.key }, p.name + " (" + money.format(p.setup) + " + " + money.format(p.monthly) + "/mo)");
      if (p.key === "pro") o.selected = true;
      planIn.appendChild(o);
    });

    var calc = function () {
      var job = Math.max(0, +jobIn.value || 0);
      var n = +jobsIn.value;
      var plan = plans.filter(function (p) { return p.key === planIn.value; })[0] || plans[0];
      var revenue = job * n;
      var yearCost = plan.setup + plan.monthly * 12;
      $("#roi-jobs-out").textContent = String(n);
      $("#roi-rev").textContent = money.format(revenue);
      $("#roi-need").textContent = job > 0 ? String(Math.ceil(yearCost / job)) : "\u2014";
      $("#roi-return").textContent = job > 0 ? money.format(revenue * 12 - yearCost) : "\u2014";
    };
    [jobIn, jobsIn, planIn].forEach(function (c) { c.addEventListener("input", calc); c.addEventListener("change", calc); });
    roiForm.addEventListener("submit", function (e) { e.preventDefault(); });
    calc();
  }

  /* ---------- contact form ---------- */
  var form = $("#contact-form"), status = $("#cf-status");
  if (form && status) {
    var say = function (msg, kind) { status.textContent = msg; status.className = "form-status" + (kind ? " " + kind : ""); };
    var clean = function (v, max) { return String(v || "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max); };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements._gotcha.value) return; // honeypot: bots fill hidden fields
      if (!form.reportValidity()) return;

      var f = form.elements;
      var data = {
        name: clean(f.name.value, 80), business: clean(f.business.value, 80), email: clean(f.email.value, 120),
        phone: clean(f.phone.value, 30), trade: f.trade.value, plan: f.plan.value, message: clean(f.message.value, 1500)
      };
      var btn = $("button[type=submit]", form);
      btn.disabled = true;
      say("Sending\u2026");

      var finish = function (ok, msg) { btn.disabled = false; say(msg, ok ? "ok" : "err"); if (ok) form.reset(); };
      var viaEmail = function () {
        if (!cfg.email) return finish(false, "Sorry, we couldn't send that just now. Please try again in a little while.");
        var body = ["Name: " + data.name, "Business: " + data.business, "Trade: " + data.trade, "Plan: " + (data.plan || "not sure"),
          "Phone: " + data.phone, "Email: " + data.email, "", data.message].join("\n");
        window.location.href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Website request: " + data.business) + "&body=" + encodeURIComponent(body);
        finish(true, "Opening your email app. If nothing happens, email us at " + cfg.email + ".");
      };

      if (!cfg.formEndpoint) return viaEmail();
      fetch(cfg.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(Object.assign({ _subject: "Website request: " + data.business }, data))
      }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        finish(true, "Thanks! We got your request and will be in touch within one business day.");
      }).catch(viaEmail);
    });
  }
})();
