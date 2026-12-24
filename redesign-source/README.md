# Unit 3 redesign drafts (Dec 24, 2026)

Three layouts of the same Unit 3 content. Drafts only: they send nothing to the Google Sheet (`endpoint` is empty).

- `unit3-v1-one-step.html`, `unit3-v2-skill-board.html`, `unit3-v3-notebook.html`: open directly, or add `#preview` for the teacher bar.
- `src/`: shared parts. `engine.js` draws and checks (from the current module). `unit3.js` and `steps.js` hold the Unit 3 content. `run.js` and `run2.js` run the pages. `shell1-3.js` and `v1-3.css` are the only parts that differ by version.
- `build.py` joins them into one HTML file per version. Edit `src/`, then build. Do not rerun `extract.py`: it overwrites hand edits in `src/`.
- Paths in the scripts point to `/home/claude/work`; change them to where you unpack this.
