// Trainer: gemischte Fragen, falsche kommen wieder. Gespeichert wird nur auf diesem Gerät.
(function () {
  var box = document.getElementById('trainer'); if (!box) return;
  var D = JSON.parse(document.getElementById('trainer-daten').textContent.replace(/&nbsp;/g, '\u00a0')), T = D.themen;
  var KEY = 'trainer9b', RUNDE = 10;
  function zuf(a, b, s) { s = s || 1; return a + s * Math.floor(Math.random() * (Math.floor((b - a) / s) + 1)); }
  function misch(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = zuf(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function z(x) { return String(Math.round(x * 10000) / 10000).replace('.', ','); }
  var geraet = [['Wasserkocher', 9], ['Toaster', 4], ['Bügeleisen', 10], ['Heizlüfter', 8], ['Haartrockner', 8], ['Raclette-Grill', 5], ['Mixer', 2], ['Musikbox', 0.5], ['Lampe', 0.5]];
  // Rechenaufgaben mit immer neuen Zahlen
  var G = {
    'g-ma-a': ['stromstaerke', function () { var m = zuf(20, 950, 5); return { q: 'Rechnet um: ' + m + ' mA = ? A', w: m / 1000, u: 'A', e: '1000 mA = 1 A. Also ' + m + ' mA : 1000 = ' + z(m / 1000) + ' A.' }; }],
    'g-a-ma': ['stromstaerke', function () { var a = zuf(2, 180) / 100; return { q: 'Rechnet um: ' + z(a) + ' A = ? mA', w: a * 1000, u: 'mA', e: '1 A = 1000 mA. Also ' + z(a) + ' · 1000 = ' + z(a * 1000) + ' mA.' }; }],
    'g-reihe-i': ['stromstaerke', function () { var m = zuf(60, 240, 5), n = zuf(2, 4); return { q: n + ' Lampen sind in Reihe. Vor Lampe 1 misst man ' + m + ' mA. Wie viel misst man hinter Lampe ' + n + '?', w: m, u: 'mA', e: 'In Reihe ist die Stromstärke überall gleich: ' + m + ' mA. Keine Ladung geht verloren.' }; }],
    'g-reihe-u': ['spannung', function () { var n = zuf(2, 4), u = zuf(1, 5) * (Math.random() < .5 ? 1 : .5); return { q: n + ' gleiche Lampen sind in Reihe an ' + z(n * u) + ' V. Welche Spannung liegt an jeder Lampe?', w: u, u: 'V', e: 'In Reihe teilt sich die Spannung auf: ' + z(n * u) + ' V : ' + n + ' = ' + z(u) + ' V.' }; }],
    'g-par-u': ['spannung', function () { var n = zuf(2, 4), u = [4.5, 6, 9, 12][zuf(0, 3)]; return { q: n + ' gleiche Lampen sind parallel an ' + z(u) + ' V. Welche Spannung liegt an jeder Lampe?', w: u, u: 'V', e: 'Parallel liegt an jedem Zweig die ganze Spannung: ' + z(u) + ' V.' }; }],
    'g-summe': ['knotenregel', function () { var a = zuf(50, 250, 5), b = zuf(50, 250, 5), c = Math.random() < .5 ? zuf(50, 200, 5) : 0; return { q: 'Parallelschaltung: Zweig 1 hat ' + a + ' mA, Zweig 2 hat ' + b + ' mA' + (c ? ', Zweig 3 hat ' + c + ' mA' : '') + '. Wie groß ist die Stromstärke in der Hauptleitung?', w: a + b + c, u: 'mA', e: 'Knotenregel: ' + a + ' mA + ' + b + ' mA' + (c ? ' + ' + c + ' mA' : '') + ' = ' + (a + b + c) + ' mA.' }; }],
    'g-fehlt': ['knotenregel', function () { var a = zuf(50, 250, 5), b = zuf(50, 250, 5); return { q: 'In der Hauptleitung fließen ' + (a + b) + ' mA, in Zweig 1 sind es ' + a + ' mA. Es gibt zwei Zweige. Wie groß ist die Stromstärke in Zweig 2?', w: b, u: 'mA', e: 'Knotenregel rückwärts: ' + (a + b) + ' mA − ' + a + ' mA = ' + b + ' mA.' }; }],
    'g-dose': ['knotenregel', function () { var g = misch(geraet).slice(0, 3), s = g[0][1] + g[1][1] + g[2][1], ja = s <= 16;
      return { q: 'An einer Mehrfachsteckdose (höchstens 16 A) laufen gleichzeitig: ' + g.map(function (x) { return x[0] + ' (' + z(x[1]) + ' A)'; }).join(', ') + '. Ist das erlaubt?', o: ['Ja', 'Nein'], a: ja ? 0 : 1, fest: 1, e: g.map(function (x) { return z(x[1]) + ' A'; }).join(' + ') + ' = ' + z(s) + ' A. Das ist ' + (ja ? 'höchstens 16 A, also erlaubt.' : 'mehr als 16 A. Kabel und Kontakte werden zu heiß, es kann brennen.') }; }]
  };
  function ein(x) { return x[zuf(0, x.length - 1)]; }
  var IA = [0.1, 0.2, 0.25, 0.4, 0.5, 2, 4], G2 = {
    'g-masche': ['widerstand', function () { var q = ein([6, 9, 12]), a = zuf(1, q - 1); return { q: 'Lampe und Draht sind in Reihe an ' + q + ' V. An der Lampe liegen ' + a + ' V. Welche Spannung liegt am Draht?', w: q - a, u: 'V', e: 'Maschenregel: ' + q + ' V − ' + a + ' V = ' + (q - a) + ' V.' }; }, '2027-02-15'],
    'g-laenge': ['widerstand', function () { var i = zuf(60, 240, 20), n = ein([2, 4]); return { q: 'Durch 1 m Draht fließen ' + i + ' mA. Der Draht wird bei gleicher Spannung ' + n + '-mal so lang. Wie groß ist die Stromstärke dann?', w: i / n, u: 'mA', e: n + '-mal so lang heißt: ' + i + ' mA : ' + n + ' = ' + z(i / n) + ' mA.' }; }, '2027-01-25'],
    'g-prop': ['ohm', function () { var u = zuf(1, 3), i = zuf(20, 120, 10), n = zuf(2, 4); return { q: 'Bei ' + u + ' V fließen durch einen Draht ' + i + ' mA. Wie groß ist die Stromstärke bei ' + u * n + ' V?', w: i * n, u: 'mA', e: n + '-fache Spannung, ' + n + '-fache Stromstärke: ' + n + ' · ' + i + ' mA = ' + i * n + ' mA.' }; }, '2027-02-22'],
    'g-r': ['ohm', function () { var i = ein(IA), r = zuf(4, 60, 2); return { q: 'U = ' + z(r * i) + ' V, I = ' + z(i) + ' A. Berechnet den Widerstand.', w: r, u: 'Ω', e: 'R = U : I = ' + z(r * i) + ' V : ' + z(i) + ' A = ' + r + ' Ω.' }; }, '2027-03-01'],
    'g-rma': ['ohm', function () { var i = ein([0.1, 0.2, 0.25, 0.3, 0.5]), r = zuf(10, 60, 10); return { q: 'An einem Draht liegen ' + z(r * i) + ' V. Es fließen ' + i * 1000 + ' mA. Berechnet den Widerstand.', w: r, u: 'Ω', e: i * 1000 + ' mA = ' + z(i) + ' A. R = ' + z(r * i) + ' V : ' + z(i) + ' A = ' + r + ' Ω.' }; }, '2027-03-01'],
    'g-i': ['ohm', function () { var i = ein(IA), r = zuf(10, 60, 5); return { q: 'Ein Draht hat ' + r + ' Ω und liegt an ' + z(r * i) + ' V. Berechnet die Stromstärke.', w: i, u: 'A', e: 'I = U : R = ' + z(r * i) + ' V : ' + r + ' Ω = ' + z(i) + ' A.' }; }, '2027-03-01'],
    'g-p': ['leistung', function () { var i = ein([0.5, 1, 2, 4, 5, 8, 10]); return { q: 'Ein Gerät läuft an 230 V mit ' + z(i) + ' A. Berechnet die Leistung.', w: 230 * i, u: 'W', e: 'P = U · I = 230 V · ' + z(i) + ' A = ' + 230 * i + ' W.' }; }, '2027-03-08'],
    'g-pi': ['leistung', function () { var i = zuf(2, 10); return { q: 'Auf einem Gerät steht: 230 V, ' + 230 * i + ' W. Berechnet die Stromstärke.', w: i, u: 'A', e: 'I = P : U = ' + 230 * i + ' W : 230 V = ' + i + ' A.' }; }, '2027-03-08'],
    'g-kwh': ['leistung', function () { var p = ein([100, 200, 500, 1500, 2000]), t = zuf(2, 8); return { q: 'Ein Gerät hat ' + p + ' W und läuft ' + t + ' Stunden. Wie viele Kilowattstunden sind das?', w: p * t / 1000, u: 'kWh', e: p + ' W = ' + z(p / 1000) + ' kW. E = ' + z(p / 1000) + ' kW · ' + t + ' h = ' + z(p * t / 1000) + ' kWh.' }; }, '2027-03-09'],
    'g-euro': ['leistung', function () { var e = zuf(2, 20); return { q: '1 kWh kostet 0,35 €. Was kosten ' + e + ' kWh?', w: Math.round(e * 35) / 100, u: '€', e: e + ' · 0,35 € = ' + (e * 0.35).toFixed(2).replace('.', ',') + ' €.' }; }, '2027-03-09']
  };
  Object.keys(G2).forEach(function (k) { if (frei(G2[k][2])) G[k] = G2[k]; });
  D.fragen = D.fragen.filter(function (f) { return frei(f.ab); });
  var alle = D.fragen.map(function (f, i) { return { id: f.id, th: f.th, mach: function () { return { q: f.q, o: f.o, a: f.a, e: f.e }; } }; });
  Object.keys(G).forEach(function (k) { alle.push({ id: k, th: G[k][0], mach: G[k][1] }); });
  var stand = Speicher.lies(KEY), schlange, erg, nr, thema = '';
  function fach(f) { return stand[f.id] ? stand[f.id].f : 1; } // 0 = falsch, 1 = neu, 2.. = sitzt
  function wahl() {
    var p = alle.filter(function (f) { return !thema || f.th === thema; }), jetzt = Date.now();
    var alt = misch(p.filter(function (f) { return fach(f) === 0; })).slice(0, 4);
    var rest = misch(p.filter(function (f) { return alt.indexOf(f) < 0; }));
    // was sitzt, kommt seltener: nach Fach, dann danach, wie lange es her ist
    rest.sort(function (a, b) { var A = stand[a.id], B = stand[b.id]; return fach(a) - fach(b) || (A ? A.t : 0) - (B ? B.t : 0); });
    var r = alt.slice(), zahl = {};
    alt.forEach(function (f) { zahl[f.th] = (zahl[f.th] || 0) + 1; });
    // mindestens drei Rechenaufgaben je Runde
    rest.filter(function (f) { return G[f.id]; }).slice(0, Math.max(0, 3 - alt.filter(function (f) { return G[f.id]; }).length)).forEach(function (f) { r.push(f); zahl[f.th] = (zahl[f.th] || 0) + 1; });
    [2, 3, 99].forEach(function (max) { rest.forEach(function (f) { if (r.length < RUNDE && r.indexOf(f) < 0 && (thema || (zahl[f.th] || 0) < max)) { r.push(f); zahl[f.th] = (zahl[f.th] || 0) + 1; } }); });
    return misch(r);
  }
  function el(tag, kl, txt) { var e = document.createElement(tag); if (kl) e.className = kl; if (txt != null) e.textContent = txt; return e; }
  function start() { schlange = wahl().map(function (f) { return { f: f, mal: 1 }; }); erg = {}; nr = 0; frage(); }
  function begruessung() {
    box.textContent = '';
    var k = el('div', 'karte'); k.appendChild(el('p', '', 'Zehn Fragen, dauert etwa zehn Minuten. Rechnet auf Papier mit.'));
    var l = el('label', 'mute', 'Thema: '), s = el('select'); s.add(new Option('Alles gemischt', ''));
    Object.keys(T).filter(function (t) { return alle.some(function (f) { return f.th === t; }); }).forEach(function (t) { s.add(new Option(T[t], t)); }); s.value = thema; s.onchange = function () { thema = s.value; };
    l.appendChild(s); k.appendChild(l);
    var b = el('button', 'gross', 'Los geht es'); b.type = 'button'; b.onclick = start; k.appendChild(b); box.appendChild(k);
  }
  function frage() {
    if (!schlange.length) return ende();
    var x = schlange.shift(), f = x.f, a = f.mach(); nr++;
    box.textContent = '';
    var d = el('div', 'frage'); d.tabIndex = -1;
    d.appendChild(el('div', 'mute', T[f.th] + (x.mal > 1 ? ' · noch einmal' : '')));
    d.appendChild(el('p', 'text', a.q));
    var o = el('div', 'opts'), e = el('div', 'erkl'); e.setAttribute('aria-live', 'polite');
    function fertig(ok) {
      if (x.mal === 1) {
        var h = fach(f); stand[f.id] = { f: ok ? Math.min(h < 2 ? 2 : h + 1, 5) : 0, t: Date.now() }; Speicher.schreib(KEY, stand);
        (erg[f.th] = erg[f.th] || []).push(ok);
      }
      if (!ok && x.mal < 3) schlange.splice(Math.min(3, schlange.length), 0, { f: f, mal: x.mal + 1 });
      e.innerHTML = ''; e.appendChild(el('b', '', ok ? 'Richtig. ' : 'Nicht ganz. ')); e.appendChild(document.createTextNode(a.e + (!ok && x.mal < 3 ? ' Die Frage kommt gleich noch einmal.' : '')));
      var w = el('button', 'gross', schlange.length ? 'Weiter' : 'Zum Ergebnis'); w.type = 'button'; w.onclick = frage; d.appendChild(w); w.focus({ preventScroll: true });
    }
    if (a.o) {
      var reihe = a.o.map(function (t, i) { return i; }); if (!a.fest) reihe = misch(reihe);
      reihe.forEach(function (i) {
        var b = el('button', '', a.o[i]); b.type = 'button'; b.dataset.i = i;
        b.onclick = function () {
          if (d.dataset.fertig) return; d.dataset.fertig = 1; var ok = i === a.a;
          [].forEach.call(o.children, function (c) { if (+c.dataset.i === a.a) c.className = 'richtig'; });
          if (!ok) b.className = 'falsch'; fertig(ok);
        };
        o.appendChild(b);
      });
    } else {
      var fo = el('form', 'zahl'), inp = el('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Antwort in ' + a.u);
      var ok1 = el('button', '', 'Prüfen'); ok1.type = 'submit'; fo.appendChild(inp); fo.appendChild(el('span', '', a.u)); fo.appendChild(ok1);
      fo.onsubmit = function (ev) {
        ev.preventDefault(); if (d.dataset.fertig) return;
        var t = inp.value.replace(/\s|[a-zA-ZΩ€]/g, '').replace(',', '.'), v = parseFloat(t);
        if (t === '' || isNaN(v) || !/^-?\d*\.?\d*$/.test(t)) { e.textContent = 'Schreibt eine Zahl, zum Beispiel 0,25.'; return; }
        d.dataset.fertig = 1; var ok = Math.abs(v - a.w) < 1e-6 + Math.abs(a.w) * 1e-6;
        inp.readOnly = true; inp.className = ok ? 'richtig' : 'falsch'; ok1.remove(); fertig(ok);
      };
      o.appendChild(fo);
    }
    d.appendChild(o); d.appendChild(e); box.appendChild(d);
    if (nr > 1) { d.focus({ preventScroll: true }); if (d.getBoundingClientRect().top < 0) d.scrollIntoView(); }
  }
  function ende() {
    box.textContent = '';
    var k = el('div', 'karte'), gut = [], schwach = []; k.appendChild(el('b', '', 'Geschafft'));
    Object.keys(erg).forEach(function (t) { (erg[t].every(Boolean) ? gut : schwach).push(t); });
    if (gut.length) k.appendChild(el('p', '', 'Das hat geklappt: ' + gut.map(function (t) { return T[t]; }).join(', ') + '.'));
    if (schwach.length) {
      var p = el('p', '', 'Das lohnt sich noch einmal: ');
      schwach.forEach(function (t, i) { if (i) p.appendChild(document.createTextNode(', ')); var l = el('a', '', T[t]); l.href = t + '.html'; p.appendChild(l); });
      p.appendChild(document.createTextNode('. Lest dort die Merksätze und rechnet eine Aufgabe.')); k.appendChild(p);
    } else k.appendChild(el('p', '', 'Alles gleich beim ersten Mal richtig. Probiert als Nächstes eine Probearbeit.'));
    k.appendChild(el('p', 'mute', 'Besser als eine lange Runde: morgen noch eine kurze. Was heute nicht geklappt hat, kommt dann wieder.'));
    var b = el('button', 'gross', 'Noch eine Runde'); b.type = 'button'; b.onclick = begruessung; k.appendChild(b); box.appendChild(k);
  }
  window.TRAINER_TEST = { G: G, wahl: wahl };
  begruessung();
})();
