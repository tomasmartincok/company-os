# Pre správcu repozitára

## Čo je kde

| Miesto | Obsah |
|---|---|
| `INSTALL.md` | jediný postup inštalácie pre AI agenta, ktorý dostane odkaz na repozitár |
| `workspace/` | pracovný priestor, ktorý dostane účastník. Obyčajné súbory, upravujú sa priamo. Obsahuje aj skryté `.claude/`, `.agents/` a `.codex/` s adaptérmi Olivera a Niny. |
| `scripts/build-workspace.mjs` | overí modely postupov a AI zamestnancov, obnoví `model.js` a adaptéry a zostaví `outputs/company-os.zip` |
| `tests/workspace.test.mjs` | kontrola workspace: modely, odkazy, hlavičky, tím a adaptéry |
| `legacy/` | archív verzie 0.2, prototypu a pôvodnej špecifikácie; nepoužíva sa a netestuje |

## Vydanie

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

**Pozor pri ukážke na počítači správcu:** globálne pokyny (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`) a používateľskí agenti s rovnakým menom (napríklad vlastná `nina`) sa v teste miešajú s company-os. Na ukážku použite čistý používateľský účet alebo počítač bez nich.
