# True stories, disasters, history

Reference build: "33 thợ mỏ Chile: 69 ngày dưới lòng đất" (58.5 s, 6 scenes, voice + music,
-14 LUFS). Separate storytelling channel, not a science channel.

## Framing (mandatory)

- Tell it as **survival and rescue**: what happened, how people held on, how they were found, how
  they got out. End on the human outcome or a question to the viewer ("Nếu là bạn...?").
- No gore, injuries, bodies or graphic detail; no dramatised death. If the event had deaths, state it
  once, plainly and respectfully, only if sourced and necessary; never animate it.
- Real people = generic `Silhouette`s (helmet/cap/lamp variants). No faces, no likeness, no photos,
  no copyrighted portraits or news imagery. Names only if sourced and needed.
- Quotes: original language + Vietnamese translation, both sourced (e.g. the note
  "Estamos bien en el refugio los 33").
- Maps, cross-sections, machines are simplified drawings: add `IllustrationTag` ("minh hoạ, không
  đúng tỉ lệ") and keep geography roughly right.
- Platform policies and Vietnamese law apply; avoid recent tragedies where families are grieving
  unless the human has a clear, respectful angle.

## Structure that worked

| Scene | Job | Visuals |
|---|---|---|
| C1 | date + place + what went wrong | big date title, simple map with pulsing pin, then cross-section, shake on the collapse |
| C2 | conditions of survival | shelter room, rations as icons, `DayCounter` starts |
| C3 | turning point (contact) | counter jumps to the day, the found object (note) with translation |
| C4 | effort above ground | supplies down the borehole, three drills racing (labels A/B/C) |
| C5 | breakthrough | the rescue machine drawn from sourced dimensions |
| C6 | outcome | final day, "33/33 an toàn", viewer question |

`DayCounter keys` are `[seconds, day]` pairs taken from the script ("ngày 17" when the voice says it);
`startDateUTC=[2010, 8, 5]` adds the calendar date. Check the day arithmetic yourself
(5/8 → 13/10 = 69 days) and put it in the sources table as "(tự đếm)".

## Sources

Same table as science (`science-shorts.md`). Use at least two independent reputable sources for
dates and numbers (e.g. HISTORY.com + NPR + Live Science). Where they differ (700 m vs 670 m), say
"gần 700 m" and record both.
