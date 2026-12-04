#!/usr/bin/env bash
# Build the pinned Material Maker with kit/material-maker-cli-export.patch applied (CITY-KIT-R023.7).
# Usage: scripts/build-material-maker.sh <work-dir>
# Needs git, curl, unzip, tar and a display only for Godot's import step (headless works). Output:
# <work-dir>/material_maker_1_8_cli_wait_linux.tar.gz, whose sha256 goes into kit/material-maker.lock.json.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${1:?work directory}"
LOCK="$ROOT/kit/material-maker.lock.json"
field() { node -e "const l=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));console.log(process.argv[2].split('.').reduce((o,k)=>o[k],l))" "$LOCK" "$1"; }
COMMIT="$(field source.commit)"; GODOT="$(field source.godot)"; ORIGINAL_URL="https://github.com/RodZill4/material-maker/releases/download/$(field version)/material_maker_1_8_linux.tar.gz"
mkdir -p "$WORK" && cd "$WORK"
rm -rf src pkg && git clone -q https://github.com/RodZill4/material-maker src && git -C src checkout -q "$COMMIT"
git -C src apply "$ROOT/kit/material-maker-cli-export.patch"
curl -sL -o godot.zip "https://github.com/godotengine/godot-builds/releases/download/$GODOT/Godot_v${GODOT}_linux.x86_64.zip" && unzip -qo godot.zip
curl -sL -o templates.tpz "https://github.com/godotengine/godot-builds/releases/download/$GODOT/Godot_v${GODOT}_export_templates.tpz"
TPL="${XDG_DATA_HOME:-$HOME/.local/share}/godot/export_templates/${GODOT/-/.}"
mkdir -p "$TPL" && unzip -qjo templates.tpz templates/linux_release.x86_64 templates/version.txt -d "$TPL"
GODOT_BIN="$WORK/Godot_v${GODOT}_linux.x86_64"
(cd src && "$GODOT_BIN" --headless --import >/dev/null 2>&1 || true && "$GODOT_BIN" --headless --export-release "Linux/X11" ../material_maker.x86_64 >/dev/null 2>&1)
# The release archive carries the data directories the tool reads beside its binary; only the executable is replaced.
mkdir pkg && curl -sL "$ORIGINAL_URL" | tar xz -C pkg
cp material_maker.x86_64 pkg/material_maker_1_8_linux/material_maker.x86_64
tar --sort=name --owner=0 --group=0 --numeric-owner --mtime="2026-12-04" -czf material_maker_1_8_cli_wait_linux.tar.gz -C pkg material_maker_1_8_linux
sha256sum material_maker_1_8_cli_wait_linux.tar.gz
