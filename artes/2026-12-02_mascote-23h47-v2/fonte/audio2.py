# Áudio do Reel v2: voz (Thalita) + trilha original em 3 atos + efeitos no quadro exato.
import numpy as np, subprocess, json, re
SR=44100; rng=np.random.default_rng(7)
D='/home/claude/instagram-gestor/artes/2026-12-02_mascote-23h47-v2/audio/pt-BR-ThalitaMultilingualNeural/'
T={'f1':0.30,'f2':2.75,'f3':6.0,'f4':7.2,'f5':10.35,'f6':11.95,'f7':14.7,'f8':17.0,'f9':22.55}
TEMPO={'f8':1.12}
DUR=24.9; N=int(DUR*SR); t=np.arange(N)/SR
def load(p,tempo=1.0):
    af=['-af',f'atempo={tempo}'] if tempo!=1.0 else []
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,*af,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
voz=np.zeros(N); caps=[]
for k,t0 in T.items():
    tp=TEMPO.get(k,1.0); a=load(D+k+'.mp3',tp); i=int(t0*SR); voz[i:i+len(a)]+=a[:max(0,N-i)]
    for m in re.finditer(r'(\d+):(\d+):(\d+),(\d+) --> (\d+):(\d+):(\d+),(\d+)\n(.+)',open(D+k+'.vtt',encoding='utf-8').read()):
        g=m.groups(); s=(int(g[1])*60+int(g[2])+int(g[3])/1000)/tp; e=(int(g[5])*60+int(g[6])+int(g[7])/1000)/tp
        caps.append({'f':k,'s':round(t0+s,3),'e':round(t0+e,3),'w':g[8].strip()})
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
mus=np.zeros(N)
# ATO 1 (0-5.9): tensão — pulso grave, tique de relógio, pad menor abafado
b=60/90
for k in range(int(5.9/b)+1):
    tt=k*b
    add(mus,tt,tone(hz(33),b*0.9,0.35,(1,.4)),0.30)        # pulso grave (Lá)
    n=int(0.03*SR); add(mus,tt+b/2,noise(n)*env(n,0.0005,0.008),0.05)  # tique
pad=sum(np.sin(2*np.pi*hz(m)*t)*0.5 for m in (57,60,64))*np.clip(1-np.abs(t-3)/3,0,1)*(t<5.9)
mus+=pad*0.035
# ATO 2 (5.95-14.4): virada alegre, 112 bpm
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
ato_alegre(5.95,14.4)
# ATO 3 (14.4-16.9): caixinha de música
b=60/84
for k,m in enumerate([76,72,69,72,74,71,67]):
    add(mus,14.45+k*b*0.5,tone(hz(m+12),1.2,0.7,(1,.25,.05)),0.09)
add(mus,14.45,tone(hz(45),2.6,1.5,(1,.2)),0.15)
# ATO 4 (16.95-fim): volta alegre e fecha no tempo
ato_alegre(16.95,24.2)
add(mus,24.2,tone(hz(48),0.7,0.4,(1,.3)),0.3); add(mus,24.2,tone(hz(72),0.7,0.4,(1,.3)),0.12)
fade=np.ones(N); i0=int(24.45*SR); fade[i0:]=np.linspace(1,0,N-i0); mus*=fade
venv=np.convolve(np.abs(voz),np.ones(int(0.12*SR))/int(0.12*SR),'same')
mus*=(1-0.82*np.clip(venv/0.025,0,1))*0.62
# EFEITOS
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
EV=json.load(open('eventos.json'))
for e in EV:
    f=globals()[e['tipo']]; f(e['t'],**e.get('args',{}))
mix=voz*1.15+mus+sfx
st=np.stack([mix,mix],1); st/=max(1e-9,np.abs(st).max())*1.1
st.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','44100','mix.wav'],check=True)
def db(x): return 20*np.log10(np.sqrt((x**2).mean())+1e-9)
print('voz',round(db(voz[np.abs(voz)>1e-4]),1),'musica sob voz',round(db(mus[np.abs(voz)>1e-4]),1))
fps=30; fr=int(round(DUR*fps)); bocas=[]
for i in range(fr):
    a=voz[int(i/fps*SR):int((i+1)/fps*SR)]; bocas.append(float(np.sqrt((a**2).mean())) if len(a) else 0)
mx=max(bocas); bocas=[round(min(1,v/mx*1.5),3) for v in bocas]
json.dump({'dur':DUR,'bocas':bocas,'caps':caps,'falas':T},open('dados.json','w'),ensure_ascii=False)
print('ok',len(caps))
