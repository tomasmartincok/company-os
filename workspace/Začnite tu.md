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

# Začnite tu

> **Súvisí s:** [[Pracovná tabuľa.md|Pracovná tabuľa]] · [[O mne.md|O mne]] · [[Prehľad firmy.md|Prehľad firmy]]

Tento priečinok je váš pracovný systém. AI asistent si z neho číta, kto ste, čo robíte a ako to chcete mať. Vďaka tomu mu to nemusíte v každom rozhovore vysvetľovať znova.

## Prvé tri kroky

1. **Otvorte tento priečinok** v aplikácii Claude Code alebo Codex ako projekt. Ak už máte podklady (popis práce, profil firmy, komunikačný manuál), najprv ich vložte do priečinka `Inbox`.
2. **Napíšte asistentovi:** „Začnime nastavenie.“ Položí vám niekoľko otázok o vás a vašej práci a odpovede uloží.
3. **Otvorte nový rozhovor** a opýtajte sa: „Čo o mne a mojej firme vieš?“ Uvidíte, že si to pamätá.

## Čo tu nájdete

| Miesto | Na čo slúži |
|---|---|
| `O mne.md` | kto ste a ako s vami má AI komunikovať |
| `Prehľad firmy.md` | čo robíte, pre koho a čo je teraz dôležité |
| `Pracovná tabuľa.md` | na čom sa pracuje a čo je ďalší krok |
| `Inbox` | sem vložte čokoľvek, čo treba spracovať |
| `Práca` | výstupy pre klientov, projekty a oblasti |
| `Znalosti` | podklady, poznatky a nápady |
| `Denník` | krátke zápisy, čo sa v ktorý deň urobilo |
| `AI OS` | váš AI tím, pracovné postupy a manuál |

## Váš AI tím

Hlavný asistent sa volá Oliver. Ďalších AI zamestnancov si vytvoríte vetou „Chcem si vytvoriť AI zamestnanca pre …“. Každý je jeden súbor `AI OS/Tím/<id>/SKILL.md`; tam ho aj upravujete.

| Aplikácia | Ako zavoláte zamestnanca |
|---|---|
| Claude Code | `/asistent`, `/copywriter`… alebo `@` a výber zamestnanca, ak má bežať ako samostatný subagent |
| Codex v aplikácii ChatGPT | `@` a výber podľa mena |
| Codex CLI alebo IDE | `$asistent`, `$copywriter`… |
| hocikde | oslovením menom: „Oliver, …“ |

V Codexe pri prvom otvorení potvrďte, že priečinku dôverujete; inak nespustí zamestnancov ako subagentov. Nový zamestnanec sa v ponuke objaví v novom rozhovore. Ak ho nevidíte, napíšte „Skontroluj tím“. Podrobnosti sú v `AI OS/Systém/Adaptéry.md`.

## Váš manuál postupov

Súbor `AI OS/Manuál.html` otvorte dvojklikom v prehliadači. Zobrazuje vaše pracovné postupy ako text a mapu. Nové postupy do neho pridáva asistent.

## Na workshope

Postupujte podľa súboru `AI OS/Ukážky/Pracovný list.md`. Má sedem krokov a prompty, ktoré stačí skopírovať a doplniť.

## Čo sa oplatí vedieť

- Všetko sú obyčajné súbory vo vašom počítači. Môžete ich čítať, upravovať aj mazať.
- Pravidlá pre AI sú v súbore `AGENTS.md`. Ak chcete, aby sa asistent správal inak, povedzte mu to a požiadajte ho, nech si pravidlo zapíše.
- Asistent bez vášho súhlasu nič neposiela, nepublikuje ani nemaže.
- Heslá a prístupové údaje do týchto súborov nevkladajte.
- Priečinok si zálohujte, napríklad do cloudu, ktorý už používate. Presúvajte ho vždy celý: obsahuje aj skryté priečinky `.claude`, `.agents` a `.codex`, vďaka ktorým sa dajú asistenti zavolať.
- Štruktúru priečinkov nemeňte a nepridávajte číslované priečinky. Asistenti podľa nej vedia, kam čo patrí.
- Priečinok môžete otvoriť aj v aplikácii Obsidian. Nie je to potrebné.
