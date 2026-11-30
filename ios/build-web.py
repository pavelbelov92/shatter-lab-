"""Build the shared game into the iOS app's offline Web resource directory."""

import argparse
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile


IOS = Path(__file__).resolve().parent
ROOT = IOS.parent

# The app shares web links with people who may not have it installed. Daily Drop
# works locally and leaves its optional global player-count line empty.
NATIVE_JS = """
SIH.home = () => "https://pavelbelov92.github.io/shatter-lab-/";
SIH.rpc = async () => null;
const webMicHelp = SIH.showHelp;
SIH.showHelp = reason => {
  webMicHelp("denied"); // Keep the shared retry and back actions.
  const denied = reason === "denied";
  document.getElementById("helpH").textContent = denied ? "Microphone access" : "Microphone unavailable";
  document.getElementById("helpP").textContent = denied
    ? "Open iPhone Settings, find Sing It Home, and turn on Microphone. Then come back and tap Try again."
    : "This iPhone couldn’t start the microphone. Tap Try again to reload the game.";
  document.getElementById("helpSteps").replaceChildren();
};
"""


def build_web(target):
    # The shared builder writes two pages next to its sources. Give it a
    # temporary checkout of its inputs so Xcode never changes the web release.
    with tempfile.TemporaryDirectory() as staging:
        stage = Path(staging)
        src = stage / "src"
        shutil.copytree(ROOT / "src", src, ignore=shutil.ignore_patterns("tests"))
        (stage / "drop").symlink_to(ROOT / "drop", target_is_directory=True)

        template = src / "play.html"
        page = template.read_text(encoding="utf-8")
        page = re.sub(r'<link\b[^>]*href="https://fonts\.(?:googleapis|gstatic)\.com[^"]*"[^>]*>', "", page)
        # This build only connects to the app's local resource origin. No network
        # is needed at build time either: fonts and licenses are versioned below.
        head = """<meta http-equiv="Content-Security-Policy" content="connect-src 'self' singithome://localhost">
<link rel="stylesheet" href="fonts/fonts.css">"""
        page = page.replace("<head>", "<head>\n" + head, 1)
        template.write_text(page, encoding="utf-8")
        with (src / "shared.js").open("a", encoding="utf-8") as shared:
            shared.write(NATIVE_JS)
        with (src / "app.js").open("a", encoding="utf-8") as app:
            app.write("\n" + (IOS / "native-start.js").read_text(encoding="utf-8"))
        subprocess.run([sys.executable, str(src / "build.py")], check=True)

        target.mkdir(parents=True, exist_ok=True)
        shutil.copytree(ROOT / "audio", target / "audio", dirs_exist_ok=True)
        shutil.copytree(ROOT / "posters", target / "posters", dirs_exist_ok=True)
        shutil.copytree(IOS / "fonts", target / "fonts", dirs_exist_ok=True)
        shutil.copyfile(stage / "index.html", target / "index.html")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", type=Path, help="dedicated app resource directory")
    build_web(parser.parse_args().target)
