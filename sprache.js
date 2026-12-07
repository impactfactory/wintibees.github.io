// Sprachwahl: zuerst die eigene Wahl, sonst die Browsersprache, sonst Deutsch.
(() => {
  const { basis, pfad } = document.currentScript.dataset;
  const SPRACHEN = ['de', 'sq', 'it', 'pt', 'es', 'fr', 'en'];
  const hier = document.documentElement.lang;
  let gewaehlt = null, speicher = true;
  try { gewaehlt = localStorage.getItem('sprache'); } catch { speicher = false; }

  // Nur die deutschen Seiten (Hauptadresse) leiten weiter. Ein Link auf z. B. /fr/ bleibt Französisch.
  // Ohne Speicher nicht weiterleiten, wenn jemand schon auf der Website unterwegs ist.
  const unterwegs = !speicher && document.referrer.startsWith(location.origin + '/');
  if (hier === 'de' && !unterwegs) {
    const browser = (navigator.languages || [navigator.language])
      .map(s => s.toLowerCase().split('-')[0]).map(s => s === 'gsw' ? 'de' : s);
    const ziel = SPRACHEN.includes(gewaehlt) ? gewaehlt : browser.find(s => SPRACHEN.includes(s)) || 'de';
    if (ziel !== 'de') location.replace(basis + ziel + '/' + pfad + location.hash);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const menue = document.querySelector('.sprachen details');
    menue.addEventListener('click', e => {
      const a = e.target.closest('[data-sprache]');
      if (a) try { localStorage.setItem('sprache', a.dataset.sprache); } catch {}
    });
    // Menü schliessen: Escape, Klick daneben oder Fokus verlässt das Menü
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !menue.open) return;
      const drin = menue.contains(document.activeElement);
      menue.open = false;
      if (drin) menue.querySelector('summary').focus();
    });
    document.addEventListener('click', e => { if (!menue.contains(e.target)) menue.open = false; });
    menue.addEventListener('focusout', e => { if (e.relatedTarget && !menue.contains(e.relatedTarget)) menue.open = false; });
  });
})();
