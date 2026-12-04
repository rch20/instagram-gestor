# Monta render.html a partir de base.html + dados.json (saída do audio.py).
import json, sys
dj, outh = sys.argv[1], sys.argv[2]
s = open('base.html').read().replace('__DADOS__', json.dumps(json.load(open(dj)), ensure_ascii=False))
open(outh, 'w').write(s)
