CompanyOS.model("mapovanie-firmy", function () {/*
schemaVersion: 1
process:
  id: mapovanie-firmy
  title: Mapa firmy
  category: Riadenie firmy
  version: "1.0"
  updated: "2026-12-29"
  owner: Používateľ
  say: Oliver, poďme zmapovať fungovanie našej firmy.
  trigger: Nová oblasť, úprava väzieb, otázka na zodpovednosť alebo dôsledky zmeny.
  input: Jeden reálny prípad, dostupné karty, profily a modely postupov.
  output: Prehľad väzieb v rozhovore alebo odsúhlasené karty a mapa v manuáli.
  description: Prepojiť ľudí, nástroje a údaje od spúšťača po odovzdanie práce.
  start: zamer
notes:
  - Aj jedna osoba môže mať viac rolí. Schválenie mapy nemení žiadne prístupy.
  - Súkromný obsah dokumentov, identifikátory zákaziek ani prihlasovacie údaje nepatria do prehľadu.
nodes:
  - id: zamer
    type: decision
    title: Chceme zistiť dosah alebo doplniť mapu?
    owner: Asistent
    references: ["AI OS/Systém/Kontextová mapa.md", "Prehľad firmy.md"]
    detail: Vybrať subjekt a jeden výsledok. Na otázky a pri žiadosti bez zápisu iba čítať.
    branches:
      - { label: Otázka, target: dosah }
      - { label: Mapovanie, target: priklad }
  - id: dosah
    type: terminal
    title: Ukázať väzby bez zmien
    owner: Asistent
    detail: >-
      Od vybranej položky sledovať potvrdené odkazy v smere použitia vrátane výstupov,
      nadväzujúcich postupov a vlastníkov. Navštívené uzly neopakovať. Oddeliť priame
      účinky od nadväzujúcich kontrol. Doložiť cesty, uviesť chýbajúce väzby aj hypotézy.
      Pri neprítomnosti osoby preveriť zastúpenie. Staršie zmluvy a ceny nemeniť.
  - id: priklad
    type: action
    title: Prejsť posledný konkrétny prípad
    owner: Asistent
    inputs: ["Opis posledného prípadu alebo označený postup"]
    detail: >-
      Najprv nájsť existujúce záznamy. Pýtať sa postupne len na medzery.
      Čo spustilo prácu? Kto zodpovedal, vykonal a schválil výsledok?
      Kto zastupuje jednotlivé roly? Ktorá AI pomáha? Ktoré údaje majú prednosť,
      v akom nástroji sú a kto smie čo urobiť? Kto preberá výsledok?
      Prijať aj „neviem“. Pri chýbajúcom postupe ponúknuť system-tvorba-postupu
      s vlastným potvrdením alebo zatiaľ iba karty. Nezakladať fiktívne postupy.
    branches:
      - { label: Návrh, target: potvrdenie }
  - id: potvrdenie
    type: decision
    title: Potvrdzujete záznamy a ich viditeľnosť?
    owner: Používateľ
    human: true
    detail: Ukázať návrh, presné cesty, zmeny väzieb, čo v manuáli uvidia ostatní a čo zostane otvorené. Pri nejasnom rozsahu počkať.
    branches:
      - { label: Potvrdzujem, target: ulozenie }
      - { label: Opraviť, target: priklad }
      - { label: Neuložiť, target: bez_zmeny }
  - id: ulozenie
    type: action
    title: Aktualizovať zdroje a obnoviť mapu
    owner: Asistent
    references: ["AI OS/Systém/Kontextová mapa.md", "AI OS/Systém/Model postupu.md"]
    detail: >-
      Znova prečítať pôvodné zdroje. Pri zmene od potvrdenia zastaviť.
      Uložiť iba schválené karty a väzby. Obnoviť dotknuté kópie a register mapy.
      Porovnať ID, skontrolovať duplicity, odkazy a zhodu. Zopakovať otázku na jeden dopad.
    outputs: ["Karty pri firme", "AI OS/Postupy/_mapa/register.js", "Aktualizované modely a ich kópie"]
    evidence: ["Potvrdené väzby sú dohľadateľné a nesúvisiace údaje zostali nezmenené"]
    on_failure: Zastaviť a uviesť presné súbory vrátane už vykonaných zmien. Nehlásiť úspech bez dôkazu.
    branches:
      - { label: Overiť, target: koniec }
  - id: koniec
    type: terminal
    title: Preveriť výsledok v manuáli
    owner: Asistent
    detail: Otvoriť alebo požiadať o obnovenie záložky Mapa firmy. Overiť vybranú rolu, zdroj a nadväznosti. Nedostupnú vizuálnu kontrolu priznať.
  - id: bez_zmeny
    type: terminal
    title: Návrh zostáva v rozhovore
    owner: Asistent
    detail: Nič neuložiť.
*/});
