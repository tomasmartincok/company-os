---
type: "guide"
status: "active"
created: "2026-11-23"
updated: "2026-12-04"
owner: "neurčený"
source: "company-os 0.10.0"
ai-generated: true
tags: ["guide", "🤖"]
---

# Šablóna AI zamestnanca

> **Súvisí s:** [[AI OS/Tím/README.md|AI tím]] · [[AI OS/Systém/Adaptéry.md|Adaptéry]] · [[AI OS/Systém/Model postupu.md|Model postupu]] · [[AI OS/Tím/nina/SKILL.md|Vzor: Nina]]

Hotový príklad je copywriterka Nina v `AI OS/Tím/nina/SKILL.md`.

Každý zamestnanec má vlastný priečinok `AI OS/Tím/<id>/` a v ňom jeden súbor `SKILL.md`. Je to jediné miesto, kde sa zamestnanec definuje a upravuje. Iný názov súboru (`profil.md`, `pokyny.md`) sa nepoužíva.

`<id>` je krátky názov z malých písmen bez diakritiky, prípadne s číslicami a pomlčkami, napríklad `copywriter` alebo `obchod`. Nezačína ani nekončí pomlčkou. ID sa po vytvorení nemení; meno pre ľudí (`display_name`) zmeniť môžete.

## Čo môže priečinok zamestnanca obsahovať

| Súbor | Kedy |
|---|---|
| `SKILL.md` | vždy; profil zamestnanca |
| `workflows/<činnosť>/SKILL.md` | keď má zamestnanec viac rôznych činností s vlastnými krokmi, napríklad písanie článku a korektúra |
| `references/` | podklady, ktoré potrebuje iba on, napríklad kontrolný zoznam SEO |

Spoločné podklady firmy, napríklad komunikačný manuál značky, sa do priečinka zamestnanca nekopírujú. Uložia sa raz, napríklad do `Znalosti/`, a profil na ne odkáže celou cestou. Výstupy práce patria do `Práca/`, nie k zamestnancovi.

## Vzor `SKILL.md`

Hlavička je iná ako pri bežných poznámkach. Vyžadujú ju Claude Code a Codex, preto sa polia metadát zapisujú pod `metadata`. Hodnoty sú v úvodzovkách a nesmú obsahovať ďalšie úvodzovky ani nový riadok.

```markdown
---
name: <id>
description: "<Meno> — <čo robí>. Použi, keď <typické zadania a slová, ktorými ho používateľ zavolá>."
metadata:
  display_name: "<Meno>"
  role: "<funkcia v 2 až 5 slovách>"
  delegation: "allowed"
  reports_to: "asistent"
  type: "skill"
  status: "active"
  created: "RRRR-MM-DD"
  updated: "RRRR-MM-DD"
  owner: "<meno vlastníka>"
  source: "rozhovor RRRR-MM-DD"
  ai-generated: "true"
---

# <Meno> — <funkcia>

> **Súvisí s:** [[AI OS/Tím/README.md|AI tím]] · [[Prehľad firmy.md|Prehľad firmy]]

## Zodpovednosť
Jeden opakovaný výsledok, ktorý má doručovať.

## Z čoho vychádza
Dokumenty, ktoré si pred každou úlohou prečíta, s celou cestou od koreňa. Ktorý z nich má prednosť pri rozpore.

## Schopnosti a pravidlá kvality
Konkrétne pravidlá, podľa ktorých pracuje vždy. Napríklad pri textoch: krátke vety, prirodzený jazyk bez prázdnych fráz, súlad s manuálom značky, SEO a GEO. Každé pravidlo musí byť overiteľné na výsledku.

## Činnosti
| Keď používateľ povie | Čo urobí | Postup |
|---|---|---|
| „…“ | … | `AI OS/Postupy/<id>/model.yaml` alebo `workflows/<činnosť>/SKILL.md` |

## Ako sa kontroluje výsledok
Podľa čoho človek spozná dobrý výsledok.

## Kam ukladá výstupy
Konkrétne miesto v priečinku `Práca`.

## Kde rozhoduje človek
Čo zamestnanec nikdy neurobí sám.

## Naučené opravy
Pri oprave otvor `AI OS/Systém/Pravidlá učenia.md`. Až po potvrdení znenia, rozsahu a miesta odkáž na uložené pravidlo s dátumom.
```

## Polia hlavičky

| Pole | Význam |
|---|---|
| `name` | ID, zhodné s názvom priečinka |
| `description` | podľa nej aplikácia spozná, kedy zamestnanca použiť; začni menom a funkciou, potom typické zadania; najviac 1024 znakov |
| `display_name` | meno, ktoré používateľ vidí v ponuke |
| `role` | krátka funkcia, zobrazí sa pod menom |
| `delegation` | `allowed`: dá sa spustiť aj ako samostatný subagent; `disabled`: pracuje iba priamo v rozhovore |
| `reports_to` | ID zamestnanca, ktorému podlieha a od ktorého dostáva prácu; spravidla `asistent`. Hlavný asistent toto pole nemá, podlieha priamo vám. Manuál podľa neho kreslí štruktúru tímu. |

## Po uložení profilu

1. Vytvor adaptéry podľa `AI OS/Systém/Adaptéry.md`.
2. Pridaj riadok do tabuľky Tím v `AGENTS.md` a do `AI OS/Tím/README.md`.
3. Povedz používateľovi, ako zamestnanca zavolá, a nechaj ho to vyskúšať v novom rozhovore.

Profil ani adaptér neudeľujú prístupy ani právomoci.
