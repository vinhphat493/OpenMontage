# Setup, text, render, troubleshooting

## One-time setup on Windows (PowerShell)

Ask the human before installing anything on their machine. Needed:
- Node.js 20 LTS or newer: `winget install OpenJS.NodeJS.LTS`
- ffmpeg on PATH: `winget install Gyan.FFmpeg` (open a new terminal after)
- Python 3 + numpy (for the tools): `winget install Python.Python.3.12`, then `py -m pip install numpy`
  (if `python` is not on PATH, run the tools with `py tools\make_sfx.py ...`)

Remotion downloads its own headless Chrome on the first render. Remotion has its own licence
(free for individuals and small teams; companies above the limit need a licence): https://remotion.dev/license

## New video from the template

```powershell
Copy-Item -Recurse .claude\skills\svg-video-studio\templates\starter videos\<slug>
cd videos\<slug>
npm install
npm run studio                      # preview in the browser, scrub the timeline
```
Keep the kit files as they are; put the video's scenes in `src/` next to the demos (or replace the
demos), register compositions in `src/Root.tsx`, put audio in `public/`.

## Still checks (do this a lot)

```powershell
npx remotion still src/index.ts ScienceDemo out/check.png --frame=150 --props=props/guides.json
```
`props/guides.json` turns on red bands over the unsafe zones (top 220, bottom 420, right 160) and an
orange band on the left 60 px. Check start/middle/end of each scene and every contact frame. Open the
PNGs and look; describe what you see before moving on.

## Render + finish

```powershell
npx remotion render src/index.ts <CompositionId> out/<name>.mp4 --codec=h264 --crf=20
python scripts/finalize.py out/<name>.mp4 out/<name>-final.mp4
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact out/<name>-final.mp4
ffmpeg -v error -ss 10 -i out/<name>-final.mp4 -frames:v 1 out/f10.png      # spot-check frames
```
Expect 1080x1920, h264 + aac, duration = timings total.

## Text and fonts

- Be Vietnam Pro (SIL OFL, licence in `public/fonts/OFL.txt`) is bundled as woff2 subsets (vi + latin)
  for weights 500/700/800 and loaded with `FontFace` + `delayRender` in `src/kit/fonts.ts`, so renders
  need no network and diacritics never fall back. Adding another font: bundle its files the same way.
- SVG text: `{...txt(size, fill, weight)}` gives a black outline (`paintOrder="stroke"`).
- HTML captions (`Captions`): `WebkitTextStroke` + semi-transparent box.
- Long Vietnamese phrases: split captions at commas (max ~2 lines at 50 px in the 860 px box).
- Check every still for missing/odd diacritics (ư, ơ, ạ, ễ, đ).

## Performance

- Keep per-frame work light: seeded `random()` arrays and FK are fine; avoid thousands of nodes.
- Large static backgrounds can be a separate SVG layer; `Config.setConcurrency()` in
  `remotion.config.ts` controls parallel tabs.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Animation jitters / differs between preview and render | Something uses CSS/SMIL animation, `Date.now()` or `Math.random()`. Compute from the frame; use `random('seed')`. |
| Shapes vanish when the same component appears twice | Duplicate `id` in `<defs>`; pass a unique id per instance. |
| Squares/boxes instead of Vietnamese letters | Font not loaded: import `./kit/fonts` in `Root.tsx`, check the woff2 files are in `public/fonts`. |
| `staticFile` 404 | File must be inside `public/`, path relative to it, case-sensitive. |
| Render can't download Chrome (offline / blocked network) | Optional: download "chrome-headless-shell" for your OS from Chrome for Testing (storage.googleapis.com/chrome-for-testing-public/...) and set `REMOTION_CHROME` to its executable; `remotion.config.ts` picks it up. PowerShell: `$env:REMOTION_CHROME="C:\path\chrome-headless-shell.exe"`. |
| Google Fonts / remote assets fail in render | Bundle the files locally under `public/` (as the template does). |
| Audio file links from a service won't download | Optional: some services offer an alternate storage link (one cloud run used storage.googleapis.com when the service's own CDN host was blocked). Only needed on restricted networks. |
| Python tool says ffmpeg not found | Install ffmpeg and open a new terminal; `ffmpeg -version` must work. |
