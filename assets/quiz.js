// Selbsttest: nichts wird gespeichert oder gesendet.
document.querySelectorAll('.quiz:not(#trainer)').forEach(function (box) {
  var fragen = JSON.parse(box.querySelector('script[type="application/json"]').textContent.replace(/&nbsp;/g, '\u00a0'));
  var richtig = 0, beantwortet = 0;
  var anzeige = document.createElement('p'); anzeige.className = 'punkte';
  function stand() { anzeige.textContent = beantwortet < fragen.length ? '' : richtig === fragen.length ? 'Stark, alles richtig!' : 'Lest euch die Erklärungen durch und probiert es morgen noch einmal.'; }
  fragen.forEach(function (f, n) {
    var d = document.createElement('div'); d.className = 'frage';
    d.innerHTML = '<b>' + (n + 1) + '. ' + f.q + '</b>';
    var o = document.createElement('div'); o.className = 'opts';
    var e = document.createElement('div'); e.className = 'erkl';
    f.o.forEach(function (t, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.onclick = function () {
        if (d.dataset.fertig) return; d.dataset.fertig = 1; beantwortet++;
        var ok = i === f.a; if (ok) richtig++;
        o.children[f.a].className = 'richtig'; if (!ok) b.className = 'falsch';
        e.innerHTML = (ok ? '<b>Richtig.</b> ' : '<b>Nicht ganz.</b> ') + f.e; stand();
      };
      o.appendChild(b);
    });
    d.appendChild(o); d.appendChild(e); box.appendChild(d);
  });
  var neu = document.createElement('button'); neu.type = 'button'; neu.textContent = 'Test neu starten';
  neu.onclick = function () { location.reload(); };
  stand(); box.appendChild(anzeige); box.appendChild(neu);
});
// Countdown bis zur Arbeit
var cd = document.getElementById('countdown');
if (cd) {
  // Zweite Arbeit erst ab dem 01.03. ankündigen
  var heute = new Date(window.HEUTE || Date.now()); heute.setHours(0, 0, 0, 0);
  var zweite = heute >= new Date(2027, 2, 1), ziel = zweite ? new Date(2027, 2, 23) : new Date(2027, 0, 12);
  if (zweite) document.getElementById('cd-tag').textContent = 'Physik-Arbeit am Dienstag, 23.03.2027';
  document.getElementById('cd-karte').style.display = heute > ziel ? 'none' : 'flex';
  var t = Math.round((ziel - heute) / 86400000);
  cd.textContent = t > 1 ? 'noch ' + t + ' Tage' : t === 1 ? 'morgen!' : t === 0 ? 'heute!' : 'geschafft';
}
