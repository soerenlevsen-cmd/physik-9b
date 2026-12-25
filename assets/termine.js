// Abschnitte öffnen sich am Tag der Stunde ab 16 Uhr. Für Lehrkräfte: ?vorschau=2027-03-15 zeigt den Stand an diesem Tag.
(function () {
  var v = /[?&]vorschau=(\d{4}-\d\d-\d\d|aus)/.exec(location.search), stand = '';
  try { if (v) sessionStorage.setItem('vorschau9b', v[1] === 'aus' ? '' : v[1]); stand = sessionStorage.getItem('vorschau9b') || ''; } catch (e) { if (v) stand = v[1]; }
  function datum(s, h) { var t = s.split('-'); return new Date(+t[0], t[1] - 1, +t[2], h); }
  window.HEUTE = stand && stand !== 'aus' ? datum(stand, 23) : new Date();
  window.frei = function (ab) { return !ab || window.HEUTE >= datum(ab, 16); };
  document.querySelectorAll('[data-ab]').forEach(function (x) {
    if (window.frei(x.dataset.ab)) x.hidden = false; else if (x.tagName === 'OPTION') x.remove();
  });
  var w = [].filter.call(document.querySelectorAll('[data-warte]'), function (x) { return !window.frei(x.dataset.warte); })[0];
  if (w) w.hidden = false;
})();
