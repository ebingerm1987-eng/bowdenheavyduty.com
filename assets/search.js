/* Ebinger Works — lightweight client-side search. */
(function () {
  "use strict";

  var input = document.querySelector("#site-search");
  var results = document.querySelector("#search-results");
  var status = document.querySelector("#search-status");
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll("[data-search-filter]"));
  if (!input || !results || !status) return;

  var index = [];
  var activeFilter = "all";

  function escapeHtml(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function normalize(value) {
    return String(value || "").toLowerCase().trim();
  }

  function scoreEntry(entry, terms) {
    var title = normalize(entry.title);
    var keywords = normalize(entry.keywords);
    var description = normalize(entry.description);
    var score = 0;
    terms.forEach(function (term) {
      if (title === term) score += 12;
      else if (title.indexOf(term) === 0) score += 8;
      else if (title.indexOf(term) !== -1) score += 6;
      if (keywords.indexOf(term) !== -1) score += 4;
      if (description.indexOf(term) !== -1) score += 2;
    });
    return score;
  }

  function render() {
    var query = normalize(input.value);
    var terms = query.split(/\s+/).filter(Boolean);
    var matches = index.filter(function (entry) {
      return activeFilter === "all" || entry.type === activeFilter;
    }).map(function (entry) {
      return { entry: entry, score: terms.length ? scoreEntry(entry, terms) : 1 };
    }).filter(function (item) {
      return !terms.length || item.score > 0;
    }).sort(function (a, b) {
      return b.score - a.score || a.entry.title.localeCompare(b.entry.title);
    });

    if (!terms.length) {
      status.textContent = index.length + " items available. Type to search.";
      results.innerHTML = "";
      return;
    }

    status.textContent = matches.length + (matches.length === 1 ? " result" : " results") + " for “" + input.value.trim() + "”";
    if (!matches.length) {
      results.innerHTML = "<div class='search-empty'><strong>No matches yet.</strong><br>Try a broader word like “website”, “workflow”, “AI”, or “template”.</div>";
      return;
    }

    results.innerHTML = matches.map(function (item) {
      var entry = item.entry;
      return "<a class='search-result' href='" + escapeHtml(entry.url) + "'>" +
        "<span class='meta'>" + escapeHtml(entry.section) + "</span>" +
        "<h2>" + escapeHtml(entry.title) + "</h2>" +
        "<p>" + escapeHtml(entry.description) + "</p></a>";
    }).join("");
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      activeFilter = button.dataset.searchFilter;
      filterButtons.forEach(function (item) { item.setAttribute("aria-pressed", "false"); });
      button.setAttribute("aria-pressed", "true");
      render();
    });
  });

  input.addEventListener("input", render);
  document.addEventListener("keydown", function (event) {
    var tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
    if (event.key === "/" && tag !== "input" && tag !== "textarea" && tag !== "select") {
      event.preventDefault();
      input.focus();
    }
  });

  fetch("search-index.json", { cache: "force-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error("Search index unavailable");
      return response.json();
    })
    .then(function (data) {
      index = data;
      var params = new URLSearchParams(window.location.search);
      if (params.get("q")) input.value = params.get("q");
      render();
      input.focus();
    })
    .catch(function () {
      status.textContent = "Search is unavailable right now. Use the navigation or contact page.";
      results.innerHTML = "<div class='search-empty'>The search index could not be loaded.</div>";
    });
})();
