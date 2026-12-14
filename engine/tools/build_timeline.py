"""Lay voice lines and story pauses on a timeline; write timeline.json and a preview dialogue mix.
usage: python3 build_timeline.py series/01-broke-dad/ep01-timeline.plan.json
Thought lines (*_thought) get a light echo in the preview mix. Missing files keep a silent slot."""
import sys, os, json, subprocess, numpy as np
plan_path = sys.argv[1]; base = os.path.dirname(plan_path)
plan = json.load(open(plan_path)); adir = os.path.join(base, plan["audio_dir"]); SR = 48000; FPS = 30
MISSING_SLOT = 0.8
def load(name, thought):
    f = next((os.path.join(adir, name + e) for e in (".wav", ".mp3") if os.path.exists(os.path.join(adir, name + e))), None)
    if not f: return None
    af = "aecho=0.8:0.55:45|90:0.22|0.12," if thought else ""
    pcm = subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-i",f,"-af",af+"aresample=48000","-ac","1","-f","f32le","-"],capture_output=True).stdout
    x = np.frombuffer(pcm, np.float32).copy()
    fr = np.sqrt(np.convolve(x**2, np.ones(480)/480, "same")); act = fr > fr.max()*0.1
    x *= 10**(-20/20) / max(np.sqrt((x[act]**2).mean()), 1e-6)   # same speech loudness for every actor
    return np.clip(x, -0.95, 0.95)
t, out, events, missing = 0.0, [], [], []
for sh in plan["shots"]:
    start = t; prev_line = False
    for it in sh["items"]:
        if isinstance(it, dict):
            t += it["pause"]; prev_line = False; continue
        if prev_line: t += plan["line_gap"]
        x = load(it, it.endswith("_thought"))
        dur = len(x)/SR if x is not None else MISSING_SLOT
        if x is None: missing.append(it)
        else: out.append((t, x))
        events.append({"line": it, "shot": sh["shot"], "start": round(t, 3), "end": round(t+dur, 3), "missing": x is None})
        t += dur; prev_line = True
    t = max(t, start + sh.get("min", 0))
    sh_ev = {"shot": sh["shot"], "start": round(start, 3), "end": round(t, 3), "from": round(start*FPS), "frames": round(t*FPS) - round(start*FPS)}
    events.append(sh_ev)
mix = np.zeros(int(t*SR) + SR)
for s, x in out: i = int(s*SR); mix[i:i+len(x)] += x
shots = [e for e in events if "shot" in e and "line" not in e]
lines = [e for e in events if "line" in e]
json.dump({"fps": FPS, "duration": round(t, 3), "frames": round(t*FPS), "shots": shots, "lines": lines, "missing": missing},
          open(os.path.join(adir, "timeline.json"), "w"), indent=1, ensure_ascii=False)
prev = os.path.join(adir, "_dialogue_preview.mp3")
subprocess.run(["ffmpeg","-nostdin","-y","-loglevel","error","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-ac","2","-b:a","160k",prev], input=mix.astype(np.float32).tobytes())
print(f"duration {t:.1f}s ({int(t//60)}:{t%60:04.1f}), shots {len(shots)}, lines {len(lines)}, missing {missing}")
for s in shots: print(f"  shot {s['shot']:>2}  {s['start']:6.2f}-{s['end']:6.2f}  ({s['end']-s['start']:.1f}s)")
