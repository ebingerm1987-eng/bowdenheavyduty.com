#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

SERIF=/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf
SERIF_BOLD=/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf
SANS=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
SANS_BOLD=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
MONO=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf

convert -size 1200x630 xc:'#f3efe6' \
  -stroke '#17231d' -strokewidth 3 \
  -fill none -draw 'rectangle 36,36 1164,594' \
  -draw 'line 36,126 1164,126' \
  -fill '#f15a29' -draw 'rectangle 62,62 110,110' \
  -fill '#17231d' -stroke none -font "$SANS_BOLD" -pointsize 27 -draw "text 73,96 'E'" \
  -font "$SANS_BOLD" -pointsize 21 -draw "text 128,84 'EBINGER WORKS'" \
  -font "$MONO" -pointsize 12 -draw "text 128,106 'PANAMA CITY, FLORIDA'" \
  -fill '#cf4218' -pointsize 13 -draw "text 925,91 'USEFUL DIGITAL WORK'" \
  -fill '#17231d' -font "$SERIF_BOLD" -pointsize 70 \
  -draw "text 78,238 'The internet has'" \
  -draw "text 78,318 'enough websites.'" \
  -fill '#f15a29' -draw 'polygon 86,354 691,349 690,367 85,372' \
  -fill '#cf4218' -font "$SERIF" -pointsize 70 -draw "text 78,430 'Build something useful.'" \
  -fill '#3d4a42' -font "$SANS" -pointsize 21 \
  -draw "text 80,506 'Websites, workflow tools, and tech care - with a human on the hook.'" \
  -fill '#fbf8f1' -stroke '#17231d' -strokewidth 4 -draw 'rectangle 815,155 1005,345' \
  -stroke '#cf4218' -strokewidth 2 -fill none -draw 'rectangle 832,172 988,328' \
  -stroke none -fill '#cf4218' -font "$MONO" -pointsize 17 \
  -draw "text 842,228 'HUMAN'" \
  -draw "text 842,255 'ACCOUNTABILITY'" \
  -fill '#657168' -font "$MONO" -pointsize 12 -draw "text 842,296 'STANDARD No. 01'" \
  -fill '#657168' -font "$MONO" -pointsize 13 \
  -draw "text 80,566 'EBINGERWORKS.COM'" \
  -draw "text 878,566 'NO SALES TEAM. NO MYSTERY.'" \
  assets/og-image.png

identify assets/og-image.png
