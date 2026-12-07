const $=id=>document.getElementById(id);
const cards=[...document.querySelectorAll('.card')];
function f(){const q=$('q').value.trim().toLowerCase(),fa=$('fam').value,n=$('nist').value,m=+$('mon').value;let c=0;
cards.forEach(k=>{const d=k.dataset;const ok=(!q||d.name.includes(q))&&(!fa||d.fam===fa)&&(!n||d.nist===n)&&(!m||(m>=+d.von&&m<=+d.bis));k.hidden=!ok;if(ok)c++;});
$('count').textContent=c+' von '+cards.length+' Arten';}
['q','fam','nist','mon'].forEach(i=>$(i).addEventListener('input',f));f();
