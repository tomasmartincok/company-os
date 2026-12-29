CompanyOS.model("system-tvorba-zamestnanca", function () {/*
schemaVersion: 1
process:
  id: system-tvorba-zamestnanca
  title: Vytvorenie AI zamestnanca
  category: Nastavenie systému
  version: "1.7"
  updated: "2026-12-29"
  owner: Používateľ
  say: Chcem si vytvoriť AI zamestnanca pre …
  trigger: Používateľ chce AI zamestnanca pre konkrétnu oblasť alebo opakovanú úlohu.
  input: Oblasť, požadovaný výsledok a doplnené profily.
  output: >-
    AI OS/Tím/<id>/SKILL.md, adaptéry pre Claude Code a Codex, riadok v tabuľke
    tímu, zamestnanec v manuáli a stav skúšky v novom rozhovore (overené alebo čaká na overenie).
  description: >-
    Asistent z rozhovoru pripraví profil jedného zamestnanca s jednou jasnou
    zodpovednosťou. Profil hovorí, čo robí, podľa akých pravidiel, z čoho vychádza
    a kde rozhoduje človek. Zamestnanec sa dá zavolať príkazom, z ponuky aj ako
    subagent.
  start: zadanie
owners:
  - Používateľ
  - Asistent
notes:
  - Zamestnanec nedostáva automaticky žiadne prístupy ani právomoci.
  - Jeden zamestnanec má jednu hlavnú zodpovednosť. Ďalšie sa pridávajú neskôr.
  - Počas tvorby sa nič neposiela ani nepublikuje.
  - Zamestnanec je iba v AI OS/Tím/<id>/SKILL.md. Iný priečinok pre asistentov ani iný názov súboru nevzniká.
nodes:
  - id: zadanie
    type: action
    title: Ujasniť oblasť a výsledok
    owner: Asistent
    detail: >-
      Zistiť, pre akú oblasť má zamestnanec byť a aký jeden opakovaný výsledok má
      doručovať. Vychádzať z potvrdeného firemného kontextu.
    branches:
      - label: Pokračovať
        target: podobny
  - id: podobny
    type: decision
    title: Existuje už podobný profil?
    owner: Asistent
    detail: Pozrieť AI OS/Tím. Ak podobný zamestnanec existuje, nový nevzniká.
    branches:
      - label: Nie
        target: rozhovor
      - label: Áno
        target: uprava
  - id: uprava
    type: action
    title: Navrhnúť úpravu existujúceho profilu
    owner: Asistent
    detail: Ukázať existujúci profil a navrhnúť, čo doň doplniť namiesto nového zamestnanca.
    branches:
      - label: Doplniť profil
        target: navrh
  - id: rozhovor
    type: action
    title: Zistiť podrobnosti
    owner: Asistent
    detail: >-
      Pýtať sa na meno zamestnanca, zdroje, z ktorých vychádza, jeho schopnosti
      a pravidlá kvality, činnosti, ktoré má vedieť, nástroje, spôsob kontroly
      výsledku, miesto výstupov a hranice. Opýtať sa, či ho používateľ chce
      spúšťať aj ako samostatného subagenta a komu bude podliehať; spravidla
      hlavnému asistentovi. Vychádzať z podkladov v Inboxe a
      Znalostiach. Ako vzor ukázať copywriterku Ninu v AI OS/Tím/nina/SKILL.md.
      Ak už existuje postup, ktorý má zamestnanec vykonávať, odkázať naň v
      Činnostiach. Chýbajúce údaje nevymýšľať. Ak sa oblasť prekrýva s
      existujúcim zamestnancom, napríklad texty s Ninou, raz ponúknuť jeho
      rozšírenie. Ak používateľ chce samostatného zamestnanca, vytvoriť ho bez
      ďalšieho presviedčania a rozdeliť zodpovednosti tak, aby sa neprekrývali.
    branches:
      - label: Pripraviť návrh
        target: navrh
  - id: navrh
    type: action
    title: Pripraviť návrh profilu
    owner: Asistent
    detail: >-
      Ak používateľ priraďuje postup, overiť cestu k modelu aj prípadnú
      čakajúcu úlohu na Pracovnej tabuli. Zahrnúť odkaz do Činností aj pri
      úprave existujúceho profilu. Zostaviť návrh SKILL.md podľa
      AI OS/Systém/Šablóna zamestnanca.md, ukázať
      ho celý a povedať, akým príkazom sa bude zamestnanec volať.
    branches:
      - label: Ukázať návrh
        target: potvrdenie
  - id: potvrdenie
    type: decision
    title: Potvrdenie profilu
    owner: Používateľ
    human: true
    detail: Používateľ profil potvrdí alebo povie, čo zmeniť.
    branches:
      - label: Potvrdené
        target: vytvorenie
      - label: Zmeniť
        target: navrh
  - id: vytvorenie
    type: action
    title: Uložiť profil a zapísať do tímu
    owner: Asistent
    detail: >-
      Pri prevzatí postupu skontrolovať jeho odkaz v schválenom návrhu ešte
      pred zápisom. Uložiť AI OS/Tím/<id>/SKILL.md. Pridať alebo upraviť
      riadok v tabuľke Tím v AGENTS.md
      a v AI OS/Tím/README.md. Podľa časti Kópia pre manuál v
      AI OS/Systém/Adaptéry.md zapísať AI OS/Postupy/_tim/<id>.js a overiť, že ID je
      v AI OS/Postupy/_tim/register.js práve raz. Chýbajúce ID doplniť.
      Ak má zamestnanec prevziať postup z Pracovnej tabule, po overení odkazu
      v profile aj kópii označiť priradenie na tabuli ako vybavené.
      Skúška zavolania sa hodnotí zvlášť.
    evidence:
      - SKILL.md existuje a name je zhodné s názvom priečinka
      - Zamestnanec je v oboch prehľadoch tímu
      - Zamestnanec je v AI OS/Manuál.html v časti AI tím
    branches:
      - label: Vytvoriť adaptéry
        target: adaptery
  - id: adaptery
    type: action
    title: Vytvoriť adaptéry
    owner: Asistent
    detail: >-
      Podľa AI OS/Systém/Adaptéry.md zapísať adaptéry do .claude, .agents a pri
      povolenom delegovaní aj do .codex. Zapísané súbory prečítať a overiť, že
      neobsahujú zástupné hodnoty.
    evidence:
      - Overené adaptéry alebo zoznam chýbajúcich súborov pri zamietnutí zápisu
    branches:
      - label: Zapísané
        target: test
      - label: Aplikácia zápis nepovolila
        target: povolenie
  - id: povolenie
    type: action
    title: Požiadať o povolenie zápisu
    owner: Používateľ
    human: true
    detail: >-
      Claude Code chráni priečinok .claude a Codex priečinky .agents a .codex,
      preto aplikácia zvyčajne žiada povolenie. Povedať, ktoré súbory chýbajú,
      a požiadať používateľa, aby zápis schválil v aplikácii. Nič nepredstierať a nevytvárať náhradné skripty. Kým adaptér
      chýba, zamestnanec funguje cez oslovenie menom.
    branches:
      - label: Povolené
        target: adaptery
      - label: Teraz nie
        target: odklad
  - id: test
    type: decision
    title: Zavolanie v novom rozhovore
    map_title: Funguje zavolanie?
    owner: Používateľ
    human: true
    detail: >-
      Používateľ otvorí nový rozhovor v koreni priečinka, zavolá zamestnanca
      príkazom pre svoju aplikáciu (/id v Claude Code, $id alebo @meno v Codexe)
      a zadá malú skúšobnú úlohu. Overí, že odpoveď vychádza z profilu.
    branches:
      - label: Funguje
        target: zapis
      - label: Nefunguje
        target: oprava
      - label: Skúšku odložiť
        target: odklad
  - id: oprava
    type: action
    title: Zistiť, prečo sa nedá zavolať
    owner: Asistent
    detail: >-
      Skontrolovať, či je priečinok otvorený v koreni, či adaptéry existujú a
      majú správne ID, a či aplikácia nepotrebuje reštart. Opraviť adaptér, nie
      profil. Čo zostane neoverené, zapísať na Pracovnú tabuľu.
    branches:
      - label: Skúsiť znova
        target: test
      - label: Odložiť
        target: odklad
  - id: odklad
    type: action
    title: Zaznamenať chýbajúce overenie
    owner: Asistent
    detail: >-
      Na Pracovnej tabuli v časti „Čakáme na“ vytvoriť alebo aktualizovať jednu
      úlohu s odkazom na profil, dôvodom a ďalším krokom. Pri chýbajúcom
      povolení sa vrátiť ku kroku „Požiadať o povolenie zápisu“, po chybe
      k oprave adaptéra, inak ku skúške v novom rozhovore.
      Pri návrate použiť existujúci profil. Neoznačovať skúšku ako hotovú.
    evidence:
      - Na tabuli je otvorená úloha na overenie zavolania
    branches:
      - label: Čaká na skúšku
        target: caka
  - id: caka
    type: terminal
    title: Profil čaká na overenie
    owner: Používateľ
    detail: Uviesť, kde je profil, čo sa nepodarilo overiť a ako pokračovať.
  - id: zapis
    type: action
    title: Zapísať stav
    owner: Asistent
    detail: >-
      Po úspešnej skúške zapísať overený spôsob zavolania a aplikáciu na
      Pracovnú tabuľu. Uzavrieť prípadnú úlohu overenia pre tento spôsob.
      Ponúknuť denný zápis podľa postupu denny-zapis.
    evidence:
      - Používateľ potvrdil úspešnú skúšku v novom rozhovore
    branches:
      - label: Hotovo
        target: hotovo
  - id: hotovo
    type: terminal
    title: Zamestnanec je pripravený
    owner: Používateľ
    detail: >-
      Uviesť, kde je profil a ktoré zavolanie používateľ overil. Ak už má
      priradený postup, vyskúšať ho na druhom vstupe, inak ponúknuť prvý postup.
*/});
