#!/bin/bash
rm -f st_$1_*.jpg; python3 stills.py "$@" 2>&1 | grep -v "^st_"; python3 sheet.py $1
