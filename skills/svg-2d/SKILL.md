# SVG 2D Short Skill (`svg-2d`)

`svg-2d` is a `storytelling-shorts` visual mode. Call it **"Hoạt hình 2D"** when talking to the user. It looks like a TV cartoon: thin dark-brown outlines, flat colours with one shade, fully drawn backgrounds, one light over the whole picture. Characters walk, turn, sit, act and talk. Everything is code: scenes use the two kits in `remotion-composer/src/svg/tv/` and `remotion-composer/src/svg/world/` (`@svg-kit/tv/*`, `@svg-kit/world/*`) inside the fixed host shell `SvgShortHost`, and `svg_short_renderer` runs a 3-Gate QA before any full render. Zero cloud cost.

There is one look. Do not ask the user for a style and do not add fields to `brief`.

## 1. When It Fits

- **Fits:** stories carried by characters who meet, talk and react; true stories, with their places, vehicles, machines and maps.
- **Also covers, as part of a story:** maps with routes, cross-sections, machines, gauges, date and number cards.
- **Does not fit:** videos that are only charts or diagrams. The kit has no graphs. If an episode needs something the library lacks, draw it for that episode, and say so when asking for `scene_plan` approval.
- **Reference video:** when `video-reference-analyst` sets `visual_style_hint: "svg-2d"`, match pacing and mood with an original cast.

## 2. What Is In The Library

Import only through `@svg-kit/*`, never a relative `../../` path.

**The list of everything already drawn is in [`LIBRARY.md`](LIBRARY.md). Look there before drawing.** Each scene uses people from one kit only, `tv` or `world`; objects mix freely.

- **Light:** `day`, `sunset`, `night-rain`. It tints characters and set together.
- **Shot size:** `wide` (whole set), `medium` (waist up), `close` (face). `on` is the point to look at in scene px, usually a face; `push` 0..1 moves in slowly.
- **Moods:** `normal`, `happy`, `worried`, `surprised`, `sad`, `angry`, `scared`. Add `look` (-1..1) for the eyes and `blink: true` for closed eyes.
- Adults stand at `y={1300}` (the default), children at `y={1330}`.

## 3. Episode Layout And Host Contract

```text
projects/<project>/svg_episode/
├── timeline.json    # [{ "id": "s01", "start_sec": 0.0, "duration_sec": 4.2 }, ...]
├── scenes.tsx       # export const SCENES: SvgSceneMap = { s01, s02, ... }
├── scenes/          # one file per scene once there are 6 or more
├── cast/  sets/     # characters and sets drawn for this episode
└── traced/          # optional .svg files from image_to_svg
```

`SvgShortHost` owns fonts, scene timing, word timestamps, audio, captions and `<SafeZones />`. A scene is a function of `SvgSceneProps` (`{ t, dur, frame, fps, globalSec, words, wordTuples }`) and never contains `<Sequence>`, `<Audio>` or captions. `t` restarts at 0 in every scene; pass `globalSec` as the `t` of `Shot` and `Actor` so breathing, rain and clouds run on across cuts.

## 4. Writing A Scene

Read the scene's entry in `scene_plan.metadata.svg_2d`: `set`, `light`, `size`, `cast`, `speaker`.

A `world` scene also goes inside `Shot`: pass a background built from `world/scene/Backdrop` as `set` (a `Place`), and put people, vehicles and cards inside as children, so camera and light cover everything. Example with both kits: `tests/fixtures/world_mix/scenes.tsx`.

```tsx
// scenes.tsx
import React from "react";
import { Easing, interpolate } from "remotion";
import type { SvgSceneMap, SvgSceneProps } from "@svg-kit/host";
import { Actor } from "@svg-kit/tv/Actor";
import type { Character } from "@svg-kit/tv/Actor";
import { Shot } from "@svg-kit/tv/Shot";
import { granny } from "@svg-kit/tv/cast/granny";
import { pupil } from "@svg-kit/tv/cast/pupil";
import { turnAt, walkAt, walkPose } from "@svg-kit/tv/motion";
import { LIVING_GLOWS, LivingRoom, SOFA } from "@svg-kit/tv/sets/LivingRoom";
import { STREET_GLOWS, Street } from "@svg-kit/tv/sets/Street";
import { sitPose } from "@svg-kit/tv/skeleton";
import { mouthAt } from "@svg-kit/tv/talk";
import { shopkeeper } from "./cast/shopkeeper";

const ease = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
const onSofa = (who: Character) => sitPose(who.body, who.rest.front, "front", SOFA.seat / who.body.scale);

// Granny speaks: she is the only one with a mouth. The pupil listens.
const s01: React.FC<SvgSceneProps> = ({ t, dur, globalSec, wordTuples }) => (
  <Shot size="medium" on={{ x: 610, y: 850 }} push={t / dur} light="night-rain" glows={LIVING_GLOWS} t={globalSec} set={LivingRoom}>
    <Actor who={pupil} x={485} y={SOFA.y} view="front" t={globalSec} pose={onSofa(pupil)} face={{ mood: "worried", look: { x: 1, y: -0.3 } }} />
    <Actor who={granny} x={745} y={SOFA.y} view="front" t={globalSec} pose={{ ...onSofa(granny), head: -5 * ease(t, 0, 0.4) }}
      face={{ mood: "happy", look: { x: -1, y: 0.2 }, mouth: mouthAt(t, wordTuples) }} />
  </Shot>
);

// Narration only: nobody gets a mouth. He walks in from the side, then turns to us.
const s02: React.FC<SvgSceneProps> = ({ t, globalSec }) => {
  const walk = walkAt(t, { from: 160, to: 480, start: 0, end: 1.2, stride: 135, body: shopkeeper.body, flip: false });
  const turn = turnAt(t, 1.2, "side", "front"), rest = shopkeeper.rest.front, up = ease(t, 1.5, 1.9);
  return (
    <Shot size="wide" on={{ x: 540, y: 960 }} light="day" glows={STREET_GLOWS} t={globalSec} set={Street}>
      <Actor who={shopkeeper} x={walk.x} {...turn} t={globalSec}
        pose={turn.view === "side" ? walkPose(shopkeeper.rest.side, walk, 0.35) : { handR: { x: rest.handR.x + 40 * up, y: rest.handR.y - 300 * up } }}
        face={{ mood: "happy" }} />
    </Shot>
  );
};

export const SCENES: SvgSceneMap = { s01, s02 };
```

- **View:** side while walking, front while standing and talking. Change it with `turnAt`; spread its result on the `Actor`. Add `flip` to walk left.
- **Walk:** `walkAt` moves the body so that the standing foot never slides; `walkPose` puts it on the skeleton. Never animate `x` by hand.
- **Sit:** `sitPose` with the seat height in character units (`seat px / body.scale`). Go down with `mixPose(rest, sitting, k)`.
- **Reach:** hands and feet are targets in character space (origin between the feet, y down). `toLocal` turns a scene point into one. Hold a prop with `hold={<Cane />}`; it sits in the R hand.
- **Speak:** one speaker per scene. Only the `speaker` gets `mouth: mouthAt(t, wordTuples)`; with `speaker: null` nobody does. When the speaker changes, cut to a new scene.
- **Voice:** the video has one narrator voice and it dubs everyone. Pick the speaker from the story, never by the gender or age of the voice.
- A longer worked episode: `tests/fixtures/tv_station/scenes.tsx`.

## 5. A Character Or Set That Is Not In The Library

Look in [`LIBRARY.md`](LIBRARY.md) first. If it is missing, draw it in the episode, under `svg_episode/cast/` or `svg_episode/sets/`, starting from the closest one:

```tsx
// cast/shopkeeper.tsx
import React from "react";
import type { Character } from "@svg-kit/tv/Actor";
import { youth } from "@svg-kit/tv/cast/youth";
import { Shape, Stroke } from "@svg-kit/tv/ink";

const APRON = "#e9b44c", APRON_SH = "#cf9636";

const Torso: Character["Torso"] = ({ view }) => (
  <>
    <youth.Torso view={view} />
    <Shape d={view === "front" ? "M-62 -540H62L74 -440Q104 -340 104 -232Q0 -212 -104 -232Q-104 -340 -74 -440Z" : "M52 -540L104 -520Q124 -400 116 -232Q70 -216 16 -226Q26 -400 52 -540Z"}
      fill={APRON} shade={APRON_SH} dx={-16} dy={-4} />
    <Stroke w={5} d={view === "front" ? "M-62 -540L-56 -632M62 -540L56 -632" : "M56 -540L34 -636"} />
  </>
);

export const shopkeeper: Character = {
  ...youth, Torso, seed: 5.3,
  arm: { ...youth.arm, fill: "#8d6a9f", shade: "#735584" },
};
```

- Outline `#2b2320` (the default of `Shape`): 5 px on characters, 3.5-4 px on small details and sets. One flat colour and one darker shade, on the lower right. No gradients on characters.
- Adults are about 3 heads tall, children about 2.2. Give each character its own `seed`, or two of them blink together.
- A set is a `Place`: it gets `cam` and `t`, fills the whole 1080x1920 frame and has far, middle and near layers. Copy the closest file in `tv/sets/`.
- **Reusable? Put it in the library once the user has approved the finished episode:**
  - Characters, sets and objects: move the file to `tv/` or `world/`, add its name to the test of that kit (`cast.test.mjs`, `sets.test.mjs` or `world.test.mjs`) and a row to `LIBRARY.md`. An indoor set also goes in `INDOOR` in `sets.test.mjs`, which checks that it does not rain inside.
  - Whole scenes: copy the scene file to `world/scenes/` and add a row to "Approved scenes" in `LIBRARY.md`.
  - A thing that only means something in one story stays in the episode. An episode must never redraw what the library already has.
- `image_to_svg` can trace a reference picture the user supplies into `traced/*.svg`, shown with `<TracedSvg />` or `backdrop_svg`. It is optional. Do not use AI images for characters or backgrounds here.

## 6. Mandatory 3-Gate QA Before Any Full Render

Run `svg_short_renderer` with `mode: "still_sheet"` before `mode: "render"`:

- **Gate 1** (static scan): rejects `@keyframes`, CSS `transition`, SMIL `<animate>`, `setTimeout`/`setInterval`/`requestAnimationFrame`, `Date.now()`, `Math.random()`, `fetch`/`XMLHttpRequest`, and any non-allowlisted remote URL in `.tsx`/`.svg` files.
- **Gate 2**: `npx tsc --noEmit` on the staged episode.
- **Gate 3**: one still per scene with red/amber `SafeZones`, in a labeled contact sheet. It only shows the middle of each scene, so pass `extra_sample_seconds` (seconds of the whole video) for turns, sitting down, touching a prop and talking. **Open it and look:** faces and key action inside x 60-920, y 220-1335 (captions take about 1335-1500), feet on the floor, no loose joints, Vietnamese diacritics intact.

## 7. Hard Rules (no exceptions)

- 100% original characters: own name, silhouette, and palette. Never draw an existing cartoon/anime/game/brand character, logo, or a real person's face/likeness.
- **Real people, single video** (no `brief.metadata.batch`): a real person in a true story is a `Silhouette`, and the scene shows `<IllustrationTag />` (`"minh hoạ"`) after the `Shot`. In an English video use `<IllustrationTag text="illustration" />`. The drawn cast is for fictional characters and unnamed passers-by.
- **Real people, batch video** (`brief.metadata.batch` is set, e.g. `"2027-01"`): draw them as generic people with faces, from `world/person` or `tv/cast`. Never a likeness: do not copy the real person's hairstyle, face or trademark clothes. No logos, no flags, no "minh hoạ" label. A scene about someone who died uses `Silhouette` or `MemorialCard`, and never shows injuries.
- Every number, date, or claim on screen or in narration needs a sourced row in the script's sources table.
- A `"Nếu như"` / "what if" hypothesis is labeled `"GIẢ ĐỊNH"` on screen and in the narration.
- All motion is computed from `t` and `globalSec`; for randomness use Remotion's seeded `random("key")`.

## 8. See Also

- `.agents/skills/svg-video-studio/SKILL.md` — Layer 3: production workflow, sources, true-story framing, drawing characters.
- `.agents/skills/svg-cooking-animation/SKILL.md` — SVG overlay style for cooking reels (`overlay_style="svg"` in `cooking-asmr`).
- Windows PowerShell commands: [`docs/svg-guide.md`](../../docs/svg-guide.md).
