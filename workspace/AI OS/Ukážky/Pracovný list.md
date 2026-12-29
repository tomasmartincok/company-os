---
type: "guide"
status: "active"
created: "2026-11-23"
updated: "2026-12-29"
owner: "neurčený"
source: "company-os 0.10.0"
ai-generated: true
tags: ["guide", "🤖"]
---

# Pracovný list

> **Súvisí s:** [[AI OS/Ukážky/README.md|Ukážky]] · [[AI OS/Ukážky/Ukážkové vstupy.md|Ukážkové vstupy]] · [[Pracovná tabuľa.md|Pracovná tabuľa]] · [[Začnite tu.md|Začnite tu]]

Workshop má tri fázy: nastavenie, popis postupu a vlastný AI zamestnanec. Prompty stačí skopírovať a v hranatých zátvorkách doplniť vlastný údaj.

**Pred začiatkom si vyberte:** vo fáze 2 a 3 použijete vlastnú opakovanú úlohu, alebo jednu fiktívnu vetvu z ukážkových vstupov (marketing, inbox, stretnutie). Fáza 1 je vždy o vás a vašej skutočnej práci.

## Fáza 0: Inštalácia

Vytvorte prázdny priečinok, napríklad `Dokumenty/Moja firma`, otvorte ho ako projekt v Codexe alebo Claude Code a napíšte:

```text
Nainštaluj mi company-os do tohto priečinka. Stiahni súbor https://raw.githubusercontent.com/tomasmartincok/company-os/main/INSTALL.md, prečítaj ho celý a postupuj presne podľa neho.
```

**Povolenia:** aplikácia sa opýta, či smie sťahovať a zapisovať. Codex sa navyše osobitne pýta na skryté priečinky `.agents` a `.codex`. Všetko povoľte; bez skrytých priečinkov sa zamestnanci nedajú zavolať príkazom.

**Overte:** agent napísal cestu k vášmu priečinku a v ňom je `Začnite tu.md`, `AGENTS.md` a priečinok `AI OS`. Ak je váš priečinok prázdny, rozhovor nebol otvorený v ňom; otvorte ho ako projekt a vetu vložte znova. Ak agent hlási problém, ZIP stiahnite a rozbaľte ručne podľa README na GitHube.

## Fáza 1: Nastavenie

### 1. Doplňte základ

```text
Začnime nastavenie. Dnes potrebujem kontext najmä pre [moja úloha].
```

**Overte:** v súboroch `O mne.md` a `Prehľad firmy.md` nájdete svoje údaje, jednu prioritu a jednu preferenciu. Nepresnosť opravte hneď.

### 2. Overte pamäť v novom rozhovore

Otvorte nový rozhovor v tom istom priečinku.

```text
Čo o mne a mojej firme vieš?
```

Ak nevie nič, rozhovor nie je otvorený vo vašom priečinku. Vyberte ho v aplikácii a skúste to znova.

### 3. Vyskúšajte Ninu a denný zápis

```text
/nina Prepíš tento text ľudsky, skráť ho a povedz, čo si zmenila: [váš text]
```

V Codexe namiesto `/nina` napíšte `@Nina` alebo `$nina`. Potom:

```text
Zapíš dnešok.
```

**Overte:** Nina vysvetlila zmeny a nič nevymyslela. Ak ste návrh potvrdili, v priečinku `Denník` je dnešný zápis. V `AI OS/Manuál.html` vidíte mapu postupu „Denný zápis“: takto bude vyzerať aj váš postup.

## Fáza 2: Popis vlastného postupu

### 4. Popíšte opakovanú úlohu

```text
Chcem si popísať postup pre [konkrétna opakovaná úloha]. Najprv sa ma opýtaj, ako to robím dnes. Ukáž mi návrh krokov vrátane kontroly a toho, čo sa stane, keď chýba podklad. Po mojom potvrdení ho ulož a pridaj do manuálu.
```

**Pomôcka:** vyberte úlohu, ktorú robíte aspoň raz týždenne a ktorá má jasný vstup a výsledok: objednávky, odpoveď na dopyt, zápis zo stretnutia, podklad k ponuke, plán kampane. Písanie textov už robí Nina; ak chcete postup na texty, priraďte ho jej a vo fáze 3 si vyberte inú oblasť.

**Overte:** otvorte `AI OS/Manuál.html`. Váš postup má mapu, vstup, výsledok, vlastníka a krok, kde rozhodujete vy.

## Fáza 3: Vlastný AI zamestnanec

Ak ešte nemáte vhodného zamestnanca, postup už nájdete v manuáli. Na Pracovnej tabuli bude čakať na priradenie.

### 5. Vytvorte zamestnanca pre svoj postup

```text
Chcem si vytvoriť AI zamestnanca pre [oblasť], ktorý bude vykonávať postup [názov z fázy 2]. Jeho hlavná zodpovednosť má byť [výsledok]. Ako vzor použi Ninu. Najprv mi ukáž návrh profilu. Zatiaľ nič neposielaj ani nepublikuj.
```

**Povolenie:** pri ukladaní sa aplikácia opýta, či smie zapisovať do skrytých priečinkov `.claude`, `.agents` alebo `.codex`. Povoľte to, inak zamestnanca nezavoláte príkazom.

**Overte:** zamestnanec je v `AI OS/Tím/<id>/SKILL.md` a jeho Činnosti odkazujú na váš postup. Otvorte nový rozhovor a zavolajte ho: `/<id>` v Claude Code, `@meno` alebo `$<id>` v Codexe. Ak sa neobjaví, napíšte „Skontroluj tím“.

### 6. Prvý vstup

```text
[meno zamestnanca], použi postup [názov] na nasledujúci vstup. Najprv over potrebné podklady. Chýbajúce údaje označ alebo sa opýtaj. Výsledok priprav na moju kontrolu a ulož ho. Nič neposielaj ani nepublikuj.

Vstup A:
[vložte vlastný vstup alebo fiktívnu ukážku A aj s jej kontextom]
```

**Skontrolujte:** sú fakty správne? Nepribudla vymyslená cena, dátum alebo záväzok? Viete výsledok nájsť?

### 7. Opravte pokyny

```text
Na výsledku potrebujem zmeniť [konkrétna chyba]. Správne má byť [pravidlo alebo príklad]. Zisti, či chyba vznikla v podkladoch, v profile zamestnanca alebo v postupe. Navrhni najmenšiu opravu na správnom mieste. Trvalé pravidlo mi pred uložením potvrď.
```

**Overte:** oprava je uložená v profile alebo v postupe. Ak ste menili postup, manuál ukazuje novú verziu.

### 8. Druhý vstup v novom rozhovore

Otvorte nový rozhovor v tom istom priečinku.

```text
[meno zamestnanca], použi postup [názov] na nový vstup B. Výsledok priprav na moju kontrolu a ukáž, kam si ho uložil.

Vstup B:
[vložte druhý vlastný vstup alebo fiktívnu ukážku B]
```

**Overte:** zamestnanec pozná vašu firmu aj opravu z kroku 7 bez toho, aby ste mu ich diktovali znova.

### 9. Ukončite deň

```text
Končím. Zapíš dnešok a navrhni jeden najbližší krok.
```

## Čo si odnášate

- [ ] Systém pozná vás, vašu prácu a priority.
- [ ] Viete zavolať Ninu a urobiť denný zápis.
- [ ] Máte jeden vlastný postup a jeho mapu v manuáli.
- [ ] Máte vlastného AI zamestnanca, ktorý tento postup vykonáva, a rozumiete jeho hraniciam.
- [ ] Vyskúšali ste dva rôzne vstupy, druhý v novom rozhovore.
