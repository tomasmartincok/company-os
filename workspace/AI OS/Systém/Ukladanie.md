---
type: "guide"
status: "active"
created: "2026-11-23"
updated: "2026-12-29"
owner: "neurčený"
source: "company-os 0.10.0"
ai-generated: true
tags: ["guide", "🤖"]
---

# Ukladanie a prepájanie

> **Súvisí s:** [[AI OS/Systém/Metadáta.md|Metadáta]] · [[Pracovná tabuľa.md|Pracovná tabuľa]]

## Nový dokument

Vyhľadaj názov aj známe varianty v príslušnom zozname a skontroluj cieľový priečinok. Pri zhode doplň existujúci záznam, pri nejasnej totožnosti sa opýtaj. Pri novom použi kópiu príslušného súboru z `AI OS/Systém/Šablóny/`. Vlastná dohodnutá šablóna má prednosť. Zachovaj zvolenú štruktúru firmy aj vlastné polia. Cesty odvodzuj z existujúcich priečinkov, názov klienta nesmie zmeniť cieľ mimo firmy. Pri kolízii mena nič neprepisuj.

| Vzor | Umiestnenie kópie |
|---|---|
| [[AI OS/Systém/Šablóny/Klient.md\|Klient]] | `Práca/<skupina>/<klient>/prehľad.md` |
| [[AI OS/Systém/Šablóny/Projekt.md\|Projekt]] | `prehľad.md` v priečinku projektu pri klientovi alebo v skupine projektov. Prepoj s klientom, ak je známy. |
| [[AI OS/Systém/Šablóny/Stretnutie.md\|Stretnutie]] | Pri subjekte, názov podľa dátumu a témy. Oddel návrhy od dohôd. |
| [[AI OS/Systém/Šablóny/Rozhodnutie.md\|Rozhodnutie]] | Pri subjekte, ak rozhodnutie potrebuje vlastný dokument. Do jeho prehľadu alebo `Prehľad firmy.md` pridaj iba odkaz. Krátku dohodu stačí zapísať priamo do prehľadu. |
| [[AI OS/Systém/Šablóny/Poznatok.md\|Poznatok]] | `Znalosti/Poznatky/` so zdrojmi a mierou istoty |
| [[AI OS/Systém/Šablóny/Nápad.md\|Nápad]] | `Znalosti/Nápady/`, jedna myšlienka na súbor |

V kópii doplň skutočné dátumy, vlastníka, pôvod, názov, polia a odkazy podľa Metadát. Nahraď všetky zástupné texty vrátane značky vydania v source. Neznáme údaje označ „nezistené“ alebo null. Prázdne odkazy vynechaj. Pred uložením over, že údaje patria správnemu subjektu. Skúšky zostávajú v `AI OS/Ukážky/<vetva>/`. Zmeny šablón platia iba pre budúce kópie.

Pri kartách oddelení, rolí, zdrojov, nástrojov a automatizácií použi vzory a umiestnenie podľa [[AI OS/Systém/Kontextová mapa.md|mapy firmy]]. Adresáre vytváraj iba na základe potreby pri schválenom uložení.

Pri marketingovej úlohe najprv otvor [[AI OS/Systém/Marketing.md|pravidlá pre značky]]. Použi existujúce umiestnenie a schválený rozsah. Šablóny manuálu, registra, histórie a výsledkov sú prázdne vzory. Do súborov systému nevkladaj údaje používateľa.

## Prehľad klientov a projektov

1. Zdrojom stavu je karta subjektu. Po povolenej zmene stavu, termínu, dokončenia či ďalšieho kroku aktualizuj kartu a z nej príslušný riadok v časti „Prehľad klientov a projektov“ v `Práca/README.md`. Ak časť chýba, pridaj ju bez zmeny ostatného obsahu. Po prvom uložení odstráň iba prázdnu zástupnú vetu „Zatiaľ prázdne.“ v starom zozname. Identifikátorom je cesta ku karte. Jeden riadok na cestu, aj pri opakovanej úprave. Po zápise over odkaz a zhodu so zdrojom.
2. Pri otázke „Na koho čakáme?“ alebo „Ukáž projekty“ načítaj zoznam a over relevantné karty vrátane doteraz nezaradených prehľadov. Zobraz v chate tabuľku s odkazmi. Pri samotnej otázke nič nezapisuj. Na pokyn „Obnov prehľad“ zosúlaď iba túto časť podľa dostupných kariet. Zachovaj vlastné poznámky, nedostupné zdroje označ na preverenie.
3. V tabuľke uveď názov a odkaz, typ, klienta, stav, termín, na koho sa čaká, ďalší krok a dátum aktualizácie. Pri staršom formáte vychádzaj z výslovných údajov v texte. Bez údajov odpovedz „nezistené“. Chýbajúce karty, rozpory a obmedzený rozsah priznaj.
4. Meškanie znamená uplynutý potvrdený termín pri otvorenom projekte. Čakanie na klienta vyžaduje doloženého adresáta. Na „tento mesiac“ použi dátum dokončenia, na „dlho bez kontaktu“ skutočný posledný kontakt a dohodnutú hranicu. Dátum úpravy súboru na to nestačí. Vypíš aj otvorené projekty bez ďalšieho kroku, ak sa na ne používateľ pýta.

## Odkazy

- Pod nadpis pridaj riadok „Súvisí s“ s najviac piatimi odkazmi.
- Odkaz píš s celou cestou od koreňa priečinka: `[[Práca/Klienti/Lipa/prehľad.md|Lipa]]`. Nepouži `./` ani `../`. V tabuľke oddeľ názov znakom `\|`, napríklad `[[Práca/Klienti/Lipa/prehľad.md\|Lipa]]`.
- Nový dokument pridaj raz do najbližšieho existujúceho zoznamu. Pri kartách použi prehľad vyššie.
- Neodkazuj na súbor, ktorý ešte neexistuje.

## Denník

Do `Denník/RRRR-MM-DD.md` zapisuj iba podľa postupu `denny-zapis`: keď o to používateľ požiada alebo keď zápis na konci práce ponúkneš a on ho potvrdí. Blok je krátky: čo sa urobilo (s odkazom), čo sa rozhodlo, čo je ďalší krok. Staršie bloky nemeň. Ak súbor neexistuje, vytvor ho s hlavičkou typu `daily`.

## Pracovná tabuľa

Úloha má stav a jeden ďalší krok. Hotovú presuň do časti Hotovo s dátumom. Podrobnosti na tabuľu nepíš; odkáž na dokument.
