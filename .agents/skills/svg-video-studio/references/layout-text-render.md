# Setup, text, render, troubleshooting

## One-time setup on Windows (PowerShell)

Ask the human before installing anything on their machine. Needed:
- Node.js 20 LTS or newer: `winget install OpenJS.NodeJS.LTS`
- ffmpeg on PATH: `winget install Gyan.FFmpeg` (open a new terminal after)
- Python 3 + numpy (for the tools): `winget install Python.Python.3.12`, then `py -m pip install numpy`
  (if `python` is not on PATH, run the tools with `py tools\make_sfx.py ...`)

Remotion downloads its own headless Chrome on the first render. Remotion has its own licence
(free for individuals and small teams; companies above the limit need a licence): https://remotion.dev/license

## New video in this repo

```powershell
cd remotion-composer
npm run start                       # npx remotion studio — preview in the browser, scrub the timeline
```
Author the episode under `projects/<project>/svg_episode/` (`timeline.json` + `scenes.tsx`), importing
kit components via `@svg-kit/*` — never copy the kit files into a new standalone project, and never
touch `remotion-composer/src/Root.tsx` per episode. See `skills/svg-2d/SKILL.md` and `docs/svg-guide.md`.

## Still checks (do this a lot)

In this repo, run `svg_short_renderer` with `mode="still_sheet"` (see `skills/svg-2d/SKILL.md`), which
turns on red/amber `SafeZones` (top 220, bottom 420, right 160 px) and stitches every scene's mid-frame
into one contact sheet. Check start/middle/end of each scene and every contact frame. Open the
PNGs and look; describe what you see before moving on.

## Render + finish

In this repo, run `svg_short_renderer` with `mode="render"` to produce `1080x1920 @ 30fps` `h264`/`yuv420p`
video (see `docs/svg-guide.md`). Loudness normalization (`-14 LUFS`, two-pass) runs separately via
`short_audio_mixer` during `compose`, not the standalone `scripts/finalize.py` helper.

```powershell
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,pix_fmt,r_frame_rate -of compact projects/<project>/renders/svg_video.mp4
ffmpeg -v error -ss 1 -i projects/<project>/renders/svg_video.mp4 -frames:v 1 check_frame.png      # spot-check a frame
```
Expect 1080x1920, h264, yuv420p, 30/1.

## Text and fonts

- Be Vietnam Pro (SIL OFL, licence in `remotion-composer/src/fonts/BeVietnamPro-OFL.txt`) is bundled
  as woff2 subsets (vi + latin) for weights 500/700/800 and loaded with `FontFace` + `delayRender` in
  `remotion-composer/src/lib/localFonts.ts` (`loadBeVietnamPro()`), so renders need no network and
  diacritics never fall back. Adding another font: bundle its files the same way.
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
| Squares/boxes instead of Vietnamese letters | Font not loaded: `loadBeVietnamPro()` must run (it does automatically inside `SvgShortHost`); check the woff2 files are in `remotion-composer/src/fonts/`. |
| `staticFile` 404 | File must be inside `remotion-composer/public/`, path relative to it, case-sensitive. A `traced/*.svg` is staged under `_staging/<token>/` by `svg_short_renderer`, not committed to `public/` directly. |
| Render can't download Chrome (offline / blocked network) | Optional: download "chrome-headless-shell" for your OS from Chrome for Testing (storage.googleapis.com/chrome-for-testing-public/...) and set `REMOTION_CHROME` to its executable; `remotion.config.ts` picks it up. PowerShell: `$env:REMOTION_CHROME="C:\path\chrome-headless-shell.exe"`. |
| Google Fonts / remote assets fail in render | Bundle the files locally under `remotion-composer/public/` or `remotion-composer/src/fonts/`. |
| Audio file links from a service won't download | Optional: some services offer an alternate storage link (one cloud run used storage.googleapis.com when the service's own CDN host was blocked). Only needed on restricted networks. |
| Python tool says ffmpeg not found | Install ffmpeg and open a new terminal; `ffmpeg -version` must work. |
