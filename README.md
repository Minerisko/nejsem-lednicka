# Nejsem lednička

Vědomostní schovávaná do prohlížeče pro 2 až 8 kámošů. Každý sedí v krabici a je potají nějaká věc, třeba žirafa, klavír nebo mikrovlnka. Otázky vás rozhánějí na ANO a NE a ostatní z toho hádají, kdo jsi.

## Pravidla

- **Tajná věc:** všichni vidí stejný seznam 12 až 16 věcí (celkem jich je přes 200), ale jen ty víš, která jsi.
- **Otázka:** hráči se střídají ve výběru, třeba „Existovalo něco takového už za Karla IV.?“ nebo „Rodí to živá mláďata?“. Každý si stoupne podle své věci. Pravda je za 20 bodů, lež nebo neznalost za −20. Kdo stál špatně, se ukáže až na konci kola.
- **Lov:** kdo první správně otevře cizí krabici, dostane 150 bodů, s každou další otázkou méně (nejmíň 70). Omyl stojí 40 bodů a obviněný dostane 30.
- **Schovávání:** každá přežitá otázka je za 15 bodů, celé kolo ještě za 40.
- Od čtyř krabic hra po každé otázce prozradí, kolik jich stálo špatně.
- Poslední kolo je za dvojnásobek.

## Jak hrát s kámoši

Jeden hráč založí místnost a pošle čtyřpísmenný kód nebo odkaz. Volná místa jdou doplnit boty. Komu vypadne spojení, může se vrátit ke svým bodům.

Hra spojuje prohlížeče přímo mezi sebou (WebRTC) a běží u toho, kdo místnost založil, proto musí nechat okno otevřené. Hráči se najdou přes veřejný server [PeerJS](https://peerjs.com). Některé školní a firemní sítě přímé spojení blokují.

## Spuštění

Celá hra je v souboru `index.html`. Aby se kámoši mohli připojit odkazem, zapni GitHub Pages: Settings → Pages → Deploy from a branch → `main`, složka `/ (root)`. U bezplatného účtu musí být repozitář veřejný.

## Úpravy

```
cd src
npm ci
npm test
npm run build
```

`index.html` vzniká příkazem `npm run build`, needituj ho ručně. Věci a otázky jsou v `src/data.js`, body a průběh hry v `src/room.js`.

Váhy, rozměry a roky jsou běžná rozmezí. Kde odpověď není jednoznačná, uznává se ANO i NE.

## Použité knihovny

PeerJS (MIT), písma Grandstander a Onest (SIL OFL 1.1).
