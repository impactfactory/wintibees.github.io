#!/usr/bin/env python3
"""Baut alle Seiten der Website aus texte.py und pflanzen.csv.

Aufruf: python3 werkzeug/bauen.py   (braucht nur Python, keine Zusatzpakete)
Deutsch liegt im Hauptordner, die anderen Sprachen in sq/ it/ pt/ es/ fr/ en/.
"""
import csv
import re
import unicodedata
from html import escape
from pathlib import Path

from texte import BIENEN, FAMILIEN, MONATE, NIST, SPRACHEN, STATUS, T, ZEITRAUM

WURZEL = Path(__file__).resolve().parent.parent
ADRESSE = "https://impactfactory.github.io/wintibees.github.io/"  # für hreflang; bei neuer Adresse anpassen
BEEFINDER = "https://www.bee-finder.ch/de/tool/location/47.523411/8.753199/prioselect"
BIOTERRA = "https://www.bioterra.ch/gartenprofis/biogaertnereien?field_biogarden_category_target_id=1236&combine="
GUARDIAN = "https://www.theguardian.com/environment/2025/may/21/plants-produce-more-nectar-when-they-hear-bees-buzzing-scientists-find"
INFOFAUNA = "https://www.infofauna.ch/de/fauna-der-schweiz/suche"
INFOFLORA = {"de": "de/flora", "fr": "fr/flore", "it": "it/flora"}
PFLANZEN = list(csv.DictReader((WURZEL / "werkzeug/pflanzen.csv").open(encoding="utf-8"), delimiter=";"))


def ohne_akzente(s):
    return "".join(z for z in unicodedata.normalize("NFD", s.lower()) if not unicodedata.combining(z))


def gross(s):
    return s[0].upper() + s[1:]


def latein(s):
    return f'<i lang="la">{s}</i>'


def zeitraum(l, a, b):
    m = MONATE[l].split()
    r = ZEITRAUM[l].format(a=m[a - 1], b=m[b - 1])
    return r.replace(" a a", " ad a") if l == "it" else r


def link(l, url, text, sprache="de"):
    """Externer Link; hreflang, wenn das Ziel eine andere Sprache hat als die Seite."""
    return f'<a href="{url}"' + (f' hreflang="{sprache}"' if sprache != l else "") + f">{text}</a>"


def seite(l, pfad, titel, beschreibung, inhalt, skript=""):
    t = T[l]
    tiefe = pfad.count("/")
    heim = "../" * tiefe                              # Startseite dieser Sprache
    basis = heim + ("" if l == "de" else "../")       # Hauptordner mit style.css usw.
    ordner = lambda s: "" if s == "de" else s + "/"
    alternativen = "\n".join(f'<link rel="alternate" hreflang="{s}" href="{ADRESSE}{ordner(s)}{pfad}">' for s in SPRACHEN)
    wahl = "".join(
        f'<li><a href="{basis}{ordner(s)}{pfad}" lang="{s}" hreflang="{s}" data-sprache="{s}"'
        + (' aria-current="true"' if s == l else "") + f">{n}</a></li>" for s, n in SPRACHEN.items())
    bf = link(l, BEEFINDER, "bee-finder.ch")
    html = f"""<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(titel)}</title><meta name="description" content="{escape(beschreibung)}">
<script src="{basis}sprache.js" data-basis="{basis}" data-pfad="{pfad}"></script>
{alternativen}
<link rel="alternate" hreflang="x-default" href="{ADRESSE}{pfad}">
<link rel="stylesheet" href="{basis}style.css"></head><body{' class="start"' if pfad == "index.html" else ""}>
<a class="sprung" href="#inhalt">{t['zum_inhalt']}</a>
<header class="top"><nav class="sprachen" aria-label="{t['sprachwahl']}"><details><summary><span class="unsichtbar">{t['sprache']}: </span>{SPRACHEN[l]}</summary><ul>{wahl}</ul></details></nav>
<a class="brand" href="{heim}index.html"><span aria-hidden="true">🐝 </span>Winti Bee List</a><span class="sub">{t['untertitel']}</span>
<button class="bienen-knopf" type="button" hidden data-aus="{t['biene_aus']}" data-an="{t['biene_an']}"></button></header>
<main id="inhalt" tabindex="-1">{inhalt}
<p class="kaufen">{link(l, escape(BIOTERRA), t['kaufen'])}</p></main>
<footer><p>{t['fuss'].format(bf=bf)}
<a href="{heim}quellen.html">{t['q_titel']}</a></p></footer>
<p id="neuer-tab" hidden>{t['neuer_tab']}</p>
{skript.format(basis=basis)}<script src="{basis}biene.js" defer></script>
<script src="{basis}knopf.js" defer></script>
</body></html>
"""
    # Alle externen Links öffnen in einem neuen Tab, mit Hinweis für Screenreader
    html = re.sub(r'<a (?=[^>]*href="https?://)', '<a target="_blank" rel="noreferrer" aria-describedby="neuer-tab" ', html)
    ziel = WURZEL / ordner(l) / pfad
    ziel.parent.mkdir(parents=True, exist_ok=True)
    ziel.write_text(html, encoding="utf-8")


def startseite(l):
    t = T[l]
    bilder = "" if l == "de" else "../"
    familie = lambda f: f"{FAMILIEN[f][l]} ({f})"
    wahl = lambda i, name, alle, opt: (
        f'<div><label for="{i}">{name}</label><select id="{i}"><option value="">{alle}</option>'
        + "".join(f'<option value="{w}">{n}</option>' for w, n in opt) + "</select></div>")
    karten = ""
    bienen = sorted(BIENEN, key=lambda b: ohne_akzente(b["name"][l]))
    for b in bienen:
        karten += f"""
<li class="card" data-biene="{b['slug']}" data-fam="{b['fam']}" data-nist="{b['nist']}" data-von="{b['von']}" data-bis="{b['bis']}">
<div class="thumb f-{b['fam']}"><img src="{bilder}bilder/{b['slug']}.jpg" alt="" width="{b['bild'][0]}" height="{b['bild'][1]}" loading="lazy"></div>
<div class="text"><h2><a href="arten/{b['slug']}.html">{b['name'][l]}</a></h2><p class="wiss">{latein(b['lat'])}</p>
<p class="meta">{gross(zeitraum(l, b['von'], b['bis']))} · {NIST[b['nist']][l]}</p><p class="st {b['status']}">{STATUS[b['status']][l]}</p></div></li>"""
    n = len(BIENEN)
    vorhanden = {b["fam"] for b in BIENEN} | {b["nist"] for b in BIENEN}  # Filter zeigen nur, was es gibt
    inhalt = f"""<section class="intro"><h1>{t['titel']}</h1>
<p>{t['intro'].format(n=n)}</p>
<p>{t['gewusst']} ({link(l, GUARDIAN, t['link'] + '<span class="unsichtbar">: ' + t['link_ziel'] + '</span>', 'en')})</p></section>
<form class="filters" role="search" aria-label="{t['filter']}">
{wahl('biene', t['biene'], t['alle_bienen'], [(b['slug'], b['name'][l]) for b in bienen])}
{wahl('fam', t['familie'], t['alle_familien'], [(f, familie(f)) for f in FAMILIEN if f in vorhanden])}
{wahl('nist', t['nistweise'], t['alle_nistweisen'], [(k, gross(v[l])) for k, v in NIST.items() if k in vorhanden])}
{wahl('mon', t['flugmonat'], t['alle_monate'], [(i, gross(m)) for i, m in enumerate(MONATE[l].split(), 1)])}
</form><p id="count" role="status" data-text="{t['anzahl']}">{t['anzahl'].format(c=n, n=n)}</p>
<ul class="grid" id="grid" role="list">{karten}
</ul>"""
    seite(l, "index.html", f"Winti Bee List – {t['untertitel']}", t["beschreibung"], inhalt, '<script src="{basis}app.js"></script>\n')


def pflanzenliste(l, slug):
    t = T[l]
    liste = [p for p in PFLANZEN if slug in p["bienen"].split(",")]
    if not liste:
        return ""
    liste.sort(key=lambda p: ohne_akzente(p[l] or p["lat"]))
    eintraege = ""
    for p in liste:
        kurz = p["lat"].lower().replace(" ", "-")
        if p["quelle"] == "infoflora":
            ziel = l if l in INFOFLORA else "de"
            url = f"https://www.infoflora.ch/{INFOFLORA[ziel]}/{kurz}.html"
        else:
            ziel, url = "de", f"https://www.naturadb.de/pflanzen/{kurz}/"
        name = f"<strong>{p[l]}</strong>{latein(p['lat'])}" if p[l] else f"<strong>{latein(p['lat'])}</strong>"
        bluete = ""
        if p["blüht"]:
            a, b = map(int, p["blüht"].split("-"))
            punkte = "".join('<b class="on"></b>' if a <= k <= b else "<b></b>" for k in range(1, 13))
            bluete = f' <span class="bluete">{t["blueht"].format(r=zeitraum(l, a, b))}<span class="punkte" aria-hidden="true">{punkte}</span></span>'
        fremd = f' hreflang="{ziel}"' if ziel != l else ""
        eintraege += f'<li><a class="pflanze" href="{url}"{fremd}><span class="pname">{name}</span>{bluete}</a></li>\n'
    quellen = {p["quelle"] for p in liste}
    wo = f" {t['oder']} ".join(n for q, n in (("naturadb", "NaturaDB"), ("infoflora", "Info Flora")) if q in quellen)
    eine = len(liste) == 1
    return f"""<section class="pflanzen"><h2>{t['pflanzen1' if eine else 'pflanzen']}</h2>
<p>{'' if eine else t['sortiert'].format(n=len(liste)) + ' '}{t['klick'].format(wo=wo)}</p>
<ul role="list">
{eintraege}</ul></section>"""


def detailseite(l, b):
    t = T[l]
    name, lat = b["name"][l], b["lat"]
    bilder = "../" if l == "de" else "../../"
    wer, lizenz, bildseite, wo = b["foto"]
    art, version = lizenz.split("/")
    bildsprache = "de" if wo == "NaturaDB" else l
    monate = "".join(f'<span{" class=on" if b["von"] <= i <= b["bis"] else ""}>{m[0].upper()}</span>' for i, m in enumerate(MONATE[l].split(), 1))
    spez = f' <span class="tag spez">{t["spezialistin"]}</span>' if b["spez"] else ""
    fakt = b["fakt"][l].replace("Coelioxys quadridentata", latein("Coelioxys quadridentata"))
    zeilen = [
        (t["wiss"], latein(lat)),
        (t["familie"], f"{FAMILIEN[b['fam']][l]} ({b['fam']})"),
        (t["flugzeit"], f'{gross(zeitraum(l, b["von"], b["bis"]))}<div class="months" aria-hidden="true">{monate}</div>'),
        (t["nistweise"], b["nest"][l]),
        (t["futter"], b["futter"][l] + spez),
        (t["gefaehrdung"], f'<span class="st {b["status"]}">{STATUS[b["status"]][l]}</span>'),
    ]
    quellen = f"<li>{link(l, INFOFAUNA, 'info fauna (CSCF) – ' + t['quelle_if'])} ({t['suche_nach'].format(x=latein(lat))})</li>"
    if b.get("naturadb"):
        url = f"https://www.naturadb.de/tiere/{lat.lower().replace(' ', '-')}/"
        quellen += f"<li>{link(l, url, 'NaturaDB – ' + latein(lat))}</li>"
    inhalt = f"""<p class="back"><a href="../index.html"><span aria-hidden="true">← </span>{t['zurueck']}</a></p>
<article class="detail"><figure class="foto"><img src="{bilder}bilder/{b['slug']}.jpg" alt="{escape(b['alt'][l])}" width="{b['bild'][0]}" height="{b['bild'][1]}"><figcaption>{t['foto']}: {wer}, <a href="https://creativecommons.org/licenses/{lizenz}/">CC {art.upper()} {version}</a>, via {link(l, bildseite, wo, bildsprache)}</figcaption></figure>
<h1>{name}</h1><p class="wiss">{latein(lat)}</p>
<p class="fakt"><span aria-hidden="true">💡 </span>{fakt}</p>
<dl>{''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in zeilen)}</dl>
{pflanzenliste(l, b['slug'])}
<h2>{t['quellen']}</h2><ul>{quellen}</ul></article>"""
    seite(l, f"arten/{b['slug']}.html", f"{name} – Winti Bee List", f"{name} ({lat}): {t['steckbrief']}", inhalt)


def quellenseite(l):
    t = T[l]
    ziel = l if l in INFOFLORA else "de"
    inhalt = f"""<p class="back"><a href="index.html"><span aria-hidden="true">← </span>{t['zurueck']}</a></p><article class="detail"><h1>{t['q_titel']}</h1>
<h2>{t['q_woher']}</h2><ul>
<li>{link(l, INFOFAUNA, 'info fauna (CSCF)')} – {t['q_if']}</li>
<li>{link(l, 'https://www.naturadb.de/', 'NaturaDB')} – {t['q_ndb']}</li>
<li>{link(l, f'https://www.infoflora.ch/{ziel}/', 'Info Flora', ziel)} – {t['q_iflora']}</li>
<li>{link(l, BEEFINDER, 'bee-finder.ch')} – {t['q_bf']}</li>
<li>{link(l, f'https://{l}.wikipedia.org/', 'Wikipedia', l)} – {t['q_wp'].format(thy=latein('Thyreus orbatus'))}</li>
<li>{link(l, 'https://unsplash.com/', 'Unsplash', 'en')} – {t['q_us']}</li></ul>
<h2>{t['q_wichtig']}</h2><ul>
{''.join(f'<li>{p}</li>' for p in t['q_punkte'])}</ul></article>"""
    seite(l, "quellen.html", f"{t['q_titel']} – Winti Bee List", t["q_woher"], inhalt)


if __name__ == "__main__":
    for l in SPRACHEN:
        startseite(l)
        quellenseite(l)
        for b in BIENEN:
            detailseite(l, b)
    print(f"{len(SPRACHEN) * (len(BIENEN) + 2)} Seiten gebaut.")
