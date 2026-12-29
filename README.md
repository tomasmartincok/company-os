# company-os

Pracovný systém firmy alebo jednotlivca v obyčajných súboroch, tzv. second brain. AI asistent si z neho číta, kto ste, čo robíte a ako to chcete mať, takže mu to nemusíte v každom rozhovore vysvetľovať znova.

Beží v aplikácii **Codex** (ChatGPT na počítači), **Claude Code** alebo **Google Antigravity**. Voliteľne ho otvoríte aj v Obsidiane.

## Čo sa mení vo verzii 0.7.1

**Už používate 0.6.0, 0.6.1, 0.6.2 alebo 0.7.0?** Otvorte [návod na aktualizáciu](UPDATE.md). Najprv uvidíte zoznam zmien. Po súhlase vznikne záloha a nová pracovná kópia. Pôvodný priečinok zostane zachovaný.

- Pri odloženom podklade vidíte dôvod aj podmienku návratu. Asistent preverí aj odklady zo starších verzií.
- Ak skúšku zavolania zamestnanca odložíte, na pracovnej tabuli zostane úloha overiť ho.
- Aj prvý súbor v Denníku vznikne až po potvrdení návrhu. Zápis môžete zrušiť.
- Postup môžete uložiť do manuálu a priradiť ho špecialistovi, keď ho pridáte do tímu.

## Čo priniesla verzia 0.7.0

- Asistent vyberá podklady podľa piatich otázok. Pri rozdielnych cenách ukáže oba zdroje a počká na rozhodnutie.
- Zamestnanec určuje zodpovednosť, postup opisuje kroky. Profil v súbore `SKILL.md` funguje priamo v chate. Samostatnú prácu môžete delegovať, ak to aplikácia aj profil umožňujú.
- Na zápis zo stretnutia stačí jednoduchý postup. Pre objednávku s výnimkami použite pokročilý. Oba obsahujú kontrolu výsledku aj rozhodnutie človeka.
- V novom rozhovore skúste „Pokračuj v poslednej úlohe.“ Asistent má overiť posledný krok, podklady aj chýbajúce schválenia.
- „Otestuj Second Brain bez zápisu.“ preverí šesť situácií a ukáže, čo treba doplniť.

## Čo dostanete hneď po inštalácii

- **Oliver, hlavný asistent:** prevedie vás nastavením, pomáha plánovať, vytvára nové postupy a AI zamestnancov.
- **Nina, copywriterka:** píše a kontroluje texty podľa vašej značky, krátkymi vetami a bez vymyslených faktov. Zavoláte ju `/nina` v Claude Code a Antigravity alebo `@Nina` v Codexe.
- **Postup Denný zápis s mapou:** poviete „Zapíš dnešok“ a asistent navrhne krátky zápis, čomu ste sa venovali.
- **Second Brain ako LLM Wiki:** poviete „Spracuj inbox“ a asistent nové podklady zaradí, doplní im hlavičku a prepojí ich so súvisiacimi súbormi. Na „Skontroluj Second Brain“ nájde chýbajúce hlavičky, nefunkčné odkazy a duplicity a opraví iba schválené.
- **Profily** o vás a vašej firme, **pracovnú tabuľu** a **denník**, aby ste v novom rozhovore pokračovali tam, kde ste skončili.
- **Manuál** v prehliadači so záložkami Prehľad, AI tím a Postupy: štruktúra tímu, ako koho zavolať a postupy v kategóriách, každý s textom aj mapou.
- **Pravidlá pre AI** v jednom čitateľnom súbore `AGENTS.md`, ktorý si môžete upraviť.

## Čo potrebujete

| | |
|---|---|
| Aplikácia | Codex (aplikácia ChatGPT na počítači), Claude Code (desktopová aplikácia Claude, záložka Code) alebo Google Antigravity |
| Účet | ChatGPT, Claude alebo Google s predplatným, ktoré zahŕňa Codex, Claude Code, resp. Antigravity (napríklad Google AI Pro); overte si to pred workshopom |
| Počítač | macOS alebo Windows |

ChatGPT, Claude ani Gemini **v prehliadači** či v bežnom chate nestačia: nevidia priečinok vo vašom počítači, takže doň nevedia nič zapísať. Potrebujete Codex, záložku Code v aplikácii Claude alebo Antigravity.

## Inštalácia

### Cez AI agenta (odporúčané)

1. Vytvorte prázdny priečinok, napríklad `Dokumenty/Moja firma`.
2. Otvorte ho ako projekt v Codexe alebo Claude Code. V Codexe potvrďte, že priečinku dôverujete.
3. Napíšte:

   ```text
   Nainštaluj mi company-os do tohto priečinka. Stiahni súbor https://raw.githubusercontent.com/tomasmartincok/company-os/main/INSTALL.md, prečítaj ho celý a postupuj presne podľa neho.
   ```

4. Agent napíše, do ktorého priečinka inštaluje. Skontrolujte, že je to ten váš. Potom stiahne systém, overí ho a rovno pokračuje nastavením. Aplikácia sa vás opýta na povolenie stiahnuť súbor a zapisovať. Codex sa navyše osobitne pýta na zápis do skrytých priečinkov `.agents` a `.codex`. Povoľte to, bez nich sa zamestnanci nebudú dať zavolať.

### Ručne

1. Stiahnite [company-os.zip](https://github.com/tomasmartincok/company-os/releases/latest/download/company-os.zip) a rozbaľte ho. Vznikne priečinok `Moja firma`; môžete ho premenovať a presunúť. Presúvajte vždy celý priečinok: obsahuje aj skryté priečinky `.claude`, `.agents` a `.codex`, bez ktorých sa asistenti nedajú zavolať.
2. Otvorte ho ako projekt v Codexe, Claude Code alebo Antigravity a napíšte **„Začnime nastavenie.“**

Ak už máte podklady (popis práce, profil firmy, komunikačný manuál, staršie poznámky), skopírujte ich do priečinka `Inbox`. Asistent ich použije pri nastavení.

## Ako sa s ním pracuje: tri fázy

| Fáza | Čo napíšete | Výsledok |
|---|---|---|
| **1. Nastavenie** (asi 20 min) | „Začnime nastavenie.“ | asistent pozná vás, vašu prácu a priority. Overíte to v novom rozhovore otázkou „Čo o mne vieš?“ |
| **Vyskúšanie** (10 min) | `/nina` alebo `@Nina` a váš text; „Zapíš dnešok.“ | vidíte hotového AI zamestnanca a hotový postup s mapou |
| **2. Popis postupu** | „Chcem si popísať postup pre [opakovaná úloha].“ | váš prvý postup s mapou v manuáli |
| **3. Vlastný AI zamestnanec** | „Chcem si vytvoriť AI zamestnanca pre [oblasť].“ | zamestnanec, ktorého zavoláte príkazom a ktorý vykonáva váš postup. Texty už robí Nina, vyberte si inú oblasť, napríklad objednávky, obchod alebo administratívu. |

Po každej fáze asistent sám ponúkne ďalšiu. Podrobné prompty sú v priečinku v súbore `AI OS/Ukážky/Pracovný list.md`.

## Ako zavoláte AI zamestnanca

| Aplikácia | Oliver | Nina |
|---|---|---|
| Claude Code | `/asistent` | `/nina`; ako samostatný subagent `@` a výber `nina (agent)` |
| Codex v aplikácii ChatGPT | `@Oliver` | `@Nina` |
| Codex CLI alebo IDE | `$asistent` | `$nina` |
| Google Antigravity | `/asistent` | `/nina` |
| hocikde | „Oliver, …“ | „Nina, …“ |

Príkazy sa objavia v **novom rozhovore** otvorenom v tomto priečinku.

## Keď niečo nefunguje

| Problém | Riešenie |
|---|---|
| Agent hovorí, že nemá prístup k súborom | ste v ChatGPT alebo Claude na webe. Otvorte priečinok v Codexe alebo Claude Code. |
| Po inštalácii je váš priečinok prázdny | rozhovor nebol otvorený vo vašom priečinku a systém sa nainštaloval inde. Opýtajte sa agenta: „Do ktorého priečinka si inštaloval?“ Potom otvorte ako projekt svoj priečinok a inštalačnú vetu vložte znova. |
| V novom rozhovore asistent o vás nič nevie alebo nepozná Olivera | rozhovor nie je otvorený vo vašom priečinku. Opýtajte sa: „V akom priečinku pracuješ?“ Ak to nie je ten váš, vyberte ho v aplikácii a otvorte nový rozhovor. |
| Nový zamestnanec sa nedá zavolať príkazom | pri jeho vytváraní ste nepovolili zápis do `.claude`, `.agents` alebo `.codex`. Napíšte „Skontroluj tím“ a povolenie potvrďte. |
| `/nina` alebo `@Nina` sa neobjaví | otvorte nový rozhovor v koreni priečinka (tam, kde je `AGENTS.md`). Ak to nepomôže, reštartujte aplikáciu a napíšte „Skontroluj tím“. Oslovenie menom („Nina, …“) funguje vždy. |
| Codex hlási `unknown agent_type` | priečinku nie je udelená dôvera. Pri otvorení potvrďte, že mu dôverujete. |
| V priečinku chýba `.agents` alebo `.codex` po inštalácii v Codexe | nepotvrdili ste povolenie zápisu do skrytých priečinkov. Napíšte agentovi: „Dokonči kopírovanie .agents a .codex podľa INSTALL.md.“ a povolenie potvrďte. |
| Po presune chýbajú asistenti | presunuli ste priečinok bez skrytých priečinkov `.claude`, `.agents`, `.codex`. Presuňte celý priečinok. |
| Asistent zakladá vlastné priečinky | povedzte mu: „Drž sa štruktúry z AGENTS.md.“ |

## Súkromie

Všetko zostáva vo vašom počítači. Nič sa neodosiela na GitHub. Obsah, ktorý asistentovi ukážete, spracúva služba, ktorú na AI používate. Heslá a prístupové údaje do súborov nevkladajte.

---

[Informácie pre správcu repozitára](docs/maintainer/README.md)
