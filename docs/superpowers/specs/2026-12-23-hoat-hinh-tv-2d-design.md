# Thiết kế: Bộ hoạt hình TV 2D (`tv`), thay bộ 2D cũ của `svg-2d`

- **Ngày:** 2026-12-23
- **Trạng thái:** Đã duyệt (2026-12-23)
- **Cỡ việc:** Dự án, chia 3 mốc. Mốc nào cũng có hình hoặc video để xem.
- **Ảnh mẫu đã được người dùng duyệt nét vẽ:** [ban ngày và nắng chiều](2026-12-23-hoat-hinh-tv-2d-mau-ngay-chieu.jpg), [đêm mưa](2026-12-23-hoat-hinh-tv-2d-mau-dem.jpg)

## 1. Mục đích

Người dùng thấy video dựng bằng code của project còn thô. Sau khi xem 18 mẫu 3D, người dùng gửi ảnh các phim hoạt hình truyền hình và chốt hướng này: nét viền mảnh, màu phẳng, nền vẽ đầy đủ, ánh sáng có không khí. Đây là 2D, không phải 3D.

Mục tiêu: có một bộ nhân vật, bối cảnh và ánh sáng 2D dùng lại được, để mỗi video kể chuyện mới chủ yếu là ghép và diễn, không phải vẽ lại từ đầu.

## 2. Phạm vi

**Làm**
- Bộ nhân vật mới: khung xương mới, hai góc nhìn (chính diện và nghiêng), mặt có biểu cảm, nhép miệng theo giọng đọc.
- Bối cảnh nhiều lớp, máy quay toàn cảnh / trung cảnh / cận mặt.
- Ba kiểu ánh sáng dùng chung cho mọi cảnh: ban ngày, nắng chiều, đêm mưa.
- Kho nhân vật và bối cảnh khởi đầu.
- Xóa bộ 2D cũ. Từ đó `svg-2d` chỉ còn một kiểu hình là bộ mới (mục 6, mốc 3).

**Không làm**
- Không làm lại các hình khoa học của bộ cũ: hành tinh, bộ đếm số, mũi tên, chú thích sơ đồ. Tập nào cần thì vẽ riêng cho tập đó.
- Không động tới phần chữ và hiệu ứng của video nấu ăn (`cooking.tsx`), dù nó nằm chung thư mục.
- Không làm góc nhìn từ sau lưng, không làm công cụ kéo thả, không tự sinh nhân vật.
- Không đổi 3D, "Tranh 2D" (`hybrid-2d`) hay phần giọng đọc.
- Không dùng AI vẽ nhân vật hoặc nền trong bộ này.

**Coi là hỏng dù chạy được**
- Nhìn vào thấy thô hơn ảnh mẫu đã duyệt.
- Nhân vật giống một nhân vật có sẵn (Doraemon, Maruko, Family Guy...).
- Khớp tay chân rời ra, chân trượt trên sàn khi đi, hoặc đứng lơ lửng.
- Mỗi tập phải vẽ lại nhân vật đã có trong kho.

## 3. Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| A. Nâng cấp bộ 2D đang có | Có ngay đi lại, nhép miệng | Khung xương cũ chỉ có dáng nghiêng, tỉ lệ trẻ con |
| **B. Làm bộ mới từ đầu (người dùng chọn)** | Sát ảnh mẫu nhất, không bị khung cũ bó buộc | Phải làm lại đi lại, với tay, nhép miệng. Lâu nhất mới có video đầu tiên |
| C. Nhân vật bằng code, nền nhờ AI vẽ | Nền chi tiết, có nhanh | Nét nền và nét nhân vật dễ lệch, đồ vật trong nền không cử động |

"Mới từ đầu" là phần **vẽ và chuyển động**. Phần vỏ không liên quan tới nét vẽ thì dùng lại: chia cảnh, âm thanh, phụ đề, kiểm tra vùng an toàn và render (`SvgShortHost`, `svg_short_renderer`, cùng `core`, `host`, `wordSlice`, `fonts` trong `src/svg/`).

## 4. Hình phải trông như thế nào

Ảnh mẫu là chuẩn. Quy tắc rút ra từ đó:

- **Viền:** nâu đen `#2b2320`, không dùng đen tuyền. Dày khoảng 5 px ở nhân vật, 3.5-4 px ở chi tiết nhỏ và nền. Cảnh cận mặt phóng to thì viền dày theo là chấp nhận được.
- **Màu:** mỗi mảng một màu phẳng và đúng một sắc bóng đậm hơn, nằm bên phải dưới. Không đổ màu chuyển trên nhân vật.
- **Người:** đầu to. Người lớn cao khoảng 3 đầu, trẻ em khoảng 2.2 đầu. Tay chân dày, tay áo và ống quần có khối, không phải que.
- **Mắt:** có lòng trắng, tròng đen lớn, một chấm sáng, đường mí trên đậm. Tròng đen liếc được.
- **Nền:** đủ lớp xa, giữa, gần. Không có cảnh nào chỉ có nền trống.
- **Ánh sáng:** phủ lên toàn cảnh, nhân vật và nền đổi màu cùng nhau.

## 5. Các phần của bộ mới

Đặt trong `remotion-composer/src/svg/tv/`. Đường dẫn tắt `@svg-kit/*` đang có đã trỏ tới `src/svg/`, nên cảnh gọi bằng `@svg-kit/tv/...` mà không cần đổi cấu hình.

| Phần | Việc của nó |
|---|---|
| Nét vẽ | Vẽ một mảng: màu, bóng, viền. Mọi thứ khác dựng từ đây |
| Khung xương | Tính vị trí khớp từ dáng. Giữ chân chạm sàn, đưa tay tới đúng một điểm |
| Động tác | Đứng thở, đi, quay người, giơ tay, chỉ, cầm đồ, nói |
| Mặt | Biểu cảm, liếc mắt, chớp mắt, khẩu hình |
| Kho nhân vật (`cast/`) | Mỗi nhân vật một file: hình dáng, màu, trang phục |
| Kho bối cảnh (`sets/`) | Mỗi bối cảnh một file, chia lớp để máy quay lướt có chiều sâu |
| Ánh sáng | Ba kiểu ánh sáng, nhận vị trí nguồn sáng (đèn, cửa sổ) từ cảnh |
| Máy quay | Toàn cảnh, trung cảnh, cận mặt; lia và đẩy chậm |
| Người dạng bóng | Bản vẽ mới của hình bóng người và chữ "minh hoạ", cho chuyện có thật (mục 7) |

Cách một cảnh được viết ra (minh họa, tên cụ thể do người làm chọn):

```tsx
<Shot size="medium" on="guard" light="night-rain">
  <StationSet lamps />
  <Actor who="guard" x={300} view="front" act={holdLantern} face="worried" talk={wordTuples} />
  <Actor who="girl"  x={690} view="side" flip act={walkIn} face="surprised" />
</Shot>
```

**Quy tắc hoạt động**
- **Góc nhìn:** chính diện khi đứng và nói, nghiêng khi đi. Quay người là đổi góc nhanh trong vài khung hình, đúng kiểu hoạt hình TV.
- **Nói:** một cảnh chỉ một người nói. Đổi người nói thì cắt sang cảnh mới. Lý do: giọng đọc hiện chỉ có mốc thời gian từng từ, không có thông tin ai đang nói.
- **Chỉ có giọng kể:** không nhân vật nào nhép miệng, họ diễn bằng dáng và biểu cảm.
- **Khẩu hình:** bốn hình (khép, hé, mở rộng, tròn), đổi theo mốc từng từ và khép ở chỗ nghỉ.
- **Chuyển động:** tính hoàn toàn từ số khung hình, để render lại lúc nào cũng ra y hệt. Đây là luật sẵn có của chế độ 2D.
- **Vùng an toàn:** mặt và hành động chính nằm trong x 60-920, y 220-1335. Phụ đề chiếm khoảng 1335-1500. Vì vậy nhân vật đứng cao hơn và gần giữa hơn ảnh mẫu. Nền vẫn vẽ kín cả khung.

## 6. Ba mốc

### Mốc 1: một đoạn khoảng 10 giây ở ga

- Nhân vật: ông gác ghi và cô bé áo mưa, đúng như ảnh mẫu.
- Bối cảnh: sân ga trong ảnh mẫu.
- Diễn biến: cô bé đi vào, ông giơ đèn và nói một câu, cô bé ngạc nhiên rồi vui. Có một cú cận mặt.
- Chỉ ông gác ghi nói, bằng giọng `Quang-Toan` đang có. Cô bé chỉ diễn: danh sách giọng của project chưa có giọng trẻ em, và mốc này không tạo giọng mới.
- Biểu cảm cần có: bình thường, vui, lo, ngạc nhiên.
- Giao: 3 file MP4 cùng nội dung, khác ánh sáng.

**Dừng ở đây cho người dùng xem.** Người dùng ưng thì mới làm mốc 2.

### Mốc 2: bộ khởi đầu

- Thêm 4 nhân vật: người mẹ, chàng thanh niên, cậu học sinh, bà cụ.
- Thêm 4 bối cảnh: phòng khách, đường phố, lớp học, đồng quê.
- Thêm động tác ngồi, và biểu cảm buồn, giận, sợ, nhắm mắt.
- Thêm người dạng bóng cho chuyện có thật, vì bản cũ sẽ bị xóa.
- Giao: một bảng hình có tất cả nhân vật, biểu cảm và bối cảnh ở cả 3 ánh sáng.

Người dùng duyệt bảng hình này. Thiếu nhân vật hay bối cảnh nào thì vẽ thêm khi có tập cần tới.

### Mốc 3: thay bộ cũ và dùng được khi làm video

**Xóa bộ cũ**, trong `remotion-composer/src/svg/`:
- `rig.tsx`, `science.tsx`, `story.tsx`, `effects.tsx`, `captions.tsx`, `theme.ts` và cả thư mục `demos/`.
- Ba demo tương ứng trong `Root.tsx`: `SvgScienceDemo`, `SvgStoryDemo`, `SvgCharacterDemo`.

**Giữ lại**: `core.tsx`, `host.tsx`, `wordSlice.ts`, `fonts.ts`, `assets.d.ts` (phần vỏ) và `cooking.tsx` (video nấu ăn đang dùng).

**Đã kiểm tra:** không tập nào trong `projects/` hoặc `output/` dùng bộ cũ, nên không video nào bị ảnh hưởng. Hai file test có dùng `rig` và `science` (`tests/test_svg_short_renderer.py`, `tests/test_e2e_svg_short_smoke.py`) phải chuyển sang bộ mới, giữ nguyên điều chúng kiểm tra.

**Vì sao xóa ở mốc này, không phải ngay đầu:** nếu mốc 1 chưa ưng thì `svg-2d` vẫn còn chạy được. Việc xóa và việc nối bộ mới vào quy trình phải vào `main` cùng một lần.

**Nối vào quy trình**
- Chọn `svg-2d` là ra bộ mới, không hỏi thêm style và không thêm trường mới vào `brief`. Tên nội bộ `svg-2d` giữ nguyên. Tên hiện cho người dùng đổi từ "SVG động" thành "Hoạt hình 2D".
- Gợi ý `svg-2d` cho chuyện có nhân vật. Bỏ lời gợi ý dùng nó cho video khoa học, số liệu.
- Kế hoạch cảnh ghi thêm: bối cảnh, ánh sáng, cỡ cảnh, nhân vật, ai nói. Phần này đặt trong `scene_plan.metadata`, theo mã cảnh, vì schema không cho thêm trường mới vào từng cảnh. Không sửa schema.
- Hướng dẫn cách dùng bộ này và cách thêm nhân vật/bối cảnh mới vào kho. Nhân vật tạo cho một tập mà dùng lại được thì đưa vào kho.
- Cập nhật: `skills/svg-2d/SKILL.md`, các file `idea`, `scene-plan`, `assets`, `review` của `storytelling-shorts`, `pipeline_defs/storytelling-shorts.yaml`, `skills/meta/video-reference-analyst.md`, `skills/INDEX.md`, `docs/svg-guide.md`.
- Viết lại `svg-video-studio` theo bộ mới ở cả `.agents/skills/` và `.claude/skills/` (test bắt buộc hai bản giống hệt nhau). Giữ các luật về bản quyền, nguồn số liệu và vùng an toàn; bỏ mọi chỗ còn chỉ tới bộ cũ.
- `.claude/commands/batdau.md` sửa sau cùng, khi mọi thứ đã chạy được.

## 7. Ràng buộc

- **Bản quyền:** 100% nhân vật gốc. Luật này đã có trong `skills/svg-2d/SKILL.md`, bộ mới giữ nguyên.
- **Chuyện có thật:** người có thật vẫn chỉ vẽ dạng bóng, không vẽ mặt, kèm chữ "minh hoạ". Bộ mới dùng cho nhân vật hư cấu và người qua đường không tên.
- **Chi phí:** không gọi API trả phí. Giọng đọc chạy trên máy.
- **Tốc độ render:** mục tiêu tối đa 6 phút cho video 60 giây trên máy người dùng (i5-10400, 16 GB RAM). Đo ở mốc 1 với bản đêm mưa vì nặng nhất. Không đạt thì đơn giản hóa mưa và lớp sáng trước, rồi báo người dùng số đo thật.
- **Công nghệ:** `remotion-composer` giữ React 18. Không thêm thư viện.

## 8. Kiểm tra

1. **Test tính toán:** tay chạm đúng điểm cần cầm; chân chạm sàn; khi đi, chân trụ không trượt; độ dài tay chân không đổi; miệng khép ở chỗ nghỉ.
2. **Ảnh tĩnh từng cảnh** qua bước kiểm tra vùng an toàn đang có, xem bằng mắt và đặt cạnh ảnh mẫu. Bước này mặc định chỉ chụp giữa cảnh, nên chụp thêm các thời điểm quay người, chạm đồ vật và đang nói.
3. **Video mốc 1:** xem liên tục, soi các khung lúc quay người, đi và chạm đồ vật. Đo thời gian render.
4. **Không làm hỏng cái cũ:** các test hiện có của chế độ 2D và `storytelling-shorts` vẫn qua; video nấu ăn kiểu SVG ra hình như trước. Sau khi xóa, không còn chỗ nào trong code, test hay hướng dẫn gọi tới bộ cũ.
5. **Mốc 3:** chạy thử một tập ngắn từ đầu tới cuối bằng style mới.

## 9. Claude tự quyết, người dùng nên xem qua

- Xóa bộ 2D cũ ở mốc 3, sau khi bộ mới đã được duyệt hình. (Việc xóa là yêu cầu của người dùng; thời điểm là Claude chọn.)
- Không làm lại các hình khoa học của bộ cũ.
- Danh sách 4 nhân vật và 4 bối cảnh ở mốc 2.
- Một cảnh chỉ một người nói. Ở mốc 1 chỉ ông gác ghi có tiếng.
- Giữ tên nội bộ `svg-2d`, chỉ đổi tên hiện ra thành "Hoạt hình 2D".
- Làm trên nhánh mới tách từ `main`. Nhánh hiện tại `feat/storytelling-ai-video` là việc khác.

## 10. Người làm tự quyết

- Tên hàm, cách chia file bên trong `tv/`, cách tính khớp.
- Hình vẽ chi tiết của nhân vật và bối cảnh mới, miễn theo mục 4.
- Được lấy lại đường nét từ bản nháp `.superpowers/brainstorm/1965-1797968338/src/tv2d.py`. Phần chuyển động trong bản nháp không dùng được, vì nó chạy theo đồng hồ trình duyệt.

## 11. Thứ tự với việc "Video AI"

Người dùng quyết định: việc này làm và vào `main` trước. "Video AI" (nhánh `feat/storytelling-ai-video`) tạm dừng. Khi làm tiếp, việc đó phải sửa theo các file dùng chung đã đổi ở đây.
