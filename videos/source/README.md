# How the lesson videos are made

Unit 3's videos were made with these files. Any unit can reuse them. Copy this folder to `/home/claude/v3` (the scripts use that path), or change the path in `lib.py`, `prep.sh`, `stills.py` and `asr.py`.

## Unit 2 videos
All Unit 2 names start with `u2-`. They use the same steps as Unit 3, plus:
- `u2.js`: the grid, points and boards for Unit 2. `page()` flips a tile like a book page. `swap()` trades two numbers. `walk()` draws "right 5, down 3." `view()` sets the camera so the grid looks straight.
- `u2-scripts.py`: all 13 scripts in one file. Run `python3 u2-scripts.py` to write the `say/u2-*.js` files.
- `./st.sh <id> 5 20 40` draws still frames and joins them in one picture, `/tmp/<id>.jpg`.
- `python3 mkdata.py u2-grid u2-slide …` (list all 13) writes `unit2-videos.js`.
- In every Unit 2 video, x numbers are pink, y numbers are green, the original is blue and the image is orange.

## Set up
- `npm install` (three.js 0.170), Python packages: `playwright kokoro-onnx misaki phonemizer espeakng-loader soundfile sherpa-onnx`, and `ffmpeg`.
- Voice files, from the kokoro-onnx releases on GitHub: `kokoro-v1.0.onnx` and `voices-v1.0.bin`.
- Speech checker, from the sherpa-onnx releases on GitHub: `sherpa-onnx-whisper-base.en`.

## Steps for each video
1. `say/<id>.js`: the script and storyboard. `say` is what the voice says. `see` describes the screen. `^name` marks a moment the picture can react to. `|` splits sentences. `<5>` adds 5 seconds to think. `{ABC}` reads letters one at a time.
2. `vids/<id>.js`: the picture, drawn from the marked moments. `engine.js` has the table, tiles, marks, labels, boards and timers.
3. `./prep.sh <id>` makes the voice, captions and times.
4. `python3 stills.py <id> 5 20 40` draws still frames. Look at them before you render.
5. `python3 qa.py <id>` finds text that is off screen, covered or overlapping.
6. `python3 render.py <id>` makes the mp4. It takes about 3 to 5 minutes.
7. `python3 watch.py <id>` makes a sheet of frames from the finished video and compares the voice with the script.
8. `python3 mkdata.py <ids>` writes the captions, the transcripts and the player file for the page.

`unit3-videos.core.js` is the player. It opens on top of the lesson, puts captions under the picture, and has a speed slider and a transcript.
`note` (pen and paper) and `casefile` (cartoon) are style samples. They are not used on the site.
