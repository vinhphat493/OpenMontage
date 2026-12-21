# SVG 2D Short Skill (`svg-2d`)

`svg-2d` is a `storytelling-shorts` visual mode: code-driven, vector-animated `9:16` shorts (`1080x1920 @ 30fps`) rendered by the Remotion 9:16 SVG kit (`@svg-kit/*`) through the fixed host shell `SvgShortHost`, with 3-Gate automated QA (`svg_short_renderer`) before any full render. Zero cloud cost — `voicestudio_tts` + `faster-whisper` + `vi_alignment` + `short_audio_mixer` only.

## 1. Three Input Modes (Text → SVG is the default)

| Input | What happens | `image_to_svg` needed? |
|---|---|---|
| **Text only (default)** | Write pure vector scenes from the script in `scenes.tsx`, combining `@svg-kit/{science,story,rig,effects}` with bespoke `CodeImage` SVG (`<g data-role="object\|part">`, gradients, `<use>`). | No |
| **Image (+ text)** | Trace a reference image/keyframe into a Level-2 backdrop/prop via `image_to_svg`, and layer Level-1 semantic `<g>` TSX (characters, callouts, moving parts) on top. | Yes — traces into `svg_episode/traced/*.svg` |
| **Reference video** | `blueprint_enricher` classifies `visual_style_hint: "svg-2d"`, then author an original `svg-2d` episode matching its pacing/palette. | Optional, for non-copyrighted keyframes |

## 2. Text → SVG Authoring Rules (`CodeImage` conventions)

- Group every drawn object as `<g id="g-<name>" data-role="object">`, and its moving parts as nested `<g id="g-<name>-<part>" data-role="part">`, so each piece can be targeted and animated independently with `interpolate`/`spring` on `useCurrentFrame()`.
- Gradients get stable, prefixed ids: `<linearGradient id="r-<name>">`, referenced via `fill="url(#r-<name>)"`.
- Reuse repeated shapes with `<use href="#g-<name>" x={...} y={...} />` instead of duplicating `<path>` markup.
- "Write-on" reveals (titles, diagram lines) animate `strokeDasharray`/`strokeDashoffset` from `interpolate(frame, ...)` — never CSS `@keyframes` or SMIL `<animate>`.
- Genre beat templates (pick the one matching the brief, then adapt): storytelling/fable, history/true-story, comedy skit, science/"what if" explainer, sports tactical board, infographic/process cycle, AI UI demo, exploded-view tech diagram. Each template is a beat shape (hook → build → payoff), not a fixed script — write the content fresh per video.

## 3. `SvgShortHost` + `@svg-kit/*` Contract

- The fixed host shell `remotion-composer/src/SvgShortHost.tsx` owns ALL plumbing: font preloading, `<Sequence>` beat framing from `timeline.json`, scene-local word-timestamp slicing/rebasing (`sliceSceneWords` in `@svg-kit/host`), Level-2 traced backdrops (`<TracedSvg />` / `backdropSvgFile`), `<Audio>`, Vietnamese `<CaptionOverlay bottomOffset={420} />`, and `<SafeZones />`. Scene files never touch any of this.
- Per-project episode layout:
  ```text
  projects/<project>/svg_episode/
  ├── timeline.json   # [{ "id": "s01", "start_sec": 0.0, "duration_sec": 4.2, "backdrop_svg": "traced/bg_01.svg" }, ...]
  ├── scenes.tsx       # export const SCENES: SvgSceneMap = { s01, s02, ... }
  ├── scenes/          # optional per-scene files (s01.tsx .. sNN.tsx)
  └── traced/          # optional Level-2 .svg files from image_to_svg
  ```
  Split `scenes.tsx` into `scenes/s01.tsx`..`sNN.tsx` (re-exported from `scenes.tsx`) once an episode has **6 or more scenes**, so no file grows past ~80 lines.
- Each scene component is a 20-50 line `SvgSceneProps` function: `{ t, dur, frame, fps, globalSec, words, wordTuples }`. Use `wordTuples` with `mouthFromWords(t, 0, wordTuples)` (`@svg-kit/rig`) for lip-sync — never author `<Sequence>`, `<Audio>`, or captions inside a scene file.
- Import kit components only via the `@svg-kit/*` alias (`@svg-kit/core`, `@svg-kit/science`, `@svg-kit/story`, `@svg-kit/rig`, `@svg-kit/effects`, `@svg-kit/cooking`, `@svg-kit/host`) — never a relative `../../` path.

## 4. Level 1 vs Level 2 Decision Matrix

| Need | Use |
|---|---|
| A character, diagram, counter, callout, or any moving part | **Level 1**: semantic `<g>` TSX from `@svg-kit/*`, hand-authored |
| A detailed painterly backdrop traced from a reference photo/keyframe | **Level 2**: `image_to_svg` preset `detailed_backdrop`, rendered via `<TracedSvg />` or `backdropSvgFile` |
| A flat illustrated background/prop from a simple reference image | **Level 2**: `image_to_svg` preset `flat_illustration` |
| A real person in a true story (never a face/likeness) | **Level 2**: `image_to_svg` preset `silhouette`, labeled `"minh hoạ"` |

## 5. Mandatory 3-Gate QA Before Any Full Render

Run `svg_short_renderer` with `mode: "still_sheet"` before `mode: "render"`:

- **Gate 1** (static scan): rejects `@keyframes`, CSS `transition`, SMIL `<animate>`, `setTimeout`/`setInterval`/`requestAnimationFrame`, `Date.now()`, `Math.random()`, `fetch`/`XMLHttpRequest`, and any non-allowlisted remote URL in `.tsx`/`.svg` files — standard SVG `xmlns` declarations and code comments are allowed.
- **Gate 2**: `npx tsc --noEmit` on the staged episode — catches a mistyped kit prop before Chromium ever opens.
- **Gate 3**: renders one `still` per scene with `guides: true` (red/amber `SafeZones`) into a labeled contact sheet. **Open it and look**: no text, face, or key action in the unsafe bands (`x < 60`, `x > 920`, `y < 220`, `y > 1500`), no overlap with the caption area, Vietnamese diacritics intact, no floating limbs or clipped text. Fix and re-run `still_sheet` before touching `mode: "render"`.

## 6. Hard Rules (no exceptions)

- 100% original characters: own name, silhouette, and palette. Never draw an existing cartoon/anime/game/brand character, logo, or a real person's face/likeness.
- A real person in a true story uses `Silhouette` (`@svg-kit/story`) with the on-screen label `"minh hoạ"` — no faces, no photos.
- Every number, date, or claim on screen or in narration needs a sourced row in the script's sources table.
- A `"Nếu như"` / "what if" hypothesis is labeled `"GIẢ ĐỊNH"` on screen and in the narration.
- All motion comes from `useCurrentFrame()` (`interpolate`, `spring`, Remotion's seeded `random("key")`) — zero clock-driven or non-deterministic calls, per Gate 1 above.

## 7. See Also

- `.agents/skills/svg-video-studio/SKILL.md` — Layer 3 vendor knowledge: kit component reference, character rig, workflow detail, Windows setup.
- `.agents/skills/svg-cooking-animation/SKILL.md` — SVG overlay style for cooking reels (`overlay_style="svg"` in `cooking-asmr`).
- Windows PowerShell developer guide: [`docs/svg-guide.md`](../../docs/svg-guide.md).
