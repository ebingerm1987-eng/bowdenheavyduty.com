/* Ebinger Works diagnostics core — shared by browser tools and Node tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.EbingerDiagnostics = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var OFFERS = {
    website: {
      key: "website",
      name: "The Useful Website",
      price: "$1,500 fixed",
      timeline: "Usually 10 business days after content is ready",
      summary: "A focused, fast website that makes the business easier to understand, trust, and contact.",
      firstStep: "Send the current site or business details, plus the one action you wish more customers would take."
    },
    workflow: {
      key: "workflow",
      name: "The Workflow Fix",
      price: "From $2,500",
      timeline: "Typically 2–4 weeks",
      summary: "A small custom tool or connected process that removes one repeated bottleneck.",
      firstStep: "Describe the task, how often it happens, where it breaks, and what it costs in time or missed work."
    },
    care: {
      key: "care",
      name: "The Care Desk",
      price: "$149/month",
      timeline: "Month-to-month",
      summary: "Ongoing updates, backups, checks, small changes, and one useful improvement each month.",
      firstStep: "List the website, tools, and recurring maintenance tasks that currently have no reliable owner."
    },
    "tune-up": {
      key: "tune-up",
      name: "The Tech Tune-Up",
      price: "$125 flat",
      timeline: "60–90 minutes, scheduled in advance",
      summary: "A careful once-over for a slow, noisy, or confusing computer, with a plain-English findings report.",
      firstStep: "Describe the computer, the main symptom, and whether the issue is local or remote."
    },
    unsure: {
      key: "unsure",
      name: "A short fit conversation",
      price: "No charge",
      timeline: "15 minutes",
      summary: "A direct conversation to name the real problem before recommending any work.",
      firstStep: "Send a few honest sentences about what feels stuck. No polished brief required."
    }
  };

  var PREFLIGHT_ITEMS = [
    { id: "headline", group: "Clarity", label: "The headline clearly says what the business does and who it helps.", fix: "Rewrite the headline around the customer’s problem and the result you provide." },
    { id: "offer", group: "Clarity", label: "The main offer is specific instead of a long list of vague services.", fix: "Name the primary offer and move secondary services to a supporting section." },
    { id: "next-step", group: "Clarity", label: "The next step is obvious: call, email, book, or request a quote.", fix: "Choose one primary action and make it visible above the fold and in the header." },
    { id: "proof", group: "Trust", label: "The site includes real proof: projects, credentials, reviews, or specific experience.", fix: "Add one real, permission-based proof point near the main offer." },
    { id: "contact", group: "Trust", label: "Contact details are easy to find and work on a phone.", fix: "Test click-to-call, email, and the contact form on a real phone." },
    { id: "local", group: "Trust", label: "Local customers can quickly tell where the business operates.", fix: "State the service area clearly if local presence matters." },
    { id: "mobile", group: "Usability", label: "The site is comfortable to use on a phone.", fix: "Check tap targets, line length, forms, and navigation at 390px wide." },
    { id: "speed", group: "Usability", label: "Pages feel quick on a normal mobile connection.", fix: "Compress images, remove unused scripts, and simplify heavy page elements." },
    { id: "accessibility", group: "Usability", label: "Text contrast, headings, labels, and keyboard focus are usable.", fix: "Run an accessibility check and fix the highest-impact issues first." },
    { id: "links", group: "Usability", label: "Important links and forms work.", fix: "Click every primary path and submit a real test inquiry." },
    { id: "ownership", group: "Foundation", label: "The business owns the domain, hosting, content, and accounts.", fix: "Confirm account ownership and recover any credentials held only by a vendor." },
    { id: "measurement", group: "Foundation", label: "There is a simple way to know whether the site produces inquiries.", fix: "Track form submissions and calls, then review the numbers monthly." }
  ];

  function recommendUsefulTest(answers) {
    answers = answers || {};
    var scores = { website: 0, workflow: 0, care: 0, "tune-up": 0, unsure: 0 };
    var primary = answers.problem || "unsure";
    if (scores[primary] !== undefined) scores[primary] += 4;

    if (answers.stage === "starting") scores.website += 2;
    if (answers.stage === "refresh") scores.website += 2;
    if (answers.stage === "process") scores.workflow += 2;
    if (answers.stage === "maintenance") scores.care += 2;

    if (answers.urgency === "now") {
      scores[primary] += 1;
      scores["tune-up"] += primary === "tune-up" ? 1 : 0;
    }

    if (answers.tried === "diy") scores.website += 1;
    if (answers.tried === "agency") scores.workflow += 1;
    if (answers.tried === "software") scores.workflow += 1;
    if (answers.tried === "nothing") scores.unsure += 1;

    if (answers.style === "fixed") scores.website += 1;
    if (answers.style === "ongoing") scores.care += 2;
    if (answers.style === "one-time") scores["tune-up"] += 1;

    if (primary === "unsure") scores.unsure += 3;

    var winner = "unsure";
    var highest = -1;
    Object.keys(scores).forEach(function (key) {
      if (scores[key] > highest) {
        highest = scores[key];
        winner = key;
      }
    });

    return {
      offer: OFFERS[winner],
      scores: scores,
      answers: answers,
      reason: buildRecommendationReason(winner, answers)
    };
  }

  function buildRecommendationReason(offerKey, answers) {
    if (offerKey === "website") {
      return "Your answers point to a clarity or credibility problem before they point to a software problem. A focused website is the smallest useful place to start.";
    }
    if (offerKey === "workflow") {
      return "Your answers point to a repeated process problem. Fixing the workflow is likely to create more relief than adding another page or subscription.";
    }
    if (offerKey === "care") {
      return "Your answers suggest the core offer is working, but the digital basics need a reliable owner. Ongoing care is a better fit than another one-time build.";
    }
    if (offerKey === "tune-up") {
      return "Your answers point to a specific technology problem rather than a marketing or workflow problem. A careful tune-up is the most direct first step.";
    }
    return "There is not enough signal to pretend a specific package is the answer. A short fit conversation will name the problem without forcing a purchase.";
  }

  function calculateWorkflowAudit(data) {
    data = data || {};
    var frequency = Number(data.frequencyPerWeek || 0);
    var minutes = Number(data.minutesPerOccurrence || 0);
    var weeklyHours = (frequency * minutes) / 60;
    var annualHours = weeklyHours * 48;
    var friction = Array.isArray(data.friction) ? data.friction.filter(Boolean) : [];
    var frictionScore = friction.length;

    var level;
    var recommendation;
    if (frictionScore >= 3 || annualHours >= 100) {
      level = "Priority fix";
      recommendation = "This is expensive enough to deserve a focused workflow project. Map the task, remove one handoff, and test the smallest useful version.";
    } else if (frictionScore === 2 || annualHours >= 24) {
      level = "Strong candidate";
      recommendation = "This is a strong candidate for a small workflow fix. Start by documenting the steps and removing one repeated input or follow-up.";
    } else if (frictionScore === 1 || annualHours > 0) {
      level = "Quick process fix";
      recommendation = "Try a template, checklist, or clearer rule before buying software. If the friction remains, scope a small tool.";
    } else {
      level = "Needs more detail";
      recommendation = "Add the frequency, time, and friction details so the audit can identify a useful next step.";
    }

    return {
      task: data.task || "Untitled task",
      business: data.business || "",
      frequencyPerWeek: frequency,
      minutesPerOccurrence: minutes,
      weeklyHours: round(weeklyHours, 1),
      annualHours: round(annualHours, 0),
      friction: friction,
      frictionScore: frictionScore,
      level: level,
      recommendation: recommendation,
      currentTools: data.currentTools || "",
      impact: data.impact || ""
    };
  }

  function scoreWebsitePreflight(answers) {
    answers = answers || {};
    var earned = 0;
    var possible = PREFLIGHT_ITEMS.length * 2;
    var details = PREFLIGHT_ITEMS.map(function (item) {
      var value = answers[item.id] || "unsure";
      var points = value === "yes" ? 2 : value === "unsure" ? 1 : 0;
      earned += points;
      return {
        id: item.id,
        group: item.group,
        label: item.label,
        fix: item.fix,
        answer: value,
        points: points
      };
    });

    var percent = Math.round((earned / possible) * 100);
    var level;
    var recommendation;
    if (percent >= 80) {
      level = "Ready for steady improvement";
      recommendation = "The foundations are in good shape. Focus on one measurable improvement at a time instead of a full rebuild.";
    } else if (percent >= 55) {
      level = "Focused tune-up territory";
      recommendation = "The site has useful bones. Fix the lowest-scoring clarity and trust items before adding more pages or features.";
    } else {
      level = "Repair or rebuild conversation";
      recommendation = "Several foundations need attention. Start with clarity, trust, mobile usability, and ownership before polishing the visuals.";
    }

    return {
      earned: earned,
      possible: possible,
      percent: percent,
      level: level,
      recommendation: recommendation,
      details: details,
      priorities: details.filter(function (item) { return item.answer !== "yes"; })
        .sort(function (a, b) { return a.points - b.points; })
    };
  }

  function buildUsefulTestBrief(result) {
    var offer = result.offer;
    return [
      "EBINGER WORKS — USEFUL TEST RESULT",
      "",
      "Recommended starting point: " + offer.name,
      "Price: " + offer.price,
      "Timeline: " + offer.timeline,
      "",
      "Why: " + result.reason,
      "",
      "First step: " + offer.firstStep,
      "",
      "Answers:",
      "- Biggest friction: " + labelize(result.answers.problem),
      "- Stage: " + labelize(result.answers.stage),
      "- Urgency: " + labelize(result.answers.urgency),
      "- Already tried: " + labelize(result.answers.tried),
      "- Preferred style: " + labelize(result.answers.style),
      result.answers.notes ? "- Notes: " + result.answers.notes : "",
      "",
      "Generated by the Ebinger Works Useful Test."
    ].filter(function (line) { return line !== ""; }).join("\n");
  }

  function buildWorkflowReport(result) {
    return [
      "EBINGER WORKS — WORKFLOW AUDIT",
      "",
      "Business: " + (result.business || "Not provided"),
      "Task: " + result.task,
      "Frequency: " + result.frequencyPerWeek + " times per week",
      "Time per occurrence: " + result.minutesPerOccurrence + " minutes",
      "Estimated weekly time: " + result.weeklyHours + " hours",
      "Estimated annual time (48 working weeks): " + result.annualHours + " hours",
      "Friction score: " + result.frictionScore + " of 4",
      "Assessment: " + result.level,
      "",
      "Recommendation:",
      result.recommendation,
      "",
      "Current tools: " + (result.currentTools || "Not provided"),
      "Impact: " + (result.impact || "Not provided"),
      "",
      "Next three moves:",
      "1. Write the task from start to finish in 6–10 steps.",
      "2. Circle every repeated input, wait, guess, or dropped handoff.",
      "3. Remove or simplify one step before adding software."
    ].join("\n");
  }

  function buildPreflightReport(result) {
    var lines = [
      "EBINGER WORKS — WEBSITE PREFLIGHT",
      "",
      "Score: " + result.earned + " / " + result.possible + " (" + result.percent + "%)",
      "Assessment: " + result.level,
      "",
      result.recommendation,
      "",
      "Priority fixes:"
    ];
    if (!result.priorities.length) {
      lines.push("No weak items reported. Keep testing the primary contact path with real visitors.");
    } else {
      result.priorities.forEach(function (item, index) {
        lines.push((index + 1) + ". [" + item.answer.toUpperCase() + "] " + item.label);
        lines.push("   Fix: " + item.fix);
      });
    }
    lines.push("", "Generated by the Ebinger Works Website Preflight.");
    return lines.join("\n");
  }

  function labelize(value) {
    if (!value) return "Not provided";
    return String(value).split("-").map(function (part) {
      return part.charAt(0).toUpperCase() + part.slice(1);
    }).join(" ");
  }

  function round(value, places) {
    var factor = Math.pow(10, places);
    return Math.round(value * factor) / factor;
  }

  return {
    OFFERS: OFFERS,
    PREFLIGHT_ITEMS: PREFLIGHT_ITEMS,
    recommendUsefulTest: recommendUsefulTest,
    calculateWorkflowAudit: calculateWorkflowAudit,
    scoreWebsitePreflight: scoreWebsitePreflight,
    buildUsefulTestBrief: buildUsefulTestBrief,
    buildWorkflowReport: buildWorkflowReport,
    buildPreflightReport: buildPreflightReport
  };
});
