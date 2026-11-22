# Ežiuko šuoliai: e ar ė? 🦔

Mokomasis žaidimas vaikams: ežiukas šokinėja aukštyn, o kad jis užšoktų, reikia pasirinkti teisingą raidę – **e** ar **ė**.
Suklydus arba pasibaigus laikui ežiukas nukrenta.

- 3 lygiai (lengvas, vidutinis, sunkus), ~260 sakinių su paryškintu žodžiu
- po kiekvienos klaidos parodoma taisyklė, o suklystas žodis vėliau pasikartoja
- pabaigoje – „Klaidų sąsiuvinis“
- veikia telefone (galima „Pridėti prie pradžios ekrano“), be jokių priklausomybių

Žaidimo scenarijus: [SCENARIJUS.md](SCENARIJUS.md). Žodynas: [words.js](words.js) – lengva papildyti.

## Paleidimas per GitHub Pages
Repozitorijos **Settings → Pages → Build and deployment**: *Source* = „Deploy from a branch“,
pasirinkite šaką (pvz. `main`) ir aplanką `/ (root)`. Po minutės žaidimas bus adresu
`https://<vartotojas>.github.io/e-game/`.

## Paleidimas kompiuteryje
```
python3 -m http.server 8000
```
ir atsidarykite http://localhost:8000
