---
type: "guide"
status: "active"
created: "2026-11-23"
updated: "2026-11-30"
owner: "neurčený"
source: "company-os 0.4.0"
ai-generated: true
tags: ["guide", "🤖"]
---

# Pracovný list

> **Súvisí s:** [[AI OS/Ukážky/README.md|Ukážky]] · [[AI OS/Ukážky/Ukážkové vstupy.md|Ukážkové vstupy]] · [[Pracovná tabuľa.md|Pracovná tabuľa]]

Sedem krokov, ktorými si postavíte vlastného AI zamestnanca s pracovným postupom. V hranatých zátvorkách doplňte vlastný údaj.

**Pred začiatkom si vyberte:** použijete dva vlastné vstupy, alebo jednu fiktívnu vetvu z ukážkových vstupov (marketing, inbox, stretnutie). Krok 1 je vždy o vás a vašej skutočnej práci.

## 1. Doplňte základ

```text
Začnime nastavenie. Dnes potrebujem kontext najmä pre [moja úloha].
```

**Overte:** v súboroch `O mne.md` a `Prehľad firmy.md` nájdete svoje údaje, jednu prioritu a jednu preferenciu. Nepresnosť opravte hneď.

## 2. Vytvorte vlastného zamestnanca

```text
Chcem si vytvoriť AI zamestnanca pre [marketing / administratívu / obchod / inú oblasť]. Jeho hlavná zodpovednosť má byť [výsledok]. Najprv mi ukáž návrh profilu. Zatiaľ nič neposielaj ani nepublikuj.
```

**Pomôcka:** marketing môže pripravovať návrhy príspevkov z overených podkladov, administratíva spracovať stretnutie alebo navrhnúť priority mailov, obchod pripraviť podklad k ponuke z cenníka. Vyberte jednu zodpovednosť.

**Overte:** zamestnanec je v `AI OS/Tím/<id>/SKILL.md`. Rozumiete, za čo zodpovedá a čo zostáva na vás. Otvorte nový rozhovor a zavolajte ho: `/<id>` v Claude Code, `@meno` alebo `$<id>` v Codexe. Ak sa neobjaví, napíšte „Skontroluj tím“.

## 3. Pripravte jeho prvý postup

```text
Priprav s mojím zamestnancom [meno] jeden opakovateľný postup pre [konkrétna úloha]. Najprv sa ma opýtaj, ako to robím dnes. Ukáž mi návrh krokov vrátane kontroly a toho, čo sa stane, keď chýba podklad. Po mojom potvrdení ho ulož a pridaj do manuálu.
```

**Overte:** otvorte `AI OS/Manuál.html`. Váš postup má mapu, vstup, výsledok, vlastníka a krok, kde rozhodujete vy.

## 4. Spustite prvý vstup

```text
[meno zamestnanca], použi postup [názov] na nasledujúci vstup. Najprv over potrebné podklady. Chýbajúce údaje označ alebo sa opýtaj. Výsledok priprav na moju kontrolu a ulož ho. Nič neposielaj ani nepublikuj.

Vstup A:
[vložte vlastný vstup alebo fiktívnu ukážku A aj s jej kontextom]
```

**Skontrolujte:** sú fakty správne? Nepribudla vymyslená cena, dátum alebo záväzok? Viete výsledok nájsť?

## 5. Opravte pokyny

```text
Na výsledku potrebujem zmeniť [konkrétna chyba]. Správne má byť [pravidlo alebo príklad]. Zisti, či chyba vznikla v podkladoch, v profile zamestnanca alebo v postupe. Navrhni najmenšiu opravu na správnom mieste. Trvalé pravidlo mi pred uložením potvrď. Nestačí prepísať iba túto jednu odpoveď.
```

**Overte:** oprava je uložená v profile alebo v postupe a premietla sa do výsledku. Ak ste menili postup, manuál ukazuje novú verziu.

## 6. Druhý vstup v novom rozhovore

Otvorte nový rozhovor v tom istom priečinku.

```text
[meno zamestnanca], použi postup [názov] na nový vstup B. Výsledok priprav na moju kontrolu a ukáž, kam si ho uložil.

Vstup B:
[vložte druhý vlastný vstup alebo fiktívnu ukážku B]
```

**Overte:** zamestnanec pozná vašu firmu aj opravu z kroku 5 bez toho, aby ste mu ich diktovali znova.

## 7. Pripravte pokračovanie

```text
Zhrň dnešný výsledok a otvorené veci. Skontroluj, že rozhodnutia sú v správnych dokumentoch, stav na pracovnej tabuli a dnešný zápis v denníku. Navrhni jeden najbližší krok a povedz mi, ako ho spustím v novom rozhovore. Čo nefunguje alebo nie je overené, označ jasne.
```

## Čo si odnášate

- [ ] Systém pozná vás, vašu prácu a priority.
- [ ] Máte vlastného AI zamestnanca a rozumiete jeho hraniciam.
- [ ] Máte jeden postup s kontrolou a jeho mapu v manuáli.
- [ ] Vyskúšali ste dva rôzne vstupy, druhý v novom rozhovore.
- [ ] Viete, kde je výsledok, denný zápis a ďalší krok.
