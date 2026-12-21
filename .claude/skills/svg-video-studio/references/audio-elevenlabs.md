# Audio: voice-over, music, SFX, loudness

## Order of work

1. Script approved -> 2. voice generated and checked -> 3. `timings.json` from the real audio ->
4. pictures timed to the voice -> 5. music/SFX -> 6. render -> 7. `tools/finalize.py` (-14 LUFS).

## ElevenLabs (or any paid voice/music service)

**Every generation costs the human's credits. These steps are not optional.**

1. Pick the voice from the account's voice list (never a voice id from memory). Match language and
   accent (Vietnamese: northern/southern), age and role. If no voice fits (e.g. no elderly Vietnamese
   female voice), say so and propose the closest one.
2. Get the exact price with the service's estimate / quote option (e.g. `estimate_only`), without
   generating. Reference prices seen: ~860-880 characters of Vietnamese narration ≈ 430-440 credits
   (eleven_v4, 1 take); a 5-word line ≈ 22-24 credits; 58-60 s music was quoted 725-750 and charged 435-450. Quote the estimate as the cost; report the real charge afterwards.
3. Ask the human: what will be generated, voice name, model, number of takes (1), **exact credits**,
   and the free alternative if any (code-synth music; no free voice). Wait for an explicit yes for
   THIS spend. A yes for the voice is not a yes for the music.
4. Generate ONE take. Never call it again to "retry" or "get a better take": that charges again. If a
   take is bad, report it and ask (with the price) before another.
5. Download the file into `public/`. Keep the take ids in your notes so nobody regenerates by mistake.

### Text sent to TTS

- Only the words the character/narrator says. No `(giọng run run)`, `[whispering]`, `*cười*`, speaker
  names, scene numbers or notes. A real take read a bracketed style note aloud: the 5-syllable line
  came back 3.9 s long with ~10 energy peaks and a cut-off loud ending.
- Delivery comes from the voice choice and settings (stability/style), plus punctuation: commas for
  pauses, "?" for rising, "!" for energy, "..." for hesitation.
- Spell numbers, units and dates as spoken Vietnamese ("năm hai nghìn không trăm mười",
  "ki lô mét một giờ"). Captions on screen keep digits ("2010", "km/h").
- Foreign names: write them how they should sound if the voice mispronounces them, and keep the
  correct spelling in the captions.

### Check every take before using it

```
python tools/voice_check.py public/voice-line.mp3 "Cho con được điểm 10!"
```
It prints duration, speech start/end, energy peaks vs. syllables (Vietnamese: words = syllables),
peak times (use them for lip sync) and warnings (extra text read aloud, cut-off ending, long silence).
A warning means: do not mix it in; tell the human what you saw and ask them to listen. If you cannot
listen yourself, say so in the report.

### Music

- Ask for instrumental: set the tool's "instrumental"/"no vocals" option, not just the prompt text.
  The prompt alone once left "Instrumental: Off, Lyrics: auto". Ask the human to listen for vocals.
- Describe arc and mood by scene ("dark tense -> hopeful -> triumphant, 60 s, no vocals").
- Licence: read the current plan's music terms and tell the human what they allow (when checked on
  21/12/2026, the Starter plan allowed online commercial use but not releasing the track itself to
  music streaming: https://elevenlabs.io/eleven-music-model-specific-terms). Re-check, terms change.

## Mixing in Remotion

```tsx
<Audio src={staticFile('voiceover.mp3')} />
<Audio src={staticFile('music.mp3')} volume={(f) => musicVolume(f / fps, caps, total)} />   // ducks under speech
<Sequence from={VOICE1_FRAME}><Audio src={staticFile('voice-bong.mp3')} /></Sequence>       // a line at a given frame
```
`musicVolume` defaults: 0.12 under speech, 0.32 in gaps, 0.25 s ramps, fade in 1 s / out 1.5 s.

## Timings from the voice

```
python tools/timings_from_audio.py public/voiceover.mp3 voiceover.txt src/timings.json
```
Pauses (ffmpeg `silencedetect`, -32 dB, 0.18 s) split speech into segments; text splits at . , ! ? : ;
When counts differ it prints both lists: merge/split by hand (a comma read without a pause, or a pause
mid-phrase). Then set scene boundaries at the caption where each script scene starts. `total` = voice
length + ~1-2 s for the outro.

## Code-synthesized SFX and music (free)

`tools/make_sfx.py <cues.json> <out.wav>`; cue types: step, thud, pop, whoosh, impact, ding, bell,
creak, riser, sparkle, pad (soft chord bed), pluck_loop (cheerful arpeggio). Cue times come from the
timeline (footstep = the frame the foot lands; impact = the frame of contact). Add new recipes by
writing a function `s_name(rng, c) -> np.ndarray` (44.1 kHz mono) and registering it in `RECIPES`.
Use a fixed `seed` so renders are reproducible. Ambient beds (wind, leaves) = filtered noise with slow
amplitude changes; a bronze bell = inharmonic partials with slight detune (see `s_bell`).

## Loudness

```
python tools/finalize.py out/video.mp4 out/video-final.mp4
```
Two-pass loudnorm to -14 LUFS integrated, safety limiter, video copied. Deliver the `-final` file.
