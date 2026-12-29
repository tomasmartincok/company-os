---
type: "guide"
status: "active"
created: "2026-12-29"
updated: "2026-12-29"
owner: "neurčený"
source: "company-os 0.10.0"
ai-generated: true
tags: ["guide", "🤖"]
---

# Hodnotenie potenciálu automatizácie

> **Súvisí s:** [[AI OS/Systém/Kontextová mapa.md|Mapa firmy]] · [[AI OS/Postupy/hodnotenie-automatizacie/model.yaml|Hodnotenie]] · [[AI OS/Postupy/navrh-automatizacie/model.yaml|Plán skúšky]]

## Prvý rozhovor

Vyber konkrétnu opakovanú prácu. Over dnešný stav, počet prípadov za typický mesiac, čas všetkých ľudí na prípad a podiel výnimiek. Pýtaj sa, koľko trvá príprava, kontrola a opravy s AI, aké chyby sa vyskytujú a čo by znamenala chyba pre klienta. Kto rozhoduje? Máme spoľahlivý zdroj, oprávnenia a spôsob kontroly? Koľko stojí zavedenie a prevádzka? Neznáme nechaj ako null alebo vynechaj. Nulu zapíš iba vtedy, ak je potvrdená.

Pred hodnotením zisti, kto a na akom podklade urobil odhad. Objem, vzorku, počet ľudí, frekvenciu a následky chýb, dôvod každého bodu a predpoklady zdokumentuj pri pilote. Pri kombinácii odhadov a meraní označ celé hodnotenie ako odhad. Dôverné sumy neuvádzaj v modeli, ak ich nemajú vidieť všetci používatelia manuálu. Kalkulačka umožňuje skúšobné hodnoty bez zápisu do súborov.

## Vstupy modelu

Voliteľný blok v koreni `model.yaml` vedľa `process` a `nodes`. Ukážkové hodnoty nenahrádzajú údaje používateľa.

```yaml
automation:
  current_level: L1
  target_level: L2
  monthly_volume: 40
  minutes_current: 30
  minutes_assisted: 10
  exceptions_percent: 25
  maintenance_hours_month: 1
  hourly_rate: 25
  monthly_cost: 25
  setup_cost: 1200
  repeatability: 5
  rules_clarity: 4
  data_readiness: 4
  business_value: 5
  implementation_ease: 4
  risk: medium
  human_approval: true
  evidence: estimated
```

Úrovne sú L0 ručne, L1 jednotlivá pomoc AI, L2 postup s kontrolou človeka a L3 prepojené systémy. Cieľová úroveň je návrh. Po pilote možno doplniť skutočne namerané mesačné hodnoty `actual_hours_saved`, `actual_net` v eurách a dátum `measured_on` v tvare "RRRR-MM-DD". Uchovaj pôvodný odhad, obdobie aj odkaz na dôkaz. Len ak vstupy vychádzajú z merania, nastav `evidence: measured`. Samotná zmena v kalkulačke je vždy skúšobná.

## Skóre od 0 do 100

Pracovná metodika pre výber pilotu. Pri každom kritériu vyber jeden celý bod od 0 do 5, opretý o dôkaz. Bez podkladov nechaj neznáme. Skóre vznikne iba pri úplných šiestich kritériách. Sčítaj súčiny bodov a váh v percentách a vydeľ piatimi. Časové body vypočíta manuál.

| Kritérium a váha | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Čistá úspora za mesiac 25 % | ≤ 0 h | nad 0 do 2 h bez 2 | 2 až pod 5 h | 5 až pod 10 h | 10 až pod 20 h | aspoň 20 h |
| Opakovateľnosť 20 % | každý prípad iný | spoločný začiatok | pár rovnakých krokov | väčšina krokov rovnaká | stabilný postup s výnimkami | rovnaký postup aj výstup |
| Jasnosť pravidiel 15 % | bez pravidiel | iba intuícia | časť pravidiel spísaná | bežné prípady popísané | aj výnimky | aj overené kritériá kontroly |
| Pripravenosť dát 15 % | nedostupné | len papier | ručný prepis | digitálne s medzerami | spoľahlivý zdroj | overené štruktúrované dáta |
| Prínos pre firmu 15 % | bez prínosu | drobný komfort | menej opráv | citeľne lepšia kvalita | významná prevencia chýb | zásadný doložený vplyv |
| Jednoduchosť zavedenia 10 % | zatiaľ nemožné | vlastný vývoj | viac integrácií | jedna integrácia | nastavenie nástroja | stačí úprava postupu |

Pásma sú 80–100 prioritný pilot, 65–79 vysoký potenciál, 45–64 úprava procesu alebo dát, 25–44 čiastková asistencia, 0–24 nízka priorita. Rovnaké skóre môže viesť k rôznym odporúčaniam podľa rizika a pripravenosti. Neúplný časový údaj alebo bodovanie znamená chýbajúce skóre. Chýbajúce náklady bránia spoľahlivému prepočtu návratnosti.

## Čas, prínos a návratnosť

- Štandardné prípady = mesačný počet × (1 − percento výnimiek / 100). Ručné výnimky sa nemenia.
- Čisté hodiny = štandardné prípady × (minúty dnes − minúty s AI vrátane kontroly) / 60 − hodiny údržby. Spočítaj skutočný čas ľudí, nie dobu čakania. Čas údržby nezapočítaj druhýkrát do nákladov.
- Mesačný prínos = čisté hodiny × využiteľná hodnota hodiny v € − mesačné náklady na nástroje v €. Uvoľnená kapacita sama nezaručuje úsporu výdavkov.
- Návratnosť v mesiacoch = jednorazová cena zavedenia / kladný mesačný prínos. Pri nule alebo strate sa investícia pri týchto predpokladoch nevráti. Bez ceny zavedenia návratnosť neuvádzaj.
- Realistický scenár používa zadané hodnoty. Konzervatívny uberá a optimistický pridáva 25 % absolútnej hodnoty rozdielu času na jeden prípad. Čas s AI nemôže byť záporný. Objem, výnimky, údržba aj náklady ostávajú rovnaké. Nejde o štatistický interval.
- Príklad vyššie dáva 9 h, 200 € mesačne, 6 mesiacov návratnosti a 82 bodov.

## Riziká a ďalší krok

Riziko urči oddelene. `low` je ľahko vratná interná príprava, `medium` vyžaduje kontrolu výsledku, `high` zahŕňa vážne následky chyby. Pri neistote ponechaj neznáme. Platby, podpisy, záväzné ponuky, citlivé údaje a odoslania vyžadujú osobitné rozhodnutie človeka. Nastav `human_approval: true`, zachovaj `human: true` a vyznač schvaľovateľa. Pravidlá platia aj pri vysokom skóre, označení L3 či nesprávnom označení rizika.

Pri nulovej uskutočniteľnosti najprv odstráň prekážky zavedenia. Pri rozpore s určeným schvaľovateľom zachovaj jeho rozhodnutie a over nastavenie. Pri zápornej úspore najprv hľadaj jednoduchší postup. Pri chýbajúcich dôkazoch navrhni zber vzorky. Pri riziku oddeľ návrh AI od autorizovanej operácie. Pilot ohranič vzorkou, meraním pred a po, termínom a pravidlom zastavenia. Plán, schválený pilot a nasadenie sú tri samostatné rozhodnutia.
