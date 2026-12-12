#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Áudio dos Reels do Dia e Beleza (12/12/2026): narração da voz Dani + trilha leve + efeitos nos cortes.

Lê ../cues.json (gerado por tools/make_cues.py a partir do roteiro montado por ferramentas/video/montar.py)
e audio/narracao.mp3. A trilha fica baixa durante a fala; o logo leva o impacto da marca.
Uso: python audio/make_audio.py [--quick]
"""
import argparse
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import synth as S  # noqa: E402

C = S.load_cues()
G = S.grid(C)
EV = C['events']
DUR = C['duration']
FALA_FIM = C['data'].get('fala_fim', DUR)
# Voz tem picos agudos: com o limitador cortando 7 dB, o AAC subiu o pico para +1,8 dBTP no MP4 (23/12).
# Solução: compressor suave na voz antes da mixagem (menos trabalho para o limitador) e teto do premaster em -3 dBTP.
S.premaster.__defaults__ = (S.TARGET_LUFS, -3.0)
LV = {'trilha': -9.0, 'music': -17.0, 'voz': 0.0, 'pop': -12.0, 'whoosh': -20.0, 'logo': -6.0}


def voz():
    mp3 = Path(__file__).resolve().parent / 'narracao.mp3'
    raw = subprocess.run([str(S.FFMPEG), '-v', 'error', '-i', str(mp3), '-f', 'f32le', '-ac', '2', '-ar', str(S.SR), '-'],
                         check=True, capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)
    x = x / max(1e-9, np.max(np.abs(x)))
    return comprimir(x) * 0.7


def comprimir(x, thr_db=-18.0, ratio=3.0, att=0.004, rel=0.09):
    """Compressor de pico simples (detector estéreo ligado), sem colorir a voz."""
    det = np.max(np.abs(x), axis=0)
    a_at, a_rl = np.exp(-1.0 / (att * S.SR)), np.exp(-1.0 / (rel * S.SR))
    env = np.empty_like(det)
    e = 0.0
    for i, v in enumerate(det):
        e = (a_at * e + (1 - a_at) * v) if v > e else (a_rl * e + (1 - a_rl) * v)
        env[i] = e
    lvl = 20 * np.log10(np.maximum(env, 1e-9))
    over = np.maximum(0.0, lvl - thr_db)
    g = 10 ** (-(over - over / ratio) / 20)
    y = x * g[None, :]
    return y / max(1e-9, np.max(np.abs(y)))


def musica():
    """Trilha pronta (audio/musica.mp3), com entrada curta e saída suave; None se não houver."""
    f = Path(__file__).resolve().parent / 'musica.mp3'
    if not f.exists():
        return None
    raw = subprocess.run([str(S.FFMPEG), '-v', 'error', '-i', str(f), '-t', str(DUR), '-f', 'f32le', '-ac', '2', '-ar', str(S.SR), '-'],
                         check=True, capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)
    n = x.shape[1]
    g = np.ones(n)
    k = min(n, int(0.25 * S.SR)); g[:k] = np.linspace(0, 1, k)
    k2 = min(n, int(1.2 * S.SR)); g[n - k2:] *= np.linspace(1, 0, k2)
    return x * g[None, :] / max(1e-9, np.max(np.abs(x)))


def score(mx):
    logo_t = EV.get('logo_in')
    trilha = musica()
    if trilha is not None:
        mx.add('music', trilha, 0.0, LV['trilha'], 0.0)
        # abaixa a música enquanto a Dani fala (palavra a palavra, com folga)
        for w in C['data'].get('legenda', []):
            mx.duck.append((float(w[1]), 9.0, 0.12, max(0.05, float(w[2]) - float(w[1])), 0.35))
    elif G:
        S.groove(mx, G, 0.0, DUR, chords=('C', 'Am', 'F', 'G'), level=LV['music'], kick_skip=[logo_t] if logo_t else (),
                 hats=True, bass=True, plucks=False, pad=True, clap_on=False)
    mx.add('voz', voz(), 0.0, LV['voz'], 0.0, {'room': 0.04})
    for i, t in enumerate(EV.get('cena_in', [])):
        if logo_t is not None and abs(t - logo_t) < 0.01:
            continue
        d = 0.2
        if t - d > 0:
            mx.add('sfx', S.whoosh(d - 0.02, 900, 4200, f'w{i}', peak_at=0.9, a_pow=1.6, d_pow=0.6), t - d, LV['whoosh'], 0.0)
        mx.hit('sfx', S.pop(S.nf('G5'), f'pop{i}', tau=0.04, glide=0.6), t, f'cena {i + 1} (pop)', (500, 3000),
               gain_db=LV['pop'], send={'room': 0.1})
    if logo_t:
        S.logo_hit(mx, logo_t, 'logo', big=False, gain_db=LV['logo'])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--quick', action='store_true')
    a = ap.parse_args()
    mx = S.Mixer(DUR)
    score(mx)
    total, stems = S.mixdown(mx, fade_out=(DUR - 0.6, DUR))
    res = S.finish(mx, total, stems, C, quick=a.quick)
    if not a.quick and not res['ok']:
        sys.exit(1)


if __name__ == '__main__':
    main()
