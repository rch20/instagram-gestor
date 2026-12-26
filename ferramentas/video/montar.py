"""Monta o projeto de vídeo de um Reel a partir de videos/<id>/ (12/12/2026).

Entrada em videos/<id>/:
  video.json        {"cenas": [...], "numeros_ok": [...], "encenado": true, "pasta_artes": "artes/..."}
                    uma cena por parágrafo da narração (tipos em ferramentas/video/dieb.js)
  narracao.txt      parágrafos separados por linha em branco (o mesmo texto que foi para a ElevenLabs)
  narracao.mp3      voz Dani (ElevenLabs), gerada pelo workflow de narração
  alinhamento.json  tempos da narração (início de cada parágrafo e de cada caractere)

Saída: build/<id>/ = projeto do motor video-motion pronto para make_cues, áudio, render e verificação.
Uso: python ferramentas/video/montar.py videos/<id> [--saida build/<id>]
"""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent
FIM_LOGO = 2.4  # segundos de logo depois do fim da fala
# Dados fictícios das telas recriadas do salão de demonstração (dieb.js): preços e horários de exemplo, não são promessa.
DEMO = ["R$ 170", "R$ 120", "R$ 45", "1h30", "40 min", "2h", "09:00", "10:30", "14:00", "15:30", "16:00", "17:00", "18:00",
        "18:30", "19:00", "13:00", "12:00", "10:00", "31 dez", "1 jan", "28", "29", "30", "31", "2", "1",
        "R$ 45,00",  # tela "sinal"
        "09/01",  # tela "bela" (sáb 09/01, data de exemplo)
        "5", "4", "3", "04/04/2027",  # tela "pacotes" (pacote de exemplo; o código fica no JS de todo Reel)
        "R$ 4.800", "R$ 120", "R$ 1.650", "R$ 3.030"]  # tela "financeiro" (escrito "Valores de exemplo" na própria tela)


def palavras(al):
    """[[palavra, ini, fim], ...] a partir do alinhamento por caractere da ElevenLabs."""
    ch, ini, fim = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    out, cur, a = [], "", None
    for c, s, e in zip(ch, ini, fim):
        if c.isspace():
            if cur:
                out.append([cur, round(a, 3), round(prev_e, 3)])
            cur, a = "", None
            continue
        if a is None:
            a = s
        cur += c
        prev_e = e
    if cur:
        out.append([cur, round(a, 3), round(prev_e, 3)])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pasta")
    ap.add_argument("--saida")
    a = ap.parse_args()
    src = (RAIZ / a.pasta).resolve() if not Path(a.pasta).is_absolute() else Path(a.pasta)
    vid = src.name
    dst = Path(a.saida).resolve() if a.saida else RAIZ / "build" / vid
    spec = json.loads((src / "video.json").read_text(encoding="utf-8"))
    al = json.loads((src / "alinhamento.json").read_text(encoding="utf-8"))
    pars = al["paragrafos"]
    cenas = spec["cenas"]
    if len(pars) != len(cenas):
        sys.exit(f"ERRO: {len(pars)} parágrafos na narração e {len(cenas)} cenas no video.json (precisa ser 1 para 1)")
    if any(p["inicio"] is None for p in pars):
        sys.exit("ERRO: algum parágrafo sem tempo no alinhamento")
    fala_fim = float(al["fim"])
    dur = round(fala_fim + FIM_LOGO, 2)

    if dst.exists():
        shutil.rmtree(dst)
    subprocess.run([sys.executable, str(AQUI / "motor" / "tools" / "new_project.py"), str(dst), "--name", vid,
                    "--duration", f"{dur}", "--bpm", "100", "--blank", "--kit", str(RAIZ / ".claude" / "video-marca")],
                   check=True, stdout=subprocess.DEVNULL)

    starts = [0.0] + [round(float(p["inicio"]) - 0.12, 3) for p in pars[1:]]
    linhas = [f"name: {vid}", f"duration: {dur}", "fps: 60", "bpm: 100",
              f"cover: {spec.get('capa', round(min(starts[1] if len(starts) > 1 else 2, 3.0) - 0.4, 2))}", "", "scenes:"]
    for i in range(len(cenas)):
        fim = starts[i + 1] if i + 1 < len(starts) else dur
        linhas.append(f"  - {{id: c{i}, start: {starts[i]}, end: {fim}, bg: claro}}")
    linhas += ["", "events:", f"  cena_in: {json.dumps(starts[1:])}", f"  logo_in: {starts[-1]}", "", "words: []", ""]
    data = {"cenas": cenas, "legenda": palavras(al["alinhamento"]), "fala_fim": fala_fim}
    if spec.get("encenado", True):
        data["aviso"] = "Cenas e nomes ilustrativos"
        data["aviso_ate"] = starts[-1]
    linhas.append("data: " + json.dumps(data, ensure_ascii=False))
    linhas.append("numeros_ok: " + json.dumps(sorted(set(["14"] + DEMO + spec.get("numeros_ok", []))), ensure_ascii=False))
    (dst / "roteiro.yaml").write_text("\n".join(linhas) + "\n", encoding="utf-8")

    shutil.copy(AQUI / "dieb.js", dst / "scenes" / "20_dieb.js")
    idx = dst / "index.html"
    html = idx.read_text(encoding="utf-8")
    if "20_dieb.js" not in html:
        html = html.replace('<script src="scenes/00_background.js"></script>',
                            '<script src="scenes/00_background.js"></script>\n  <script src="scenes/20_dieb.js"></script>')
        idx.write_text(html, encoding="utf-8")
    shutil.copy(src / "narracao.mp3", dst / "audio" / "narracao.mp3")
    shutil.copy(AQUI / "make_audio_dieb.py", dst / "audio" / "make_audio.py")
    if spec.get("musica"):  # trilha pronta no lugar da sintética (12/12/2026, teste pedido pelo dono)
        shutil.copy(RAIZ / spec["musica"], dst / "audio" / "musica.mp3")
    print(f"projeto: {dst}  duração {dur} s, {len(cenas)} cenas, inícios {starts}")


if __name__ == "__main__":
    main()
