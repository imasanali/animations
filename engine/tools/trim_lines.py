import sys, subprocess, numpy as np, wave, os
src, dst = sys.argv[1], sys.argv[2]
for fn in sorted(os.listdir(src)):
    if not fn.endswith('.mp3'): continue
    n = fn[:-4]
    a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',os.path.join(src,fn),'-f','s16le','-ac','1','-ar','44100','-'],capture_output=True).stdout, np.int16).astype(np.float32)/32768
    W = 441; k = len(a)//W
    rms = np.sqrt((a[:k*W].reshape(k,W)**2).mean(1)+1e-12); db = 20*np.log10(rms)
    loud = db > -42
    idx = np.where(loud)[0]; s, e = max(idx[0]-3,0), min(idx[-1]+6,k)
    cap = 50 if n.endswith('thought') else 42
    keep = []; run = 0
    for i in range(s, e):
        run = 0 if loud[i] else run+1
        if run <= cap: keep.append(i)
    out = np.concatenate([a[i*W:(i+1)*W] for i in keep])
    fade = 220; out[:fade] *= np.linspace(0,1,fade); out[-fade:] *= np.linspace(1,0,fade)
    with wave.open(os.path.join(dst,n+'.wav'),'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes())
    print(f"{n:20s} {len(a)/44100:5.2f} -> {len(out)/44100:5.2f}")
