// Kleine Biene, die um den Cursor fliegt: schnelle Maus = schnelle Biene.
(() => {
  // Nur mit Maus, und nicht bei «Bewegung reduzieren».
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

  const biene = document.createElement('div');
  biene.className = 'cursor-biene';
  biene.setAttribute('aria-hidden', 'true');
  biene.innerHTML = '<i></i>';
  document.body.append(biene);

  // Knopf im Kopf der Seite: Biene aus- und einschalten (wird gemerkt)
  const knopf = document.querySelector('.bienen-knopf');
  let aus = false;
  try { aus = localStorage.getItem('biene') === 'aus'; } catch {}
  const beschriften = () => { knopf.textContent = aus ? knopf.dataset.an : knopf.dataset.aus; knopf.hidden = ruhig.matches; };
  knopf.addEventListener('click', () => {
    aus = !aus;
    try { localStorage.setItem('biene', aus ? 'aus' : 'an'); } catch {}
    if (aus) verstecken();
    beschriften();
  });
  beschriften();

  const maus = { x: 0, y: 0 }, mitte = { x: 0, y: 0 };
  let weg = 0, tempo = 0, winkel = 0, zeit = 0, bild = 0, altX = 0, richtung = 1;

  function flug(jetzt) {
    const dt = Math.min((jetzt - zeit) / 1000, 0.05) || 0.016;
    zeit = jetzt;
    // Mausgeschwindigkeit in px/s, geglättet
    tempo += (Math.min(weg / dt, 2500) - tempo) * Math.min(1, dt * 4);
    weg = 0;
    winkel += (1.6 + tempo / 170) * dt;
    const folgen = Math.min(1, dt * 12);
    mitte.x += (maus.x - mitte.x) * folgen;
    mitte.y += (maus.y - mitte.y) * folgen;
    const radius = 38 + Math.sin(winkel * 2.3) * 6;
    const x = mitte.x + Math.cos(winkel) * radius;
    const y = mitte.y + Math.sin(winkel) * radius * 0.8;
    if (Math.abs(x - altX) > 0.3) richtung = x > altX ? 1 : -1;
    altX = x;
    biene.style.transform = `translate(${x}px, ${y}px) scaleX(${richtung})`;
    bild = requestAnimationFrame(flug);
  }

  function verstecken() {
    biene.classList.remove('da');
    cancelAnimationFrame(bild);
    bild = 0;
  }

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || ruhig.matches || aus) return;
    if (bild) weg += Math.hypot(e.clientX - maus.x, e.clientY - maus.y);
    maus.x = e.clientX;
    maus.y = e.clientY;
    if (!bild) {
      mitte.x = maus.x;
      mitte.y = maus.y;
      tempo = 0;
      zeit = performance.now();
      biene.classList.add('da');
      bild = requestAnimationFrame(flug);
    }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', verstecken);
  ruhig.addEventListener('change', () => { if (ruhig.matches) verstecken(); beschriften(); });
})();
