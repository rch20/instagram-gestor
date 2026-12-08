# Monta o HTML final do Reel da ficha v2 (07/12/2026): injeta os dados do áudio (bocas e tempos das palavras).
import json, sys
d=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'dados.json'))
s=open('base_v2.html').read().replace('__DADOS__',json.dumps(d,ensure_ascii=False))
open(sys.argv[2] if len(sys.argv)>2 else 'reel-animado.html','w').write(s)
