"""Extra synthesized SFX for Ep 2 (no samples). usage: python3 make_sfx_ep02.py <engine/public>"""
import sys, numpy as np, soundfile as sf
out = sys.argv[1]; SR = 48000; R = np.random.default_rng(11)
t_ = lambda d: np.arange(int(d*SR))/SR
noise = lambda d: R.standard_normal(int(d*SR))
def lp(x, fc, p=2):
    for _ in range(p):
        k = max(1, int(SR/fc/2)); x = np.convolve(x, np.ones(k)/k, "same")
    return x
hp = lambda x, fc: x - lp(x, fc)
def env(n, a=.005, r=.2):
    e = np.ones(n); na, nr = int(a*SR), int(r*SR); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr)**2; return e
def save(n, x, peak=.8): sf.write(f"{out}/sfx/{n}.wav", (x/(np.abs(x).max()+1e-9)*peak).astype(np.float32), SR)
# door slam: low thump + rattle
t = t_(.9); save("slam", np.sin(2*np.pi*(70-30*t)*t)*np.exp(-t*9)*1.5 + lp(noise(.9), 1800)*np.exp(-t*14) + .2*hp(noise(.9), 3000)*np.exp(-t*25))
# double car honk (pickup)
t = t_(.22); h = lambda: lp(np.sign(np.sin(2*np.pi*410*t)) + np.sign(np.sin(2*np.pi*520*t)), 2400)*env(len(t), .01, .04)
x = np.zeros(int(.7*SR)); x[:len(t)] += h(); s = int(.32*SR); x[s:s+len(t)] += h(); save("honk", x, .7)
# camera shutter
t = t_(.25); x = hp(noise(.25), 2000)*np.exp(-t*80); s = int(.09*SR); x[s:] += hp(noise(.25)[:len(x)-s], 2000)*np.exp(-t[:len(x)-s]*70); save("shutter", x, .7)
# heartbeat loop (2 beats/sec ~ 1.2 s cycle, 4 cycles)
x = np.zeros(int(4.8*SR))
for c in range(4):
    for off, a in [(0, 1), (.28, .7)]:
        s = int((c*1.2+off)*SR); tt = t_(.25); x[s:s+len(tt)] += a*np.sin(2*np.pi*(55-25*tt)*tt)*np.exp(-tt*18)
save("heart", lp(x, 400, 1))
# van engine pulling away (fades out, pitch rises)
t = t_(2.4); f = 45 + 25*t; saw = 2*((np.cumsum(f)/SR) % 1) - 1
save("engine", lp(saw + .5*noise(2.4), 700)*env(len(t), .05, 1.2)*np.linspace(1, .3, len(t)))
# locker creak + metal
t = t_(.8); f = 300 + 180*np.sin(2*np.pi*1.5*t); c = np.sin(2*np.pi*np.cumsum(f)/SR)*(np.sin(2*np.pi*35*t) > .3)
save("creak", lp(c, 3000)*env(len(t), .03, .2) + .3*np.sin(2*np.pi*1200*t)*np.exp(-t*12))
# keys jingle
x = np.zeros(int(.7*SR))
for k in range(14):
    s = int(R.uniform(0, .5)*SR); tt = t_(.12); x[s:s+len(tt)] += np.sin(2*np.pi*R.uniform(3000, 6500)*tt)*np.exp(-tt*45)*R.uniform(.3, 1)
save("keys", x, .6)
# warehouse hum loop 6 s
t = t_(6); save("hum", (np.sin(2*np.pi*50*t) + .4*np.sin(2*np.pi*100*t) + .6*lp(noise(6), 250))*env(len(t), .6, .6), .5)
# shift-end horn (factory buzzer)
t = t_(1.2); save("buzzer", lp(np.sign(np.sin(2*np.pi*220*t)) + .6*np.sign(np.sin(2*np.pi*277*t)), 1500)*env(len(t), .02, .1), .6)
# forklift reverse beeps
x = np.zeros(int(1.6*SR)); tt = t_(.3)
for i in range(3): s = int(i*.55*SR); x[s:s+len(tt)] += np.sin(2*np.pi*1050*tt)*env(len(tt), .005, .02)
save("forklift", x, .5)
# low tense drone hit (NEXT NIGHT)
t = t_(2.2); save("drone", (np.sin(2*np.pi*41*t) + .5*np.sin(2*np.pi*61.5*t) + .3*lp(noise(2.2), 120))*np.exp(-t*1.2)*env(len(t), .01, .5))
print("ok")
