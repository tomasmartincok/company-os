CompanyOS.model("spracovanie-inboxu", function () {/*
schemaVersion: 1
process:
  id: spracovanie-inboxu
  title: Spracovanie inboxu
  category: Každodenná práca
  version: "1.0"
  updated: "2026-12-04"
  owner: Používateľ
  say: Spracuj inbox.
  trigger: >-
    Používateľ povie „spracuj inbox“ alebo vloží do Inboxu nový podklad a
    požiada o jeho spracovanie.
  input: Nové súbory v Inbox/, ktoré ešte nie sú v zozname Spracované v Inbox/README.md.
  output: >-
    Každý podklad je zaradený, má dokument s hlavičkou a odkazmi na súvisiace
    súbory a riadok v zozname Spracované. Originál zostáva v Inboxe.
  description: >-
    Second Brain si sám vedie prepojenú wiki. Nový podklad nezostane ležať v
    Inboxe: asistent ho zaradí, doplní metadáta a prepojí s tým, čo už v
    priečinku je.
  start: nove
owners:
  - Používateľ
  - Asistent
notes:
  - Originál v Inboxe sa nikdy nemení ani nemaže. Do Znalosti/Zdroje ide jeho kópia.
  - Ak k tej istej veci už dokument existuje, asistent ho doplní a druhý nevytvára.
  - Existujúci fakt, rozhodnutie alebo cenu asistent nemení bez súhlasu používateľa.
  - Heslá, prístupové údaje a citlivé čísla sa do poznámok neprepisujú.
  - Čo sa z podkladu nedá zistiť, asistent nevymýšľa; označí to ako neznáme.
nodes:
  - id: nove
    type: decision
    title: Je v Inboxe niečo nové?
    owner: Asistent
    detail: >-
      Prečítať zoznam súborov v Inbox/ okrem README.md a porovnať ho so
      zoznamom Spracované v Inbox/README.md. Nové sú tie, ktoré v zozname nie sú.
    branches:
      - label: Áno
        target: zaradenie
      - label: Nie
        target: prazdny
  - id: zaradenie
    type: action
    title: Zistiť, čo to je a kam to patrí
    map_title: Čo to je a kam patrí
    owner: Asistent
    detail: >-
      Každý nový podklad prečítať a určiť, čo to je: zdroj na uchovanie,
      poznatok, nápad, úloha alebo vec ku klientovi či projektu. Miesto určiť
      podľa tabuľky v AGENTS.md a AI OS/Systém/Ukladanie.md. Vyhľadať, či k tej
      istej veci už existuje dokument.
    branches:
      - label: Pokračovať
        target: jasne
  - id: jasne
    type: decision
    title: Je zaradenie jasné?
    owner: Asistent
    detail: >-
      Nejasné je, keď podklad môže patriť na viac miest, keď chýba klient alebo
      projekt, alebo keď by spracovanie zmenilo existujúci fakt, rozhodnutie či
      cenu.
    branches:
      - label: Áno
        target: ulozenie
      - label: Nie
        target: rozhodnutie
  - id: rozhodnutie
    type: decision
    title: Kam podklad patrí?
    map_title: Rozhodnete vy
    owner: Používateľ
    human: true
    detail: >-
      Asistent ukáže podklad, svoj návrh miesta a čo by sa zmenilo. Používateľ
      rozhodne, kam patrí, alebo povie, že má zatiaľ zostať v Inboxe.
    branches:
      - label: Rozhodnuté
        target: ulozenie
      - label: Nechať v Inboxe
        target: zaznam
  - id: ulozenie
    type: action
    title: Uložiť dokument s hlavičkou
    map_title: Uložiť s hlavičkou
    owner: Asistent
    detail: >-
      Zdroj skopírovať do Znalosti/Zdroje. Zhrnutie alebo záver uložiť do
      Znalosti/Poznatky s poliami sources a certainty. Výstup ku klientovi alebo
      projektu uložiť do jeho priečinka v Práca; úlohu zapísať na Pracovnú
      tabuľu. Nový dokument dostane hlavičku podľa AI OS/Systém/Metadáta.md, v
      poli source názov súboru z Inboxu. Existujúci dokument iba doplniť a
      zmeniť jeho updated.
    evidence:
      - Dokument má úplnú hlavičku a source odkazuje na podklad
    branches:
      - label: Pokračovať
        target: prepojenie
  - id: prepojenie
    type: action
    title: Prepojiť so súvisiacimi súbormi
    map_title: Prepojiť
    owner: Asistent
    detail: >-
      Pod nadpis doplniť riadok „Súvisí s“ s najviac piatimi odkazmi na
      existujúce súvisiace dokumenty. V tých dokumentoch doplniť spätný odkaz.
      Nový dokument pripísať do zoznamu v README.md jeho priečinka. Odkazy písať
      s celou cestou podľa AI OS/Systém/Ukladanie.md.
    evidence:
      - Každý odkaz vedie na existujúci súbor
      - Súvisiace dokumenty odkazujú späť
    branches:
      - label: Pokračovať
        target: zaznam
  - id: zaznam
    type: action
    title: Zapísať do zoznamu Spracované
    map_title: Zapísať do zoznamu
    owner: Asistent
    detail: >-
      Do zoznamu Spracované v Inbox/README.md pripísať riadok: dátum, názov
      súboru a kam išiel výsledok, alebo že podklad zostáva v Inboxe a prečo.
    evidence:
      - Každý spracovaný podklad má v zozname riadok
    branches:
      - label: Ďalší podklad
        target: nove
      - label: Hotovo
        target: hotovo
  - id: hotovo
    type: terminal
    title: Inbox je spracovaný
    owner: Používateľ
    detail: >-
      Asistent povie, čo spracoval, kam to uložil, čo prepojil a čo nechal v
      Inboxe. Neoverené pomenuje ako neoverené.
  - id: prazdny
    type: terminal
    title: Nie je čo spracovať
    owner: Používateľ
    detail: Asistent povie, že v Inboxe nie je nič nové.
*/});
