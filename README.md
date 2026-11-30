# company-os

Pracovný systém firmy alebo jednotlivca v obyčajných súboroch. AI asistent si z neho číta, kto ste, čo robíte a ako to chcete mať, takže mu to nemusíte v každom rozhovore vysvetľovať znova.

Je určený pre Claude Code alebo Codex. Voliteľne ho otvoríte aj v Obsidiane.

## Čo dostanete

- **Profily** o vás a vašej firme, ktoré asistent doplní z rozhovoru.
- **Pracovnú tabuľu** a denník, aby ste v novom rozhovore pokračovali tam, kde ste skončili.
- **AI tím:** hlavného asistenta a postup, ktorým si vytvoríte vlastných AI zamestnancov. Každého zavoláte príkazom (`/copywriter` v Claude Code, `$copywriter` alebo `@Copywriter` v Codexe) a môže pracovať aj ako samostatný subagent.
- **Pracovné postupy** s mapou v prehľadnom manuáli, ktorý otvoríte v prehliadači.
- **Pravidlá pre AI** v jednom čitateľnom súbore, ktorý si môžete upraviť.

## Ako začať

1. Stiahnite [company-os.zip](https://github.com/tomasmartincok/company-os/releases/latest/download/company-os.zip).
2. Rozbaľte ho. Vznikne priečinok `Moja firma`; môžete ho premenovať a presunúť, kam chcete. Presúvajte vždy celý priečinok: obsahuje aj skryté priečinky `.claude`, `.agents` a `.codex`, bez ktorých sa asistenti nedajú zavolať.
3. Ak už máte podklady (popis práce, profil firmy, komunikačný manuál, staršie poznámky), skopírujte ich do priečinka `Inbox`.
4. Otvorte priečinok v Claude Code alebo Codexe ako projekt.
5. Napíšte: **Začnime nastavenie.**

Ďalej vás prevedie súbor `Začnite tu.md`. Nepotrebujete terminál ani nič inštalovať.

**Inštalácia cez AI agenta:** ak radšej dáte agentovi odkaz na tento repozitár, napíšte mu: *„Nainštaluj mi company-os podľa INSTALL.md v https://github.com/tomasmartincok/company-os“*. Agent postupuje podľa [INSTALL.md](INSTALL.md).

## Kde to funguje

| Aplikácia | Stav |
|---|---|
| Claude Code (terminál, desktop, IDE) | podporované |
| Codex (aplikácia ChatGPT na počítači, CLI, IDE) | podporované |
| ChatGPT alebo Claude na webe | nepodporované: nevidia priečinok vo vašom počítači, takže z neho nečítajú ani doň nezapisujú |

## Na workshope

V priečinku `AI OS/Ukážky` je pracovný list so siedmimi krokmi. Za tri až štyri hodiny si doplníte základ, vytvoríte vlastného AI zamestnanca, popíšete jeho prvý pracovný postup s mapou a vyskúšate ho na dvoch vstupoch.

## Súkromie

Všetko zostáva vo vašom počítači. Nič sa neodosiela na GitHub. Obsah, ktorý asistentovi ukážete, spracúva služba, ktorú na AI používate. Heslá a prístupové údaje do súborov nevkladajte.

---

[Informácie pre správcu repozitára](docs/maintainer/README.md)
