# Drawing a new character or set

Look in the library first (`skills/svg-2d/SKILL.md`, section 2). This file is for what it lacks. That
skill also has a full example of a character made from an existing one.

## 1. Design sheet (before any code)

Write it in `timeline.md`:
- Name (new, not from any show), age feel, personality in one line.
- Silhouette hook: one hair shape + one clothing item + one accessory that read at thumbnail size.
- Palette: skin, hair, top, bottom, shoes, each with one darker shade. Two characters who share the
  screen must contrast, with each other and with the set.
- Setting: local and generic (village shrine, alley bakery, school yard), no branded places.

If the brief references an existing character, show, studio style or "make it look like X":
keep only the generic beat ("two kids share a pizza"), design a different cast and setting as above,
and tell the human: "Mình làm nhân vật mới tên <A>, <B> thay cho <X> vì không dùng nhân vật có bản
quyền." Do not draw X, a recolour of X, or X's signature features.

## 2. The look

- Outline `#2b2320`, 5 px on characters, 3.5-4 px on small details and in sets.
- One flat colour and one darker shade, on the lower right. `Shape` does both (`fill`, `shade`, `dx`, `dy`).
  No gradients on characters.
- Adults are about 3 heads tall, children about 2.2. Hair covers the top of the skull and has one light
  streak. Faces use the shared `Eyes`, `Brows`, `Cheeks`, `Mouth`, so all 7 moods work at once.

## 3. The fields of a `Character` (`@svg-kit/tv/Actor`)

| Field | What it is |
|---|---|
| `body` | joint positions and limb lengths, plus `scale` |
| `rest` | resting pose from the `front` and from the `side`: hands and feet as points |
| `seed` | keeps blinking and breathing out of step; unique per character |
| `Head` | gets `view`, `face`, `t`, `tilt`; `tilt` lets the hair lag behind |
| `Torso` | the clothes, for both views |
| `Over` | optional, worn over head and body, such as a scarf |
| `Foot`, `Hand` | drawn around the ankle and the palm; `shoe()` and `Palm` in `cast/parts` fit most people |
| `arm`, `leg` | fill, shade and width of the limbs at both ends |
| `lap` | optional, what covers the knees when sitting, if not the trousers |

Coordinates: the origin is on the floor between the feet, y goes down, so a head is at about y -760. From
the side a character faces right; `flip` on the `Actor` turns it left. L and R are screen sides from the
front; from the side L is the far limb and R the near one.

Copy the closest file in `remotion-composer/src/svg/tv/cast/`, or spread one and replace a part.

## 4. Putting a hand on something

A hand is a target in character space; the elbow follows by itself. Turn a scene point into one with
`toLocal` (`@svg-kit/tv/skeleton`):

```ts
const handR = toLocal({ x: 640, y: 900 }, { x: 480, y: 1300, scale: youth.body.scale, flip: false });
// <Actor who={youth} x={480} view="front" pose={{ handR }} ... />
```

- Out of reach, the arm just stretches straight and stops short: move the character closer.
- Move the target with `interpolate` and an easing; add a small drop before a lift and a small overshoot
  after it, so the arm has weight.
- What is carried goes in `hold` (R hand). What is only touched is drawn in the scene.

## 5. A new set

A set is a `Place` (`@svg-kit/tv/Shot`): a component that gets `cam` and `t` and fills 1080x1920. Copy the
closest file in `tv/sets/`.
- At least three depths: far (sky or wall), middle (houses, furniture), near (ground, something in front).
  Shift the far ones with `slide(cam, depth)` from `sets/scenery`.
- The floor's far edge is at y 1215 and people stand at 1300 (children 1330).
- Something small always moves: leaves, clouds, a clock, steam. Compute it from `t`.
- An indoor set gets `indoor = true` and shows the weather through its window.
- Export the light spots (lamps, windows) as a `Glow[]` for `sunset` and `night-rain`.
- No brand names or real shop signs.

## 6. Check

Render stills of the character standing, sitting and mid-step from both sides, in every mood, and of the
set in all three lights. Look for: a head that does not meet the neck, gaps at shoulders, hips and wrists,
feet off the floor, hands through the face, clothes that vanish against the set.
