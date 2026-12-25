// Tipps, Selbstkontrolle und persönlicher nächster Schritt. Alles bleibt nur auf diesem Gerät.
var Speicher = {
  lies: function (k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } },
  schreib: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
(function () {
  var seite = (location.pathname.split('/').pop() || 'index.html');
  // Aufgaben: Hat es geklappt?
  document.querySelectorAll('.aufg[id]').forEach(function (a) {
    var d = a.querySelector('details.l'); if (!d) return;
    var marke = document.createElement('span'); marke.className = 'marke'; a.insertBefore(marke, a.firstChild);
    var z = document.createElement('div'); z.className = 'klappt noprint';
    z.innerHTML = '<span>Hat es geklappt?</span>';
    var ja = document.createElement('button'), nein = document.createElement('button');
    ja.type = nein.type = 'button'; ja.textContent = 'Ja'; nein.textContent = 'Noch nicht';
    z.appendChild(ja); z.appendChild(nein); d.appendChild(z);
    function zeige() {
      var s = Speicher.lies('aufg9b')[a.id];
      marke.textContent = !s ? '' : s.ok ? '✓ geklappt' : '↻ nochmal üben';
      marke.className = 'marke' + (!s ? '' : s.ok ? ' ok' : ' nochmal');
      ja.setAttribute('aria-pressed', !!(s && s.ok)); nein.setAttribute('aria-pressed', !!(s && !s.ok));
    }
    function setze(ok) {
      var alle = Speicher.lies('aufg9b'), c = a.cloneNode(true);
      c.querySelectorAll('details,.marke,.stern,svg,table,figure').forEach(function (x) { x.remove(); });
      var t = c.textContent.replace(/^\s*[a-e]\)\s*/, '').trim(); if (t.length > 70) t = t.slice(0, 67).replace(/\s\S*$/, '') + ' …';
      alle[a.id] = { ok: ok, p: seite, t: t }; Speicher.schreib('aufg9b', alle); zeige();
    }
    ja.onclick = function () { setze(true); }; nein.onclick = function () { setze(false); };
    zeige();
  });
  // Nächster Schritt auf Start und Checkliste
  var w = document.getElementById('weiter');
  function weiter() {
    if (!w) return;
    var kann = Speicher.lies('kann9b'), auf = Speicher.lies('aufg9b'), tr = Speicher.lies('trainer9b'), K = window.KANN || [];
    var gehakt = Object.keys(kann).filter(function (k) { return kann[k]; }).length, L = [];
    function punkt(href, titel, text) { var li = document.createElement('li'), l = document.createElement('a'); l.href = href; l.textContent = titel; li.appendChild(l); if (text) li.appendChild(document.createTextNode(' ' + text)); L.push(li); }
    var nochmal = Object.keys(auf).filter(function (k) { return !auf[k].ok; });
    if (!gehakt && !document.querySelector('.kann')) punkt('checkliste.html', 'Was kann ich schon?', 'Hakt ab, was ihr sicher könnt. Dauert drei Minuten.');
    if (nochmal.length) { var s = auf[nochmal[0]]; punkt(s.p + '#' + nochmal[0], 'Nochmal versuchen:', s.t); }
    if (gehakt) {
      var offen = K.map(function (x, i) { return { p: x[0], n: x[1], t: x[2], i: i, ab: x[3] }; }).filter(function (x) { return !kann[x.i] && frei(x.ab); }).sort(function (a, b) { return a.n - b.n || a.i - b.i; });
      if (offen.length) punkt(offen[0].p, 'Das fehlt euch noch:', offen[0].t + '.');
      else if (!frei('2027-01-12')) punkt('probearbeit.html', 'Probearbeit schreiben.', 'Ihr habt alles abgehakt.');
    }
    punkt('trainer.html', 'Zehn Fragen im Trainer.', Object.keys(tr).length ? 'Was neulich nicht geklappt hat, kommt wieder dran.' : 'Alle Themen gemischt, dauert etwa zehn Minuten.');
    var ol = w.querySelector('ol'); ol.textContent = ''; L.slice(0, 3).forEach(function (x) { ol.appendChild(x); });
  }
  weiter(); document.addEventListener('change', function () { setTimeout(weiter, 0); });
  window.addEventListener('pageshow', weiter);
  // Neu starten: für geteilte iPads, in zwei Schritten
  document.querySelectorAll('[data-neustart]').forEach(function (b) {
    var p = b.parentNode.querySelector('p');
    b.onclick = function () {
      if (!b.dataset.sicher) { b.dataset.sicher = 1; b.textContent = 'Ja, alles löschen'; p.textContent = 'Alle Haken und Übungsergebnisse auf diesem iPad werden gelöscht. Tippt noch einmal, wenn ihr das wollt.'; return; }
      try { ['kann9b', 'aufg9b', 'trainer9b'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
      location.reload();
    };
  });
  // aktives Thema in der Leiste sichtbar machen
  var n = document.querySelector('nav.themen'), akt = n && n.querySelector('.akt');
  if (akt && n.scrollWidth > n.clientWidth) n.scrollLeft = akt.offsetLeft - n.offsetLeft - 16;
})();
