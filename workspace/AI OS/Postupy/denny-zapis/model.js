CompanyOS.model("denny-zapis", function () {/*
schemaVersion: 1
process:
  id: denny-zapis
  title: Denný zápis
  category: Každodenná práca
  version: "1.2"
  updated: "2026-12-29"
  owner: Používateľ
  say: Zapíš dnešok.
  trigger: >-
    Používateľ povie „zapíš dnešok“, „končím“ alebo „to je na dnes“, alebo
    asistent na konci pracovného rozhovoru ponúkne zápis.
  input: Dnešný rozhovor, zmenené súbory v Práca a Pracovná tabuľa.
  output: Po potvrdení zápis v Denník/RRRR-MM-DD.md a ďalší krok na Pracovnej tabuli. Pri zrušení bez zmien.
  description: >-
    Na konci dňa vznikne heslovitý zápis, čomu sa človek venoval, čo sa rozhodlo
    a čo je ďalší krok. Po týždňoch z neho vidno, kam išiel čas a čo sa nehýbe.
  start: podklady
owners:
  - Používateľ
  - Asistent
notes:
  - Zápis je heslovitý, 3 až 5 odrážok. Nie je to denník pocitov ani zoznam úloh.
  - Existujúci zápis sa nikdy neprepisuje; ďalší rozhovor v ten istý deň pridá nový blok.
  - Do zápisu nepatria heslá, prístupové údaje ani citlivé údaje o klientoch.
  - Čo sa nedá overiť zo súborov alebo rozhovoru, asistent nevymýšľa; opýta sa.
nodes:
  - id: podklady
    type: action
    title: Zistiť, čo sa dnes robilo
    map_title: Čo sa dnes robilo
    owner: Asistent
    detail: >-
      Prejsť dnešný rozhovor, súbory v Práca a Znalosti zmenené dnes a Pracovnú
      tabuľu. Ak z nich nevidno, čomu sa človek venoval mimo rozhovoru, opýtať sa
      jednou otázkou: „Čo ešte ste dnes robili?“
    branches:
      - label: Pokračovať
        target: navrh
  - id: navrh
    type: action
    title: Navrhnúť zápis
    owner: Asistent
    detail: >-
      Navrhnúť 3 až 5 krátkych odrážok: čomu sa človek venoval, čo sa rozhodlo,
      čo je hotové a kde výsledok je. Na koniec jeden ďalší krok. Ukázať návrh
      v rozhovore, zatiaľ nič neukladať.
    branches:
      - label: Ukázať návrh
        target: potvrdenie
  - id: potvrdenie
    type: decision
    title: Sedí návrh?
    owner: Používateľ
    human: true
    detail: Počkať na potvrdenie, úpravu alebo zrušenie. Dovtedy nič nezapisovať ani nezakladať súbor.
    branches:
      - label: Áno
        target: datum
      - label: Zmeniť
        target: navrh
      - label: Zrušiť
        target: zrusene
  - id: zrusene
    type: terminal
    title: Návrh zrušený
    owner: Používateľ
    detail: Denník aj Pracovná tabuľa zostávajú bez zmeny.
  - id: datum
    type: decision
    title: Existuje už dnešný zápis?
    map_title: Dnešný zápis už existuje?
    owner: Asistent
    detail: >-
      Po potvrdení overiť dátum a pozrieť, či existuje súbor Denník/RRRR-MM-DD.md.
    branches:
      - label: Nie
        target: zalozenie
      - label: Áno
        target: ulozenie
  - id: zalozenie
    type: action
    title: Založiť dnešný súbor
    owner: Asistent
    detail: >-
      Vytvoriť Denník/RRRR-MM-DD.md s hlavičkou podľa AI OS/Systém/Metadáta.md
      (type daily) a nadpisom s dátumom.
    evidence:
      - Súbor má hlavičku a nadpis s dátumom
    branches:
      - label: Pokračovať
        target: ulozenie
  - id: ulozenie
    type: action
    title: Uložiť zápis a ďalší krok
    owner: Asistent
    detail: >-
      Potvrdený zápis pridať na koniec dnešného súboru ako nový blok s časom.
      Ďalší krok zapísať do časti Teraz na Pracovnej tabuli; hotové veci tam
      odškrtnúť.
    evidence:
      - Dnešný súbor obsahuje nový blok a starší obsah zostal
      - Pracovná tabuľa má ďalší krok
    branches:
      - label: Hotovo
        target: hotovo
  - id: hotovo
    type: terminal
    title: Deň je zapísaný
    owner: Používateľ
    detail: >-
      Asistent povie, kde zápis je. Zajtra v novom rozhovore na otázku „Kde som
      včera skončil?“ odpovie z denníka a tabule.
*/});
