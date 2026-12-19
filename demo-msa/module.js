/* Grundvorstellungs-Module: kleine Animationen (SVG), die zu einem Fehlerbild gehören.
   Jedes Modul rendert sich in ein Element: D.module.M1(el, opts) ... */
(function (D) {
  var uid = 0;
  var F = D.F, G = D.G;

  function nf(x, d) {
    d = d === undefined ? 2 : d;
    var p = Math.pow(10, d), s = String(Math.round(x * p) / p);
    return s.replace(".", ",").replace("-", "\u2212");
  }
  D.fmt = nf;

  function Plot(w, h, xr, yr, o) {
    o = o || {};
    var m = { l: 36, r: 12, t: 12, b: 30 };
    var sx = function (x) { return m.l + (x - xr[0]) / (xr[1] - xr[0]) * (w - m.l - m.r); };
    var sy = function (y) { return h - m.b - (y - yr[0]) / (yr[1] - yr[0]) * (h - m.t - m.b); };
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="plot" role="img" aria-label="' + (o.alt || "Koordinatensystem") + '">';
    var gx = o.gx || 1, gy = o.gy || 1, lx = o.lx || gx, ly = o.ly || gy, i, v;
    var nx = Math.round((xr[1] - xr[0]) / gx), ny = Math.round((yr[1] - yr[0]) / gy);
    for (i = 0; i <= nx; i++) {
      v = xr[0] + i * gx;
      s += '<line class="gr" x1="' + sx(v) + '" y1="' + sy(yr[0]) + '" x2="' + sx(v) + '" y2="' + sy(yr[1]) + '"/>';
      if (Math.abs(v / lx - Math.round(v / lx)) < 1e-9) s += '<text class="tk" x="' + sx(v) + '" y="' + (sy(yr[0]) + 16) + '">' + nf(v, 1) + '</text>';
    }
    for (i = 0; i <= ny; i++) {
      v = yr[0] + i * gy;
      s += '<line class="gr" x1="' + sx(xr[0]) + '" y1="' + sy(v) + '" x2="' + sx(xr[1]) + '" y2="' + sy(v) + '"/>';
      if (Math.abs(v / ly - Math.round(v / ly)) < 1e-9) s += '<text class="tk" x="' + (sx(xr[0]) - 6) + '" y="' + (sy(v) + 4) + '" style="text-anchor:end">' + nf(v, 1) + '</text>';
    }
    s += '<line class="ax" x1="' + sx(xr[0]) + '" y1="' + sy(yr[0]) + '" x2="' + sx(xr[1]) + '" y2="' + sy(yr[0]) + '"/>';
    s += '<line class="ax" x1="' + sx(xr[0]) + '" y1="' + sy(yr[0]) + '" x2="' + sx(xr[0]) + '" y2="' + sy(yr[1]) + '"/>';
    if (o.xl) s += '<text class="tk" x="' + (w - m.r) + '" y="' + (h - 4) + '" style="text-anchor:end">' + o.xl + '</text>';
    if (o.yl) s += '<text class="tk" x="' + (m.l + 6) + '" y="' + (m.t + 8) + '" style="text-anchor:start">' + o.yl + '</text>';
    var api = {
      sx: sx, sy: sy,
      line: function (x1, y1, x2, y2, c) { s += '<line class="' + c + '" x1="' + sx(x1) + '" y1="' + sy(y1) + '" x2="' + sx(x2) + '" y2="' + sy(y2) + '"/>'; return api; },
      rect: function (x1, y1, x2, y2, c) { s += '<rect class="' + c + '" x="' + sx(Math.min(x1, x2)) + '" y="' + sy(Math.max(y1, y2)) + '" width="' + Math.abs(sx(x2) - sx(x1)) + '" height="' + Math.abs(sy(y1) - sy(y2)) + '"/>'; return api; },
      poly: function (pts, c) { s += '<polygon class="' + c + '" points="' + pts.map(function (p) { return sx(p[0]) + "," + sy(p[1]); }).join(" ") + '"/>'; return api; },
      curve: function (fn, a, b, c) { var d = "", n = 80, k, x; for (k = 0; k <= n; k++) { x = a + (b - a) * k / n; d += (k ? "L" : "M") + sx(x).toFixed(1) + " " + sy(fn(x)).toFixed(1); } s += '<path class="' + c + '" d="' + d + '"/>'; return api; },
      pt: function (x, y, c, r) { s += '<circle class="' + c + '" cx="' + sx(x) + '" cy="' + sy(y) + '" r="' + (r || 5) + '"/>'; return api; },
      cross: function (x, y, c) { var X = sx(x), Y = sy(y); s += '<path class="' + c + '" d="M' + (X - 5) + " " + (Y - 5) + "L" + (X + 5) + " " + (Y + 5) + "M" + (X - 5) + " " + (Y + 5) + "L" + (X + 5) + " " + (Y - 5) + '"/>'; return api; },
      txt: function (x, y, t, c, anchor, dx, dy) { s += '<text class="' + (c || "lbl") + '" x="' + (sx(x) + (dx || 0)) + '" y="' + (sy(y) + (dy || 0)) + '"' + (anchor ? ' style="text-anchor:' + anchor + '"' : "") + ">" + t + "</text>"; return api; },
      end: function () { return s + "</svg>"; }
    };
    return api;
  }
  D.Plot = Plot;

  function shell(el, titel, regler, extra) {
    var id = "m" + (++uid);
    el.innerHTML = '<div class="mod"><div class="modt">' + titel + '</div>' + (regler || "") +
      '<div class="msvg" aria-live="off"></div>' + (extra || "") + '<div class="merk2" aria-live="polite"></div></div>';
    return { id: id, svg: el.querySelector(".msvg"), txt: el.querySelector(".merk2"), root: el.querySelector(".mod") };
  }
  function slider(label, min, max, step, val, unit) {
    return '<label class="reg">' + label + ' <b class="rv"></b>' + (unit || "") + ' <input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';
  }

  var mod = {};

  /* M1 Proportionalität: y = 1,5 · x */
  mod.M1 = function (el) {
    var S = shell(el, "Proportional: y = 1,5 · x", slider("x =", 0, 4, 0.5, 2.5),
      '<label class="chk"><input type="checkbox" class="alt"> Was wäre bei „x + 1,5“? (Gegenprobe)</label>');
    var rg = S.root.querySelector("input[type=range]"), rv = S.root.querySelector(".rv"), alt = S.root.querySelector(".alt");
    function draw() {
      var x = parseFloat(rg.value), y = F(x), p = Plot(640, 300, [0, 4], [0, 6], { gx: 0.5, gy: 1, lx: 1, ly: 1, xl: "x", yl: "y", alt: "Gerade y gleich 1,5 mal x" });
      p.line(0, 0, 4, 6, "fl");
      if (alt.checked) p.line(0, 1.5, 4, 5.5, "dash hl");
      p.line(x, 0, x, y, "dash ax2").line(0, y, x, y, "dash ax2");
      p.pt(x, y, "pt").txt(x, y, "(" + nf(x, 1) + " | " + nf(y) + ")", "lbl", "start", 8, -8);
      if (alt.checked) p.pt(x, x + 1.5, "ptk").txt(x, x + 1.5, nf(x + 1.5), "lbl", "start", 8, 4);
      S.svg.innerHTML = p.end();
      rv.textContent = nf(x, 1);
      var t = "<p><b>y ist immer das 1,5-Fache von x.</b> Bei x = " + nf(x, 1) + " gilt: y = 1,5 · " + nf(x, 1) + " = <b>" + nf(y) + "</b>.</p>";
      t += "<p>Zu x = 1 gehört y = 1,5. " + (x > 0 ? "Bei " + nf(x, 1) + "-mal so viel x (" + nf(x, 1) + " statt 1) gehört " + nf(x, 1) + "-mal so viel y (1,5 · " + nf(x, 1) + " = " + nf(y) + ")." : "Bei x = 0 ist auch y = 0: kein x, kein y.") + "</p>";
      if (alt.checked) t += '<p class="warn">Gegenprobe „x + 1,5“ (gelb): Bei x = 0 käme y = 1,5 heraus, die Gerade ginge nicht durch den Ursprung. Und beim Verdoppeln von x (1 → 2) würde y nur von 2,5 auf 3,5 wachsen, nicht auf das Doppelte. Das ist <b>kein</b> proportionaler Zusammenhang.</p>';
      S.txt.innerHTML = t;
    }
    rg.addEventListener("input", draw); alt.addEventListener("change", draw); draw();
  };

  /* M2 Rückwärts: -0,5x + 8 = c */
  mod.M2 = function (el) {
    var S = shell(el, "Höhe gegeben, Stelle gesucht: g(x) = −0,5 · x + 8", slider("Höhe y =", 0, 8, 0.5, 1.5));
    var rg = S.root.querySelector("input[type=range]"), rv = S.root.querySelector(".rv");
    function draw() {
      var c = parseFloat(rg.value), x = 16 - 2 * c;
      var p = Plot(640, 300, [0, 16], [0, 8], { gx: 1, gy: 1, lx: 2, ly: 1, xl: "x", yl: "y", alt: "Gerade g und waagerechte Linie in der gewählten Höhe" });
      p.line(0, 8, 16, 0, "gl");
      p.line(0, c, x, c, "dash hl").line(x, c, x, 0, "dash hl");
      p.pt(x, c, "ptk", 6).txt(x, 0, "x = " + nf(x, 1), "lbl", "middle", 0, -8);
      p.txt(0, c, "y = " + nf(c, 1), "lbl", "start", 6, -6);
      if (c <= 8) p.pt(c, G(c), "ptr", 5).txt(c, G(c), "g(" + nf(c, 1) + ") = " + nf(G(c)), "lbl red", "start", 8, -8);
      S.svg.innerHTML = p.end();
      rv.textContent = nf(c, 1);
      S.txt.innerHTML =
        "<p><b>So geht es:</b> Die Höhe steht rechts vom Gleichheitszeichen, x ist unbekannt.</p>" +
        '<p class="gl2">−0,5 · x + 8 = ' + nf(c, 1) + ' &nbsp;| −8<br>−0,5 · x = ' + nf(c - 8, 1) + ' &nbsp;| : (−0,5)<br><b>x = ' + nf(x, 1) + "</b></p>" +
        '<p class="warn">Roter Punkt: Wer ' + nf(c, 1) + " für <b>x</b> einsetzt, bekommt g(" + nf(c, 1) + ") = " + nf(G(c)) + ". Das ist die Höhe der Geraden an der <b>Stelle</b> x = " + nf(c, 1) + ", nicht die gesuchte Stelle. Gesucht ist das x, bei dem die Höhe " + nf(c, 1) + " erreicht wird (gelb).</p>";
    }
    rg.addEventListener("input", draw); draw();
  };

  /* M3 Rechteck: P wandert auf f, C auf g */
  mod.M3 = function (el, opts) {
    opts = opts || {};
    var flaeche = opts.flaeche !== false;
    var S = shell(el, opts.titel || "Rechteck ABCP: P wandert auf f", slider("x-Koordinate von P =", 0.2, 3.8, 0.1, opts.minimal ? 1 : 2.5),
      flaeche ? '<div class="msvg2"></div><label class="chk"><input type="checkbox" class="kurve"> Kurve einblenden</label>' : "");
    var rg = S.root.querySelector("input[type=range]"), rv = S.root.querySelector(".rv");
    var svg2 = S.root.querySelector(".msvg2"), kb = S.root.querySelector(".kurve"), seen = {};
    function draw() {
      var xp = Math.round(parseFloat(rg.value) * 10) / 10, yp = F(xp), xc = 16 - 3 * xp, L = xc - xp, A = L * yp;
      seen[xp.toFixed(1)] = A;
      var p = Plot(640, 300, [0, 16], [0, 8], { gx: 1, gy: 1, lx: 2, ly: 1, xl: "x", yl: "y", alt: "Rechteck ABCP zwischen den Geraden f und g" });
      p.line(0, 0, 16 / 3, 8, "fl").line(0, 8, 16, 0, "gl");
      p.rect(xp, 0, xc, yp, "rect");
      p.line(xp, 0, xc, 0, "len").line(xp, 0, xp, yp, "hoe");
      p.pt(xp, yp, "pt", 6).pt(xc, yp, "ptg", 6).pt(xp, 0, "ptk", 4).pt(xc, 0, "ptk", 4);
      p.txt(xp, yp, "P", "lbl b", "end", -8, -6).txt(xc, yp, "C", "lbl b", "start", 8, -6).txt(xp, 0, "A", "lbl b", "end", -6, -8).txt(xc, 0, "B", "lbl b", "start", 6, -8);
      p.txt((xp + xc) / 2, 0, "Länge", "lbl len2", "middle", 0, -8);
      S.svg.innerHTML = p.end();
      rv.textContent = nf(xp, 1);
      if (opts.minimal) S.txt.innerHTML = '<p>P(' + nf(xp, 1) + " | " + nf(yp) + ") &nbsp; C(" + nf(xc) + " | " + nf(yp) + ")</p>"; else
      S.txt.innerHTML =
        '<p>P(' + nf(xp, 1) + " | " + nf(yp) + ") &nbsp; C(" + nf(xc) + " | " + nf(yp) + ")</p>" +
        '<p class="gl2"><span class="c-len">Länge</span> = x<sub>C</sub> − x<sub>P</sub> = ' + nf(xc) + " − " + nf(xp, 1) + " = <b>" + nf(L) + '</b><br><span class="c-hoe">Höhe</span> = y<sub>P</sub> = <b>' + nf(yp) + "</b><br>Fläche = Länge · Höhe = " + nf(L) + " · " + nf(yp) + " = <b>" + nf(A) + "</b></p>" +
        '<p class="warn">Die x-Koordinate von C (' + nf(xc) + ") ist der Abstand zur y-Achse. Das Rechteck beginnt aber erst bei x = " + nf(xp, 1) + ", deshalb muss man <b>abziehen</b>. Die Höhe ist der y-Wert von P, nicht der x-Wert.</p>";
      if (flaeche) {
        var q = Plot(640, 250, [0, 4], [0, 28], { gx: 0.5, gy: 4, lx: 0.5, ly: 4, xl: "x-Koordinate von P", yl: "Flächeninhalt", alt: "Flächeninhalt in Abhängigkeit von der x-Koordinate von P" });
        if (kb.checked) q.curve(D.Aflaeche, 0, 4, "dash par");
        Object.keys(seen).forEach(function (k) { q.cross(parseFloat(k), seen[k], "cr"); });
        q.pt(xp, A, "pt", 6);
        svg2.innerHTML = q.end();
      }
    }
    rg.addEventListener("input", draw);
    if (kb) kb.addEventListener("change", draw);
    draw();
  };

  /* Streudiagramm für Aufgabe 4 (statisch) */
  mod.streu = function (el) {
    var xs = [0.2, 0.5, 0.9, 1.4, 1.8, 2.3, 2.7, 3.2, 3.6, 3.9];
    var q = Plot(640, 270, [0, 4], [0, 28], { gx: 0.5, gy: 4, lx: 0.5, ly: 4, xl: "x-Koordinate von P", yl: "Flächeninhalt", alt: "Streudiagramm: Flächeninhalt über der x-Koordinate von P" });
    xs.forEach(function (x) { q.cross(x, D.Aflaeche(x), "cr"); });
    el.innerHTML = q.end();
  };

  /* M4 Schnittpunkt */
  mod.M4 = function (el) {
    var S = shell(el, "Schnittpunkt: f(x) und g(x) vergleichen", slider("x =", 0, 8, 0.25, 1));
    var rg = S.root.querySelector("input[type=range]"), rv = S.root.querySelector(".rv");
    function draw() {
      var x = parseFloat(rg.value), a = F(x), b = G(x), d = a - b, gleich = Math.abs(d) < 1e-9;
      var p = Plot(640, 300, [0, 8], [0, 12], { gx: 1, gy: 1, lx: 1, ly: 2, xl: "x", yl: "y", alt: "Geraden f und g mit Schnittpunkt" });
      p.line(0, 0, 8, 12, "fl").line(0, 8, 8, 4, "gl");
      p.line(x, 0, x, Math.max(a, b), "dash ax2");
      if (!gleich) p.line(x, b, x, a, "len");
      p.pt(x, a, "pt", 6).pt(x, b, "ptg", 6);
      if (gleich) p.pt(x, a, "ptk", 9).txt(x, a, "S(4 | 6)", "lbl b", "start", 12, -8);
      p.txt(0, 12, "f", "lbl", "start", 10, 14).txt(8, 4, "g", "lbl", "end", -6, -8);
      S.svg.innerHTML = p.end();
      rv.textContent = nf(x, 2);
      S.txt.innerHTML =
        '<p class="gl2">f(' + nf(x, 2) + ") = 1,5 · " + nf(x, 2) + " = <b>" + nf(a) + "</b><br>g(" + nf(x, 2) + ") = −0,5 · " + nf(x, 2) + " + 8 = <b>" + nf(b) + "</b><br>" +
        (gleich ? "<b>Beide Werte sind gleich: hier schneiden sich die Geraden.</b>" : "Unterschied: " + nf(Math.abs(d)) + (d > 0 ? " (f liegt höher)" : " (g liegt höher)")) + "</p>" +
        '<p>Am Schnittpunkt gilt f(x) = g(x). Das ergibt die Gleichung <b>1,5 · x = −0,5 · x + 8</b>.</p>' +
        '<p class="gl2">1,5 · x = −0,5 · x + 8 &nbsp;| <b>+ 0,5 · x</b><br>2 · x = 8 &nbsp;| : 2<br>x = 4, y = f(4) = 6</p>' +
        '<p class="warn">Das −0,5 · x wandert mit <b>+ 0,5 · x</b> nach links. Dann stehen links 1,5 + 0,5 = <b>2</b> x. Mit „− 0,5 · x“ käme fälschlich 1 · x heraus.</p>';
    }
    rg.addEventListener("input", draw); draw();
  };

  /* M5 Steigung, gleichschenkliges Dreieck */
  mod.M5 = function (el) {
    var S = shell(el, "Gleichschenkliges Dreieck: g und h(x) = m · x", slider("m =", -1, 2, 0.25, 1.5));
    var rg = S.root.querySelector("input[type=range]"), rv = S.root.querySelector(".rv");
    var deg = 180 / Math.PI;
    function draw() {
      var m = parseFloat(rg.value), beta = Math.atan(0.5) * deg;
      var p = Plot(640, 300, [0, 16], [0, 8], { gx: 1, gy: 1, lx: 2, ly: 1, xl: "x", yl: "y", alt: "Geraden g und h mit der x-Achse" });
      var tri = m > 0.0001, xa = tri ? 8 / (m + 0.5) : 0, ya = m * xa, alpha = tri ? Math.atan(m) * deg : (m === 0 ? 0 : Math.atan(m) * deg);
      p.line(0, 8, 16, 0, "gl");
      var ex = m > 0 ? Math.min(16, 8 / m) : 16, ey = m * ex;
      if (m < 0) { ey = Math.max(m * 16, -0.001); ex = ey / m; }
      p.line(0, 0, tri ? Math.min(xa * 1.0, 16) : (m < 0 ? 0 : 16), tri ? ya : 0, "hl2");
      if (tri) { p.poly([[0, 0], [16, 0], [xa, ya]], "rect"); p.line(0, 0, xa, ya, "hl2"); p.line(xa, ya, 16, 0, "gl"); p.pt(xa, ya, "ptk", 6); }
      if (m < 0) p.line(0, 0, 8 / 1, m * 8, "hl2");
      p.txt(0, 0, tri ? "α = " + nf(alpha, 1) + "°" : "", "lbl", "start", 36, -8);
      if (tri) p.txt(16, 0, "β = " + nf(beta, 1) + "°", "lbl", "end", -6, -8);
      S.svg.innerHTML = p.end();
      rv.textContent = nf(m, 2);
      var t;
      if (!tri) t = '<p class="warn">' + (m < -0.5 + 1e-9 && m > -0.5 - 1e-9 ? "Mit m = −0,5 ist h parallel zu g. Parallele Geraden schneiden sich nie, es gibt kein Dreieck." : m < 0 ? "Mit negativem m fällt h nach unten. Mit g schneidet sich h erst unter der x-Achse, es gibt kein Dreieck über der Grundseite." : "Mit m = 0 liegt h auf der x-Achse. Es entsteht kein Dreieck.") + "</p>";
      else {
        var gl = Math.abs(m - 0.5) < 1e-9;
        t = '<p class="gl2">Winkel an der Grundseite: α = ' + nf(alpha, 1) + "° (links, bei h), β = " + nf(beta, 1) + "° (rechts, bei g)<br>" +
          (gl ? "<b>α = β: das Dreieck ist gleichschenklig.</b>" : "α ≠ β: nicht gleichschenklig.") + "</p>";
      }
      t += "<p><b>Merke:</b> g fällt mit der Steigung −0,5. Ein gleich großer Winkel auf der anderen Seite entsteht, wenn h mit der Steigung <b>+0,5</b> ansteigt (gleicher Betrag, anderes Vorzeichen). Der Kehrwert 2 ist viel steiler.</p>";
      S.txt.innerHTML = t;
    }
    rg.addEventListener("input", draw); draw();
  };

  D.module = mod;
})(window.DEMO);
