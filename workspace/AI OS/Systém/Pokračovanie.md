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

# Ako pokračovať v konkrétnej úlohe

> **Súvisí s:** [[Pracovná tabuľa.md|Pracovná tabuľa]] · [[AI OS/Systém/Ukladanie.md|Ukladanie]] · [[AI OS/Systém/Model postupu.md|Model postupu]]

## Pri prerušení

Pri jednoduchej odpovedi, skúške bez zápisu ani pri nepotvrdenom návrhu v Denníku nič nezakladaj. Pri viacstupňovej práci s povoleným ukladaním uchovaj stav pri konkrétnom výstupe. Ak je príloha binárna alebo ide o originál, použi samostatnú poznámku pri projekte podľa Metadát. Dve ponuky toho istého klienta majú odlišný identifikátor, napríklad číslo dopytu. Rovnaký názov postupu ich nespája.

Pri prerušení alebo zmene stavu aktualizuj jediný blok v pracovnej poznámke. Na tabuli udržuj jednu úlohu s identifikátorom, odkazom, stavom a ďalším krokom. Zachovaj históriu rozhodnutí. Ak zápis nie je povolený, ponúkni súhrn v rozhovore a priznaj, že sa neuložil.

```md
## Pokračovanie
- Úloha a subjekt – [ID, klient, výsledok]
- Postup – [cesta k model.yaml, process.version]
- Podklady – [odkazy a použité verzie]
- Posledný overený krok – [ID kroku, čo potvrdzuje výsledok, dátum]
- Výstup – [cesta, verzia alebo dátum]
- Teraz – [ID aktuálneho kroku a stav]
- Čakáme na – [čo chýba, kto rozhoduje, rozsah prípadného súhlasu a jeho zdroj]
- Ďalší krok – [jedna konkrétna činnosť]
```

## Pri návrate v novom rozhovore

1. Vyber úlohu z tabule podľa subjektu a identifikátora. Pri viacerých zhodách ukáž možnosti a opýtaj sa. Ak položka chýba, over kartu projektu a posledný výsledok. Nevyberaj podľa najnovšieho súboru v celej firme.
2. Otvor iba odkazovanú poznámku, príslušný krok postupu, výsledok a potrebné zdroje. Porovnaj verziu postupu, vstupov a výsledku s blokom. Ak sa zmenili, ukáž rozdiel a zopakuj kontrolu od prvého dotknutého kroku. Pri nejasnom prechode alebo chýbajúcom dôkaze zastav závislú prácu.
3. Over posledný úspešný krok vrátane jeho dôkazu. Pred opakovaním odoslania alebo inej externej operácie over, či už prebehla. Ak to nevieš, neopakuj ju. Poznámka o súhlase sama osebe nedáva oprávnenie. Over pôvodné potvrdenie, verziu, obsah, adresáta a rozsah. Zmena ktoréhokoľvek z nich vyžaduje nové rozhodnutie.
4. Povedz, kde práca skončila, čo si overil, na čo čaká a čo nasleduje. Pri požiadavke na prehľad skonči tu. Inak pokračuj iba povoleným krokom. Pri `human: true` bez doloženého rozhodnutia počkaj. Na konci over výsledok, uzavri iba túto úlohu a ponechaj odkaz na výstup.
