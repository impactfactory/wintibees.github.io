// Filter auf der Startseite
const $ = id => document.getElementById(id);
const karten = [...document.querySelectorAll('.card')];

// Karten leicht schief legen, bei jedem Besuch anders (1 bis 8 Grad, links oder rechts)
karten.forEach(k => {
  const zufall = (a, b) => a + Math.random() * (b - a);
  k.style.setProperty('--dreh', (Math.random() < 0.5 ? -1 : 1) * zufall(1, 8) + 'deg');
  k.style.setProperty('--x', zufall(-5, 5) + 'px');
  k.style.setProperty('--y', zufall(-8, 8) + 'px');
});

// Die Karte unter der Maus liegt gerade, bis die Maus zur nächsten Karte oder aus der Liste geht.
// (Nur mit :hover würde sie an den Ecken flackern, weil sie sich unter der Maus wegdreht.)
const gerade = karte => karten.forEach(k => k.classList.toggle('gerade', k === karte));
karten.forEach(k => k.addEventListener('pointerenter', e => {
  const dreht = !k.classList.contains('gerade');
  gerade(k);
  if (dreht && e.pointerType === 'mouse') bienenflug(k); // biene.js
}));
$('grid').addEventListener('pointerleave', () => gerade(null));

function filtern() {
  const biene = $('biene').value, fam = $('fam').value, nist = $('nist').value, mon = +$('mon').value;
  let c = 0;
  karten.forEach(k => {
    const d = k.dataset;
    const ok = (!biene || d.biene === biene) && (!fam || d.fam === fam) && (!nist || d.nist === nist)
      && (!mon || (mon >= +d.von && mon <= +d.bis));
    k.hidden = !ok;
    if (ok) c++;
  });
  const text = $('count').dataset.text.replace('{c}', c).replace('{n}', karten.length);
  if ($('count').textContent !== text) $('count').textContent = text;
}
['biene', 'fam', 'nist', 'mon'].forEach(i => $(i).addEventListener('input', filtern));
document.querySelector('.filters').addEventListener('submit', e => e.preventDefault());
filtern();
