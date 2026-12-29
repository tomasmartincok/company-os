CompanyOS.model("kontrola-second-brainu", function () {/*
schemaVersion: 1
process:
  id: kontrola-second-brainu
  title: Kontrola Second Brainu
  category: Údržba
  version: "1.1"
  updated: "2026-12-29"
  owner: Používateľ
  say: Skontroluj Second Brain.
  trigger: >-
    Používateľ povie „skontroluj Second Brain“. Asistent ju môže raz za týždeň
    ponúknuť jednou vetou.
  input: Celý pracovný priečinok.
  output: >-
    Správa so zoznamom nálezov a návrhom opráv. Opravy iba tie, ktoré
    používateľ schválil.
  description: >-
    Pravidelná kontrola poriadku, aby Second Brain zostal spoľahlivou pamäťou:
    úplné hlavičky, funkčné odkazy, žiadne duplicity ani protichodné údaje.
  start: prechod
owners:
  - Používateľ
  - Asistent
notes:
  - Kontrola iba číta. Pred schválením sa nič nemení.
  - Nič sa nemaže. Duplicitu asistent zlúči až po súhlase a starší dokument označí stavom archived.
  - Originály v Inboxe a v Znalosti/Zdroje sa nemenia.
  - Skryté priečinky, AI OS/Postupy/_citacka a AI OS/Manuál.html sa nekontrolujú ani neupravujú.
nodes:
  - id: prechod
    type: action
    title: Prejsť všetky poznámky
    map_title: Prejsť poznámky
    owner: Asistent
    detail: >-
      Prečítať všetky súbory .md v priečinku okrem skrytých priečinkov a
      AI OS/Postupy/_citacka. Nič nemeniť.
    branches:
      - label: Pokračovať
        target: hladanie
  - id: hladanie
    type: action
    title: Vyhľadať problémy
    owner: Asistent
    detail: >-
      Nájsť: súbory bez hlavičky alebo s neúplnou hlavičkou podľa
      AI OS/Systém/Metadáta.md; odkazy na neexistujúce súbory; dokumenty, na
      ktoré nič neodkazuje a nie sú v zozname README.md svojho priečinka;
      dva dokumenty o tej istej veci; protichodné údaje, napríklad iný termín
      alebo cenu v dvoch dokumentoch; súbory mimo štruktúry z AGENTS.md;
      nové podklady v Inboxe staršie ako 7 dní a odložené podklady, ktorým
      chýba podmienka návratu alebo už nastala. Stav vyhodnotiť podľa kroku
      nove v AI OS/Postupy/spracovanie-inboxu/model.yaml vrátane starších záznamov.
      Odklady iba uviesť v správe, nespracúvať ich počas kontroly.
    branches:
      - label: Pokračovať
        target: su_nalezy
  - id: su_nalezy
    type: decision
    title: Našli sa problémy?
    owner: Asistent
    detail: Rozhodnúť podľa výsledku hľadania.
    branches:
      - label: Áno
        target: sprava
      - label: Nie
        target: v_poriadku
  - id: sprava
    type: action
    title: Ukázať správu s návrhom opráv
    map_title: Správa a návrh opráv
    owner: Asistent
    detail: >-
      V rozhovore ukázať nálezy po skupinách. Pri každom súbor, čo je zle a
      návrh opravy. Pri protichodných údajoch uviesť oba zdroje a nevyberať
      za používateľa.
    evidence:
      - Každý nález má súbor a návrh opravy
    branches:
      - label: Ukázať
        target: schvalenie
  - id: schvalenie
    type: decision
    title: Ktoré opravy urobiť?
    map_title: Rozhodnete vy
    owner: Používateľ
    human: true
    detail: >-
      Používateľ schváli všetky opravy, vyberie niektoré alebo žiadnu. Pri
      protichodných údajoch povie, ktorý platí.
    branches:
      - label: Schválené opravy
        target: opravy
      - label: Žiadne
        target: hotovo
  - id: opravy
    type: action
    title: Urobiť schválené opravy
    owner: Asistent
    detail: >-
      Urobiť iba schválené opravy. Doplniť hlavičky, opraviť alebo odstrániť
      nefunkčné odkazy, doplniť zoznamy a odkazy „Súvisí s“, zlúčiť duplicity
      a starší dokument označiť stavom archived. Pri každom upravenom súbore
      zmeniť updated.
    evidence:
      - Opakovaná kontrola schválené nálezy už nenájde
    branches:
      - label: Hotovo
        target: hotovo
  - id: hotovo
    type: terminal
    title: Kontrola je hotová
    owner: Používateľ
    detail: >-
      Asistent povie, čo opravil, čo zostalo podľa rozhodnutia používateľa
      tak, ako je, a čo by stálo za zmenu pravidiel.
  - id: v_poriadku
    type: terminal
    title: Všetko je v poriadku
    owner: Používateľ
    detail: Asistent povie, že kontrola nenašla problém a koľko súborov prešla.
*/});
