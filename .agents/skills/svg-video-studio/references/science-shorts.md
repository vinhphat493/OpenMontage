# Science / "what if" Shorts

Reference build: "Nếu Trái Đất ngừng quay?" (57.5 s, 6 scenes, voice + ducked music). Its pattern:

| Scene | Seconds | Job | Kit pieces |
|---|---|---|---|
| C1 hook | 0-7 | ask the question, flag it as hypothesis | `WhatIfTitle`, `Pill "GIẢ ĐỊNH"`, `Planet` spinning then stopping (`spinPos` with stopA/stopB) |
| C2 baseline fact | 7-17 | the real number that makes it matter | `Callout`, `CountUp 1.670 km/h`, objects riding along (rotate group around centre) |
| C3 consequence A | 17-28 | sudden version | `FlowArrow` wind lines, screen shake, `CountUp`, `ScaleBar` vs record |
| C4 consequence B | 28-39 | slow version, cite the study | colour shift by `interpolate`, `Callout`, small "Mô phỏng: <author> · minh hoạ" line |
| C5 twist | 39-47 | strangest effect | day/night halves, `Highlight` around the habitable band |
| C6 outro | 47-57 | reassure with the real fact + follow CTA | `CountUp +1,7 ms`, `Pill "Theo dõi <kênh>"` |

Hook in the first 1-2 s, one idea per scene, numbers appear exactly when the voice says them
(start times from `timings.json` captions).

## script.md template

```markdown
# <Channel> — "<Title?>" (Shorts 9:16, ~60s)
Giọng đọc: <voice name> (<model>), 1 take, <cost> credits (approved by <human> on <date>)

## Lời đọc theo cảnh
**C1 · <name> (~0–6s)**
<spoken text, numbers spelled out: "khoảng một nghìn sáu trăm bảy mươi ki lô mét một giờ">
...

## Chữ trên hình
- C1: "<title>" + nhãn "GIẢ ĐỊNH"
- C2: CountUp 1.670 km/h, nhãn "Xích đạo"

## Nguồn (đã đọc ngày <dd/mm/yyyy>)
| Con số / ý | Giá trị | Nguồn |
|---|---|---|
| <claim> | <value used, with unit> | <publisher, "title" URL> |
| <derived ratio> | 1.600 / 408 ≈ 3,9 (tự tính) | từ 2 dòng trên |

Ghi chú: kịch bản là giả định khoa học, không phải dự báo. Hình là minh hoạ, không đúng tỉ lệ.
```

Rules for the sources table:
- Prefer primary/official sources (NASA, NOAA, WMO, USGS, peer-reviewed papers, university pages),
  then reputable science media (Scientific American, Live Science, Space.com, Smithsonian).
- Read the page yourself; record the date read. If two sources disagree, use the more conservative
  value, say "khoảng", and note both.
- Derived numbers (ratios, conversions) are allowed only with the arithmetic shown.
- If you cannot open a source, do not use its number. Ask the human or drop the claim.

## Component notes

- `CountUp`: pass the exact sourced value; `decimals` for 1,7; `prefix="> "` for "vượt".
- `ScaleBar`: length = value/max of `maxLen`. If the ratio is extreme (1 : 1,000,000), use a log
  scale and write "thang log" on screen.
- `Planet`: give every instance a unique `id` (clipPath/gradient ids are global). `spin` is a pixel
  offset; `spinPos(t, v, stopA, stopB)` decelerates smoothly to a stop.
- `Orbit`: `periodSec` is animation time. Real periods need a "minh hoạ" label.
- Colour changes over time: interpolate RGB channels (see the C4 ocean in the reference build).
- `Frame/Layer` fades each scene in/out over 0.25 s so cuts are soft.

## Scene structure

```tsx
const SCENES: Record<string, React.FC> = {hook: Hook, speed: Speed /* ... */};
{timings.scenes.map((s) => {
  const from = Math.round(s.start * fps);
  return <Sequence key={s.id} from={from} durationInFrames={Math.round(s.end * fps) - from}><Comp /></Sequence>;
})}
```
Inside a `Sequence`, `useSec().t` restarts at 0, so scene code uses local seconds.
