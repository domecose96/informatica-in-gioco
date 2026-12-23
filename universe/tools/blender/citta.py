"""Costruisce la città, calcola le luci con Cycles ed esporta modelli/citta.js.
   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P universe/tools/blender/citta.py -- [--lato 4096] [--campioni 256] [--prova]"""
import sys, os, math, json, random, time, base64, gzip, subprocess
QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, QUI); RAD = os.path.join(QUI, '..', '..')
import bpy, numpy as np
import forme, distretti
from forme import Gruppo, MATERIALI, LUCI, NOMI_M, NOMI_L
arg = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opz(n, d): return int(arg[arg.index(n) + 1]) if n in arg else d
LATO, CAMPIONI, PROVA, T0 = opz('--lato', 4096), opz('--campioni', 256), '--prova' in arg, time.time()
def ora(*a): print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
PASSO, PIANO = 15, .45

bpy.ops.wm.read_factory_settings(use_empty=True); forme.carica_font()
import re
testo = open(os.path.join(RAD, 'dati', 'distretti.js'), encoding='utf-8').read()
DATI = [(i, int(x), int(y), s, c, 'futuro' in r) for i, r in re.findall(r"id: '([\w-]+)', nome: [^\n]*\n([^\n]*cella: [^\n]*)", testo) for x, y in [re.search(r'cella: \[(-?\d+), (-?\d+)\]', r).groups()] for s in [re.search(r"struttura: '(\w+)'", r).group(1)] for c in [re.search(r"colore: '(\w+)'", r).group(1)]]
assert DATI, 'nessun distretto letto da dati/distretti.js'

def mondo(self, x, y, z): return [round(x + self.o[0], 3), round(y + self.o[1], 3), round(z + self.o[2], 3)]
Gruppo.mondo = mondo
def ottagono(x, y, l, s): return [(x + a, y + b) for a, b in [(-l + s, -l), (l - s, -l), (l, -l + s), (l, l - s), (l - s, l), (-l + s, l), (-l, l - s), (-l, -l + s)]]
gruppi = []
for ident, i, j, stru, col, fut in DATI:
    x, y = i * PASSO, j * PASSO; g = Gruppo(ident, x, y, PIANO); g.effetti = []; g.centro = (x, y)
    b = Gruppo('', x, y, 0)
    # piattaforma: bordo, filo di luce, lastre
    g.prisma(ottagono(0, 0, 5.75, 1.15), 'z', -PIANO, -.12, 'notte'); g.prisma(ottagono(0, 0, 5.7, 1.1), 'z', -.12, 0, 'cemento' if fut else 'pietra')
    o = ottagono(0, 0, 5.755, 1.15)
    for a, c in zip(o, o[1:] + o[:1]): n = (a[1] - c[1], c[0] - a[0]); l = math.hypot(*n); n = (-n[0] / l, -n[1] / l); g.quad((*a, -.2), (*c, -.2), (*c, -.15), (*a, -.15), (n[0], n[1], 0), 'fioca' if fut else col)
    if not fut:
        for q in range(-3, 4):  # giunti delle lastre
            for a in ((q * 1.5 - .012, -5.1, .024, 10.2), (-5.1, q * 1.5 - .012, 10.2, .024)): g.quad((a[0], a[1], .004), (a[0] + a[2], a[1], .004), (a[0] + a[2], a[1] + a[3], .004), (a[0], a[1] + a[3], .004), (0, 0, 1), 'gomma', .12)
    getattr(distretti, stru, distretti.generica)(g); gruppi.append(g)

# suolo, strade e quartieri attorno: scendono di altezza e di luce verso il buio
s = Gruppo('citta'); s.effetti = []; occ = {(d[1], d[2]) for d in DATI}; mx = max(max(abs(a), abs(b)) for a, b in occ); caso = random.Random(8086)
S = 13.0
for a in range(-6, 6):
    for b in range(-6, 6):
        if math.hypot(a + .5, b + .5) * S < 76: s.quad((a * S, b * S, 0), (a * S + S, b * S, 0), (a * S + S, b * S + S, 0), (a * S, b * S + S, 0), (0, 0, 1), 'asfalto', .8 if max(abs(a + .5), abs(b + .5)) < 3 else .3)
for i in range(-mx - 3, mx + 4):
    for j in range(-mx - 3, mx + 4):
        if (i, j) in occ or math.hypot(i, j) > mx + 3.4: continue
        x, y = i * PASSO, j * PASSO; dist = max(abs(i), abs(j)) - mx; vicino = dist <= 1; pe = .45 if vicino else .16
        s.prisma(ottagono(x, y, 5.9, 1.1), 'z', 0, .16, 'cemento', peso=pe)
        n = 3 if vicino else 2; p = 11 / n
        for a in range(n):
            for b in range(n):
                if caso.random() < .04: continue
                w, d = p * (.55 + caso.random() * .3), p * (.55 + caso.random() * .3); h = (1.0 + caso.random() ** 1.6 * 3.4) if vicino else (1.5 + caso.random() ** 1.5 * (5 + dist * 2.2)); X, Y = x - 5.5 + a * p + (p - w) / 2, y - 5.5 + b * p + (p - d) / 2
                s.scatola(X, Y, .16, w, d, h, 'notte', .05, peso=pe)
                if vicino: s.scatola(X + .25, Y + .25, .16 + h, w - .5, d - .5, .14, 'notte', .03, peso=pe); s.impianti(X + .3, Y + .3, .16 + h + .14, w - 1, d - 1, caso.randrange(9999), 2)
                s.finestre(X, Y, .3, w, d, h - .2, max(3, round(w / .42)), max(2, round(h / .5)), caso.randrange(9999), .05 if vicino else .04, .6, pu=.6, pv=.5, spente=False)
        if vicino:
            for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): s.cilindro(x + a * 5.5, y + b * 5.3, .16, .02, .95, 'notte', lati=5, c=.004, peso=.2); s.cilindro(x + a * 5.5, y + b * 5.3, 1.1, .055, .1, 'calda', lati=8, c=.01)
# segnaletica: strisce tra le strade
for v in np.arange(-mx - 1.5, mx + 1.6):
    for t in np.arange(-(mx + 1.5) * PASSO, (mx + 1.5) * PASSO, 1.6):
        for q in ((t, v * PASSO - .03, .7, .06), (v * PASSO - .03, t, .06, .7)): s.quad((q[0], q[1], .006), (q[0] + q[2], q[1], .006), (q[0] + q[2], q[1] + q[3], .006), (q[0], q[1] + q[3], .006), (0, 0, 1), 'pietra', .15)
gruppi.append(s); ora('forme pronte')

# ---- impaginazione delle pezze nella mappa delle luci
elenco = []  # (gruppo, parte, pezza)
for gi, g in enumerate(gruppi):
    for p in g.pezze: elenco.append((gi, None, p))
    for n, q in g.parti.items():
        for p in q['pezze']: elenco.append((gi, n, p))
mis = []
for gi, n, (P, N, UV, F, m, peso) in elenco:
    u = [a[0] for a in UV]; v = [a[1] for a in UV]; mis.append((min(u), min(v), max(u) - min(u), max(v) - min(v), peso))
def impagina(scala, L):
    dim = []
    for u, v, w, h, p in mis: k = scala * p ** .5; a, b = max(1, math.ceil(w * k)), max(1, math.ceil(h * k)); dim.append((a, b, 0) if a >= b else (b, a, 1))
    ordine = sorted(range(len(dim)), key=lambda i: (-dim[i][1], -dim[i][0])); pos = [None] * len(dim); x = y = 1; riga = 0
    for i in ordine:
        a, b, _ = dim[i]; a += 3; b += 3
        if a > L - 2: return None
        if x + a > L: x = 1; y += riga; riga = 0
        if y + b > L: return None
        pos[i] = (x + 1, y + 1); x += a; riga = max(riga, b)
    return dim, pos
a, b = 1.0, 200.0
for _ in range(14):
    c = (a + b) / 2
    if impagina(c, LATO): a = c
    else: b = c
dim, pos = impagina(a, LATO); ora(f'{len(elenco)} pezze, {a:.1f} punti per unità')

# ---- vertici
import collections
def assembla(filtro):
    V = {k: [] for k in ('p', 'n', 'uv', 'm', 'g')}; T = []
    for i, (gi, n, (P, N, UV, F, m, peso)) in enumerate(elenco):
        if not filtro(gi, n): continue
        b0 = len(V['p']); u0, v0, w, h, _ = mis[i]; A, B, gira = dim[i]; X, Y = pos[i]
        for p, q, t in zip(P, N, UV):
            a, b = (t[0] - u0) / (w or 1), (t[1] - v0) / (h or 1)
            if gira: a, b = b, a
            V['uv'].append((X + .5 + a * (A - 1) if A > 1 else X + .5, Y + .5 + b * (B - 1) if B > 1 else Y + .5))
        V['p'] += P; V['n'] += N; V['m'] += [NOMI_M.index(m)] * len(P); V['g'] += [gi] * len(P); T += [(b0 + a, b0 + b, b0 + c) for a, b, c in F]
    return V, T
def assembla_luci(filtro):
    V = {k: [] for k in ('p', 'n', 'm', 'g')}; T = []
    for gi, g in enumerate(gruppi):
        for n, L in [(None, g.luci)] + [(n, q['luci']) for n, q in g.parti.items()]:
            if not filtro(gi, n): continue
            for P, N, F, m, _ in L: b0 = len(V['p']); V['p'] += P; V['n'] += N; V['m'] += [NOMI_L.index(m)] * len(P); V['g'] += [gi] * len(P); T += [(b0 + a, b0 + b, b0 + c) for a, b, c in F]
    return V, T
def orienta(V, T):
    """Coordinate del browser (x, z, y): verso dei triangoli secondo le normali."""
    P, N, T = np.array(V['p'], 'f8')[:, [0, 2, 1]], np.array(V['n'], 'f8')[:, [0, 2, 1]], np.array(T, 'i8'); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    q = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); male = (q * N[T].sum(1)).sum(1) < 0; T[male] = T[male][:, [0, 2, 1]]; return P, N, T[np.linalg.norm(q, axis=1) > 1e-9]

nomi_parti = [(gi, n) for gi, g in enumerate(gruppi) for n in g.parti]
blocchi = [(None, *assembla(lambda gi, n: n is None))] + [((gi, k), *assembla(lambda a, b, gi=gi, k=k: (a, b) == (gi, k))) for gi, k in nomi_parti]
lucciole = [(None, *assembla_luci(lambda gi, n: n is None))] + [((gi, k), *assembla_luci(lambda a, b, gi=gi, k=k: (a, b) == (gi, k))) for gi, k in nomi_parti]
ora('vertici', sum(len(b[1]['p']) for b in blocchi), 'triangoli', sum(len(b[2]) for b in blocchi), '| luci', sum(len(b[1]['p']) for b in lucciole), sum(len(b[2]) for b in lucciole))

# ---- scena di Blender
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.use_light_tree = True; sc.cycles.samples = CAMPIONI
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = d.type != 'CPU'
    sc.cycles.device = 'GPU'
except Exception as e: ora('scheda grafica non disponibile', e)
img = bpy.data.images.new('luci', LATO, LATO, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
def materiale(nome, col=None, met=0, ruv=.5, em=None, forza=0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial')
    if em: e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*em, 1); e.inputs[1].default_value = forza; nt.links.new(e.outputs[0], out.inputs[0])
    else:
        # per la luce diffusa conta solo il colore: i metalli rimbalzano come superfici opache
        e = nt.nodes.new('ShaderNodeBsdfDiffuse'); c = [min(.8, v * 1.6 + .04) for v in col]; e.inputs[0].default_value = (*c, 1); nt.links.new(e.outputs[0], out.inputs[0]); t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; nt.nodes.active = t
    return m
mm = [materiale(n, *v) for n, v in MATERIALI.items()]; POT = {'calda': 3.5, 'fredda': 3, 'fioca': .3, 'testo': 4, 'schermo': .6, 'fornace': 30, 'cuore': 14, 'arancio': 9, 'ciano': 8, 'onda': 8, 'blu': 9, 'bianca': 8, 'faro': 6, 'faro_c': 6, 'ambra': 2.5}
ml = [materiale('l_' + n, em=v[0], forza=POT[n]) for n, v in LUCI.items()]
def oggetto(nome, V, T, mats, uv=True):
    P, N, T = orienta(V, T); me = bpy.data.meshes.new(nome); Q = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); me.from_pydata(Q.tolist(), [], T.tolist())
    for m in mats: me.materials.append(m)
    me.polygons.foreach_set('material_index', np.array(V['m'])[T[:, 0]].astype('i4')); me.polygons.foreach_set('use_smooth', np.ones(len(T), bool))
    if uv: l = me.uv_layers.new(name='luci'); l.data.foreach_set('uv', (np.array(V['uv'])[T.ravel()] / LATO).astype('f4').ravel())
    me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist()); me.update(); o = bpy.data.objects.new(nome, me); sc.collection.objects.link(o); return o
ogg = []
for (k, V, T), (_, VL, TL) in zip(blocchi, lucciole):
    if T: o = oggetto('b' + str(k), V, T, mm); ogg.append(o)
    if k and T: o.visible_shadow = o.visible_diffuse = False
    if TL: l = oggetto('l' + str(k), VL, TL, ml, False); l.visible_shadow = False
w = bpy.data.worlds.new('cielo'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.10, .19, .46, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42
def sole(nome, col, forza, dir, ang):
    l = bpy.data.lights.new(nome, 'SUN'); l.color = col; l.energy = forza; l.angle = math.radians(ang); o = bpy.data.objects.new(nome, l); sc.collection.objects.link(o); import mathutils; o.rotation_euler = mathutils.Vector(dir).to_track_quat('-Z', 'Y').to_euler()
sole('luna', (.50, .70, 1.0), 2.9, (.62, .30, -.70), 5)          # luce principale fredda, da sinistra
sole('tramonto', (1.0, .46, .20), .55, (-.80, .28, -.34), 9)      # controluce caldo, radente
for g in gruppi[:-1]:                                             # un alone del colore del distretto
    if g.nome == 'nuovi-distretti': continue
    c = next(d[4] for d in DATI if d[0] == g.nome); l = bpy.data.lights.new('a', 'AREA'); l.size = 7; l.energy = 260; l.color = LUCI[c][0]; o = bpy.data.objects.new('a', l); o.location = (g.centro[0] + 4, -(g.centro[1] + 4), 13); sc.collection.objects.link(o); import mathutils; o.rotation_euler = mathutils.Vector((-4, 4, -13)).to_track_quat('-Z', 'Y').to_euler()
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 3; sc.cycles.sample_clamp_indirect = 4; sc.view_settings.view_transform = 'Standard'
os.makedirs(os.path.join(RAD, 'modelli'), exist_ok=True)
if PROVA:
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.lens = 60; import mathutils
    q = opz('--distretto', -1); cx, cy, D = (*gruppi[q].centro, 24) if q >= 0 else (0, 0, 84); v = mathutils.Vector((.66, -.66, .56)).normalized(); co.location = mathutils.Vector((cx, -cy, 3 if q >= 0 else 0)) + v * D; co.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = 1200, 1000; sc.cycles.use_denoising = True; sc.cycles.samples = 40; sc.render.filepath = arg[arg.index('--prova') + 1]; bpy.ops.render.render(write_still=True); ora('prova'); sys.exit()
bpy.ops.object.select_all(action='DESELECT')
for o in ogg: o.select_set(True)
bpy.context.view_layer.objects.active = ogg[0]; bk = sc.render.bake; bk.use_pass_direct = bk.use_pass_indirect = True; bk.use_pass_color = False; bk.margin = 2; bk.use_clear = True
bpy.ops.object.bake(type='DIFFUSE'); ora('luci calcolate')
a = np.empty(LATO * LATO * 4, 'f4'); img.pixels.foreach_get(a); a = a.reshape(LATO, LATO, 4)[:, :, :3]; np.save(os.path.join(RAD, 'modelli', '_luci.npy'), a.astype('f2'))
MAX = 4.0; b = np.sqrt(np.clip(a / MAX, 0, 1)); fuori = bpy.data.images.new('w', LATO, LATO, alpha=False); fuori.colorspace_settings.name = 'sRGB'
q = np.ones((LATO, LATO, 4), 'f4'); q[:, :, :3] = b; fuori.pixels.foreach_set(q.ravel()); fuori.file_format = 'PNG'; png = os.path.join(RAD, 'modelli', '_luci.png'); fuori.filepath_raw = png; fuori.save()

# ---- esportazione
def impacca(V, T, uv):
    P, N, T = orienta(V, T); M_ = np.array(V['m'], 'u1'); G = np.array(V['g'], 'u1'); return P, N, T, M_, G, (np.array(V['uv']) / LATO * 65535).round().clip(0, 65535).astype('u2') if uv else None
QS = 400.0  # quota: 1/400 di unità
def b64(b): return base64.b64encode(b).decode()
fuso = {'solidi': [], 'luci': []}; flussi = []
for nome, elen, uv in (('solidi', blocchi, True), ('luci', lucciole, False)):
    tp, tn, tg, tu, ti = [], [], [], [], []; bv = bi = 0
    for k, V, T in elen:
        if not T: continue
        P, N, T, M_, G, U = impacca(V, T, uv); tp.append((P * QS).round().astype('i2')); tn.append((N * 127).round().astype('i1')); tg.append(np.stack([M_, G], 1)); ti.append((T + bv).astype('u4').ravel())
        if uv: tu.append(U)
        fuso[nome].append({'parte': [gruppi[k[0]].nome, k[1]] if k else None, 'da': bi, 'n': T.size}); bv += len(P); bi += T.size
    I = np.concatenate(ti); D = np.diff(I.astype('i8'), prepend=0).astype('i4')
    fl = [np.concatenate(tp).T.tobytes(), np.concatenate(tn).T.tobytes(), np.concatenate(tg).T.tobytes()] + ([np.concatenate(tu).T.tobytes()] if uv else []) + [D.tobytes()]; fuso[nome + 'V'], fuso[nome + 'I'] = bv, bi; flussi += fl
alt = {}
for g in gruppi[:-1]:
    tutti = [p for q in g.pezze + g.luci + [z for t in g.parti.values() for z in t['pezze'] + t['luci']] for p in q[0]]
    alt[g.nome] = {'alto': round(max(p[2] for p in tutti), 2), 'centro': round(max((p[2] for p in tutti if math.hypot(p[0] - g.centro[0], p[1] - g.centro[1]) < 2.4), default=4), 2)}
info = {'quota': QS, 'massima': MAX, 'distretti': [g.nome for g in gruppi[:-1]], 'celle': {d[0]: [d[1], d[2]] for d in DATI}, 'altezze': alt, 'materiali': [[*v[0], v[1], v[2]] for v in MATERIALI.values()], 'tinte': [[*v[0], v[1], v[2]] for v in LUCI.values()], 'nomiLuci': NOMI_L, 'nomiMateriali': NOMI_M,
        'parti': [{'distretto': gruppi[gi].nome, 'nome': n, 'perno': [gruppi[gi].parti[n]['perno'][a] + gruppi[gi].o[a] for a in range(3)]} for gi, n in nomi_parti], 'effetti': {g.nome: g.effetti for g in gruppi if g.effetti}, **fuso}
z = gzip.compress(b''.join(flussi), 9)
with open(os.path.join(RAD, 'modelli', 'citta.js'), 'w') as f: f.write('/* Generato da tools/blender/citta.py: non modificare a mano. */\nwindow.UNIVERSE_CITTA=' + json.dumps(info, separators=(',', ':')) + ';\nwindow.UNIVERSE_CITTA.dati="' + b64(z) + '";\n')
ora(f'geometria {len(z) / 1e6:.2f} MB compressa'); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(RAD, 'modelli', '_citta.blend')) if '--salva' in arg else None
