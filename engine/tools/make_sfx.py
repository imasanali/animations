"""Synthesize royalty-free SFX and a background music bed (no samples, all math).
usage: python3 make_sfx.py <engine/public>"""
import sys, os, numpy as np, soundfile as sf
out = sys.argv[1]; SR = 48000; R = np.random.default_rng(7)
os.makedirs(f"{out}/sfx", exist_ok=True); os.makedirs(f"{out}/music", exist_ok=True)
t_ = lambda d: np.arange(int(d*SR))/SR
def env(n, a=0.005, r=0.2):
    e = np.ones(n); na, nr = int(a*SR), int(r*SR)
    e[:na] = np.linspace(0,1,na); e[-nr:] *= np.linspace(1,0,nr)**2; return e
def lp(x, fc):  # one-pole low-pass
    a = np.exp(-2*np.pi*fc/SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1-a)*x[i] + a*s; y[i] = s
    return y
def lp_fast(x, fc, passes=2):
    for _ in range(passes):
        k = max(1, int(SR/fc/2)); x = np.convolve(x, np.ones(k)/k, "same")
    return x
def hp_fast(x, fc): return x - lp_fast(x, fc)
def norm(x, peak=0.8): return x / (np.abs(x).max() + 1e-9) * peak
def save(n, x): sf.write(f"{out}/sfx/{n}.wav", norm(x).astype(np.float32), SR)
noise = lambda d: R.standard_normal(int(d*SR))
# truck horn: two detuned saws, doppler up
t = t_(1.6); f = 185 + 25*t
saw = lambda fr: 2*((np.cumsum(fr)/SR) % 1) - 1
save("horn", lp_fast(saw(f) + saw(f*1.26) + 0.5*saw(f*0.5), 2500) * env(len(t), .02, .15))
# engine roar rising
t = t_(1.8); f = 60 + 50*t**2
save("roar", lp_fast(saw(f) + 0.6*noise(1.8), 900) * np.linspace(0.2, 1, len(t)) * env(len(t), .05, .1))
# crash: thump + noise burst + metal
t = t_(1.6)
thump = np.sin(2*np.pi*(55 - 20*t)*t) * np.exp(-t*6)
burst = lp_fast(noise(1.6), 3000) * np.exp(-t*4)
metal = sum(np.sin(2*np.pi*fr*t) * np.exp(-t*(3+i)) for i, fr in enumerate([523, 811, 1307, 2011]))*0.25
save("crash", thump*1.4 + burst + metal)
# glass shatter: many short high pings
x = np.zeros(int(1.2*SR))
for k in range(60):
    s = int(R.uniform(0, .9)*SR); d = int(.08*SR); fr = R.uniform(2500, 7000)
    x[s:s+d] += np.sin(2*np.pi*fr*t_(.08)) * np.exp(-t_(.08)*60) * R.uniform(.2, 1)
save("glass", x + 0.3*hp_fast(noise(1.2), 4000)*np.exp(-t_(1.2)*5))
# ear ringing
t = t_(2.5); save("ring", np.sin(2*np.pi*3400*t) * np.exp(-t*1.2) * env(len(t), .3, .5) * 0.5)
# clock tick (one tick; loop in timeline)
t = t_(.05); save("tick", hp_fast(noise(.05), 2000) * np.exp(-t*200))
# wind loop 6s
x = lp_fast(noise(6), 500) * (0.6 + 0.4*np.sin(2*np.pi*0.25*t_(6)))
save("wind", x * env(len(x), .5, .5))
# door lock click
t = t_(.15); save("click", hp_fast(noise(.15), 1500)*np.exp(-t*90) + 0.5*np.sin(2*np.pi*900*t)*np.exp(-t*120))
# water splash
t = t_(1.2); x = hp_fast(lp_fast(noise(1.2), 4000), 300) * (np.exp(-t*3) + 0.3*np.abs(np.sin(2*np.pi*7*t))*np.exp(-t*2))
save("water", x)
# whoosh
t = t_(.45); x = noise(.45); y = np.zeros_like(x)
for i, fc in enumerate(np.linspace(300, 3000, 9)):
    seg = slice(i*len(x)//9, (i+1)*len(x)//9); y[seg] = lp_fast(x, fc)[seg]
save("whoosh", y * np.sin(np.pi*t/.45)**2)
# jackpot: arpeggio chime
x = np.zeros(int(1.3*SR))
for i, fr in enumerate([784, 988, 1175, 1568, 1976]):
    s = int(i*.09*SR); tt = t_(.9)
    x[s:s+len(tt)] += (np.sin(2*np.pi*fr*tt) + .4*np.sin(2*np.pi*fr*2*tt)) * np.exp(-tt*4)
save("jackpot", x)
# can clink + machine
t = t_(.35); save("clink", sum(np.sin(2*np.pi*fr*t)*np.exp(-t*k) for fr, k in [(1850, 18), (2630, 25), (4100, 35)]) + .3*hp_fast(noise(.35), 3000)*np.exp(-t*60))
# register beep
t = t_(.14); save("beep", np.sign(np.sin(2*np.pi*1900*t))*0.4*env(len(t), .003, .02))
# paper rustle
t = t_(.9); x = hp_fast(noise(.9), 1500) * (np.abs(lp_fast(noise(.9), 25))*6).clip(0, 1)
save("paper", x)
# phone buzz
t = t_(1.4); b = np.sign(np.sin(2*np.pi*150*t)) * lp_fast((np.sin(2*np.pi*2.2*t) > 0).astype(float), 60)
save("buzz", lp_fast(b, 700))
# fridge hum + open
t = t_(2.5); save("fridge", (np.sin(2*np.pi*60*t) + .5*np.sin(2*np.pi*120*t) + .2*lp_fast(noise(2.5), 300)) * env(len(t), .2, .4) * .5)
# pop for text/inserts
t = t_(.12); save("pop", np.sin(2*np.pi*(900 - 3000*t)*t) * np.exp(-t*40))
# heartbeat-ish low hit for cliffhanger
t = t_(1.5); save("hit", np.sin(2*np.pi*(48 - 10*t)*t)*np.exp(-t*3) + .2*lp_fast(noise(1.5), 200)*np.exp(-t*4))

# ---------- music: soft melancholic piano/pad loop, Am–F–C–G, 76 bpm ----------
def piano(fr, d):
    tt = t_(d); x = sum(np.sin(2*np.pi*fr*h*tt) * a for h, a in [(1, 1), (2, .45), (3, .2), (4, .1)])
    return x * np.exp(-tt*2.2) * env(len(tt), .004, .3)
def pad(frs, d):
    tt = t_(d); x = sum(np.sin(2*np.pi*f*tt + .3*np.sin(2*np.pi*.3*tt)) + .3*np.sin(2*np.pi*f*2.003*tt) for f in frs)
    return lp_fast(x, 1200) * env(len(tt), .8, .8)
N = lambda n: 440 * 2 ** ((n - 69) / 12)
beat = 60/76; bar = 4*beat
chords = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [55, 60, 64]), (55, [55, 59, 62])]
def section(bars, warm=False, sparse=False):
    x = np.zeros(int(bars*bar*SR) + SR*3)
    for b in range(bars):
        root, tri = chords[b % 4]; s = int(b*bar*SR)
        p = pad([N(root-12)] + [N(n) for n in tri], bar+1.0) * .18
        x[s:s+len(p)] += p
        arp = [tri[0], tri[1], tri[2], tri[1]+12 if warm else tri[1], tri[2], tri[1], tri[0]+12, tri[1]]
        for i, n in enumerate(arp):
            if sparse and i % 2: continue
            q = piano(N(n+12), 1.6) * (.5 if i else .65); ss = s + int(i*beat/2*SR); x[ss:ss+len(q)] += q
    return x[:int(bars*bar*SR)]
music = np.concatenate([section(8, sparse=True), section(16), section(8, warm=True), section(16), section(8, warm=True)])
music = lp_fast(music, 5000, 1)
music = norm(music, .5)
sf.write(f"{out}/music/theme.wav", np.stack([music, np.roll(music, 300)], 1).astype(np.float32), SR)
# upbeat prologue sting (billionaire): bright major stabs, 120 bpm, 6 s
tt = t_(6); x = np.zeros(len(tt))
for i in range(12):
    s = int(i*.5*SR)
    for n in ([60, 64, 67, 72] if i % 4 < 2 else [65, 69, 72, 77]):
        q = piano(N(n), .45) * .5; x[s:s+len(q)] += q[:len(x)-s]
    k = np.sin(2*np.pi*(60 - 30*t_(.2))*t_(.2))*np.exp(-t_(.2)*18); x[s:s+len(k)] += k
sf.write(f"{out}/music/prologue.wav", norm(x, .5).astype(np.float32), SR)
print("ok", len(music)/SR, "s music")
