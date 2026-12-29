"""Integration checks against the published ZIPs from 0.6.0 through 0.9.0. Run after package-update."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile

OUT = Path(__file__).resolve().parents[1] / "outputs"
VERSION = (OUT.parent / "VERSION").read_text().strip()
REGISTER = "AI OS/Postupy/register.js"
TEAM = "AI OS/Postupy/_tim/register.js"
INDEX = "AI OS/Tím/README.md"
MARKETING = [
    "komunikacny-manual", "redakcny-plan", "napisat-prispevok", "uprava-textu",
    "prisposobenie-sietam", "kontrola-pred-zverejnenim", "sablony-prispevkov",
    "prispevok-z-fotky", "clanok-na-siete", "blog-clanok", "newsletter", "texty-na-web",
    "google-ads-texty", "vizualny-brief", "prieskum-konkurencie", "marketingova-strategia",
    "marketingovy-brief", "odpovede-zakaznikom", "vyhodnotenie-obsahu",
]
MAP_REGISTER = "AI OS/Postupy/_mapa/register.js"
MAP_PROCESSES = ["mapovanie-firmy", "hodnotenie-automatizacie", "navrh-automatizacie"]
MAP_TEMPLATES = ["Oddelenie", "Rola", "Dátový zdroj", "Nástroj", "Automatizácia"]


def registered(data):
    ids = re.search(rb"CompanyOS\.(?:register|team)\((\[.*?\])\);", data, re.DOTALL)
    return json.loads(ids[1])


def hashes(root):
    return {f.relative_to(root): hashlib.sha256(f.read_bytes()).digest()
            for f in root.rglob("*") if f.is_file()}


class Update(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.work = Path(tmp.name)
        self.root = self.work / "Moja firma"
        self.new = self.work / ("Moja firma - " + VERSION)
        self.backup = self.work / ("Moja firma - zaloha pred " + VERSION)
        self.install("0.6.0")

    def install(self, version):
        with zipfile.ZipFile(OUT / "bases" / (version + ".zip")) as package:
            package.extractall(self.work)

    def run_update(self, *args, ok=True, updater=OUT / "update.py"):
        result = subprocess.run([sys.executable, "-B", updater, self.root, *args],
                                capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, ok, result.stdout + result.stderr)
        return result.stdout + result.stderr

    def customize(self, version):
        data = {
            "O mne.md": b"Personal profile",
            "Prehľad firmy.md": "Čistá skúšobná firma".encode(),
            "Pracovná tabuľa.md": b"Waiting for approval",
            "Práca/Výroba/poznámka.md": b"decision",
            "Práca/Výroba/podklady.pdf": bytes(range(256)),
            "Inbox/nové.txt": b"raw",
            "Denník/2026-12-01.md": b"diary",
            "Znalosti/Detaily.md": b"reference",
            ".obsidian/app.json": b"{}",
        }
        inbox = "Inbox/README.md"
        data[inbox] = (self.root / inbox).read_bytes() + "\n| 2026-12-01 | nové.txt | zostáva v Inboxe |\n".encode()
        if version in ("0.7.1", "0.8.0", "0.9.0"):
            data[inbox] = data[inbox].replace(b"## Spracovan",
                "| 2026-12-29 | čaká.pdf | čaká na súhlas | 2027-01-03 | otvorený |\n\n## Spracovan".encode())
            data["Inbox/čaká.pdf"] = bytes(range(255))
            data["Práca/README.md"] = b"Custom project overview"
            team = "AI OS/Tím/README.md"
            data[team] = (self.root / team).read_bytes() + "\n[[AI OS/Tím/obchod/SKILL.md|Obchod]]\n".encode()
            data["Znalosti/README.md"] = b"Custom index"
            for i in range(500):
                data[f"Práca/Klienti/Firma {i % 10}/Projekt {i % 20}/Zápis {i}.md"] = f"Zápis {i}".encode()
        if version in ("0.8.0", "0.9.0"):
            # A user-owned template, a tailored shipped template, and two pending tasks.
            data["AI OS/Systém/Šablóny/Obhliadka.md"] = "# Moja šablóna".encode()
            template = "AI OS/Systém/Šablóny/Klient.md"
            data[template] = (self.root / template).read_bytes() + b"\n## Extra fields\n"
            data["Práca/Firma/Oddelenia/Obchod.md"] = b"Internal-only note"
            data["Práca/Firma/Dátové zdroje/Cenník.md"] = b"Internal-only prices"
            for case in ("A", "B"):
                checkpoint = f"Práca/Klienti/Firma 0/Projekt 0/Ponuka {case}.md"
                data[checkpoint] = (f"## Pokračovanie\n- Úloha P-{case}\n"
                                    "- Postup AI OS/Postupy/ponuka/model.yaml v1.2\n"
                                    "- Čakáme na schválenie. Neodosielať.\n").encode()
                data["Pracovná tabuľa.md"] += f"\n- [ ] P-{case} [[{checkpoint}]]".encode()
        if version == "0.9.0":
            data[MAP_REGISTER] = b'CompanyOS.catalog([{"kind":"role","id":"owner","label":"Owner"}]);\n'
            data["Znalosti/Komunikačný manuál.md"] = "Doterajší manuál".encode()
            data["Znalosti/Značky/Lipa/Komunikačný manuál.md"] = b"Existing brand voice"
            data["Práca/Klienti/Firma 0/Komunikačný manuál.md"] = b"Existing client voice"
            data["Práca/Klienti/Firma 0/Obsah.md"] = b"Saved publication history"
            # Setup records an owner and a specific job in the assistant profile.
            for name in ("AI OS/Tím/asistent/SKILL.md", "AI OS/Postupy/_tim/asistent.js"):
                data[name] = (self.root / name).read_bytes().replace(
                    'owner: "neurčený"'.encode(), b'owner: "Lea"').replace(
                    b'## Zodpovednos', b'Pripravuje ponuky pre hotely.\n\n## Zodpovednos')
        for file in self.root.rglob("*"):
            key = file.relative_to(self.root).as_posix()
            if file.is_file() and ("nina/" in key or "nina." in key):
                data[key.replace("nina", "obchod")] = (file.read_bytes()
                    .replace(b"nina", b"obchod").replace(b"Nina", b"Obchod"))
            if file.is_file() and "/denny-zapis/" in key:
                data[key.replace("denny-zapis", "ponuka")] = (file.read_bytes()
                    .replace(b"denny-zapis", b"ponuka").replace("Denný zápis".encode(), b"Ponuka"))
        for name, anchor, code in [("_tim/register.js", "nina", "obchod"),
                                   ("register.js", "denny-zapis", "ponuka")]:
            key = "AI OS/Postupy/" + name
            data[key] = (self.root / key).read_text(encoding="utf-8").replace(
                f'"{anchor}"', f'"{code}", "{anchor}"').encode()
        for name in ("AI OS/Tím/nina/SKILL.md", "AI OS/Postupy/_tim/nina.js"):
            data[name] = (self.root / name).read_bytes().replace(b"## ", b"Local preference\n## ", 1)
        for name, value in data.items():
            dest = self.root / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(value)
        (self.root / "Práca/Prázdne").mkdir()
        agents = self.root / "AGENTS.md"
        self.row = "| Obchod | Ponuka | /obchod | `AI OS/Tím/obchod/SKILL.md` |\n"
        agents.write_bytes(agents.read_bytes().replace(b"\n\nNov", b"\n"+self.row.encode()+b"\nNov", 1))
        return data

    def test_upgrades(self):
        for v in ("0.6.0", "0.6.1", "0.6.2", "0.7.0", "0.7.1", "0.8.0", "0.9.0"):
            with self.subTest(version=v), tempfile.TemporaryDirectory() as tmp:
                self.work = Path(tmp)
                self.root = self.work / self.root.name
                self.new = self.work / self.new.name
                self.backup = self.work / self.backup.name
                self.install(v)
                data = self.customize(v)
                before = hashes(self.root)
                preview = self.run_update()
                self.assertIn(f"Zistený základ {v} → {VERSION}", preview)
                self.assertIn(REGISTER, preview)
                self.assertEqual(before, hashes(self.root))
                self.assertEqual(list(self.work.iterdir()), [self.root])
                self.assertIn("OK", self.run_update("--apply"))
                self.assertEqual(before, hashes(self.root))
                self.assertEqual(before, hashes(self.backup))
                old_order = registered(data.pop(REGISTER))
                new_order = registered((self.new / REGISTER).read_bytes())
                self.assertEqual(new_order[:len(old_order)], old_order)
                added = [] if v == "0.9.0" else list(MAP_PROCESSES)
                if v not in ("0.9.0", "0.8.0"):
                    added.extend(["vyhladavanie-informacii", "riesenie-problemov"])
                self.assertCountEqual(new_order[len(old_order):], added + MARKETING)
                old_team = registered(data.pop(TEAM))
                self.assertEqual(registered((self.new / TEAM).read_bytes()), old_team + ["timea"])
                if INDEX in data:
                    index = (self.new / INDEX).read_bytes()
                    rows = [row for row in index.splitlines(True) if b"/timea/SKILL.md" in row]
                    self.assertEqual(len(rows), 1)
                    self.assertEqual(index.replace(rows[0], b""), data.pop(INDEX))
                for name, value in data.items():
                    if name.startswith((".agents/", ".claude/", ".codex/")) and not name.endswith(".yaml"):
                        # checkAdapters below additionally verifies the entire regenerated content.
                        adapter = (self.new / name).read_bytes()
                        self.assertIn(b"Marketing.md", adapter, name)
                        self.assertIn(b"obchod", adapter, name)
                    else:
                        self.assertEqual((self.new / name).read_bytes(), value, name)
                self.assertTrue((self.new / "Práca/Prázdne").is_dir())
                text = (self.new / "AGENTS.md").read_text(encoding="utf-8")
                self.assertEqual(text.count(self.row), 1)
                self.assertIn("Päť otázok", text)
                # Exercise the actual reader model, team registry and all custom adapters.
                subprocess.run(["node", "--input-type=module", "-e",
                                "import {checkModels,checkTeam,checkAdapters} from './scripts/build-workspace.mjs';"
                                "await checkModels(); await checkTeam(); await checkAdapters();"],
                               cwd=OUT.parent, env=dict(os.environ, COMPANY_OS_ROOT=str(self.new)), check=True)
                with zipfile.ZipFile(OUT / "company-os.zip") as package:
                    for member in package.namelist():
                        if (member.endswith(("/model.yaml", "/model.js", "/AGENTS.md"))
                                or "/Systém/Šablóny/" in member or member == "Moja firma/" + MAP_REGISTER):
                            rel = member.partition("/")[2]
                            expected = data.get(rel, package.read(member))
                            actual = (self.new / rel).read_bytes()
                            if rel == "AGENTS.md":
                                actual = actual.replace(self.row.encode(), b"")
                            self.assertEqual(expected, actual, rel)
                after = hashes(self.new)
                self.run_update("--apply", ok=False)
                self.assertEqual(after, hashes(self.new))
                original = self.root
                self.root = self.new
                self.assertIn("cieľovú verziu", self.run_update("--apply", ok=False))
                self.root = original
                restored = self.work / "Obnova"
                shutil.copytree(self.backup, restored)
                self.assertEqual(hashes(restored), before)

    def check_conflict(self, key):
        before = hashes(self.root)
        for flags in ((), ("--apply",)):
            result = self.run_update(*flags, ok=False)
            self.assertIn(key, result)
            self.assertEqual(before, hashes(self.root))
            self.assertFalse(self.backup.exists() or self.new.exists())

    def test_clean_071(self):
        self.install("0.7.1")
        before = hashes(self.root)
        self.assertIn("OK", self.run_update("--apply"))
        self.assertEqual(hashes(self.root), before)
        self.assertEqual(hashes(self.backup), before)
        with zipfile.ZipFile(OUT / "company-os.zip") as package:
            for name in (REGISTER, "AI OS/Tím/nina/SKILL.md", "AI OS/Postupy/_tim/nina.js", "AI OS/Systém/Šablóny/Projekt.md", "AI OS/Systém/Šablóny/Klient.md"):
                self.assertEqual((self.new / name).read_bytes(), package.read("Moja firma/" + name))

    def test_clean_080(self):
        self.install("0.8.0")
        before = hashes(self.root)
        self.assertIn(MAP_REGISTER, self.run_update())
        self.assertIn("OK", self.run_update("--apply"))
        self.assertEqual(hashes(self.root), before)
        self.assertEqual(hashes(self.backup), before)
        with zipfile.ZipFile(OUT / "company-os.zip") as package:
            templates = [f"AI OS/Systém/Šablóny/{name}.md" for name in MAP_TEMPLATES]
            for name in (REGISTER, MAP_REGISTER, "AI OS/Manuál.html", *templates):
                self.assertEqual((self.new / name).read_bytes(), package.read("Moja firma/" + name))
        self.assertCountEqual(registered((self.new / REGISTER).read_bytes()),
                              registered((self.root / REGISTER).read_bytes()) + MAP_PROCESSES + MARKETING)

    def test_clean_090(self):
        self.install("0.9.0")
        before = hashes(self.root)
        self.assertIn("Zistený základ 0.9.0", self.run_update())
        self.run_update("--apply")
        self.assertEqual(hashes(self.root), before)
        self.assertEqual(hashes(self.backup), before)
        with zipfile.ZipFile(OUT / "company-os.zip") as package:
            for member in package.namelist():
                key = member.partition("/")[2]
                if key.startswith(("Práca/", "Znalosti/", "Inbox/", "Denník/")) or key in (
                        "O mne.md", "Prehľad firmy.md", "Pracovná tabuľa.md"):
                    self.assertEqual((self.new / key).read_bytes(), (self.root / key).read_bytes())
                else:
                    self.assertEqual((self.new / key).read_bytes(), package.read(member), key)

    def test_employee_setup_090(self):
        self.install("0.9.0")
        guide = self.root / "AGENTS.md"
        old = next(line for line in guide.read_text().splitlines() if line.startswith("| `Práca/` |"))
        row = "| `Práca/` | Moje oblasti a Projekty | výstupy pre vedúcu |"
        guide.write_text(guide.read_text().replace(old, row))
        self.run_update("--apply")
        updated = (self.new / "AGENTS.md").read_text()
        self.assertIn(row, updated)
        self.assertIn("/timea/SKILL.md", updated)

    def test_custom_identity_and_adapters_090(self):
        self.install("0.9.0")
        for path in self.root.rglob("*"):
            if not path.is_file():
                continue
            key = path.relative_to(self.root).as_posix()
            if key.startswith((".agents/", ".claude/", ".codex/", "AI OS/Tím/", "AI OS/Postupy/_tim/")):
                body = path.read_bytes().replace(b"Oliver", b"David").replace(b"Nina", b"Eva")
                path.write_bytes(body)
        before = hashes(self.root)
        self.run_update("--apply")
        self.assertEqual(hashes(self.backup), before)
        self.assertEqual(hashes(self.root), before)
        for name, person in (("asistent", b"David"), ("nina", b"Eva")):
            file = f"AI OS/Tím/{name}/SKILL.md"
            self.assertEqual((self.new / file).read_bytes(), (self.root / file).read_bytes())
            adapter = (self.new / f".agents/skills/{name}/SKILL.md").read_bytes()
            self.assertIn(person, adapter)
            self.assertIn(b"Marketing.md", adapter)
        subprocess.run(["node", "--input-type=module", "-e",
                        "import {checkTeam,checkAdapters} from './scripts/build-workspace.mjs';"
                        "await checkTeam(); await checkAdapters();"],
                       cwd=OUT.parent, env=dict(os.environ, COMPANY_OS_ROOT=str(self.new)), check=True)

    def test_custom_adapter_conflicts_090(self):
        self.install("0.9.0")
        self.customize("0.9.0")
        for key in (".claude/skills/asistent/SKILL.md", ".agents/skills/nina/SKILL.md",
                    ".codex/agents/obchod.toml", "AI OS/Systém/Adaptéry.md"):
            path = self.root / key
            original = path.read_bytes()
            path.write_bytes(original + b"Custom rule\n")
            self.check_conflict(key)
            path.write_bytes(original)

    def test_090_conflicting_team_and_marketing(self):
        self.install("0.9.0")
        for key, message in (("AI OS/Tím/timea/SKILL.md", "timea"),
                             ("AI OS/Postupy/newsletter/model.yaml", "newsletter"),
                             ("AI OS/Systém/Marketing.md", "AI OS/Systém/Marketing.md"),
                             ("AI OS/Postupy/_tim/timea.js", "timea")):
            with self.subTest(path=key):
                path = self.root / key
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(b"private")
                self.check_conflict(message)
                path.unlink()
                if key.endswith(("SKILL.md", ".yaml")):
                    path.parent.rmdir()

    def test_090_broken_team_registry(self):
        self.install("0.9.0")
        registry = self.root / TEAM
        original = registry.read_bytes()
        for bad in (b"run();", original.replace(b'"nina"', b'"nina","nina"'),
                    original.replace(b'"nina"', b'"missing"')):
            registry.write_bytes(bad)
            self.check_conflict(TEAM)

    def test_090_mismatched_assistant(self):
        self.install("0.9.0")
        key = "AI OS/Tím/asistent/SKILL.md"
        path = self.root / key
        path.write_bytes(path.read_bytes() + b"Custom rule\n")
        self.check_conflict(key)

    def test_080_map_and_template_conflicts(self):
        self.install("0.8.0")
        for key in [MAP_REGISTER, "AI OS/Systém/Šablóny/Dátový zdroj.md"]:
            path = self.root / key
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(b"custom metadata")
            self.check_conflict(key)
            path.unlink()

    def test_080_reserved_process_ids(self):
        self.install("0.8.0")
        for name in MAP_PROCESSES:
            with self.subTest(name=name):
                folder = self.root / "AI OS/Postupy" / name
                folder.mkdir()
                self.check_conflict(name)
                folder.rmdir()

    def test_080_custom_process_mirror_conflict(self):
        self.install("0.8.0")
        self.customize("0.8.0")
        key = "AI OS/Postupy/ponuka/model.js"
        (self.root / key).write_bytes(b"stale copy")
        self.check_conflict(key)

    def test_071_mismatched_profile_copy_stops_before_writing(self):
        self.install("0.7.1")
        key = "AI OS/Tím/nina/SKILL.md"
        path = self.root / key
        path.write_bytes(path.read_bytes() + b"Custom rule\n")
        self.check_conflict(key)

    def test_template_collision_071(self):
        self.install("0.7.1")
        key = "AI OS/Systém/Šablóny/Projekt.md"
        template = self.root / key
        template.parent.mkdir(parents=True, exist_ok=True)
        template.write_bytes(b"Custom template")
        self.check_conflict(key)

    def test_reserved_process_id_071(self):
        self.install("0.7.1")
        name = "riesenie-problemov"
        target = self.root / "AI OS/Postupy" / name
        target.mkdir()
        (target / "model.yaml").write_bytes(b"custom process")
        (target / "model.js").write_bytes(b"custom manual")
        register = self.root / REGISTER
        register.write_bytes(register.read_bytes().replace(b"[", b'["riesenie-problemov", ', 1))
        self.check_conflict(name)

    def test_invalid_register_071(self):
        self.install("0.7.1")
        register = self.root / REGISTER
        original = register.read_bytes()
        for bad in (b"/* local custom code */ unknown();",
                    original.replace(b'"denny-zapis",', b''),
                    original.replace(b'[', b'["denny-zapis", ', 1),
                    original.replace(b'[', b'["missing", ', 1)):
            with self.subTest(data=bad):
                register.write_bytes(bad)
                self.check_conflict(REGISTER)

    def test_custom_071_system_rules_stop_before_writing(self):
        self.install("0.7.1")
        key = "AGENTS.md"
        guide = self.root / key
        guide.write_bytes(guide.read_bytes() + b"\nLocal rules\n")
        self.check_conflict(key)

    def test_custom_070_process_stops_before_writing(self):
        self.install("0.7.0")
        key = "AI OS/Postupy/denny-zapis/model.yaml"
        model = self.root / key
        model.write_bytes(model.read_bytes() + b"# local changes\n")
        before = hashes(self.root)
        self.assertIn(key, self.run_update("--apply", ok=False))
        self.assertEqual(before, hashes(self.root))
        self.assertFalse(self.backup.exists() or self.new.exists())

    def test_renamed_assistant_070_requires_manual_merge(self):
        self.install("0.7.0")
        guide = self.root / "AGENTS.md"
        guide.write_bytes(guide.read_bytes().replace(b"Oliver", b"Alex"))
        before = hashes(self.root)
        self.assertIn("AGENTS.md", self.run_update("--apply", ok=False))
        self.assertEqual(before, hashes(self.root))
        self.assertFalse(self.backup.exists() or self.new.exists())

    def test_conflict(self):
        for key in ["AGENTS.md", "AI OS/Tím/asistent/SKILL.md",
                    "AI OS/Systém/Skúška v novom chate.md"]:
            path = self.root / key
            original = path.read_bytes() if path.exists() else None
            path.write_bytes(b"custom rules")
            before = hashes(self.root)
            self.assertIn(key, self.run_update("--apply", ok=False))
            self.assertEqual(hashes(self.root), before)
            self.assertFalse(self.backup.exists())
            self.assertFalse(self.new.exists())
            if original is not None:
                path.write_bytes(original)
            else:
                path.unlink()

    def test_modified_builtin_profile_and_manual_copy(self):
        names = ["AI OS/Tím/nina/SKILL.md", "AI OS/Postupy/_tim/nina.js"]
        for name in names:
            path = self.root / name
            path.write_bytes(path.read_bytes().replace(b"## ", b"Local preference\n## ", 1))
        self.run_update("--apply")
        for name in names:
            self.assertIn(b"Local preference", (self.new / name).read_bytes())
            self.assertEqual((self.new / name).read_bytes(), (self.root / name).read_bytes())

    def test_bad_zip(self):
        script = self.work / "update.py"
        shutil.copyfile(OUT / "update.py", script)
        (self.work / "company-os.zip").write_bytes(b"broken")
        self.assertIn("ZIP", self.run_update("--apply", ok=False, updater=script))
        self.assertFalse(self.new.exists())

    def test_links(self):
        (self.root / "Inbox/link").symlink_to(self.work)
        self.assertIn("link", self.run_update("--apply", ok=False))
        self.assertFalse(self.new.exists())


if __name__ == "__main__":
    unittest.main(verbosity=2)
