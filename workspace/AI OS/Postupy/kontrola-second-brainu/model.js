CompanyOS.model("kontrola-second-brainu", function () {/*
schemaVersion: 1
process:
  id: kontrola-second-brainu
  title: Kontrola Second Brainu
  category: Údržba
  version: "1.2"
  updated: "2026-12-29"
  owner: Používateľ
  say: Skontroluj Second Brain.
  trigger: >-
    Používateľ povie „skontroluj Second Brain“. Asistent ju môže raz za týždeň
    ponúknuť jednou vetou.
  input: Zvolený rozsah, zoznam súborov a pri rýchlej kontrole čas poslednej kontroly alebo obdobie.
  output: >-
    Správa so zoznamom nálezov a návrhom opráv. Opravy iba tie, ktoré
    používateľ schválil.
  description: >-
    Pravidelná kontrola poriadku, aby Second Brain zostal spoľahlivou pamäťou:
    úplné hlavičky, funkčné odkazy, žiadne duplicity ani protichodné údaje.
  start: rozsah
owners:
  - Používateľ
  - Asistent
notes:
  - Kontrola iba číta. Pred schválením sa nič nemení. Pri požiadavke bez zápisu skončiť po správe vrátane nálezov.
  - Nič sa nemaže. Duplicitu asistent zlúči až po súhlase a starší dokument označí stavom archived.
  - Originály v Inboxe a v Znalosti/Zdroje sa nemenia.
  - Vynechať symbolické odkazy a nedostupné miesta. Nahlásiť medzery. Vzory a ukážky neslúžia ako firemné fakty.
  - Skryté priečinky, AI OS/Postupy/_citacka a AI OS/Manuál.html sa nekontrolujú ani neupravujú.
nodes:
  - id: rozsah
    type: decision
    title: Čo chcete skontrolovať?
    owner: Asistent
    detail: >-
      Rešpektovať zadaný rozsah. Bez spresnenia začať rýchlou kontrolou a uviesť jej hranice.
      Pri nejednoznačnom klientovi alebo projekte sa najprv opýtať.
    branches:
      - { label: Rýchla kontrola, target: rychla }
      - { label: Jedna oblasť, target: oblast }
      - { label: Úplná kontrola, target: prechod }
  - id: rychla
    type: action
    title: Vybrať zmeny a otvorené úlohy
    owner: Asistent
    references: ["Inbox/README.md", "Pracovná tabuľa.md"]
    detail: >-
      Zo zoznamu ciest a časov vytvorenia alebo úpravy vybrať nové a zmenené poznámky
      od poslednej doloženej kontroly rovnakého rozsahu vrátane hraničného času.
      Ak chýba, použiť posledných sedem dní a uviesť to. Rešpektovať výslovne zadané obdobie.
      Zahrnúť aj Inbox/README.md, Pracovná tabuľa.md, otvorené odklady a odkazy otvorených úloh.
      Ostatné dokumenty nečítať. Pri podozrení na zachované dátumy importu alebo chýbajúcich
      časoch priznať obmedzenie a ponúknuť úplnú kontrolu.
    outputs: ["Výber súborov a obdobie v rozhovore"]
    evidence: ["Pri každom vybranom súbore je známe, prečo do kontroly patrí"]
    on_failure: Ak nemožno spoľahlivo vybrať zmeny, uviesť dostupnú časť a chýbajúce podklady.
    branches:
      - { label: Skontrolovať výber, target: hladanie }
  - id: oblast
    type: action
    title: Skontrolovať vybranú oblasť
    owner: Asistent
    detail: >-
      Vybrať len zadaného klienta, projekt, zamestnanca alebo priečinok. Overiť jeho
      kartu, záznamy, vnútorné odkazy a príslušné modely alebo adaptéry podľa potreby.
      Pri odkazoch von overiť len existenciu cieľa v rámci firmy, nečítať obsah iných subjektov.
      Pri profile overiť iba povolené súbory, chýbajúce adaptéry uviesť ako neoverené.
    branches:
      - { label: Skontrolovať oblasť, target: hladanie }
  - id: prechod
    type: action
    title: Rozdeliť úplnú kontrolu na dávky
    owner: Asistent
    detail: >-
      Inventarizovať dostupné poznámky podľa priečinkov. Prechádzať ich po dávkach
      najviac 25 súborov, pri veľkých súboroch po častiach. Po každej dávke vykonať
      hľadanie problémov a ponechať stručné nálezy s cestami. Porovnať vzájomné odkazy
      a rozpory naprieč dávkami. Pri prerušení uviesť poslednú dokončenú dávku a zvyšok.
    branches:
      - { label: Skontrolovať dávky, target: hladanie }
  - id: hladanie
    type: action
    title: Vyhľadať problémy
    owner: Asistent
    detail: >-
      V zvolenom rozsahu vyhľadať otvorené projekty bez ďalšieho kroku, rozdiel
      medzi kartou a prehľadom a poznámky bez úplnej hlavičky podľa
      AI OS/Systém/Metadáta.md; odkazy na neexistujúce súbory; dokumenty, na
      ktoré nič neodkazuje a nie sú v zozname README.md svojho priečinka;
      dva dokumenty o tej istej veci; protichodné údaje, napríklad iný termín
      alebo cenu v dvoch dokumentoch; súbory mimo štruktúry z AGENTS.md;
      ak je Inbox v rozsahu, nové podklady v Inboxe staršie ako 7 dní a odložené podklady, ktorým
      chýba podmienka návratu alebo už nastala. Stav vyhodnotiť podľa kroku
      nove v AI OS/Postupy/spracovanie-inboxu/model.yaml vrátane starších záznamov.
      Odklady iba uviesť v správe, nespracúvať ich počas kontroly. Bez úplného
      prechodu nevyhlasovať dokument za osamotený ani firmu za bezchybnú.
      Hlavičku nevyžadovať pri AGENTS.md, CLAUDE.md ani pôvodných podkladoch.
      Profily overiť podľa ich vlastnej schémy, šablóny nezaradiť do zoznamu klientov ani projektov.
      V správe vždy uviesť režim, obdobie alebo oblasť, počet prečítaných súborov,
      preskočené miesta a zostávajúci rozsah. Neoverené označiť aj pri nulovom náleze.
    branches:
      - label: Pokračovať
        target: su_nalezy
  - id: su_nalezy
    type: decision
    title: Našli sa problémy?
    owner: Asistent
    detail: Pri problémoch alebo neoverenom rozsahu zostaviť správu, inak ukončiť kontrolu.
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
      - label: Len čítanie
        target: hotovo
      - label: Rozhodnúť o opravách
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
    title: Vo výbere sa nenašiel problém
    owner: Používateľ
    detail: Uviesť režim, rozsah, počet prečítaných súborov a vynechané miesta. Bez dostupných súborov označiť výsledok ako neoverený.
*/});
