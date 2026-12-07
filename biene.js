// Startseite: Wenn sich eine Karte unter der Maus gerade dreht, fliegen 2 bis 5 Bienen
// hinter ihr hervor und in Bögen über den Bildschirmrand hinaus. Aufruf: app.js
const bienenflug = (() => {
  // Nur mit Maus, und nicht bei «Bewegung reduzieren».
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const FARBEN = ['gelb', 'blau', 'rot', 'grau']; // Farben: style.css
  const RAND = 30;     // so weit fliegen sie über den Bildschirmrand hinaus
  const HOECHSTENS = 40; // Bienen gleichzeitig
  const SPERRE = 1000; // ms, bis dieselbe Karte wieder Bienen losschickt
  const zuletzt = new Map();
  const zufall = (a, b) => a + Math.random() * (b - a);

  // Liegt über den anderen Karten, aber unter der Karte, die gerade liegt
  const himmel = document.createElement('div');
  himmel.className = 'himmel';
  himmel.setAttribute('aria-hidden', 'true');
  document.body.append(himmel);

  ruhig.addEventListener('change', () => { if (ruhig.matches) himmel.replaceChildren(); });
  // Einstellung des früheren Ausschaltknopfs aufräumen
  try { localStorage.removeItem('biene'); } catch {}

  // Zufällige Schlangenlinie von (x, y) bis über den Rand; ende = Anteil der geplanten Strecke bis dort
  function bahn(x, y, richtung) {
    const b = innerWidth, h = innerHeight, cos = Math.cos(richtung), sin = Math.sin(richtung);
    const strecke = Math.min(cos > 0 ? (b - x) / cos : -x / cos, sin > 0 ? (h - y) / sin : -y / sin);
    const wellen = zufall(1.5, 2.5) * (Math.random() < 0.5 ? -1 : 1); // 3 bis 5 Bögen
    const hub = Math.min(130, strecke / Math.abs(wellen) * zufall(0.2, 0.32));
    const punkte = [];
    for (let i = 0; i <= 200; i++) {
      const s = i / 80;
      const quer = hub * Math.min(1, s * 5) * Math.sin(2 * Math.PI * wellen * s);
      const p = { x: x + cos * strecke * s - sin * quer, y: y + sin * strecke * s + cos * quer };
      punkte.push(p);
      if (p.x < -RAND || p.x > b + RAND || p.y < -RAND || p.y > h + RAND) break;
    }
    return { punkte, strecke, ende: (punkte.length - 1) / 80 };
  }

  function losfliegen(x, y, richtung, farbe) {
    // Kurze Wege und solche, die zu früh am Rand enden, vermeiden: sonst sieht man keine Bögen
    let beste = null, wert = -1;
    for (let i = 0; i < 30; i++) {
      const neu = bahn(x, y, richtung + zufall(-1, 1) * (0.3 + i * 0.1));
      const note = Math.min(1, neu.strecke / (Math.max(innerWidth, innerHeight) * 0.4)) * Math.min(1, neu.ende / 0.85);
      if (note > wert) { beste = neu; wert = note; }
      if (wert === 1) break;
    }
    const { punkte, strecke, ende } = beste;
    const gross = zufall(1, 1.4);
    let blick = punkte[1].x < x ? -1 : 1;
    const bilder = punkte.map((p, i) => {
      const a = punkte[Math.max(0, i - 1)], z = punkte[Math.min(punkte.length - 1, i + 1)];
      const dx = z.x - a.x, dy = z.y - a.y;
      if (Math.abs(dx) > Math.abs(dy) * 0.15) blick = dx < 0 ? -1 : 1;
      const neigung = Math.max(-50, Math.min(50, Math.atan2(dy, Math.abs(dx)) * 180 / Math.PI)) * blick;
      return { transform: `translate(${p.x}px, ${p.y}px) rotate(${neigung}deg) scale(${blick * gross}, ${gross})` };
    });
    const biene = document.createElement('div');
    biene.className = 'flug-biene ' + farbe;
    biene.innerHTML = '<i></i>';
    himmel.append(biene);
    // Mit Verzögerung immer unter 5 Sekunden
    const dauer = Math.min(4500, Math.max(1800, strecke / zufall(0.2, 0.28)) * ende);
    biene.animate(bilder, { duration: dauer, delay: zufall(0, 350), fill: 'both' }).onfinish = () => biene.remove();
  }

  return karte => {
    const jetzt = performance.now();
    if (ruhig.matches || jetzt - (zuletzt.get(karte) ?? -SPERRE) < SPERRE) return;
    zuletzt.set(karte, jetzt);
    // Start hinter dem sichtbaren Teil der Karte
    const r = karte.getBoundingClientRect();
    const links = Math.max(0, r.left), rechts = Math.min(innerWidth, r.right);
    const oben = Math.max(0, r.top), unten = Math.min(innerHeight, r.bottom);
    const farben = FARBEN.map(f => [Math.random(), f]).sort((a, b) => a[0] - b[0]).map(f => f[1]);
    const anzahl = 2 + Math.floor(Math.random() * 4), start = zufall(0, 2 * Math.PI);
    for (let i = 0; i < anzahl && himmel.childElementCount < HOECHSTENS; i++) {
      losfliegen(links + (rechts - links) * zufall(0.35, 0.65), oben + (unten - oben) * zufall(0.35, 0.65),
        start + i * 2 * Math.PI / anzahl, farben[i % farben.length]);
    }
  };
})();
