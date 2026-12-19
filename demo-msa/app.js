/* Logik der Demo: Aufgaben anzeigen, Eingaben prüfen, Fehlerbilder erkennen, Hilfen freischalten.
   Keine Server, kein Login, keine KI zur Laufzeit. Statistik nur im Browser (localStorage)
   plus anonyme Zähl-Ereignisse bei GoatCounter (Präfix demo-msa-). */
(function (D) {
  var PRE = "demomsa-";

  function lsGet(k) { try { return localStorage.getItem(PRE + k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(PRE + k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(PRE + k); } catch (e) {} }

  function zaehle(name) {
    var n = parseInt(lsGet("z-" + name) || "0", 10) + 1;
    lsSet("z-" + name, String(n));
    try {
      if (window.goatcounter && window.goatcounter.count)
        window.goatcounter.count({ path: "demo-msa-" + name, title: "demo-msa " + name, event: true });
    } catch (e) {}
  }
  D.zaehle = zaehle;

  /* Eingabe lesen: Komma/Punkt, Minuszeichen, Brüche, "x=", Einheiten */
  function parse(s) {
    if (s === undefined || s === null) return null;
    s = String(s).trim().toLowerCase();
    if (!s) return null;
    s = s.replace(/[\u2212\u2013\u2014]/g, "-").replace(/\s+/g, "");
    s = s.replace(/^[a-z]+(\([^)]*\))?=/, "");           // "x=", "A=" ...
    s = s.replace(/(fe|cm2|cm²|cm|m2|m²|m|%|°)$/g, "");  // Einheiten
    s = s.replace(/,/g, ".");
    var m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    if (m) { var d = parseFloat(m[2]); return d === 0 ? NaN : parseFloat(m[1]) / d; }
    if (!/^-?\d*\.?\d+$/.test(s)) return NaN;
    return parseFloat(s);
  }
  D.parse = parse;

  function nahe(a, b, tol) { return a !== null && b !== null && Math.abs(a - b) <= tol; }

  /* Ergebnis: {art:"richtig"} | {art:"fehler", f} | {art:"extra", text} | {art:"falsch"} | {art:"leer"} | {art:"formal"} */
  function pruefe(a, v) {
    var i, ok = true, leer = true, formal = false;
    for (i = 0; i < v.length; i++) { if (v[i] !== null) leer = false; if (v[i] !== null && isNaN(v[i])) formal = true; }
    if (leer) return { art: "leer" };
    if (formal) return { art: "formal" };
    for (i = 0; i < a.loesung.length; i++) if (!nahe(v[i], a.loesung[i], a.tol)) ok = false;
    if (ok) return { art: "richtig" };
    var k, w, hit, f;
    for (k = 0; k < a.fehler.length; k++) {
      f = a.fehler[k];
      for (w = 0; w < f.werte.length; w++) {
        hit = true;
        for (i = 0; i < f.werte[w].length; i++) {
          if (f.werte[w][i] === null) continue;
          if (!nahe(v[i], f.werte[w][i], f.tolFehler || 0.011)) hit = false;
        }
        if (hit) return { art: "fehler", f: f };
      }
    }
    if (a.extra) { var t = a.extra(v); if (t) return { art: "extra", text: t }; }
    return { art: "falsch" };
  }
  D.pruefe = pruefe;

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }

  function zeichneModul(box, id, opts) {
    box.innerHTML = "";
    if (D.module[id]) D.module[id](box, opts);
  }

  function baueAufgabe(a, idx) {
    var st = { versuche: 0, tipp: 0, geloest: false, weg: false };
    var card = el("section", "aufg2");
    card.id = a.id;
    var kopf = el("div", "akopf", '<h3><span class="anr">' + a.id + "</span> " + a.titel + '</h3><span class="chip">offen</span>');
    var chip = kopf.querySelector(".chip");
    card.appendChild(kopf);
    var txt = el("div", "atext", a.text);
    card.appendChild(txt);
    var figBox = txt.querySelector(".fig");
    if (figBox) D.module[figBox.getAttribute("data-figur")](figBox);

    var fb = el("div", "fb"); fb.setAttribute("aria-live", "polite");
    var modBox = el("div", "modbox");
    var tipps = el("div", "tipps");
    var wegBtn = el("button", "btn sek", "Lösungsweg anzeigen"); wegBtn.type = "button"; wegBtn.disabled = true;
    var wegBox = el("div", "weg"); wegBox.hidden = true;

    function setChip() {
      if (st.geloest) { chip.textContent = "geschafft" + (st.tipp ? " (mit Tipp " + st.tipp + ")" : ""); chip.className = "chip ok"; }
      else { chip.textContent = st.tipp ? "offen · Tipp " + st.tipp : "offen"; chip.className = "chip"; }
    }
    function zeigeWeg() { wegBox.innerHTML = '<div class="wegk">Lösungsweg</div>' + a.weg; wegBox.hidden = false; wegBtn.hidden = true; }
    function freischaltenWeg() { wegBtn.disabled = false; }

    var inputs = [];
    if (a.typ === "zahl") {
      var form = el("form", "eing");
      a.felder.forEach(function (f, i) {
        var l = el("label", "feld", '<span>' + f.label + '</span><input type="text" inputmode="decimal" autocomplete="off" aria-label="' + a.id + " " + f.label + '">');
        var inp = l.querySelector("input"); inputs.push(inp); form.appendChild(l);
      });
      var go = el("button", "btn", "Prüfen"); go.type = "submit"; form.appendChild(go);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = inputs.map(function (i) { return parse(i.value); });
        var r = pruefe(a, v);
        fb.className = "fb";
        if (r.art === "leer") { fb.className = "fb info"; fb.innerHTML = "Trage zuerst eine Zahl ein."; return; }
        if (r.art === "formal") { fb.className = "fb info"; fb.innerHTML = "Das kann ich nicht als Zahl lesen. Schreibe zum Beispiel <b>3,75</b> oder <b>-2</b>."; return; }
        st.versuche++;
        if (r.art === "richtig") {
          st.geloest = true; fb.className = "fb ok";
          fb.innerHTML = "<b>Richtig.</b> " + (st.versuche === 1 ? "Gleich im ersten Versuch." : "Du hast es selbst geschafft.") + " Sieh dir zur Kontrolle den Lösungsweg an.";
          modBox.innerHTML = ""; zeigeWeg(); setChip(); zaehle("richtig-" + a.id);
          inputs.forEach(function (i) { i.readOnly = true; }); go.disabled = true;
          return;
        }
        if (r.art === "fehler") {
          zaehle("fehler-" + r.f.id);
          fb.className = "fb fehler";
          fb.innerHTML = '<div class="fbname">Mögliches Fehlerbild: ' + r.f.name + "</div><p>" + r.f.text + "</p>" +
            "<p><b>Sieh dir die Animation an und versuche es noch einmal.</b></p>";
          zeichneModul(modBox, r.f.modul || a.modul);
        } else if (r.art === "extra") {
          zaehle("hinweis-" + a.id);
          fb.className = "fb fehler"; fb.innerHTML = "<p>" + r.text + "</p>";
        } else {
          zaehle("unklar-" + a.id);
          fb.className = "fb falsch";
          fb.innerHTML = "<p>Das stimmt noch nicht. Ein typisches Fehlerbild erkenne ich hier nicht. Nimm einen <b>Tipp</b>, er hilft dir weiter.</p>";
        }
        if (st.versuche >= 3) freischaltenWeg();
      });
      card.appendChild(form);
    } else {
      var box = el("div", "selbst", '<div class="sk">Schreibe deine Lösung auf Papier oder ins Heft. Dann hake ab, was auf deine Lösung zutrifft:</div>');
      var n = 0;
      a.kriterien.forEach(function (k, i) {
        var l = el("label", "krit", '<input type="checkbox"> <span>' + k + "</span>");
        l.querySelector("input").addEventListener("change", function () {
          n = box.querySelectorAll("input:checked").length;
          if (n === a.kriterien.length) {
            st.geloest = true; fb.className = "fb ok";
            fb.innerHTML = "<b>Gut.</b> Beide Punkte stehen in deiner Lösung. Vergleiche sie mit der Musterlösung.";
            zeigeWeg(); setChip(); zaehle("richtig-" + a.id);
          } else { fb.className = "fb"; fb.innerHTML = ""; }
        });
        box.appendChild(l);
      });
      card.appendChild(box);
      var hint = el("button", "btn sek", "Ich bin noch nicht fertig, zeige mir die Muster­lösung"); hint.type = "button"; hint.hidden = true;
      wegBtn.disabled = false;
    }

    /* Tipps */
    var tb = [];
    a.hilfen.forEach(function (h, i) {
      var b = el("button", "btn tip", "Tipp " + (i + 1)); b.type = "button"; b.disabled = i > 0;
      tb.push(b); tipps.appendChild(b);
      b.addEventListener("click", function () {
        st.tipp = Math.max(st.tipp, i + 1);
        zaehle("hilfe-" + a.id + "-" + (i + 1));
        var bx = el("div", "tippbox", "<b>Tipp " + (i + 1) + ":</b> " + h);
        tippList.appendChild(bx);
        b.disabled = true;
        if (i === 1) { zeichneModul(modBox, a.modul); }
        if (tb[i + 1]) tb[i + 1].disabled = false; else freischaltenWeg();
        setChip();
      });
    });
    var tippList = el("div", "tippl");
    card.appendChild(fb); card.appendChild(tipps); card.appendChild(tippList); card.appendChild(modBox);
    var wrow = el("div", "wrow"); wrow.appendChild(wegBtn); card.appendChild(wrow); card.appendChild(wegBox);
    wegBtn.addEventListener("click", function () { zaehle("weg-" + a.id); zeigeWeg(); });
    return card;
  }

  function baueAufgaben(root) {
    D.aufgaben.forEach(function (a, i) { root.appendChild(baueAufgabe(a, i)); });
  }

  /* Lehrkraft-Tab */
  function baueKatalog(root) {
    var rows = "";
    D.aufgaben.forEach(function (a) {
      a.fehler.forEach(function (f) {
        var w = f.werte.map(function (x) { return x.map(function (y) { return y === null ? "…" : D.fmt(y, 2); }).join(" | "); }).join(" oder ");
        rows += "<tr><td>" + a.id + "</td><td>" + f.name + "</td><td>" + w + "</td><td>" + (D.modulNamen[f.modul || a.modul] || "") + "</td><td class=\"cnt\" data-c=\"fehler-" + f.id + "\">0</td></tr>";
      });
    });
    root.innerHTML = '<table class="kat"><thead><tr><th>Aufgabe</th><th>Fehlerbild</th><th>Typischer Wert</th><th>Grundvorstellung (Animation)</th><th>Treffer (dieses Gerät)</th></tr></thead><tbody>' + rows + "</tbody></table>";
  }

  function aktualisiereStatistik() {
    document.querySelectorAll(".cnt").forEach(function (c) { c.textContent = lsGet("z-" + c.getAttribute("data-c")) || "0"; });
    var s = document.getElementById("stat");
    if (!s) return;
    var out = "";
    D.aufgaben.forEach(function (a) {
      var r = lsGet("z-richtig-" + a.id) || "0", u = lsGet("z-unklar-" + a.id) || "0", w = lsGet("z-weg-" + a.id) || "0";
      var t = [1, 2, 3].map(function (n) { return lsGet("z-hilfe-" + a.id + "-" + n) || "0"; }).join(" / ");
      out += "<tr><td>" + a.id + "</td><td>" + r + "</td><td>" + u + "</td><td>" + t + "</td><td>" + w + "</td></tr>";
    });
    s.innerHTML = "<thead><tr><th>Aufgabe</th><th>richtig</th><th>unklarer Fehler</th><th>Tipp 1 / 2 / 3</th><th>Lösungsweg</th></tr></thead><tbody>" + out + "</tbody>";
  }

  function init() {
    var tabs = document.querySelectorAll("[data-tab]"), panes = document.querySelectorAll(".pane");
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", x === t ? "true" : "false"); });
        panes.forEach(function (p) { p.hidden = p.id !== t.getAttribute("data-tab"); });
        if (t.getAttribute("data-tab") === "lehr") aktualisiereStatistik();
      });
    });
    D.module.M3(document.getElementById("ausgang"), { flaeche: false, minimal: true, titel: "Ausgangsfigur: Verschiebe P auf der Geraden f" });
    baueAufgaben(document.getElementById("aufgaben"));
    baueKatalog(document.getElementById("katalog"));
    var rs = document.getElementById("reset");
    if (rs) rs.addEventListener("click", function () {
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(PRE) === 0) localStorage.removeItem(k); }); } catch (e) {}
      aktualisiereStatistik();
    });
    var js = document.getElementById("jsonbsp");
    if (js) {
      var a = D.aufgaben[1];
      js.textContent = JSON.stringify({
        id: a.id, text: "…", loesung: a.loesung, toleranz: a.tol,
        fehlerbilder: a.fehler.map(function (f) { return { id: f.id, name: f.name, typischeWerte: f.werte, modul: f.modul }; }),
        hilfen: ["Tipp 1 …", "Tipp 2 …", "Tipp 3 …"], loesungsweg: "…"
      }, null, 2);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})(window.DEMO);
