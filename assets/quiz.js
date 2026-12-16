// Selbsttest: nichts wird gespeichert oder gesendet.
document.querySelectorAll('.quiz').forEach(function (box) {
  var fragen = JSON.parse(box.querySelector('script[type="application/json"]').textContent);
  var richtig = 0, beantwortet = 0;
  var anzeige = document.createElement('p'); anzeige.className = 'punkte';
  function stand() { anzeige.textContent = 'Richtig: ' + richtig + ' von ' + fragen.length + (beantwortet === fragen.length ? (richtig === fragen.length ? '. Stark, alles richtig!' : '. Schau dir die Erklärungen an und probiere es später noch einmal.') : ''); }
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
  var ziel = new Date(2027, 0, 12), heute = new Date(); heute.setHours(0, 0, 0, 0);
  var t = Math.round((ziel - heute) / 86400000);
  cd.textContent = t > 1 ? 'noch ' + t + ' Tage' : t === 1 ? 'morgen!' : t === 0 ? 'heute!' : 'geschafft';
}
