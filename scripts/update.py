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
REGISTER = "AI OS/Postupy/register.js"
TEAM = "AI OS/Postupy/_tim/register.js"
INDEX = "AI OS/Tím/README.md"
ASSISTANT = "AI OS/Tím/asistent/SKILL.md"
TIMEA = "AI OS/Tím/timea/SKILL.md"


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
    # Only merge well-defined edits when reverting them reconstructs the exact original.
    # An employee setup personalises the work row, which does not change in 0.10.0.
    prefix = "| `Práca/` |".encode()
    shipped_row = next(line for line in new.splitlines(True) if line.startswith(prefix))
    work_row = None
    extra, kept = [], []
    for line in data.splitlines(keepends=True):
        match = re.fullmatch(rb"\|[^\r\n]*\x60AI OS/T\xc3\xadm/([a-z0-9-]+)/SKILL.md\x60 *\|\r?\n", line)
        if line.startswith(prefix) and line != shipped_row:
            if work_row or not line.rstrip().endswith(b"|"):
                return None
            work_row = line
            kept.append(shipped_row)
        elif match and match[1] not in (b"asistent", b"nina"):
            if not files.get(f"AI OS/Tím/{match[1].decode()}/SKILL.md"):
                return None
            extra.append(line)
        else:
            kept.append(line)
    if sha(b"".join(kept)) != original:
        return None
    lines = new.replace(shipped_row, work_row or shipped_row).splitlines(keepends=True)
    index = next(i for i, line in enumerate(lines) if b"/timea/SKILL.md" in line and line.startswith(b"|"))
    lines[index + 1:index + 1] = extra
    return b"".join(lines)


def team_index(data, new):
    # The local index may contain additional employee links and user notes.
    lines = data.splitlines(keepends=True)
    anchors = [i for i, line in enumerate(lines) if line.startswith(b"|") and b"/nina/SKILL.md" in line]
    if len(anchors) != 1 or b"/timea/SKILL.md" in data:
        raise ValueError(f"Konflikt. Skontrolujte tabuľku tímu v {INDEX}.")
    row = next(line for line in new.splitlines(True) if line.startswith(b"|") and b"/timea/SKILL.md" in line)
    lines.insert(anchors[0] + 1, row)
    return b"".join(lines)


def register_ids(data, key):
    # Accept only the documented list. Never evaluate a user's JavaScript.
    method = b"team" if key == TEAM else b"register"
    match = re.fullmatch(
        rb'\s*(?:/\*[^*]*\*/\s*)?CompanyOS\.' + method + rb'\(\[\s*'
        rb'("[a-z][a-z0-9-]*"(?:\s*,\s*"[a-z][a-z0-9-]*")*)\s*\]\);\s*', data)
    if not match:
        raise ValueError(f"Neznámy formát {key}. Zosúlaďte register v kópii.")
    ids = re.findall(r'"([^"]+)"', match[1].decode("ascii"))
    if len(set(ids)) != len(ids):
        raise ValueError(f"Duplicitný záznam v {key}.")
    return ids, match.end(1)


def adapter_templates(data):
    # Same language and placeholders as build-workspace.mjs. Never run local code.
    templates = re.findall(r"^```adapter:(vzdy|delegovanie) (\S+)\n([\s\S]*?)^```$",
                           data.decode("utf-8"), re.MULTILINE)
    if len(templates) != 5:
        raise ValueError("Neznámy formát šablón adaptérov.")
    return {(kind, path): body for kind, path, body in templates}


def upgrade_adapters(root, base, files, incoming, profiles):
    template_file = "AI OS/Systém/Adaptéry.md"
    if files.get(template_file) != base[template_file]:
        raise ValueError(f"Konflikt. Skontrolujte pôvodné šablóny v {template_file}.")
    old = adapter_templates((root / template_file).read_bytes())
    new = adapter_templates(incoming[template_file])
    changes = {}
    for profile in profiles:
        if not profile.endswith("/SKILL.md"):
            continue
        name = profile.split("/")[2]
        head = (root / profile).read_text(encoding="utf-8").split("\n---\n", 1)[0]

        def field(key):
            # Only the scalar form documented in the profile template is supported.
            values = re.findall(r"^" + key + r"""[ \t]*:[ \t]*(["']?)([^"\\\r\n]+?)\1[ \t]*$""", head, re.M)
            if len(values) != 1:
                raise ValueError(f"Konflikt. Skontrolujte {key.strip()} v {profile}.")
            return values[0][1]

        if field("name") != name or field("  delegation") not in ("allowed", "disabled"):
            raise ValueError(f"Konflikt. Overte ID a delegovanie v {profile}.")
        fields = {"id": name, "name": field("  display_name"),
                  "role": field("  role"), "description": field("description")}

        def render(body):
            return re.sub(r"{{(id|name|role|description)}}", lambda m: fields[m[1]], body).encode()

        for kind, path in old:
            key = path.replace("{{id}}", name)
            if kind == "delegovanie" and field("  delegation") == "disabled":
                if key in files:
                    raise ValueError(f"Konflikt. Profil nepovoľuje delegovanie: {key}")
                continue
            before = render(old[kind, path])
            after = render(new[kind, path])
            if files.get(key) != sha(before):
                raise ValueError(f"Konflikt. Zosúlaďte adaptér {key} s profilom {profile} v kópii.")
            if after != before:
                changes[key] = after
    return changes


def merge_profiles(root, base, files, incoming):
    original = (root / TEAM).read_bytes()
    ids, offset = register_ids(original, TEAM)
    shipped, _ = register_ids(incoming[TEAM], TEAM)
    folders = {k.split("/")[2] for k, digest in files.items() if digest is None
               and re.fullmatch(r"AI OS/Tím/[^/]+", k)}
    if "timea" in ids or "timea" in folders or "AI OS/Postupy/_tim/timea.js" in files:
        raise ValueError("Konflikt. ID timea už existuje. Zosúlaďte ho v samostatnej kópii.")
    if not set(shipped) - {"timea"} <= set(ids) or set(ids) != folders:
        raise ValueError(f"{TEAM} nesúhlasí s profilmi v AI OS/Tím.")
    preserved = set()
    for name in ids:
        profile = f"AI OS/Tím/{name}/SKILL.md"
        mirror = f"AI OS/Postupy/_tim/{name}.js"
        if not files.get(profile) or not files.get(mirror):
            raise ValueError(f"Chýba profil alebo kópia: {profile}, {mirror}")
        if files[profile] == base.get(profile) and files[mirror] == base.get(mirror):
            continue
        body = (root / profile).read_bytes()
        expected = f'CompanyOS.profile("{name}", function () {{/*\n'.encode() + body + b'*/});\n'
        if not body.strip() or b"*/" in body or files[mirror] != sha(expected):
            raise ValueError(f"Konflikt. Pred prechodom zosúlaďte v kópii {profile} a {mirror}.")
        preserved.update((profile, mirror))
        print("Zachovám profil aj jeho kópiu:", profile)
    merged = original[:offset] + b',\n  "timea"' + original[offset:]
    return (incoming[TEAM] if sha(original) == base[TEAM] else merged), preserved


def process_merge(root, base, files, incoming):
    original = (root / REGISTER).read_bytes()
    local, offset = register_ids(original, REGISTER)
    shipped, _ = register_ids(incoming[REGISTER], REGISTER)
    old = {k.split("/")[2] for k in base if re.fullmatch(r"AI OS/Postupy/[^/]+/model\.yaml", k)}
    additions = [name for name in shipped if name not in old]
    for name in additions:
        if name in local or f"AI OS/Postupy/{name}" in files:
            raise ValueError(f"Konflikt. Vlastný postup má rovnaké ID ako nový postup: {name}")
    folders = {k.split("/")[2] for k, digest in files.items() if digest is None
               and re.fullmatch(r"AI OS/Postupy/[^_/][^/]*", k)}
    if not old.issubset(local) or set(local) != folders:
        raise ValueError(f"{REGISTER} nesúhlasí s pôvodnými postupmi alebo ich priečinkami.")
    for name in set(local) - old:
        for ext in ("yaml", "js"):
            key = f"AI OS/Postupy/{name}/model.{ext}"
            if not files.get(key):
                raise ValueError(f"{REGISTER} odkazuje na neúplný postup. Chýba {key}.")
        # A stale copy would make the manual disagree with the preserved process.
        # Compare as text, without executing the user's JavaScript.
        folder = root / "AI OS/Postupy" / name
        body = (folder / "model.yaml").read_text(encoding="utf-8")
        mirror = (folder / "model.js").read_text(encoding="utf-8")
        expected = 'CompanyOS.model("' + name + '", function () {/*\n' + body + '*/});\n'
        if not body.strip() or "*/" in body or mirror != expected:
            raise ValueError(f"Konflikt. Zosúlaďte model.yaml a AI OS/Postupy/{name}/model.js v kópii.")
    if sha(original) == base[REGISTER]:
        return incoming[REGISTER]
    # Keep the original order, comments and spacing, inserting only the new IDs.
    added = "".join(f',\n  "{name}"' for name in additions).encode("ascii")
    return original[:offset] + added + original[offset:]


def plan(root, files, incoming):
    anchors = [GUIDE, ASSISTANT, REGISTER, TEAM]
    if not all(files.get(key) for key in anchors):
        raise ValueError("Otvorte koreň pôvodného Company OS.")
    if files[ASSISTANT] == sha(incoming[ASSISTANT]) or files.get(TIMEA) == sha(incoming[TIMEA]):
        raise ValueError("Táto kópia už obsahuje cieľovú verziu.")
    scores = {v: sum(files.get(k) == h for k, h in base.items())
              for v, base in META["baselines"].items()}
    version = max(scores, key=scores.get)
    base = META["baselines"][version]
    if scores[version] < len(base) // 2 or list(scores.values()).count(scores[version]) != 1:
        raise ValueError("Nejednoznačná verzia. Skontrolujte vydanie a lokálne zmeny.")
    print("Zistený základ", version, "→", META["version"])
    changes, conflicts = {}, []
    register = process_merge(root, base, files, incoming)
    team, preserved = merge_profiles(root, base, files, incoming)
    registers = {REGISTER: register, TEAM: team}
    changes.update(upgrade_adapters(root, base, files, incoming, preserved))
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
        if key in registers:
            if current != sha(registers[key]):
                changes[key] = registers[key]
            continue
        if key in preserved or key in changes:
            continue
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
        elif key == INDEX and current:
            changes[key] = team_index((root / key).read_bytes(), data)
        elif key == GUIDE and current:
            merged = team_merge((root / key).read_bytes(), old, data, files)
            if merged:
                changes[key] = merged
                print("Zachovám vlastné riadky v", key)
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
