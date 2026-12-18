#!/usr/bin/env python3
"""Genera una cama musical PROVISORIA, sin derechos de terceros, para borradores.

No reemplaza a la música con licencia: sirve para que el piloto o el borrador tenga
ritmo y se pueda evaluar el montaje. Antes de publicar, cambiarla por un tema de la
biblioteca de música que elija el instituto (ver la sección 10 (Audio) del manual de marca).

Uso:
  python3 herramientas/musica_provisoria.py --out musica.wav --dur 32 [--bpm 120]
          [--golpes 0,22] [--final 26.5] [--semilla 7]

  --golpes   segundos donde cae un golpe (impacto grave + platillo). Antes de cada golpe
             que no sea el 0 hay una subida de ruido. Usarlo en los cortes con transición.
  --final    desde ese segundo se corta la batería y queda el acorde final sonando
             (conviene que coincida con el inicio del cierre).

Estilo: electrónica luminosa y prolija (La menor: Am–F–C–G), con bombo en negras,
platillos en contratiempo, bajo pulsado y arpegio de plucks. Todo se sintetiza con numpy
y se mezcla con filtros de FFmpeg. El resultado sale a −14 LUFS aprox.; montar.py lo
vuelve a normalizar junto con el video.
"""
import argparse
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 48000
PROGRESION = [  # (acorde del pad en MIDI, raíz del bajo)
    ([57, 60, 64], 45),   # Am
    ([57, 60, 65], 41),   # F
    ([55, 60, 64], 48),   # C
    ([55, 59, 62], 43),   # G
]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def guardar(ruta, estereo):
    x = np.clip(estereo, -1, 1)
    datos = (x.T * 32767).astype("<i2").tobytes()
    with wave.open(str(ruta), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(datos)


def pegar(pista, inicio, sonido, pan=0.0):
    i = int(inicio * SR)
    if i >= pista.shape[1]:
        return
    n = min(sonido.shape[-1], pista.shape[1] - i)
    if sonido.ndim == 1:
        izq, der = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
        pista[0, i:i + n] += sonido[:n] * izq
        pista[1, i:i + n] += sonido[:n] * der
    else:
        pista[:, i:i + n] += sonido[:, :n]


def sierra(f, t, armonicos=10, fase=0.0):
    s = np.zeros_like(t)
    for k in range(1, armonicos + 1):
        if f * k > 9000:
            break
        s += np.sin(2 * np.pi * f * k * t + fase * k) / k
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--dur", type=float, required=True)
    ap.add_argument("--bpm", type=float, default=120)
    ap.add_argument("--golpes", default="0")
    ap.add_argument("--final", type=float)
    ap.add_argument("--semilla", type=int, default=1)
    a = ap.parse_args()

    rng = np.random.default_rng(a.semilla)
    n = int(a.dur * SR)
    negra = 60 / a.bpm
    compas = 4 * negra
    final = a.final if a.final is not None else a.dur + 10
    golpes = [float(g) for g in a.golpes.split(",") if g.strip()]

    pistas = {k: np.zeros((2, n)) for k in ("pad", "pluck", "bombo", "hat", "caja", "bajo", "fx")}

    # Pad: acordes en sierra suave, 3 voces desafinadas abiertas en estéreo
    compases = int(np.ceil(a.dur / compas)) + 1
    for b in range(compases):
        ini = b * compas
        if ini >= a.dur:
            break
        acorde = PROGRESION[b % 4][0] if ini < final else PROGRESION[0][0]
        largo = compas + 0.6 if ini + compas <= final else max(compas, a.dur - ini) + 0.6
        if ini < final < ini + compas:          # el acorde final arranca en "final"
            largo = final - ini + 0.4
        t = np.arange(int(largo * SR)) / SR
        env = np.minimum(1, t / 0.25) * np.minimum(1, np.maximum(0, (largo - t) / 0.6))
        for nota in acorde:
            for cents, pan in ((-8, -0.7), (0, 0.0), (8, 0.7)):
                f = hz(nota) * 2 ** (cents / 1200)
                pegar(pistas["pad"], ini, 0.06 * env * sierra(f, t, 12, rng.uniform(0, 6.28)), pan)
    if final < a.dur:
        largo = a.dur - final + 0.5
        t = np.arange(int(largo * SR)) / SR
        env = np.minimum(1, t / 0.05) * np.exp(-t / 3.5)
        for nota in PROGRESION[0][0] + [69, 76]:
            for cents, pan in ((-8, -0.7), (0, 0.0), (8, 0.7)):
                f = hz(nota) * 2 ** (cents / 1200)
                pegar(pistas["pad"], final, 0.06 * env * sierra(f, t, 12, rng.uniform(0, 6.28)), pan)

    # Arpegio de plucks en corcheas
    patron = [0, 1, 2, 1, 2, 0, 1, 2]
    t = np.arange(int(0.6 * SR)) / SR
    corchea = negra / 2
    i = 0
    while i * corchea < min(a.dur, final):
        ini = i * corchea
        acorde = PROGRESION[int(ini // compas) % 4][0]
        nota = acorde[patron[i % 8]] + 12 + (12 if i % 16 == 14 else 0)
        f = hz(nota)
        tono = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + 5 * k)) / k for k in range(1, 7))
        vel = 0.13 if i % 2 == 0 else 0.09
        pegar(pistas["pluck"], ini, vel * tono * np.minimum(1, t / 0.003), -0.35 if i % 2 else 0.35)
        i += 1

    # Batería: bombo en negras, caja en 2 y 4, platillos en contratiempo
    tk = np.arange(int(0.45 * SR)) / SR
    frec = 46 + 120 * np.exp(-tk * 32)
    bombo = np.sin(2 * np.pi * np.cumsum(frec) / SR) * np.exp(-tk * 7.5)
    bombo += 0.25 * rng.standard_normal(len(tk)) * np.exp(-tk * 400)
    th = np.arange(int(0.09 * SR)) / SR
    tc = np.arange(int(0.3 * SR)) / SR
    caja = 0.5 * rng.standard_normal(len(tc)) * np.exp(-tc * 16) + 0.4 * np.sin(2 * np.pi * 190 * tc) * np.exp(-tc * 25)
    semi = negra / 4
    j = 0
    while j * semi < min(a.dur, final):
        ini = j * semi
        if j % 4 == 0:
            pegar(pistas["bombo"], ini, 0.9 * bombo)
            if (j // 4) % 2 == 1:
                pegar(pistas["caja"], ini, 0.5 * caja, 0.1)
        if j % 4 == 2:
            pegar(pistas["hat"], ini, 0.35 * rng.standard_normal(len(th)) * np.exp(-th * 45), 0.25)
        elif j % 2 == 1:
            pegar(pistas["hat"], ini, 0.12 * rng.standard_normal(len(th)) * np.exp(-th * 90), -0.25)
        j += 1

    # Bajo pulsado en corcheas (raíz), con subgrave
    tb = np.arange(int(corchea * SR)) / SR
    i = 0
    while i * corchea < min(a.dur, final):
        ini = i * corchea
        raiz = PROGRESION[int(ini // compas) % 4][1]
        f = hz(raiz)
        env = np.minimum(1, tb / 0.004) * np.exp(-tb * 5) * np.minimum(1, (corchea - tb) / 0.01)
        nota = np.tanh(1.8 * (np.sin(2 * np.pi * f * tb) + 0.35 * np.sin(4 * np.pi * f * tb)))
        sub = np.sin(np.pi * f * tb)
        pegar(pistas["bajo"], ini, (0.22 * nota + 0.12 * sub) * env * (1.0 if i % 2 == 0 else 0.75))
        i += 1
    if final < a.dur:
        tl = np.arange(int((a.dur - final + 0.5) * SR)) / SR
        f = hz(PROGRESION[0][1])
        pegar(pistas["bajo"], final, (0.25 * np.sin(2 * np.pi * f * tl) + 0.15 * np.sin(np.pi * f * tl))
              * np.minimum(1, tl / 0.01) * np.exp(-tl / 2.5))

    # Bombeo: el pad y el bajo ceden en cada negra (sensación de sidechain)
    tt = np.arange(n) / SR
    bombeo = 1 - 0.45 * np.exp(-np.mod(tt, negra) / 0.11)
    bombeo[tt >= final] = 1
    pistas["pad"] *= bombeo
    pistas["bajo"] *= 0.6 + 0.4 * bombeo

    # Golpes (y subida previa) en los cortes indicados y en el final
    tg = np.arange(int(2.5 * SR)) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-tg * 8)) / SR) * np.exp(-tg * 1.6)
    plato = rng.standard_normal(len(tg)) * np.exp(-tg * 2.2)
    for g in golpes + ([final] if final < a.dur else []):
        pegar(pistas["fx"], g, 0.55 * boom)
        pegar(pistas["hat"], g, 0.22 * plato)
        if g > 1.6:
            tr = np.arange(int(1.5 * SR)) / SR
            subida = rng.standard_normal(len(tr)) * (tr / 1.5) ** 3
            pegar(pistas["hat"], g - 1.5, 0.25 * subida)

    with tempfile.TemporaryDirectory() as tmp:
        rutas = {}
        for k, v in pistas.items():
            rutas[k] = Path(tmp) / f"{k}.wav"
            guardar(rutas[k], v)
        orden = ["pad", "pluck", "bombo", "hat", "caja", "bajo", "fx"]
        entradas = []
        for k in orden:
            entradas += ["-i", str(rutas[k])]
        filtro = (
            "[0:a]lowpass=f=2400,highpass=f=140,aecho=0.8:0.55:70|140:0.25|0.15[pad];"
            "[1:a]highpass=f=300,lowpass=f=6500,aecho=0.8:0.6:375|750:0.32|0.16[pluck];"
            "[2:a]lowpass=f=5000[bombo];"
            "[3:a]highpass=f=6000[hat];"
            "[4:a]highpass=f=350,aecho=0.8:0.5:55:0.25[caja];"
            "[5:a]lowpass=f=900[bajo];"
            "[6:a]lowpass=f=300[fx];"
            "[pad][pluck][bombo][hat][caja][bajo][fx]amix=inputs=7:weights=1.4 1.7 0.6 0.7 0.9 0.55 0.8:normalize=0,"
            "highpass=f=30,acompressor=threshold=0.25:ratio=2.5:attack=10:release=120,"
            "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.85:level=false[out]"
        )
        r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *entradas, "-filter_complex", filtro,
                            "-map", "[out]", "-ar", "48000", "-ac", "2", "-t", str(a.dur), a.out],
                           capture_output=True, text=True)
        if r.returncode != 0:
            sys.exit(r.stderr)
    print(f"{a.out}  ({a.dur:.1f} s, {a.bpm:g} BPM, provisoria)")


if __name__ == "__main__":
    main()
