---
name: svg-cooking-animation
description: Dùng khi cần tạo SVG động (tên món tự viết, sticker nguyên liệu, hơi nóng, nhân vật đơn giản chớp mắt, nhép miệng, cử động tay) làm lớp phủ cho video nấu ăn openmontage-cooking hoặc render bằng Remotion.
---

# SVG động cho video nấu ăn

Tạo lớp phủ 2D bằng SVG: chữ, sticker, hiệu ứng và nhân vật đơn giản. Kỹ thuật học từ Qwen-SVG, nhưng tự viết lại toàn bộ code.

## Khi nào dùng
- Dùng: tên món, sticker nguyên liệu, mũi tên chỉ bước, hơi nóng, nhân vật mascot 2D, lớp phủ trong `CookingShort916`
- Không dùng: thay cảnh 3D (`cartoon3d-composer`), tạo âm thanh (dùng BGM/SFX sẵn có)

## Đầu vào cần có trước khi làm
1. Tên món và danh sách nguyên liệu (tối đa 5 sticker)
2. Thời lượng cảnh (giây) và fps (mặc định 30)
3. Khung hình: 9:16 → `viewBox="0 0 1080 1920"`
4. Có nhân vật không, nhân vật nói câu gì (nếu nhép miệng theo giọng)
Thiếu thông tin nào thì hỏi lại, không tự bịa.

## Bước 1: Viết kịch bản theo mốc giây
Luôn viết timeline trước khi viết code:
```
0.0–1.2s  Tên món tự viết từng nét ở trên cùng
1.2–1.5s  Tên món đổ màu
1.5–2.5s  Sticker nguyên liệu bật ra lần lượt, cách nhau 0.3s
0.0–hết   Hơi nóng bốc lên, lặp mỗi 3s
0.0–hết   Nhân vật chớp mắt mỗi 4s, đảo xẻng chu kỳ 1.6s
```

## Bước 2: Cấu trúc file SVG
- Thứ tự layer từ dưới lên: nền (nếu có) → đạo cụ (chảo) → hiệu ứng (hơi nóng) → nhân vật → chữ → sticker
- Mỗi bộ phận là một `<g id="...">` đặt tên rõ: `chef`, `chef-eyes`, `chef-mouth-open`, `chef-mouth-closed`, `chef-arm-right`, `pan`, `steam`, `title`, `sticker-1`...
- Khớp xoay đặt đúng điểm vai, cổ, khuỷu (ghi tọa độ khớp vào comment hoặc hằng số)
- Chỉ dùng shape cơ bản + `<path>`, màu phẳng, hạn chế gradient
- Font chữ phải hỗ trợ tiếng Việt có dấu (ví dụ Be Vietnam Pro)

## Bước 3: Kỹ thuật chuẩn

**Chữ tự viết từng nét**
```svg
<text id="title" stroke="#E8590C" stroke-width="2" fill="#E8590C"
      stroke-dasharray="1200" stroke-dashoffset="1200">Trứng ốp la</text>
```
Chạy `stroke-dashoffset` từ 1200 về 0, rồi tăng `fill-opacity` 0 → 1. Muốn chính xác thì đổi chữ sang `<path>` (opentype.js) và lấy `getTotalLength()`.

**Hơi nóng**: 3 `<path>` lượn sóng `stroke-linecap="round"`, dịch lên 35px và mờ dần, lệch pha 1s.

**Sticker bật ra**: nhóm `<g>` scale 0 → 1.15 → 1, mỗi sticker trễ 0.3s.

**Nhân vật**
- Chớp mắt: `scaleY` mắt 1 → 0.1 → 1 trong ~3 frame, lặp mỗi 4s
- Nhép miệng: 2 nhóm miệng khép/mở, đổi qua lại (hiện một, ẩn một)
- Cử động tay: xoay cả nhóm cánh tay quanh điểm vai, biên độ -12° đến 14°

Xem file mẫu trong `examples/` (bản CSS animation để xem nhanh trên trình duyệt).

## Bước 4: Đưa vào Remotion (bắt buộc)
KHÔNG dùng CSS `@keyframes` hay `<animate>` khi render: chúng chạy theo đồng hồ thật nên bị lệch frame. Mọi chuyển động phải tính từ `useCurrentFrame()`.

```tsx
import {useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';

export const CookingOverlay: React.FC<{title: string; items: string[]}> = ({title, items}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

  const dash = interpolate(frame, [0, 1.2 * fps], [1200, 0], clamp);
  const fillOpacity = interpolate(frame, [1.2 * fps, 1.5 * fps], [0, 1], clamp);

  const blink = frame % (4 * fps) < 3 ? 0.1 : 1;
  const mouthOpen = Math.floor(frame / (0.25 * fps)) % 2 === 0;
  const arm = interpolate(Math.sin((frame / fps) * (2 * Math.PI / 1.6)), [-1, 1], [-12, 14]);

  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <text x={540} y={260} textAnchor="middle" fontSize={96}
            stroke="#E8590C" strokeWidth={2} fill="#E8590C"
            strokeDasharray={1200} strokeDashoffset={dash} fillOpacity={fillOpacity}>
        {title}
      </text>
      {/* nhân vật: dùng blink, mouthOpen, arm (transform={`rotate(${arm} vaiX vaiY)`}) */}
      {items.map((it, i) => {
        const s = spring({frame: frame - 1.5 * fps - i * 0.3 * fps, fps, config: {damping: 10}});
        return <g key={it} transform={`translate(${240 + i * 300} 1700) scale(${s})`}>{/* sticker */}</g>;
      })}
    </svg>
  );
};
```
Nhép miệng theo giọng đọc: dùng `useAudioData` + `visualizeAudio` của `@remotion/media-utils`, mở miệng khi biên độ vượt ngưỡng.

## Trong repo OpenMontage
- Các khối dựng sẵn nằm ở `remotion-composer/src/svg/cooking.tsx`: `WriteOnTitle` (tên món tự viết), `Steam` (hơi nóng), `StepBadge`, `DrawnCheck`, `DrawnUnderline`
- Composition hoàn chỉnh: `CookingShort916Svg` (props giống `CookingShort916`, thêm `dishTitle`, `steam`, `guides`)
- Trong pipeline: gọi `remotion_overlay` với `overlay_style="svg"` (mặc định vẫn là `"card"`)
- Hướng dẫn chi tiết và lệnh PowerShell: `docs/svg-guide.md`

## Bước 5: Kiểm tra trước khi giao
- [ ] Mở SVG trên trình duyệt: không lỗi XML, không phần tử nào tràn khỏi viewBox
- [ ] Chữ tiếng Việt hiển thị đủ dấu
- [ ] Render thử 3 frame (đầu, giữa, cuối) bằng `npx remotion still` và xem ảnh
- [ ] Khớp xoay đúng chỗ, tay không rời khỏi người
- [ ] Lớp phủ không che món ăn ở giữa khung hình

## Luật bắt buộc
- Chỉ dùng nhân vật tự tạo. Không vẽ nhân vật, logo hay thiết kế có bản quyền
- Không copy nguyên code SVG demo của Qwen (repo chưa có license); chỉ học kỹ thuật rồi viết lại
- Số liệu (calo, nhiệt độ, thời gian nấu) phải lấy từ kịch bản đã kiểm chứng, không tự điền
