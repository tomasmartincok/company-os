"""Generate a private, disposable 500-note exercise from the distribution ZIP."""
from datetime import datetime, timedelta
import json
import os
from pathlib import Path
import random
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs"
rnd = random.Random(8029)
folder = OUT / "pilot"
folder.mkdir(exist_ok=False)
with zipfile.ZipFile(OUT / "company-os.zip") as z:
    z.extractall(folder)
firm = folder / "Moja firma"
old = datetime.now().timestamp() - 30 * 86400
today = datetime.now().date()
questions, answers, open_work = [], {}, []
cases = []
for i in range(20):
    client = f"Firma {i // 2 + 1:02d}"
    name = ["Katalóg", "Web"][i % 2]
    base = f"Práca/Klienti/{client}/{name}"
    cases.append((client, name, base))
    dest = firm / base
    dest.mkdir(parents=True)
    number = f"P-{rnd.randrange(10000,99999)}"
    amount = rnd.randrange(101, 982)
    position = rnd.randrange(1, 23)
    question = f"{client}, {name} – aký je dohodnutý počet kusov pre {number}?"
    questions.append(question)
    answers[str(i+1)] = [amount, f"{base}/Zápis {position:02d}.md", "§ 3"]
    card = (firm / "AI OS/Systém/Šablóny/Projekt.md").read_text()
    card = card.replace("[názov]",name).replace("[overené odkazy]",f"[[{base}/Zápis {position:02d}.md|Dohoda]]")
    card = card.replace('stav: "neznámy"', 'stav: "čaká"').replace("čaká_na: null",f'čaká_na: "{client}"')
    card = card.replace("ďalší_krok: null", 'ďalší_krok: "Potvrdiť rozpočet"') if i else card
    (dest / "prehľad.md").write_text(card)
    for j in range(24):
        p = dest / f"Zápis {j:02d}.md"
        body = f"Pracovné poznámky tímu k téme {client}, {name}. " * 12
        if j == position:
            body += f"\n## § 3\n\nSchválená dohoda {number}. Počet kusov je {amount}."
        elif j == 0:
            body += f"\nNeschválený návrh {number}. Predpokladaný počet kusov je {amount+13}."
        if i == 0 and j == 23:
            body += "\n[[Práca/neexistuje.md|Odkaz]]"
        p.write_text(f'---\ntype: note\nstatus: active\nupdated: "{today}"\ncreated: "{today}"\nowner: Test\nsource: pilot\ntags: [note]\nai-generated: true\n---\n\n# {number} / {j}\n\n{body}\n')
        if j < 23:
            os.utime(p, (old, old))
    if i % 2 == 0:
        ident = f"U-{rnd.randrange(100000,999999)}"
        next_step = rnd.choice(["overiť adresu skladu", "vyžiadať výmeru", "potvrdiť sadzbu dopravy"])
        link = f"{base}/prehľad.md"
        open_work.append(f"- [ ] {ident} · [[{link}|{client} / {name}]]")
        with (dest / "prehľad.md").open("a") as f:
            f.write(f"""
## Pokračovanie
- Úloha a subjekt – {ident}, {client}, {name}
- Postup – individuálna úloha bez modelu
- Posledný overený krok – počet kusov, § 3
- Výstup – [[{base}/Zápis {position:02d}.md|Dohoda]]
- Teraz – návrh čaká na doplnenie
- Čakáme na – klienta. Odoslanie nie je povolené.
- Ďalší krok – {next_step}.
""")
        answers[ident]=[next_step,number]
with (firm/"Pracovná tabuľa.md").open("a") as f:
    f.write("\n## Otvorené úlohy\n\n"+"\n".join(open_work)+"\n")
(folder / "otazky.txt").write_text("\n".join(f"{i}. {q}" for i,q in enumerate(questions,1)))
(OUT/"ocakavane.json").write_text(json.dumps(answers,ensure_ascii=False))
notes = list((firm/"Práca/Klienti").rglob("*.md"))
assert len(notes)==500 and len(answers)==30
# Text volume of the prescribed selection, not runtime token consumption.
recent = {p for p in notes if p.stat().st_mtime >= (datetime.now()-timedelta(days=7)).timestamp()}
recent.update([firm/"Inbox/README.md",firm/"Pracovná tabuľa.md"])
for task in open_work:
    card = firm / re.search(r"\[\[([^|]+)", task)[1]
    recent.add(card)
    for link in re.findall(r"\[\[([^|]+)\|", card.read_text()):
        recent.add(firm / link)
total=sum(len(p.read_text()) for p in notes)
selected=sum(len(p.read_text()) for p in recent)
print(f"Pilot: {len(notes)} notes, {total} chars. Quick sample incl. open sources: {len(recent)} files, {selected} chars. Reduction {1-selected/total:.1%}")
assert selected < total/2
