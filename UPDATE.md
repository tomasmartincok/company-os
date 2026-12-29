# Ako prejsť na Company OS 0.9.0

Platí pre rozbalenú verziu 0.6.0, 0.6.1, 0.6.2, 0.7.0, 0.7.1 alebo 0.8.0. Ak začínate s prázdnym priečinkom, použite [prvú inštaláciu](INSTALL.md). Pri bežnej práci Python nepotrebujete. Na tento jednorazový prechod treba Python 3.10 alebo novší.

## Postup s asistentom

V pôvodnom priečinku napíšte asistentovi túto požiadavku.

> Chcem prejsť na Company OS 0.9.0 podľa https://github.com/tomasmartincok/company-os/blob/v0.9.0/UPDATE.md. Najprv mi ukáž presnú cestu, zmeny a konflikty. Počkaj na môj súhlas.

1. Overte, že máte otvorenú správnu firmu. Stiahnite všetky súbory na disk, dokončite synchronizáciu a pozastavte ju. Počas prechodu zavrite ostatné aplikácie upravujúce dáta. V rodičovskom priečinku potrebujete miesto na dve ďalšie kópie a rovnaké súkromie ako pri origináli. Pri zdieľanom úložisku overte prístupy. Ak má priečinok odkazy alebo špeciálne súbory, aktualizátor môže skončiť bez výsledku.
2. Do samostatného priečinka mimo firmy stiahnite z [vydania 0.9.0](https://github.com/tomasmartincok/company-os/releases/tag/v0.9.0) prílohy [update.py](https://github.com/tomasmartincok/company-os/releases/download/v0.9.0/update.py), [company-os.zip](https://github.com/tomasmartincok/company-os/releases/download/v0.9.0/company-os.zip) a [SHA256SUMS](https://github.com/tomasmartincok/company-os/releases/download/v0.9.0/SHA256SUMS). Porovnajte SHA-256 oboch súborov so zoznamom. Pri nezhode zastavte. ZIP nerozbaľujte cez starú verziu.
3. V priečinku so stiahnutými súbormi spustite náhľad. Nahraďte cestu skutočným umiestnením firmy. Vo Windows môžete použiť príkaz `py -3` namiesto `python3`.

```sh
python3 -I -B update.py "/cesta/Moja firma"
```

4. Náhľad nič nezapisuje. Ukážte vlastníkovi zdroj, zálohu, cieľ a dotknuté súbory. Pri konflikte zachovajte pôvodnú firmu. Porovnajte oba texty a dohodnite zlúčenie v samostatnej pracovnej kópii. Automatické prepísanie konfliktu nie je podporované. Až po schválení konkrétnych zmien spustite rovnaký príkaz s prepínačom.

```sh
python3 -I -B update.py "/cesta/Moja firma" --apply
```

5. Po hlásení OK otvorte **Moja firma - 0.9.0** ako nový projekt. Overte osobný profil, pracovnú tabuľu, prílohu, vlastného zamestnanca a postup v manuáli. V novom chate zadajte „Otestuj Second Brain bez zápisu.“ Skúste aj „Pokračuj v poslednej úlohe, iba mi ukáž ďalší krok.“ Pred pokračovaním skontrolujte odkazy s absolútnou cestou a prepojenia externých služieb. Synchronizáciu obnovte až po kontrole prístupov.

Po prechode zostane pôvodný zoznam v `Inbox/README.md` zachovaný. Keď poviete „Spracuj inbox“, asistent preverí aj staršie odklady v časti Spracované. Pri prvom novom odklade doplní chýbajúcu časť Odložené. Vlastné postupy zostávajú v pôvodnom znení. Ak ste upravili priamo niektorý dodaný postup, pri konflikte aktualizátor zastaví prechod ešte pred vytvorením kópií.

## Čo overiť pri prechode z 0.8.0

- V `AI OS/Manuál.html` otvorte záložky **Mapa firmy** a **Automatizácia**. Overte aj doterajšie mapy postupov a vlastných zamestnancov. Doterajšie postupy môžete používať bez dopĺňania údajov o firme.
- Porovnajte so zálohou vlastnú šablónu, kartu projektu, prílohu, priradenie postupu, otvorenú úlohu aj miesto, kde ste skončili. Skontrolujte tiež staršie odklady v Inboxe a poznámky v priečinku `Práca/Firma/`, ak ho používate.
- Mapa firmy je voliteľná. Aktualizácia sama nezaradí vaše dokumenty do mapy, nespustí automatizácie ani nezmení prístupy. Začať môžete vetou „Oliver, pomôž mi zmapovať jeden pracovný postup. Najprv mi ukáž návrh.“

### Keď náhľad ohlási konflikt

Aktualizátor zachová poradie pôvodných položiek v registri a doplní chýbajúce postupy vydania. Pri prechode z 0.8.0 pribudnú `mapovanie-firmy`, `hodnotenie-automatizacie` a `navrh-automatizacie`. Pri starších vydaniach pribudnú aj `vyhladavanie-informacii` a `riesenie-problemov`.

Ak sa ID zhoduje s vaším vlastným postupom, aktualizácia sa zastaví. Rovnako postupuje pri neznámom formáte registra, duplicitách, chýbajúcich súboroch alebo nezhode vlastného `model.yaml` a jeho kópie `model.js`. V pracovnej kópii overte, ktorá verzia platí, a zosúlaďte zdroj, kópiu, odkazy aj register. Potom zopakujte náhľad.

Ak už máte vlastné údaje na mieste nového registra `AI OS/Postupy/_mapa/register.js` alebo odlišný súbor s názvom novej šablóny v `AI OS/Systém/Šablóny/`, najprv ich porovnajte v samostatnej kópii. Pôvodný priečinok nechajte bez zmien.

## Ako sú chránené údaje

Aktualizátor pracuje lokálne. Porovnáva súbory s obsahom pôvodných vydaní. Zachová profily používateľa a firmy, tabuľu, denník, prácu, poznámky, Inbox aj vlastné súbory. V `AGENTS.md` vie pridať vlastné riadky tímu v pôvodnom formáte. Pri súčasnej zmene pravidiel na oboch stranách prechod zastaví. Môže sa to stať aj vtedy, keď ste v `AGENTS.md` premenovali Olivera. V tom prípade ponechajte svoje meno asistenta a pravidlá zosúlaďte v samostatnej kópii. Rozdiel iba v značke verzie nevyžaduje prepísanie vlastného obsahu.

Ak ste menili Ninu, aktualizátor ponechá váš profil aj jeho zhodnú kópiu pre manuál. Ak sa líšia, zastaví sa. Pred trvalým učením má prednosť potvrdenie podľa `AGENTS.md`, aj keď starší profil hovorí inak.

Vlastný súbor `Práca/README.md` zostane zachovaný. Ak v ňom chýba prehľad klientov a projektov, asistent ho doplní pri prvej schválenej aktualizácii prehľadu.

Pôvodný priečinok zostáva na mieste. Vedľa neho vznikne samostatná záloha a nová verzia. Aktualizátor porovná obsah súborov vrátane skrytých podľa SHA-256 a overí aj priečinky. Kontrola nepokrýva históriu cloudových verzií, oprávnenia zdieľania ani nastavenia mimo firmy.

## Návrat

Pri chybe alebo neúspešnej skúške otvorte pôvodný priečinok. Ak chýba, skopírujte overený priečinok „Moja firma - zaloha pred 0.9.0“ do nového prázdneho umiestnenia. Zmeny vytvorené po prechode preneste zvlášť po kontrole. Nedokončené kópie nepoužívajte. Existujúci cieľ ani zálohu aktualizátor neprepíše. Nič automaticky nemažte.
