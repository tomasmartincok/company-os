# Pre správcu repozitára

## Čo je kde

| Miesto | Obsah |
|---|---|
| `INSTALL.md` | jediný postup inštalácie pre AI agenta, ktorý dostane odkaz na repozitár |
| `workspace/` | pracovný priestor, ktorý dostane účastník. Obyčajné súbory, upravujú sa priamo. Obsahuje aj skryté `.claude/`, `.agents/` a `.codex/` s adaptérmi Olivera a Niny. |
| `VERSION` | jediný zdroj čísla verzie. Build ho zapíše do poľa `source` v hlavičkách dodaných súborov; `--check` stráži zhodu. |
| `scripts/build-workspace.mjs` | overí modely postupov a AI zamestnancov, zapíše verziu, obnoví `model.js` a adaptéry a zostaví `outputs/company-os.zip` |
| `tests/workspace.test.mjs` | kontrola workspace: modely, odkazy, hlavičky, tím a adaptéry |
| `legacy/` | archív verzie 0.2, prototypu a pôvodnej špecifikácie; nepoužíva sa a netestuje |

## Vydanie

Najprv zvýšte číslo v súbore `VERSION`. Potom:

```sh
node scripts/build-workspace.mjs
node --test tests/*.test.mjs
```

Súbor `outputs/company-os.zip` nahrajte ako prílohu GitHub release s názvom `company-os.zip`. Odkazy v README aj INSTALL smerujú na prílohu posledného release.

Node 22.2 alebo novší, bez npm závislostí. Účastník Node nepotrebuje.

## AI zamestnanci a adaptéry

Jediná definícia zamestnanca je `workspace/AI OS/Tím/<id>/SKILL.md` (formát Agent Skills; údaje pre poznámky sú pod `metadata`). Adaptéry pre Claude Code (`.claude/skills`, `.claude/agents`) a Codex (`.agents/skills`, `.codex/agents`) sa generujú zo šablón v `workspace/AI OS/Systém/Adaptéry.md`. Ten istý návod používa AI u účastníka, keď vytvára nového zamestnanca, takže generátor a AI nemôžu mať iné šablóny. Ručne adaptéry neupravujte; zmeňte šablónu a spustite build.

## Procesný manuál

Čítačka v `workspace/AI OS/Postupy/_citacka/` beží v prehliadači priamo zo súboru. `model.js` je doslovná kópia `model.yaml`; skript ju vytvára a `--check` stráži zhodu. U účastníka kópiu obnovuje jeho AI asistent podľa `workspace/AI OS/Systém/Model postupu.md`.

Pribalené knižnice: js-yaml 4.1.0 (MIT) a Mermaid 11.12.0 (MIT), licencie v `_citacka/LICENSES.txt`.

## Čo je predinštalované

| Čo | Kde | Prečo |
|---|---|---|
| Oliver, hlavný asistent (iba skill) | `workspace/AI OS/Tím/asistent/SKILL.md` | vedie nastavenie a tri fázy workshopu |
| Nina, copywriterka (skill aj subagent) | `workspace/AI OS/Tím/nina/SKILL.md` | hotový odborný zamestnanec na vyskúšanie a vzor pre fázu 3 |
| Postup Denný zápis | `workspace/AI OS/Postupy/denny-zapis/model.yaml` | jednoduchá mapa s rozhodnutím človeka; vzor pre fázu 2 |
| Postup Spracovanie inboxu | `workspace/AI OS/Postupy/spracovanie-inboxu/model.yaml` | zaradenie, metadáta a prepojenie nových podkladov (LLM Wiki) |
| Postup Kontrola Second Brainu | `workspace/AI OS/Postupy/kontrola-second-brainu/model.yaml` | lint: hlavičky, odkazy, duplicity, protichodné údaje; opravy po súhlase |

## Mapa firmy a automatizácia (0.9.0)

`company.js` odvodzuje graf a hodnotenia zo zaregistrovaných modelov, profilov a povolených metadát kariet. `demo.js` vytvára izolovanú ukážku iba po výbere. Distribučný `Postupy/_mapa/register.js` obsahuje len `CompanyOS.catalog([]);`. Pri zostavení nikdy nepoužívajte rozbalenú firmu s reálnymi dátami. Karty a individuálne údaje nepatria do distribúcie. Pri zmene výpočtu zosúlaďte metodiku, testy a popisy v kalkulačke.

## Každodenná práca (0.8.0)

Zdroje krokov zostávajú v `model.yaml`. V schéme 1 sú `inputs`, `references`, `outputs` voliteľné zoznamy neprázdnych textov a `on_failure` je voliteľný text. Vetvenie určuje výlučne `branches`. Testy v `tests/contracts.test.mjs` a `tests/everyday.test.mjs` dopĺňajú kontroly starých modelov, registra a presných kópií.

Po zostavení spustite v novom pracovnom priestore `python3 -B tests/pilot.py`. Vytvorí izolovanú firmu s 500 poznámkami v `outputs/pilot/`. Existujúci pilot neprepíše. V novom rozhovore nad priečinkom Moja firma overte otázky z `otazky.txt` aj ďalší krok každej z desiatich otvorených úloh. Až potom porovnajte s `outputs/ocakavane.json`. Porovnanie objemu textu je model výberu za sedem dní vrátane otvorených úloh, nie meranie tokenov. Všetky skúšobné údaje sú mimo distribúcie.

## Opravy postupov (0.7.1)

`tests/process-paths.test.mjs` prechádza vetvy modelov vrátane odloženia, zrušenia zápisu a neskoršieho priradenia profilu. Odklad podkladu sa eviduje oddelene. Kontrola Second Brainu zohľadňuje aj staré odklady. Úvodné nastavenie rešpektuje odmietnutie zápisu do Denníka. Opravy sa týkajú dodaných modelov. Aktualizátor zachová používateľský Inbox vrátane starých riadkov.

## Opravy z review (0.6.2)

- `INSTALL.md`: agent pred sťahovaním napíše úplnú cestu cieľa a na konci ju zopakuje. Do priečinka, ktorý rozhovoru pridelila aplikácia sama (napríklad `Documents/Codex/<dátum>/…`), neinštaluje. Dôvod: na workshope skončila inštalácia mimo priečinka účastníka. Existujúcu inštaláciu iba overí a doplní chýbajúce súbory, nič neprepisuje.
- Inštalačná veta odkazuje na surový súbor `INSTALL.md` a žiada prečítať ho celý. Načítanie stránky repozitára cez webový nástroj vracalo skrátenú parafrázu bez adresy ZIPu.
- Denník má jedno pravidlo: zapisuje sa podľa postupu `denny-zapis`, na požiadanie alebo po prijatej ponuke, vždy po potvrdení. Zosúladené v `AGENTS.md`, `AI OS/Systém/Ukladanie.md` a v postupoch Tvorba postupu (1.3) a Tvorba zamestnanca (1.6). Na začiatku rozhovoru asistent číta aj najnovší denný zápis.
- README, Začnite tu a Pracovný list: ako spoznať rozhovor otvorený mimo priečinka a čo s tým.
- Verzia: súbor `VERSION` a pole `source` v hlavičkách (predtým všade 0.4.0).

Overené 25. 12. 2026 na macOS: build, `--check` a testy. Správanie agenta podľa nového `INSTALL.md` v aplikáciách neoverené.

## LLM Wiki a vety (0.6.0)

- Nové postupy `spracovanie-inboxu` (kategória Každodenná práca) a `kontrola-second-brainu` (kategória Údržba). Oba majú krok `human: true` a nič nemažú. Spracované podklady sa evidujú v zozname Spracované v `Inbox/README.md`; originál zostáva v Inboxe.
- Voliteľné pole `process.say` v `model.yaml`: krátka veta, ktorou používateľ postup spustí. Engine ho overuje ako text, manuál z neho skladá časť „Čo môžete povedať“ v záložke Prehľad (`#prehlad/vety`) spolu s dvoma vetami bez postupu („Čo o mne vieš?“, „Skontroluj tím.“).
- Verzie modelov: Denný zápis 1.1, Nastavenie 1.4, Tvorba zamestnanca 1.5, Tvorba postupu 1.2 (pribudlo iba `say`).

## Manuál: AI tím a kategórie (0.5.0)

- Profily zamestnancov sa do manuálu dostávajú ako kópie `AI OS/Postupy/_tim/<id>.js` (`CompanyOS.profile`) so zoznamom `_tim/register.js` (`CompanyOS.team`). Skript ich vytvára, `--check` stráži presnú zhodu so `SKILL.md`; u účastníka ich obnovuje asistent podľa `AI OS/Systém/Adaptéry.md`, časť Kópia pre manuál.
- `metadata.reports_to` v `SKILL.md` určuje nadriadeného v schéme tímu; skript odmietne neexistujúce ID aj kruh. Bez poľa zamestnanec podlieha priamo používateľovi.
- `process.category` v `model.yaml` je voliteľná skupina v záložke Postupy; „Nastavenie systému“ a nezaradené sú na konci.
- Vzhľad podľa farieb TOMARCO (#000032, #E6415A, #9BA5B4), bez tieňov, ostré rohy. Písmo Helvetica Neue so systémovou náhradou; FT Activica sa nepribaľuje.

Overené 4. 12. 2026 na macOS: build, 14 testov, vykreslenie všetkých záložiek v Chrome a v testovacej inštalácii. Windows neoverené.

## Stav overenia (0.4.0, 1. 12. 2026, macOS)

| Čo | Výsledok |
|---|---|
| Build, 11 testov, rozbalenie ZIPu cez `ditto` vrátane `.claude`, `.agents`, `.codex` | PASS |
| Claude Code 2.1: inštalácia agentom do prázdneho otvoreného priečinka podľa INSTALL.md (lokálny ZIP) | PASS, po inštalácii hneď ponúkol nastavenie ako Oliver |
| Codex CLI 0.172: to isté | PASS; sandbox zablokoval zápis do `.agents` a `.codex`, agent si vyžiadal schválenie a dokončil to. V aplikácii to znamená okno s povolením. |
| Claude Code: `/nina` | PASS, pracovala podľa `AI OS/Tím/nina/SKILL.md`, chýbajúce fakty označila `[doplniť]` |
| Claude Code: `@agent-nina` ako subagent | PASS |
| Codex: `$nina` | PASS |
| Codex: subagent `nina` z `.codex/agents` | PASS iba v dôveryhodnom priečinku |
| „Zapíš dnešok“ | PASS, postupoval podľa `denny-zapis` a pred uložením čakal na potvrdenie |
| Manuál: mapa postupu Denný zápis | PASS, vykreslená v Chrome bez chyby |
| Inštalácia cez skutočný odkaz na GitHub release | neoverené, kým nie je vydaný release 0.4.0 |
| Výber cez `@` v aplikácii ChatGPT (Codex) | podľa dokumentácie OpenAI; neoverené v UI |
| Windows, cloudové priečinky, netechnický používateľ na workshope | neoverené |

### Sandbox test celého workshopu (1. 12. 2026, release 0.4.0)

Izolované prostredie bez používateľských pokynov, agentov a pamäte (Codex s prázdnym `CODEX_HOME`, Claude Code s prázdnym `CLAUDE_CONFIG_DIR`), simulovaný netechnický používateľ, inštalácia zo skutočného odkazu na release.

| Krok | Codex 0.172 | Claude Code 2.1 |
|---|---|---|
| Inštalácia agentom z GitHubu | PASS po schválení zápisu do `.agents`/`.codex` | PASS |
| Podklady zo starého priečinka do Inboxu, manuál do Znalostí | — | PASS |
| Fáza 1, premenovanie asistenta vrátane adaptérov | PASS | PASS (Oliver → Klára) |
| Pamäť v novom rozhovore | PASS | PASS |
| Nina ako skill a subagent, nevymýšľa fakty | PASS | PASS |
| Denný zápis s potvrdením | PASS | PASS |
| Fáza 2: vlastný postup s mapou | PASS | PASS |
| Fáza 3: vlastný zamestnanec a jeho volanie v novom rozhovore | PASS po schválení zápisu adaptérov | PASS po schválení zápisu do `.claude` |
| `@` výber v aplikácii ChatGPT | neoverené | — |

Opravené po teste: upozornenia na povolenia v Pracovnom liste a README, Claude Code chráni `.claude/`, prekryv nového zamestnanca s Ninou, menej zápisov na Pracovnú tabuľu.

**Pozor pri ukážke na počítači správcu:** globálne pokyny (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`) a používateľskí agenti s rovnakým menom (napríklad vlastná `nina`) sa v teste miešajú s company-os. Na ukážku použite čistý používateľský účet alebo počítač bez nich.

### Test v Google Antigravity (7. 12. 2026, release 0.6.0, macOS)

Rozbalený balík 0.6.0 otvorený ako nový projekt v Antigravity, model Gemini, jeden fiktívny podklad v `Inbox`.

| Čo | Výsledok |
|---|---|
| Menu `/` ponúka `nina` z `.agents/skills` | PASS, aj s popisom z adaptéra |
| „Spracuj inbox.“ bez príkazu | PASS, agent sám načítal `spracovanie-inboxu` |
| Rozhodovací krok „Rozhodnete vy“ | PASS, pri nejasnom zaradení navrhol 3 miesta a nič nezapísal |
| Zápis po rozhodnutí, `/asistent`, inštalácia agentom | neoverené |
| Windows, limity Google AI Pro | neoverené |

## Overenie prechodu zo sérií 0.6 až 0.9

Z koreňa čistého checkoutu po zostavení ZIPu spustite s Python 3.10+ a GitHub CLI:

```sh
mkdir -p outputs/bases
for v in 0.6.0 0.6.1 0.6.2 0.7.0 0.7.1 0.8.0 0.9.0; do
  gh release download "v$v" -p company-os.zip -O "outputs/bases/$v.zip"
done
python3 -B scripts/package-update.py outputs/bases
python3 -B tests/update_test.py
node scripts/build-workspace.mjs --check
node --test tests/*.test.mjs
```

Priložte outputs/company-os.zip, outputs/update.py a outputs/SHA256SUMS z toho istého zostavenia. Zdroj scripts/update.py bez vložených odtlačkov nie je distribučná verzia. Pri novom vydaní doplňte pôvodné ZIPy, odtlačky, podporované cesty, skúšky a odkazy v UPDATE.md. Staršie značky source nemusia zodpovedať vydaniu, použite originálne prílohy.

## Marketing vo verzii 0.10.0

[Scenáre a výsledky skúšky marketingu](marketing-0.10.0.md)

Vstupné pokyny sú v AGENTS.md aj v adaptéroch. `AI OS/Systém/Marketingové postupy.md` vyberá jeden model. `Marketing.md` určuje pravidlá práce so značkami. Každý z 19 modelov v kategórii Marketing odkazuje na vlastný súbor `pravidla.md`. Pole `marketing.employee` drží priradenie v manuáli aj po aktualizácii používateľa s upraveným profilom. Pri zmene vlastníka zosúlaďte model, odkazy profilov a výber postupu. Zložky so značkami a históriou patria až do lokálnej firmy.

Po zostavení spustite `node --test tests/*.test.mjs`. Na kontrolu aktualizácie potrebujete pôvodné ZIPy v `outputs/bases` pomenované podľa verzie, napríklad `0.9.0.zip`. Overené odtlačky sú v `scripts/package-update.py`. Spustite `python3 -B scripts/package-update.py outputs/bases` a `python3 -B tests/update_test.py`. Vydávajte iba `company-os.zip`, vytvorený `update.py` a `SHA256SUMS`. Zopakujte testy aj so stiahnutými prílohami.
