// Filter auf der Startseite
const $ = id => document.getElementById(id);
const karten = [...document.querySelectorAll('.card')];

// Karten leicht schief legen, bei jedem Besuch anders (Winkel 0.8 bis 2.8 Grad, links oder rechts)
karten.forEach(k => {
  const zufall = (a, b) => a + Math.random() * (b - a);
  k.style.setProperty('--dreh', (Math.random() < 0.5 ? -1 : 1) * zufall(0.8, 2.8) + 'deg');
  k.style.setProperty('--x', zufall(-5, 5) + 'px');
  k.style.setProperty('--y', zufall(-8, 8) + 'px');
});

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
