"""Prepare a SAMDAN release on disk using the existing Master Template gate."""

import argparse
from pathlib import Path
import shutil
import subprocess
import sys


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--slug", default="samdan-stone-preview")
    args = parser.parse_args()
    hosting = Path(__file__).resolve().parent
    app = hosting.parent
    site = app / "dist"
    template = app.parents[1] / "master-template" / "deployment"
    destination = args.destination.resolve()
    if destination.is_relative_to(site.resolve()):
        parser.error("Choose a destination outside dist.")
    for entry in ("photo.html", "bundle/site.js", "media-manifest.json", "private/higgsfield-hero-mobile.mp4"):
        if not (site / entry).is_file():
            parser.error(f"Run the private build first. Missing {entry}.")
    subprocess.run([
        sys.executable, str(template / "release.py"), "stage", str(site), str(destination), args.slug,
        "--title", "سمدان · استوديو الأسطح",
        "--description", "تصوّر لاستكشاف الخامات وتخصيص الأسطح وتجهيز طلبات التسعير.",
        "--image", str(hosting / "share-card.jpg"),
    ], check=True)
    # The template stager handles standard directories. SAMDAN also emits these.
    for directory in ("bundle", "private"):
        shutil.copytree(site / directory, destination / directory)
    shutil.copy2(site / "media-manifest.json", destination / "media-manifest.json")


if __name__ == "__main__":
    main()
