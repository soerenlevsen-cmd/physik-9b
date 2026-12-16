// Steckbrett und Schaltplan: ein gemeinsames Rastermodell, beide Ansichten bearbeitbar.
(function () {
  const COLS = 6, ROWS = 4, D = 90, X0 = 60, Y0 = 55;
  const U = 6;                 // Spannung der Spannungsquelle in V
  const R = { W: 1e-4, L: 30, A: 1e-4, V: 1e7, S: 1e-4 }; // Modellwiderstände in Ohm
  const RQ = 5e-4;             // Innenwiderstand der Spannungsquelle
  const NAMEN = { W: "Leitung", L: "Lampe", S: "Schalter", A: "Multimeter (Stromstärke)", V: "Multimeter (Spannung)", Q: "Spannungsquelle 6 V" };
  const NS = "http://www.w3.org/2000/svg";
  let werkzeug = "W";
  let teile = {};
  let FEHLER = new Set();              // kanteId -> {t, zu, dreh}

  const VORLAGEN = {
    leer: {},
    einfach: { "h-1-1": "S", "h-2-1": "L", "h-3-1": "W", "v-1-1": "W", "v-1-2": "W", "v-4-1": "W", "v-4-2": "W", "h-1-3": "W", "h-2-3": "Q", "h-3-3": "W" },
    reihe3: { "h-1-1": "L", "h-2-1": "L", "h-3-1": "L", "v-1-1": "W", "v-1-2": "W", "v-4-1": "W", "v-4-2": "W", "h-1-3": "W", "h-2-3": "Q", "h-3-3": "W" },
    reihe: { "h-1-1": "S", "h-2-1": "L", "h-3-1": "L", "v-1-1": "W", "v-1-2": "W", "v-4-1": "W", "v-4-2": "W", "h-1-3": "W", "h-2-3": "Q", "h-3-3": "W" },
    parallel: { "h-1-0": "S", "h-2-0": "L", "h-3-0": "W", "h-1-1": "S", "h-2-1": "L", "h-3-1": "W", "v-1-0": "W", "v-4-0": "W", "v-1-1": "W", "v-1-2": "W", "v-4-1": "W", "v-4-2": "W", "h-1-3": "W", "h-2-3": "Q", "h-3-3": "W" },
    strom: { "h-1-1": "A", "h-2-1": "L", "h-3-1": "A", "v-1-1": "W", "v-1-2": "W", "v-4-1": "W", "v-4-2": "W", "h-1-3": "W", "h-2-3": "Q", "h-3-3": "W" },
    spannung: { "h-1-1": "S", "h-2-1": "L", "h-3-1": "L", "h-2-0": "V", "v-2-0": "W", "v-3-0": "W", "v-1-1": "W", "v-1-2": "W", "v-4-1": "W", "v-4-2": "W", "h-1-3": "W", "h-2-3": "Q", "h-3-3": "W" },
    knoten: { "h-1-0": "W", "h-2-0": "L", "h-3-0": "A", "h-1-1": "W", "h-2-1": "L", "h-3-1": "A", "v-1-0": "W", "v-4-0": "W", "v-1-1": "W", "v-1-2": "W", "v-4-1": "W", "v-4-2": "W", "h-1-3": "A", "h-2-3": "Q", "h-3-3": "W" },
  };

  // ---------- Geometrie
  const kanten = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) kanten.push(`h-${c}-${r}`);
  for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS; c++) kanten.push(`v-${c}-${r}`);
  const knoten = (c, r) => r * COLS + c;
  function enden(id) {
    const [o, c, r] = id.split("-"); const C = +c, Rr = +r;
    return o === "h" ? [[C, Rr], [C + 1, Rr]] : [[C, Rr], [C, Rr + 1]];
  }
  const px = c => X0 + c * D, py = r => Y0 + r * D;

  // ---------- Simulation (Knotenpotentialverfahren)
  function rechne(T) {
    T = T || teile;
    const n = COLS * ROWS, G = Array.from({ length: n }, () => new Float64Array(n)), I = new Float64Array(n);
    const add = (a, b, g) => { G[a][a] += g; G[b][b] += g; G[a][b] -= g; G[b][a] -= g; };
    let masse = -1, hatQ = false;
    for (const [id, p] of Object.entries(T)) {
      const [[c1, r1], [c2, r2]] = enden(id); let a = knoten(c1, r1), b = knoten(c2, r2);
      if (p.t === "Q") {
        if (p.dreh) [a, b] = [b, a];             // a = Plus, b = Minus
        const g = 1 / RQ; add(a, b, g); I[a] += U * g; I[b] -= U * g; hatQ = true; if (masse < 0) masse = b;
      } else if (p.t === "S") { if (p.zu) add(a, b, 1 / R.S); }
      else add(a, b, 1 / R[p.t]);
    }
    for (let i = 0; i < n; i++) G[i][i] += 1e-9;
    if (!hatQ) return null;
    G[masse].fill(0); G[masse][masse] = 1; I[masse] = 0;
    // Gauß mit Pivotsuche
    const M = G.map((z, i) => [...z, I[i]]);
    for (let k = 0; k < n; k++) {
      let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
      [M[k], M[p]] = [M[p], M[k]];
      for (let i = k + 1; i < n; i++) { const f = M[i][k] / M[k][k]; if (f) for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j]; }
    }
    const v = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * v[j]; v[i] = s / M[i][i]; }
    const erg = {}; let kurz = false;
    for (const [id, p] of Object.entries(T)) {
      const [[c1, r1], [c2, r2]] = enden(id); let a = knoten(c1, r1), b = knoten(c2, r2);
      const du = v[a] - v[b];
      if (p.t === "Q") { if (p.dreh) [a, b] = [b, a]; const iq = (U - (v[a] - v[b])) / RQ; if (Math.abs(iq) > 3) kurz = true; erg[id] = { i: iq }; }
      else if (p.t === "S") erg[id] = { u: du, i: p.zu ? du / R.S : 0 };
      else erg[id] = { u: du, i: du / R[p.t] };
    }
    const rot = new Set();
    if (kurz) for (const [id, p] of Object.entries(T)) if (Math.abs(erg[id].i) > 3) rot.add(id);
    return { erg, kurz, rot };
  }

  // ---------- Fehler beim Anschließen der Messgeräte erkennen
  const lampenAn = (sim, T) => new Set(Object.entries(T).filter(([id, p]) => p.t === "L" && sim && !sim.kurz && Math.abs(sim.erg[id].u) > 0.5).map(([id]) => id));
  function gruppen() {   // Knoten, die nur über Leitungen verbunden sind, gehören zusammen
    const eltern = Array.from({ length: COLS * ROWS }, (_, i) => i);
    const f = i => eltern[i] === i ? i : (eltern[i] = f(eltern[i]));
    for (const [id, p] of Object.entries(teile)) if (p.t === "W") { const [[a, b], [c, d]] = enden(id); eltern[f(knoten(a, b))] = f(knoten(c, d)); }
    return id => enden(id).map(([c, r]) => f(knoten(c, r))).sort().join("|");
  }
  function pruefe(sim) {
    const meldungen = [], rot = new Set(sim ? sim.rot : []);
    if (!sim) return { meldungen, rot };
    const paar = gruppen();
    const quellen = Object.values(teile).filter(p => p.t === "Q").length;
    if (quellen > 1) meldungen.push("Ihr habt mehr als eine Spannungsquelle gesteckt. Benutzt für eure Schaltung nur eine.");
    const jetzt = lampenAn(sim, teile);
    for (const [id, p] of Object.entries(teile)) {
      if (p.t === "A") {
        const parallelZuQ = Object.entries(teile).some(([j, q]) => q.t === "Q" && paar(j) === paar(id));
        const ohne = Object.assign({}, teile); delete ohne[id];
        const sim2 = rechne(ohne), vorher = lampenAn(sim2, ohne);
        const ueberbrueckt = [...vorher].some(l => !jetzt.has(l));
        if (parallelZuQ) { rot.add(id); meldungen.push("<b>Multimeter A direkt an der Spannungsquelle!</b> Das ist ein Kurzschluss, in echt kann das Multimeter kaputtgehen. Das Multimeter A gehört in Reihe zum Wandler."); }
        else if (ueberbrueckt) { rot.add(id); meldungen.push("<b>Multimeter A falsch angeschlossen:</b> Es steckt parallel zu einer Lampe. Die Ladungen nehmen den bequemen Weg durch das Multimeter, die Lampe bleibt dunkel. Das Multimeter A gehört <b>in Reihe</b>: Nehmt eine Leitung heraus und setzt das Multimeter in die Lücke."); }
      }
      if (p.t === "V") {
        const mitDraht = Object.assign({}, teile); mitDraht[id] = { t: "W" };
        const sim3 = rechne(mitDraht), dann = lampenAn(sim3, mitDraht);
        const blockiert = [...dann].some(l => !jetzt.has(l));
        const ueberSchalter = Object.entries(teile).some(([j, q]) => q.t === "S" && !q.zu && paar(j) === paar(id));
        if (blockiert && !ueberSchalter) { rot.add(id); meldungen.push("<b>Multimeter V falsch angeschlossen:</b> Es steckt in Reihe. Das Multimeter V lässt fast keine Ladung durch, deshalb bleiben die Lampen dunkel. Steckt es <b>parallel zum Wandler</b>, also an seine zwei Anschlüsse."); }
      }
    }
    if (sim.kurz && !meldungen.some(m => m.includes("Kurzschluss")) && ![...rot].some(id => teile[id] && teile[id].t === "A"))
      meldungen.unshift("<b>Kurzschluss!</b> Die Ladungen nehmen einen Weg ohne Wandler. Das Netzgerät schaltet ab. Die rot markierten Bausteine gehören zum Kurzschluss-Weg.");
    else if (sim.kurz) meldungen.unshift("<b>Kurzschluss!</b> Das Netzgerät schaltet ab.");
    return { meldungen, rot };
  }
  const fmtI = i => { i = Math.abs(i) * 1000; return i < 0.5 ? "0 mA" : i < 1000 ? Math.round(i) + " mA" : (i / 1000).toFixed(1).replace(".", ",") + " A"; };
  const fmtU = u => Math.abs(u).toFixed(1).replace(".", ",") + " V";

  // ---------- Zeichnen
  const el = (tag, attrs, kids) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (kids || []).forEach(x => e.appendChild(x)); return e; };
  const txt = (x, y, s, attrs) => { const t = el("text", Object.assign({ x, y, "text-anchor": "middle", "font-size": 13 }, attrs)); t.textContent = s; return t; };

  function symbol(t, p, ink, karte) {   // Schaltzeichen um (0,0), waagerecht
    const g = el("g", {});
    if (t === "W") g.appendChild(el("line", { x1: -30, y1: 0, x2: 30, y2: 0, stroke: ink, "stroke-width": 3 }));
    if (t === "L" || t === "A" || t === "V") {
      g.appendChild(el("line", { x1: -30, y1: 0, x2: -13, y2: 0, stroke: ink, "stroke-width": 2.5 }));
      g.appendChild(el("line", { x1: 13, y1: 0, x2: 30, y2: 0, stroke: ink, "stroke-width": 2.5 }));
      g.appendChild(el("circle", { cx: 0, cy: 0, r: 13, fill: karte, stroke: ink, "stroke-width": 2.5 }));
      if (t === "L") { const d = 9.2; g.appendChild(el("path", { d: `M${-d},${-d}L${d},${d}M${-d},${d}L${d},${-d}`, stroke: ink, "stroke-width": 2.5 })); }
      else g.appendChild(txt(0, 5, t, { "font-size": 15, "font-weight": 700, fill: ink }));
    }
    if (t === "S") {
      g.appendChild(el("line", { x1: -30, y1: 0, x2: -12, y2: 0, stroke: ink, "stroke-width": 2.5 }));
      g.appendChild(el("line", { x1: 12, y1: 0, x2: 30, y2: 0, stroke: ink, "stroke-width": 2.5 }));
      g.appendChild(el("circle", { cx: -12, cy: 0, r: 3, fill: ink })); g.appendChild(el("circle", { cx: 12, cy: 0, r: 3, fill: ink }));
      g.appendChild(el("line", { x1: -12, y1: 0, x2: p.zu ? 12 : 10, y2: p.zu ? 0 : -12, stroke: ink, "stroke-width": 2.5 }));
    }
    if (t === "Q") {
      g.appendChild(el("line", { x1: -30, y1: 0, x2: -13, y2: 0, stroke: ink, "stroke-width": 2.5 }));
      g.appendChild(el("line", { x1: 13, y1: 0, x2: 30, y2: 0, stroke: ink, "stroke-width": 2.5 }));
      g.appendChild(el("circle", { cx: -8, cy: 0, r: 5, fill: karte, stroke: ink, "stroke-width": 2.5 }));
      g.appendChild(el("circle", { cx: 8, cy: 0, r: 5, fill: karte, stroke: ink, "stroke-width": 2.5 }));
    }
    return g;
  }

  function lage(id) {
    const [[c1, r1], [c2, r2]] = enden(id);
    const x = (px(c1) + px(c2)) / 2, y = (py(r1) + py(r2)) / 2, senk = c1 === c2;
    return { x, y, senk };
  }

  function zeichneBrett(svg, sim) {
    svg.innerHTML = "";
    svg.appendChild(el("rect", { x: 8, y: 8, width: X0 * 2 + D * (COLS - 1) - 16, height: Y0 * 2 + D * (ROWS - 1) - 16, rx: 14, fill: "#e7e2cf", stroke: "#bdb59a" }));
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = px(c), y = py(r);
      svg.appendChild(el("path", { d: `M${x - 16},${y}H${x + 16}M${x},${y - 16}V${y + 16}`, stroke: "#222", "stroke-width": 4, "stroke-linecap": "round" }));
      svg.appendChild(el("circle", { cx: x, cy: y, r: 4, fill: "#222" }));
    }
    for (const [id, p] of Object.entries(teile)) {
      const { x, y, senk } = lage(id);
      const g = el("g", { transform: `translate(${x},${y}) rotate(${senk ? 90 : 0})` });
      const farbe = p.t === "Q" ? "#f6d9d6" : "#fbfbf8";
      const fehlt = FEHLER.has(id);
      g.appendChild(el("rect", { x: -31, y: -16, width: 62, height: 32, rx: 5, fill: "#0003", transform: "translate(2,3)" }));
      g.appendChild(el("rect", { x: -31, y: -16, width: 62, height: 32, rx: 5, fill: farbe, stroke: fehlt ? "#d32f2f" : "#999", "stroke-width": fehlt ? 4 : 1 }));
      if (p.t === "L" && sim && !sim.kurz) {
        const u = Math.abs(sim.erg[id].u), hell = Math.min(1, Math.sqrt((u * u / R.L) / (U * U / R.L)));
        if (hell > 0.08) {
          g.appendChild(el("circle", { cx: 0, cy: 0, r: 24, fill: "#ffd54a", opacity: (0.85 * hell).toFixed(2) }));
          g.appendChild(el("circle", { cx: 0, cy: 0, r: 12, fill: "#fff6c2", opacity: hell.toFixed(2) }));
        }
      }
      const s = symbol(p.t, p, "#111", farbe);
      s.setAttribute("transform", "scale(0.9)");
      g.appendChild(s);
      if (p.t === "Q") {
        const a = p.dreh ? 1 : -1;
        g.appendChild(el("circle", { cx: 25 * a, cy: 0, r: 4.5, fill: "#c62828" }));
        g.appendChild(el("circle", { cx: -25 * a, cy: 0, r: 4.5, fill: "#1565c0" }));
      }
      svg.appendChild(g);
      beschrifte(svg, id, p, sim, x, y, senk, "#111");
    }
  }

  function beschrifte(svg, id, p, sim, x, y, senk, ink) {
    let s = "";
    if (p.t === "Q") s = "6 V";
    if (sim && !sim.kurz && (p.t === "A")) s = fmtI(sim.erg[id].i);
    if (sim && !sim.kurz && (p.t === "V")) s = fmtU(sim.erg[id].u);
    if (sim && sim.kurz && (p.t === "A" || p.t === "V")) s = "–";
    if (!s) return;
    const dx = senk ? 30 : 0, dy = senk ? 4 : -26;
    const t = txt(x + dx, y + dy, s, { "font-size": 14, "font-weight": 700, fill: p.t === "Q" ? ink : "var(--teal)", "text-anchor": senk ? "start" : "middle" });
    svg.appendChild(t);
    if (p.t === "Q") {
      const plus = p.dreh ? 1 : -1, d = 8;
      const [ax, ay] = senk ? [x + 22, y + plus * d] : [x + plus * d, y - 22];
      const [bx, by] = senk ? [x + 22, y - plus * d] : [x - plus * d, y - 22];
      if (!senk) { t.setAttribute("y", y + 30); }
      else { t.setAttribute("x", x + 30); t.setAttribute("y", y + 26); }
      svg.appendChild(txt(ax, ay + 5, "+", { "font-size": 15, fill: ink }));
      svg.appendChild(txt(bx, by + 5, "−", { "font-size": 15, fill: ink }));
    }
  }

  function zeichnePlan(svg, sim) {
    svg.innerHTML = "";
    const ink = "var(--ink)", karte = "var(--card)";
    svg.appendChild(el("rect", { x: 0, y: 0, width: X0 * 2 + D * (COLS - 1), height: Y0 * 2 + D * (ROWS - 1), fill: karte }));
    // Hilfspunkte sehr blass
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) svg.appendChild(el("circle", { cx: px(c), cy: py(r), r: 2, fill: "var(--line)" }));
    const grad = {};
    for (const [id, p] of Object.entries(teile)) {
      const { x, y, senk } = lage(id);
      const g = el("g", { transform: `translate(${x},${y}) rotate(${senk ? 90 : 0})` });
      const f = FEHLER.has(id) ? "#d32f2f" : ink;
      g.appendChild(el("line", { x1: -45, y1: 0, x2: -29, y2: 0, stroke: f, "stroke-width": 2.5 }));
      g.appendChild(el("line", { x1: 29, y1: 0, x2: 45, y2: 0, stroke: f, "stroke-width": 2.5 }));
      g.appendChild(symbol(p.t, p, f, karte));
      svg.appendChild(g);
      beschrifte(svg, id, p, sim, x, y, senk, ink);
      enden(id).forEach(([c, r]) => { const k = c + "," + r; grad[k] = (grad[k] || 0) + 1; });
    }
    for (const k in grad) if (grad[k] >= 3) { const [c, r] = k.split(",").map(Number); svg.appendChild(el("circle", { cx: px(c), cy: py(r), r: 5, fill: ink })); }
  }

  function trefferflaechen(svg) {
    for (const id of kanten) {
      const { x, y, senk } = lage(id);
      const r = el("rect", senk ? { x: x - 22, y: y - 34, width: 44, height: 68 } : { x: x - 34, y: y - 22, width: 68, height: 44 });
      r.setAttribute("fill", "transparent"); r.setAttribute("class", "treffer"); r.setAttribute("data-id", id);
      r.setAttribute("role", "button"); r.setAttribute("aria-label", "Platz " + id);
      svg.appendChild(r);
    }
  }

  function tippe(id) {
    const p = teile[id];
    if (werkzeug === "X") delete teile[id];
    else if (p && p.t === "S" && werkzeug !== "Q") p.zu = !p.zu;
    else if (p && p.t === "Q" && werkzeug === "Q") p.dreh = !p.dreh;
    else teile[id] = { t: werkzeug, zu: false, dreh: false };
    alles();
  }

  function alles() {
    const sim = rechne();
    const pr = pruefe(sim); FEHLER = pr.rot;
    const brett = document.getElementById("brett"), plan = document.getElementById("plan");
    zeichneBrett(brett, sim); trefferflaechen(brett);
    zeichnePlan(plan, sim); trefferflaechen(plan);
    const info = document.getElementById("sb-info");
    if (!sim) info.textContent = "Es fehlt noch eine Spannungsquelle.";
    else if (pr.meldungen.length) info.innerHTML = pr.meldungen.join("<br><br>");
    else {
      const an = Object.entries(teile).filter(([id, p]) => p.t === "L" && Math.abs(sim.erg[id].u) > 0.5).length;
      const alle = Object.values(teile).filter(p => p.t === "L").length;
      info.textContent = alle ? `${an} von ${alle} Lampen leuchten.` : "Baut eine Lampe ein.";
    }
    info.className = "hinweis" + (pr.meldungen.length ? " kurz" : "");
  }

  function lade(name) {
    teile = {};
    for (const [id, t] of Object.entries(VORLAGEN[name])) teile[id] = { t, zu: t === "S", dreh: false };
    alles();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const leiste = document.getElementById("werkzeuge");
    const knoepfe = [["W", "Leitung"], ["L", "Lampe"], ["S", "Schalter"], ["A", "Multimeter A"], ["V", "Multimeter V"], ["Q", "Spannungsquelle"], ["X", "Entfernen"]];
    knoepfe.forEach(([k, name]) => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.w = k; b.className = "wz" + (k === werkzeug ? " akt" : "");
      const s = el("svg", { viewBox: "-34 -18 68 36", width: 46, height: 24 });
      if (k === "X") s.appendChild(txt(0, 6, "✕", { "font-size": 20, fill: "var(--rot)" })); else s.appendChild(symbol(k, { zu: false }, "var(--ink)", "var(--card)"));
      b.appendChild(s); b.appendChild(document.createTextNode(name));
      b.onclick = () => { werkzeug = k; leiste.querySelectorAll(".wz").forEach(x => x.classList.toggle("akt", x.dataset.w === k)); };
      leiste.appendChild(b);
    });
    document.getElementById("vorlage").onchange = e => lade(e.target.value);
    ["brett", "plan"].forEach(i => document.getElementById(i).addEventListener("click", e => {
      const t = e.target.closest(".treffer"); if (t) tippe(t.dataset.id);
    }));
    const ausHash = () => { const h = location.hash.slice(1); if (VORLAGEN[h]) { document.getElementById("vorlage").value = h; lade(h); return true; } return false; };
    window.addEventListener("hashchange", ausHash);
    if (!ausHash()) lade("einfach");
  });
})();
