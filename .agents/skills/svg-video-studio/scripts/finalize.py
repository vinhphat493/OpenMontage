"""Final loudness pass for upload: two-pass EBU R128 loudnorm to -14 LUFS (YouTube's playback
reference), true peak -1.5 dBTP. The video stream is copied untouched.

Usage:
  python tools/finalize.py out/video.mp4 out/video-final.mp4
Prints the measured loudness before and after. Needs ffmpeg on PATH.
"""
import json
import re
import subprocess
import sys

TARGET = 'I=-14:TP=-1.5:LRA=11'


def has_audio(path):
    p = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', path],
                       capture_output=True, text=True)
    return bool(p.stdout.strip())


def measure(path):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', f'loudnorm={TARGET}:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True)
    return json.loads(re.findall(r'\{[^{}]+\}', p.stderr)[-1])


def main(src, dst):
    if not has_audio(src):
        sys.exit(f'{src} has no audio stream: nothing to normalise.')
    m = measure(src)
    print(f"before: {m['input_i']} LUFS, true peak {m['input_tp']} dBTP")
    af = (f"loudnorm={TARGET}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
          ",alimiter=limit=0.8:level=false")  # safety limiter so AAC encoding stays under -1 dBTP
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', '48000', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', dst], check=True)
    a = measure(dst)
    print(f"after:  {a['input_i']} LUFS, true peak {a['input_tp']} dBTP -> {dst}")


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
