import numpy as np, subprocess, json, re, sys
SR=44100
D='/home/claude/instagram-gestor/artes/2026-12-01_mascote-23h47/audio/pt-BR-FranciscaNeural/'
DUR=20.5
FALAS={'f1':0.45,'f2':5.75,'f3':8.25,'f4':14.3,'f5':17.0}
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
N=int(DUR*SR); voz=np.zeros(N)
caps=[]
for k,t0 in FALAS.items():
    a=load(D+k+'.mp3'); i=int(t0*SR); voz[i:i+len(a)]+=a[:N-i]
    txt=open(D+k+'.vtt',encoding='utf-8').read()
    for m in re.finditer(r'(\d+):(\d+):(\d+),(\d+) --> (\d+):(\d+):(\d+),(\d+)\n(.+)',txt):
        g=m.groups(); s=int(g[0])*3600+int(g[1])*60+int(g[2])+int(g[3])/1000; e=int(g[4])*3600+int(g[5])*60+int(g[6])+int(g[7])/1000
        caps.append({'f':k,'s':round(t0+s,3),'e':round(t0+e,3),'w':g[8].strip()})
    print(k,t0,round(len(a)/SR,2),'fim',round(t0+len(a)/SR,2))
t=np.arange(N)/SR
def env(n,a=0.005,d=0.3):
    x=np.arange(n)/SR; return np.minimum(x/a,1)*np.exp(-x/d)
def add(buf,start,sig,g=1.0):
    i=int(start*SR); j=min(N,i+len(sig)); buf[i:j]+=g*sig[:j-i]
def note(f,dur,decay=0.5,harm=(1,.35,.12)):
    n=int(dur*SR); x=np.arange(n)/SR
    s=sum(h*np.sin(2*np.pi*f*(k+1)*x) for k,h in enumerate(harm)); return s*env(n,0.004,decay)
def hz(m): return 440*2**((m-69)/12)
mus=np.zeros(N)
# Cena noturna (0-8s): caixinha de música lenta em Lá menor
bpm=84; b=60/bpm
night=[(57,[69,72,76,72]),(53,[69,72,77,72]),(48,[67,72,76,72]),(52,[68,71,76,71])]
tt=0.0
while tt<7.9:
    for root,arp in night:
        if tt>=7.9: break
        add(mus,tt,note(hz(root-12),b*4,1.6,(1,.2)),0.20)
        for k,m in enumerate(arp):
            if tt+k*b<7.9: add(mus,tt+k*b,note(hz(m+12),b*2,0.6,(1,.25,.05)),0.10)
        tt+=4*b
# Virada (8-20.5s): alegre, Dó maior, 108 bpm, pluck + baixo + palmas leves
bpm=108; b=60/bpm; prog=[(48,[60,64,67,72]),(43,[59,62,67,71]),(45,[60,64,69,72]),(41,[60,65,69,72])]
tt=8.0; step=0
while tt<DUR-0.6:
    root,ch=prog[(step//8)%4]
    if step%8==0: add(mus,tt,note(hz(root),b*8,1.2,(1,.3)),0.22)
    if step%2==0: add(mus,tt,note(hz(root+12),b,0.18,(1,.5)),0.10)
    m=ch[[0,2,1,3,2,1,3,2][step%8]]
    add(mus,tt,note(hz(m+12),b,0.22,(1,.4,.15)),0.085)
    if step%4==2:  # palma (ruído curto)
        n=int(0.08*SR); add(mus,tt,np.random.randn(n)*env(n,0.001,0.03),0.05)
    if step%4==0:  # bumbo suave
        n=int(0.2*SR); x=np.arange(n)/SR; add(mus,tt,np.sin(2*np.pi*(55+90*np.exp(-x*30))*x)*env(n,0.002,0.12),0.28)
    tt+=b/2; step+=1
# fade final e ducking sob a voz
fade=np.ones(N); fade[int((DUR-1.2)*SR):]=np.linspace(1,0,N-int((DUR-1.2)*SR)); mus*=fade
venv=np.convolve(np.abs(voz),np.ones(int(0.15*SR))/int(0.15*SR),'same'); duck=1-0.7*np.clip(venv/0.04,0,1); mus*=duck*0.75
sfx=np.zeros(N)
def buzz(start,dur=0.35):
    n=int(dur*SR); x=np.arange(n)/SR; s=np.sign(np.sin(2*np.pi*140*x))*(0.5+0.5*np.sin(2*np.pi*28*x))
    s*=np.minimum(x/0.01,1)*np.minimum((dur-x)/0.02,1); add(sfx,start,s,0.10)
for s0 in (0.15,0.65): buzz(s0)
def ding(start,g=0.22):
    add(sfx,start,note(1568,0.6,0.25,(1,.3)),g); add(sfx,start+0.09,note(2093,0.7,0.3,(1,.3)),g)
ding(1.25)
def pop(start,f=900,g=0.18):
    n=int(0.09*SR); x=np.arange(n)/SR; add(sfx,start,np.sin(2*np.pi*(f+700*np.exp(-x*60))*x)*env(n,0.001,0.03),g)
for s0,f in ((5.9,800),(6.4,950),(6.9,1100),(7.3,1250)): pop(s0,f)
# brilho da virada: varredura de ruído + sininhos
n=int(0.9*SR); x=np.arange(n)/SR; nz=np.random.randn(n); 
from numpy.fft import rfft, irfft
sw=np.zeros(n)
for k in range(9):
    seg=slice(k*n//9,(k+1)*n//9); f=600+k*900
    sw[seg]=np.sin(2*np.pi*f*x[seg])*0.0
add(sfx,7.55,nz*np.linspace(0,1,n)**2*np.exp(-np.maximum(x-0.6,0)*20)*0.6,0.10)
for k,m in enumerate([84,88,91,96]): add(sfx,8.0+k*0.07,note(hz(m),0.8,0.35,(1,.2)),0.10)
for s0 in (10.0,11.3): pop(s0,1400,0.14)   # toques na tela
ding(12.4,0.16)  # agendamento confirmado
for k,m in enumerate([79,84,88]): add(sfx,17.0+k*0.08,note(hz(m),0.6,0.3,(1,.2)),0.09)
mix=voz*1.0+mus+sfx
st=np.stack([mix,mix],1)
st/=max(1e-9,np.abs(st).max())*1.12
st.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','44100','mix.wav'],check=True)
# envelope da voz por quadro (lábios)
fps=30; fr=int(DUR*fps); bocas=[]
for i in range(fr):
    a=voz[int(i/fps*SR):int((i+1)/fps*SR)]; bocas.append(round(float(np.sqrt((a**2).mean())) if len(a) else 0,4))
mx=max(bocas); bocas=[round(min(1,v/mx*1.6),3) for v in bocas]
json.dump({'dur':DUR,'bocas':bocas,'caps':caps},open('dados.json','w'),ensure_ascii=False)
print('ok', len(caps),'palavras')
