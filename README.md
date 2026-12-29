# company-os

Pracovný systém firmy alebo jednotlivca v obyčajných súboroch, tzv. second brain. AI asistent si z neho číta, kto ste, čo robíte a ako to chcete mať, takže mu to nemusíte v každom rozhovore vysvetľovať znova.

Beží v aplikácii **Codex** (ChatGPT na počítači), **Claude Code** alebo **Google Antigravity**. Voliteľne ho otvoríte aj v Obsidiane.

## Company OS 0.10.0 pre marketing

Chcete získať viac dopytov cez Facebook, ale neviete, o čom písať? **Timea** navrhne témy, rozloží ich v čase a pred zverejnením skontroluje hotové príspevky. **Nina** pripraví texty podľa komunikačného manuálu vašej značky. Ak ho ešte nemáte, pomôže vám vytvoriť prvý profil.

[Stiahnuť Company OS](https://github.com/tomasmartincok/company-os/releases/latest/download/company-os.zip) · [Prvá inštalácia](#inštalácia) · [Aktualizácia z 0.9.0 a starších podporovaných verzií](UPDATE.md)

### Vyskúšajte si to v jednom rozhovore

> Timea, chcem cez Facebook získať dopyty. Navrhni tri témy na budúci týždeň podľa nášho manuálu. Pri každej vysvetli, prečo by mohla zákazníka zaujať.

Vyberte si tému a pokračujte napríklad takto.

> Schvaľujem druhú tému. Nina, priprav krátky príspevok na Facebook. Na záver vyzvi čitateľa, aby nám napísal správu.

V rozbalenom `AI OS/Manuál.html` v časti **Postupy → Marketing** nájdete 18 zručností a samostatný postup na vyhodnotenie obsahu. Z exportu alebo snímky štatistík vám Timea pomôže zistiť, čo sa oplatí zopakovať.

- **Timea** vedie stratégiu, prieskum, plán tém, zadania pre tím a grafiku, kontrolu pred zverejnením a vyhodnotenie.
- **Nina** pripravuje manuál, príspevky, texty z fotiek a článkov, verzie pre siete, úpravy textov, blog, newsletter, web, texty pre Google Ads a odpovede zákazníkom. Má aj 36 šablón.
- Začnite s rýchlym profilom značky. Postupne ho môžete rozšíriť na štandardný a kompletný manuál. Pri viacerých značkách si každá zachová vlastný hlas, pravidlá a históriu.

**Publikujete ručne.** Účty nemusíte prepájať. Balík nevykonáva externé operácie, nespúšťa reklamy a negeneruje obrázky. Pri chýbajúcom prístupe k webu, obrázku alebo štatistikám asistent pomenuje obmedzenie.

[Prehľad marketingových postupov](workspace/AI%20OS/Systém/Marketingové%20postupy.md) · [Pravidlá práce so značkami](workspace/AI%20OS/Systém/Marketing.md)

## Čo priniesla verzia 0.9.0

**Už používate 0.6.0, 0.6.1, 0.6.2, 0.7.0, 0.7.1, 0.8.0 alebo 0.9.0?** Otvorte [návod na aktualizáciu](UPDATE.md). Najprv uvidíte zoznam zmien. Po súhlase vznikne záloha a nová pracovná kópia. Pôvodný priečinok zostane zachovaný.

V offline manuáli pribudli **Mapa firmy** a **Automatizácia**. Na vyskúšanie otvorte rozbalený súbor `AI OS/Manuál.html` a zvoľte ukážkovú firmu. Je oddelená od vašich údajov.

- Prepojte oddelenia, ľudské roly, AI zamestnancov a postupy. Pri každom zdroji alebo nástroji uvidíte, kto ho spravuje a ktoré postupy ovplyvní zmena.
- Porovnajte potenciál, riziká, chýbajúce kontroly a zastupovanie. V kalkulačke vyskúšajte tri scenáre vrátane času na kontrolu človekom, výnimiek a nákladov.
- Povedzte „Oliver, zmapujme jednu opakovanú úlohu.“ Neskôr sa opýtajte „Čo by sme mali automatizovať ako prvé?“ alebo „Navrhni malú skúšku a ako ju vyhodnotíme.“
- [Ako funguje mapa](workspace/AI%20OS/Systém/Kontextová%20mapa.md) · [Metodika hodnotenia](workspace/AI%20OS/Systém/Hodnotenie%20procesov.md)

Výpočty sú pomôckou pri rozhodovaní. Manuál pracuje so zaznamenanými väzbami, nepripája externé služby ani nevykonáva operácie.

## Čo priniesla verzia 0.8.0

### Vyskúšajte na vlastnom projekte

1. **„Založ mi klienta a projekt podľa týchto poznámok.“** Asistent najprv preverí existujúce záznamy. Má šablóny pre klienta, projekt, stretnutie, rozhodnutie, poznatok a nápad.
2. **„Na koho čakáme?“** Prehľad zostaví z kariet klientov a projektov. Pri uloženej zmene stavu obnoví príslušný riadok v `Práca/README.md`.
3. **„Kde sme sa dohodli na termíne?“** Vyhľadávanie s dôkazmi ukáže miesto v pôvodnom dokumente, rozdiely aj to, čo chýba.
4. **„Ulož, kde sme skončili, a počkaj na schválenie.“** Pri návrate v novom chate sa overí konkrétna úloha, posledný výsledok a oprávnenie pokračovať.
5. **„Pri kalkulácii použi tento cenník a bez ceny zastav.“** Pri jednotlivých krokoch možno uviesť vstupy, pravidlá, výstupy a pokyn pri chybe. Pribudli aj v manuáli. Staršie postupy zostávajú použiteľné.
6. **„Skontroluj iba tento projekt.“** Vyberte si rýchlu kontrolu zmien, jednu oblasť alebo úplnú kontrolu po dávkach. Asistent uvedie aj vynechané miesta.
7. **„Nefunguje mi Nina.“** Asistent najskôr overí priečinok a príslušné súbory. Pomoc pri chybách nájdete aj na začiatku dokumentu [Začnite tu](workspace/Začnite%20tu.md).
8. **„Túto opravu používaj len pre tohto klienta.“** Pred trvalou zmenou si potvrdíte presné pravidlo, jeho rozsah a miesto uloženia.

Tieto úlohy spúšťate v rozhovore nad súbormi, ku ktorým má asistent prístup. Na pozadí nič nebeží. Manuál slúži na prezeranie postupov a tímu.

## Čo priniesla verzia 0.7.1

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
- **Timea, marketing.** Navrhne, na čo sa zamerať, pripraví plán a vyhodnotí výsledky z dodaných údajov.
- **Postup Denný zápis s mapou:** poviete „Zapíš dnešok“ a asistent navrhne krátky zápis, čomu ste sa venovali.
- **Second Brain ako LLM Wiki:** poviete „Spracuj inbox“ a asistent nové podklady zaradí, doplní im hlavičku a prepojí ich so súvisiacimi súbormi. Na „Skontroluj Second Brain“ nájde chýbajúce hlavičky, nefunkčné odkazy a duplicity a opraví iba schválené.
- **Profily** o vás a vašej firme, **pracovnú tabuľu** a **denník**, aby ste v novom rozhovore pokračovali tam, kde ste skončili.
- **Manuál** v prehliadači so záložkami Prehľad, AI tím, Postupy, Mapa firmy a Automatizácia: štruktúra tímu, ako koho zavolať a postupy v kategóriách, každý s textom aj mapou.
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

| Aplikácia | Oliver | Nina | Timea |
|---|---|---|---|
| Claude Code | `/asistent` | `/nina`; ako samostatný subagent `@` a výber `nina (agent)` | `/timea` |
| Codex v aplikácii ChatGPT | `@Oliver` | `@Nina` | `@Timea` |
| Codex CLI alebo IDE | `$asistent` | `$nina` | `$timea` |
| Google Antigravity | `/asistent` | `/nina` | `/timea` |
| hocikde | „Oliver, …“ | „Nina, …“ | „Timea, …“ |

Príkazy sa objavia v **novom rozhovore** otvorenom v tomto priečinku.

## Keď niečo nefunguje

| Problém | Riešenie |
|---|---|
| Agent hovorí, že nemá prístup k súborom | ste v ChatGPT alebo Claude na webe. Otvorte priečinok v Codexe alebo Claude Code. |
| Po inštalácii je váš priečinok prázdny | rozhovor nebol otvorený vo vašom priečinku a systém sa nainštaloval inde. Opýtajte sa agenta: „Do ktorého priečinka si inštaloval?“ Potom otvorte ako projekt svoj priečinok a inštalačnú vetu vložte znova. |
| V novom rozhovore asistent o vás nič nevie alebo nepozná Olivera | overte umiestnenie a vyplnenie profilov. Opýtajte sa: „V akom priečinku pracuješ?“ Ak to nie je ten váš, vyberte ho v aplikácii a otvorte nový rozhovor. |
| Nový zamestnanec sa nedá zavolať príkazom | overte povolenie na zápis do `.claude`, `.agents` alebo `.codex`. Napíšte „Skontroluj tím“ a povolenie potvrďte. |
| `/nina` alebo `@Nina` sa neobjaví | otvorte nový rozhovor v koreni priečinka (tam, kde je `AGENTS.md`). Ak to nepomôže, reštartujte aplikáciu a napíšte „Skontroluj tím“. Ak je profil dostupný, skúste aj oslovenie „Nina, …“. |
| Codex hlási `unknown agent_type` | priečinku nie je udelená dôvera. Pri otvorení potvrďte, že mu dôverujete. |
| V priečinku chýba `.agents` alebo `.codex` po inštalácii v Codexe | nepotvrdili ste povolenie zápisu do skrytých priečinkov. Napíšte agentovi: „Dokonči kopírovanie .agents a .codex podľa INSTALL.md.“ a povolenie potvrďte. |
| Po presune chýbajú asistenti | presunuli ste priečinok bez skrytých priečinkov `.claude`, `.agents`, `.codex`. Presuňte celý priečinok. |
| Asistent zakladá vlastné priečinky | povedzte mu: „Drž sa štruktúry z AGENTS.md.“ |

## Súkromie

Všetko zostáva vo vašom počítači. Nič sa neodosiela na GitHub. Obsah, ktorý asistentovi ukážete, spracúva služba, ktorú na AI používate. Heslá a prístupové údaje do súborov nevkladajte.

---

[Informácie pre správcu repozitára](docs/maintainer/README.md)
