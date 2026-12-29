"""Build the offline updater from original release archives and the new ZIP."""
import hashlib
import json
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs"
RELEASES = {
    "0.6.0": "e57237dbc8f874afe2db1ff76e94e9339787f637b31f36d5e7b888f7c3c71b95",
    "0.6.1": "51cb32e6022d2b9cec5538502f2bca5a78f716ea7c882ce839351d79ae564bf9",
    "0.6.2": "6aee3cfcf909a7d8a543776ec6613453cdb86297159b594b1a08b59dd2552926",
    "0.7.0": "2ff13f80cfd287a6749ce7f1b3138687dacb46f725b6646d7a9e7bcca9e6c8fd",
    "0.7.1": "3f46f163e9e2cf9dfe1fd3648c8264df160bff84c0476227266d7454e0b6dc78",
    "0.8.0": "e163033341710d6892f4e7611d6b732bfc2bc6193ade5084c8f98baed3186b4f",
    "0.9.0": "d9422232e74a3eb0e7ce38fdf9ec38ca2687931aa11374019433eadeb6aa3f56",
}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def package(directory):
    baselines = {}
    for version, digest in RELEASES.items():
        path = directory / (version + ".zip")
        if sha(path.read_bytes()) != digest:
            raise ValueError(f"Nesprávny archív {version}")
        with zipfile.ZipFile(path) as old:
            baselines[version] = {
                name.split("/", 1)[1]: sha(old.read(name)) for name in old.namelist()
            }
    target = OUT / "company-os.zip"
    meta = dict(version=(ROOT / "VERSION").read_text().strip(),
                sha256=sha(target.read_bytes()), baselines=baselines)
    source = (ROOT / "scripts/update.py").read_text(encoding="utf-8")
    output = OUT / "update.py"
    output.write_text(source.replace("META = {}", "META = " + json.dumps(meta, sort_keys=True)),
                      encoding="utf-8")
    (OUT / "SHA256SUMS").write_text("".join(
        f"{sha(path.read_bytes())}  {path.name}\n" for path in (target, output)
    ), encoding="ascii")


if __name__ == "__main__":
    package(Path(sys.argv[1]))
