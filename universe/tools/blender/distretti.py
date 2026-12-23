"""I distretti, uno per funzione. Il nome della funzione è il campo "struttura" di dati/distretti.js.
Centro in (0, 0), piattaforma da -5.7 a 5.7; i lati S (+y) ed E (+x) guardano la vista iniziale."""
import math, random
from forme import Gruppo
M = math

def lampione(g, x, y, luce='calda'):
    g.cilindro(x, y, 0, .07, .08, 'gomma', lati=10, c=.01, peso=.3); g.cilindro(x, y, .08, .022, .95, 'notte', lati=6, c=.004, peso=.2); g.cilindro(x, y, 1.03, .06, .12, luce, lati=10, c=.01)

def albero(g, x, y, s=1, seme=1):
    c = random.Random(seme); g.cilindro(x, y, 0, .035 * s, .4 * s, 'gomma', lati=6, c=.004, peso=.2)
    for i, (r, z) in enumerate([(.3, .3), (.24, .55), (.15, .8)]): r *= s * (.9 + c.random() * .2); g.giro(x, y, [(r * .55, z * s), (r, (z + .1) * s), (r * .7, (z + .26) * s), (.01, (z + .4) * s)], 'verde', 9, peso=.6)

def persone(g, seme, area, quante):
    c = random.Random(seme); x0, y0, x1, y1 = area
    for _ in range(quante): x, y = c.uniform(x0, x1), c.uniform(y0, y1); g.cilindro(x, y, 0, .045, .2, c.choice(['chiaro', 'rame', 'bianco', 'acciaio']), r2=.028, lati=6, c=.01, peso=.2); g.cilindro(x, y, .21, .032, .06, 'chiaro', lati=6, c=.015, peso=.2)

def examlab(g):
    # basamento e gradinata
    g.scatola(-4.4, -4.2, 0, 8.2, 7.4, .22, 'pietra', .05); g.scatola(-4.4, 3.2, 0, 4.6, .45, .11, 'pietra', .03)
    # torre principale: due volumi sfalsati con uno schermo che scende sulla facciata
    g.torre(-2.6, -3.0, .22, 3.7, 3.9, 9.0, 18, 9, 'chiaro', 11, .13, 0); g.scatola(-2.75, -3.15, 9.22, 4.0, 4.2, .35, 'acciaio', .06)
    g.torre(-2.2, -2.6, 9.57, 2.9, 3.1, 1.5, 3, 7, 'acciaio', 12, .3, 0); g.scatola(-2.35, -2.75, 11.07, 3.2, 3.4, .22, 'chiaro', .05)
    for z in (9.2, 11.04): g.targhetta(-2.75, -3.15, 4.0, 4.2, 'S', .1, z + .1, 3.8, .06, 'arancio', .02) if z < 10 else None
    g.targhetta(-2.75, -3.15, 4.0, 4.2, 'E', .1, 9.3, 4.0, .06, 'arancio', .02)
    g.cilindro(-.75, -1.05, 11.29, .75, .1, 'pietra', lati=28); g.impianti(-2.1, -2.5, 11.29, 2.6, .8, 5, 4); g.cilindro(-.75, -1.05, 11.39, .1, 2.1, 'chiaro', r2=.03, lati=10); g.cilindro(-.75, -1.05, 13.49, .06, .12, 'faro', lati=10)
    # schermo con codice C++ vero
    g.scatola(-2.45, .9, 3.0, 3.4, .16, 5.9, 'gomma', .05, sotto=True); L = (-2.45, .9, 3.4, .16)
    g.targhetta(*L, 'S', .14, 3.14, 3.12, 5.62, 'schermo', .012)
    for i, c in enumerate(('arancio', 'ciano', 'blu')): g.targhetta(*L, 'S', .3 + i * .17, 8.44, .09, .09, c, .02)
    righe = [(0, 'int main() {', 'ciano'), (1, 'string nome;', 'testo'), (1, 'cin >> nome;', 'testo'), (1, 'for (int i=0;', 'arancio'), (1, '  i<8; i++) {', 'arancio'), (2, 'prova(i);', 'testo'), (1, '}', 'arancio'), (1, 'return 0;', 'ciano'), (0, '}', 'ciano')]
    for i, (r, t, m) in enumerate(righe): g.testo(t.strip(), *L, 'S', .34 + r * .26 + (.26 if t[0] == ' ' else 0), 8.0 - i * .54, .24, m, False, True, .025)
    g.testo('EXAM LAB', -4.1, 1.3, 5.0, 1.75, 'S', 2.5, 1.9, .62, 'testo'); g.targhetta(-4.1, 1.3, 5.0, 1.9, 'S', .1, 1.42, 4.8, .05, 'arancio', .02)
    # ala dei laboratori
    g.torre(1.3, -2.6, .22, 2.3, 4.6, 3.6, 7, 6, 'acciaio', 13, .2, 0); g.scatola(1.2, -2.7, 3.82, 2.5, 4.8, .16, 'chiaro', .04); g.ringhiera(1.3, -2.6, 3.98, 2.3, 4.6); g.impianti(1.5, -2.2, 3.98, 1.8, 2.2, 4, 5)
    # atrio vetrato
    g.scatola(-3.9, 1.5, .22, 4.6, 1.5, 1.15, 'vetro', 0); g.finestre(-3.9, 1.5, .26, 4.6, 1.5, 1.05, 10, 1, 3, 1, .9, 'SEW', .86, .82); g.scatola(-4.1, 1.3, 1.37, 5.0, 1.9, .14, 'chiaro', .04, sotto=True)
    g.scatola(-4.1, -3.4, .22, 1.2, 4.2, 1.7, 'acciaio'); g.finestre(-4.1, -3.4, .4, 1.2, 4.2, 1.3, 2, 2, 8, .7, .5, 'SNW')
    # i cinque linguaggi: totem lungo la strada
    for i, (t, m) in enumerate([('C', 'ciano'), ('C++', 'arancio'), ('PY', 'ciano'), ('JAVA', 'arancio'), ('SQL', 'ciano')]):
        x = -4.5 + i * 1.55; g.scatola(x, 4.2, 0, 1.15, .5, .72, 'notte', .05); g.testo(t, x, 4.2, 1.15, .5, 'S', .575, .38, .27, m, True, True); g.targhetta(x, 4.2, 1.15, .5, 'S', .1, .1, .95, .035, m, .015)
    for x, y in ((3.9, 4.4), (4.7, 1.6), (4.7, -1.6), (-5, .4)): lampione(g, x, y)
    for i, (x, y) in enumerate([(4.6, 3.4), (4.7, .2), (4.6, -3.2), (-5.0, 2.6), (-5, -2), (3.3, 3.0), (2.4, 2.8)]): albero(g, x, y, .95, i + 3)
    persone(g, 2, (-4.2, 3.3, 3.6, 4.0), 16)

def foundry(g):
    # capannone con tetto a denti di sega
    x, y, w, d, h = -4.6, -3.4, 6.0, 4.9, 2.7
    g.scatola(x, y, 0, w, d, h, 'acciaio', .05)
    for i in range(13): a = x + .1 + i * (w - .3) / 12; g.scatola(a, y + d, 0, .09, .07, h, 'notte', 0, peso=.4)
    for i in range(10): a = y + .1 + i * (d - .3) / 9; g.scatola(x + w, a, 0, .07, .09, h, 'notte', 0, peso=.4)
    n = 5; p = w / n
    for i in range(n):
        a = x + i * p; g.prisma([(a, h), (a + p, h), (a + p, h + 1.35)], 'y', y, y + d, 'acciaio', {0: None, 1: 'vetro', 2: 'chiaro'})
        q = 7
        for j in range(q): v = d / q; g.quad((a + p + .015, y + v * j + v * .94, h + .14), (a + p + .015, y + v * j + v * .06, h + .14), (a + p + .015, y + v * j + v * .06, h + 1.2), (a + p + .015, y + v * j + v * .94, h + 1.2), (1, 0, 0), 'ambra')
        g.scatola(a + p - .06, y - .06, h + 1.3, .12, d + .12, .1, 'chiaro', .02, sotto=True, peso=.5)
    # portone del forno, scritta, finestre
    g.scatola(-1.55, 1.5, 0, 2.5, .2, 2.25, 'gomma', .04); g.targhetta(-1.55, 1.5, 2.5, .2, 'S', .22, 0.02, 2.06, 1.95, 'fornace', .01)
    for i in range(6): g.scatola(-1.3 + i * .36, 1.68, 0, .05, .07, 2.0, 'gomma', 0, peso=.3)
    for j in range(2): g.scatola(-1.33, 1.69, .65 + j * .65, 2.06, .06, .05, 'gomma', 0, sotto=True, peso=.3)
    g.testo('C/C++', x, y, w, d + .07, 'S', 1.5, 1.72, .72, 'testo'); g.targhetta(x, y, w, d, 'S', .55, 1.16, 1.9, .06, 'arancio', .09)
    g.finestre(x, y, .7, w, d, 1.4, 9, 2, 7, .5, 1, 'E', .6, .66, .02)
    # ciminiere con anelli
    for cx, cy, r, a in ((2.35, -3.3, .56, 7.4), (3.75, -3.5, .44, 5.9)):
        g.cilindro(cx, cy, 0, r * 1.7, .4, 'pietra', lati=28); g.cilindro(cx, cy, .4, r, a, 'acciaio', r2=r * .74, lati=32); g.giro(cx, cy, [(r * .74, a + .3), (r * .86, a + .36), (r * .86, a + .62), (r * .6, a + .62), (r * .56, a + .2)], 'chiaro', 32)
        for z in (.62, .8): rr = r * (1 - .26 * z) + .03; g.giro(cx, cy, [(rr, a * z), (rr + .03, a * z + .02), (rr + .03, a * z + .12), (rr, a * z + .14)], 'arancio', 32)
        for k in range(1, 5): rr = r * (1 - .26 * k / 5) + .02; g.giro(cx, cy, [(rr - .02, a * k / 5), (rr + .03, a * k / 5 + .02), (rr + .03, a * k / 5 + .08), (rr - .02, a * k / 5 + .1)], 'notte', 24, peso=.4)
        g.effetti.append({'tipo': 'vapore', 'p': g.mondo(cx, cy, a + .7)})
    # crogiolo e tubazioni
    g.cilindro(3.5, .3, 0, 1.25, .25, 'pietra', lati=36); g.giro(3.5, .3, [(.72, .25), (1.0, .8), (1.06, 1.75), (1.16, 1.78), (1.16, 1.98), (.92, 1.98), (.9, 1.6)], 'chiaro', 40); g.disco(3.5, .3, 1.72, .91, 'fornace', 36)
    for z in (.8, 1.35): g.giro(3.5, .3, [(1.0, z), (1.12, z + .02), (1.12, z + .12), (1.0, z + .14)], 'notte', 36, peso=.5)
    for k, yy in enumerate((-1.3, -1.6, -1.9)): g.tubo([(1.4, yy, 1.0 + k * .28), (2.2, yy, 1.0 + k * .28), (2.35, yy - .1, 1.0 + k * .28), (2.35, -3.0, 1.0 + k * .28)], .09, ['rame', 'chiaro', 'rame'][k], 10)
    g.tubo([(3.5, -.7, 1.2), (3.5, -1.6, 1.2), (3.5, -1.8, 1.4), (3.5, -1.8, 2.4), (3.55, -2.4, 2.6), (3.7, -3.2, 2.6)], .15, 'chiaro', 12)
    # nastro trasportatore con le casse (le casse scorrono)
    g.scatola(-5.0, 2.55, .34, 7.3, .85, .12, 'gomma', .03, sotto=True); g.scatola(-5.0, 2.46, .3, 7.3, .09, .24, 'chiaro', .02, sotto=True); g.scatola(-5.0, 3.4, .3, 7.3, .09, .24, 'chiaro', .02, sotto=True); g.targhetta(-5, 2.46, 7.3, 1.03, 'S', .1, .4, 7.1, .04, 'arancio', .012)
    for i in range(8): 
        for yy in (2.55, 3.3): g.scatola(-4.9 + i * .98, yy, 0, .1, .1, .32, 'notte', 0, peso=.3)
    for i in range(4):
        cx = -4.4 + i * 1.75; g.parte(f'cassa{i}', cx, 2.97, .46); g.scatola(cx - .28, 2.69, .46, .56, .56, .5, 'rame', .04); g.scatola(cx - .3, 2.92, .45, .6, .1, .53, 'notte', .01, peso=.4)
    g.parte(None)
    # braccio robotico articolato
    bx, by = 3.2, 3.4; g.cilindro(bx, by, 0, .85, .22, 'pietra', lati=32); g.cilindro(bx, by, .22, .62, .3, 'notte', lati=32); g.giro(bx, by, [(.63, .3), (.66, .32), (.66, .37), (.63, .39)], 'arancio', 32)
    g.parte('braccio', bx, by, 0); g.cilindro(bx, by, .52, .46, .34, 'rame', lati=28); g.scatola(bx - .28, by - .3, .8, .56, .16, .62, 'rame', .04); g.scatola(bx - .28, by + .14, .8, .56, .16, .62, 'rame', .04)
    def asta(a, b, r, m): g.tubo([a, b], r, m, 12, peso=1)
    asta((bx, by - .34, 1.22), (bx, by + .34, 1.22), .24, 'chiaro'); asta((bx, by, 1.22), (bx - .55, by, 3.0), .19, 'rame'); asta((bx + .16, by, 1.4), (bx - .3, by, 2.8), .06, 'cromo')
    asta((bx - .55, by - .26, 3.0), (bx - .55, by + .26, 3.0), .23, 'chiaro'); asta((bx - .55, by, 3.0), (bx - 1.9, by, 2.5), .14, 'rame'); asta((bx - 1.9, by - .15, 2.5), (bx - 1.9, by + .15, 2.5), .16, 'chiaro'); asta((bx - 1.9, by, 2.5), (bx - 1.95, by, 1.95), .08, 'notte')
    g.scatola(bx - 2.2, by - .1, 1.8, .5, .2, .14, 'chiaro', .02, sotto=True); g.scatola(bx - 2.2, by - .07, 1.45, .08, .14, .36, 'cromo', .01, sotto=True); g.scatola(bx - 1.78, by - .07, 1.45, .08, .14, .36, 'cromo', .01, sotto=True); g.parte(None)
    for x0, y0, a in ((-4.8, 4.3, .5), (-4.1, 4.35, .42), (-4.55, 4.3, 0)): 
        if a: g.scatola(x0, y0, 0, a, a, a, 'rame', .03)
    for x0, y0 in ((-5, 1.9), (1.7, 4.6), (4.9, 1.9), (4.9, -2)): lampione(g, x0, y0)
    persone(g, 5, (-3.4, 3.8, 1.8, 4.9), 9)

def academy(g):
    # tre gradoni, colonnato, trabeazione e cupola sopra un tamburo di finestre
    for i in range(4): q = .22 * i; g.scatola(-4.5 + q, -4.5 + q, .16 * i, 8.0 - q * 2, 8.4 - q * 2, .16, 'pietra', .025)
    b = .64; g.scatola(-2.6, -2.8, b, 4.2, 5.0, 2.9, 'acciaio', .04)
    for l, q in (('S', 4), ('E', 5)):
        larga = 4.2 if l == 'S' else 5.0
        for i in range(q): u = larga / q; g.targhetta(-2.6, -2.8, 4.2, 5.0, l, u * i + u * .22, b + .3, u * .56, 2.1, 'calda'); g.targhetta(-2.6, -2.8, 4.2, 5.0, l, u * i + u * .485, b + .3, u * .03, 2.1, 'gomma', .02)
    def colonna(x, y):
        g.scatola(x - .27, y - .27, b, .54, .54, .12, 'bianco', .02, peso=.7)
        P, k = [], 16
        g.giro(x, y, [(.25, b + .12), (.25, b + .18), (.2, b + .24), (.205, b + 1.2), (.17, b + 2.7), (.2, b + 2.76), (.26, b + 2.84)], 'bianco', 18, peso=.8); g.scatola(x - .28, y - .28, b + 2.84, .56, .56, .1, 'bianco', .02, sotto=True, peso=.7)
    for i in range(6): colonna(-3.35 + i * 1.14, 3.05); colonna(-3.35 + i * 1.14, -3.65)
    for i in range(1, 6): colonna(2.35, -3.65 + i * 1.115); colonna(-3.35, -3.65 + i * 1.115)
    t = b + 2.94; g.scatola(-3.75, -4.05, t, 6.5, 7.5, .62, 'chiaro', .05, sotto=True); g.scatola(-3.95, -4.25, t + .62, 6.9, 7.9, .2, 'bianco', .05, sotto=True); g.scatola(-3.3, -3.6, t + .82, 5.6, 6.6, .34, 'acciaio', .05)
    g.testo('JAVA ACADEMY', -3.75, -4.05, 6.5, 7.5, 'S', 3.25, t + .31, .36, 'testo'); g.targhetta(-3.75, -4.05, 6.5, 7.5, 'E', .3, t + .27, 6.9, .07, 'arancio')
    cx, cy, z = -.5, -.3, t + 1.16
    g.cilindro(cx, cy, z, 2.35, .25, 'pietra', lati=56); g.cilindro(cx, cy, z + .25, 1.95, .95, 'vetro', lati=56, c=.01); g.cilindro(cx, cy, z + 1.2, 2.2, .18, 'bianco', lati=56)
    for i in range(20):
        a = i / 20 * M.tau; g.cilindro(cx + M.cos(a) * 2.02, cy + M.sin(a) * 2.02, z + .25, .07, .95, 'bianco', lati=8, c=.01, peso=.4)
        a += M.pi / 20; u, v = M.cos(a), M.sin(a); r = 1.975; k = .2; g.quad((cx + u * r - v * k * -1, cy + v * r + u * k * -1, z + .36), (cx + u * r - v * k, cy + v * r + u * k, z + .36), (cx + u * r - v * k, cy + v * r + u * k, z + 1.1), (cx + u * r - v * k * -1, cy + v * r + u * k * -1, z + 1.1), (u, v, 0), 'calda')
    R = 2.02; g.giro(cx, cy, [(R * M.cos(a * M.pi / 28), z + 1.38 + R * 1.02 * M.sin(a * M.pi / 28)) for a in range(13)], 'acciaio', 56)
    for i in range(16): a = i / 16 * M.tau; g.tubo([(cx + M.cos(a) * (R + .015) * M.cos(q * M.pi / 28), cy + M.sin(a) * (R + .015) * M.cos(q * M.pi / 28), z + 1.38 + (R + .015) * 1.02 * M.sin(q * M.pi / 28)) for q in range(13)], .035, 'rame', 6, peso=.3)
    zz = z + 1.38 + R; g.cilindro(cx, cy, zz - .06, .52, .12, 'bianco', lati=24); g.cilindro(cx, cy, zz + .06, .3, .55, 'cuore', lati=20)
    for i in range(6): a = i / 6 * M.tau; g.cilindro(cx + M.cos(a) * .38, cy + M.sin(a) * .38, zz + .06, .04, .56, 'bianco', lati=6, c=.005, peso=.3)
    g.giro(cx, cy, [(.52, zz + .62), (.5, zz + .7), (.2, zz + .98), (.03, zz + 1.25), (.02, zz + 1.8)], 'rame', 24)
    # quattro obelischi: le quattro missioni, più il cavalletto dell'Atelier
    for i in range(4): x, y = 4.55, 3.6 - i * 2.1; g.scatola(x - .42, y - .42, 0, .84, .84, .26, 'pietra', .04); g.scatola(x - .27, y - .27, .26, .54, .54, 1.9, 'acciaio', .02, rientro=.12); g.cilindro(x, y, 2.16, .14, .28, 'cuore' if i < 2 else 'fioca', r2=.02, lati=4, c=.004); g.targhetta(x - .42, y - .42, .84, .84, 'E', .2, .1, .44, .06, 'arancio' if i < 2 else 'fioca')
    for i in range(4): lampione(g, -3.6 + i * 1.9, 4.7)
    for i, (x, y) in enumerate([(-5, 3.5), (-5, 1.6), (-5, -.4), (-5, -2.4), (4.7, -4.6), (3.3, 4.8)]): albero(g, x, y, 1.05, i)
    persone(g, 9, (-3.2, 4.0, 3.4, 5.1), 18)

def data(g):
    def silo(cx, cy, r, livelli, h=1.45):
        g.cilindro(cx, cy, 0, r + .38, .28, 'pietra', lati=52); z = .28
        for i in range(livelli):
            g.cilindro(cx, cy, z, r, h - .2, 'acciaio' if i % 2 else 'notte', lati=60, c=.05, tappo=True); g.cilindro(cx, cy, z + h - .2, r - .1, .2, 'gomma', lati=48, c=.004, tappo=False); g.giro(cx, cy, [(r - .06, z + h - .15), (r - .03, z + h - .15), (r - .03, z + h - .05), (r - .06, z + h - .05)], 'onda', 60)
            q = int(r * 15)  # cassetti e spie
            for k in range(q):
                a = k / q * M.tau; u, v = M.cos(a), M.sin(a); rr = r + .012; k2 = r * M.pi / q * .72; za, zb = z + .16, z + h - .42
                if (k * 7 + i * 3) % 5: g.quad((cx + u * rr + v * k2, cy + v * rr - u * k2, za), (cx + u * rr - v * k2, cy + v * rr + u * k2, za), (cx + u * rr - v * k2, cy + v * rr + u * k2, zb), (cx + u * rr + v * k2, cy + v * rr - u * k2, zb), (u, v, 0), 'chiaro' if (k + i) % 7 == 0 else 'notte', .5)
                if (k * 5 + i) % 3 == 0: rr += .012; kk = k2 * .5; g.quad((cx + u * rr + v * kk, cy + v * rr - u * kk, zb - .12), (cx + u * rr - v * kk, cy + v * rr + u * kk, zb - .12), (cx + u * rr - v * kk, cy + v * rr + u * kk, zb - .06), (cx + u * rr + v * kk, cy + v * rr - u * kk, zb - .06), (u, v, 0), 'arancio' if (k + i) % 4 == 0 else 'ciano')
            z += h
        g.cilindro(cx, cy, z, r, .3, 'chiaro', lati=60, c=.07); g.cilindro(cx, cy, z + .3, r * .78, .08, 'vetro', lati=48, c=.02); g.giro(cx, cy, [(r * .8, z + .3), (r * .86, z + .3), (r * .86, z + .36), (r * .8, z + .36)], 'ciano', 56)
        for k in range(8): a = k / 8 * M.tau; g.scatola(cx + M.cos(a) * r * .4 - .04, cy + M.sin(a) * r * .4 - .04, z + .38, .08, .08, .05, 'bianca', 0)
        g.cilindro(cx, cy, z + .38, r * .22, .18, 'chiaro', lati=24); return z + .4
    silo(-1.7, -1.9, 2.1, 5); silo(2.9, -2.9, 1.5, 3); silo(-3.4, 2.5, 1.35, 2)
    # passerelle tra i silo
    g.tubo([(.2, -2.5, 3.6), (1.6, -2.75, 3.6)], .2, 'chiaro', 14); g.tubo([(-2.5, .1, 2.2), (-3, 1.3, 2.2)], .2, 'chiaro', 14)
    # rack: file di server con spie
    c = random.Random(4)
    for i in range(4):
        x, y, w, d, h = .1 + i * 1.18, .55, .66, 2.9, 2.0 - (i % 2) * .25; g.scatola(x, y, 0, w, d, h, 'gomma', .035)
        for l, larga in (('E', d), ('S', w), ('W', d)):
            for r in range(9):
                v = .16 + r * (h - .26) / 9; g.targhetta(x, y, w, d, l, .06, v, larga - .12, .012, 'acciaio', .006)
                for k in range(int(larga * 5)):
                    if c.random() < .62: g.targhetta(x, y, w, d, l, .1 + k * .195, v + .07, .06 + c.random() * .07, .035, c.choice(['ciano', 'ciano', 'arancio', 'blu', 'fredda']), .012)
        g.targhetta(x, y, w, d, 'S', .06, h - .06, w - .12, .03, 'ciano')
    # muro d'ingresso con l'interrogazione
    g.scatola(-1.9, 4.25, 0, 6.2, .5, .95, 'notte', .05); g.testo('SELECT * FROM citta;', -1.9, 4.25, 6.2, .5, 'S', 3.1, .5, .36, 'ciano', True, True); g.targhetta(-1.9, 4.25, 6.2, .5, 'S', .3, .16, 5.6, .035, 'ciano')
    # tubi luminosi a terra dai silo ai rack
    for k, x in enumerate((.43, 1.61, 2.79)): g.tubo([(x, .55, .06), (x, -.2 - k * .16, .06), (-.6 + k * .2, -.2 - k * .16, .06)], .045, 'onda', 6)
    for x, y in ((-5, -.2), (4.9, .2), (4.9, 3.6), (-2.6, 4.9)): lampione(g, x, y, 'fredda')
    for i, (x, y) in enumerate([(-5, -4.4), (4.8, -.9), (4.9, 1.7), (-4.9, 4.6)]): albero(g, x, y, .95, i + 20)
    persone(g, 12, (-1.6, 3.6, 4.4, 4.1), 7)

def cpu(g):
    # zoccolo, contenitore ceramico, coperchio inciso
    g.scatola(-3.9, -3.9, .3, 7.8, 7.8, .5, 'gomma', .06, sotto=True); g.scatola(-3.5, -3.5, .8, 7.0, 7.0, 1.0, 'notte', .08); g.scatola(-3.1, -3.1, 1.8, 6.2, 6.2, .14, 'rame', .03)
    g.scatola(-2.7, -2.7, 1.94, 5.4, 5.4, .95, 'acciaio', .08); g.scatola(-2.2, -2.2, 2.89, 4.4, 4.4, .75, 'chiaro', .09); g.scatola(-1.75, -1.75, 3.64, 3.5, 3.5, .1, 'gomma', .03)
    for a, b, w, d in ((-1.8, -1.8, 3.6, .05), (-1.8, 1.75, 3.6, .05), (-1.8, -1.8, .05, 3.6), (1.75, -1.8, .05, 3.6)): g.scatola(a, b, 3.64, w, d, .13, 'arancio', 0)
    g.testo('8086', 0, 0, 0, 0, 'S', 0, 0, 1.02, 'cuore', orizzontale=(0, -.12, 3.755)); g.testo('DOMECOSE', 0, 0, 0, 0, 'S', 0, 0, .24, 'arancio', orizzontale=(0, 1.05, 3.755))
    # registri incisi sui fianchi
    for l in 'SENW':
        g.testo('AX   BX   CX   DX' if l in 'SN' else 'SI   DI   BP   SP', -3.5, -3.5, 7, 7, l, 3.5, 1.32, .4, 'arancio', True, True)
        for i in range(27): g.targhetta(-2.7, -2.7, 5.4, 5.4, l, .2 + i * .19, 2.1, .08, .62, 'gomma', .008); 
        for i in range(8): g.targhetta(-2.2, -2.2, 4.4, 4.4, l, .45 + i * .46, 3.2, .2, .07, 'onda' if i % 3 else 'arancio', .012)
    # piedini
    for l in range(4):
        for i in range(13):
            u = -3.36 + i * .56
            def P(a, b): return [(a, b), (b, -a), (-a, -b), (-b, a)][l]
            def pezzo(a0, a1, b0, b1, z, h, m): p, q = P(a0, b0), P(a1, b1); x0, x1, y0, y1 = min(p[0], q[0]), max(p[0], q[0]), min(p[1], q[1]), max(p[1], q[1]); g.scatola(x0, y0, z, x1 - x0, y1 - y0, h, m, .02, sotto=z > .1, peso=.7)
            pezzo(u - .13, u + .13, 3.88, 4.35, .5, .14, 'cromo'); pezzo(u - .13, u + .13, 4.24, 4.38, 0, .62, 'cromo'); pezzo(u - .16, u + .16, 4.3, 4.62, 0, .06, 'rame')
            if i % 2 == 0: e = 5.35; k = (i - 6) * .045; a = P(u, 4.62); b = P(u + k * .6, 4.95); d = P(u + k * 2.2, e); g.tubo([(a[0], a[1], .03), (b[0], b[1], .03), (d[0], d[1], .03)], .035, 'onda' if i % 4 else 'arancio', 5); g.cilindro(d[0], d[1], 0, .08, .05, 'rame', lati=12, c=.01, peso=.4)
    # dissipatori: quattro torri di alette con condotti di calore
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = sx * 3.05, sy * 3.05
            for k in range(14): g.scatola(cx - .5, cy - .5, 1.86 + k * .33, 1.0, 1.0, .1, 'chiaro' if k % 2 else 'acciaio', .015, sotto=True, peso=.8)
            for a in (-.27, .27):
                for b in (-.27, .27): g.cilindro(cx + a, cy + b, 1.8, .08, 4.85, 'rame', lati=10, c=.02, peso=.4)
            g.scatola(cx - .44, cy - .44, 6.42, .88, .88, .16, 'notte', .03, sotto=True); g.cilindro(cx, cy, 6.58, .2, .16, 'cuore', lati=20)
            for l in 'SENW': g.targhetta(cx - .5, cy - .5, 1, 1, l, .48, 1.9, .04, 4.5, 'arancio', .012)
    # anelli di dati che ruotano sopra il nucleo
    for k, (z, r) in enumerate(((4.9, 1.75), (5.55, 1.35), (6.2, .95))):
        g.parte(f'anello{k}', 0, 0, z)
        for s in range(3 + k): a = s / (3 + k) * M.tau; g.giro(0, 0, [(r, z), (r + .09, z), (r + .09, z + .07), (r, z + .07)], 'cuore' if k % 2 else 'arancio', 14, a, a + M.tau / (3 + k) * .74)
    g.parte(None)

def network(g):
    # quartiere di torri, ognuna con la propria antenna
    torri = [(-1.4, -2.0, 2.5, 2.5, 9.6, 'chiaro', 21, 1), (-4.6, -4.6, 2.1, 2.1, 7.4, 'acciaio', 22, 1), (1.7, -4.7, 2.2, 2.2, 11.2, 'acciaio', 23, 1), (-4.7, -1.5, 1.9, 2.2, 5.2, 'notte', 24, 1), (2.4, -1.4, 2.0, 2.0, 6.2, 'chiaro', 25, 1), (-1.4, -4.7, 1.8, 1.7, 5.6, 'notte', 26, 0), (-4.6, 1.8, 2.2, 2.0, 3.4, 'acciaio', 27, 0), (3.2, 1.6, 1.8, 2.3, 3.7, 'acciaio', 28, 1)]
    punte = []
    for x, y, w, d, h, m, s, a in torri:
        g.torre(x, y, 0, w, d, h, round(h / .5), round(w / .42), m, s, .15, 0, lesene=s % 2 == 0 or s == 21); g.scatola(x - .1, y - .1, h, w + .2, d + .2, .18, m, .04); g.ringhiera(x, y, h + .18, w, d); g.impianti(x + .15, y + .15, h + .18, w - .5, d - .5, s, 4)
        cx, cy = x + w / 2, y + d / 2
        for z in (h + .1,): g.targhetta(x - .1, y - .1, w + .2, d + .2, 'S', .08, z - .03, w + .04, .045, 'onda'); g.targhetta(x - .1, y - .1, w + .2, d + .2, 'E', .08, z - .03, d + .04, .045, 'onda')
        if a:
            q = 1.5 + h * .1; g.scatola(cx - .3, cy - .3, h + .18, .6, .6, .4, 'pietra', .03); t = h + .58
            for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)): g.tubo([(cx + sx * .18, cy + sy * .18, t), (cx + sx * .04, cy + sy * .04, t + q)], .022, 'chiaro', 5, peso=.25)
            for k in range(6): r = .18 - .14 * k / 6; z = t + q * k / 6; g.tubo([(cx - r, cy - r, z), (cx + r, cy - r, z), (cx + r, cy + r, z), (cx - r, cy + r, z)], .013, 'chiaro', 4, True, peso=.2)
            g.cilindro(cx, cy, t + q, .07, .14, 'faro_c' if s % 2 else 'faro', lati=12); punte.append((cx, cy, t + q + .1))
            if s in (21, 23): g.cilindro(cx + .3, cy, t + q * .4, .17, .06, 'bianco', lati=16, peso=.4)
    for a, b in ((0, 1), (0, 2), (0, 3), (0, 4), (4, 5), (1, 3), (2, 4)): g.effetti.append({'tipo': 'arco', 'a': g.mondo(*punte[a]), 'b': g.mondo(*punte[b])})
    # piazza con la parabola orientabile
    g.scatola(-1.5, 2.0, 0, 3.4, 2.8, .5, 'pietra', .05); g.finestre(-1.5, 2.0, .1, 3.4, 2.8, .36, 9, 1, 5, .8, .1, 'SE'); g.cilindro(.2, 3.3, .5, .55, .35, 'notte', lati=28); px, py, pz = .2, 3.3, 1.75
    g.parte('parabola', px, py, 0); g.cilindro(px, py, .85, .2, .7, 'chiaro', lati=20); n = (.55, .55, .63); u = (-.707, .707, 0); v = (-.445, -.445, .777); L = 28
    for q0 in range(7):
        r0, r1 = q0 / 7 * 1.15, (q0 + 1) / 7 * 1.15; P, N, F = [], [], []
        for i in range(L + 1):
            a = i / L * M.tau
            for r in (r0, r1): k = r * r * .32; P.append(tuple([px, py, pz][j] + (u[j] * M.cos(a) + v[j] * M.sin(a)) * r + n[j] * k for j in range(3))); N.append(tuple(n[j] - (u[j] * M.cos(a) + v[j] * M.sin(a)) * r * .64 for j in range(3)))
            if i: b = i * 2; F += [(b - 2, b, b + 1), (b - 2, b + 1, b - 1)]
        UV = [(i // 2 * .25 * (.3 + r1), (i % 2) * .17) for i in range(len(P))]; g.pezza(P, N, UV, F, 'bianco'); g.pezza([tuple(p[j] - n[j] * .03 for j in range(3)) for p in P], [tuple(-a for a in q) for q in N], UV, F, 'chiaro', .5)
    fu = tuple([px, py, pz][j] + n[j] * 1.0 for j in range(3))
    for a in (0, 2.1, 4.2): g.tubo([tuple([px, py, pz][j] + (u[j] * M.cos(a) + v[j] * M.sin(a)) * 1.1 + n[j] * .38 for j in range(3)), fu], .02, 'chiaro', 5, peso=.2)
    g.tubo([fu, tuple(fu[j] + n[j] * .16 for j in range(3))], .08, 'ciano', 10); g.parte(None)
    for x, y in ((-2.0, 4.8), (2.4, 4.7), (4.9, .6), (-2, .9)): lampione(g, x, y, 'fredda')
    for i, (x, y) in enumerate([(2.5, 3.6), (2.5, 2.5), (-2, 3.3), (-2.0, 2.2), (-4.9, 4.6), (4.9, 4.6)]): albero(g, x, y, .9, i + 40)
    persone(g, 21, (-4, 4.2, 4.5, 5.1), 14)

def git(g):
    # torre di controllo
    x, y = -4.3, -4.4; g.scatola(x - .3, y - .3, 0, 3.0, 3.0, .35, 'pietra', .05); g.torre(x, y, .35, 2.4, 2.4, 6.4, 13, 6, 'acciaio', 31, .14, 1)
    g.scatola(x - .35, y - .35, 6.75, 3.1, 3.1, .22, 'notte', .05, sotto=True)
    g.scatola(x - .5, y - .5, 6.97, 3.4, 3.4, 1.1, 'vetro', 0, sotto=True, rientro=-.18); 
    for l in 'SENW':
        for i in range(6): f, _, n = g.lato(x - .5, y - .5, 3.4, 3.4, l, .03); a, b = .1 + i * .54, .1 + i * .54 + .47; k = .17; o = n[0] * k, n[1] * k; g.quad((*[f(a, 0)[j] for j in (0, 1)], 7.05), (*[f(b, 0)[j] for j in (0, 1)], 7.05), (f(b, 0)[0] + o[0], f(b, 0)[1] + o[1], 7.98), (f(a, 0)[0] + o[0], f(a, 0)[1] + o[1], 7.98), n, 'calda')
    g.scatola(x - .85, y - .85, 8.07, 4.1, 4.1, .3, 'chiaro', .07, sotto=True); g.scatola(x - .3, y - .3, 8.37, 3.0, 3.0, .3, 'acciaio', .05); g.ringhiera(x - .7, y - .7, 8.37, 3.8, 3.8, .25)
    cx, cy = x + 1.2, y + 1.2; g.cilindro(cx, cy, 8.67, .3, .4, 'pietra', lati=20); g.parte('radar', cx, cy, 0); g.tubo([(cx, cy, 9.07), (cx, cy, 9.5)], .06, 'chiaro', 10); g.scatola(cx - 1.0, cy - .1, 9.4, 2.0, .2, .5, 'bianco', .04, sotto=True); g.targhetta(cx - 1, cy - .1, 2, .2, 'S', .1, 9.6, 1.8, .06, 'arancio'); g.parte(None); g.cilindro(cx + 1.1, cy + 1.1, 8.67, .05, 1.3, 'chiaro', lati=8); g.cilindro(cx + 1.1, cy + 1.1, 9.97, .07, .12, 'faro', lati=10)
    # deposito "main"
    g.scatola(-.6, -4.8, 0, 5.4, 2.4, 2.1, 'acciaio', .06); g.prisma([(-4.95, 2.1), (-2.25, 2.1), (-2.7, 2.7), (-4.5, 2.7)], 'x', -.75, 4.95, 'chiaro'); g.testo('main', -.6, -4.8, 5.4, 2.4, 'S', 1.15, 1.15, .68, 'arancio', True, True)
    for i in range(3): g.targhetta(-.6, -4.8, 5.4, 2.4, 'S', 2.35 + i * 1.0, .05, .82, 1.55, 'calda'); [g.targhetta(-.6, -4.8, 5.4, 2.4, 'S', 2.35 + i, .05 + k * .31, .82, .03, 'gomma', .02) for k in range(1, 5)]
    # fasci di binari sopraelevati: il grafo dei commit
    def binario(punti, m, z=.62):
        P = []  # curva morbida
        for a, b in zip(punti, punti[1:]):
            for q in range(10): t = q / 10; s = t * t * (3 - 2 * t); P.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * s, z))
        P.append((*punti[-1], z)); 
        for o, r, mm, dz in ((-.17, .035, 'chiaro', .1), (.17, .035, 'chiaro', .1), (0, .05, m, .09)): g.tubo([(p[0], p[1] + o, z + dz) for p in P], r, mm, 6, peso=.6)
        n = [];  
        for i in range(len(P) - 1): a, b = P[i], P[i + 1]; g.quad((a[0], a[1] - .27, z + .05), (b[0], b[1] - .27, z + .05), (b[0], b[1] + .27, z + .05), (a[0], a[1] + .27, z + .05), (0, 0, 1), 'notte', .8); g.quad((a[0], a[1] + .27, z - .07), (b[0], b[1] + .27, z - .07), (b[0], b[1] + .27, z + .05), (a[0], a[1] + .27, z + .05), (0, 1, 0), 'acciaio', .6)
        for i in range(2, len(P), 6): p = P[i]; g.cilindro(p[0], p[1], 0, .09, z - .05, 'pietra', lati=10, c=.01, peso=.4)
        return [list(g.mondo(p[0], p[1], z + .2)) for p in P]
    def commit(x, y, m, z=.62): g.cilindro(x, y, z - .1, .42, .22, 'chiaro', lati=32); g.cilindro(x, y, z + .12, .27, .1, m, lati=28)
    main = binario([(-5.2, .2), (5.2, .2)], 'arancio'); ramo = binario([(-3.6, .2), (-1.8, 2.1), (1.6, 2.1), (3.3, .2)], 'onda', .621); corto = binario([(-1.8, 2.1), (-.3, 3.8), (3.2, 3.8)], 'blu', .619); su = binario([(-1.9, .2), (-.5, -1.35), (1.2, -1.35), (2.4, .2)], 'onda', .618)
    for x0, m in ((-3.6, 'cuore'), (-1.9, 'cuore'), (.3, 'cuore'), (2.4, 'cuore'), (3.4, 'cuore'), (4.8, 'cuore')): commit(x0, .2, m)
    for a, b, m in ((-1.8, 2.1, 'ciano'), (0, 2.1, 'ciano'), (1.5, 2.1, 'ciano'), (.1, 3.8, 'blu'), (1.7, 3.8, 'blu'), (3.2, 3.8, 'blu'), (-.4, -1.35, 'ciano'), (1.1, -1.35, 'ciano')): commit(a, b, m)
    for t in (main, ramo, corto, su): g.effetti.append({'tipo': 'treno', 'via': t, 'colore': 'arancio' if t is main else 'ciano'})
    g.scatola(-4.9, 2.3, 0, 2.0, 1.2, .9, 'notte', .05); g.testo('git', -4.9, 2.3, 2, 1.2, 'S', 1, .45, .45, 'testo', True, True); g.impianti(-4.8, 2.4, .9, 1.5, .7, 3, 3)
    for x0, y0 in ((-5, 4.7), (-1.4, 4.9), (2.2, 4.9), (5, 2.2)): lampione(g, x0, y0)
    for i, (x0, y0) in enumerate([(-3.4, 4.7), (4.8, 4.6), (4.9, 1.4), (-4.9, -.9), (4.8, -1.3)]): albero(g, x0, y0, .95, i + 60)
    persone(g, 31, (-3, 4.5, 4.5, 5.1), 8)

def portal(g):
    for r, z, h, m in ((5.0, 0, .2, 'pietra'), (4.4, .2, .2, 'acciaio'), (3.7, .4, .2, 'pietra')): g.cilindro(0, 0, z, r, h, m, lati=72, c=.05)
    g.giro(0, 0, [(4.02, .4), (4.02, .43), (4.12, .43), (4.12, .4)], 'onda', 72)
    k = M.sqrt(.5); n = (k, k, 0); u = (-k, k, 0); C = (-.45, -.45, 4.55)
    def cerchio(r, off=0, q=72, z=0): return [(C[0] + u[0] * M.cos(a) * r + n[0] * off, C[1] + u[1] * M.cos(a) * r + n[1] * off, C[2] + M.sin(a) * r) for a in (i / q * M.tau for i in range(q))]
    g.tubo(cerchio(3.55), .52, 'acciaio', 18, True, peso=1); g.tubo(cerchio(3.55, .34), .3, 'chiaro', 14, True, peso=1); g.tubo(cerchio(3.55, -.34), .3, 'chiaro', 14, True, peso=1); g.tubo(cerchio(3.02), .055, 'onda', 8, True); g.tubo(cerchio(3.55, .655), .035, 'arancio', 6, True)
    # segmenti blindati e serrature attorno all'anello
    for i in range(16):
        a = i / 16 * M.tau; r0, r1 = 3.4, 4.24; q = .085 if i % 4 else .15; pp = []
        for r, s in ((r0, -1), (r1, -1), (r1, 1), (r0, 1)): aa = a + s * q; pp.append((M.cos(aa) * r, M.sin(aa) * r))
        def V(p, o): return (C[0] + u[0] * p[0] + n[0] * o, C[1] + u[1] * p[0] + n[1] * o, C[2] + p[1])
        o = .7; g.quad(*[V(p, o) for p in pp], n, 'chiaro' if i % 4 else 'rame'); g.quad(*[V(p, -o) for p in pp], tuple(-a for a in n), 'chiaro')
        for j in range(4): p, q1 = pp[j], pp[(j + 1) % 4]; m = ((p[0] + q1[0]) / 2 - M.cos(a) * 3.82, (p[1] + q1[1]) / 2 - M.sin(a) * 3.82); l = M.hypot(*m) or 1; g.quad(V(p, -o), V(q1, -o), V(q1, o), V(p, o), (u[0] * m[0] / l, u[1] * m[0] / l, m[1] / l), 'acciaio')
        if i % 4 == 0: c = (M.cos(a) * 3.82, M.sin(a) * 3.82); g.tubo([V(c, .7), V(c, .8)], .17, 'cuore', 14); f = .16; g.quad(*[V((c[0] + s * f, c[1] + t * f), .8) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))], n, 'cuore')
    g.effetti.append({'tipo': 'vortice', 'p': g.mondo(*C), 'n': [n[0], n[1], 0], 'r': 3.05})
    # contrafforti e gradinata d'ingresso
    for s in (-1, 1):
        cx, cy = C[0] + u[0] * 3.0 * s, C[1] + u[1] * 3.0 * s; g.scatola(cx - .85, cy - .85, .6, 1.7, 1.7, 1.7, 'acciaio', .08, rientro=.2); g.scatola(cx - .6, cy - .6, 2.3, 1.2, 1.2, .3, 'chiaro', .05)
        for l in 'SE': g.targhetta(cx - .85, cy - .85, 1.7, 1.7, l, .5, .9, .7, .05, 'ciano', .02)
    g.scatola(C[0] - 1.6, C[1] - 1.6, .6, 2.6, 2.6, .28, 'pietra', .05)
    for i in range(5):  # passerella diagonale
        a = 1.0 + i * .75; pp = [(a - .37 + 1.0, a - .37 - 1.0), (a + .37 + 1.0, a + .37 - 1.0), (a + .37 - 1.0, a + .37 + 1.0), (a - .37 - 1.0, a - .37 + 1.0)]; z = .92 - i * .15
        g.prisma([(p[0] - .0, p[1]) for p in pp], 'z', 0 if i > 2 else .4, z, 'bianco'); 
    for s in (-1, 1): g.tubo([(1.0 + s * 1.05, 1.0 - s * 1.05, 1.0), (4.0 + s * 1.05, 4.0 - s * 1.05, .4)], .04, 'onda', 6)
    # cinque piedistalli, uno per gioco
    for i in range(5):
        a = M.radians([-62, -30, 120, 152, 200][i]) ; x, y = M.cos(a) * 4.45, M.sin(a) * 4.45; m = ['cuore', 'ciano', 'cuore', 'ciano', 'cuore'][i]
        g.cilindro(x, y, .2, .42, .75, 'chiaro', r2=.34, lati=28); g.cilindro(x, y, .95, .26, .07, m, lati=24)
        g.parte(f'gemma{i}', x, y, 1.45); 
        A = [(x, y, 1.78), (x + .2, y, 1.45), (x, y + .2, 1.45), (x - .2, y, 1.45), (x, y - .2, 1.45), (x, y, 1.12)]
        for j in range(4):
            p, q = A[1 + j], A[1 + (j + 1) % 4]; nn = ((p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - y)
            for t, s in ((A[0], .5), (A[5], -.5)): g.pezza([p, q, t], [(nn[0] * 7, nn[1] * 7, s)] * 3, [(0, 0), (.28, 0), (.14, .35)], [(0, 1, 2)], m)
        g.parte(None)
    for s in ((5, -4.9), (-4.9, 5), (-5, -5)): albero(g, s[0] * .94, s[1] * .94, .9, int(s[0] * 3 + s[1]) + 90)
    persone(g, 41, (1.4, 3.4, 4.0, 4.4), 6); 

def cantiere(g):
    # quello che c'è: scavo, pilastri, gru. Quello che manca è solo un ologramma.
    g.scatola(-4.2, -3.6, 0, 6.6, 6.6, .3, 'cemento', .05)
    for i in range(4):
        for j in range(4):
            x, y = -3.8 + i * 1.93, -3.2 + j * 1.93; h = [2.6, 2.6, 1.7, 1.0][max(i, j)]; g.scatola(x, y, .3, .32, .32, h, 'pietra', .02)
            for a in (.07, .22): g.tubo([(x + a, y + .16, .3 + h), (x + a, y + .16, .65 + h)], .014, 'rame', 4, peso=.2)
    g.scatola(-3.95, -3.35, 2.9, 4.2, 4.2, .18, 'cemento', .03, sotto=True)
    for i in range(3):
        for j in range(3): g.scatola(-3.8 + i * 1.8, -3.2 + j * 1.8, 3.08, .28, .28, .5 + ((i + j) % 2) * .5, 'pietra', .02)
    for i in range(9): g.tubo([(-4.3 + i * .85, 3.12, .3), (-4.3 + i * .85, 3.12, 2.4)], .025, 'chiaro', 5, peso=.2)
    for z in (.9, 1.6, 2.3): g.tubo([(-4.4, 3.12, z), (2.6, 3.12, z)], .022, 'chiaro', 5, peso=.2); g.scatola(-4.4, 2.95, z - .04, 7, .34, .04, 'rame', 0, sotto=True, peso=.4)
    # gru a torre
    cx, cy, H = 4.0, -3.4, 9.2; g.scatola(cx - .75, cy - .75, 0, 1.5, 1.5, .4, 'pietra', .05)
    def traliccio(p, a, b, passo, r=.03):
        n = max(1, round(abs(b - a) / passo))
        for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)): g.tubo([p(a, u, v), p(b, u, v)], r, 'rame', 5, peso=.3)
        for i in range(n):
            s, t = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; k = 1 if i % 2 else -1
            for (u, v), (w, z) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))): a0, b0 = ((u, v), (w, z)) if k > 0 else ((w, z), (u, v)); g.tubo([p(s, *a0), p(t, *b0)], r * .6, 'rame', 4, peso=.2)
    traliccio(lambda t, u, v: (cx + u * .24, cy + v * .24, t), .4, H, .55); g.parte('gru', cx, cy, 0)
    g.cilindro(cx, cy, H, .42, .22, 'chiaro', lati=20); g.scatola(cx + .2, cy + .28, H + .1, .55, .55, .62, 'chiaro', .04, sotto=True); g.targhetta(cx + .2, cy + .28, .55, .55, 'S', .08, H + .3, .39, .32, 'calda'); g.targhetta(cx + .2, cy + .28, .55, .55, 'E', .08, H + .3, .39, .32, 'calda')
    traliccio(lambda t, u, v: (cx - t, cy + u * .18, H + .4 + v * .15), 0, 7.4, .55); traliccio(lambda t, u, v: (cx + t, cy + u * .18, H + .4 + v * .15), 0, 2.2, .55); g.scatola(cx + 1.5, cy - .35, H - .35, .8, .7, .75, 'pietra', .04, sotto=True)
    traliccio(lambda t, u, v: (cx + u * .12, cy + v * .12, t), H + .5, H + 1.9, .45); g.tubo([(cx, cy, H + 1.9), (cx - 5.2, cy, H + .55)], .02, 'chiaro', 4, peso=.2); g.tubo([(cx, cy, H + 1.9), (cx + 2, cy, H + .55)], .02, 'chiaro', 4, peso=.2); g.cilindro(cx, cy, H + 1.9, .06, .12, 'faro', lati=10); g.cilindro(cx - 7.4, cy, H + .56, .05, .1, 'faro', lati=10)
    g.tubo([(cx - 5.4, cy, H + .25), (cx - 5.4, cy, H - 2.6)], .014, 'chiaro', 4, peso=.2); g.scatola(cx - 5.95, cy - .3, H - 2.95, 1.1, .6, .22, 'rame', .02, sotto=True); g.parte(None)
    for b in ((-3.9, -3.3, 3.2, 6.2, 5.9, 3.0), (-2.6, -2.0, 6.2, 3.6, 3.3, 3.0)): g.effetti.append({'tipo': 'ologramma', 'p': g.mondo(*b[:3]), 'm': list(b[3:])})
    # barriere, materiali, baracca
    for i in range(6): x = -4.9 + i * 1.6; g.scatola(x, 4.7, 0, 1.2, .16, .5, 'rame' if i % 2 else 'bianco', .02); g.cilindro(x + .1, 4.78, .5, .06, .1, 'faro', lati=8)
    g.scatola(3.2, .8, 0, 1.8, 2.6, 1.0, 'acciaio', .05); g.finestre(3.2, .8, .3, 1.8, 2.6, .55, 3, 1, 2, .7, .9, 'SE'); g.scatola(3.3, .9, 1.0, 1.6, 2.4, .08, 'notte', .02)
    for i in range(4): g.tubo([(-4.8 + (i % 3) * .24 + (i // 3) * .12, 3.5, .12 + (i // 3) * .2), (-4.8 + (i % 3) * .24 + (i // 3) * .12, 4.5, .12 + (i // 3) * .2)], .11, 'pietra', 10, peso=.4)
    for x0, y0 in ((5, 4.4), (-5, -.5), (2.8, -1.2)): lampione(g, x0, y0)
    persone(g, 51, (-2.5, 3.5, 2.8, 4.5), 7)

def generica(g):
    g.torre(-2.2, -2.2, 0, 4.4, 4.4, 5, 10, 8, 'acciaio', 5); g.scatola(-2.4, -2.4, 5, 4.8, 4.8, .25, 'chiaro')
