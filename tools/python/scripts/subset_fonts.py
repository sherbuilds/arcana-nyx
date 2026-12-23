"""Build the self-hosted web fonts in apps/web/src/fonts.

The Chinese fonts are 10+ MB each, so they are cut down to the characters
the web app's own source uses (UI text, not card data). Re-run this after
adding Chinese UI text:

    pip install "fonttools>=4.50" "brotli>=1.1"
    python tools/python/scripts/subset_fonts.py --source /path/to/ttf-folder

The source folder must hold these files from https://github.com/google/fonts (ofl/):
    Cinzel.ttf                  (ofl/cinzel/Cinzel[wght].ttf)
    Inter.ttf                   (ofl/inter/Inter[opsz,wght].ttf)
    LXGWWenKaiTC-Regular.ttf    (ofl/lxgwwenkaitc/)
    WDXLLubrifontTC-Regular.ttf (ofl/wdxllubrifonttc/)
"""

import argparse
import re
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parents[3]
WEB_SRC = ROOT / "apps" / "web" / "src"
OUT_DIR = WEB_SRC / "fonts"

# Basic Latin, Latin-1, general punctuation (’ “ ” – — …) and the euro sign.
LATIN_UNICODES = "U+0020-007E,U+00A0-00FF,U+2010-2027,U+2030-205E,U+20AC"

FONTS = [
    ("Cinzel.ttf", "cinzel-latin.woff2", "latin"),
    ("Inter.ttf", "inter-latin.woff2", "latin"),
    ("LXGWWenKaiTC-Regular.ttf", "lxgw-wenkai-tc-ui.woff2", "cjk"),
    ("WDXLLubrifontTC-Regular.ttf", "wdxl-lubrifont-tc-ui.woff2", "cjk"),
]

CJK_PATTERN = re.compile(r"[\u3000-\u303f\u3400-\u9fff\uf900-\ufaff\uff00-\uffef]")


def collect_ui_characters() -> str:
    chars: set[str] = set()
    for path in WEB_SRC.rglob("*"):
        if path.suffix in {".ts", ".tsx"}:
            chars.update(CJK_PATTERN.findall(path.read_text(encoding="utf-8")))
    return "".join(sorted(chars))


def build(source: Path) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ui_characters = collect_ui_characters()
    print(f"{len(ui_characters)} Chinese UI characters found")

    for source_name, output_name, kind in FONTS:
        args = [
            str(source / source_name),
            f"--output-file={OUT_DIR / output_name}",
            "--flavor=woff2",
            "--layout-features=*",
            "--name-IDs=*",
            "--drop-tables+=DSIG",
        ]
        if kind == "latin":
            args.append(f"--unicodes={LATIN_UNICODES}")
        else:
            # Include ASCII too so mixed strings (numbers, punctuation) match.
            args.append(f"--unicodes={LATIN_UNICODES}")
            args.append(f"--text={ui_characters}")
        subset.main(args)
        size_kb = (OUT_DIR / output_name).stat().st_size / 1024
        print(f"{output_name}: {size_kb:.0f} KB")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", type=Path, required=True)
    build(parser.parse_args().source)


if __name__ == "__main__":
    main()
