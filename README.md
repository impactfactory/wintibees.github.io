# Winti Bee List

Statische Website über die Wildbienen in Winterthur, in sieben Sprachen.

- `index.html` öffnen (Doppelklick) – läuft ohne Server. GitHub Pages zeigt die fertigen Seiten direkt an.
- Deutsch liegt im Hauptordner, die anderen Sprachen in `sq/`, `it/`, `pt/`, `es/`, `fr/` und `en/`.

## Inhalte ändern

Die HTML-Seiten werden erzeugt. Änderungen direkt in den HTML-Dateien gehen beim nächsten Bauen verloren.

1. Texte in `werkzeug/texte.py` oder Pflanzen in `werkzeug/pflanzen.csv` ändern.
2. `python3 werkzeug/bauen.py` ausführen (braucht nur Python).

## Sprachwahl

`sprache.js` nimmt auf den deutschen Seiten zuerst die selbst gewählte Sprache, sonst die des Browsers, sonst Deutsch.
