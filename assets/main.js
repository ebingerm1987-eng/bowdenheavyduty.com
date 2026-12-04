/* Ebinger Works — small, dependency-free interactions. */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  // Mobile navigation.
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
      }
    });
  }

  // Current year.
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = new Date().getFullYear();
  });

  // Reveal on scroll, but only when the browser supports IntersectionObserver.
  var revealNodes = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealNodes.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealNodes.forEach(function (node) { observer.observe(node); });
  } else {
    revealNodes.forEach(function (node) { node.classList.add("is-visible"); });
  }

  // Problem-to-solution picker.
  var problemTabs = Array.prototype.slice.call(document.querySelectorAll("[data-problem-tab]"));
  var problemPanels = Array.prototype.slice.call(document.querySelectorAll("[data-problem-panel]"));
  problemTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      problemTabs.forEach(function (item) { item.setAttribute("aria-selected", "false"); });
      problemPanels.forEach(function (panel) { panel.hidden = true; });
      tab.setAttribute("aria-selected", "true");
      var target = document.getElementById(tab.getAttribute("aria-controls"));
      if (target) target.hidden = false;
    });

    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      var direction = event.key === "ArrowRight" ? 1 : -1;
      var next = (index + direction + problemTabs.length) % problemTabs.length;
      problemTabs[next].focus();
      problemTabs[next].click();
    });
  });

  // Copy-to-clipboard helpers.
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      if (!value) return;
      var original = button.textContent;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(function () {
          button.textContent = "Copied";
          window.setTimeout(function () { button.textContent = original; }, 1600);
        }).catch(function () {
          window.location.href = "mailto:" + value;
        });
      } else {
        window.location.href = "mailto:" + value;
      }
    });
  });

  // Contact form: Netlify handles production. Preview environments open email instead.
  var contactForm = document.querySelector("#project-form");
  if (contactForm) {
    var requestedInterest = new URLSearchParams(window.location.search).get("interest");
    var interestSelect = contactForm.querySelector("#interest");
    if (requestedInterest && interestSelect) {
      var matchingOption = Array.prototype.slice.call(interestSelect.options).filter(function (option) {
        return option.value === requestedInterest;
      })[0];
      if (matchingOption) interestSelect.value = requestedInterest;
    }

    var savedBrief = "";
    try { savedBrief = sessionStorage.getItem("ebinger-works-brief") || ""; } catch (error) { savedBrief = ""; }
    var messageField = contactForm.querySelector("#message");
    if (savedBrief && messageField && !messageField.value) {
      messageField.value = savedBrief + "\n\nAdditional context: ";
    }

    var host = window.location.hostname;
    var isPreview = host === "localhost" || host === "127.0.0.1" || host === "0.0.0.0" ||
      host.indexOf(".e2b.app") !== -1 || window.location.protocol === "file:";

    contactForm.addEventListener("submit", function (event) {
      if (!isPreview) return;
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      var data = new FormData(contactForm);
      var subject = "New work order — " + (data.get("name") || "Ebinger Works");
      var lines = [];
      data.forEach(function (value, key) {
        if (key === "form-name" || key === "bot-field" || !value) return;
        var label = key.replace(/_/g, " ");
        label = label.charAt(0).toUpperCase() + label.slice(1);
        lines.push(label + ": " + value);
      });
      lines.push("", "Sent from the Ebinger Works website preview.");
      var mailto = "mailto:ebingerm1987@gmail.com?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));
      window.location.href = mailto;
      var status = contactForm.querySelector(".form-status");
      if (status) status.textContent = "Your email app should open with the work order ready to send.";
    });
  }

  // Launch checklist with local persistence and owner filters.
  var checklist = document.querySelector("#launch-checklist");
  if (checklist) {
    var storageKey = "ebinger-works-launch-v1";
    var state = {};
    try { state = JSON.parse(localStorage.getItem(storageKey) || "{}") || {}; } catch (error) { state = {}; }
    var boxes = Array.prototype.slice.call(checklist.querySelectorAll("input[type='checkbox'][data-check-id]"));
    var progressFill = document.querySelector("#progress-fill");
    var progressTrack = document.querySelector(".progress-track");
    var progressNumber = document.querySelector("#progress-number");
    var progressCount = document.querySelector("#progress-count");
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-checklist-filter]"));

    function saveState() {
      try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (error) { /* Storage may be disabled. */ }
    }

    function updateProgress() {
      var done = boxes.filter(function (box) { return box.checked; }).length;
      var percent = boxes.length ? Math.round((done / boxes.length) * 100) : 0;
      if (progressFill) progressFill.style.width = percent + "%";
      if (progressTrack) progressTrack.setAttribute("aria-valuenow", String(percent));
      if (progressNumber) progressNumber.innerHTML = percent + "<small>%</small>";
      if (progressCount) progressCount.textContent = done + " of " + boxes.length + " complete";
      boxes.forEach(function (box) {
        var item = box.closest(".check-item");
        if (item) item.classList.toggle("is-done", box.checked);
      });
    }

    boxes.forEach(function (box) {
      var hasSavedState = Object.prototype.hasOwnProperty.call(state, box.dataset.checkId);
      box.checked = hasSavedState ? Boolean(state[box.dataset.checkId]) : box.defaultChecked;
      box.addEventListener("change", function () {
        state[box.dataset.checkId] = box.checked;
        saveState();
        updateProgress();
      });
    });

    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.dataset.checklistFilter;
        filterButtons.forEach(function (item) { item.setAttribute("aria-pressed", "false"); });
        button.setAttribute("aria-pressed", "true");
        checklist.querySelectorAll(".check-item").forEach(function (item) {
          var owner = item.dataset.owner;
          item.hidden = filter !== "all" && owner !== filter;
        });
      });
    });

    var reset = document.querySelector("#reset-checklist");
    if (reset) {
      reset.addEventListener("click", function () {
        if (!window.confirm("Reset every checklist item? This only affects this browser.")) return;
        state = {};
        boxes.forEach(function (box) { box.checked = false; });
        saveState();
        updateProgress();
      });
    }

    updateProgress();
  }
})();
