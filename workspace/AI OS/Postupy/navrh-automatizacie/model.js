CompanyOS.model("navrh-automatizacie", function () {/*
schemaVersion: 1
process:
  id: navrh-automatizacie
  title: Sprievodca automatizáciou
  category: Riadenie firmy
  version: "1.0"
  updated: "2026-12-29"
  owner: Používateľ
  say: Navrhni skúšku automatizácie pre vybraný postup.
  trigger: Používateľ chce plán overenia jednej príležitosti.
  input: Jeden postup, výsledok hodnotenia a dostupné podklady.
  output: Návrh malého pilotu alebo zdôvodnené odporúčanie zostať pri ručnej práci.
  description: Vybrať najjednoduchšiu užitočnú zmenu a bezpečný spôsob merania.
  start: moznosti
notes:
  - Tento postup nič nepripája, neaktivuje, neodosiela ani nemení prístupy. Schválenie plánu povoľuje iba jeho uloženie.
nodes:
  - id: moznosti
    type: decision
    title: Má skúška zmysel?
    owner: Asistent
    references: ["AI OS/Systém/Hodnotenie procesov.md", "AI OS/Systém/Kontextová mapa.md"]
    detail: >-
      Overiť dôkaz problému, objem, vlastníka, riziko a náklady. Postupne zvážiť
      zjednodušenie, úpravu AI profilu, funkciu existujúceho nástroja, prepojenie systémov
      a individuálny vývoj. Zvoliť prvé dostačujúce riešenie. Pri chýbajúcich údajoch
      navrhnúť najskôr meranie, pri vysokej citlivosti iba anonymizovanú skúšku s človekom.
    branches:
      - { label: Vhodné na skúšku, target: navrh }
      - { label: Chýba dôkaz alebo prínos, target: rucne }
  - id: rucne
    type: terminal
    title: Zatiaľ ponechať ručne
    owner: Asistent
    detail: Vysvetliť prekážku, čo by mohlo zmeniť odporúčanie a kedy sa k tomu vrátiť.
  - id: navrh
    type: action
    title: Pripraviť skúšobný plán
    owner: Asistent
    references: ["AI OS/Systém/Šablóny/Automatizácia.md"]
    detail: >-
      Porovnať stav pred a po, potrebné aplikácie, chýbajúce zdroje, výnimky,
      riziká, schvaľovateľa a návrat k ručnej práci. Navrhnúť test na historických
      anonymizovaných prípadoch vrátane chybných vstupov. Určiť vlastníka, termín,
      počet prípadov, cieľ pre čas a kvalitu a podmienku zastavenia pri chybe.
      Každá neoprávnená operácia znamená neúspech.
    outputs: ["Plán v rozhovore"]
    evidence: ["Plán má merateľný cieľ, ľudskú kontrolu a bezpečný návrat"]
    on_failure: Pri chýbajúcom bezpečnom teste zastaviť a pomenovať prekážku.
    branches:
      - { label: Návrh v chate, target: koniec }
      - { label: Žiadosť o uloženie, target: suhlas }
  - id: suhlas
    type: decision
    title: Uložiť plán na navrhnuté miesto?
    owner: Používateľ
    human: true
    detail: Ukázať obsah a cieľovú cestu. Vyžiadať súhlas s uložením.
    branches:
      - { label: Áno, target: ulozenie }
      - { label: Nie, target: koniec }
  - id: ulozenie
    type: action
    title: Uložiť a overiť plán
    owner: Asistent
    detail: Doplniť alebo vytvoriť kartu pri firme v Automatizáciách, prepojiť ju s modelom a overiť odkaz. Nezapisovať skúšobné výsledky vopred.
    branches:
      - { label: Prejsť na záver, target: koniec }
  - id: koniec
    type: terminal
    title: Plán je pripravený na rozhodnutie
    owner: Používateľ
    detail: Rozlíšiť návrh a uložený plán. Reálne spustenie, integrácie a odoslania vyžadujú samostatné oprávnenie.
*/});
