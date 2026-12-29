CompanyOS.model("hodnotenie-automatizacie", function () {/*
schemaVersion: 1
process:
  id: hodnotenie-automatizacie
  title: Hodnotenie potenciálu automatizácie
  category: Riadenie firmy
  version: "1.0"
  updated: "2026-12-29"
  owner: Používateľ
  say: Čo by sme mali automatizovať ako prvé?
  trigger: Porovnanie postupov, prepočet prínosu alebo vyhodnotenie pilotu.
  input: Vybrané modely, kapacita, náklady, výnimky a riziká.
  output: Vysvetlené poradie, tri scenáre a odporúčanie s hranicami.
  description: Oddeliť potenciál postupu od pripravenosti, rizika a povinného rozhodovania človeka.
  start: podklady
nodes:
  - id: podklady
    type: action
    title: Zistiť chýbajúce údaje
    owner: Asistent
    inputs: ["Vybrané postupy a dostupné merania"]
    references: ["AI OS/Systém/Hodnotenie procesov.md"]
    detail: >-
      Najprv preveriť údaje v modeloch. Doplniť iba chýbajúce odpovede podľa metodiky.
      Pýtať sa po jednej otázke, „neviem“ ponechať ako neznáme. Odlišovať odhad a meranie.
      Pri spätnej kontrole zistiť skutočné časy, náklady a chyby za rovnaké obdobie.
    branches:
      - { label: Porovnať, target: hodnotenie }
  - id: hodnotenie
    type: action
    title: Porovnať hodnotu a riziká
    owner: Asistent
    detail: >-
      Použiť váhy a vzorce z metodiky. Ukázať rozklad skóre po kritériách, úrovne L0 až L3,
      čisté hodiny, hodnotu kapacity a návratnosť v troch scenároch. Pri medzerách uviesť
      chýbajúce vstupy. Zviditeľniť povinné kontroly, chýbajúce zastúpenie a riziká.
      Nepočítať dvakrát ten istý čas v nadväzujúcich postupoch. Odporučiť najviac tri pokusy
      s konkrétnym dôvodom, prípadne zostať pri ručnej práci.
    evidence: ["Každý odhad má zdroj alebo označenie predpokladu", "Skóre neprebíja ľudské schválenie"]
    on_failure: Pri rozpore výsledkov preveriť jednotky a platnosť vstupov pred odporúčaním.
    branches:
      - { label: Iba vyhodnotiť, target: sprava }
      - { label: Žiadosť o uloženie, target: suhlas }
  - id: suhlas
    type: decision
    title: Schvaľujete uloženie týchto údajov?
    human: true
    owner: Používateľ
    detail: Ukázať presné hodnoty a modely, zdroje a viditeľnosť údajov v manuáli. Schválenie výpočtu neoprávňuje spustiť automatizáciu.
    branches:
      - { label: Áno, target: zapis }
      - { label: Nie, target: sprava }
  - id: zapis
    type: action
    title: Uložiť vstupy hodnotenia
    owner: Asistent
    references: ["AI OS/Systém/Model postupu.md"]
    detail: Uložiť iba potvrdené vstupy do automation v danom modeli. Zachovať všetky kroky a schválenia, obnoviť kópiu a overiť prepočet v manuáli.
    outputs: ["Aktualizovaný model a jeho kópia"]
    evidence: ["Vstupy a výsledok zodpovedajú schválenej zmene"]
    on_failure: Uviesť rozdiel a neoverené údaje. Nepokračovať k realizácii.
    branches:
      - { label: Zhrnutie, target: sprava }
  - id: sprava
    type: terminal
    title: Odporúčanie pre vlastníka
    owner: Asistent
    detail: Uviesť čo sa oplatí skúsiť, čo musí zostať pod kontrolou človeka a kde chýba dôkaz. Oddeliť návrh od uložených zmien.
*/});
