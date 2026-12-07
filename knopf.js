// Der Kaufen-Button unten ist zuerst unscharf und wird beim Herunterscrollen scharf.
(() => {
  const knopf = document.querySelector('.kaufen a');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  let geplant = false;

  function schaerfen() {
    geplant = false;
    const hoehe = document.documentElement.clientHeight;
    const rest = document.documentElement.scrollHeight - hoehe - scrollY;   // so weit geht es noch nach unten
    const sichtbar = hoehe - knopf.parentElement.getBoundingClientRect().top; // so weit ist der Button schon im Bild
    // 0 = Button kommt gerade ins Bild, 1 = scharf (kurz vor dem Seitenende)
    const anteil = Math.min(1, Math.max(0, sichtbar / ((sichtbar + rest) * 0.85)));
    const scharf = ruhig.matches || rest <= 1 || anteil === 1;
    knopf.style.setProperty('--unscharf', scharf ? '0px' : (1 - anteil) * 14 + 'px');
  }
  const planen = () => { if (!geplant) { geplant = true; requestAnimationFrame(schaerfen); } };

  addEventListener('scroll', planen, { passive: true });
  addEventListener('resize', planen);
  addEventListener('load', planen);
  ruhig.addEventListener('change', planen);
  // Auch wenn die Seite durch Filtern kürzer oder länger wird
  new ResizeObserver(planen).observe(document.body);
  schaerfen();
})();
