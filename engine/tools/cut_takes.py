"""Cut a long multi-line voice take into per-line WAV files.
usage: python3 cut_takes.py take.mp3 words.txt outdir name1:N1 name2:N2 ...
words.txt = whisper word timings 'start-end word' per line; Nk = word count of line k.
Boundaries are placed at the quietest 10 ms frame between lines; edges are trimmed to the voice."""
import sys, subprocess, numpy as np, soundfile as sf
src, words, out = sys.argv[1:4]
spec = [(a.split(":")[0], int(a.split(":")[1])) for a in sys.argv[4:]]
SR = 44100
pcm = subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-i",src,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout
x = np.frombuffer(pcm, np.float32).copy()
W = [tuple(map(float, l.split()[0].split("-"))) + (l.split(None,1)[1].strip(),) for l in open(words) if l.strip()]
assert sum(n for _, n in spec) == len(W), (sum(n for _, n in spec), len(W))
hop = SR // 100
rms = np.sqrt(np.convolve(x**2, np.ones(hop)/hop, "same"))[::hop]
thr = max(rms.max() * 10**(-38/20), 1e-4)
smooth = np.convolve(rms, np.ones(12)/12, "same")  # 120 ms: ignores short stops inside words
def quietest(a, b):
    i, j = int(a*100), max(int(b*100), int(a*100)+1)
    return (i + int(np.argmin(smooth[i:j]))) / 100
idx, lines = 0, []
for name, n in spec:
    lines.append((name, W[idx][0], W[idx+n-1][1], " ".join(w[2] for w in W[idx:idx+n]))); idx += n
cuts = [0.0] + [quietest(lines[k][2]-0.2, lines[k+1][1]+0.4) for k in range(len(lines)-1)] + [len(x)/SR]
for k, (name, s, e, txt) in enumerate(lines):
    a, b = int(cuts[k]*SR), int(cuts[k+1]*SR)
    seg = x[a:b]; r = rms[a//hop:b//hop]
    on = np.where(r > thr)[0]
    if len(on): seg = seg[max(on[0]*hop-int(.04*SR),0): min((on[-1]+1)*hop+int(.12*SR), len(seg))]
    f = int(.008*SR); seg[:f] *= np.linspace(0,1,f); seg[-f:] *= np.linspace(1,0,f)
    sf.write(f"{out}/{name}.wav", seg, SR)
    print(f"{name:20s} {len(seg)/SR:5.2f}s  {txt}")
