"""Records one story line in several ElevenLabs voices so Mark can pick one.

Writes voice-previews/<Name>.mp3 (and <Name>-flash.mp3 for the cheaper model)
plus voice-previews/voices.md listing each voice id. Also includes voices Mark
added to his own ElevenLabs library ("My voices"), if the key may list them.
"""
import json
import os
import sys
import urllib.request

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "narration"))
from make import elevenlabs_tts  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "voice-previews")


def my_voices(key, limit):
    try:
        req = urllib.request.Request("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": key})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.load(r)
    except Exception as e:  # the key may not be allowed to list voices
        print(f"could not list your voices: {e}")
        return {}
    picked = {}
    for v in data.get("voices", []):
        if v.get("category") != "premade" and len(picked) < limit:
            picked[v["name"].split(" ")[0].strip(" -")] = v["voice_id"]
    return picked


def main():
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not key:
        print("ELEVENLABS_API_KEY is not set yet, so there is nothing to record.")
        return
    cfg = json.load(open(os.path.join(os.path.dirname(__file__), "voices.json"), encoding="utf-8"))
    voices = dict(cfg["voices"])
    for name, vid in my_voices(key, cfg.get("include_my_voices", 0)).items():
        voices.setdefault(f"My-{name}", vid)
    os.makedirs(OUT, exist_ok=True)
    rows = []
    jobs = [(n, vid, cfg["model"], "") for n, vid in voices.items()]
    jobs += [(n, voices[n], cfg["compare_model"], "-flash") for n in cfg.get("compare_voices", []) if n in voices]
    for name, vid, model, suffix in jobs:
        path = os.path.join(OUT, f"{name}{suffix}.mp3")
        try:
            audio = elevenlabs_tts(cfg["line"], vid, model, key)
        except SystemExit as e:
            print(f"skipped {name}{suffix}: {e}")
            continue
        with open(path, "wb") as f:
            f.write(audio)
        rows.append(f"| {name}{suffix} | {model} | `elevenlabs:{vid}:{model}` |")
        print("made", path)
    with open(os.path.join(OUT, "voices.md"), "w") as f:
        f.write("| Sample | Model | Voice setting |\n|---|---|---|\n" + "\n".join(rows) + "\n")


if __name__ == "__main__":
    main()
