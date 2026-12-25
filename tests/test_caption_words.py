"""Captions show real names and digits while the voice reads them spelled out."""

from tools.audio.caption_words import caption_words, expand_numbers, spoken_text
from tools.audio.elevenlabs_tts import ElevenLabsTTS
from tools.audio.tts_normalizer_vi import normalize_for_tts
from tools.audio.vi_alignment import align_whisper_to_ground_truth

SAY = {"San José": "San Hô-xê", "Chile": "Chi-lê"}


def timed(text):
    return [{"word": w, "start_sec": i * 0.5, "end_sec": (i + 1) * 0.5} for i, w in enumerate(text.split())]


def captions(text, say=SAY, **kw):
    return caption_words(text, timed(normalize_for_tts(spoken_text(text, say))), **kw)


def breaks(words):
    return [w["word"] for w in words if w.get("page_break_after")]


def test_shows_real_names_and_digits_with_the_spoken_timing():
    words = captions("Mỏ San José ở Chile sập. 33 người bị kẹt.")
    assert " ".join(w["word"] for w in words) == "Mỏ San José ở Chile sập. 33 người bị kẹt."
    n33 = next(w for w in words if w["word"] == "33")
    assert (n33["start_sec"], n33["end_sec"]) == (3.0, 4.5)
    assert breaks(words) == ["ở", "sập.", "kẹt."]


def test_repeated_name_keeps_its_punctuation():
    assert spoken_text("San José, rồi lại San José!", SAY) == "San Hô-xê, rồi lại San Hô-xê!"
    assert [w["word"] for w in captions("San José, rồi lại San José!")] == ["San", "José,", "rồi", "lại", "San", "José!"]


def test_name_inside_a_longer_word_is_left_alone():
    assert spoken_text("Chilean", SAY) == "Chilean"


def test_compound_and_number_with_unit_stay_on_one_page():
    assert breaks(captions("Họ tìm nơi trú ẩn dưới lòng đất.")) == ["nơi", "dưới", "đất."]
    assert breaks(captions("Cả đội tìm được 33 người.")) == ["được", "người."]
    assert breaks(captions("Con tàu lao dốc đá.", compounds=["dốc đá"])) == ["lao", "đá."]


def test_three_word_compound_stays_on_one_page():
    assert breaks(captions("Họ bay qua Thái Bình Dương.", compounds=["Thái Bình Dương"])) == ["qua", "Dương."]


def test_word_with_no_spoken_match_is_kept_and_time_never_runs_back():
    words = caption_words("một hai ba bốn", timed("một bốn"))
    assert [w["word"] for w in words] == ["một", "hai", "ba", "bốn"]
    assert all(a["end_sec"] <= b["start_sec"] <= b["end_sec"] for a, b in zip(words, words[1:]))


def test_whisper_digits_are_split_before_matching():
    heard = [{"word": "33", "start_sec": 0.0, "end_sec": 0.9}, {"word": "người.", "start_sec": 0.9, "end_sec": 1.2}]
    out = expand_numbers(heard)
    assert [w["word"] for w in out] == ["ba", "mươi", "ba", "người."]
    assert [w["end_sec"] for w in out] == [0.3, 0.6, 0.9, 1.2]
    aligned = align_whisper_to_ground_truth("ba mươi ba người.", out, 1.2)
    assert aligned["alignment_mode"] == "whisper_mapped"


def test_plain_text_keeps_word_and_time():
    plain = timed("xin chào các bạn")
    assert [(w["word"], w["start_sec"], w["end_sec"]) for w in caption_words("xin chào các bạn", plain)] == [
        (w["word"], w["start_sec"], w["end_sec"]) for w in plain]


def test_elevenlabs_timings_go_straight_into_captions():
    chars = list("ba mươi ba người.")
    spoken = ElevenLabsTTS.words_from_alignment({
        "characters": chars,
        "character_start_times_seconds": [i / 10 for i in range(len(chars))],
        "character_end_times_seconds": [(i + 1) / 10 for i in range(len(chars))],
    })
    words = caption_words("33 người.", spoken)
    assert [w["word"] for w in words] == ["33", "người."]
    assert (words[0]["start_sec"], words[0]["end_sec"]) == (0.0, 1.0)
