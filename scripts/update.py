"""Offline copy-on-upgrade. Use the packaged update.py next to company-os.zip."""
import argparse
import hashlib
import io
import os
from pathlib import Path
import re
import shutil
import stat
import unicodedata
import zipfile

META = {}
PERSONAL = {"O mne.md", "Pracovná tabuľa.md", "Prehľad firmy.md"}
PROTECTED = ("Práca/", "Znalosti/", "Inbox/", "Denník/")
GUIDE = "AGENTS.md"


def sha(data):
    return hashlib.sha256(data).hexdigest()


def snapshot(root):
    """Include empty directories. Reject links and ambiguous names before copying."""
    files, seen = {}, set()
    for path in root.rglob("*"):
        name = unicodedata.normalize("NFC", path.relative_to(root).as_posix())
        if name.casefold() in seen or "\\" in name:
            raise ValueError(f"Kolízia názvu {name}")
        seen.add(name.casefold())
        info = path.lstat()
        if getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
            raise ValueError(f"Externý odkaz alebo online súbor {name}")
        if stat.S_ISDIR(info.st_mode):
            files[name] = None
        elif stat.S_ISREG(info.st_mode):
            digest = hashlib.sha256()
            with path.open("rb") as stream:
                for block in iter(lambda: stream.read(1024 * 1024), b""):
                    digest.update(block)
            files[name] = digest.hexdigest()
        else:
            raise ValueError(f"Nepodporovaný typ súboru {name}")
    return files


def release():
    data = Path(__file__).with_name("company-os.zip").read_bytes()
    if not META or sha(data) != META["sha256"]:
        raise ValueError("ZIP nezodpovedá vydaniu aktualizátora.")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        result = {}
        for entry in archive.namelist():
            name = entry.partition("/")[2]
            if (not entry.startswith("Moja firma/") or "\\" in name or ":" in name
                    or any(p in ("", ".", "..") for p in name.split("/")) or name in result):
                raise ValueError(f"Neplatná cesta {entry}")
            result[name] = archive.read(entry)
        return result


def team_merge(data, original, new, files):
    # Only accept extra team rows when removing them reconstructs the exact original.
    extra, kept = [], []
    for line in data.splitlines(keepends=True):
        match = re.fullmatch(rb"\|[^\r\n]*\x60AI OS/T\xc3\xadm/([a-z0-9-]+)/SKILL.md\x60 *\|\r?\n", line)
        if match and match[1] not in (b"asistent", b"nina"):
            if not files.get(f"AI OS/Tím/{match[1].decode()}/SKILL.md"):
                return None
            extra.append(line)
        else:
            kept.append(line)
    if not extra or sha(b"".join(kept)) != original:
        return None
    lines = new.splitlines(keepends=True)
    index = next(i for i, line in enumerate(lines) if b"/nina/SKILL.md" in line and line.startswith(b"|"))
    lines[index + 1:index + 1] = extra
    return b"".join(lines)


def plan(root, files, incoming):
    anchors = [GUIDE, "AI OS/Tím/asistent/SKILL.md", "AI OS/Postupy/register.js"]
    if not all(files.get(key) for key in anchors):
        raise ValueError("Otvorte koreň pôvodného Company OS.")
    if files.get("AI OS/Tím/asistent/SKILL.md") == sha(incoming["AI OS/Tím/asistent/SKILL.md"]):
        raise ValueError("Táto kópia už obsahuje cieľovú verziu.")
    scores = {v: sum(files.get(k) == h for k, h in base.items())
              for v, base in META["baselines"].items()}
    version = max(scores, key=scores.get)
    base = META["baselines"][version]
    if scores[version] < len(base) // 2 or list(scores.values()).count(scores[version]) != 1:
        raise ValueError("Nejednoznačná verzia. Skontrolujte vydanie a lokálne zmeny.")
    print("Zistený základ", version, "→", META["version"])
    changes, conflicts = {}, []
    # Check every path component, also on case-sensitive disks.
    for key in incoming:
        for folder in Path(key).parents:
            if folder == Path("."):
                break
            name = folder.as_posix()
            if any(k.casefold() == name.casefold() and (k != name or h is not None)
                   for k, h in files.items()):
                raise ValueError(f"Kolízia priečinka {name}")
    names = {key.casefold(): key for key in files}
    for key, data in incoming.items():
        old, current = base.get(key), files.get(key)
        if key in PERSONAL or key.startswith(PROTECTED):
            continue
        if key in files and current == sha(data):
            continue
        if key.casefold() in names and (names[key.casefold()] != key or current is None):
            conflicts.append(key)
        elif old == sha(data) and current:
            continue  # unchanged upstream, keep any local customisation
        elif current == old:
            changes[key] = data
        elif key == GUIDE and current:
            merged = team_merge((root / key).read_bytes(), old, data, files)
            if merged:
                changes[key] = merged
                print("Zachovám vlastné riadky tímu v", key)
            else:
                conflicts.append(key)
        elif old and current and re.search(rb'source: "company-os [0-9.]*"', data):
            # A version stamp alone never warrants replacing customised content.
            prior = [re.sub(rb'source: "company-os [0-9.]*"',
                            f'source: "company-os {v}"'.encode(), data)
                     for v in (version, "0.4.0", "0.5.0")]
            if not any(sha(p) == old for p in prior):
                conflicts.append(key)
        else:
            conflicts.append(key)
    if conflicts:
        raise ValueError("Konflikt. Zachovajte originál a zosúlaďte ručne v kópii:\n" +
                         "\n".join(conflicts))
    return changes


def upgrade(source, apply):
    if source.is_symlink() or not source.is_dir():
        raise ValueError("Vyberte skutočný priečinok firmy.")
    root = source.resolve()
    if root == Path.home() or root == root.parent or root in Path(__file__).resolve().parents:
        raise ValueError("Použite samostatný priečinok firmy a uložte aktualizátor mimo neho.")
    target = root.with_name(root.name + " - " + META["version"])
    backup = root.with_name(root.name + " - zaloha pred " + META["version"])
    if any(os.path.lexists(p) for p in (target, backup)):
        raise ValueError("Cieľ alebo záloha už existuje. Nič neprepíšem.")
    incoming = release()
    before = snapshot(root)
    changes = plan(root, before, incoming)
    if not changes:
        raise ValueError("Žiadne zmeny na použitie.")
    print("Zdroj", root, "\nZáloha", backup, "\nNová kópia", target)
    print("Zmeny v novej kópii", *sorted(changes), sep="\n")
    if not apply:
        print("Náhľad bez zápisu. Po schválení použite --apply.")
        return
    shutil.copytree(root, backup, symlinks=True)
    if snapshot(backup) != before:
        raise ValueError("Neúplná záloha.")
    shutil.copytree(backup, target, symlinks=True)
    if snapshot(target) != before:
        raise ValueError("Neúplná kópia.")
    expected = before.copy()
    for key, data in changes.items():
        dest = target / key
        dest.parent.mkdir(parents=True, exist_ok=True)
        for parent in Path(key).parents:
            if parent != Path("."):
                expected[parent.as_posix()] = None
        with dest.open("wb" if key in before else "xb") as stream:
            stream.write(data)
        expected[key] = sha(data)
    if snapshot(target) != expected or snapshot(root) != before or snapshot(backup) != before:
        raise ValueError("Obsah sa počas aktualizácie zmenil.")
    print("OK • overená záloha, pôvodné dáta a nová kópia", target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    try:
        if not META:
            raise ValueError("Použite update.py z vydania.")
        upgrade(args.source, args.apply)
    except (OSError, ValueError, zipfile.BadZipFile) as exc:
        parser.exit(1, f"STOP • {exc}\nPoužívajte pôvodný priečinok. Neotvárajte nedokončenú kópiu.\n")
