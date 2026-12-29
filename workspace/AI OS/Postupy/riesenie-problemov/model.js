CompanyOS.model("riesenie-problemov", function () {/*
schemaVersion: 1
process:
  id: riesenie-problemov
  title: Keď niečo nefunguje
  category: Údržba
  version: "1.0"
  updated: "2026-12-29"
  owner: Používateľ
  say: Nefunguje mi Nina. Zisti prečo.
  trigger: Chýba kontext, dokument, zamestnanec, manuál, miesto uloženia alebo pokračovanie.
  input: Čo používateľ skúšal, v ktorej aplikácii a čo sa stalo.
  output: Zistená príčina alebo hranica overenia, jeden ďalší krok a výsledok prípadnej skúšky.
  description: Najprv overiť priečinok a príslušné súbory. Každú opravu odsúhlasí používateľ.
  start: koren
notes:
  - Nežiadať heslá. Neobchádzať oprávnenia, neinštalovať nástroje ani neprepisovať používateľské údaje.
  - Pri žiadosti iba o čítanie skončiť po diagnostike. Ak chýbajú podklady, nič neobnovovať naslepo.
nodes:
  - id: koren
    type: decision
    title: Sme v správnej firme?
    owner: Asistent
    detail: >-
      Overiť názov a cestu otvoreného priečinka, AGENTS.md, O mne.md a AI OS/Tím/.
      Ak nie je jasné, či ide o správnu firmu, neskenovať iné priečinky.
    branches:
      - { label: Áno, target: vyber }
      - { label: Neisté alebo mimo firmy, target: otvorenie }
  - id: otvorenie
    type: terminal
    title: Otvoriť správny priečinok
    owner: Používateľ
    detail: >-
      Požiadať o otvorenie priečinka s dokumentom Začnite tu.md ako projektu.
      V novom rozhovore skúsiť „Otestuj Second Brain bez zápisu.“ Nezakladať druhú firmu.
  - id: vyber
    type: decision
    title: Čo nefunguje?
    owner: Asistent
    detail: Podľa opisu vybrať jednu vetvu. Ak chyba nie je jasná, vypýtať iba presné hlásenie bez osobných údajov.
    branches:
      - { label: Pamäť alebo pokračovanie, target: pamat }
      - { label: Dokument alebo ukladanie, target: dokument }
      - { label: Zamestnanec alebo príkaz, target: tim }
      - { label: Manuál alebo mapa, target: manual }
  - id: pamat
    type: action
    title: Overiť uložený stav
    owner: Asistent
    references: ["AI OS/Systém/Pokračovanie.md"]
    detail: Overiť, či sú profily vyplnené. Pri rozpracovanej úlohe preveriť tabuľu, odkaz a posledný overený krok. Nevykonávať samotnú úlohu.
    branches:
      - { label: Zhrnúť, target: zaver }
  - id: dokument
    type: action
    title: Overiť cestu k dokumentu
    owner: Asistent
    references: ["AI OS/Systém/Ukladanie.md"]
    detail: >-
      Porovnať názov, zoznam, cieľ odkazu, priečinok subjektu a stav v Inboxe.
      Pri ukladaní navrhnúť konkrétnu cestu, skontrolovať dostupnosť a kolíziu bez skúšobného zápisu.
      Chýbajúcu synchronizáciu alebo oprávnenie označiť ako hypotézu, kým sa nepotvrdí.
    branches:
      - { label: Zhrnúť, target: zaver }
  - id: tim
    type: action
    title: Skontrolovať profil a adaptéry
    owner: Asistent
    references: ["AI OS/Systém/Adaptéry.md"]
    detail: >-
      Porovnať ID v AGENTS.md, profile, adaptéri pre danú aplikáciu a registri manuálu.
      Rozlíšiť profil, príkaz a samostatného pomocníka. Overiť iba viditeľné oprávnenia.
      Ak je profil čitateľný, ponúknuť prácu priamo podľa neho. Pri chýbajúcom
      príkaze s platným adaptérom odporučiť nový chat, potom reštart aplikácie.
    branches:
      - { label: Zhrnúť, target: zaver }
  - id: manual
    type: action
    title: Porovnať manuál so zdrojom
    owner: Asistent
    references: ["AI OS/Systém/Model postupu.md", "AI OS/Systém/Adaptéry.md"]
    detail: >-
      Overiť AI OS/Manuál.html, súbory čítačky, register, model.yaml a zhodu model.js,
      pri tíme aj profil a jeho kópiu. Vyžiadať presnú chybu stránky, ak ju nevidno.
      Neodvodzovať originál z neoverenej kópie.
    branches:
      - { label: Zhrnúť, target: zaver }
  - id: zaver
    type: decision
    title: Je potrebná konkrétna lokálna oprava?
    owner: Asistent
    detail: Uviesť overené fakty, neistotu, cestu a jeden ďalší krok. Pri režime iba na čítanie, chýbajúcom dôkaze alebo potrebe zásahu používateľa skončiť správou.
    branches:
      - { label: Áno, target: suhlas }
      - { label: Iba správa, target: sprava }
  - id: suhlas
    type: decision
    title: Schvaľujete uvedenú zmenu?
    owner: Používateľ
    human: true
    detail: Predložiť presný súbor a rozdiel. Počkať na súhlas s konkrétnou opravou.
    branches:
      - { label: Áno, target: oprava }
      - { label: Nie, target: sprava }
  - id: oprava
    type: action
    title: Vykonať a overiť schválenú opravu
    owner: Asistent
    inputs: ["Potvrdený rozdiel a overený pôvodný súbor"]
    detail: >-
      Znova overiť zdroj. Opraviť iba schválený odkaz, adaptér alebo odvodenú kópiu
      podľa príslušného návodu. Pri zmene zdroja, odmietnutí prístupu alebo konflikte zastaviť.
      Zopakovať pôvodnú kontrolu. Používateľ overí príkaz v novom chate alebo obnoví manuál.
    outputs: ["Overená oprava alebo presný popis prekážky"]
    evidence: ["Pôvodná kontrola prešla alebo je označená ako neoverená"]
    on_failure: Nepokračovať ďalšími zásahmi. Uviesť posledný bezpečný krok.
    branches:
      - { label: Zhrnúť, target: sprava }
  - id: sprava
    type: terminal
    title: Výsledok kontroly
    owner: Asistent
    detail: Uviesť čo sa preverilo, čo sa zmenilo, čo ostáva neoverené a ako to používateľ vyskúša.
*/});
