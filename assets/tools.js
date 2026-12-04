/* Ebinger Works — interactive diagnostics and work-order tools. */
(function () {
  "use strict";

  var D = window.EbingerDiagnostics;
  if (!D) return;

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function downloadText(filename, text) {
    var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function copyText(text, button) {
    if (!button) return;
    var original = button.textContent;
    function done() {
      button.textContent = "Copied";
      window.setTimeout(function () { button.textContent = original; }, 1600);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); done(); } catch (error) { /* Clipboard may be unavailable. */ }
    area.remove();
  }

  function prefillContact(interest, brief) {
    try { sessionStorage.setItem("ebinger-works-brief", brief || ""); } catch (error) { /* Session storage may be disabled. */ }
    window.location.href = "../contact.html?interest=" + encodeURIComponent(interest) + "&source=tools";
  }

  function wireResultActions(config) {
    var root = config.root;
    if (!root) return;
    root._toolResultConfig = config;
    var copy = root.querySelector("[data-action='copy']");
    var download = root.querySelector("[data-action='download']");
    var contact = root.querySelector("[data-action='contact']");
    var restart = root.querySelector("[data-action='restart']");
    if (copy && !copy.dataset.bound) {
      copy.dataset.bound = "true";
      copy.addEventListener("click", function () { copyText(root._toolResultConfig.getText(), copy); });
    }
    if (download && !download.dataset.bound) {
      download.dataset.bound = "true";
      download.addEventListener("click", function () { downloadText(root._toolResultConfig.filename, root._toolResultConfig.getText()); });
    }
    if (contact && !contact.dataset.bound) {
      contact.dataset.bound = "true";
      contact.addEventListener("click", function () { prefillContact(root._toolResultConfig.interest, root._toolResultConfig.getText()); });
    }
    if (restart && !restart.dataset.bound) {
      restart.dataset.bound = "true";
      restart.addEventListener("click", function () { root._toolResultConfig.restart(); });
    }
  }

  // ------------------------------------------------------------
  // The Useful Test
  // ------------------------------------------------------------

  var usefulTest = document.querySelector("#useful-test");
  if (usefulTest) {
    var questions = [
      {
        key: "problem",
        title: "What is the biggest friction right now?",
        help: "Pick the one that costs you the most attention.",
        options: [
          { value: "website", label: "Customers cannot tell what I do", description: "The website is vague, outdated, or not bringing the right work." },
          { value: "workflow", label: "Good work falls through cracks", description: "Leads, quotes, intake, scheduling, or follow-up are messy." },
          { value: "care", label: "The digital basics keep slipping", description: "Updates, backups, checks, and small fixes have no reliable owner." },
          { value: "tune-up", label: "A computer is making work harder", description: "Something is slow, noisy, confusing, or unreliable." },
          { value: "unsure", label: "I cannot name it yet", description: "I just know the current setup is not working well." }
        ]
      },
      {
        key: "stage",
        title: "Where is the business today?",
        help: "This helps separate a launch problem from a maintenance problem.",
        options: [
          { value: "starting", label: "Starting or rebuilding the basics", description: "No site, no clear system, or both." },
          { value: "refresh", label: "Established, but the site needs work", description: "The business is real; the website has not kept up." },
          { value: "process", label: "The site is fine; the process is not", description: "Marketing gets attention, but operations drop the ball." },
          { value: "maintenance", label: "Things work; they need steady care", description: "The core setup is sound but neglected." },
          { value: "exploring", label: "Just exploring", description: "Not ready to name the stage." }
        ]
      },
      {
        key: "urgency",
        title: "How soon does this need attention?",
        help: "There is no wrong answer. Timing changes the size of the first step.",
        options: [
          { value: "now", label: "Now", description: "It is actively costing time, money, or customers." },
          { value: "soon", label: "Within 30 days", description: "It is becoming a priority." },
          { value: "later", label: "Within 1–3 months", description: "Important, but not urgent." },
          { value: "exploring", label: "Just exploring", description: "I want a useful direction before deciding." }
        ]
      },
      {
        key: "tried",
        title: "What have you already tried?",
        help: "Past attempts often reveal whether the problem is strategy, process, or upkeep.",
        options: [
          { value: "diy", label: "Done it myself", description: "Templates, tutorials, spreadsheets, or a patchwork of tools." },
          { value: "agency", label: "Worked with a freelancer or agency", description: "The result did not fully fit or did not last." },
          { value: "software", label: "Bought software or subscriptions", description: "The tool did not solve the underlying workflow." },
          { value: "nothing", label: "Not much yet", description: "This is the first serious look." }
        ]
      },
      {
        key: "style",
        title: "What kind of help feels right?",
        help: "Ebinger Works is intentionally small and direct.",
        options: [
          { value: "fixed", label: "A clear, fixed-scope project", description: "Name the problem, agree on the work, finish it." },
          { value: "ongoing", label: "Ongoing help", description: "A reliable person for the recurring basics." },
          { value: "one-time", label: "A one-time fix", description: "Solve the immediate issue and hand it back." },
          { value: "not-sure", label: "Not sure yet", description: "Recommend the smallest useful direction." }
        ]
      },
      {
        key: "notes",
        title: "Anything else worth knowing?",
        help: "Optional. A sentence about what happened or what you already tried is useful.",
        options: []
      }
    ];

    var testState = { index: 0, answers: {} };
    try {
      var savedTest = JSON.parse(sessionStorage.getItem("ebinger-works-useful-test") || "null");
      if (savedTest && savedTest.answers) testState = savedTest;
    } catch (error) { /* Start fresh. */ }

    var questionCount = usefulTest.querySelector("#question-count");
    var questionText = usefulTest.querySelector("#question-text");
    var questionHelp = usefulTest.querySelector("#question-help");
    var answerOptions = usefulTest.querySelector("#answer-options");
    var testProgress = usefulTest.querySelector("#test-progress");
    var testProgressTrack = usefulTest.querySelector(".tool-progress");
    var backButton = usefulTest.querySelector("#back-question");
    var nextButton = usefulTest.querySelector("#next-question");
    var testResult = document.querySelector("#useful-test-result");
    var resultContent = document.querySelector("#useful-test-result-content");
    var currentResult = null;
    var currentBrief = "";

    function saveTest() {
      try { sessionStorage.setItem("ebinger-works-useful-test", JSON.stringify(testState)); } catch (error) { /* Session storage may be disabled. */ }
    }

    function renderQuestion() {
      var question = questions[testState.index];
      var selected = testState.answers[question.key];
      usefulTest.hidden = false;
      if (testResult) testResult.hidden = true;
      questionCount.textContent = "Question " + (testState.index + 1) + " of " + questions.length;
      questionText.textContent = question.title;
      questionHelp.textContent = question.help;
      var progressPercent = Math.round(((testState.index + 1) / questions.length) * 100);
      testProgress.style.width = progressPercent + "%";
      if (testProgressTrack) testProgressTrack.setAttribute("aria-valuenow", String(progressPercent));
      backButton.disabled = testState.index === 0;
      nextButton.disabled = !selected;
      nextButton.textContent = testState.index === questions.length - 1 ? "See my result" : "Next question";
      answerOptions.innerHTML = "";

      if (question.key === "notes") {
        var notesField = document.createElement("div");
        notesField.className = "field";
        notesField.innerHTML = "<label for='test-notes'>Your notes</label><textarea id='test-notes' rows='5' placeholder='Example: We get ten quote requests a week, but three never get a follow-up.'></textarea>";
        var textarea = notesField.querySelector("textarea");
        textarea.value = selected || "";
        textarea.addEventListener("input", function () {
          testState.answers.notes = textarea.value;
          nextButton.disabled = false;
          saveTest();
        });
        answerOptions.appendChild(notesField);
      } else {
        var fieldset = document.createElement("fieldset");
        fieldset.className = "option-grid";
        var legend = document.createElement("legend");
        legend.className = "sr-only";
        legend.textContent = question.title;
        fieldset.appendChild(legend);
        question.options.forEach(function (option) {
          var label = document.createElement("label");
          label.className = "option-card";
          label.innerHTML = "<input type='radio' name='test-answer' value='" + escapeHtml(option.value) + "'" +
            (selected === option.value ? " checked" : "") + ">" +
            "<span><b>" + escapeHtml(option.label) + "</b><small>" + escapeHtml(option.description) + "</small></span>";
          label.querySelector("input").addEventListener("change", function () {
            testState.answers[question.key] = option.value;
            nextButton.disabled = false;
            saveTest();
          });
          fieldset.appendChild(label);
        });
        answerOptions.appendChild(fieldset);
      }
      questionText.focus();
    }

    function showResult() {
      currentResult = D.recommendUsefulTest(testState.answers);
      currentBrief = D.buildUsefulTestBrief(currentResult);
      var offer = currentResult.offer;
      usefulTest.hidden = true;
      if (testResult) testResult.hidden = false;
      if (resultContent) {
        resultContent.innerHTML = "<p class='kicker'>Best starting point</p>" +
          "<h2>" + escapeHtml(offer.name) + "</h2>" +
          "<div class='result-meta'><span><b>Investment</b>" + escapeHtml(offer.price) + "</span><span><b>Timing</b>" + escapeHtml(offer.timeline) + "</span></div>" +
          "<p class='result-summary'>" + escapeHtml(offer.summary) + "</p>" +
          "<div class='result-reason'><h3>Why this fits</h3><p>" + escapeHtml(currentResult.reason) + "</p></div>" +
          "<div class='result-reason'><h3>Your first step</h3><p>" + escapeHtml(offer.firstStep) + "</p></div>";
      }
      wireResultActions({
        root: testResult,
        getText: function () { return currentBrief; },
        filename: "ebinger-works-useful-test.txt",
        interest: offer.key,
        restart: function () {
          testState = { index: 0, answers: {} };
          saveTest();
          renderQuestion();
        }
      });
      if (testResult) {
        testResult.scrollIntoView({ behavior: "smooth", block: "start" });
        var heading = testResult.querySelector("h2");
        if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus(); }
      }
    }

    if (backButton) backButton.addEventListener("click", function () {
      if (testState.index > 0) { testState.index -= 1; saveTest(); renderQuestion(); }
    });
    if (nextButton) nextButton.addEventListener("click", function () {
      if (nextButton.disabled) return;
      if (testState.index < questions.length - 1) {
        testState.index += 1;
        saveTest();
        renderQuestion();
      } else {
        showResult();
      }
    });
    renderQuestion();
  }

  // ------------------------------------------------------------
  // Workflow Audit
  // ------------------------------------------------------------

  var workflowForm = document.querySelector("#workflow-form");
  if (workflowForm) {
    var workflowResult = document.querySelector("#workflow-result");
    var workflowContent = document.querySelector("#workflow-result-content");
    var workflowReport = "";
    var liveWeekly = document.querySelector("#live-weekly-hours");
    var liveAnnual = document.querySelector("#live-annual-hours");

    function updateLiveWorkflow() {
      if (!liveWeekly) return;
      var data = new FormData(workflowForm);
      var frequency = Number(data.get("frequencyPerWeek") || 0);
      var minutes = Number(data.get("minutesPerOccurrence") || 0);
      var weekly = (frequency * minutes) / 60;
      liveWeekly.textContent = weekly.toFixed(1);
      if (liveAnnual) liveAnnual.textContent = String(Math.round(weekly * 48));
    }

    workflowForm.addEventListener("input", updateLiveWorkflow);
    workflowForm.addEventListener("change", updateLiveWorkflow);
    updateLiveWorkflow();

    workflowForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!workflowForm.reportValidity()) return;
      var data = new FormData(workflowForm);
      var result = D.calculateWorkflowAudit({
        business: data.get("business"),
        task: data.get("task"),
        frequencyPerWeek: data.get("frequencyPerWeek"),
        minutesPerOccurrence: data.get("minutesPerOccurrence"),
        friction: data.getAll("friction"),
        currentTools: data.get("currentTools"),
        impact: data.get("impact")
      });
      workflowReport = D.buildWorkflowReport(result);
      if (workflowContent) {
        workflowContent.innerHTML = "<p class='kicker'>Audit result</p><h2>" + escapeHtml(result.level) + "</h2>" +
          "<div class='stat-grid'>" +
          "<div><b>" + result.weeklyHours + "</b><span>hours / week</span></div>" +
          "<div><b>" + result.annualHours + "</b><span>hours / year</span></div>" +
          "<div><b>" + result.frictionScore + " / 4</b><span>friction signals</span></div>" +
          "</div><p class='result-summary'>" + escapeHtml(result.recommendation) + "</p>" +
          "<div class='result-reason'><h3>What to do next</h3><ol><li>Write the task from start to finish in 6–10 steps.</li><li>Circle every repeated input, wait, guess, or dropped handoff.</li><li>Remove or simplify one step before adding software.</li></ol></div>";
      }
      if (workflowResult) {
        workflowResult.hidden = false;
        workflowResult.scrollIntoView({ behavior: "smooth", block: "start" });
        var heading = workflowResult.querySelector("h2");
        if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus(); }
      }
      wireResultActions({
        root: workflowResult,
        getText: function () { return workflowReport; },
        filename: "ebinger-works-workflow-audit.txt",
        interest: "workflow",
        restart: function () {
          if (workflowResult) workflowResult.hidden = true;
          workflowForm.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  // ------------------------------------------------------------
  // Website Preflight
  // ------------------------------------------------------------

  var preflightForm = document.querySelector("#preflight-form");
  if (preflightForm) {
    var preflightItems = document.querySelector("#preflight-items");
    var preflightLive = document.querySelector("#preflight-live-score");
    var preflightResult = document.querySelector("#preflight-result");
    var preflightContent = document.querySelector("#preflight-result-content");
    var preflightReport = "";

    function renderPreflightItems() {
      if (!preflightItems) return;
      var groups = {};
      D.PREFLIGHT_ITEMS.forEach(function (item) {
        if (!groups[item.group]) groups[item.group] = [];
        groups[item.group].push(item);
      });
      preflightItems.innerHTML = Object.keys(groups).map(function (group) {
        return "<fieldset class='preflight-group'><legend>" + escapeHtml(group) + "</legend>" + groups[group].map(function (item) {
          return "<div class='preflight-item'><p>" + escapeHtml(item.label) + "</p><div class='segmented'>" +
            "<label><input type='radio' name='" + item.id + "' value='yes'><span>Yes</span></label>" +
            "<label><input type='radio' name='" + item.id + "' value='unsure' checked><span>Unsure</span></label>" +
            "<label><input type='radio' name='" + item.id + "' value='no'><span>No</span></label>" +
            "</div></div>";
        }).join("") + "</fieldset>";
      }).join("");
    }

    function getPreflightAnswers() {
      var data = new FormData(preflightForm);
      var answers = {};
      D.PREFLIGHT_ITEMS.forEach(function (item) { answers[item.id] = data.get(item.id) || "unsure"; });
      return answers;
    }

    function updateLivePreflight() {
      if (!preflightLive) return;
      var result = D.scoreWebsitePreflight(getPreflightAnswers());
      preflightLive.textContent = result.percent + "%";
    }

    renderPreflightItems();
    preflightForm.addEventListener("change", updateLivePreflight);
    updateLivePreflight();

    preflightForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var result = D.scoreWebsitePreflight(getPreflightAnswers());
      preflightReport = D.buildPreflightReport(result);
      if (preflightContent) {
        var priorityHtml = result.priorities.length ? "<ol class='priority-list'>" + result.priorities.map(function (item) {
          return "<li><span class='owner-badge you'>" + escapeHtml(item.answer) + "</span><div><b>" + escapeHtml(item.label) + "</b><p>" + escapeHtml(item.fix) + "</p></div></li>";
        }).join("") + "</ol>" : "<p>No weak items reported. Keep testing the primary contact path with real visitors.</p>";
        preflightContent.innerHTML = "<p class='kicker'>Preflight result</p><h2>" + escapeHtml(result.level) + "</h2>" +
          "<div class='score-block'><strong>" + result.percent + "%</strong><span>" + result.earned + " of " + result.possible + " points</span></div>" +
          "<p class='result-summary'>" + escapeHtml(result.recommendation) + "</p>" +
          "<h3>Priority fixes</h3>" + priorityHtml;
      }
      if (preflightResult) {
        preflightResult.hidden = false;
        preflightResult.scrollIntoView({ behavior: "smooth", block: "start" });
        var heading = preflightResult.querySelector("h2");
        if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus(); }
      }
      wireResultActions({
        root: preflightResult,
        getText: function () { return preflightReport; },
        filename: "ebinger-works-website-preflight.txt",
        interest: "website",
        restart: function () {
          if (preflightResult) preflightResult.hidden = true;
          preflightForm.reset();
          updateLivePreflight();
          preflightForm.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }
})();
