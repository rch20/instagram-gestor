# Áudio do Reel "parede de envelopes" (04/12/2026): voz (Francisca) + trilha original + efeitos.
# Funções de síntese reaproveitadas do Reel da mascote (17/12). Gera mix.wav e dados.json (tempos e legendas).
import numpy as np, subprocess, json, re, sys, os, unicodedata
SR=44100; rng=np.random.default_rng(7)
D=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
IDS=['f1','f2','f3','f4','f5','f6','f7','f8','f9','f10']
GAP={'f2':0.25,'f3':0.35,'f4':0.2,'f5':0.3,'f6':0.3,'f7':0.35,'f8':0.25,'f9':0.45,'f10':0.2}
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
def vtt(k):
    out=[]
    for m in re.finditer(r'(\d+):(\d+):(\d+),(\d+) --> (\d+):(\d+):(\d+),(\d+)\n(.+)',open(D+k+'.vtt',encoding='utf-8').read()):
        g=m.groups(); out.append((int(g[1])*60+int(g[2])+int(g[3])/1000,int(g[5])*60+int(g[6])+int(g[7])/1000,g[8].strip()))
    return out
T={}; FIM={}; caps=[]; cur=0.15
for k in IDS:
    cur+=GAP.get(k,0); T[k]=round(cur,3); w=vtt(k)
    for s,e,x in w: caps.append({'f':k,'s':round(cur+s,3),'e':round(cur+e,3),'w':x})
    FIM[k]=round(cur+w[-1][1],3); cur=FIM[k]
DUR=round(FIM['f10']+1.4,2); N=int(DUR*SR); t=np.arange(N)/SR
voz=np.zeros(N)
for k in IDS:
    a=load(D+k+'.mp3'); i=int(T[k]*SR); voz[i:i+len(a)]+=a[:max(0,N-i)]
def env(n,a=0.005,d=0.3):
    x=np.arange(n)/SR; return np.minimum(x/max(a,1e-4),1)*np.exp(-x/d)
def add(buf,start,sig,g=1.0):
    i=int(start*SR)
    if i>=N: return
    j=min(N,i+len(sig)); buf[i:j]+=g*sig[:j-i]
def tone(f,dur,decay=0.5,harm=(1,.35,.12),a=0.004):
    n=int(dur*SR); x=np.arange(n)/SR
    return sum(h*np.sin(2*np.pi*f*(k+1)*x) for k,h in enumerate(harm))*env(n,a,decay)
hz=lambda m:440*2**((m-69)/12)
def lp(x,k):  # passa-baixa simples (média móvel exponencial)
    y=np.zeros_like(x); acc=0.0; kk=np.broadcast_to(np.asarray(k,dtype=float),x.shape)
    for i in range(len(x)): acc+=kk[i]*(x[i]-acc); y[i]=acc
    return y
def noise(n): return rng.standard_normal(n)

def ato_alegre(t0,t1,bpm=112,g=1.0):
    b=60/bpm; prog=[(48,[60,64,67,72]),(43,[59,62,67,71]),(45,[60,64,69,72]),(41,[60,65,69,72])]
    tt=t0; s=0
    while tt<t1:
        root,ch=prog[(s//8)%4]
        if s%8==0: add(mus,tt,tone(hz(root),b*8,1.0,(1,.3)),0.20*g)
        if s%2==0: add(mus,tt,tone(hz(root+12),b,0.16,(1,.5)),0.10*g)
        m=ch[[0,2,1,3,2,1,3,2][s%8]]; add(mus,tt,tone(hz(m+12),b,0.2,(1,.4,.15)),0.08*g)
        if s%4==0:
            n=int(0.22*SR); x=np.arange(n)/SR; add(mus,tt,np.sin(2*np.pi*(50+110*np.exp(-x*32))*x)*env(n,0.002,0.13),0.34*g)
        if s%4==2:
            n=int(0.09*SR); add(mus,tt,noise(n)*env(n,0.001,0.035),0.06*g)
        n=int(0.025*SR); add(mus,tt,noise(n)*env(n,0.0005,0.006),0.025*g)  # chimbal
        tt+=b/2; s+=1

sfx=np.zeros(N)
def vibra(s0,d=0.32):
    n=int(d*SR); x=np.arange(n)/SR; s=np.sign(np.sin(2*np.pi*150*x))*(0.55+0.45*np.sin(2*np.pi*30*x))
    add(sfx,s0,lp(s*np.minimum(x/0.01,1)*np.minimum((d-x)/0.02,1),0.25),0.22)
def impacto(s0,g=0.6):
    n=int(0.7*SR); x=np.arange(n)/SR
    add(sfx,s0,np.sin(2*np.pi*(38+70*np.exp(-x*18))*x)*env(n,0.001,0.32),g)
    m=int(0.12*SR); add(sfx,s0,lp(noise(m),0.3)*env(m,0.001,0.04),g*0.5)
def boing(s0,g=0.16):
    n=int(0.4*SR); x=np.arange(n)/SR; f=220+260*np.sin(2*np.pi*7*x)*np.exp(-x*6)+180*x
    add(sfx,s0,np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.003,0.18),g)
def pop(s0,f=900,g=0.2):
    n=int(0.09*SR); x=np.arange(n)/SR; add(sfx,s0,np.sin(2*np.pi*(f+800*np.exp(-x*60))*x)*env(n,0.001,0.03),g)
def tecla(s0,g=0.07):
    n=int(0.02*SR); add(sfx,s0,lp(noise(n),0.5)*env(n,0.0003,0.006),g)
def riser(s0,d,g=0.16):
    n=int(d*SR); x=np.arange(n)/SR; nz=lp(noise(n),0.08+0.5*(x/d))
    sw=np.sin(2*np.pi*np.cumsum(200+1800*(x/d)**2)/SR)*0.25
    add(sfx,s0,(nz+sw)*(x/d)**2,g)
def whoosh(s0,d=0.35,g=0.14):
    n=int(d*SR); x=np.arange(n)/SR; add(sfx,s0,lp(noise(n),0.15)*np.sin(np.pi*x/d)**2,g)
def toque(s0,g=0.18):
    add(sfx,s0,tone(1800,0.06,0.012,(1,.2),0.0005),g); add(sfx,s0+0.01,tone(900,0.05,0.01,(1,),0.0005),g*0.6)
def moeda(s0,g=0.15):
    add(sfx,s0,tone(hz(88),0.12,0.06,(1,.3,.2)),g); add(sfx,s0+0.08,tone(hz(95),0.5,0.2,(1,.3,.2)),g)
def ding(s0,g=0.2):
    add(sfx,s0,tone(1568,0.6,0.25,(1,.3)),g); add(sfx,s0+0.09,tone(2093,0.7,0.3,(1,.3)),g)
def sucesso(s0,g=0.12):
    for k,m in enumerate([72,76,79,84]): add(sfx,s0+k*0.06,tone(hz(m),0.9,0.4,(1,.25)),g)
def grilo(s0,g=0.025):
    for k in range(3):
        n=int(0.05*SR); x=np.arange(n)/SR; add(sfx,s0+k*0.07,np.sin(2*np.pi*4400*x)*np.sin(np.pi*x/0.05),g)
mus=np.zeros(N)
# trilha: começo mais contido (pulso + pad), virada alegre na parede de envelopes
b=60/96
for k in range(int(T['f3']/b)+1):
    add(mus,k*b,tone(hz(36),b*0.9,0.35,(1,.4)),0.22)
    n=int(0.03*SR); add(mus,k*b+b/2,noise(n)*env(n,0.0005,0.008),0.04)
pad=sum(np.sin(2*np.pi*hz(m)*t)*0.5 for m in (60,64,67))*np.clip(t/1.0,0,1)*(t<T['f3'])
mus+=pad*0.03
ato_alegre(T['f3'],DUR-0.9,bpm=112,g=0.9)
add(mus,DUR-0.9,tone(hz(48),0.8,0.4,(1,.3)),0.3); add(mus,DUR-0.9,tone(hz(72),0.8,0.4,(1,.3)),0.12)
fade=np.ones(N); i0=int((DUR-0.5)*SR); fade[i0:]=np.linspace(1,0,N-i0); mus*=fade
venv=np.convolve(np.abs(voz),np.ones(int(0.12*SR))/int(0.12*SR),'same')
mus*=(1-0.8*np.clip(venv/0.025,0,1))*0.6
def W(f,w):
    for c in caps:
        if c['f']==f and re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',c['w'].lower())).startswith(w): return c['s']
    return T[f]
E=[('pop',0.05,{'f':500,'g':0.18}),('grilo',1.6,{}),('grilo',2.3,{}),('whoosh',T['f2']-0.05,{'d':0.5,'g':0.2}),('sucesso',T['f2']+0.4,{'g':0.06}),
   ('whoosh',T['f3']-0.1,{'d':0.4,'g':0.18})]
for i in range(20): E.append(('pop',T['f3']+0.05+i*0.055+0.12,{'f':700+(i%5)*120,'g':0.09}))
E+= [('whoosh',T['f4']+0.2,{'d':0.55,'g':0.18}),('whoosh',T['f5']-0.05,{'d':0.35,'g':0.16}),('boing',T['f5']+0.35,{'g':0.08}),
     ('pop',W('f5','dez'),{'f':900,'g':0.15}),('pop',W('f5','quinze'),{'f':1050,'g':0.15}),('pop',W('f5','vinte'),{'f':1200,'g':0.15}),
     ('impacto',W('f6','so')+0.3,{'g':0.6}),('ding',W('f7','link')+0.1,{'g':0.14}),('whoosh',T['f8']-0.05,{'d':0.4,'g':0.16})]
for i in range(18): E.append(('pop',T['f8']+0.6+i*0.17,{'f':800+i*30,'g':0.08}))
E+= [('riser',T['f9']-0.8,{'d':0.8,'g':0.12}),('whoosh',T['f9'],{'d':0.45,'g':0.2}),('sucesso',T['f9']+0.3,{'g':0.08}),('pop',T['f10']-0.1,{'f':800,'g':0.16}),('ding',T['f10']+0.15,{'g':0.14})]
for a,b_,c in E: globals()[a](b_,**c)
mix=voz*1.15+mus+sfx
st=np.stack([mix,mix],1); st/=max(1e-9,np.abs(st).max())*1.1
st.astype(np.float32).tofile(os.path.join(OUT,'mix.f32'))
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i',os.path.join(OUT,'mix.f32'),'-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','44100',os.path.join(OUT,'mix.wav')],check=True)
json.dump({'dur':DUR,'falas':T,'fim':FIM,'caps':caps},open(os.path.join(OUT,'dados.json'),'w'),ensure_ascii=False)
print('dur',DUR,T)
