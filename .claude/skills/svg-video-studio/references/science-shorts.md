# Script template and sources table

For any video that states facts. The kit has no planets, counters, arrows or graphs: if an episode needs
a science picture, draw it for that episode, and tell the human so before starting.

Hook in the first 1-2 s, one idea per scene, numbers appear exactly when the voice says them (take the
times from `words.json`). A "what if" idea is labelled "GIẢ ĐỊNH" on screen and in the voice-over.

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
- C2: số 1.670 km/h, nhãn "Xích đạo"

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
