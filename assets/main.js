/* JM Interactive — shared site JS (form -> mailto composer) */
(function () {
  document.querySelectorAll("form.jmi").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var lines = [];
      var subject = "JM Interactive inquiry";
      data.forEach(function (value, key) {
        if (!value) return;
        if (key === "subject") { subject = value; return; }
        var label = key.replace(/_/g, " ");
        label = label.charAt(0).toUpperCase() + label.slice(1);
        lines.push(label + ": " + value);
      });
      var body = lines.join("\n\n");
      var href =
        "mailto:EBINGERM1987@GMAIL.COM" +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
      window.location.href = href;
      var note = form.querySelector(".form-note");
      if (note) {
        note.textContent =
          "Your email app should now open with your message ready to send. If it didn't, email EBINGERM1987@GMAIL.COM directly.";
      }
    });
  });
})();
