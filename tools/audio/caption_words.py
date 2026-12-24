"""Two spellings of one narration: what the captions show, what the voice reads.

The script holds the shown text ("San José", "33"). `spoken_text` + `normalize_for_tts`
turn it into the read text ("San Hô-xê", "ba mươi ba"), and `caption_words` puts the
timing of the read words back onto the shown ones.
"""

from __future__ import annotations

import difflib
import re
from typing import Any, Iterable

from tools.audio.tts_normalizer_vi import normalize_for_tts
from tools.audio.vi_alignment import _fold_vi, _whisper_times

# Compounds a page break must not split. An episode adds its own in script.metadata.compounds.
COMPOUNDS: tuple[str, ...] = (
    "trú ẩn", "thư từ", "thức ăn", "dự trữ", "thăm dò", "mũi khoan", "mẩu giấy", "thợ mỏ", "San José", "lòng đất",
    "tinh thần", "mặt đất", "cả nước", "cứu hộ", "lỗ khoan", "chúng tôi", "từng người", "trực tiếp", "lớn hơn", "vài ngày",
    "rút lên", "kéo lên", "thả xuống", "về nhà", "chia nhau", "giấy đó", "viết gì", "đều ổn", "bị kẹt",
)

_CLOSERS = "[\"'”’»)\\]]*$"
_PAUSE_RE = re.compile(r"[,.;:!?…]" + _CLOSERS)
_SENTENCE_END_RE = re.compile(r"[.!?…]" + _CLOSERS)
_DATE_WORDS = {"ngày", "tháng", "năm", "thứ"}


def spoken_text(text: str, say: dict[str, str]) -> str:
    """Swap shown names for how they are read. Whole words only, longest name first."""
    if not say:
        return text
    names = "|".join(re.escape(name) for name in sorted(say, key=len, reverse=True))
    return re.sub(rf"(?<!\w)(?:{names})(?!\w)", lambda m: say[m.group(0)], text)


def _spread(tokens: list[str], start: float, end: float) -> list[dict[str, Any]]:
    """Share [start, end] evenly between tokens."""
    step = (end - start) / len(tokens)
    return [
        {"word": tok, "start_sec": round(start + step * i, 3), "end_sec": round(start + step * (i + 1), 3)}
        for i, tok in enumerate(tokens)
    ]


def expand_numbers(words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Spell out the digits Whisper writes, so its word count matches the text sent to the voice."""
    out: list[dict[str, Any]] = []
    for entry in words:
        word = str(entry.get("word", ""))
        tokens = normalize_for_tts(word).split() if re.search(r"\d", word) else []
        out.extend(_spread(tokens, *_whisper_times(entry)) if len(tokens) > 1 else [entry])
    return out


def _bare(word: str) -> str:
    return re.sub(r"[^\w/~]", "", word.lower())


def _pages(tokens: list[str], compounds: Iterable[str], page_size: int) -> set[int]:
    """Indexes of the words that end a caption page."""
    bare = [_bare(t) for t in tokens]
    glued = {
        i
        for i in range(1, len(tokens))
        if bare[i - 1][:1].isdigit() or (bare[i - 1] in _DATE_WORDS and bare[i][:1].isdigit())
    }
    for compound in (*COMPOUNDS, *compounds):
        parts = [_bare(p) for p in compound.split()]
        for i in range(len(bare) - len(parts) + 1):
            if bare[i : i + len(parts)] == parts:
                glued.update(range(i + 1, i + len(parts)))
    glued = {i for i in glued if not _PAUSE_RE.search(tokens[i - 1])}

    ends: set[int] = set()
    page_start = i = 0
    while i < len(tokens):
        group_end = i + 1
        while group_end in glued and group_end - i < page_size:
            group_end += 1
        if group_end - page_start > page_size:
            ends.add(i - 1)
            page_start = i
        if group_end - page_start == page_size or _SENTENCE_END_RE.search(tokens[group_end - 1]):
            ends.add(group_end - 1)
            page_start = group_end
        i = group_end
    return ends


def caption_words(
    text: str, spoken: list[dict[str, Any]], compounds: Iterable[str] = (), page_size: int = 4
) -> list[dict[str, Any]]:
    """Give every shown word of `text` the timing of the words that were read for it.

    `page_size` must match the words per page of the caption component (SvgShortHost: 4).
    """
    tokens = text.split()
    matcher = difflib.SequenceMatcher(
        a=[_fold_vi(t) for t in tokens],
        b=[_fold_vi(str(w.get("word", ""))) for w in spoken],
        autojunk=False,
    )
    words: list[dict[str, Any]] = []
    last_end = 0.0
    for _tag, i1, i2, j1, j2 in matcher.get_opcodes():
        shown = tokens[i1:i2]
        if not shown:
            continue
        times = [_whisper_times(w) for w in spoken[j1:j2]]
        if len(times) == len(shown):
            block = [{"word": t, "start_sec": s, "end_sec": e} for t, (s, e) in zip(shown, times)]
        elif times:
            block = _spread(shown, times[0][0], times[-1][1])
        else:
            block = _spread(shown, last_end, last_end)
        for w in block:
            w["start_sec"] = max(w["start_sec"], last_end)
            w["end_sec"] = last_end = max(w["end_sec"], w["start_sec"])
        words.extend(block)

    for i in _pages(tokens, compounds, page_size):
        words[i]["page_break_after"] = True
    return words
