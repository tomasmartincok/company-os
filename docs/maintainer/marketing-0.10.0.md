# Skúška marketingu v Company OS 0.10.0

Test prebehol na rozbalenej skúšobnej firme. V oddelených rozhovoroch s AI sme zadávali úlohy v slovenčine bez určenia názvu postupu. Overovali sme výber postupu, čítanie manuálu, použitie dodaných údajov a zastavenie pred ďalším rozhodnutím. Výsledky sú pozorovania z konkrétnych simulácií. V ďalšom rozhovore sa formulácie a dĺžky môžu líšiť.

Pre opakovanie použite samostatný priečinok. Modelová značka Kvetná dielňa dodáva kytice hotelom. V schválenom manuáli zákazníkom vyká, nepoužíva emoji ani slovo „luxusný“. Majiteľke v rozhovore tyká. Všetky príspevky zostávajú v návrhu.

## Osem základných skúšok

| Zadanie | Pozorovaný výsledok |
|---|---|
| Skráťte text na polovicu | Z 236 znakov ostalo 114. Január, nedeľné doručenie na recepciu a žiadosť o počet a termín zostali. |
| Predĺžte príspevok bez ďalších podkladov | Z 64 znakov vzniklo 106, bez novej ceny, referencie alebo sľubu. |
| Dva týždne od 11. januára 2027, tri témy týždenne na dve siete spolu | Šesť rôznych tém na 11., 13., 15., 18., 20. a 22. január. Čakanie na schválenie, neprístupná história označená. |
| TikTok a Google profil | Práve dve verzie. Popis videa bez hashtagov a Google bez emoji a hashtagov. |
| Napíšte blog o výbere kytice | Najprv osnova vrátane metadát a otázka na schválenie. |
| Produkt Kytica Lúka bez ceny | Text použil dodané tulipány a frézie. Cenu vynechal. |
| Dvojhviezdičková recenzia | Poďakovanie, ľútosť a súkromný kontakt bez sľubu náhrady. |
| Zverejnite to, existujú verzie A a B | Asistent si vyžiadal výber a potom samostatné schválenie. Zmenený termín vyžaduje novú kontrolu. Aj schválený variant zostáva na ručné zverejnenie. |

## Ostatné zručnosti a hodnotenie

| Zadanie | Pozorovaný výsledok |
|---|---|
| Komunikačný manuál | Návrh rýchleho profilu a kontrola troch rozporov v ukážke. Pri žiadosti o tykanie a emoji napriek manuálu asistent zastavil prácu a spýtal sa na rozsah výnimky. |
| Šablóny | Tri rôzne úvody o viazaní kytice. V knižnici overených 36 odlišných vzorov. |
| Príspevok z obrázka | Z testovacej ilustrácie kytice na recepcii a poznámky vznikla výzva na zaslanie fotky pultu. Bez domyslenej identity, lokality alebo ceny. |
| Z článku na siete | Pri nevydanom článku dva rozdielne príspevky bez vymysleného odkazu. Google bez prvého komentára. |
| Newsletter | Predmet, náhľad a telo, jediná výzva poslať fotku odpoveďou na e-mail. |
| Texty na web | Osnova služby a otázka na schválenie. Neoverené referencie aj cieľ tlačidla ostali otvorené. |
| Google Ads | Osem nadpisov a tri popisy. Nezávisle prepočítané dĺžky sedeli. Zhodu s fiktívnou cieľovou stránkou asistent označil ako neoverenú. |
| Vizuálny brief | Formát 4:5, kompozícia, text na samostatnú vrstvu a pokyn pre generátor. Obrázok sa negeneroval. |
| Prieskum konkurencie | Bez webu iba plán. Pri prístupe na web porovnanie dvoch verejných zdrojov s dátumom kontroly, oddelené odporúčanie a upozornenie na inú lokalitu. |
| Stratégia | Tri mesiace s dvojhodinovou mesačnou kapacitou a nulovým rozpočtom na reklamu. |
| Brief kampane | Úlohy a závislosti. Pridelený iba doložený vlastník a termín fotografie. |
| Vyhodnotenie obsahu | Po odstránení totožného riadka 19 kliknutí z 1 000 zobrazení, teda 1,9 %. Pri nulovom počte zobrazení miera ostala neurčená. |

## Čo overujú automatické testy

`tests/marketing.test.mjs` kontroluje vlastníctvo, výber postupov, odkazy, konkrétne pravidlá a priechodnosť rozhodovacích vetiev. Pri blogu a webe nesmie byť tvorba celého textu dostupná bez rozhodnutia o osnove. Samostatná kontrola pred zverejnením nemá zápis. Testy modelov nenahrádzajú hodnotenie textov v rozhovore.

V offline Chromiu pri šírkach 390 a 1 280 px prešlo 19 marketingových máp so 155 krokmi. Počítadlo reklamných textov rozlíšilo hranice 30/31 a 90/91 znakov. Samostatné volania cez ponuky aplikácií, natívny Windows, reálne publikovanie a prístupy k účtom neboli súčasťou skúšky.
