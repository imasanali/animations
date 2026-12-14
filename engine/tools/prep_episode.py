"""Prepare an episode for Remotion: copy voice lines to public/, run Rhubarb lipsync, write src/data/<ep>.json.
usage: python3 prep_episode.py <series_dir> <ep> <rhubarb_binary>"""
import sys, os, json, re, subprocess
sd, ep, rh = sys.argv[1:4]
eng = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
adir = os.path.join(sd, "audio", ep); tl = json.load(open(os.path.join(adir, "timeline.json")))
script = open(os.path.join(sd, f"{ep}-voice-script.md")).read()
texts = {m.group(1): m.group(2).strip() for m in re.finditer(r"^\| `([0-9]+[ab]?_[a-z_]+)\.wav` \| ([^|]+)\|", script, re.M)}
pub = os.path.join(eng, "public", ep, "lines"); os.makedirs(pub, exist_ok=True)
os.makedirs(os.path.join(eng, "src", "data"), exist_ok=True)
for ln in tl["lines"]:
    n = ln["line"]; ln["text"] = texts.get(n, ""); ln["visemes"] = []
    if ln["missing"]: continue
    src = next(os.path.join(adir, n + e) for e in (".wav", ".mp3") if os.path.exists(os.path.join(adir, n + e)))
    dst = os.path.join(pub, n + ".wav")
    af = "loudnorm=I=-17:TP=-2:LRA=7"
    if n.endswith("_thought"): af = "aecho=0.8:0.55:45|90:0.22|0.12," + af
    if "vince" in n: af = "highpass=f=380,lowpass=f=3200,volume=1.6," + af
    subprocess.run(["ffmpeg","-nostdin","-y","-loglevel","error","-i",src,"-af",af,"-ar","48000","-ac","1","-c:a","pcm_s16le",dst], check=True)
    dlg = dst + ".txt"; open(dlg, "w").write(ln["text"])
    out = subprocess.run([rh, "-q", "-f", "json", "-d", dlg, "--extendedShapes", "GHX", dst], capture_output=True, text=True)
    os.remove(dlg)
    if out.returncode: print("rhubarb failed", n, out.stderr[-200:]); continue
    ln["visemes"] = [[round(c["start"], 2), c["value"]] for c in json.loads(out.stdout)["mouthCues"]]
    print(n, len(ln["visemes"]), "cues")
json.dump(tl, open(os.path.join(eng, "src", "data", f"{ep}.json"), "w"), ensure_ascii=False)

# word timings for captions (whisper on each clean line)
try:
    import numpy as np
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    for ln in tl["lines"]:
        if ln["missing"]: ln["words"] = []; continue
        a = np.frombuffer(subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-i",os.path.join(pub, ln["line"] + ".wav"),"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout, np.float32)
        segs, _ = m.transcribe(a, language="en", word_timestamps=True, initial_prompt=ln["text"])
        ws = [round(w.start, 2) for s in segs for w in s.words]
        toks = ln["text"].replace("—", " ").split()
        if len(ws) != len(toks):  # fall back: spread by characters over the voiced span
            span = (ws[0], ws[-1]) if ws else (0, ln["end"] - ln["start"])
            tot = sum(len(t) for t in toks); acc = 0; ws = []
            for t in toks: ws.append(round(span[0] + (span[1] - span[0]) * acc / tot, 2)); acc += len(t)
        ln["words"] = ws
    json.dump(tl, open(os.path.join(eng, "src", "data", f"{ep}.json"), "w"), ensure_ascii=False)
    print("word timings ok")
except ImportError as e:
    print("no whisper:", e)
