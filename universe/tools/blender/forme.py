"""Forme di base per la città. Coordinate della mappa: x e y a terra, z in alto (le stesse di dati/distretti.js).
Ogni forma è fatta di "pezze" rettangolari già svolte: servono a calcolare la luce in Blender senza unwrap automatico."""
import math, random
import bpy

# nome: (colore lineare, metallo, ruvidità)
MATERIALI = {
    'notte':   ((.020, .036, .085), .55, .42), 'acciaio': ((.060, .115, .250), .70, .34), 'chiaro': ((.270, .380, .560), .80, .27),
    'cromo':   ((.700, .780, .880), 1.0, .14), 'cemento': ((.040, .060, .108), .00, .78), 'pietra': ((.095, .135, .215), .00, .62),
    'vetro':   ((.008, .015, .032), .10, .05), 'rame':    ((.720, .260, .070), .75, .32), 'gomma':  ((.012, .016, .026), .00, .70),
    'bianco':  ((.400, .460, .560), .10, .36), 'asfalto': ((.012, .019, .038), .00, .30), 'verde':  ((.020, .090, .085), .00, .85),
}
# nome: (colore lineare, forza, movimento: 0 fermo, 1 respiro, 2 onda che sale, 3 lampeggio)
LUCI = {
    'calda':    ((1.0, .560, .230), 1.05, 0), 'fredda': ((.420, .700, 1.0), .85, 0), 'fioca': ((.350, .480, .800), .22, 0),
    'arancio':  ((1.0, .330, .050), 4.2, 0), 'ciano':  ((.080, .620, 1.0), 3.6, 0), 'blu':   ((.130, .340, 1.0), 4.2, 0),
    'bianca':   ((.800, .900, 1.0), 3.0, 0), 'fornace': ((1.0, .300, .045), 5.5, 1), 'onda':  ((.100, .660, 1.0), 4.4, 2),
    'faro':     ((1.0, .250, .060), 7.0, 3), 'testo':  ((.880, .940, 1.0), 1.7, 0), 'schermo': ((.012, .035, .090), 1.0, 0),
    'cuore':    ((1.0, .400, .070), 5.0, 1), 'faro_c': ((.100, .650, 1.0), 6.0, 3), 'ambra': ((1.0, .400, .110), .62, 0),
}
NOMI_M, NOMI_L = list(MATERIALI), list(LUCI)

def _norm(v):
    l = math.sqrt(sum(a * a for a in v)) or 1
    return tuple(a / l for a in v)

class Gruppo:
    """Raccoglie la geometria di un distretto. Le parti mobili hanno un nome e un perno."""
    def __init__(self, nome, ox=0, oy=0, oz=0):
        self.nome, self.o = nome, (ox, oy, oz)
        self.pezze, self.luci, self.parti, self.dove = [], [], {}, None

    def parte(self, nome, px=0, py=0, pz=0):
        """Da qui in poi le forme finiscono nella parte mobile indicata (None per tornare alla parte fissa)."""
        self.dove = nome
        if nome: self.parti.setdefault(nome, {'perno': (px, py, pz), 'pezze': [], 'luci': []})
        return self

    def _p(self, v): return (v[0] + self.o[0], v[1] + self.o[1], v[2] + self.o[2])

    def pezza(self, punti, normali, uv, facce, mat, peso=1.0):
        if mat in LUCI: return self.luce(punti, facce, mat, normali)
        dati = (list(map(self._p, punti)), normali, uv, facce, mat, peso)
        (self.parti[self.dove]['pezze'] if self.dove else self.pezze).append(dati)

    def luce(self, punti, facce, mat, normali, fase=0.0):
        dati = (list(map(self._p, punti)), normali, facce, mat, fase)
        (self.parti[self.dove]['luci'] if self.dove else self.luci).append(dati)

    # ---- facce e scatole
    def quad(self, a, b, c, d, n, mat, peso=1.0):
        w, h = math.dist(a, b), math.dist(b, c)
        self.pezza([a, b, c, d], [n] * 4, [(0, 0), (w, 0), (w, h), (0, h)], [(0, 1, 2), (0, 2, 3)], mat, peso)

    def scatola(self, x, y, z, w, d, h, mat='acciaio', c=.045, sotto=False, rientro=0, peso=1.0, sopra=None):
        """Scatola con spigoli smussati: la luce scorre sui bordi come su un oggetto vero."""
        c = min(c, w * .24, d * .24, h * .24) if c else 0
        X, Y, Z, r = x + w, y + d, z + h, rientro
        def P(i, j, k):  # angolo con rientro in cima
            q = r if k else 0
            return ((X - q if i else x + q), (Y - q if j else y + q), (Z if k else z))
        lati = [((0, 0, 1), [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)]), ((0, 1, 0), [(0, 1, 0), (1, 1, 0), (1, 1, 1), (0, 1, 1)]),
                ((1, 0, 0), [(1, 1, 0), (1, 0, 0), (1, 0, 1), (1, 1, 1)]), ((0, -1, 0), [(1, 0, 0), (0, 0, 0), (0, 0, 1), (1, 0, 1)]),
                ((-1, 0, 0), [(0, 0, 0), (0, 1, 0), (0, 1, 1), (0, 0, 1)])]
        if sotto: lati.append(((0, 0, -1), [(0, 1, 0), (1, 1, 0), (1, 0, 0), (0, 0, 0)]))
        mid = ((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
        for n, ang in lati:
            m = sopra if sopra and n[2] == 1 else mat
            pp = [P(*a) for a in ang]
            if c:
                asse = next(i for i in range(3) if n[i]); q = []
                for p, a in zip(pp, ang):
                    p = list(p)
                    for i in range(3):
                        if i != asse and not (i == 2 and a[2] == 0 and not sotto): p[i] += c if p[i] < mid[i] else -c
                    q.append(tuple(p))
                w1, h1 = math.dist(q[0], q[1]), math.dist(q[1], q[2])
                uv = [(0, 0), (w1, 0), (w1, h1), (0, h1)]
                # quattro strisce di smusso, metà per faccia: usano il bordo della pezza vicina
                punti, nor, uvs, fac = list(q), [n] * 4, list(uv), [(0, 1, 2), (0, 2, 3)]
                for i in range(4):
                    j = (i + 1) % 4; pi, pj = pp[i], pp[j]
                    if (ang[i][2] == 0 and ang[j][2] == 0) and not sotto: continue
                    vic = [0, 0, 0]
                    for k in range(3):
                        if k != asse and ang[i][k] == ang[j][k]: vic[k] = 1 if ang[i][k] else -1
                    nn = _norm([a + b for a, b in zip(n, vic)])
                    def met(p, k):  # punto a metà smusso
                        s = list(p)
                        for t in range(3):
                            if t == asse: s[t] -= n[t] * c * .5
                            elif vic[t]: s[t] -= vic[t] * c * .5
                            elif not (t == 2 and ang[k][2] == 0 and not sotto): s[t] += (c * .72 if s[t] < mid[t] else -c * .72)
                        return tuple(s)
                    b = len(punti); punti += [met(pi, i), met(pj, j)]; nor += [nn, nn]; uvs += [uv[i], uv[j]]; fac += [(i, j, b + 1), (i, b + 1, b)]
                self.pezza(punti, nor, uvs, fac, m, peso)
            else: self.quad(*pp, n, m, peso)

    def cilindro(self, cx, cy, z, r, h, mat='acciaio', r2=None, lati=32, c=.04, tappo=True, sopra=None, peso=1.0):
        r2 = r if r2 is None else r2; c = min(c, r2 * .3, h * .3); prof = [(r, z), (r2, z + h - c), (r2 - c, z + h)]; nz = (r - r2) / max(h, .001)
        for k in range(2):
            (ra, za), (rb, zb) = prof[k], prof[k + 1]; P, N, UV, F = [], [], [], []
            for i in range(lati + 1):
                a = i / lati * math.tau; co, si = math.cos(a), math.sin(a); n0 = _norm((co, si, nz)); n1 = n0 if k == 0 else (0, 0, 1)
                P += [(cx + co * ra, cy + si * ra, za), (cx + co * rb, cy + si * rb, zb)]; N += [n0, n1]; u = a * (r + r2) / 2; UV += [(u, 0), (u, max(abs(zb - za), .05))]
                if i: b = i * 2; F += [(b - 2, b, b + 1), (b - 2, b + 1, b - 1)]
            self.pezza(P, N, UV, F, mat, peso)
        if tappo: self.disco(cx, cy, z + h, r2 - c, sopra or mat, lati, peso)

    def disco(self, cx, cy, z, r, mat, lati=32, peso=1.0, giu=False):
        P = [(cx, cy, z)] + [(cx + math.cos(i / lati * math.tau) * r, cy + math.sin(i / lati * math.tau) * r, z) for i in range(lati)]
        self.pezza(P, [(0, 0, -1 if giu else 1)] * len(P), [(p[0] - cx + r, p[1] - cy + r) for p in P], [(0, i + 1, (i + 1) % lati + 1) for i in range(lati)], mat, peso)

    def giro(self, cx, cy, profilo, mat, lati=40, da=0, a=math.tau, peso=1.0):
        """Solido di rotazione da un profilo [(raggio, quota), ...]."""
        L = [0]
        for p, q in zip(profilo, profilo[1:]): L.append(L[-1] + math.dist(p, q))
        P, N, UV, F, n = [], [], [], [], len(profilo); R = max(p[0] for p in profilo)
        for i in range(lati + 1):
            t = da + (a - da) * i / lati; co, si = math.cos(t), math.sin(t)
            for k, (r, z) in enumerate(profilo):
                p0, p1 = profilo[max(0, k - 1)], profilo[min(n - 1, k + 1)]; dr, dz = p1[0] - p0[0], p1[1] - p0[1]
                P.append((cx + co * r, cy + si * r, z)); N.append(_norm((co * dz, si * dz, -dr))); UV.append((t * R, L[k]))
                if i and k: b = i * n + k; F += [(b - n - 1, b - 1, b), (b - n - 1, b, b - n)]
        self.pezza(P, N, UV, F, mat, peso)

    def tubo(self, punti, r, mat, lati=8, chiuso=False, peso=.6):
        """Tubo lungo una linea spezzata o curva."""
        n = len(punti); P, N, UV, F = [], [], [], []; l = 0; m = n + 1 if chiuso else n
        for i in range(m):
            p = punti[i % n]; a = punti[(i - 1) % n] if chiuso or i else p; b = punti[(i + 1) % n] if chiuso or i < n - 1 else p
            t = _norm([b[k] - a[k] for k in range(3)]); su = (0, 0, 1) if abs(t[2]) < .95 else (1, 0, 0)
            u = _norm((t[1] * su[2] - t[2] * su[1], t[2] * su[0] - t[0] * su[2], t[0] * su[1] - t[1] * su[0])); v = (t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0])
            if i: l += math.dist(p, punti[(i - 1) % n])
            for k in range(lati + 1):
                q = k / lati * math.tau; d = tuple(u[j] * math.cos(q) + v[j] * math.sin(q) for j in range(3))
                P.append(tuple(p[j] + d[j] * r for j in range(3))); N.append(d); UV.append((l, k / lati * math.tau * r))
                if i and k: b0 = i * (lati + 1) + k; F += [(b0 - lati - 2, b0 - 1, b0), (b0 - lati - 2, b0, b0 - lati - 1)]
        self.pezza(P, N, UV, F, mat, peso)

    def prisma(self, sagoma, asse, da, a, mat, bordo=None, peso=1.0):
        """Sagoma 2D convessa estrusa: asse 'x' (sagoma in y,z), 'y' (x,z) o 'z' (x,y)."""
        def P(u, v, t): return {'x': (t, u, v), 'y': (u, t, v), 'z': (u, v, t)}[asse]
        cu, cv = sum(p[0] for p in sagoma) / len(sagoma), sum(p[1] for p in sagoma) / len(sagoma); n = len(sagoma); m0 = min(p[0] for p in sagoma), min(p[1] for p in sagoma)
        for t, s in ((da, -1), (a, 1)):
            if asse == 'z' and s < 0: continue
            nn = {'x': (s, 0, 0), 'y': (0, s, 0), 'z': (0, 0, s)}[asse]
            self.pezza([P(u, v, t) for u, v in sagoma], [nn] * n, [(u - m0[0], v - m0[1]) for u, v in sagoma], [(0, i, i + 1) for i in range(1, n - 1)], mat, peso)
        for i in range(n):
            (u0, v0), (u1, v1) = sagoma[i], sagoma[(i + 1) % n]; nu, nv = v1 - v0, u0 - u1
            if nu * ((u0 + u1) / 2 - cu) + nv * ((v0 + v1) / 2 - cv) < 0: nu, nv = -nu, -nv
            nn = _norm(P(nu, nv, 0)); m = (bordo or {}).get(i, mat)
            if m: self.quad(P(u0, v0, da), P(u1, v1, da), P(u1, v1, a), P(u0, v0, a), nn, m, peso)

    # ---- dettagli delle facciate: lato S (+y), E (+x), N (-y), W (-x)
    def lato(self, x, y, w, d, lato, fuori=.012):
        """Funzione (u, v) -> punto sul lato, con u che va da sinistra a destra per chi guarda da fuori."""
        return {'S': (lambda u, v: (x + u, y + d + fuori, v), w, (0, 1, 0)), 'E': (lambda u, v: (x + w + fuori, y + d - u, v), d, (1, 0, 0)),
                'N': (lambda u, v: (x + w - u, y - fuori, v), w, (0, -1, 0)), 'W': (lambda u, v: (x - fuori, y + u, v), d, (-1, 0, 0))}[lato]

    def targhetta(self, x, y, w, d, lato, u0, v0, larga, alta, mat, fuori=.012):
        f, _, n = self.lato(x, y, w, d, lato, fuori); a = [(u0, v0), (u0 + larga, v0), (u0 + larga, v0 + alta), (u0, v0 + alta)]
        self.quad(*[f(*q) for q in a], n, mat, .4)

    def finestre(self, x, y, z, w, d, h, colonne, righe, seme=1, quota=.5, caldo=.5, lati='SENW', pu=.68, pv=.6, fuori=.012, spente=True):
        caso = random.Random(seme)
        for l in lati:
            f, larga, n = self.lato(x, y, w, d, l, fuori); q = max(1, round(colonne * larga / w)); du, dv = larga / q, h / righe; gruppi = {}
            for i in range(q):
                for j in range(righe):
                    s = caso.random(); m = ('calda' if caso.random() < caldo else 'fredda') if s < quota else ('fioca' if s < quota + .10 else None)
                    if m is None and not spente: continue
                    if m is None: continue
                    u0, v0 = du * (i + (1 - pu) / 2), z + dv * (j + (1 - pv) / 2); gruppi.setdefault(m, []).append([f(*a) for a in ((u0, v0), (u0 + du * pu, v0), (u0 + du * pu, v0 + dv * pv), (u0, v0 + dv * pv))])
            for m, quads in gruppi.items():
                self.luce([p for r in quads for p in r], [t for i in range(len(quads)) for t in ((i * 4, i * 4 + 1, i * 4 + 2), (i * 4, i * 4 + 2, i * 4 + 3))], m, [n] * (4 * len(quads)))

    def torre(self, x, y, z, w, d, h, piani, campate, mat='acciaio', seme=1, quota=.42, caldo=.5, lati='SENW', lesene=True):
        """Edificio a facciata continua: vetro scuro, solai sporgenti, lesene e stanze accese."""
        self.scatola(x, y, z, w, d, h, 'vetro', 0); p = h / piani; s = .05
        for i in range(piani + 1): self.scatola(x - s, y - s, z + p * i - (.05 if i else 0), w + s * 2, d + s * 2, .09 if i < piani else .16, mat, .018 if i < piani else .035, sotto=True, peso=.7)
        if lesene:
            for l in 'SENW':
                f, larga, _ = self.lato(x, y, w, d, l, .035); q = max(1, round(campate * larga / w))
                for i in range(q + 1): a = f(larga * i / q, 0); g = .1 if i in (0, q) else .045; self.scatola(a[0] - g / 2, a[1] - g / 2, z, g, g, h, mat, 0, peso=.4)
        self.finestre(x, y, z + .06, w, d, h - .06, campate, piani, seme, quota, caldo, lati, .8, .72, .015)

    def ringhiera(self, x, y, z, w, d, h=.16, mat='chiaro'):
        for a in ((x, y, x + w, y), (x + w, y, x + w, y + d), (x + w, y + d, x, y + d), (x, y + d, x, y)): self.tubo([(a[0], a[1], z + h), (a[2], a[3], z + h)], .014, mat, 5, peso=.2)
        for i in range(5):
            for q in ((x + w * i / 4, y), (x + w * i / 4, y + d), (x, y + d * i / 4), (x + w, y + d * i / 4)): self.scatola(q[0] - .012, q[1] - .012, z, .024, .024, h, mat, 0, peso=.2)

    def impianti(self, x, y, z, w, d, seme=1, quanti=4):
        """Macchine sul tetto: danno scala e rompono le superfici vuote."""
        c = random.Random(seme)
        for _ in range(quanti):
            a, b, k = .22 + c.random() * .3, .22 + c.random() * .3, .12 + c.random() * .2; X, Y = x + c.random() * (w - a), y + c.random() * (d - b)
            self.scatola(X, Y, z, a, b, k, c.choice(['chiaro', 'notte', 'pietra']), .02, peso=.5)
            if c.random() < .5: self.cilindro(X + a / 2, Y + b / 2, z + k, min(a, b) * .32, .05, 'gomma', lati=14, c=.01, peso=.3)

    def testo(self, scritta, x, y, w, d, lato, u, v, alta, mat='testo', centro=True, mono=False, fuori=.03, orizzontale=None):
        """Scritta vera, in rilievo di luce. orizzontale=(cx, cy, z) la stende a terra."""
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = scritta; cu.size = alta * 1.36; cu.resolution_u = 2
        cu.font = FONT['mono' if mono else 'titoli']; cu.align_x = 'CENTER' if centro else 'LEFT'; cu.align_y = 'CENTER'
        ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob); me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
        q = [tuple(a.co[:2]) for a in me.vertices]; F = [tuple(t.vertices) for t in me.loop_triangles]
        if orizzontale: cx, cy, z = orizzontale; P, n = [(cx + a, cy - b, z) for a, b in q], (0, 0, 1)
        else: f, _, n = self.lato(x, y, w, d, lato, fuori); P = [f(u + a, v + b) for a, b in q]
        self.pezza(P, [n] * len(P), [(0, 0)] * len(P), F, mat); bpy.data.objects.remove(ob); bpy.data.curves.remove(cu)

FONT = {}
def carica_font():
    import os
    base = bpy.utils.system_resource('DATAFILES', path='fonts')
    nomi = sorted(os.listdir(base))
    def trova(*chiavi): return next((os.path.join(base, n) for k in chiavi for n in nomi if k.lower() in n.lower()), None)
    for k, v in {'titoli': trova('Inter'), 'mono': trova('DejaVuSansMono', 'Mono')}.items():
        FONT[k] = bpy.data.fonts.load(v) if v else bpy.data.fonts.load('<builtin>')
    print('font', {k: v.filepath for k, v in FONT.items()})
