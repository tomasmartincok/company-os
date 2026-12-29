# Inštalácia company-os — pokyny pre AI agenta

Používateľ ti dal odkaz na tento repozitár a chce si nastaviť company-os. Postupuj presne podľa tohto súboru. **Nič iné v repozitári na inštaláciu nepoužívaj:** priečinok `legacy/` je archív starých verzií a `workspace/` je zdrojový priečinok správcu.

Pri výslovnej žiadosti o aktualizáciu existujúcej firmy prejdite na [samostatný postup](https://github.com/tomasmartincok/company-os/blob/main/UPDATE.md). Pri aktualizácii nepoužite kroky prvej inštalácie ani dopĺňanie súborov z novšieho ZIPu.

## Čo je cieľ

Používateľ má na disku jeden priečinok s obsahom súboru `company-os.zip` z posledného vydania. Je otvorený ako projekt v Codexe alebo Claude Code a hlavný asistent Oliver ho hneď prevedie nastavením. Vlastnú štruktúru priečinkov **nevymýšľaš**: nevytváraš číslované priečinky, `ZACNI_TU.md`, priečinok pre AI asistentov ani kópie pravidiel. Všetko potrebné je v ZIPe, vrátane Timey pre marketing, copywriterky Niny a postupu Denný zápis.

## 1. Over, kde pracuješ

| Situácia | Čo urobíš |
|---|---|
| Si Codex alebo Claude Code s prístupom k súborom v počítači | pokračuj krokom 2 |
| Si chat na webe bez prístupu k súborom v počítači | inštaláciu nerob a nepredstieraj. Povedz používateľovi, že company-os beží v aplikácii Codex (ChatGPT na počítači) alebo Claude Code. Nech v nej vytvorí a otvorí prázdny priečinok a vloží ti tam rovnakú vetu znova. Druhá možnosť: stiahne [company-os.zip](https://github.com/tomasmartincok/company-os/releases/latest/download/company-os.zip), rozbalí ho a priečinok otvorí v jednej z týchto aplikácií. |

## 2. Urči cieľový priečinok

Cieľ je **aktuálny pracovný priečinok projektu**, v ktorom je rozhovor otvorený. Nepýtaj sa, kam inštalovať, ak nie je dôvod.

| Stav aktuálneho priečinka | Čo urobíš |
|---|---|
| prázdny (nevadí iba `.DS_Store`) | inštaluj sem |
| už obsahuje company-os (`AGENTS.md` a `AI OS/Tím/asistent/SKILL.md`) | nič neprepisuj. Over ho podľa kroku 5. Chýbajúce súbory doplň až po súhlase z overenej rovnakej verzie. Pri neznámej verzii zastav a ponúkni postup aktualizácie. Potom pokračuj krokom 6. |
| priečinok, ktorý rozhovoru pridelila aplikácia sama, nie používateľ (napríklad `Documents/Codex/<dátum>/…` pri rozhovore bez projektu) | neinštaluj sem. Povedz používateľovi úplnú cestu a vysvetli, že rozhovor nie je otvorený v jeho priečinku. Nech svoj priečinok otvorí v aplikácii ako projekt a vloží tam rovnakú vetu znova. |
| obsahuje iné súbory | nerozbaľuj sem. Navrhni, že vytvoríš podpriečinok `Moja firma` a nainštaluješ doň; potom bude treba otvoriť ako projekt práve ten. Ak sú v aktuálnom priečinku podklady používateľa, po inštalácii ich podľa kroku 3 skopíruješ do Inboxu. |
| domovský priečinok, Plocha, Dokumenty alebo koreň disku | nerozbaľuj sem. Navrhni podpriečinok `Moja firma` ako v predchádzajúcom riadku. |

Skôr než začneš sťahovať, napíš používateľovi úplnú cestu cieľa: „Inštalujem do: <úplná cesta>.“ Uveď ju v tej istej správe ako otázku z kroku 3, aby ju videl skôr, než odpovie. Ak povie, že to nie je jeho priečinok, zastav sa a postupuj podľa posledného riadku tabuľky.

## 3. Podklady používateľa

Opýtaj sa jednou otázkou: „Máte podklady, ktoré má systém poznať, napríklad popis práce, profil firmy, komunikačný manuál alebo starší priečinok s poznámkami? Ak áno, povedzte mi, kde sú.“

- **Áno:** po inštalácii ich **skopíruj** (nie presuň) do `Inbox/Import RRRR-MM-DD/`. Originály nechaj tak, ako sú. Ich štruktúru do systému neprenášaj; spracuje ich asistent pri nastavení.
- **Nie alebo neskôr:** pokračuj. Podklady môže kedykoľvek vložiť do `Inbox`.

## 4. Stiahni a rozbaľ

Pracuj v dočasnom priečinku **mimo cieľa** (napríklad systémový dočasný priečinok).

1. Stiahni `https://github.com/tomasmartincok/company-os/releases/latest/download/company-os.zip`.
   - macOS: `/usr/bin/curl --fail --location --proto '=https' -o company-os.zip <adresa>`
   - Windows: `curl.exe --fail --location -o company-os.zip <adresa>`
2. Rozbaľ ho.
   - macOS: `/usr/bin/ditto -x -k company-os.zip rozbalene`
   - Windows: `tar -xf company-os.zip -C rozbalene`
3. V ZIPe je jeden priečinok `Moja firma`. Jeho **celý obsah vrátane skrytých priečinkov** `.claude`, `.agents` a `.codex` skopíruj do cieľa, nie priečinok samotný.
   - macOS: `/usr/bin/ditto "rozbalene/Moja firma" "<cieľ>"`
   - Windows: `robocopy "rozbalene\Moja firma" "<cieľ>" /E` (návratový kód 0 až 7 znamená úspech)
4. **Codex chráni skryté priečinky `.agents` a `.codex`** (Claude Code podobne `.claude`). Kopírovanie do nich v bežnom režime zlyhá s `Operation not permitted`, hoci zvyšok prejde. Vtedy over, čo sa skopírovalo, a zopakuj iba kopírovanie `.agents` a `.codex` so žiadosťou o schválenie. Používateľovi vopred jednou vetou povedz, že aplikácia sa ho opýta na povolenie a má ho potvrdiť.
5. Ak nemáš povolenie sťahovať alebo zapisovať, nič neobchádzaj a nevytváraj náhradné skripty. Povedz používateľovi, ktorý krok zlyhal, požiadaj o povolenie v aplikácii, alebo nech ZIP stiahne a rozbalí sám. Potom pokračuj overením v časti 5.

## 5. Over výsledok

V cieli musia byť: `AGENTS.md`, `CLAUDE.md`, `Začnite tu.md`, `O mne.md`, `Prehľad firmy.md`, `Pracovná tabuľa.md`, priečinky `AI OS`, `Inbox`, `Práca`, `Znalosti`, `Denník` a súbory `.claude/skills/asistent/SKILL.md`, `.claude/skills/nina/SKILL.md`, `.agents/skills/asistent/SKILL.md`, `.agents/skills/nina/SKILL.md` a `.codex/agents/nina.toml`. Over aj `.agents/skills/timea/SKILL.md`, `.claude/skills/timea/SKILL.md`, `.claude/agents/timea.md`, `.codex/agents/timea.toml`, `AI OS/Tím/timea/SKILL.md` a `AI OS/Systém/Marketing.md`. Ak niečo chýba, povedz čo a nepokračuj.

## 6. Pokračuj nastavením

**Ak je cieľ aktuálny priečinok projektu:** povedz používateľovi jednou vetou, že inštalácia je hotová, a zopakuj úplnú cestu priečinka. Potom prečítaj `AGENTS.md` a `AI OS/Tím/asistent/SKILL.md` v cieli a od tejto chvíle pracuj ako hlavný asistent Oliver: ponúkni nastavenie podľa `AI OS/Postupy/system-nastavenie/model.yaml` („Môžeme začať nastavenie?“). Nastavenie prebehne v tomto rozhovore.

**Ak je cieľ podpriečinok:** povedz používateľovi, kde je, a nech v aplikácii otvorí **nový rozhovor s týmto priečinkom ako projektom** a napíše „Začnime nastavenie.“

V oboch prípadoch pripomeň:

1. V Codexe pri otázke potvrdiť, že priečinku dôveruje. Bez toho nepôjdu subagenti.
2. Príkazy `/asistent`, `/nina`, `/timea` (Claude Code) a `@Oliver`, `@Nina`, `@Timea` (Codex) sa objavia až v **novom rozhovore** otvorenom v tomto priečinku. Vyskúšajú ich po nastavení.
3. Každý ďalší rozhovor otvára v tomto priečinku. Inak asistent nepozná jeho údaje ani tím.
4. Ďalej ho vedie súbor `Začnite tu.md`.

**Netvrď, že volanie asistentov funguje, kým to používateľ v novom rozhovore nevyskúšal.** Za dôkaz nestačí, že súbory existujú.

## Ďalší AI zamestnanci

Počas inštalácie ich nevytváraj. Vznikajú až v pracovnom priečinku cez hlavného asistenta vetou „Chcem si vytvoriť AI zamestnanca pre …“ podľa `AI OS/Systém/Šablóna zamestnanca.md` a `AI OS/Systém/Adaptéry.md`.
