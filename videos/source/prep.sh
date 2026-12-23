#!/bin/bash
# scripts from the video files -> voice and timing
cd /home/claude/v3
for v in "$@"; do node --input-type=module -e "
const s=(await import('./say/$v.js')).default;(await import('fs')).writeFileSync('scripts/$v.json',JSON.stringify(s))" && python3 tts.py $v 2>&1 | grep -v "Syntax\|Windows="; done
