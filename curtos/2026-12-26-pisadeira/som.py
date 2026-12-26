# SOM da Pisadeira: ambiência contínua, trilha grave, respiração, unha no pano, relógio, galo. Só gravações reais CC0 + voz.
import subprocess, numpy as np, sys, glob
from concurrent.futures import ThreadPoolExecutor
SR, DUR = 48000, 61.0; OUT=sys.argv[1]; EP='../../ecos-dentro-do-filme/ep02-se-eu-fizesse-barulho/sons/'
N=int(SR*DUR); fx=np.zeros((N,2)); mus=np.zeros((N,2)); voz=np.zeros((N,2)); cache={}
def ler(n,de=0,dur=None,af='anull',corta=True):
    f=n if '/' in n else (glob.glob(f'sons/{n}_[0-9]*.mp3') or glob.glob(f'{EP}{n}_[0-9]*.mp3'))[0]
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(de)]+(['-t',str(dur)] if dur else [])+['-i',f,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').astype(float)
    if corta: i=np.argmax(np.abs(x)>np.abs(x).max()*.08); x=x[max(0,i-240):]
    return x
def poe(x,t,db,pan=0,fi=.005,fo=.06,fim=None,rms=False,em=None):
    em=fx if em is None else em
    x=np.asarray(x); x=x/((np.sqrt((x**2).mean()) if rms else np.abs(x).max())+1e-9)*10**(db/20)
    if fim: x=x[:int((fim-t)*SR)]
    i=int(t*SR); x=x[:N-i].copy(); n=len(x); a,b=min(int(fi*SR),n//2),min(int(fo*SR),n//2); x[:a]*=np.linspace(0,1,a); x[n-b:]*=np.linspace(1,0,b); an=(pan+1)*np.pi/4
    em[i:i+n,0]+=x*np.cos(an)*1.2; em[i:i+n,1]+=x*np.sin(an)*1.2
def cama(n,t0,t1,db,af='anull',de=0,fi=.8,fo=.8,pan=0,em=None):
    x=ler(n,de,min(20,t1-t0+3),af,False); L=len(x); f=min(SR,L//4); M=int((t1-t0)*SR); y=np.zeros(M+2*L); i=0; j=x.copy(); j[:f]*=np.sin(np.linspace(0,np.pi/2,f)); j[-f:]*=np.cos(np.linspace(0,np.pi/2,f))
    while i<M+f: y[i:i+L]+=j; i+=L-f
    poe(y[f:f+M],t0,db,pan,fi,fo,rms=True,em=em)
Q='highpass=f=60,aecho=0.9:0.45:31|57|89:0.22|0.15|0.08'; V='highpass=f=75,acompressor=threshold=-26dB:ratio=3:attack=8:release=140:makeup=4'
for n,t in {'vozes/p1_2.mp3':.15,'vozes/p2_2.mp3':6.9,'vozes/p3_1.mp3':23.2,'vozes/p4_1.mp3':32.4}.items():
    x=ler(n,af=V,corta=False); k=int(.4*SR); e=np.sort([np.sqrt((x[i:i+k]**2).mean()) for i in range(0,len(x)-k,k//2)]); x=np.clip(x/e[int(len(e)*.8)]*10**(-17/20),-.75,.75); poe(x,t,20*np.log10(np.abs(x).max()),em=voz)
# ambiência do quarto o tempo todo
cama('noite',0,46.9,-44,'lowpass=f=5000'); cama('ventilador',0,46.8,-43,'lowpass=f=900'); cama('dia',46.6,61,-37,'highpass=f=200',fi=.6)
# trilha
cama('t_sombrio',0,6.9,-29,fi=.05,em=mus); cama('t_porao',14.0,33,-31,fi=2,em=mus); cama('t_arco',19.4,33,-33,'lowpass=f=3000',fi=3,em=mus); cama('t_agonia',32,43.1,-29,fi=2.5,fo=.5,em=mus); cama('t_graves',36.4,43.2,-27,fi=2,fo=.4,em=mus); cama('t_cello',43,61,-34,fi=1.5,fo=2,em=mus); cama('t_sombrio',55.6,61,-30,fi=1.2,fo=.5,em=mus); cama('t_aleat',25,32.4,-36,fi=2,em=mus)
cama('t_cello',6.7,14.6,-27,fi=.6,fo=.6,em=mus); cama('t_porao',42.8,47.2,-24,fi=1,fo=1,em=mus); cama('t_porao',53.5,61,-25,fi=1.5,fo=.5,em=mus)
# 1-2 gancho e queda
cama('respmonstro',.1,3.2,-30,Q,fi=.1); poe(ler('unha',0,1.2,Q),1.0,-20,.4); poe(ler('lencol',1,1.6,Q),3.9,-26,-.3); poe(ler('t_boom',af='lowpass=f=260'),5.3,-9,fo=.8,fim=8); poe(ler('cama',af=Q),5.32,-9,.1); poe(ler('madeira',0,1.2,Q),5.36,-16); poe(ler('lencol2',af=Q),5.3,-14); poe(ler('inspira',0,1.2,Q),5.45,-14,.3)
# 3-5 lembrança
cama('relogio',3.1,6.7,-32,Q); cama('relogio',6.7,8.8,-24,fi=.05,fo=.2); poe(ler('sino_ding',0,2,'lowpass=f=2500'),6.75,-22,fo=.8); poe(ler('colher',.2,2.4),8.75,-17,.2,fo=.3); poe(ler('cama',0,2.5,Q),11.45,-15,.2); poe(ler('lencol',2,2,Q),11.5,-22); poe(ler('clique'),13.15,-13,.2)
# 6 relógio corre e para
cama('relogio',14.2,16.0,-23,'atempo=2.0,atempo=1.5',fi=.05,fo=.1); poe(ler('t_timpano',0,2.5,'lowpass=f=400'),15.95,-13,fo=1)
# 7 acorda
cama('dormindo',16.8,17.75,-27,Q,fi=.1,fo=.05); poe(ler('inspira',0,1.4,Q),17.75,-10); poe(ler('t_boom',af='lowpass=f=180'),17.75,-17,fo=.6,fim=19.6)
c=ler('coracao',0,1.0,'lowpass=f=300'); t=18.4
while t<42.8: poe(c,t,-19 if t<32 or t>36.4 else -25,fo=.2); t+=max(.52,1.0-(t-18.4)*.022)
# 8 unhas
for t,p in [(19.75,-.5),(19.9,-.45),(20.1,.5),(20.25,.55)]: poe(ler('tabua',0,.25,'highpass=f=700'),t,-19,p,fo=.1)
poe(ler('unha',2,1.6,Q),20.4,-20,.3); poe(ler('cama',.4,2.5,Q),21.2,-19,-.1); cama('respmonstro',21.4,26.2,-28,Q,de=2,fi=1); cama('respiramedo',19.4,23.2,-30,Q,fi=.3)
# 9-10 grito sem voz
poe(ler('madeira2',0,1.6,Q),24.2,-21,-.3); cama('respiramedo',26.2,29.3,-23,'highpass=f=900,'+Q,de=2,fi=.1); poe(ler('bafo',0,1.6,'highpass=f=700'),28.0,-17,fo=.7)
# 11 unha no lençol
poe(ler('unha',.5,3,'highpass=f=250,acompressor=threshold=-30dB:ratio=4:makeup=6'),29.6,-9,.1,fi=.1,fo=.3,fim=32.0); poe(ler('cortina',0,2,'highpass=f=400'),29.9,-15,-.1,fo=.4)
# 12-15 ela
cama('respmonstro',32.3,43,-29,Q,de=1,fi=.6,fo=.05)
for t in (33.15,34.45,35.45): poe(ler('madeira2',0,.8,'highpass=f=200,'+Q),t,-17,.2,fo=.2)
poe(ler('t_riser',0,None,'lowpass=f=1800')[-int(3*SR):],38.4,-19,fi=1.5,fo=.1); poe(ler('t_boom',af='lowpass=f=220'),41.45,-13,fo=.8,fim=44)
# 16 dedo e mão
cama('respiramedo',43.1,46.8,-28,Q,fi=.2); poe(ler('lencol',4,1.6,Q),45.1,-15)
# 17 galo
poe(ler('galo',af='lowpass=f=6000,'+Q),47.0,-10,-.4,fo=.3); poe(ler('bafo',0,2.2,'highpass=f=500'),48.0,-19,.1,fi=.3,fo=.9)
# 18 senta
poe(ler('cama',0,2,Q),50.42,-13); poe(ler('inspira',0,1.4),50.55,-12); cama('respiramedo',51.4,53.9,-23,fi=.2,fo=.3)
# 19 pia: gota e a sombra
g=ler('colher',af='highpass=f=900',dur=1)[:int(.12*SR)]
for k in range(4): poe(ler('sino_ding',0,.25,'highpass=f=1800'),54.35+k/0.9,-30,.2,fo=.2)
poe(ler('unha',2.4,1.8,Q),56.3,-14,-.3,fo=.4); cama('respmonstro',56.6,61,-29,Q,de=3,fi=.8,fo=.4); poe(ler('t_boom',af='lowpass=f=200'),58.0,-14,fo=1,fim=61)
# voz abaixa o resto
mm=lambda x,k:(lambda c:np.r_[c[k:]-c[:-k]])(np.r_[np.zeros(k//2),np.cumsum(np.pad(x,(0,k-k//2),'edge'))])[:N]/k
e=np.sqrt(np.maximum(0,mm((voz**2).sum(1),int(.05*SR)))); d=mm((e>.012).astype(float),int(.3*SR)); base=fx*(1-.35*d[:,None])+mus*(1-.45*d[:,None])
mix=base*1.35+voz
def lufs(y):
    open(OUT+'.f32','wb').write(y.astype('f4').tobytes()); r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i',OUT+'.f32','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(r.rsplit('I:',1)[1].split()[0])
from numpy.lib.stride_tricks import sliding_window_view
def limita(y,c=.79):
    p=np.abs(y).max(1); w=int(.004*SR); q=np.maximum.reduceat(p,np.arange(0,N,w)); q=np.maximum(q,np.maximum(np.r_[q[1:],0],np.r_[0,q[:-1]])); g=np.minimum(1,c/np.maximum(q,1e-9)); g=np.convolve(np.pad(g,2,'edge'),np.ones(5)/5,'valid'); g=np.minimum(g,np.minimum(1,c/np.maximum(q,1e-9))); return np.clip(y*np.interp(np.arange(N),np.arange(len(g))*w+w/2,g)[:,None],-c,c)
k=1
for _ in range(4): y=limita(mix*k); l=lufs(y); k*=10**((-13.6-l)/20)
y=limita(mix*k); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',OUT],input=y.astype('f4').tobytes(),check=True); r=np.sqrt((y**2).mean()); print('lufs',lufs(y),'media dB',20*np.log10(r),'pico',20*np.log10(np.abs(y).max()))
s=[20*np.log10(np.sqrt((y[i:i+SR//2]**2).mean())+1e-9) for i in range(0,N-SR//2+1,SR//2)]; print(' '.join(f'{i/2:g}:{v:.0f}' for i,v in enumerate(s)))
