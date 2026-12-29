CompanyOS.model("system-tvorba-postupu", function () {/*
schemaVersion: 1
process:
  id: system-tvorba-postupu
  title: Vytvorenie pracovného postupu
  category: Nastavenie systému
  version: "1.4"
  updated: "2026-12-29"
  owner: Používateľ
  say: Chcem si popísať postup pre …
  trigger: Používateľ chce opísať opakovanú úlohu pre zamestnanca alebo upraviť existujúci postup.
  input: Zamestnanec, konkrétna opakovaná úloha a jej podklady.
  output: Model postupu, jeho mapa v manuáli a odkaz v profile zamestnanca.
  description: >-
    Z rozhovoru vznikne jeden model postupu. Z neho číta zamestnanec pri práci
    aj manuál pri zobrazení, takže text a mapa sa nemôžu rozísť.
  start: rozhovor
owners:
  - Používateľ
  - Asistent
notes:
  - Postup sa mení iba v súbore model.yaml. Druhá ručne písaná verzia nevzniká.
  - Ak chýbajú ceny alebo iné dôležité údaje, asistent sa opýta.
  - Fiktívne údaje z ukážok sa do skutočného postupu neprenášajú.
nodes:
  - id: rozhovor
    type: action
    title: Zistiť, ako úloha prebieha
    map_title: Rozhovor o úlohe
    owner: Asistent
    detail: >-
      Vychádzať z jedného príkladu. Zistiť, čo sa dodá, čo má vzniknúť a ako
      človek spozná správny výsledok. Pýtať sa iba na chýbajúce údaje. Ak zatiaľ
      chýba špecialista, návrh vedie hlavný asistent. Zachovať všetky schvaľovania.
      Pri nejasnom rozhodovaní sa najprv opýtať, kedy sa mení ďalší krok.
    branches:
      - label: Pokračovať
        target: rozsah
  - id: rozsah
    type: decision
    title: Stačí jedna cesta k výsledku?
    owner: Asistent
    detail: >-
      Bežná kontrola, doplnenie podkladu a súhlas s výsledkom stačia aj v jednoduchom
      postupe. Viac ciest, výnimky alebo viacerí rozhodovatelia vyžadujú pokročilý postup.
    branches:
      - label: Jedna cesta
        target: jednoduchy
      - label: Viac ciest
        target: pokrocily
  - id: jednoduchy
    type: action
    title: Jednoduchý postup
    owner: Asistent
    detail: >-
      Z príkladu navrhnúť najkratšiu cestu. Skontrolovať vstup, pripraviť výsledok,
      overiť ho a predložiť človeku. Pri neúplnom vstupe zastaviť a vypýtať si iba
      chýbajúci údaj. Stačí jedna skupina otázok, ak sú odpovede jasné.
    branches:
      - label: Návrh
        target: navrh
  - id: pokrocily
    type: action
    title: Pokročilý postup
    owner: Asistent
    detail: >-
      Na dvoch odlišných prípadoch zistiť podmienku každej vetvy, vlastníka,
      výnimky, potrebné schválenia a spôsob kontroly. Pre každú vetvu ukázať,
      kde sa práca skončí alebo vráti na opravu.
    branches:
      - label: Návrh
        target: navrh
  - id: navrh
    type: action
    title: Ukázať kroky a kontrolu
    owner: Asistent
    detail: >-
      Ukázať vstup, kroky, výstup a overiteľnú kontrolu výsledku. Zahrnúť vetvu
      pre chýbajúci podklad, aspoň jedno rozhodnutie človeka a dôkaz úspechu.
      Uviesť odkazy na platné zdroje údajov a navrhnúť kategóriu v manuáli.
    branches:
      - label: Ukázať návrh
        target: potvrdenie
  - id: potvrdenie
    type: decision
    title: Potvrdenie návrhu
    owner: Používateľ
    human: true
    detail: Používateľ návrh potvrdí alebo povie, čo zmeniť.
    branches:
      - label: Potvrdené
        target: ulozenie
      - label: Zmeniť
        target: rozhovor
  - id: ulozenie
    type: action
    title: Uložiť model a obnoviť manuál
    owner: Asistent
    detail: >-
      Postupovať podľa AI OS/Systém/Model postupu.md: uložiť model.yaml, vytvoriť
      jeho presnú kópiu model.js a nový postup pridať do registra.
    evidence:
      - Kópia je zhodná s modelom
      - Postup je v registri
    branches:
      - label: Otvoriť manuál
        target: manual
  - id: manual
    type: decision
    title: Zobrazí sa postup v manuáli?
    owner: Používateľ
    human: true
    detail: >-
      Používateľ otvorí alebo obnoví AI OS/Manuál.html a pozrie si mapu. Ak manuál
      ukáže chybu, prečíta ju asistentovi.
    branches:
      - label: Áno
        target: prepojenie
      - label: Manuál ukazuje chybu
        target: ulozenie
  - id: prepojenie
    type: action
    title: Prepojiť postup so zamestnancom
    owner: Asistent
    detail: >-
      Do profilu zodpovedného zamestnanca doplniť odkaz na model postupu a obnoviť
      kópiu profilu v manuáli podľa AI OS/Systém/Adaptéry.md. Aktualizovať Pracovnú
      tabuľu a ponúknuť denný zápis podľa postupu denny-zapis.
    evidence:
      - Profil zamestnanca odkazuje na postup
    branches:
      - label: Hotovo
        target: hotovo
  - id: hotovo
    type: terminal
    title: Postup pripravený na skúšku
    owner: Používateľ
    detail: >-
      Nasleduje skúška na dvoch rôznych vstupoch; druhý v novom rozhovore, aby sa
      ukázalo, že postup funguje aj bez pamäte predchádzajúceho rozhovoru.
*/});
