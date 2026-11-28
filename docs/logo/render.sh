#!/bin/sh
# Render the logo PNGs from the pages gen_triidenx.py writes. Needs Google Chrome.
cd "$(dirname "$0")" || exit 1
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$C" --headless=new --hide-scrollbars --allow-file-access-from-files --window-size=1400,760 --screenshot="$PWD/preview-triidenx.png" "file://$PWD/_sheet.html" 2>/dev/null
"$C" --headless=new --hide-scrollbars --window-size=1200,630 --screenshot="$PWD/../../src/assets/og.png" "file://$PWD/_og.html" 2>/dev/null
"$C" --headless=new --hide-scrollbars --window-size=512,512 --screenshot="$PWD/../../src/assets/logo-square.png" "file://$PWD/_square.html" 2>/dev/null
rm -f _sheet.html _og.html _square.html
