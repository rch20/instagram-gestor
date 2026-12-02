import json, subprocess, sys
TELAS={'horario':'telas/demo_celular_07_horario.jpg','confirmar':'telas/demo_celular_08_confirmar.jpg','confirmado':'telas/demo_celular_09_confirmado.jpg',
 'pix':'telas/demo_celular_03_pix_valor.jpg','pix_ok':'telas/demo_celular_06_pix_enviado.jpg','pres':'telas/presenca_pergunta.jpg','pres_ok':'telas/presenca_ok.jpg'}
PASSOS=[{'t':6.75,'tela':'horario'},{'t':8.35,'tela':'confirmar'},{'t':9.4,'tela':'confirmado'},{'t':10.2,'tela':'pix'},{'t':11.5,'tela':'pix_ok'},{'t':11.95,'tela':'pres'},{'t':12.9,'tela':'pres_ok'}]
ZOOMS=[{'t0':7.55,'t1':8.35,'z':1.35,'x':0.75,'y':0.6},{'t0':10.35,'t1':11.45,'z':1.55,'x':0.5,'y':0.52},{'t0':12.0,'t1':13.95,'z':1.45,'x':0.5,'y':0.28}]
TOQUES=[{'t':7.95,'x':0.85,'y':0.62},{'t':9.05,'x':0.5,'y':0.82},{'t':12.6,'x':0.5,'y':0.344}]
d=json.load(open('dados.json'))
s=open('reel.html').read()
for k,v in {'__DADOS__':d,'__TELAS__':TELAS,'__PASSOS__':PASSOS,'__ZOOMS__':ZOOMS,'__TOQUES__':TOQUES}.items(): s=s.replace(k,json.dumps(v,ensure_ascii=False))
s=s.replace('height:1126px','height:1084px').replace('height:1090px','height:1048px')
open('render.html','w').write(s)
