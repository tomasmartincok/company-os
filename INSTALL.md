# Inštalácia company-os — pokyny pre AI agenta

Používateľ ti dal odkaz na tento repozitár a chce si nastaviť company-os. Postupuj presne podľa tohto súboru. **Nič iné v repozitári na inštaláciu nepoužívaj:** priečinok `legacy/` je archív starých verzií a `workspace/` je zdrojový priečinok správcu.

## Čo je cieľ

Používateľ má na disku jeden priečinok s obsahom súboru `company-os.zip` z posledného vydania, otvorí ho ako projekt v Claude Code alebo Codexe a hlavný asistent funguje. Vlastnú štruktúru priečinkov **nevymýšľaš**: nevytváraš číslované priečinky, `ZACNI_TU.md`, priečinok pre AI asistentov ani kópie pravidiel. Všetko potrebné je v ZIPe.

## 1. Over, kde pracuješ

| Situácia | Čo urobíš |
|---|---|
| Si Claude Code alebo Codex s prístupom k súborom v počítači | pokračuj krokom 2 |
| Si chat na webe bez prístupu k súborom v počítači | inštaláciu nerob. Povedz používateľovi, aby si stiahol [company-os.zip](https://github.com/tomasmartincok/company-os/releases/latest/download/company-os.zip), rozbalil ho a otvoril priečinok v Claude Code alebo Codexe. Potom tam napíše „Začnime nastavenie“. |

## 2. Dohodni miesto

Opýtaj sa jednou otázkou, kam má priečinok prísť a ako sa má volať, napríklad `Dokumenty/Moja firma` alebo priečinok v cloude, ktorý už používa. Cieľový priečinok **nesmie existovať, alebo musí byť prázdny**. Nikdy nerozbaľuj do priečinka, v ktorom už sú súbory.

## 3. Má používateľ už podklady alebo vlastný priečinok?

Opýtaj sa: „Máte už podklady, ktoré má systém poznať, napríklad popis práce, profil firmy, komunikačný manuál alebo starší priečinok s poznámkami?“

- **Áno:** po inštalácii ich **skopíruj** (nie presuň) do `Inbox/Import RRRR-MM-DD/` v novom priečinku. Pôvodný priečinok nechaj tak, ako je. Do nového priečinka neprenášaj jeho štruktúru. Podklady spracuje asistent pri nastavení.
- **Používateľ už má rozbalený company-os:** nič neinštaluj. Otvor ho a pokračuj krokom 6.
- **Nie:** pokračuj.

## 4. Stiahni a rozbaľ

1. Stiahni `https://github.com/tomasmartincok/company-os/releases/latest/download/company-os.zip` do dočasného priečinka mimo cieľa.
   - macOS: `/usr/bin/curl --fail --location --proto '=https' -o company-os.zip <adresa>`
   - Windows: `curl.exe --fail --location -o company-os.zip <adresa>`
2. Rozbaľ ho v dočasnom priečinku.
   - macOS: `/usr/bin/ditto -x -k company-os.zip rozbalene`
   - Windows: `tar -xf company-os.zip -C rozbalene`
3. V ZIPe je jeden priečinok `Moja firma`. Jeho **celý obsah vrátane skrytých priečinkov** `.claude`, `.agents` a `.codex` presuň do cieľového priečinka. Bez skrytých priečinkov sa asistent nebude dať zavolať.
4. Ak nemáš povolenie sťahovať alebo zapisovať, nič neobchádzaj. Požiadaj používateľa, aby ZIP stiahol a rozbalil sám, a pokračuj krokom 5.

## 5. Over výsledok

V cieli musia byť: `AGENTS.md`, `CLAUDE.md`, `Začnite tu.md`, `O mne.md`, `Prehľad firmy.md`, `Pracovná tabuľa.md`, priečinky `AI OS`, `Inbox`, `Práca`, `Znalosti`, `Denník` a súbory `.claude/skills/asistent/SKILL.md` a `.agents/skills/asistent/SKILL.md`. Ak niečo chýba, povedz čo a nepokračuj.

## 6. Odovzdaj používateľovi

Povedz mu, kde priečinok je, a že:

1. má otvoriť **nový rozhovor** s týmto priečinkom ako projektom (v jeho koreni, tam kde je `AGENTS.md`); v Codexe pri otázke potvrdí, že priečinku dôveruje,
2. napísať **„Začnime nastavenie.“** (alebo `/asistent` v Claude Code, `$asistent` či `@Oliver` v Codexe),
3. ďalej ho vedie súbor `Začnite tu.md`.

Ak si do Inboxu skopíroval podklady, povedz mu to: asistent ich použije pri nastavení.

**Netvrď, že niečo funguje, kým to používateľ v novom rozhovore nevyskúšal.** Za dôkaz nestačí, že súbory existujú.

## Ďalší AI zamestnanci

Nevytváraj ich počas inštalácie. Vznikajú až v pracovnom priečinku cez hlavného asistenta vetou „Chcem si vytvoriť AI zamestnanca pre …“. Postup aj adaptéry pre Claude Code a Codex sú v `AI OS/Systém/Šablóna zamestnanca.md` a `AI OS/Systém/Adaptéry.md` v nainštalovanom priečinku.
