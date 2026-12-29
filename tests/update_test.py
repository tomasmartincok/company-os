"""Integration checks against the actual 0.6.x and 0.7.x ZIP assets. Run after package-update."""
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


def registered(data):
    ids = re.search(rb"CompanyOS\.register\((\[.*?\])\);", data, re.DOTALL)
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
        if version == "0.7.1":
            data[inbox] = data[inbox].replace(b"## Spracovan",
                "| 2026-12-29 | čaká.pdf | čaká na súhlas | 2027-01-03 | otvorený |\n\n## Spracovan".encode())
            data["Inbox/čaká.pdf"] = bytes(range(255))
            data["Práca/README.md"] = b"Custom project overview"
            team = "AI OS/Tím/README.md"
            data[team] = (self.root / team).read_bytes() + "\n[[AI OS/Tím/obchod/SKILL.md|Obchod]]\n".encode()
            data["Znalosti/README.md"] = b"Custom index"
            for i in range(500):
                data[f"Práca/Klienti/Firma {i % 10}/Projekt {i % 20}/Zápis {i}.md"] = f"Zápis {i}".encode()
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
        for v in ("0.6.0", "0.6.1", "0.6.2", "0.7.0", "0.7.1"):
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
                self.assertCountEqual(new_order[len(old_order):], ["vyhladavanie-informacii", "riesenie-problemov"])
                for name, value in data.items():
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
                                or "/Systém/Šablóny/" in member):
                            rel = member.partition("/")[2]
                            expected = package.read(member)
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
            path.write_bytes(b"custom rules")
            before = hashes(self.root)
            self.assertIn(key, self.run_update("--apply", ok=False))
            self.assertEqual(hashes(self.root), before)
            self.assertFalse(self.backup.exists())
            self.assertFalse(self.new.exists())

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
