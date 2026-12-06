# Ežiuko šuoliai: e ar ė? — scenarijus

## Tikslas
10 metų vaikas mokosi, kada rašyti **e**, o kada **ė**. Žaidimas trumpas ir aiškus, valdomas telefonu
(pirštu), veikia naršyklėje per GitHub Pages, nieko diegti nereikia.

## Veikėjas ir pasaulis
- Veikėjas: **Ežiukas** (net jo vardas rašomas su *e*!).
- Ežiukas šokinėja aukštyn platformomis. Kuo aukščiau užlipa, tuo labiau keičiasi dangus:
  **Pieva → Debesys → Saulėlydis → Naktis → Kosmosas** (kas 10 aukštų nauja zona).

## Ekranas (stačias telefonas)
1. **Viršuje**: širdelės (5), aukštis, rekordas, pauzės mygtukas.
2. **Klausimo kortelė**: trumpas sakinys, kuriame **paryškintas žodis**, o vietoj raidės, kurią
   reikia įrašyti, mirksi tuščias langelis. Pvz.: *Mūsų* **kat▢** *miega ant palangės.*
3. **Laiko juosta** po kortele: tirpsta kas sekundę, paskutinės 3 sekundės raudonos ir tiksi.
4. **Žaidimo laukas**: ežiukas stovi apačioje ant platformos, virš jo dvi didelės platformos — kairėje **e**,
   dešinėje **ė**. Atskirų mygtukų nėra: **bakstelėjama pati platforma**.
5. **Valdymas**: visa ekrano dalis po kortele padalinta per pusę — kairė pusė reiškia **e**, dešinė **ė**,
   todėl nereikia taikytis tiksliai. Kol laukiama atsakymo, platformos lengvai siūbuoja (rodo, kad jas galima
   spausti), paspausta platforma sušvyti. Pirmuosius kartus rodomas užrašas „👆 Bakstelk platformą“.
   300 ms po naujo klausimo bakstelėjimai ignoruojami (kad atsitiktinis dvigubas bakstelėjimas neatsakytų).
   Kompiuteryje — klavišai ← / → arba E / Q.

## Vienas ėjimas
1. Atsiranda sakinys su paryškintu žodžiu ir laikas pradeda bėgti.
2. Vaikas pasirenka **e** arba **ė**.
3. **Teisingai** → ežiukas užšoka ant platformos, žodis nusidažo žaliai ir parašomas visas, +1 aukštas.
   Po trumpos pauzės — kitas žodis.
4. **Neteisingai** → ežiukas užšoka, platforma subyra ir jis **nukrenta 2 aukštais žemyn**, praranda širdelę.
5. **Laikas baigėsi** → po ežiuku sutrūkinėja platforma ir jis taip pat **nukrenta**, praranda širdelę.
6. Po kritimo rodoma kortelė: teisingas žodis (raidė paryškinta) ir **trumpa taisyklė / patarimas**,
   pvz. „Ką darė? — galūnė -ė: rašė, skaitė, piešė“. Paspaudus **Toliau** žaidimas tęsiasi.
7. Žodis, kurį suklydai, **grįžta po kelių klausimų** dar kartą (pasikartojimas padeda įsiminti).

## Motyvacija
- **Serija**: 5 teisingi iš eilės — „Puiku!“, 10 iš eilės — **grąžinama širdelė** (iki 5).
- Rekordas (aukščiausias aukštas) saugomas kiekvienam lygiui atskirai telefone.
- Žodžiai, kuriuose dažnai klysti, įsimenami ir kitą kartą pasirodo dažniau.

## Kostiumai
Kas **10 teisingų žodžių** ežiukas pasikeičia: blyksteli žvaigždutės, skamba fanfaros ir jis apsirengia naują
kostiumą (lieka iki žaidimo pabaigos, net jei nukrenta):
🦸 Superherojus (raudonas apsiaustas, kaukė, „E“ ženklas) → 🥋 Aukso kovotojas (auksiniai spygliai, švytėjimas,
oranžinis kimono) → ❄️ Ledo princesė (karūnėlė, ledinis apsiaustas) → 🏴‍☠️ Piratas → 🧙 Burtininkas → 🥷 Nindzė →
🚀 Astronautas → 🦇 Nakties herojus → ir vėl iš pradžių. Kostiumai – bendri, „įkvėpti“ komiksų, anime ir pasakų
herojų, bet ne konkrečių prekės ženklu saugomų personažų kopijos. Pabaigos ekrane rodoma, kiek kostiumų surinkta.

## Garsai
Pradžios ekrane mygtukas **🎵 Garsai** atidaro garsų nustatymus:
- **Foninė muzika**: išjungta / 🎈 Linksma / 🌙 Rami / 🗺️ Nuotykis (originalios melodijos, sugeneruojamos
  naršyklėje, tylesnės už efektus). Sustoja per pauzę ir kai programėlė paslepiama.
- **Garso efektai**: įjungti / išjungti.
- **Šuolio garsas**: kiekvienam herojui (paprastam ežiukui ir 8 kostiumams) po 3 variantus, pvz.
  Superherojus – Švyst / Fanfara / Lazeris, Ledo princesė – Varpeliai / Kristalas / Snaigės. Paspaudus garsas
  išgirstamas ir pasirenkamas. Žaidžiant skamba to kostiumo, kurį ežiukas tuo metu dėvi, garsas.

## Lygiai ir laikas
| Lygis | Žodžiai | Laikas pradžioje | Mažiausias laikas |
|---|---|---|---|
| 🌱 Lengvas | dažni daiktavardžiai su -ė, paprasti veiksmažodžiai, skaičiai, mažieji žodeliai | 10 s | 6 s |
| 🌿 Vidutinis | + mažybinės priesagos (-elis/-ėlis), -ėti veiksmažodžiai, „kur?“ ir „su kuo?“, e→ė kaita | 9 s | 5 s |
| 🌳 Sunkus | + linksnių galūnės (katės / kates / katei / sese!), -esnis, sudėtingi žodžiai | 8 s | 4,5 s |

Pradžios ekrane galima pasirinkti **laiko režimą** mažesniems ar lėčiau skaitantiems vaikams:
**Įprastas** (×1), **🐢 Lėtas** (×1,5 – lengvame lygyje 15 s), **🐌 Labai lėtas** (×2 – 20 s) ir
**♾️ Be laiko** (laiko juosta paslėpta, kristi galima tik suklydus).
Rekordai saugomi atskirai kiekvienam laiko režimui.

Kuo aukščiau užlipi, tuo laikas truputį trumpėja (−0,1 s kas aukštą iki minimumo).

## Žaidimo pabaiga
Kai baigiasi širdelės — pabaigos ekranas:
- pasiektas aukštis ir rekordas, teisingų atsakymų skaičius ir tikslumas;
- **„Klaidų sąsiuvinis“**: visi suklysti žodžiai su teisinga raide ir taisykle;
- mygtukai „Žaisti dar kartą“ ir „Į pradžią“.

## Pradžios ekranas
- Pavadinimas, ežiukas, lygio pasirinkimas, rekordai.
- „Taisyklės“ — trumpas visų taisyklių sąrašas su pavyzdžiais.
- Garso įjungimas / išjungimas.

## Žodynas
Apie 250 sakinių, suskirstytų į 3 lygius. Kiekvienas įrašas: sakinys, paryškintas žodis, klausiama raidė
ir taisyklės raktas. Formatas faile `words.js`:

```js
["Mūsų {kat(ė)} miega ant palangės.", "ga"]
```
`{...}` — paryškintas žodis, `(ė)` — raidė, kurią reikia atspėti, `"ga"` — taisyklės raktas.
Žodyną lengva papildyti: pridedi naują eilutę į reikiamą lygį.

Taisyklių grupės: moteriškosios giminės -ė, kur? (-e), su kuo? (-e), kam? (-ei), ko? (-ės), ką? (daugiskaita -es),
kreipinys (sese!), ką darė? (-ė), -ėti veiksmažodžiai, e→ė kaita ir jos nebuvimas, mažybinės -elis/-ėlis,
-esnis, -ėja, -inė/-uvė, mažieji žodeliai (vėl, dėl, kodėl / ten, bet, nes), skaitvardžiai, šaknies e / ė,
giminiški žodžiai, dvibalsis ei, tarptautiniai žodžiai.

## Technika
- Gryni HTML + CSS + JavaScript, be bibliotekų ir be kompiliavimo — tinka GitHub Pages.
- Žaidimo laukas piešiamas `<canvas>`, tekstai ir mygtukai — HTML (gerai rodo lietuviškas raides).
- Telefonui: viso ekrano išdėstymas, dideli mygtukai, be priartinimo dvigubu bakstelėjimu, vibracija klaidai.
- Garsai sugeneruojami WebAudio (failų nereikia).
- Rekordai ir dažnos klaidos saugomi `localStorage`.
- Pereinant į kitą programėlę žaidimas automatiškai pristabdomas.
