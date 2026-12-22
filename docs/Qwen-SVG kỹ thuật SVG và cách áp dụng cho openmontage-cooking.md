# Qwen-SVG: kỹ thuật SVG và cách áp dụng cho openmontage-cooking

Dec 20, 2026 · @Ferb

## Tóm tắt

Qwen-SVG chỉ là bài báo và demo, chưa có model, code hay license để cắm vào openmontage-cooking. Giá trị thật là bộ kỹ thuật SVG mà bạn tự áp dụng được ngay trong Remotion.

- **Dùng được ngay:** lớp overlay 2D trong `CookingShort916` (tên món, sticker nguyên liệu, mũi tên chỉ bước, chữ viết từng nét, hơi nóng bốc lên).
- **Không đáng làm:** CodeAudio (âm thanh bằng hệ số cosine). Pipeline của bạn đã có BGM + SFX, CodeAudio chất lượng thấp hơn và không có model sinh.
- **Không thay được:** cảnh nấu ăn chân thực từ muse2api và hướng `cartoon3d-composer`.
- Mỗi phần kỹ thuật bên dưới viết độc lập (kỹ thuật, ví dụ, cách làm lại, chỗ dùng) để sau này tách thành từng skill.

## Qwen-SVG là gì và không là gì

Repo `QwenLM/Qwen-SVG` (commit ngày 11/12/2026) chỉ có 3 file: tech report PDF 23 trang, README tiếng Anh và README tiếng Trung.

| Câu hỏi | Trả lời | Nguồn |
| --- | --- | --- |
| Có model / weights? | Không | Repo, PDF |
| Có code sinh SVG, script cài đặt, API? | Không | Repo |
| Có decoder JavaScript cho CodeAudio? | Chỉ mô tả bằng công thức, không phát hành code | PDF mục 3.3 |
| License | Chưa ghi | Repo |
| Dữ liệu huấn luyện, kích thước model, cách train | Không nói | PDF |
| Benchmark, điểm số đánh giá | Không có, chỉ có ví dụ minh hoạ | PDF mục 4 |
| File SVG demo | Có link trong README, nằm trên server Aliyun OSS | README |

- **Ý tưởng chính:** biến ảnh, video, chữ và âm thanh thành **code SVG đọc được, sửa được**, rồi để một LLM sinh code đó như sinh văn bản.
- **4 loại code:** CodeImage (hình), CodeVideo (chuyển động), CodeLanguage (chữ), CodeAudio (âm thanh). Cả 4 nằm chung một file SVG, trình duyệt vẽ hình, JavaScript giải mã tiếng.
- **9 tác vụ được demo:** chữ từ mô tả; ảnh từ mô tả; ảnh từ ảnh chụp; video từ mô tả; video từ ảnh + mô tả; video từ video mẫu; âm thanh từ mô tả; video + âm thanh từ mô tả; video + âm thanh từ ảnh + mô tả.
- **Hệ quả cho bạn:** không “cài Qwen-SVG” được. Bạn lấy các kỹ thuật SVG, rồi cho Claude hoặc model khác viết SVG theo đúng các quy ước này.

**Trang dự án (Case library):** 9 nhóm tác vụ, mỗi nhóm khoảng 8 ví dụ, mỗi ví dụ có prompt, kết quả và toàn bộ mã SVG (hình + âm thanh). Trang có chế độ xem từng lớp: vẽ, đồ nét, lớp, chuyển động, âm thanh, cả clip. Nhân vật phần lớn là nhân vật hoạt hình có bản quyền.

## Skill 1: Hình ảnh bằng code (CodeImage)

Vẽ vật thể bằng path, tô màu chất liệu bằng gradient, nhóm theo từng bộ phận để sau này sửa hoặc cho chuyển động.

**Phong cách trong demo:** tranh vector phẳng kiểu minh hoạ, chuyển từ ảnh chụp sang vector. Có nhiều món ăn: cam bổ đôi, táo, croissant, sushi cá hồi, latte art, trứng hấp hải sản, hành chiên, bí ngô. Ngoài ra có xe, nhà thờ, nội thất, hoa (PDF hình 3, 9, 10).

| Kỹ thuật | Dùng để làm gì | Nguồn |
| --- | --- | --- |
| `<g id="g-...">` + \`data-role="object | part"`+`data-object-id\` | Nhóm theo vật thể / bộ phận, tìm và sửa đúng phần |
| `<path d>` với lệnh `M L H V Q C Z` | Viền vật thể: `Q` bo góc, `C` cong mượt, `L` cạnh thẳng | PDF 3.2, 4.2 |
| Shape cơ bản (`ellipse`, `rect`...) | Đĩa, bát, miệng cốc | PDF 3.1 |
| `<linearGradient>` + `<stop>`, gọi bằng `fill="url(#r-...)"` | Ánh sáng, bóng, chất liệu (nước trà, gỗ, nhựa) | PDF 3.1, hình 3 |
| `stop-opacity` trong gradient | Vật trong suốt: kính, nước, cốc nhựa | PDF hình 3 |
| `clip-path="url(#...)"` | Cắt phần nhìn thấy, ví dụ mặt cắt quả cam | PDF hình 1 |
| `<use href="#...">` + `transform` (translate, rotate, scale) | Vẽ 1 hình mẫu, nhân bản nhiều lần (kẹo, hạt, lá) | PDF 4.3 |
| `fill="none"` + `stroke` | Nét mảnh: dây đàn, sợi rau, hơi nóng | PDF 4.3 |
| `transform="matrix(...)"` | Đặt và co giãn một nhóm vào đúng chỗ | PDF 4.1 |

**Ví dụ (tự viết, cho video nấu ăn):** bát canh có gradient nước dùng và lát hành nhân bản.

```xml
<svg viewBox="0 0 400 300">
  <defs>
    <linearGradient id="r-broth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f3c26b"/>
      <stop offset="1" stop-color="#b5651d"/>
    </linearGradient>
    <ellipse id="r-onion" rx="6" ry="3" fill="#5dbb63"/>
  </defs>
  <g id="g-bowl" data-role="object" data-object-id="soup-bowl">
    <path d="M60 140 Q200 300 340 140 Z" fill="#e8e2d6"/>
    <ellipse cx="200" cy="140" rx="140" ry="28" fill="url(#r-broth)"/>
  </g>
  <g id="g-toppings" data-role="part">
    <use href="#r-onion" transform="translate(170 135) rotate(20)"/>
    <use href="#r-onion" transform="translate(230 145) rotate(-35)"/>
  </g>
</svg>
```

**Cách làm lại:**

1. Prompt cho LLM phải bắt: mỗi vật thể 1 `<g>` có `id` + `data-object-id`, gradient đặt trong `<defs>` tên `r-*`, không dùng `<image>` raster.
2. Kiểm tra bằng cách render ra PNG (Chrome headless hoặc `resvg`) rồi so với mô tả.
3. Giới hạn số path mỗi vật thể để file nhẹ và tiết kiệm token.

**Chỗ dùng trong openmontage-cooking:** sticker nguyên liệu, icon dụng cụ, khung tên món, thumbnail kiểu minh hoạ. Không dùng thay cảnh nấu thật, vì vector đơn giản trông kém hơn ảnh muse2api.

**Bổ sung từ trang dự án:** một ví dụ cảnh 6,6 giây (khung 512×288, 16:9) nặng 22 KB, gồm 122 `path`, 54 `g`, 28 `circle`, 11 `use`, 7 `rect`, 4 `ellipse`, 3 `linearGradient`, 2 `pattern`, 1 `clipPath`.

- Cây cảnh đặt tên theo vật thể và bộ phận: `g-counter`, `g-cup-steam`, `g-chef-head`, `g-chef-eyes`, `g-chef-left-arm`...
- Hình lặp lại (cây, tàu) để trong `<defs>` rồi gọi bằng `<use>`.
- `<pattern>` cho bề mặt lặp (gạch, vải), `clipPath` và `mask` cho khung cửa sổ.
- Ví dụ này không dùng filter, blend mode; giữ đơn giản nên nhẹ và dễ sửa.

## Skill 2: Chuyển động bằng code (CodeVideo)

Giữ nguyên cảnh tĩnh, chỉ gắn thời gian vào từng nhóm `<g>`: di chuyển, xoay, phóng to, đổi tư thế.

**Phong cách trong demo:** hoạt hình vector 2D chuyển động nhẹ, cảnh cố định, camera đứng yên. Ví dụ: xe chạy, thuyền trôi, mưa rơi, cỏ đung đưa, đĩa than xoay, cá bơi, bướm vỗ cánh, nhân vật hoạt hình nâng cốc, nghiêng đầu (PDF hình 4, 11-13, 15-16).

| Kỹ thuật | Dùng để làm gì | Nguồn |
| --- | --- | --- |
| `<animateTransform>` (SMIL) | Di chuyển / xoay / co giãn ngay trong SVG, không cần CSS | README, PDF 3 |
| CSS `@keyframes` + class trên `<g>` | Cách được dùng nhiều nhất trong demo, mỗi bộ phận 1 rule riêng (`kf_wing`, `kf_body`...) | PDF hình 1, 11-13 |
| % keyframe = giây (% × tổng thời lượng) | Đặt đúng mốc thời gian, ghi chú số giây cạnh % | PDF hình 2 |
| Hai mốc chung một giá trị (`75%, 95.8% {...}`) | Giữ tư thế đứng yên một lúc | PDF hình 4 |
| `translate` + `scale` tăng dần | Vật tiến lại gần camera | PDF 4.5 |
| `rotate` quanh điểm tựa: `transform-origin` + `transform-box: view-box` | Nghiêng đầu, vẫy tay, khuấy muỗng | PDF hình 1, 4 |
| `animation-timing-function: steps(1,end)` | Đổi tư thế tức thì (hiện nhóm này, ẩn nhóm kia), kiểu hoạt hình thay hình | PDF 3.1 |
| Keyframe `opacity` | Hiện / ẩn vật hoặc phụ đề theo giây | PDF hình 2 |
| Keyframe `d: path('...')` | Biến dạng chính hình dạng path (morph) | PDF hình 15 |
| Nhiều lớp chạy tốc độ khác nhau | Chiều sâu (parallax): mưa xa / gần, bờ và thuyền | PDF 4.5 |
| `animation: ... linear 1 both` / `forwards` | Chạy 1 lần rồi giữ khung cuối | PDF hình 1, 15 |

**Ví dụ (tự viết):** muỗng khuấy nồi và hơi nóng bốc lên trong 3 giây.

```css
.spoon { animation: kf_stir 3s ease-in-out 1 both;
         transform-origin: 200px 120px; transform-box: view-box; }
@keyframes kf_stir {
  0%   { transform: rotate(0deg) }
  50%  { transform: rotate(25deg) }   /* 1.5 s */
  100% { transform: rotate(0deg) } }
.steam { animation: kf_steam 3s linear 1 both; }
@keyframes kf_steam {
  0%       { transform: translate(0,0);    opacity: 0 }
  20%      { opacity: .8 }                   /* 0.6 s */
  100%     { transform: translate(0,-60px); opacity: 0 } }
```

**Cách làm lại:**

1. Vẽ cảnh tĩnh trước (Skill 1), tách mỗi bộ phận sẽ chuyển động vào 1 `<g>` riêng.
2. Viết kịch bản chuyển động bằng chữ theo giây, rồi đổi ra %.
3. Trong Remotion, không dựa vào CSS tự chạy: dùng `useCurrentFrame()` + `interpolate()` để tính transform theo frame. CSS animation không đồng bộ với khung hình khi Remotion render.

**Chỗ dùng trong openmontage-cooking:** sticker nguyên liệu bay vào, mũi tên chỉ bước nhấp nháy, đồng hồ đếm thời gian nấu, hơi nóng và tia lấp lánh phủ lên video thật.

**Bổ sung từ trang dự án** (ví dụ 6,6 giây có 19 `@keyframes`):

- **Nhóm bọc chuyển động:** vẽ vật trong một `<g>`, đặt animation lên một `<g>` bọc ngoài tên `g-...-motion`. Sửa hình không làm hỏng chuyển động và ngược lại.
- **Khớp tay chân:** class `.joint` với `transform-box: view-box` và `transform-origin` đặt ở vai, khuỷu; tay xoay từng bậc kiểu 0° → -50° → -80°.
- **Mọi animation dùng chung độ dài clip** (vd `6.6s linear 1 both`), mốc tính bằng % của clip. Dễ khớp với timeline Remotion.
- **Vòng lặp nền:** tuyết rơi, tàu chạy, hơi nóng rung nhẹ ở 25/50/75% bằng `translate` tuyến tính suốt clip.
- **Bước đi:** nhóm vị trí dịch theo từng bước, mỗi chân có nhóm chuyển động riêng.
- **Nhép môi, chớp mắt:** vẽ sẵn mắt mở / nhắm, miệng mở / đóng thành các nhóm riêng, bật tắt bằng `opacity` với `steps(1,end)`.
- Cảnh trang chủ còn dùng SMIL `<animate>` và `pathLength`.

## Skill 3: Chữ bằng code (CodeLanguage)

Chữ có hai dạng: `<text>` để sửa nội dung dễ, hoặc `<path>` vẽ từng nét chữ để làm thư pháp và hiệu ứng viết tay.

**Phong cách trong demo:** thơ tiếng Anh dàn trang bằng font serif nghiêng; thơ tiếng Trung font Khải, mỗi dòng một màu; thư pháp Trung Quốc thảo thư, hành thư, viết dọc; chữ Latin nghệ thuật kiểu script, gothic, bút lông (PDF hình 5, 8; README).

| Kỹ thuật | Dùng để làm gì | Nguồn |
| --- | --- | --- |
| `<text x y font-family font-size letter-spacing fill>` | Dàn chữ, đổi nội dung hoặc font mà không vẽ lại | PDF 3.2, hình 5a |
| Mỗi dòng 1 `<text>`, nhóm theo đoạn (`data-paragraph`) | Sửa từng dòng riêng, đổi màu từng đoạn | PDF hình 1 |
| Chữ thành `<path>` (viền glyph, lệnh `M Q Z`) | Thư pháp, logo tên món, chữ không phụ thuộc font máy | PDF 3.2, hình 5b |
| Mỗi ký tự 1 `<g>` với `data-text`, `data-char-index`, `data-glyph-name` | Biết path nào là chữ nào, cho từng chữ xuất hiện lần lượt | PDF 4.1, hình 8 |
| `transform="matrix(s 0 0 -s x y)"` hoặc `scale(1 -1)` | Đổi hệ toạ độ font (trục y đi lên) sang SVG (trục y đi xuống) | PDF hình 8 |
| Path `ink` (viền mực) + path `median` (đường giữa nét, theo thứ tự viết) | Vẽ chữ theo đúng thứ tự nét | README |
| Keyframe `opacity` trên `<g>` chứa `<text>` | Phụ đề hiện đúng giây | PDF hình 2 |

**Ví dụ (tự viết):** hiệu ứng viết tay cho tên món. Bài báo chỉ nói path `median` theo thứ tự nét; cách cho nó “tự viết” bằng `stroke-dashoffset` dưới đây là mình đề xuất.

```xml
<g data-text="Phở" class="title">
  <!-- median: đường giữa nét, vẽ theo thứ tự -->
  <path class="stroke s1" d="M20 80 L20 20 Q60 15 60 45 Q60 70 20 60"
        fill="none" stroke="#3b2a1a" stroke-width="8"
        pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
</g>
<style>
  .s1 { animation: kf_write .8s ease-out 1 forwards; }
  @keyframes kf_write { to { stroke-dashoffset: 0 } }
</style>
```

**Cách làm lại:**

1. Phụ đề và chữ thường: luôn dùng `<text>` (tiếng Việt có dấu hiển thị đúng nếu font hỗ trợ).
2. Tên món kiểu logo: chuyển chữ sang path bằng `opentype.js` hoặc `fonttools`, chọn font có đủ dấu tiếng Việt.
3. Hiệu ứng viết từng nét: cần đường giữa nét. Chữ Hán có sẵn bộ dữ liệu nét mở; chữ Latin có dấu thì dùng font nét đơn (single-line font) hoặc vẽ tay. Bài báo không nói họ lấy dữ liệu nét ở đâu.

**Chỗ dùng trong openmontage-cooking:** phụ đề và nhãn nguyên liệu tiếng Việt / Anh trong chế độ `text_overlay_mode`, tên món mở đầu video tự viết từng nét, định lượng (“200 g thịt bò”) hiện theo bước.

## Skill 4: Âm thanh bằng code (CodeAudio)

Âm thanh được cắt thành các cửa sổ ngắn chồng nhau, mỗi cửa sổ lưu vài hệ số cosine đã lượng tử hoá. Một decoder JavaScript cộng các sóng cosine lại thành tiếng. Đây là ý tưởng mới nhất của bài báo, nhưng ít hữu ích nhất cho bạn.

**Loại âm thanh trong demo:** giọng nói tiếng Anh và Trung (giọng giảng dạy, giọng nhân vật hoạt hình), hiệu ứng âm thanh (cốc chạm, hộp rơi, nhai), nhạc nền hoạt hình, độc tấu sáo trúc và kèn clarinet (PDF hình 14-16).

| Thành phần | Ý nghĩa | Nguồn |
| --- | --- | --- |
| `<audio rate="16000" samples="..." profile="...">` | Thẻ tự định nghĩa, khai báo tần số mẫu và tổng số mẫu | PDF hình 1, 3.3 |
| \`\<g id="audio-speech | audio-sound | audio-music” data-language>\` |
| `<g at="..." gainDb="...">` | Nhóm 16 khung, đặt độ lớn gốc (dB) | PDF 3.3 |
| `<cosine at gainOffsetDb bins="k:q,q,...">` | 1 khung: vị trí thời gian, độ lệch độ lớn, các cụm hệ số bắt đầu từ bin k (tối đa 16 hệ số/cụm) | PDF 3.3 |
| `<band lo hi knots="t:dB ...">` | Năng lượng nhiễu nền của 11 dải tần theo thời gian | PDF 3, 3.3 |
| C-DCT dựa trên MDCT, cửa sổ sine | 16 kHz, cửa sổ 1024 mẫu = 64 ms, bước 512 mẫu = 32 ms, mỗi bin cách nhau 15,6 Hz | PDF 3.3, README |
| Lượng tử q9 | Hệ số nguyên từ -9 đến 9; trọng số = dấu(q) × 10^(gain/20) × (\|q\|/9)² | PDF công thức 3 |
| Overlap-add, bỏ bước đầu, giới hạn đỉnh | Cách decoder ghép lại sóng | PDF 3.3 |

**Con số đáng nhớ:** 107 dòng code tái tạo 73.168 mẫu, khoảng 4,6 giây âm thanh 16 kHz (README). 16 kHz là chất lượng giọng điện thoại, thấp hơn nhiều so với chuẩn 48 kHz stereo của `cooking-asmr`.

**Ví dụ cấu trúc (tự viết, số liệu minh hoạ):**

```xml
<audio rate="16000" samples="32000">
  <g id="audio-sound" data-language="und">
    <g at="0.512s" gainDb="-20">
      <cosine at="0.544s" gainOffsetDb="3" bins="40:5,-3 90:2"/>
    </g>
    <band lo="0" hi="8" knots="0s:-60 0.5s:-35 1s:-60"/>
  </g>
</audio>
```

**Cách làm lại:** decoder không được phát hành. Bạn phải tự viết encoder (MDCT + lượng tử) và decoder theo công thức mục 3.3, và không có model nào sinh ra hệ số này từ mô tả.

**Chỗ dùng trong openmontage-cooking:** không nên dùng. Pipeline đã trộn BGM + SFX ASMR thật ở 48 kHz; ASMR cần chi tiết tần cao (tiếng xèo, giòn) mà 16 kHz cắt mất. Chỉ đáng giữ ý tưởng **tách lớp speech / sound / music có mốc thời gian chung với hình** cho file mô tả timeline.

**Bổ sung từ trang dự án:** file âm thanh nằm trong `<metadata>`, thẻ `<audio>` có namespace riêng, profile `mdct-r16000-h1024-q9` (cửa sổ 128 ms, gấp đôi bản trong PDF), thêm thuộc tính `duration`, `noiseGain`, `peak`. Cấu trúc `<g at gainDb>` + `<cosine at gainOffsetDb bins>` giữ nguyên. Kết luận không đổi: không dùng cho video ASMR 48 kHz.

## Skill 5: Gộp cảnh vào một file và cách viết prompt

Một file SVG chứa cả hình, chuyển động, phụ đề và tiếng, dùng chung một trục thời gian (giây). Ví dụ trong bài: cảnh 4,4 giây, phụ đề hiện từ 1,067 đến 2,633 giây, chuyển động mặt ở 0,83 giây, tiếng khớp theo khung 32 ms (PDF hình 2).

**Cách họ viết prompt (rút từ ví dụ trong PDF):**

- Mô tả dài, như caption chi tiết: bố cục, khung hình, màu, chất liệu, ánh sáng, vị trí từng vật.
- Chuyển động mô tả theo trình tự thời gian, từng câu một mốc (“thuyền tiến vào giữa khung... rồi tiếp tục sang mép phải”).
- Âm thanh mô tả giọng, cảm xúc, ngắt nghỉ, câu thoại trong ngoặc kép.
- Chuyển ảnh / video sang SVG: câu lệnh ngắn kiểu “Convert this image into a detailed and faithful SVG document” kèm ảnh.
- Chữ: nêu rõ nội dung, tên font, màu, căn lề, số dòng, hướng đọc, và “editable” nếu muốn `<text>`.

**Quy ước đặt tên thấy được trong code mẫu:** nhóm `g-*`, gradient / hình mẫu `r-*`, keyframe `kf_*`, thuộc tính `data-role`, `data-object-id`, `data-text`. Nên giữ nguyên quy ước này trong skill của bạn để code dễ đọc và dễ kiểm tra tự động.

**Model, dữ liệu, đánh giá:** PDF không nêu kích thước model, model nền, dữ liệu, cách huấn luyện hay chỉ số đánh giá nào. Chỉ có hình minh hoạ đã chọn lọc, nên không biết tỉ lệ thành công thật.

**Cảnh báo bản quyền:** nhiều demo dùng nhân vật hoạt hình có bản quyền (mèo máy, gia đình da vàng, sao biển...). Không bắt chước phần này cho kênh của bạn; dùng nhân vật và món ăn do bạn tự thiết kế.

**Mẫu prompt trên trang dự án:** mỗi tác vụ có một câu mở đầu cố định, rồi mô tả theo **nhịp thời gian** `[0-1.50 s] ...`.

- Video: câu yêu cầu tạo SVG animation bằng CSS, chi tiết và đúng mô tả.
- Video + âm thanh: yêu cầu xuất SVG video trước, SVG âm thanh mono sau, cách nhau 1 dòng trống; tiếp theo là phần mô tả video và mô tả âm thanh, mỗi phần chia nhịp riêng.
- Âm thanh: yêu cầu tạo tài liệu SVG âm thanh, rồi các nhịp.
- Cách viết: nêu khung hình cố định trước, tả kỹ từng nhân vật, mỗi nhịp ghi rõ hành động và số bước, ghi rõ “mặt to, không bị che”, lặp lại chuyển động nền ở mọi nhịp (tuyết, hơi nóng).

**Mẫu prompt tự viết cho openmontage-cooking:**

```text
Tạo SVG animation bằng CSS, khung 1080x1920, nền trong suốt, dài 5.0 s.
Mỗi vật trong <g id="g-...">, animation đặt trên <g id="g-...-motion">.
Khung hình: cố định, overlay nằm ở 1/3 trên, không che giữa khung.
[0-1.00 s] Tên món "Phở bò" tự viết từng nét, màu nâu đậm.
[1.00-2.50 s] 3 sticker bay vào lần lượt: hành lá, gừng, quế.
[2.50-5.00 s] Hơi nóng bốc lên liên tục, rung nhẹ ở 25/50/75%.
Không dùng ảnh raster, không dùng filter.
```

## Skill 6: Thư viện mẫu prompt theo thể loại

Mọi thể loại dùng chung một khung: phần cố định (định dạng, quy ước, nhân vật, khung hình) rồi các nhịp thời gian `[a-b s]`. Chỉ phần nhân vật và nhịp thay đổi theo thể loại. Nhân vật trong mẫu đều do mình tự đặt, bạn thay bằng nhân vật riêng của kênh.

**Khung chung (giữ nguyên trong mọi skill):**

```text
Tạo SVG animation bằng CSS từ mô tả dưới đây, chi tiết và đúng mô tả.
Định dạng: khung {{1080x1920 | 1920x1080}}, dài {{thời lượng}} s, {{nền màu | nền trong suốt}}.
Quy ước: mỗi vật trong <g id="g-...">, chuyển động đặt trên <g id="g-...-motion">,
  khớp tay chân dùng class .joint (transform-box: view-box), mọi animation dài đúng {{thời lượng}} s,
  mở / nhắm mắt, mở / đóng miệng là các nhóm riêng bật tắt bằng opacity steps(1,end).
Không dùng ảnh raster, không dùng filter, không vẽ nhân vật hay logo có bản quyền.
Nhân vật: {{tên + ngoại hình + trang phục + màu chủ đạo, từng người}}.
Khung hình: {{cố định | lia chậm}}, mặt nhân vật to, không bị che.
Chuyển động nền lặp suốt clip: {{mưa, lá rơi, hơi nóng...}}.
[0-{{t1}} s] {{hành động cụ thể, số bước, hướng}}
[{{t1}}-{{t2}} s] ...
Phụ đề: <text> đặt ở 1/4 dưới, hiện / ẩn đúng nhịp, chữ tiếng Việt có dấu.
```

**1. Kể chuyện (truyện ngụ ngôn tự sáng tác), 9:16, 12 s**

```text
Nhân vật: Cáo Mơ, cáo nhỏ lông cam, khăn quàng xanh lá, mắt to tròn;
  Rùa Bông, rùa già mai nâu có hoa văn vàng, đeo kính tròn.
Khung hình: cố định, bìa rừng lúc hoàng hôn, nền gradient cam sang tím.
Chuyển động nền lặp suốt clip: lá vàng rơi chéo, đom đóm nhấp nháy.
[0-3.00 s] Cáo Mơ chạy từ trái vào giữa trong 4 bước, dừng lại, nhìn quanh.
[3.00-6.00 s] Rùa Bông bò vào từ phải, gật đầu 2 lần. Phụ đề: "Cháu đi đâu vội thế?"
[6.00-9.00 s] Cáo Mơ gãi đầu (tay phải xoay 0° → -60° → 0°), miệng mở đóng 3 lần.
[9.00-12.00 s] Cả hai cùng nhìn lên, mặt trăng hiện dần (opacity 0 → 1).
```

**2. Lịch sử (giải thích sự kiện), 16:9, 15 s**

```text
Nhân vật: người dẫn chuyện Thầy Sử, áo dài nâu, cầm quyển sách, đứng góc trái;
  nhân vật lịch sử vẽ giản lược kiểu tranh khắc gỗ, không vẽ chân dung người thật.
Khung hình: cố định, nền giấy cũ màu be, viền hoa văn.
[0-3.00 s] Tiêu đề "{{tên sự kiện}} – {{năm}}" tự viết từng nét.
[3.00-8.00 s] Bản đồ giản lược hiện ra; mũi tên di chuyển theo đường đi, dùng pathLength + stroke-dashoffset.
[8.00-12.00 s] 3 mốc thời gian hiện lần lượt trên trục ngang, mỗi mốc 1 <text>.
[12.00-15.00 s] Thầy Sử gập sách, phụ đề kết: "{{bài học 1 câu}}".
Kiểm tra: mọi năm, tên, địa danh phải khớp với kịch bản đã duyệt.
```

**3. Hài (skit 2 nhân vật), 9:16, 10 s**

```text
Nhân vật: Tí, cậu bé tóc dựng, áo thun đỏ; Bo, chú chó trắng tai đen to quá cỡ.
Khung hình: cố định, phòng khách, ghế sofa xanh ở giữa.
[0-2.50 s] Tí đặt bánh lên bàn, quay lưng đi (3 bước sang phải).
[2.50-5.00 s] Bo ngó lên từ sau sofa, mắt chuyển trái phải 2 lần.
[5.00-7.00 s] Bánh biến mất (steps(1,end)), Bo ngồi nghiêm, má phồng.
[7.00-10.00 s] Tí quay lại, đứng hình 1 s, mắt to gấp đôi (scale 1 → 2). Phụ đề: "...Bo?"
Nhịp hài: giữ 1 khung đứng yên trước câu chốt, mọi động tác hơi quá đà.
```

**4. Khoa học / “Nếu như” (hợp kênh Ziboo Lab), 9:16, 15 s**

```text
Nhân vật: Ziboo, robot tròn màu xanh ngọc, màn hình mặt hiển thị cảm xúc.
Khung hình: cố định, nền vũ trụ tối, sao nhấp nháy lặp suốt clip.
[0-3.00 s] Câu hỏi lớn: "Nếu Trái Đất ngừng quay?" tự viết từng nét.
[3.00-8.00 s] Trái Đất (vòng tròn + gradient) xoay chậm dần rồi dừng; mũi tên gió quét ngang.
[8.00-12.00 s] 3 hệ quả hiện thành 3 thẻ, mỗi thẻ 1 icon vẽ bằng path + 1 dòng <text>.
[12.00-15.00 s] Ziboo đổi mặt từ ngạc nhiên sang cười (2 nhóm mặt, steps(1,end)).
Kiểm tra: số liệu khoa học lấy từ kịch bản đã kiểm chứng, không để model tự bịa.
```

**5. Phân tích bàn thắng bóng đá (sơ đồ chiến thuật), 9:16, 12 s**

```text
Không vẽ logo CLB, áo đấu thật hay mặt cầu thủ thật; cầu thủ là chấm tròn có số.
Khung hình: sân nhìn từ trên xuống, nửa sân tấn công, nền xanh có vạch trắng.
Đội A: chấm đỏ số 7, 9, 10. Đội B: chấm xám số 2, 4, 5.
[0-3.00 s] Vị trí ban đầu, bóng (chấm trắng nhỏ) ở chân số 10.
[3.00-6.00 s] Số 7 chạy chéo vào trong, mũi tên nét đứt vẽ dần theo đường chạy.
[6.00-9.00 s] Bóng chuyền từ 10 sang 7 theo đường cong; số 4 bị kéo lệch, vùng trống tô vàng mờ.
[9.00-12.00 s] Số 7 sút, bóng vào lưới, chữ "GOAL" phóng to rồi giữ.
```

**6. Giải thích / infographic, 16:9, 10 s**

```text
Khung hình: cố định, nền trắng ngà, bảng màu {{3 màu thương hiệu}}.
[0-2.00 s] Tiêu đề trượt từ trên xuống.
[2.00-7.00 s] Biểu đồ cột mọc lên lần lượt (scaleY 0 → 1, transform-origin ở đáy), số liệu {{a, b, c}} hiện trên đầu cột.
[7.00-10.00 s] Câu kết luận 1 dòng, cột cao nhất nhấp nháy 2 lần.
```

**8. Khoa học giải thích (quy trình, chu trình), 9:16, 15 s**

```text
Nhân vật: Ziboo, robot tròn xanh ngọc, đứng góc dưới trái, tay cầm que chỉ.
Khung hình: cố định, nền xanh đậm có lưới ô mờ.
[0-2.50 s] Tiêu đề "{{hiện tượng}} hoạt động thế nào?" trượt vào.
[2.50-9.00 s] Sơ đồ {{3-4}} bước xếp vòng tròn; mỗi bước 1 icon path + 1 nhãn <text>,
  hiện lần lượt mỗi 1.5 s; mũi tên cong nối các bước tự vẽ bằng stroke-dashoffset.
[9.00-12.00 s] Hạt nhỏ (circle) chạy dọc vòng chu trình 1 vòng để thể hiện dòng chảy.
[12.00-15.00 s] Ziboo chỉ que vào bước quan trọng nhất, bước đó phóng to 1.2 lần.
Kiểm tra: tên bước và số liệu lấy từ kịch bản đã kiểm chứng.
```

**9. Demo AI (mô phỏng giao diện chat / công cụ), 9:16, 12 s**

```text
Không vẽ logo hay giao diện thật của sản phẩm nào; dùng cửa sổ chat chung chung tên "{{tên kênh}} AI".
Khung hình: cố định, khung điện thoại bo góc ở giữa, nền gradient tím sang xanh.
[0-3.00 s] Ô nhập hiện chữ "{{câu lệnh}}" từng ký tự (mỗi ký tự 1 <tspan>, opacity steps(1,end)),
  con trỏ nhấp nháy.
[3.00-4.50 s] Nút gửi nhún xuống (scale 1 → 0.9 → 1), 3 chấm "đang nghĩ" nhảy lần lượt.
[4.50-9.00 s] Bong bóng trả lời mở ra từ trái, {{3}} dòng kết quả hiện lần lượt.
[9.00-12.00 s] Thẻ "Trước / Sau" trượt vào so sánh thời gian làm tay với dùng AI: {{số liệu}}.
Kiểm tra: kết quả hiển thị phải là kết quả thật bạn đã chạy, không bịa.
```

**10. Công nghệ mới (giới thiệu thiết bị / tính năng), 16:9 hoặc 9:16, 12 s**

```text
Không vẽ logo hay kiểu dáng nhận ra được của hãng thật; thiết bị vẽ giản lược, đặt tên chung ("chip mới", "kính thông minh").
Khung hình: cố định, nền đen, ánh sáng gradient xanh dương chiếu từ trên.
[0-3.00 s] Thiết bị hiện dần từ bóng tối (opacity 0 → 1), xoay nhẹ -10° → 0°.
[3.00-7.00 s] Tách lớp: vỏ, mạch, pin trượt ra 3 hướng (exploded view), mỗi lớp 1 đường chỉ + nhãn.
[7.00-10.00 s] 3 thông số chính hiện dạng số đếm lên ({{giá trị}}), mỗi thông số 1 <text>.
[10.00-12.00 s] Các lớp ghép lại, chữ "{{ngày ra mắt / kết luận}}" hiện dưới.
Kiểm tra: thông số lấy từ nguồn chính thức, ghi nguồn trong mô tả video.
```

**7. Nấu ăn:** dùng mẫu ở Skill 5.

**Khi đóng gói thành skill:**

- Khung chung thành 1 file cố định; mỗi thể loại 1 file chỉ chứa nhân vật mẫu, khung hình và nhịp mẫu.
- Biến đặt trong `{{...}}` để agent điền từ kịch bản.
- Quy tắc nhịp: 1 nhịp 1–3 s, mỗi nhịp 1 hành động chính, ghi rõ số bước, hướng, góc xoay.
- Bước kiểm tra sau khi sinh: render PNG ở 3 mốc thời gian, đếm số `@keyframes` bằng số vật chuyển động, tìm `<image>` hoặc `filter` thì báo lỗi.
- Âm thanh làm ngoài SVG (TTS, BGM, SFX), chỉ dùng mốc thời gian của nhịp để khớp.

## Áp dụng vào openmontage-cooking

Chỗ hợp nhất là lớp overlay Remotion `CookingShort916`: SVG vẽ trên nền video muse2api, không thay nền.

**Kiến trúc hiện tại (theo phiên Claude Code “Phase 2 Architecture Design”, mình chưa mở được repo để kiểm lại):**

- Pipeline `cooking-asmr`: video dọc 1080×1920, 30 fps, âm thanh 48 kHz stereo, không TTS.
- Hình / video sinh bằng muse2api, FFmpeg chuẩn hoá timeline, trộn BGM + SFX có sidechain ducking.
- Overlay chữ qua Remotion `CookingShort916`, chế độ `text_overlay_mode` = vi / en / none, chốt ở stage brief.
- Có tool `remotion_overlay.py`, `remotion_caption_burn.py`. HyperFrames (HTML/CSS/GSAP, có “SVG character rigs”) đang hoãn cho pipeline này.
- `cooking-asmr.yaml` đặt `extensions.custom_tools: false`.
- Đang thiết kế thêm `cartoon3d-composer/` riêng, GPU 6 GB VRAM.

| Kỹ thuật | Đặt ở đâu | Ví dụ cụ thể | Ưu tiên |
| --- | --- | --- | --- |
| Skill 3 `<text>` + opacity theo giây | `CookingShort916`, chế độ vi / en | Nhãn nguyên liệu, định lượng, bước 1-2-3 | Cao |
| Skill 3 viết từng nét | Scene mở đầu / kết trong Remotion | Tên món tự viết trong 1 giây đầu (hook) | Cao |
| Skill 1 + Skill 2 sticker | Component Remotion nhận SVG làm props | Tỏi, ớt, muối bay vào khi nhắc tới | Trung bình |
| Skill 2 hơi nóng, lấp lánh, mũi tên | Overlay trên clip thật | Hơi bốc trên bát phở, mũi tên chỉ lửa | Trung bình |
| Skill 1 minh hoạ | Thumbnail 9:16 | Món ăn vector + tên món | Thấp |
| Skill 5 mốc thời gian chung | File mô tả overlay (JSON) giữa script và render | Mỗi overlay có `start`, `end`, `layer` | Trung bình |
| Skill 1 + 2 nhân vật 2D | HyperFrames (nếu bật lại) hoặc hướng `hybrid-2d` | Đầu bếp hoạt hình gật đầu | Chờ quyết định 3D |
| Skill 4 CodeAudio | Không dùng | — | Bỏ |

**Không hợp:**

- Thay cảnh nấu thật bằng SVG: trông phẳng và giả, mất cảm giác ASMR.
- Thay `cartoon3d-composer`: SVG là 2D, không có ánh sáng 3D.
- CSS animation tự chạy trong Remotion: phải tính theo frame, nếu không sẽ lệch thời gian khi render.

**Lợi ích phụ:** SVG nhẹ, render bằng CPU, không ăn vào 6 GB VRAM. Claude tự viết được SVG theo quy ước ở trên, nên không cần chờ Qwen phát hành model.

## Bước tiếp theo và rủi ro

Bắt đầu bằng một thử nghiệm nhỏ: 1 overlay chữ tự viết tên món trong `CookingShort916`, trước khi đóng gói bất kỳ skill nào.

**Các bước đề xuất:**

1. Thử nghiệm 5 giây: tên món viết từng nét + 3 nhãn nguyên liệu `<text>`, tính theo `useCurrentFrame()`, render 1080×1920. Đo thời gian render và kiểm tra dấu tiếng Việt.
2. Chốt quy ước SVG cho dự án: `g-*`, `r-*`, `kf_*`, `data-object-id`, viết vào 1 file hướng dẫn.
3. Đóng gói thành skill theo thứ tự giá trị: Skill 3 (chữ) → Skill 2 (chuyển động overlay) → Skill 1 (sticker, thumbnail) → Skill 5 (timeline chung). Skill 4 bỏ.
4. Mỗi skill cần: quy ước đặt tên, khung prompt, 1-2 ví dụ mẫu tự vẽ, bước kiểm tra (render PNG, kiểm số path, kiểm không có `<image>` raster).
5. Nếu thêm tool mới vào `cooking-asmr`, phải lật cờ `custom_tools` và qua các contract test của repo. Component Remotion mới thì không cần.
6. Theo dõi repo Qwen-SVG: nếu họ phát hành model hoặc decoder kèm license, đánh giá lại.

| Rủi ro | Mức | Cách xử lý |
| --- | --- | --- |
| Không có license, không có code | Cao | Chỉ học kỹ thuật SVG (chuẩn mở), không chép file demo |
| Nhân vật có bản quyền trong demo | Cao | Tự thiết kế nhân vật và hình món ăn |
| CSS animation lệch khung khi Remotion render | Trung bình | Dùng `interpolate()` theo frame |
| LLM sinh SVG lỗi hoặc xấu | Trung bình | Render PNG kiểm tra tự động, giới hạn độ phức tạp |
| Font thiếu dấu tiếng Việt | Trung bình | Chọn font hỗ trợ đầy đủ, test chuỗi “ẤỌuươĐỹ” |
| Overlay che món ăn | Thấp | Đặt vùng an toàn 9:16, tránh giữa khung |
| Không biết tỉ lệ thành công thật của Qwen-SVG | Thấp | Không phụ thuộc vào model của họ |

## Nguồn

**Đã đọc đủ:**

- [Repo QwenLM/Qwen-SVG](https://github.com/QwenLM/Qwen-SVG): 3 file, commit 11/12/2026.
- README tiếng Anh trong repo (toàn bộ).
- `Qwen-SVG-tech-report.pdf` trong repo: cả 23 trang, trừ danh sách tài liệu tham khảo.
- Phiên Claude Code “Phase 2 Architecture Design — openmontage-cooking” của bạn, để lấy kiến trúc pipeline.

**Chưa đọc được:**

- Trang blog Qwen-SVG trên qwen.ai: đã đọc qua Chrome của bạn (trang này nhúng trang dự án Qwen-SVG, phần Home, Demos, Case library). Số liệu ví dụ 6,6 giây lấy từ Case library.
- Các file SVG demo (trà, hoa tử đinh hương, bướm, thơ Xuân Hiểu, âm thanh): link trong README nằm trên server Aliyun, môi trường của mình không tải được. Kỹ thuật phần trên lấy từ đoạn code trích trong PDF, nên có thể còn thuộc tính SVG khác (filter, mask...) trong file gốc mà PDF không nhắc.
- README tiếng Trung: đã đối chiếu, cùng nội dung với bản tiếng Anh, không có kỹ thuật mới.
- Repo OpenMontage của bạn: chưa mở, kiến trúc lấy từ phiên Claude Code nói trên.
