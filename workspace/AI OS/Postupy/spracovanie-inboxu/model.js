CompanyOS.model("spracovanie-inboxu", function () {/*
schemaVersion: 1
process:
  id: spracovanie-inboxu
  title: Spracovanie inboxu
  category: Každodenná práca
  version: "1.2"
  updated: "2026-12-29"
  owner: Používateľ
  say: Spracuj inbox.
  trigger: >-
    Používateľ povie „spracuj inbox“ alebo vloží do Inboxu nový podklad a
    požiada o jeho spracovanie.
  input: Súbory v Inbox/ a ich posledný stav v Inbox/README.md.
  output: Spracované podklady s odkazmi na výsledky a osobitný prehľad odkladov s dôvodom a podmienkou návratu.
  description: >-
    Asistent rozlíši nové, odložené a spracované podklady. Výsledky prepojí
    so súvisiacimi dokumentmi a pripomenie, čo ešte čaká.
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
    title: Je čo spracovať?
    owner: Asistent
    detail: >-
      Porovnať súbory vrátane podpriečinkov (okrem Inbox/README.md) podľa cesty
      od Inboxu. Bez záznamu sú nové. V Inbox/README.md platí posledný záznam
      pre danú cestu. Skontrolovať aj staršie riadky v časti Spracované.
      Ak výsledok hovorí, že podklad zatiaľ zostal v Inboxe, považovať ho za odložený.
      Pri nejasnom stave, chýbajúcej podmienke alebo zhode názvov sa opýtať.
      Zaradiť nové súbory a odklady so splnenou podmienkou alebo na výslovný pokyn.
      Dokončené vynechať. Otvorené odklady uviesť v prehľade. Každú cestu riešiť najviac raz za beh.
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
      Pri každom vybranom podklade určiť, čo to je: zdroj na uchovanie,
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
      cenu. Aj pri výslovnej žiadosti o odklad prejsť na rozhodnutie používateľa.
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
        target: odklad
  - id: odklad
    type: action
    title: Odložiť podklad
    owner: Asistent
    detail: >-
      Dohodnúť dôvod a podmienku návratu (dátum alebo udalosť). Do časti
      Odložené v Inbox/README.md doplniť dátum, cestu, dôvod a podmienku.
      Označiť stav ako otvorený. Ak časť chýba, založiť ju. Pri zmene odkladu
      označiť predošlý ako nahradený. Pôvodný riadok aj súbor zachovať.
      Rovnaký odklad bez zmeny neduplikovať. Do Spracované nič nepridávať.
    evidence:
      - Odklad je dohľadateľný podľa cesty a má podmienku návratu
    branches:
      - label: Ďalší podklad
        target: nove
      - label: Koniec dávky
        target: hotovo
  - id: ulozenie
    type: action
    title: Uložiť dokument s hlavičkou
    map_title: Uložiť s hlavičkou
    owner: Asistent
    detail: >-
      Podľa AI OS/Systém/Ukladanie.md pri novom dokumente vybrať príslušnú
      šablónu a pri zmene karty obnoviť prehľad klientov a projektov.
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
      Záznam prepojiť podľa pravidiel pre zoznamy v Ukladaní. Odkazy písať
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
      Po overení výsledku pridať do sekcie Spracované v Inbox/README.md
      dátum, cestu od Inboxu a odkaz na výsledok. Prípadný otvorený odklad
      tejto cesty označiť ako vybavený s odkazom na výsledok. Zachovať históriu.
      Pri viacerých záznamoch v rovnaký deň má dokončenie prednosť pred starším odkladom.
    evidence:
      - Každý spracovaný podklad má v zozname riadok
    branches:
      - label: Ďalší podklad
        target: nove
      - label: Hotovo
        target: hotovo
  - id: hotovo
    type: terminal
    title: Prehľad spracovania Inboxu
    owner: Používateľ
    detail: >-
      Asistent povie, čo spracoval, kam to uložil, čo prepojil a ktoré podklady čakajú,
      prečo a kedy sa k nim vrátiť. Neoverené pomenuje ako neoverené.
  - id: prazdny
    type: terminal
    title: Nie je čo spracovať
    owner: Používateľ
    detail: Uviesť, že teraz nie je čo spracovať. Vypísať otvorené odklady, ich dôvody a podmienky návratu.
*/});
