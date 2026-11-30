# Pre správcu repozitára

## Čo je kde

| Miesto | Obsah |
|---|---|
| `INSTALL.md` | jediný postup inštalácie pre AI agenta, ktorý dostane odkaz na repozitár |
| `workspace/` | pracovný priestor, ktorý dostane účastník. Obyčajné súbory, upravujú sa priamo. Obsahuje aj skryté `.claude/` a `.agents/` s adaptérmi hlavného asistenta. |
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

## Stav overenia (0.4.0, 30. 11. 2026, macOS)

| Čo | Výsledok |
|---|---|
| Build, testy, rozbalenie ZIPu cez `ditto` vrátane skrytých priečinkov | PASS |
| Claude Code 2.x: `/copywriter` v rozbalenom ZIPe so vzorovým copywriterom | PASS, načítal `AI OS/Tím/copywriter/SKILL.md` |
| Claude Code: `@agent-copywriter` ako subagent | PASS, subagent prečítal `AGENTS.md` a profil |
| Codex CLI 0.172: `$copywriter` | PASS, aj v priečinku bez Gitu a bez dôvery |
| Codex CLI: subagent `copywriter` z `.codex/agents` | PASS iba v dôveryhodnom priečinku; bez dôvery `unknown agent_type` |
| Výber cez `@` v aplikácii ChatGPT (Codex) | podľa dokumentácie OpenAI; neoverené v UI |
| Windows, cloudové priečinky, netechnický používateľ na workshope | neoverené |
