"""Gera a narração de um Reel (01/12/2026).

Lê <pasta>/narracao.json e grava <pasta>/audio/<voz>/<id>.mp3 + <id>.vtt (tempo de cada palavra).
Usa edge-tts (vozes neurais em pt-BR, sem custo). Roda só no GitHub Actions (o ambiente do agente não instala pacotes).
"""
import asyncio, json, os, sys
import edge_tts

async def gerar(pasta):
    cfg = json.load(open(os.path.join(pasta, "narracao.json"), encoding="utf-8"))
    vozes = [cfg["voz"]] + cfg.get("alternativas", [])
    for voz in vozes:
        saida = os.path.join(pasta, "audio", voz)
        os.makedirs(saida, exist_ok=True)
        for f in cfg["falas"]:
          try:
            try:
                com = edge_tts.Communicate(f["texto"], voz, rate=cfg.get("rate", "+0%"), pitch=cfg.get("pitch", "+0Hz"), boundary="WordBoundary")
            except TypeError:
                com = edge_tts.Communicate(f["texto"], voz, rate=cfg.get("rate", "+0%"), pitch=cfg.get("pitch", "+0Hz"))
            sub = edge_tts.SubMaker()
            with open(os.path.join(saida, f["id"] + ".mp3"), "wb") as mp3:
                async for parte in com.stream():
                    if parte["type"] == "audio":
                        mp3.write(parte["data"])
                    elif parte["type"] in ("WordBoundary", "SentenceBoundary"):
                        sub.feed(parte)
            with open(os.path.join(saida, f["id"] + ".vtt"), "w", encoding="utf-8") as v:
                v.write(sub.get_srt())
            print("ok", voz, f["id"])
          except Exception as e:
            print("::warning::falhou", voz, f["id"], repr(e)[:300])
            if voz == cfg["voz"]:
                raise

asyncio.run(gerar(sys.argv[1]))
