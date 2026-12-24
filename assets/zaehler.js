// Anonyme Zählung: wie oft eine Lösung aufgeklappt wird. Es wird nur gezählt, nicht wer.
(function () {
  var seite = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
  var schon = {};
  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (!d || d.tagName !== "DETAILS" || !d.open) return;
    var alle = Array.prototype.slice.call(document.querySelectorAll(d.classList.contains("tipp") ? "details.tipp" : "details:not(.tipp)"));
    var nr = alle.indexOf(d) + 1, key = seite + "-" + nr, art = d.className + key;
    if (schon[art]) return; schon[art] = 1;
    var titel = (d.querySelector("summary") || {}).textContent || "Lösung";
    if (window.goatcounter && window.goatcounter.count)
      window.goatcounter.count({ path: (d.classList.contains("tipp") ? "tipp-" : "loesung-") + key, title: seite + ": " + titel.trim(), event: true });
  }, true);
})();
