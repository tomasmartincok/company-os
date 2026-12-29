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

# Úprava textu

Najprv použi [[AI OS/Systém/Marketing.md|spoločné pravidlá]]. Postup a miesta, kde čakáš na človeka, nájdeš v [[AI OS/Postupy/uprava-textu/model.yaml|modeli]].

## Ako overiť výsledok

Dĺžku meraj v znakoch vrátane medzier a zalomení bez sprievodných poznámok, pokiaľ používateľ nezvolí inú jednotku. Skontroluj skutočný počet pred a po. Pri rozpore s povinnými faktami radšej ukáž, čo sa do limitu nezmestí. Jednorazová zmena tónu odporujúca manuálu potrebuje potvrdenú výnimku.

## Výber úpravy

| Požiadavka | Čo urobiť | Dĺžka |
|---|---|---|
| **Skrátiť** | Nechaj kľúčovú informáciu a výzvu. Vyhoď vedľajšie detaily. | najviac 50 % pôvodnej |
| **Predĺžiť** | Rozviň hlavnú myšlienku, pridaj súvislosti a príklad z podkladov. | 150 až 200 % pôvodnej |
| **Zjednodušiť** | Kratšie vety, bez vaty a zbytočných prídavných mien. Posolstvo ostáva. | podľa potreby |
| **Zlepšiť** | Silnejší začiatok, jasnejší dopad, výzva k akcii, ak chýba. Význam ostáva. | ±10 % |
| **Preformulovať** | Iná stavba viet a slová. Fakty, tón a výzva ostávajú. Nič nové. | ±10 % |
| **Profesionálny tón** | Vecné, dôveryhodné formulácie, najviac 1 až 2 emoji. | približne rovnaká |
| **Priateľský tón** | Uvoľnený, konverzačný štýl, priame oslovenie čitateľa. | približne rovnaká |
| **Provokatívny tón** | Odvážnejšie formulácie, rečnícka otázka, výzva. | približne rovnaká |
| **Preložiť** | Zachovaj význam, tón, oslovenie a odseky. | podľa jazyka |
| **Príbeh pre LinkedIn** | Sedem krokov nižšie. | podľa obsahu |
| **Vlastný pokyn** | Urob presne to, čo používateľ napísal. | podľa pokynu |

Ak používateľ povie iba „uprav to“, použi **Zlepšiť** a oznám to jednou vetou.

## Postup

1. Urči úpravu, cieľovú sieť a či ide o celý text alebo jeho časť.
2. Vypíš si z pôvodného textu to, čo sa nesmie stratiť: čísla, mená, odkazy, podmienky, výzvu.
3. Uprav text. Jazyk nemeň, okrem prekladu.
4. **Pri časti textu** prepíš iba označený úsek tak, aby nadväzoval na okolie. Okolitý text nemeň ani neopakuj.
5. Porovnaj výsledok so zoznamom z kroku 2 a s cieľovou dĺžkou.

## Osobitné pravidlá

- **Predĺženie nesmie vymýšľať.** Ak v podkladoch nie je príklad, rozviň vysvetlenie alebo si príklad vypýtaj.
- **Preklad:** mená, značky, produkty, odkazy, e-maily, zmienky, hashtagy a emoji ostávajú bez zmeny. Čísla a ceny nemeň, uprav iba ich zápis. Počet odsekov sedí s originálom.
- **Emoji a naliehavosť:** Prednosť má manuál značky a pravdivosť. Falošnú časovú tieseň nevytváraj.
- **Odkazy** nepridávaj, ak v pôvodnom texte neboli.

## Príbeh pre LinkedIn v siedmich krokoch

1. Úvodná veta: široká a emotívna, bez odborného slangu.
2. Do troch riadkov znova získaj pozornosť kontrastom alebo námietkou.
3. Jedna veta o tom, prečo o téme môžeš hovoriť. Iba doložená skúsenosť.
4. Jadro: krátke vety, striedanie jedno a viacriadkových odsekov. Pri najdôležitejšom mieste rytmus zmeň.
5. Zhrnutie jednou vetou.
6. Zapamätateľná veta na záver.
7. Otázka, na ktorú sa dá odpovedať do piatich sekúnd. Bez odkazu.

Názvy krokov do textu nepíš. Medzi odsekmi nechaj prázdny riadok. Celý príbeh sa robí iba na celom texte, nie na označenej časti.

## Výstup

Odovzdaj čistý upravený text. Dôvod zmien alebo názov zvolenej úpravy uveď mimo neho, ak je potrebný alebo vyžiadaný. Pod čiaru pridaj jednu vetu len vtedy, keď sa niečo podstatné vypustilo alebo chýba podklad.

## Príklad

Pôvodný text: „Naša firma vám ponúka možnosť objednať si servis kotla, ktorý odporúčame vykonať ešte pred zimou, aby ste predišli poruchám. Objednať sa môžete telefonicky.“

Skrátiť: „Servis kotla si nechajte urobiť pred zimou. Objednajte sa telefonicky.“
