# SVG video starter (Remotion, 1080x1920, 30 fps)

```
npm install
npm run studio                 # preview
npm run still:character        # one PNG to out/
npm run render:character       # MP4 to out/
python tools/finalize.py out/character.mp4 out/character-final.mp4   # -14 LUFS
```
- `src/kit/`: reusable pieces (core, theme, fonts, captions, science, story, rig, effects)
- `src/demos/`: ScienceDemo, StoryDemo, CharacterDemo (+ `characters.tsx` with the sample original character Bé Hạt)
- `tools/`: make_sfx.py, voice_check.py, timings_from_audio.py, finalize.py (Python 3 + numpy + ffmpeg)
- `props/guides.json`: pass with `--props=props/guides.json` to draw the unsafe zones on stills
- Font: Be Vietnam Pro, SIL OFL 1.1 (`public/fonts/OFL.txt`)
