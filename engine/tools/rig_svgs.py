"""Turn character SVGs into rig templates for Remotion (src/characters/rigs.ts).
Placeholders filled per frame: __HEAD__ (head transform), __BL__/__BR__ (brow transforms), __MOUTH__, __LIDS__.
Source SVGs stay untouched; the look is identical when every placeholder is neutral."""
import re, json, sys, os
src = sys.argv[1]; out = sys.argv[2]
CFG = {  # skin gradient, eye centers/radii, mouth center/width, brow markers (Gemini-style files have no brow ids)
 "ray":   dict(skin="skinGrad", eyes=[(162,104,11.5,8.5),(198,104,11.5,8.5)], mouth=(181,134,24), lip="#8a5a4a",
               brows=['<path d="M150 91 Q162 86 173 91"', '<path d="M187 91 Q198 86 210 91"'],
               mouthm=['<path d="M169 134 Q177 131', '<path d="M176 138 Q181 140 186 138"']),
 "dana":  dict(skin="skinGrad", eyes=[(162,104,11.5,8.5),(198,104,11.5,8.5)], mouth=(180,134,20), lip="#df867d",
               brows=['<path d="M150 91 Q162 86 173 91"', '<path d="M187 91 Q198 86 210 91"'],
               mouthm=['<path d="M170 134 Q176 131', '<path d="M172 134 Q180 135 188 134"']),
 "lily":  dict(skin="lilySkin", eyes=[(162,110,12.5,11),(198,110,12.5,11)], mouth=(180,134,18), lip="#e7707e",
               brows=['<path d="M152 99 Q162 95 171 98"', '<path d="M189 98 Q198 95 208 99"'],
               mouthm=['<path d="M170 132 Q180 143 190 132 Z"', '<rect x="172.5" y="132.6"', '<rect x="178.6" y="132.4"', '<path d="M175 138.5 Q180 140.5 185 138.5"']),
 "grant": dict(skin="grantSkin", eyes=[(162,104,11.5,8.5),(198,104,11.5,8.5)], mouth=(180,133,26), lip="#a8714c"),
 "patterson": dict(skin="patSkin", eyes=[(162,104,11.5,8.5),(198,104,11.5,8.5)], mouth=(180,135,22), lip="#c7576b"),
 "tasha": dict(skin="tasSkin", eyes=[(162,104,11.5,8.5),(198,104,11.5,8.5)], mouth=(180,134,24), lip="#9c5850"),
 "mitch": dict(skin="mitchSkin", eyes=[(162,104,11.5,8.5),(198,104,11.5,8.5)], mouth=(180,134,26), lip="#b86a50"),
 "carl":  dict(skin="carlSkin", eyes=[(162,104,11.5,8.5),(198,104,11.5,8.5)], mouth=(181,135,22), lip="#a8714c"),
}
def group_span(s, start):
    """index range of the <g ...> element starting at `start` (handles nesting)."""
    depth, i = 0, start
    for m in re.finditer(r"<g[\s>]|</g>|<g/>", s[start:]):
        t = m.group(0)
        if t.startswith("<g") and not t.endswith("/>"): depth += 1
        elif t == "</g>": depth -= 1
        if depth == 0: return start, start + m.end()
ARMS = {  # id lists (Gemini-style files); merged-group files use the hands as end markers
 "patterson": (["left-arm","left-hand","acc-ring"], ["right-arm","right-hand"]),
 "tasha": (["left-arm","left-hand","acc-nails-l"], ["right-arm","right-hand","acc-nails-r"]),
 "mitch": (["left-arm","left-hand"], ["right-arm","right-hand","acc-can"]),
 "carl": (["left-arm","acc-clipboard","left-hand"], ["right-arm","right-hand"]),
 "grant": (["left-arm","left-hand","acc-watch"], ["right-arm","right-hand"]),
}
HIP = {"lily": 418, "dana": 420, "patterson": 420}
SHOULDER = {"lily": (152, 346, 208, 346)}
VARIANTS = {  # name: (base, {gradient-id: [stop colors]})
 "dana_work": ("dana", {"robeGrad": ["#6fb2c4", "#57a0b4", "#3f8296"], "slipperGrad": ["#55524e", "#3a3835"]}),
 "dana_coat": ("dana", {"robeGrad": ["#9a4440", "#7e3533", "#622827"], "trimGrad": ["#efe4cf", "#d8c7a8"], "slipperGrad": ["#55524e", "#3a3835"]}),
 "lily_pj": ("lily", {"lilySweater": ["#f6b5c9", "#eb9bb4", "#d9809c"], "lilyDenim": ["#f9cdda", "#eeb0c3"]}),
}
def recolor(s, gid, cols):
    i = s.index(f'id="{gid}"'); j = s.index("Gradient>", i)
    seg = s[i:j]; k = iter(cols)
    seg = re.sub(r'stop-color="[^"]+"', lambda m: f'stop-color="{next(k, cols[-1])}"', seg)
    return s[:i] + seg + s[j:]
def element_line(s, marker):
    i = s.index(marker); j = s.index("/>", i) + 2; return i, j
rigs = {}
JOBS = [(n, n, None) for n in CFG] + [(v, b, cols) for v, (b, cols) in VARIANTS.items()]
for name, basename, cols in JOBS:
    c = CFG[basename]
    s = open(os.path.join(src, basename + ".svg")).read()
    if cols:
        for gid, cs in cols.items(): s = recolor(s, gid, cs)
    s = re.sub(r'<\?xml[^>]*>\s*', "", s)
    s = re.sub(r'\s*<rect (?:id="bg" )?width="360" height="520"[^>]*/>', "", s)
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    # mouth
    if 'id="mouth"' in s:
        a, b = group_span(s, s.index('<g id="mouth"'))
        rest = s[a:b]; rest = rest[rest.index(">")+1:-4]
    else:
        spans = [element_line(s, m) for m in c["mouthm"]]
        a, b = spans[0][0], spans[-1][1]
        rest = s[a:b]
    s = s[:a] + '<g id="mouth">__MOUTH__</g>' + s[b:]
    # brows
    if 'id="brow-l"' in s:
        for k, tag in (("brow-l", "__BL__"), ("brow-r", "__BR__")):
            i = s.index(f'id="{k}"'); i = s.rindex("<", 0, i); j = s.index("/>", i) + 2
            s = s[:i] + f'<g transform="{tag}">' + s[i:j] + "</g>" + s[j:]
    else:
        for m, tag in zip(c["brows"], ("__BL__", "__BR__")):
            i, j = element_line(s, m); s = s[:i] + f'<g transform="{tag}">' + s[i:j] + "</g>" + s[j:]
    # lids go right before the first brow wrapper (eyes are drawn before brows)
    i = s.index('<g transform="__BL__">'); s = s[:i] + "__LIDS__" + s[i:]
    # arms: wrap each arm (+hand, +accessory) in a transform group; keep hand markup for "front" redraws
    hands = {}
    for side in ("left", "right"):
        a, b = group_span(s, s.index(f'<g id="{side}-hand"'))
        hands[side] = re.sub(r'\s*id="[^"]+"', "", s[a:b], count=1)
    rarm = ""
    if basename in ARMS:
        x0, x1 = group_span(s, s.index('<g id="right-arm"')); rarm = re.sub(r'\s*id="[^"]+"', "", s[x0:x1], count=1)
        for ids, tag in zip(ARMS[basename], ("__LA__", "__RA__")):
            spans = [group_span(s, s.index(f'<g id="{k}"')) for k in ids]
            a, b = min(x[0] for x in spans), max(x[1] for x in spans)
            s = s[:a] + f'<g transform="{tag}">' + s[a:b] + "</g>" + s[b:]
    else:
        g = s.index('-and-arms"'); g = s.index(">", g) + 1
        a = g; b = group_span(s, s.index('<g id="left-hand"'))[1]
        s = s[:a] + '<g transform="__LA__">' + s[a:b] + "</g>" + s[b:]
        a = b + len('<g transform="__LA__">') + 4; b = group_span(s, s.index('<g id="right-hand"'))[1]
        s = s[:a] + '<g transform="__RA__">' + s[a:b] + "</g>" + s[b:]
    # legs: two clipped copies (left/right halves) with their own transforms
    a, b = group_span(s, s.index('<g id="legs"'))
    legs = s[a:b]; legs2 = re.sub(r'\s*id="[^"]+"', "", legs)
    s = s[:a] + '<clipPath id="clipLL"><rect x="0" y="0" width="180" height="520"/></clipPath><clipPath id="clipRL"><rect x="180" y="0" width="180" height="520"/></clipPath>' \
        + '<g transform="__LL__"><g clip-path="url(#clipLL)">' + legs + '</g></g>' \
        + '<g transform="__RL__"><g clip-path="url(#clipRL)">' + legs2 + '</g></g>' + s[b:]
    s = s.replace("</svg>", "__FRONT__</svg>")
    # head tilt wrapper
    a, b = group_span(s, s.index('<g id="head"'))
    s = s[:a] + '<g transform="__HEAD__">' + s[a:b] + "</g>" + s[b:]
    s = re.sub(r"\s*\n\s*", " ", s).strip()
    rigs[name] = dict(svg=s, rest=re.sub(r"\s*\n\s*", " ", rest).strip(),
                      lh=re.sub(r"\s*\n\s*", " ", hands["left"]), rh=re.sub(r"\s*\n\s*", " ", hands["right"]),
                      rarm=re.sub(r"\s*\n\s*", " ", rarm), hip=HIP.get(basename, 304), sh=SHOULDER.get(basename, (134, 184, 226, 184)), **{k: v for k, v in c.items() if k not in ("brows", "mouthm")})
open(out, "w").write("// generated by tools/rig_svgs.py — do not edit\nexport const RIGS: Record<string, any> = " + json.dumps(rigs, ensure_ascii=False) + ";\n")
print({k: len(v["svg"]) for k, v in rigs.items()})
