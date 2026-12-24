# Thiết kế: Làm Short theo lô 10/20/30 video cho một tháng

- **Ngày:** 2026-12-25
- **Trạng thái:** Đã duyệt (2026-12-25)
- **Sửa lần 2 (2026-12-25):** thêm lần duyệt kịch bản, giữ cảnh và nhân vật mới vào kho, thêm giọng ElevenLabs cho máy cloud, cập nhật README, đánh giá skill `explainer-video`.
- **Cỡ việc:** Dự án, chia 4 mốc. Mốc nào cũng có thứ để xem.

Ký hiệu: **[Bạn chốt]** là điều chủ dự án đã nói. **[Tôi đề xuất]** là phần tôi tự quyết, chờ sửa hoặc đồng ý.

## 1. Mục đích

Kênh kể chuyện có thật, tiếng Việt, 9:16, hướng tới 1 Short mỗi ngày. Hiện mỗi video phải dừng 5 lần chờ duyệt, nên 30 video là 150 lần. Chủ dự án làm một mình vào ban đêm, cần đưa một con số rồi nhận về các video xong hẳn.

**Thành công là:** gõ một lệnh với số lượng và tháng, duyệt bảng đề tài, duyệt cả loạt kịch bản, sau đó duyệt các video cuối. Từ lúc duyệt kịch bản tới video cuối không ai phải ngồi canh.

## 2. Phạm vi

**Làm**
- Một skill làm lô: chọn đề tài, research, kịch bản, giọng, hình, video, gói đăng. **[Bạn chốt]**
- Research bằng `last30days`, `yt-viral`, `yt-plan`. **[Bạn chốt]**
- Giọng `VoiceStudio` là mặc định; ElevenLabs là lựa chọn thêm khi chạy trên cloud. **[Bạn chốt]**
- Nhân vật trộn bộ của OpenMontage và bộ `story-lib` của project research. **[Bạn chốt]**
- Nhạc nền dùng lại của project research. **[Bạn chốt]**
- Cảnh viết riêng cho từng tập; cảnh nền, nhân vật, đồ vật mới thì giữ lại vào kho để dùng lại. **[Bạn chốt]**
- README cho người khác tải repo về biết phải cài gì. **[Bạn chốt]**

**Không làm**
- Không đăng lên YouTube. Skill chỉ tạo file trên máy.
- Không đổi các lần duyệt của video lẻ. Video lẻ chỉ có thêm lựa chọn giọng ElevenLabs.
- Không làm khuôn "kịch bản JSON đổ thẳng ra cảnh".
- Không chạy song song nhiều tập, không tự lên lịch chạy, không làm giao diện mới.
- ~~Không thêm việc làm lô vào `/batdau`.~~ **[Bạn chốt, 2026-12-25]** `/batdau` hỏi người mới muốn làm 1 video hay nhiều video.

**Coi là hỏng dù chạy được**
- Hai tập trong lô có bố cục và thứ tự cảnh gần như nhau.
- Một con số trên màn hình hoặc trong lời đọc không có trong nguồn.
- Phụ đề hiện tên phiên âm ("San Hô-xê") thay vì tên thật ("San José").
- Một tập lỗi mà vẫn nộp như đã xong.
- Tốn tiền hoặc credit mà chưa báo.

## 3. Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| A. Khối sẵn cho cảnh phụ, cảnh chính viết riêng | Càng về sau càng đỡ việc | Các tập đầu vẫn chậm |
| **B. Vẽ riêng từng tập (chủ dự án chọn)** | Các tập ít giống nhau nhất | Tốn công nhất; chỉ đỡ dần nhờ kho nhân vật và bối cảnh |
| C. Một khuôn chung cho mọi tập | Nhanh nhất | Các tập dễ giống nhau, đúng kiểu nội dung hàng loạt mà YouTube có thể tắt kiếm tiền |

"Vẽ riêng" là **bố cục, diễn và máy quay** của từng tập. Người, bối cảnh, xe, tàu, máy bay, bản đồ đã có trong kho thì gọi ra dùng, không vẽ lại. Kho lớn dần theo từng tập (mục 8), nên thực tế tập sau vẫn đỡ việc hơn tập trước.

## 4. Người dùng thấy gì

```text
/lo-video 10 2027-01
      │
      ▼
[1] Research và chọn đề tài
      │
      ▼
[DUYỆT 1] Bảng đề tài ──── bạn gạch, đổi, hoặc đồng ý
      │
      ▼
[2] Viết kịch bản cho mọi đề tài đã duyệt
      │
      ▼
[DUYỆT 2] Cả loạt kịch bản + chi phí giọng ──── duyệt hết hoặc từng bài
      │
      ▼
[3] Lần lượt từng tập: giọng → cảnh → render → tự kiểm → gói đăng
      │        (tập lỗi: đánh dấu, làm tập kế)
      ▼
[DUYỆT 3] Danh sách video cuối ──── duyệt hoặc yêu cầu sửa từng tập
```

- `/lo-video 2027-01` không kèm số lượng: làm tiếp lô đang dở.
- Duyệt 2 làm được từng phần: bài nào duyệt rồi thì dựng trước.
- Duyệt 3 không cần đợi cả lô. Tập nào xong thì xem được tập đó.

### Bảng đề tài (Duyệt 1)

Mỗi dòng gồm: ngày đăng, loại (cứu hộ, tai nạn, khoa học, lịch sử), tiêu đề, hook, số liệu chính kèm link nguồn, lý do chọn, lấy từ kho hay mới.

Kèm bên dưới bảng:
- Đề tài dự phòng, bằng 20% số lượng, làm tròn lên (3 video thì 1, 10 video thì 2). Duyệt cùng lúc, để thay khi một đề tài không đủ nguồn.
- Các lựa chọn chung cho cả lô: kiểu hình "Hoạt hình 2D", giọng, Remotion (có nêu HyperFrames theo luật của `AGENT_GUIDE.md`), nhạc.
- Chi phí dự kiến.

Bảng này phải đủ để bác một đề tài mà không cần mở file khác.

### Kịch bản (Duyệt 2)

Mỗi bài một file trong `batches/<tháng>/kich-ban/`, cùng dạng với 30 bài có sẵn: hook, lời đọc từng cảnh, hình dự kiến, bảng nguồn. Đầu file ghi số giây ước tính và những thứ phải vẽ mới. Kèm một bảng tóm tắt để đọc nhanh cả loạt hook.

Người dùng sửa thẳng trong file hoặc nói trong chat đều được. Nếu dùng ElevenLabs thì số credit cho cả lô cũng báo ở đây (mục 10).

### Danh sách video cuối (Duyệt 3)

Mỗi tập: đường dẫn video, thumbnail, tiêu đề, mô tả, độ dài, và những điều tự kiểm còn nghi ngờ (ví dụ "giây 12: Whisper nghe không chắc chữ 'Okene'").

Yêu cầu sửa thì quay lại đúng bước liên quan của tập đó, không làm lại cả tập.

## 5. Chọn đề tài

**[Tôi đề xuất]** Thứ tự làm:

1. **Kho sẵn có:** 30 kịch bản đã có nguồn trong `kich-ban/`. Bài đã làm thì loại, kể cả Chile 33, Hudson 1549 và các tập trong `output/`.
2. **`yt-viral`:** gom video công khai của các kênh cùng thể loại bằng `yt-dlp`, ít nhất 4 video mỗi kênh, xếp theo số lần vượt trung vị của chính kênh đó. Kết quả cho biết kiểu chuyện và kiểu tiêu đề đang ăn, không dùng để chép.
3. **`last30days`:** tìm chuyện có thật đang được nhắc lại (tin mới, ngày kỷ niệm, phim mới) để chọn góc kể và ngày đăng.
4. **Chấm và chọn:** ưu tiên bài có bằng chứng ở bước 2 hoặc 3, có ít nhất 2 nguồn độc lập cho dữ kiện chính, dựng được bằng hình đang có hoặc chỉ thiếu ít.
5. **`yt-plan`:** xếp lịch, xen kẽ các loại. Skill này vốn khuyên 3 video mỗi tuần; số lượng do người dùng đặt nên chỉ nhắc một dòng, không tự giảm.

Quy tắc:
- Không trùng đề tài với các lô trước và các tập đã làm.
- Kịch bản có sẵn vẫn phải mở lại nguồn để kiểm, vì có bài chỉ dựa vào một trang.
- Không chọn chuyện vi phạm pháp luật Việt Nam, gây sốc, hoặc phải tả cái chết mới hấp dẫn.
- Chỉ dùng nguồn miễn phí. Nguồn nào của `last30days` cần credit thì bỏ qua và ghi lại. Không đọc cookie trình duyệt.
- Ba skill là của tác giả khác và không nằm trong repo này. Skill lô dùng bản đã cài trên máy; thiếu cái nào thì chỉ cách cài rồi dừng, không tự thay bằng tìm kiếm thường. Câu hỏi "ship it, or change it?" ở cuối các skill đó gộp vào ba lần duyệt.

## 6. Làm từng tập

Mỗi tập là một project bình thường trong `projects/`, chạy pipeline `storytelling-shorts` với kiểu hình `svg-2d`. Không có pipeline mới.

- **Duyệt trước:** Duyệt 1 tính cho bước `idea`, Duyệt 2 tính cho bước `script`. Lúc đó mỗi tập ghi một mục `approval_policy` vào `decision_log`, nói rõ người dùng đã duyệt trước hai bước `scene_plan` và `assets`. Bước `publish` vẫn chờ người dùng: đó là Duyệt 3. Cơ chế này có sẵn trong `skills/meta/checkpoint-protocol.md`.
- **Độ dài:** 45-60 giây. Kịch bản trong kho ngắn hơn 45 giây thì thêm chi tiết có nguồn, không kéo chậm giọng.
- **Giọng:** `Quang-Toan` của VoiceStudio là mặc định, ElevenLabs khi người dùng chọn (mục 10). Một giọng lồng cho mọi nhân vật.
- **Gói đăng:** làm luôn trước Duyệt 3. Thumbnail 9:16 lấy từ khung hình của tập, không dùng AI vẽ ảnh.

### Tên riêng và số trên phụ đề

Hiện phụ đề lấy đúng chữ đã gửi cho giọng đọc, nên số thành chữ và tên nước ngoài thành phiên âm. Tập kể chuyện có thật nào cũng dính.

Cần có: kịch bản ghi được cả hai cách viết (chữ hiện: `San José`, `33`; chữ đọc: `San Hô-xê`, `ba mươi ba`), giọng đọc dùng chữ đọc, phụ đề dùng chữ hiện, thời gian vẫn khớp. Tập cũ không khai báo gì thì ra kết quả y như trước.

Phụ đề cũng phải ngắt trang ở cuối câu và không cắt giữa từ ghép ("trú / ẩn"). `CaptionOverlay` đã nhận `pageBreakAfter`; danh sách từ ghép lấy từ `phrases.ts` của `story-lib`.

### Các tập không được giống nhau

Trước khi dựng, so với 3 tập gần nhất: cảnh mở đầu, thứ tự cỡ cảnh, bối cảnh chính, cách kết. Trùng từ hai điểm trở lên thì đổi. Cảnh cũ được dùng lại khi hợp chuyện, nhưng phải đổi bố cục hoặc máy quay, không bê nguyên cả chuỗi cảnh của tập khác.

### Tự kiểm

Hai bước `scene_plan` và `assets` không có người xem, nên một tập chỉ được đưa vào Duyệt 3 khi qua hết:

1. Mọi số, ngày, tên trong lời đọc và trên hình có dòng nguồn; đã mở nguồn và thấy đúng. Việc này làm xong trước Duyệt 2.
2. Whisper nghe lại giọng, khớp lời đọc. Chỗ lệch thì đọc lại; vẫn lệch thì ghi vào danh sách nghi ngờ.
3. Tờ ảnh nháp của mọi cảnh đã được mở xem: không lệch khớp, không che chữ, chữ đọc được trên nền sáng.
4. Khung hình lấy đều trên bản cuối: không có đoạn đứng yên, không có khung đen. Dùng `freezedetect` và `blackdetect` có sẵn của FFmpeg.
5. 1080x1920, 30fps, khoảng -14 LUFS.

Sửa tối đa 2 vòng cho mỗi tập. Vòng sửa theo yêu cầu của người dùng ở Duyệt 3 không tính vào đây.

## 7. Khi hỏng giữa chừng

- Tập không qua tự kiểm sau 2 vòng: ghi "hỏng" kèm lý do, làm tập kế. Đề tài không đủ nguồn thì lấy đề tài dự phòng, trước Duyệt 2.
- Giọng đọc không gọi được, hết dung lượng đĩa, hoặc 3 tập liên tiếp hỏng cùng lý do: dừng cả lô và báo.
- Tắt máy hoặc hết phiên: chạy lại lệnh thì tiếp tục từ bước dở, dựa vào bảng của lô và checkpoint của từng tập. Không làm lại tập đã xong.
- Render lần lượt, vì hai lệnh Remotion cùng lúc từng gây lỗi cache. Whisper chạy CPU khi VoiceStudio đang mở, vì chạy GPU từng bị đứng.

## 8. Ghép hai bộ hình

- Đưa `story-lib/src/lib` vào `remotion-composer/src/svg/world/`, gọi bằng `@svg-kit/world/...`: người, động vật, bản đồ, công trình, máy móc, xe tàu máy bay 3D, thẻ số. Khoảng 2.500 dòng. `d3-geo`, `topojson-client`, `world-atlas` đã có sẵn; có thể thiếu hai gói kiểu dữ liệu TypeScript.
- Mang theo `scenes/heroes.tsx` (cảnh hook đã vẽ cho 30 kịch bản) để tham khảo khi dựng, không dùng nguyên xi.
- Không mang theo: phần `preview`, tập Chile, `hudson/`. Thư mục gốc trong Downloads giữ nguyên.
- **Mỗi cảnh chỉ dùng người của một bộ.** Tôi đã so khung hình hai bộ: viền nâu, đầu to, má hồng khá gần nhau, nhưng mắt và độ chi tiết vẫn lệch nếu đứng cạnh nhau. Đồ vật thì trộn tự do.
- Chọn bộ nào theo cảnh: cần đi, ngồi, quay người, nói thì dùng bộ `tv`; cần nghề nghiệp (thợ mỏ, phi công, thợ lặn, phi hành gia) hoặc đám đông thì dùng bộ `world`.

### Kho lớn dần

- Trước khi vẽ, tra danh sách của kho. Có rồi thì dùng, gần giống thì biến tấu từ cái đó.
- Nhân vật, bối cảnh, đồ vật, xe cộ mới vẽ thành file riêng, không viết lẫn trong file cảnh. Tập được duyệt thì chuyển chúng vào kho (`tv/` hoặc `world/`) và thêm một dòng vào danh sách: tên, là gì, dùng ở tập nào.
- Danh sách đặt ở `skills/svg-2d/LIBRARY.md`, tách từ mục 2 của `skills/svg-2d/SKILL.md` vì nó sẽ dài ra. Kho nằm trong git nên máy khác cũng có.
- Cảnh hoàn chỉnh (bố cục, diễn, máy quay) cũng giữ: chép file cảnh của tập đã được duyệt vào `remotion-composer/src/svg/world/scenes/`, kèm một dòng trong danh sách. Lý do: `projects/` không vào git, để ở đó thì máy khác không có và dễ mất.
- Repo công khai nên hình đưa vào kho ai cũng xem được. Chỉ đưa vào sau khi tập được duyệt ở Duyệt 3.
- Vật chỉ có nghĩa trong một chuyện (mẩu giấy "Estamos bien") thì để lại trong tập.
- Dùng lại nhân vật và bối cảnh được, nhưng bố cục và máy quay vẫn phải theo mục "Các tập không được giống nhau".

### Luật vẽ người thật

Hai project đang trái nhau. **[Tôi đề xuất]** Video làm theo lô theo luật chủ dự án đã đưa cho kênh này: người chung chung, có mặt, không giống người thật, không logo hay cờ, không nhãn "minh hoạ". Cảnh có người chết thì dùng bóng người hoặc thẻ tưởng niệm, không tả thương tích.

Video lẻ vẫn theo luật cũ của OpenMontage (bóng không mặt, có nhãn). Các chỗ đang ghi luật cũ phải được sửa cho nhất quán: `skills/svg-2d/SKILL.md`, `scene-plan-director.md`, `review-director.md`, `svg-video-studio/SKILL.md` (hai bản giống hệt nhau, có test canh).

Tập thuộc lô nhận ra bằng `brief.metadata.batch` (ví dụ `"2027-01"`).

## 9. File và dữ liệu

| Thứ | Ở đâu | Vào git? |
|---|---|---|
| Lệnh `/lo-video` | `.claude/commands/lo-video.md`, ngắn, trỏ tới file dưới | Có |
| Hướng dẫn làm lô | `skills/pipelines/storytelling-shorts/batch-director.md`, thêm vào `skills/INDEX.md` | Có |
| Bộ hình `world` | `remotion-composer/src/svg/world/` | Có |
| 30 kịch bản có sẵn | `batches/kich-ban/` | Không |
| Kịch bản của lô | `batches/<tháng>/kich-ban/` | Không |
| Cảnh đã duyệt, giữ để dùng lại | `remotion-composer/src/svg/world/scenes/` | Có |
| Danh sách kho hình | `skills/svg-2d/LIBRARY.md` | Có |
| Bảng đề tài và trạng thái từng tập | `batches/<tháng>/plan.md` | Không |
| Nhạc | `assets/bgm/cuu-ho/`, `assets/bgm/hang-khong/` | Không |

- Repo trên GitHub là công khai. Kịch bản chưa đăng và nhạc tạo từ ElevenLabs không nên nằm ở đó, nên thêm vào `.gitignore`. Đổi lại: chúng chỉ có trên máy, cần tự sao lưu.
- `plan.md` là một file duy nhất cho cả người và máy đọc. Trạng thái: `chờ duyệt đề tài`, `chờ duyệt kịch bản`, `đã duyệt`, `đang làm`, `chờ xem`, `xong`, `hỏng`.
- Việc điều phối nằm trong hướng dẫn cho agent, không viết chương trình điều phối, đúng luật của `AGENT_GUIDE.md`.

## 10. Giọng ElevenLabs khi chạy trên cloud

Máy cloud không có VoiceStudio (cần ứng dụng chạy trên máy và GPU). Repo đã có công cụ `elevenlabs_tts`, trả luôn thời gian từng chữ, nên không cần Whisper để canh phụ đề. Whisper vẫn chạy trên CPU để nghe lại giọng ở bước tự kiểm.

- Áp dụng cho cả video lẻ và lô trong `storytelling-shorts`. Người dùng chọn giọng ở bước `idea` (video lẻ) hoặc Duyệt 1 (lô). `/batdau` chỉ hỏi thêm khi VoiceStudio không chạy.
- **Không tự đổi.** VoiceStudio không chạy thì báo và đưa ElevenLabs làm lựa chọn, chờ người dùng đồng ý.
- **Model:** mặc định `eleven_v4`, model đã dùng cho ep01. Mặc định hiện tại của công cụ là `eleven_multilingual_v2`, [không có tiếng Việt](https://help.elevenlabs.io/hc/en-us/articles/17883183930129-What-models-do-you-offer-and-what-is-the-difference-between-them), nên pipeline phải luôn ghi rõ model.
- `eleven_v4` nhận tối đa 2.000 ký tự mỗi lần trong công cụ này, đủ cho một Short. Công cụ không tự báo giá cho v4, nên số credit tính theo số đo từ ep01 (922 ký tự chữ đọc, 461 credit, tức 0,5 credit mỗi ký tự) và đối chiếu với số dư của tài khoản sau tập đầu.
- **Báo credit trước.** Ở Duyệt 2 lời đọc đã chốt, nên báo được tổng số ký tự, số credit ước tính và 10% dự phòng để đọc lại. Vượt mức đã duyệt thì dừng và hỏi. Ep01 từng tốn 461 credit cho giọng, nên 30 tập vào khoảng 14.000-16.000 credit với `eleven_v4`.
- Khóa đặt ở biến môi trường `ELEVENLABS_API_KEY` hoặc `.env`, không ghi vào repo, không in ra màn hình.
- Giọng do người dùng chọn từ tài khoản của họ. Lời đọc dùng "chữ đọc" ở mục 6, phụ đề dùng "chữ hiện", giống VoiceStudio.
- Các chỗ đang ghi "chỉ VoiceStudio, không API trả phí" phải sửa cho khớp: `pipeline_defs/storytelling-shorts.yaml`, `idea-director.md`, `scene-plan-director.md`, `CLAUDE.md`, `AGENTS.md`.
- Trên cloud cũng không có 30 kịch bản và nhạc, vì chúng không vào git. Khi đó chọn đề tài mới hoàn toàn, và không có nhạc trừ khi người dùng đưa file.

## 11. Nhạc, tiếng động và chi phí

- Tập trong lô bật nhạc sẵn, khác mặc định của pipeline là không nhạc.
- Có 2 bài: cứu hộ (62 giây) và hàng không (bản dài 61,5 giây). Chuyện cứu hộ và lịch sử dùng bài đầu; tai nạn máy bay, tàu vũ trụ, khoa học dùng bài sau.
- Cả lô chỉ có 2 bài nên sẽ nghe khá giống nhau. Chấp nhận ở lô đầu; muốn thêm thì bỏ file vào `assets/bgm/<tên>/`.
- Tiếng động tạo bằng code (`make_sfx.py` của `svg-video-studio`), 0 credit. Không dùng các file `temp_*`.

Chi phí:
- 0 credit khi dùng VoiceStudio. Hình, nhạc và tiếng động luôn 0 credit.
- Chỉ ElevenLabs tốn credit, và chỉ sau khi người dùng duyệt con số. Không gọi vidIQ hay API trả phí khác.
- Thời gian và lượng token cho mỗi tập **chưa đo**. Mốc 4 đo rồi mới quyết 10, 20 hay 30.

## 12. README cho người tải repo về

README hiện viết cho máy của chủ dự án: có đường dẫn `D:\Phat\...`, lệnh tải trỏ tới repo khác, chỉ nói về video nấu ăn, và có sẵn một giá trị `MUSE2API_KEY`. Viết lại phần đầu bằng tiếng Việt, giữ nguyên tài liệu gốc tiếng Anh ở dưới:

- **Bảng công cụ:** tên, để làm gì, bắt buộc cho loại video nào, cách cài, lệnh kiểm tra. Gồm Git, Python, Node.js, FFmpeg, Claude Code, [VoiceStudio](https://github.com/VoiceStudio-Labs/VoiceStudio) hoặc ElevenLabs, faster-whisper, yt-dlp, muse2api, ba skill research và nguồn của chúng.
- **Hai đường cài:** máy Windows có GPU, và máy cloud (ElevenLabs, không GPU). Mỗi đường là một chuỗi lệnh chép chạy được.
- **Làm video đầu tiên, làm theo lô.**
- **Thứ không có trong repo:** nhạc, 30 kịch bản, giọng mẫu, khóa API.
- Thay giá trị `MUSE2API_KEY` bằng chỗ trống để điền. Thêm `faster-whisper` và `yt-dlp` vào `requirements.txt`, vì pipeline cần mà chưa khai báo.

Kiểm bằng cách tải repo vào một thư mục trống, làm đúng README và dựng được một ảnh tĩnh.

## 13. Skill `explainer-video` có giúp được không

Đã đọc hướng dẫn và mã của [doorlessai/explainer-video](https://github.com/doorlessai/explainer-video) (bản `2bb84a4`). Chưa cài, chưa chạy, chưa xem hình mẫu.

| Điểm | Nhận xét |
|---|---|
| Là gì | Hơn 130 mẫu hình bằng Three.js và Canvas, gần như mẫu nào cũng có xử lý khung dọc. Giấy phép MIT |
| Hợp với | Video bản đồ, mặt cắt máy móc, số liệu |
| Không hợp | Hoạt hình có nhân vật. Chạy bằng bộ dựng riêng, không phải Remotion, nên không ghép thẳng vào cảnh của mình |
| Kiểu hình | Nhiều mẫu mô phỏng phong cách kênh nổi tiếng. Kênh dùng theo dễ bị coi là nhái |
| Cần để ý | Hướng dẫn của nó bảo trợ lý chèn link giới thiệu dịch vụ trả phí khi giao video |

**Quyết định:** không nằm trong dự án này. Chỉ lấy một ý: tự kiểm khung đứng yên và khung đen bằng máy (mục 6), làm bằng FFmpeg.

Chủ dự án muốn làm thêm ngách giải thích, bản đồ, máy móc **sau khi phần làm lô xong**. Hướng dự kiến lúc đó, sẽ thiết kế riêng: skill chỉ dựng clip câm, pipeline này lo giọng, phụ đề, nhạc và gói đăng.

## 14. Bốn mốc

1. **Bộ hình và phụ đề.** Xem được: 3-4 ảnh tĩnh có cảnh trộn hai bộ (thợ mỏ, máy bay, bản đồ, nhân vật `tv`), và một đoạn ngắn có phụ đề "San José", "33". Test hình và phụ đề cũ vẫn qua.
2. **ElevenLabs và README.** Xem được: README mới, cài được từ một thư mục trống. Nghe được: một câu ngắn qua ElevenLabs, sau khi báo credit và được đồng ý.
3. **Skill lô, bảng đề tài, kịch bản.** Xem được: bảng đề tài thật do ba skill research tạo ra, rồi kịch bản cho 3 tập đầu.
4. **Lô thử 3 tập.** Dựng trọn tới Duyệt 3, có một lần cố ý ngắt giữa chừng rồi chạy tiếp. Sau khi duyệt, đồ mới vẽ vào kho. Ghi lại thời gian và lỗi. Sau đó mới chạy lô 10/20/30.

## 15. Kiểm tra bằng máy

- Phụ đề hai cách viết: tên phiên âm, số, từ ghép, cuối câu, và trường hợp không khai báo gì.
- Thời gian từng chữ của ElevenLabs đổi đúng sang phụ đề, thử bằng dữ liệu giả, không gọi mạng.
- Bộ `world` biên dịch được trong `remotion-composer`, mỗi nhóm hình có một ảnh render không lỗi.
- Test có sẵn canh hai bản `svg-video-studio` giống nhau vẫn qua.

## 16. Để người xây tự quyết

- Cách khai báo chữ hiện và chữ đọc trong kịch bản.
- Cách đặt hình bộ `world` vào `Shot` của bộ `tv`, kể cả ánh sáng.
- Danh sách kênh để gom cho `yt-viral`, từ khóa cho `last30days`.
- Thứ tự cột trong `plan.md`.

## 17. Rủi ro đã biết

- **Kiếm tiền:** YouTube xét cả kênh và có thể tắt kiếm tiền nếu nội dung rập khuôn, hàng loạt ([trang trợ giúp](https://support.google.com/youtube/answer/1311392?hl=en)). Mục "không được giống nhau" giảm rủi ro, không xóa được.
- **Tốc độ:** vẽ riêng nghĩa là lô 30 tập có thể kéo dài nhiều đêm.
- **Kho phình ra:** mỗi tập thêm vài món thì danh sách dài và dễ trùng. Tra kho trước khi vẽ là cách giữ, không có máy nào canh hộ.
- **Đường cloud:** chỉ thử được ElevenLabs và cài đặt từ thư mục trống trên máy này. Chưa có máy cloud thật để thử trọn vẹn.
