---
description: Người mới bắt đầu ở đây - bấm chọn từng bước để làm một video hoặc nhiều video
---

Dẫn người mới từng bước tới video của họ. Mỗi lần chỉ hỏi MỘT câu bằng `AskUserQuestion` (không có tool này thì in danh sách đánh số). Nói tiếng Việt, tránh thuật ngữ, đặt lựa chọn gợi ý lên đầu. Bỏ qua câu người dùng đã trả lời sẵn.

## 1. Làm một video hay nhiều video?

Hiện hai lựa chọn đúng như sau:

- **Một video** (gợi ý cho lần đầu): đi từng bước, chọn nấu ăn, kể chuyện hoặc làm giống video mẫu.
- **Nhiều video cho một tháng**: chọn số video và tháng, duyệt ba lần (đề tài, kịch bản, video cuối). Hiện chỉ có Short kể chuyện có thật.

Chọn **Một video**: làm từ mục 2 trở đi.

Chọn **Nhiều video**, rồi bỏ qua các mục còn lại của file này:

1. Hỏi số video: 3 để chạy thử (gợi ý) / 10 / 20 / 30.
2. Hỏi tháng.
3. Kiểm tra giọng đọc ở phần Kể chuyện của mục 4.
4. Đọc `AGENT_GUIDE.md` và làm theo `skills/pipelines/storytelling-shorts/batch-director.md` như khi gõ `/lo-video <số video> <YYYY-MM>`.

## 2. Bạn muốn làm loại nào?

Video nấu ăn / Video kể chuyện / Làm giống video mẫu

## 3. Hỏi tiếp theo loại đã chọn

- **Nấu ăn** (`cooking-asmr`): món gì (gợi ý 3 món) → chữ trên video: tiếng Việt / tiếng Anh / không chữ → 30 / 45 / 60 giây
- **Kể chuyện** (`storytelling-shorts`): chủ đề (gợi ý 3) → tiếng Việt / tiếng Anh → hình: 3D / tranh 2D / Hoạt hình 2D (chuyện có nhân vật trò chuyện, đi lại thì gợi ý Hoạt hình 2D, còn lại gợi ý 3D) → 45 / 60 / 90 giây
- **Video mẫu**: xin link hoặc file `.mp4`, làm theo `skills/meta/video-reference-analyst.md`. Chốt được loại video thì hỏi các câu còn thiếu ở trên.

Người dùng gõ thời lượng ngoài 30-60 giây (nấu ăn) hoặc 45-90 giây (kể chuyện): nói rõ giới hạn và hỏi lại.

Không hỏi về nhạc. Mặc định, video nấu ăn dùng tiếng có sẵn trong clip, video kể chuyện chỉ có giọng đọc. Người dùng tự yêu cầu nhạc thì xin họ file nhạc.

## 4. Kiểm tra máy

`<python>` trong các lệnh dưới là Python của repo: `.venv/Scripts/python.exe` trên Windows, `.venv/bin/python` trên Linux và macOS. Không có file đó thì repo chưa cài xong: chỉ mục 2 (Windows) hoặc mục 3 (Linux) của `README.md` rồi dừng.

Không dùng `get_status()` cho hai dịch vụ này: nó báo sẵn sàng cả khi dịch vụ đang tắt.

- Nấu ăn, tranh 2D:

  ```bash
  <python> -c "from tools.muse2api_client import check_ready; check_ready(); print('OK')"
  ```

  Lỗi không kết nối được: chạy `python start_all.py` trong thư mục `moonreel-studio`. Lỗi tài khoản: mở `http://127.0.0.1:18610/admin` để kiểm tra đăng nhập.
- Kể chuyện:

  ```bash
  <python> -c "from tools.audio.voicestudio_tts import VoiceStudioTTS; print(VoiceStudioTTS().check_ready())"
  ```

  Kết quả bắt đầu bằng `(False`: hỏi về giọng đọc: Mở VoiceStudio (miễn phí, gợi ý) / Dùng ElevenLabs (tốn credit). Kết quả `(True` thì không hỏi, dùng VoiceStudio.

  Chọn ElevenLabs: xin `voice_id` lấy từ thư viện giọng ElevenLabs. Khoá API người dùng tự điền vào `.env` (`ELEVENLABS_API_KEY`), không dán vào chat. Trước khi tạo giọng luôn báo số credit ước tính và chờ đồng ý.

Dịch vụ chưa sẵn sàng thì chỉ cách bật, rồi hỏi: Đã bật, kiểm tra lại / Dừng.

## 5. Tóm tắt lựa chọn

Tóm tắt trong vài dòng, rồi hỏi: Bắt đầu / Sửa lại.

## 6. Chạy pipeline

Theo Rule Zero trong `AGENT_GUIDE.md`. Ghi các lựa chọn vào `brief.metadata` và không hỏi lại. Câu bắt buộc khác của pipeline vẫn hỏi, bằng lời dễ hiểu và kèm gợi ý.

Ở mỗi cổng duyệt: ghi checkpoint `awaiting_human`, tóm tắt ngắn, rồi hỏi Duyệt / Sửa và chờ. Bấm Duyệt là câu trả lời duyệt cho đúng cổng đó, không tính cho cổng sau.
