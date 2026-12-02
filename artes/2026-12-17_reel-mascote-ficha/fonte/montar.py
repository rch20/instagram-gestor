import json, sys
DJ=sys.argv[1] if len(sys.argv)>1 else 'out/dados.json'; OUTH=sys.argv[2] if len(sys.argv)>2 else 'render.html'
TELAS={'detalhe':'telas/detalhe.jpg','ficha':'telas/n3_demo_celular_ficha_2_c_assinar.png','assinar':'telas/n4_demo_celular_ficha_2_c_assinar.png',
 'assinado':'telas/n4_demo_celular_ficha_2_d_assinado.png','termo':'telas/demo_celular_ficha_1_a.png'}
PASSOS=[{'t':6.75,'tela':'detalhe'},{'t':8.2,'tela':'ficha'},{'t':10.2,'tela':'assinar','revela':{'tela':'assinado','t0':10.85,'t1':11.45,'y0':0.545,'y1':0.725}},{'t':11.95,'tela':'termo'}]
ZOOMS=[{'t0':8.4,'t1':9.75,'z':1.35,'x':0.5,'y':0.5},{'t0':10.3,'t1':11.8,'z':1.5,'x':0.5,'y':0.62},{'t0':12.2,'t1':15.3,'z':1.45,'x':0.5,'y':0.42}]
TOQUES=[{'t':7.85,'x':0.5,'y':0.466},{'t':9.95,'x':0.5,'y':0.959},{'t':11.75,'x':0.5,'y':0.959},{'t':12.35,'x':0.5,'y':0.565},{'t':14.85,'x':0.5,'y':0.503}]
TOK=12.0
d=json.load(open(DJ)); s=open('base.html').read()
for k,v in {'__DADOS__':d,'__TELAS__':TELAS,'__PASSOS__':PASSOS,'__ZOOMS__':ZOOMS,'__TOQUES__':TOQUES,'__TOK__':TOK}.items(): s=s.replace(k,json.dumps(v,ensure_ascii=False))
open(OUTH,'w').write(s)
