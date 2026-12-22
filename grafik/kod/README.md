# AFTERQ-grafik (källkod)

Bilderna i `grafik/` är renderade från de här filerna i headless Chrome (three.js för 3D-märket och mynten).

- `pfp.html?v=a|b|c` → profilbilderna (1000×1000)
- `banner.html` → X-banner (1500×500, hörnet nere till vänster tomt för profilbilden)
- `poster.html?v=launch|og` → launch-bild (1600×900) och länkbild (1200×630)

Kör: `npm i three@0.170.0`, kopiera Inter/JetBrains Mono till `fonts/`, starta `python3 -m http.server 8811` och kör `python3 shoot.py <url> <ut.png> <bredd> <höjd>`.
