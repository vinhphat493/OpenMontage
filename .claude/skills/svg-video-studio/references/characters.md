# Original 2D characters with the rig

The rig (`src/kit/rig.tsx`) is the same for every character; a character is a `CharacterDesign`
(head, torso, optional foot, colours, body proportions). Reference builds: "Mít vs Xoài" (18 s chibi
fight), "Miếu Bông" (walk, pull a bell rope, clasp hands, voice line), "Tiệm bánh Tí và Na" (walk,
set down a box, open a lid, point, grab a slice, three short lines).

## 1. Design an original character (before any code)

Write a design sheet in `timeline.md`:
- Name (new, not from any show), age feel, personality in one line.
- Silhouette hook: one hair shape + one clothing item + one accessory that read at thumbnail size
  (e.g. bob with leaf clip; buzz cut + striped tee + overalls; two braids + yellow tee).
- Palette: skin, skinDark, top, topDark, bottom, bottomDark, shoe, shoeDark, hair, hairDark, accent.
  Two characters on screen must contrast (warm vs cool tops).
- Setting: local and generic (village shrine, alley bakery, dojo yard), no branded places.

If the brief references an existing character, show, studio style or "make it look like X":
keep only the generic beat ("two kids share a pizza", "rival fighters trade punches"), design a
different cast/setting as above, and tell the human: "Mình làm nhân vật mới tên <A>, <B> thay cho
<X> vì không dùng nhân vật có bản quyền." Do not draw X, a recolour of X, or X's signature features.

## 2. Build it

Copy `src/demos/characters.tsx` (Bé Hạt) and change:
- `Head`: back hair, ear, face circle (r ≈ `body.headR`), front hair, accessory, then shared parts
  `Blush`, `Eye` x2, `Brows`, nose, `MouthShape`. Face x shifts with `fs.turn` (`fx = 12 - 18*turn`).
  Add a little time-based hair sway so the head never freezes.
- `Torso`: drawn in hip coordinates; hip at (0,0), shoulders at y = `body.shY` (≈ -86 for kids).
  Draw the waistband/skirt first, then the shirt, collar, print.
- `sleeve` (px, 0 = long sleeves), `legs` ('shorts' | 'pants' | 'skirt'), optional `Foot`
  (sole near y = `body.sh + 12` in shin coordinates).
- `body`: `KID_BODY` or `ADULT_BODY`, then tweak per character (an elderly character: longer torso,
  slight forward `lean`, smaller steps).

## 3. Pose it

Angles: 0 = limb straight down, 90 = forward, 180 = up. `e` bends the elbow forward, `k` bends the
knee backward. `lean` tilts the torso, `rot` rotates the whole body (falls, flips), `lift` raises it
(jumps). `rootY` snaps the lowest point (feet, head or back) to `GROUND`, so sitting/lying never floats.

Three ways to drive a pose, combine freely in one `xxxAt(t)` function per character:

```ts
// a) procedural walk: 3 steps from x=160 to 470 between 0 and 1.3 s (legs, bounce, arm swing)
let p: Pose = {...REST, ...walk(t, 0, 1.3, 160, 470, 3)};

// b) keyframes for action (only list what changes; easing per segment; face switches at keys)
const KEYS = resolve([
  {t: 0,   x: 300, aF: 50, eF: 115, face: {eyes: 'open', mouth: 'flat'}},
  {t: 2.6, aF: 92, eF: 0, lean: 12, ease: 'out', face: {brows: 1}},   // punch
  {t: 3.0, aF: 50, eF: 115, lean: 6},
]);
const {pose, face} = poseAt(KEYS, t);

// c) IK: put a hand exactly on something (rope, box edge, other hand, own chest)
p = reach(b, p, true, ropeEnd(t));                       // front hand to a screen point
p = reach(b, p, false, chestPoint(b, p, 40, -40));       // back hand clasped in front of the chest
```

- Waves/gestures with kid proportions: the arm reaches only ~104 px. Wave beside the head
  (`chestPoint(b, p, 108 ± 12, -132)`), never above it, or the hand covers the face.
- Facing left: `flip` on `Character`, and pass `flip=true` to `armIK/reach/chestPoint/handAt`.
- Props held in hands: draw them in the `mid` slot (between body and front arm) at `handAt(...)`.
  Props on the table and machinery (lid hinge, bell swing, rope) are their own functions of `t` with
  damped springs, e.g. `amp * Math.exp(-u * 0.9) * Math.sin(u * 5.1)` after release.
- Face states: `eyes` open/closed/smile/wide/hurt/dizzy, `mouth` closed/smile/small/wide/o/grin/flat/wavy,
  `look`/`lookY` (-1..1) move pupils, `brows` -1 worried .. 1 angry. Blink is automatic (~every 3 s);
  give each character a different `blinkOffset`.
- Lip sync: `mouthFromWords(t, voiceStart, words)` with syllable `[start, end]` pairs relative to
  the clip start. Get them from the aligned `faster-whisper` word timestamps (each word ≈ one or more syllables; make
  each window ~0.15-0.3 s around the peak). Without audio, `mouthFromSyllables`.
- Speed effects: `Smear pts={trail(tt => handAt(b, poseAt(tt), true), t, fps)}` only shows when
  the hand moves > `minSpeed` px/frame. Add `ImpactWord`, `Burst`, `Dust`, `shakeAt` on hits/landings.
- Camera: wrap the scene in `translate(cx cy) scale(k) translate(-cx -cy)` so characters read big on
  a phone (k 1.28-1.45 worked). Floor screen y = `CAM.y + (GROUND - CAM.y) * k`: keep it <= 1500.
- Draw order matters: back leg, back arm, front leg, torso, head, `mid` props, front arm. The other
  character goes before/after depending on who is in front at that moment.

## 4. Check (stills at every contact moment)

Look for: hand actually on the object, feet on the floor, no limb through the face, no clipping at
frame edges, both characters fully inside x 60-920 for key action, expressions readable at phone
size, speech subtitle not covering heads. Known stiff spots to improve when time allows: shoulder
sleeve can read as a blob, run cycles need >3 keyframes, rigid whole-body rotation on falls
(add knee/arm follow-through), generic mouth shapes when there is no voice to sync.
