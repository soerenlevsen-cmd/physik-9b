/* Aufgabenbank der Demo. Jede Aufgabe enthält: Text, richtige Lösung, Fehlerbilder (mit den
   Werten, die der jeweilige Fehler liefert), drei gestufte Tipps und den Lösungsweg.
   Die Aufgaben sind neu geschrieben; Aufgabentyp und Lösungslogik orientieren sich am
   Übungsheft MSA Mathematik 2025/26 des Landes Schleswig-Holstein (Aufgabe B3 „Funktionen“). */
window.DEMO = window.DEMO || {};
(function (D) {
  D.F = function (x) { return 1.5 * x; };
  D.G = function (x) { return -0.5 * x + 8; };
  D.Aflaeche = function (x) { return 24 * x - 6 * x * x; };   // Fläche des Rechtecks in Abhängigkeit von x_P

  D.aufgaben = [
    {
      id: "A1", titel: "Funktionswert bestimmen", modul: "M1", typ: "zahl",
      felder: [{ label: "y =" }], loesung: [3.75], tol: 0.005,
      text: '<p>Der Punkt <b>P</b> liegt auf der Geraden <i>f</i>. Gib die zugehörige <b>y</b>-Koordinate von P an.</p>' +
        '<div class="tab"><table class="wt"><tr><th>x</th><td>1</td><td>2,5</td><td>3</td></tr><tr><th>y</th><td>1,5</td><td class="frei">?</td><td>4,5</td></tr></table></div>',
      fehler: [
        { id: "ADD", name: "Plus statt mal", werte: [[4]], modul: "M1",
          text: 'Dein Wert 4 entsteht, wenn du 1,5 zu x addierst (2,5 + 1,5). Bei <i>f</i>(x) = 1,5 · x wird x aber <b>mit</b> 1,5 <b>multipliziert</b>. Kontrolle an der Tabelle: Von x = 1 zu x = 3 wird x verdreifacht, und y wird auch verdreifacht (1,5 → 4,5).' },
        { id: "DIV", name: "Geteilt statt mal", werte: [[1.6667], [1.7]], modul: "M1",
          text: 'Dein Wert entsteht, wenn du x durch 1,5 teilst. Die Funktion sagt aber: y ist <b>1,5-mal so groß wie x</b>. Kontrolle: Bei x = 1 ist y = 1,5, also größer als x. Dein Ergebnis ist kleiner als x. Das passt nicht zur Tabelle.' }
      ],
      hilfen: [
        'Schau in die Tabelle: Wie verändert sich y, wenn x von 1 auf 3 steigt? Bleibt y gleich, wird es größer oder kleiner?',
        'Probiere in der Animation mehrere x-Werte aus. Achte darauf, wie y aus x entsteht.',
        'Finde die Zahl, mit der du x multiplizieren musst, um y zu erhalten (aus 1 wird 1,5). Rechne dann 2,5 · ___.'
      ],
      weg: '<p>Aus der Gleichung <i>f</i>(x) = 1,5 · x folgt: Jedes y ist das 1,5-Fache von x.</p><p><i>f</i>(2,5) = 1,5 · 2,5 = <b>3,75</b>. Der Punkt ist P(2,5 | 3,75).</p>'
    },
    {
      id: "A2", titel: "Eine Stelle rückwärts bestimmen", modul: "M2", typ: "zahl",
      felder: [{ label: "x-Koordinate von C =" }], loesung: [13], tol: 0.005,
      text: '<p>Der Punkt P hat die Koordinaten (1 | 1,5). Der Punkt C liegt auf der Geraden <i>g</i> und ist genauso hoch wie P.</p><p><b>Berechne</b> die x-Koordinate von C.</p>',
      fehler: [
        { id: "EINSETZEN", name: "x und y verwechselt", werte: [[7.25]], modul: "M2",
          text: 'Du hast 1,5 für <b>x</b> in <i>g</i> eingesetzt: g(1,5) = 7,25. Aber 1,5 ist die <b>Höhe</b> (der y-Wert) von C, nicht die gesuchte Stelle. Gesucht ist das x, bei dem <i>g</i> die Höhe 1,5 hat. Die Gleichung heißt deshalb −0,5 · x + 8 = 1,5.' },
        { id: "UMFORMEN", name: "Umformen: Vorzeichen und Gegenoperation", werte: [[-13], [-19]], modul: "M2",
          text: 'Der Ansatz stimmt vermutlich, aber beim Umformen ist ein Vorzeichen gekippt. Achte auf zwei Stellen: Die 8 steht mit <b>+</b>, du rechnest also <b>−8</b> auf beiden Seiten. Und beim Teilen durch −0,5 gilt „Minus durch Minus gibt Plus“. Kontrolle: Der Punkt C liegt <b>rechts</b> von P, also muss x größer als 1 sein.' },
        { id: "MULT", name: "Mal statt geteilt", werte: [[3.25]], modul: "M2",
          text: 'Du hast −6,5 mit −0,5 multipliziert. Die Umkehrung von „mal −0,5“ ist aber „<b>geteilt durch</b> −0,5“. Kontrolle durch Einsetzen: Bei x = 3,25 wäre g(3,25) = 6,375, nicht 1,5.' }
      ],
      hilfen: [
        'C liegt auf g und ist so hoch wie P. Welchen y-Wert hat C? Ist x oder y gesucht?',
        'Stelle in der Animation die Höhe 1,5 ein. Lies ab, an welcher Stelle x die Gerade g diese Höhe hat.',
        'Schreibe die Gleichung auf: −0,5 · x + 8 = 1,5. Rechne auf beiden Seiten −8 und teile dann durch −0,5.'
      ],
      weg: '<p>Gesucht ist x mit <i>g</i>(x) = 1,5.</p><p>−0,5 · x + 8 = 1,5 &nbsp;| −8<br>−0,5 · x = −6,5 &nbsp;| : (−0,5)<br><b>x = 13</b></p><p>C hat die Koordinaten (13 | 1,5).</p>'
    },
    {
      id: "A3", titel: "Flächeninhalt des Rechtecks", modul: "M3", typ: "zahl",
      felder: [{ label: "A =" }], loesung: [18], tol: 0.005,
      text: '<p>Der Punkt P hat die Koordinaten (1 | 1,5). Für den Punkt C ergeben sich damit die Koordinaten (13 | 1,5).</p><p><b>Bestimme</b> den Flächeninhalt des zugehörigen Rechtecks ABCP.</p>',
      fehler: [
        { id: "LAENGE", name: "Länge nicht als Unterschied gebildet", werte: [[19.5], [21]], modul: "M3",
          text: 'Du hast als Länge die x-Koordinate von C (13) oder eine Summe verwendet. 13 ist aber der Abstand von C zur y-Achse. Das Rechteck beginnt erst bei x = 1 (dort stehen A und P). Die Länge ist der <b>Unterschied</b> der x-Koordinaten von C und P.' },
        { id: "UMFANG", name: "Umfang statt Flächeninhalt", werte: [[27]], modul: "M3",
          text: 'Deine Zahl 27 ist der <b>Umfang</b>: 2 · (12 + 1,5). Gefragt ist der <b>Flächeninhalt</b>, also wie viel Platz im Rechteck ist: Länge mal Breite.' },
        { id: "KOORD", name: "x-Koordinate statt y-Koordinate als Höhe", werte: [[12]], modul: "M3",
          text: 'Du hast mit der Höhe 1 gerechnet. Das ist die <b>x</b>-Koordinate von P. Die Höhe des Rechtecks ist der <b>y</b>-Wert von P (1,5), also der Abstand zur x-Achse.' }
      ],
      hilfen: [
        'Flächeninhalt eines Rechtecks = Länge · Breite. Wo liegen A, B, C und P? Welche beiden Strecken bestimmen das Rechteck?',
        'Verschiebe P in der Animation. Beobachte, wie Länge und Höhe jeweils zustande kommen.',
        'Länge = x-Koordinate von C − x-Koordinate von P. Höhe = y-Koordinate von P. Rechne beides aus und multipliziere.'
      ],
      weg: '<p>Länge: 13 − 1 = 12<br>Höhe (Breite): 1,5</p><p>A = 12 · 1,5 = <b>18</b> (Flächeneinheiten)</p>'
    },
    {
      id: "A4", titel: "Größten Wert aus dem Diagramm ablesen", modul: "M3", typ: "zahl",
      felder: [{ label: "größter Flächeninhalt ≈" }], loesung: [24], tol: 2,
      figur: "streu",
      text: '<p>Im Diagramm ist für verschiedene x-Koordinaten von P der Flächeninhalt des zugehörigen Rechtecks ABCP eingetragen. Die Punkte liegen auf einer Parabel.</p><p>Von allen Rechtecken hat eines den größten Flächeninhalt. <b>Ermittle</b> aus dem Diagramm einen ungefähren Wert für diesen Flächeninhalt.</p><div class="fig" data-figur="streu"></div>',
      fehler: [
        { id: "ABLESE", name: "Falsche Achse abgelesen", werte: [[2]], tolFehler: 0.3, modul: "M3",
          text: 'Du hast die Stelle abgelesen, an der der höchste Punkt liegt (x ≈ 2). Gefragt ist aber der <b>Flächeninhalt</b>. Er steht auf der <b>senkrechten</b> Achse. Die waagerechte Achse zeigt die x-Koordinate von P.' }
      ],
      extra: function (v) {
        if (v[0] > 0 && v[0] < 22 && Math.abs(v[0] - 2) > 0.3) return 'Im Diagramm gibt es schon Kreuze, die höher liegen als dein Wert. Der <b>größte</b> Flächeninhalt muss mindestens so groß sein wie das höchste Kreuz.';
        if (v[0] > 26) return 'Dein Wert liegt deutlich über allem, was die Parabel erreicht. Lies noch einmal an der senkrechten Achse ab.';
        return null;
      },
      hilfen: [
        'Welche Größe steht auf der senkrechten Achse, welche auf der waagerechten? Der gesuchte Wert ist der größte Flächeninhalt.',
        'Verschiebe P in der Animation und blende die Kurve ein. Bei welcher Stelle wird die Fläche am größten, und welcher Wert gehört dazu?',
        'Zeichne eine glatte Kurve durch die Kreuze. Ihr höchster Punkt liegt etwas über dem höchsten Kreuz. Lies dort an der senkrechten Achse ab.'
      ],
      weg: '<p>Man zeichnet eine Parabel durch die Punkte. Der Scheitelpunkt liegt bei etwa x = 2. Dort liest man an der senkrechten Achse ab: etwa <b>24</b>. Jeder Wert zwischen 22 und 26 ist in Ordnung.</p>'
    },
    {
      id: "A5", titel: "Kein Quadrat: begründen", modul: "M3", typ: "selbst",
      text: '<p>Eine Seite des Rechtecks mit dem größten Flächeninhalt hat die Länge 3.</p><p><b>Zeige</b>, dass dieses Rechteck kein Quadrat sein kann.</p>',
      kriterien: [
        'Ich habe gerechnet: Ein Quadrat mit Seitenlänge 3 hat den Flächeninhalt 3 · 3 = 9. <i>Oder:</i> Wenn eine Seite 3 lang ist und A = 24 gilt, ist die andere Seite 24 : 3 = 8.',
        'Ich habe das mit dem größten Flächeninhalt (≈ 24) aus Aufgabe 4 verglichen und eine Folgerung aufgeschrieben (9 ≠ 24, beziehungsweise 8 ≠ 3, also kein Quadrat).'
      ],
      fehler: [],
      hilfen: [
        'Ein Quadrat hat vier gleich lange Seiten. Wie berechnest du seinen Flächeninhalt?',
        'Schau dir das Rechteck mit dem größten Flächeninhalt in der Animation an. Wie lang sind seine beiden Seiten?',
        'Rechne den Flächeninhalt eines Quadrats mit Seitenlänge 3 aus und vergleiche mit dem größten Flächeninhalt. <i>Oder:</i> Wie lang ist die andere Seite, wenn A = 24 und eine Seite 3 ist?'
      ],
      weg: '<p><b>Möglichkeit 1:</b> Ein Quadrat mit Seitenlänge 3 hat den Flächeninhalt 3 · 3 = 9. Das Rechteck mit dem größten Flächeninhalt hat aber etwa 24. Das passt nicht, also ist es kein Quadrat.</p><p><b>Möglichkeit 2:</b> Bei A ≈ 24 und einer Seite von 3 ist die andere Seite 24 : 3 = 8. Die Seiten sind verschieden lang, also kein Quadrat.</p><p class="mute">Beides ist richtig. Wichtig: Du rechnest <b>und</b> schreibst eine Folgerung auf.</p>'
    },
    {
      id: "A6", titel: "Schnittpunkt zweier Geraden", modul: "M4", typ: "zahl",
      felder: [{ label: "x =" }, { label: "y =" }], loesung: [4, 6], tol: 0.005,
      text: '<p>Die Geraden <i>f</i> und <i>g</i> schneiden sich in einem Punkt S.</p><p><b>Berechne</b> die Koordinaten von S.</p>',
      fehler: [
        { id: "GLEICHSETZ", name: "Gleichsetzen: Vorzeichen beim Zusammenfassen", werte: [[8, null]], modul: "M4",
          text: 'Beim Gleichsetzen 1,5 · x = −0,5 · x + 8 muss der Term −0,5 · x auf die linke Seite. Das geht mit <b>+0,5 · x</b> auf beiden Seiten. Dann steht links 1,5 · x + 0,5 · x = <b>2</b> · x. Du hast offenbar 1,5 · x − 0,5 · x gerechnet (= 1 · x).' },
        { id: "TEIL", name: "Nur einen x-Term beachtet", werte: [[5.3333, null]], modul: "M4",
          text: 'Du hast 8 : 1,5 gerechnet. Auf der rechten Seite steht aber auch ein x-Term (−0,5 · x). Der muss erst auf die linke Seite, bevor du durch die Zahl vor x teilst.' }
      ],
      extra: function (v) {
        if (v[0] !== null && Math.abs(v[0] - 4) < 0.005 && v[1] !== null && Math.abs(v[1] - 6) > 0.005)
          return 'Die x-Koordinate stimmt. Für y setzt du x = 4 in <i>f</i> <b>oder</b> in <i>g</i> ein. Beide müssen dasselbe ergeben. Rechne beide Funktionen aus, dann siehst du, ob dein y passt.';
        if (v[0] !== null && v[1] === null) return 'Ein Punkt hat zwei Koordinaten. Fülle auch das Feld für y aus.';
        return null;
      },
      hilfen: [
        'Am Schnittpunkt haben f und g denselben y-Wert an derselben Stelle x. Welche Gleichung folgt daraus?',
        'Verschiebe in der Animation die senkrechte Linie. Wo sind die beiden Funktionswerte gleich?',
        'Setze gleich: 1,5 · x = −0,5 · x + 8. Addiere auf beiden Seiten 0,5 · x. Berechne x und setze es in <i>f</i> ein.'
      ],
      weg: '<p>Ansatz: <i>f</i>(x) = <i>g</i>(x)</p><p>1,5 · x = −0,5 · x + 8 &nbsp;| + 0,5 · x<br>2 · x = 8 &nbsp;| : 2<br><b>x = 4</b></p><p><i>f</i>(4) = 1,5 · 4 = <b>6</b>. Probe mit <i>g</i>: −0,5 · 4 + 8 = 6 ✓</p><p>Der Schnittpunkt ist S(4 | 6).</p>'
    },
    {
      id: "A7", titel: "Gleichschenkliges Dreieck und Steigung", modul: "M5", typ: "zahl",
      felder: [{ label: "m =" }], loesung: [0.5], tol: 0.005,
      text: '<p>Die Gerade <i>f</i> wird durch eine Gerade <i>h</i> mit <i>h</i>(x) = m · x ersetzt. Sie geht durch den Ursprung (0 | 0).</p><p><i>h</i> und <i>g</i> schließen mit der x-Achse ein <b>gleichschenkliges Dreieck</b> ein. Die Grundseite liegt auf der x-Achse.</p><p><b>Bestimme</b> die Steigung m von <i>h</i>.</p>',
      fehler: [
        { id: "STEIGUNG_GLEICH", name: "Gleiche Steigung statt gespiegelter Steigung", werte: [[-0.5]], modul: "M5",
          text: 'Mit m = −0,5 wäre <i>h</i> parallel zu <i>g</i>. Parallele Geraden schneiden sich nie, es gäbe gar kein Dreieck. Für ein gleichschenkliges Dreieck müssen die Winkel an der Grundseite gleich groß sein. Dafür muss <i>h</i> genauso steil sein wie <i>g</i>, aber <b>in die andere Richtung</b> geneigt.' },
        { id: "UNVERAENDERT", name: "Steigung von f übernommen", werte: [[1.5]], modul: "M5",
          text: 'Das ist die Steigung der bisherigen Geraden <i>f</i>. Aber <i>f</i> wird ja ersetzt. Gesucht ist die Steigung, bei der die Winkel an der x-Achse gleich groß sind.' },
        { id: "KEHRWERT", name: "Kehrwert statt Gegenzahl", werte: [[2]], modul: "M5",
          text: 'Du hast den Kehrwert von 0,5 gebildet (1 : 0,5). Für gleich große Winkel brauchst du aber den gleichen <b>Betrag</b> der Steigung, nur mit anderem Vorzeichen. Die Steigung 2 wäre viel steiler als die von <i>g</i>.' }
      ],
      hilfen: [
        'In einem gleichschenkligen Dreieck sind die beiden Winkel an der Grundseite gleich groß. Wo liegen diese Winkel hier? Welche Geraden bilden sie?',
        'Stelle in der Animation verschiedene Steigungen m ein. Wann sind die beiden Winkel an der x-Achse gleich groß?',
        'g fällt mit der Steigung −0,5. h soll genauso steil sein, aber ansteigen. Welche Steigung hat h?'
      ],
      weg: '<p><i>g</i> hat die Steigung −0,5. Die Winkel an der Grundseite sind gleich groß, wenn <i>h</i> die <b>gespiegelte</b> Steigung hat: gleicher Betrag, anderes Vorzeichen.</p><p><b>m = 0,5</b>, also <i>h</i>(x) = 0,5 · x.</p>'
    }
  ];

  D.modulNamen = {
    M1: "Proportionaler Zusammenhang (y = m · x)",
    M2: "Rückwärts rechnen: Höhe gegeben, Stelle gesucht",
    M3: "Rechteck: Länge als Unterschied, Höhe, Fläche",
    M4: "Schnittpunkt: gleiche Funktionswerte",
    M5: "Steigung und gleich große Winkel"
  };
})(window.DEMO);
