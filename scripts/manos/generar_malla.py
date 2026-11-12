#!/usr/bin/env python3
"""generar_malla.py — Convierte el boceto de las manos en la malla 3D del hero.

Lee el boceto de línea negra (scripts/manos/boceto.png) y produce
src/components/efectos/manosMalla.json con todo lo que dibuja <HeroManos>:

  · contorno   silueta exacta de cada mano (polilíneas suaves, sin los cortes
               del borde de la imagen).
  · internas   líneas internas del boceto (dedos, pulgar, nudillos) SIN uñas.
  · frente     malla low-poly de la cara delantera: densidad variable (más fina
               en los dedos, más gruesa en el antebrazo) y triangulación
               restringida a la silueta (ningún triángulo cruza entre dedos).
  · dorso      malla más abierta de la cara trasera: se ve a través del frente
               y le da volumen real cuando la mano se mece.
  · fragmentos triángulos del borde que pueden desprenderse.

Volumen: cada dedo se infla como un cilindro (sección circular a partir del
eje medio de la silueta) y las líneas internas marcan pliegues entre dedos.
Además, los antebrazos se hunden hacia atrás (más lejos de la cámara).

Cada vértice lleva "recorrido": 0 en el extremo del brazo → 1 en la yema del
índice (distancia geodésica dentro de la mano). Lo usan los pulsos de energía.

Uso:
  pip install numpy opencv-python scipy scikit-image triangle
  python scripts/manos/generar_malla.py scripts/manos/boceto.png \
         src/components/efectos/manosMalla.json --vista scripts/manos/vista_malla.png
"""
import argparse
import json

import cv2
import numpy as np
import triangle
from scipy import ndimage
from skimage.graph import MCP_Geometric
from skimage.morphology import skeletonize

ESCALA = 100.0          # píxeles del boceto por unidad 3D
UMBRAL_TINTA = 140      # gris por debajo del cual un píxel es trazo
ALTURA = 0.85           # cuánto se "inflan" los dedos (z por px de radio)
HUNDIMIENTO = 0.75      # cuánto se van hacia atrás los antebrazos
SEMILLA = 7

# Uñas del boceto ORIGINAL (x0, y0, x1, y1). Se borran de las líneas internas.
UNAS = [
    (340, 300, 372, 333), (430, 306, 446, 338), (322, 326, 346, 346),
    (408, 315, 422, 333), (462, 263, 480, 287),                        # mano que señala
    (596, 306, 633, 335), (494, 255, 514, 267), (608, 384, 626, 412),  # mano relajada
]


# ─── utilidades ──────────────────────────────────────────────────────────────
def suavizar(p, sigma, cerrado):
    modo = "wrap" if cerrado else "nearest"
    return np.stack([ndimage.gaussian_filter1d(p[:, i], sigma, mode=modo) for i in range(2)], 1)


def remuestrear(p, paso, cerrado=False):
    """Puntos equiespaciados (paso en px) a lo largo de una polilínea."""
    if cerrado:
        p = np.vstack([p, p[:1]])
    seg = np.linalg.norm(np.diff(p, axis=0), axis=1)
    s = np.concatenate([[0], np.cumsum(seg)])
    if s[-1] < paso:
        return p[[0, -1]]
    n = max(2, int(round(s[-1] / paso)) + 1)
    t = np.linspace(0, s[-1], n, endpoint=not cerrado)
    return np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], 1)


def muestrear(mapa, pts):
    """Interpolación bilineal de un mapa en coordenadas (x, y) de píxel."""
    return ndimage.map_coordinates(mapa, [pts[:, 1], pts[:, 0]], order=1, mode="nearest")


def fuera_de(lineas_d, h, w):
    """Fondo alcanzable desde los bordes (todo lo que no es mano)."""
    ff = lineas_d.copy()
    m = np.zeros((h + 2, w + 2), np.uint8)
    semillas = [(x, 0) for x in range(0, w, 16)] + [(x, h - 1) for x in range(0, w, 16)]
    # (no se siembran los costados: por ahí entran los brazos)
    for x, y in semillas:
        if ff[y, x] == 0:
            cv2.floodFill(ff, m, (x, y), 128)
    return ff == 128


def radio_local(mascara):
    """Radio del 'cilindro' en cada píxel: distancia al borde en el eje medio."""
    d = ndimage.distance_transform_edt(mascara)
    eje = skeletonize(mascara > 0)
    _, (iy, ix) = ndimage.distance_transform_edt(~eje, return_indices=True)
    R = np.maximum(d[iy, ix], 1.0)
    return d, R


def relieve(mascara):
    d, R = radio_local(mascara)
    d = np.minimum(d, R)
    z = np.sqrt(np.maximum(R * R - (R - d) ** 2, 0))
    return z * (mascara > 0), R


def trazar_esqueleto(esq):
    """Convierte un esqueleto de 1 px en polilíneas (lista de arrays x, y)."""
    pix = set(zip(*np.nonzero(esq)))
    vec = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]

    def vecinos(p):
        return [(p[0] + a, p[1] + b) for a, b in vec if (p[0] + a, p[1] + b) in pix]

    grado = {p: len(vecinos(p)) for p in pix}
    usadas = set()
    caminos = []

    def caminar(a, b):
        camino = [a, b]
        usadas.add(frozenset((a, b)))
        prev, act = a, b
        while grado[act] == 2:
            sig = [q for q in vecinos(act) if q != prev and frozenset((act, q)) not in usadas]
            if not sig:
                break
            prev, act = act, sig[0]
            usadas.add(frozenset((prev, act)))
            camino.append(act)
        return camino

    for p in pix:
        if grado[p] != 2:
            for q in vecinos(p):
                if frozenset((p, q)) not in usadas:
                    caminos.append(caminar(p, q))
    for p in pix:  # ciclos sueltos
        for q in vecinos(p):
            if frozenset((p, q)) not in usadas:
                caminos.append(caminar(p, q))
    return [np.array([(x, y) for y, x in c], np.float64) for c in caminos]


# ─── malla de una cara ───────────────────────────────────────────────────────
def malla(mascara, contorno_xy, es_corte, paso_mapa, rng, factor):
    """Triangulación restringida con densidad variable + relajación."""
    h, w = mascara.shape
    # puntos del borde, separados según la densidad local
    bordes, cortes = [], []
    acum, previo = 0.0, None
    for p, c in zip(contorno_xy, es_corte):
        if previo is not None:
            acum += np.linalg.norm(p - previo)
        previo = p
        paso = paso_mapa[int(np.clip(p[1], 0, h - 1)), int(np.clip(p[0], 0, w - 1))] * factor * 0.8
        if not bordes or acum >= paso:
            bordes.append(p.copy())
            cortes.append(c)
            acum = 0.0
    bordes = np.array(bordes)
    nb = len(bordes)

    # interior: disco de Poisson con radio variable
    ys, xs = np.nonzero(mascara)
    orden = rng.permutation(len(xs))
    dist_borde = ndimage.distance_transform_edt(mascara)
    celda = 8
    rejilla = {}
    internos = []
    for i in orden[: min(len(orden), 60000)]:
        x, y = xs[i] + rng.random() - 0.5, ys[i] + rng.random() - 0.5
        r = paso_mapa[ys[i], xs[i]] * factor
        if dist_borde[ys[i], xs[i]] < r * 0.55:
            continue
        gx, gy = int(x // celda), int(y // celda)
        k = int(np.ceil(r / celda))
        libre = True
        for cx in range(gx - k, gx + k + 1):
            for cy in range(gy - k, gy + k + 1):
                for q in rejilla.get((cx, cy), ()):
                    if (q[0] - x) ** 2 + (q[1] - y) ** 2 < r * r:
                        libre = False
                        break
                if not libre:
                    break
            if not libre:
                break
        if libre:
            internos.append((x, y))
            rejilla.setdefault((gx, gy), []).append((x, y))
    internos = np.array(internos)

    segs = np.stack([np.arange(nb), (np.arange(nb) + 1) % nb], 1)

    def triangular(v):
        t = triangle.triangulate({"vertices": v, "segments": segs}, "pQ")
        return t["vertices"], t["triangles"]

    verts, tris = triangular(np.vstack([bordes, internos]))
    # relajación laplaciana del interior (triángulos más parejos) y re-triangulado
    for _ in range(4):
        n = len(verts)
        suma = np.zeros((n, 2))
        cuenta = np.zeros(n)
        for a, b in ((0, 1), (1, 2), (2, 0)):
            np.add.at(suma, tris[:, a], verts[tris[:, b]])
            np.add.at(cuenta, tris[:, a], 1)
            np.add.at(suma, tris[:, b], verts[tris[:, a]])
            np.add.at(cuenta, tris[:, b], 1)
        nuevo = suma / np.maximum(cuenta, 1)[:, None]
        movil = np.arange(n) >= nb
        cand = verts.copy()
        cand[movil] = verts[movil] * 0.4 + nuevo[movil] * 0.6
        dentro = muestrear(mascara.astype(np.float32), cand) > 0.5
        verts[movil & dentro] = cand[movil & dentro]
        verts, tris = triangular(verts)

    corte = np.zeros(len(verts), bool)
    corte[:nb] = cortes
    borde = np.zeros(len(verts), bool)
    borde[:nb] = True
    return verts, tris, borde, corte


def aristas(tris):
    e = np.vstack([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]])
    e.sort(1)
    return np.unique(e, axis=0)


# ─── programa ────────────────────────────────────────────────────────────────
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("boceto")
    ap.add_argument("salida")
    ap.add_argument("--vista", help="PNG de control con la malla proyectada")
    args = ap.parse_args()
    rng = np.random.default_rng(SEMILLA)

    gris = cv2.imread(args.boceto, cv2.IMREAD_GRAYSCALE)
    h, w = gris.shape
    # La mano que señala va a la izquierda: espejo horizontal del boceto.
    gris = cv2.flip(gris, 1)
    unas = [(w - 1 - x1, y0, w - 1 - x0, y1) for x0, y0, x1, y1 in UNAS]

    lineas = gris < UMBRAL_TINTA
    lineas_d = cv2.dilate(lineas.astype(np.uint8) * 255, np.ones((3, 3), np.uint8))
    fuera = fuera_de(lineas_d, h, w)
    manos = (~fuera).astype(np.uint8)
    manos = cv2.morphologyEx(manos, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))

    # líneas internas: trazos lejos de la silueta y fuera de las uñas
    dist_fuera = ndimage.distance_transform_edt(manos)
    internas = lineas & (dist_fuera > 3.0)
    for x0, y0, x1, y1 in unas:
        internas[y0:y1, x0:x1] = False

    # separar las dos manos (componentes más grandes)
    n, etiquetas, stats, _ = cv2.connectedComponentsWithStats(manos, 8)
    grandes = sorted(range(1, n), key=lambda i: -stats[i, cv2.CC_STAT_AREA])[:2]
    grandes.sort(key=lambda i: stats[i, cv2.CC_STAT_LEFT])  # izquierda, derecha

    # yemas de los índices: el punto más a la derecha de la mano izquierda y
    # el más a la izquierda de la mano derecha
    yemas_px = []
    for k, i in enumerate(grandes):
        ys, xs = np.nonzero(etiquetas == i)
        j = np.argmax(xs) if k == 0 else np.argmin(xs)
        yemas_px.append((xs[j], ys[j]))
    gx = (yemas_px[0][0] + yemas_px[1][0]) / 2
    gy = (yemas_px[0][1] + yemas_px[1][1]) / 2

    def a_mundo(pts_xy, z):
        return np.stack([(pts_xy[:, 0] - gx) / ESCALA, -(pts_xy[:, 1] - gy) / ESCALA, z], 1)

    salida = {"escala": ESCALA, "manos": []}
    vista = np.zeros((h * 2, w * 2, 3), np.float32) if args.vista else None

    for k, i in enumerate(grandes):
        masc = (etiquetas == i).astype(np.uint8)
        masc_full = masc.copy()

        # recorrido geodésico desde la yema
        costo = np.where(masc > 0, 1.0, 1e6)
        mcp = MCP_Geometric(costo)
        geo, _ = mcp.find_costs([(yemas_px[k][1], yemas_px[k][0])])
        geo = np.where(masc > 0, geo, np.nan)
        geo_max = np.nanmax(geo)
        rec = np.where(masc > 0, 1.0 - np.nan_to_num(geo / geo_max, nan=1.0), 0.0)
        rec = ndimage.grey_dilation(rec, size=5)  # que el borde exacto tenga valor

        # relieve: cilindros por mano + pliegues en las líneas internas
        internas_mano = internas & (masc > 0)
        barrera = cv2.dilate(internas_mano.astype(np.uint8), np.ones((3, 3), np.uint8))
        z_global, R = relieve(masc)
        z_dedos, _ = relieve(masc & (1 - barrera))
        z_px = 0.45 * z_global + 0.55 * z_dedos
        z_px = ndimage.gaussian_filter(z_px, 1.5)
        z_sup = z_px / ESCALA * ALTURA
        hundido = -HUNDIMIENTO * (1.0 - rec) ** 1.5

        # densidad: fina en dedos, más abierta en antebrazos y lejos de la yema
        paso = np.clip(0.3 * R + 5.0, 6.5, 15.0) * (1.0 + 0.5 * (1.0 - rec))
        paso = ndimage.gaussian_filter(paso, 4)

        # contorno exterior
        cnts, _ = cv2.findContours(masc_full, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(cnts, key=len)[:, 0, :].astype(np.float64)
        es_corte = (c[:, 0] <= 1) | (c[:, 0] >= w - 2) | (c[:, 1] <= 1) | (c[:, 1] >= h - 2)
        c_suave = suavizar(c, 2.0, cerrado=True)

        def z_en(pts, cara=1.0, extra=0.0):
            return muestrear(z_sup, pts) * cara + muestrear(hundido, pts) + extra

        # polilíneas del contorno visible (se corta donde la mano sale del cuadro)
        tramos, actual = [], []
        for p, cc in zip(c_suave, es_corte):
            if cc:
                if len(actual) > 8:
                    tramos.append(np.array(actual))
                actual = []
            else:
                actual.append(p)
        if len(actual) > 8:
            if tramos and not es_corte[0] and not es_corte[-1]:
                tramos[0] = np.vstack([np.array(actual), tramos[0]])
            else:
                tramos.append(np.array(actual))
        if not es_corte.any():
            tramos = [np.vstack([c_suave, c_suave[:1]])]
        contorno = []
        for t in tramos:
            r = remuestrear(t, 2.5)
            pz = a_mundo(r, z_en(r))
            contorno.append(np.hstack([pz, muestrear(rec, r)[:, None]]))

        # líneas internas del boceto
        esq = skeletonize(internas_mano)
        lineas_int = []
        for cam in trazar_esqueleto(esq):
            if len(cam) < 14:
                continue
            # descarta trazos pegados a la silueta (el borde doble del lápiz)
            if np.mean(muestrear(dist_fuera, cam)) < 5.5:
                continue
            cam = suavizar(cam, 1.5, cerrado=False)
            r = remuestrear(cam, 2.5)
            pz = a_mundo(r, z_en(r, extra=0.012))
            lineas_int.append(np.hstack([pz, muestrear(rec, r)[:, None]]))

        # caras
        caras = {}
        for nombre, factor, cara in (("frente", 1.0, 1.0), ("dorso", 1.7, -0.55)):
            v, t, borde, corte = malla(masc, c_suave, es_corte, paso, rng, factor)
            pz = a_mundo(v, z_en(v, cara))
            r = muestrear(rec, v)
            caras[nombre] = (v, t, borde, corte, pz, r)

        v, t, borde, corte, pz, r = caras["frente"]
        frag = []
        for tri in t:
            if borde[tri].any() and not corte[tri].any():
                frag.append(pz[tri].ravel())

        def plano(a, dec=4):
            return [round(float(x), dec) for x in np.asarray(a).ravel()]

        mano = {"yema": plano(a_mundo(np.array([yemas_px[k]], float), z_en(np.array([yemas_px[k]], float)))[0])}
        for nombre in ("frente", "dorso"):
            v, t, borde, corte, pz, r = caras[nombre]
            mano[nombre] = {
                "v": plano(np.hstack([pz, r[:, None]])),
                "e": [int(x) for x in aristas(t).ravel()],
                "borde": [int(b) for b in borde],
            }
        mano["contorno"] = [plano(x) for x in contorno]
        mano["internas"] = [plano(x) for x in lineas_int]
        mano["fragmentos"] = plano(np.array(frag))
        salida["manos"].append(mano)

        if vista is not None:
            def px(p):
                return (int(p[0] * ESCALA * 2 + gx * 2), int(-p[1] * ESCALA * 2 + gy * 2))

            for nombre, col in (("dorso", (0.35, 0.18, 0.05)), ("frente", (0.9, 0.55, 0.15))):
                v, t, borde, corte, pz, r = caras[nombre]
                for a, b in aristas(t):
                    cv2.line(vista, px(pz[a]), px(pz[b]), col, 1, cv2.LINE_AA)
            for pl in contorno + lineas_int:
                for a, b in zip(pl[:-1], pl[1:]):
                    cv2.line(vista, px(a), px(b), (1.0, 0.9, 0.6), 2, cv2.LINE_AA)
        print(f"mano {k}: frente {len(caras['frente'][0])} v, dorso {len(caras['dorso'][0])} v, "
              f"{len(contorno)} tramos de contorno, {len(lineas_int)} líneas internas, {len(frag)} fragmentos")

    with open(args.salida, "w", encoding="utf-8") as f:
        json.dump(salida, f, separators=(",", ":"))
    if vista is not None:
        cv2.imwrite(args.vista, np.clip(vista * 255, 0, 255).astype(np.uint8))


if __name__ == "__main__":
    main()
