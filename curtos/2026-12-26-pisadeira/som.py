# SOM da Pisadeira: ambiência contínua, trilha grave, respiração, unha no pano, relógio, galo. Só gravações reais CC0 + voz.
import subprocess, numpy as np, sys, glob
from concurrent.futures import ThreadPoolExecutor
SR, DUR = 48000, 62.3; OUT=sys.argv[1]; EP='../../ecos-dentro-do-filme/ep02-se-eu-fizesse-barulho/sons/'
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
Q='highpass=f=60,aecho=0.9:0.45:31|57|89:0.22|0.15|0.08'; VF='highpass=f=75,acompressor=threshold=-26dB:ratio=3:attack=8:release=140:makeup=4'
exec(open('legendas.py').read().split('F={')[0].split('import json')[1])
for n,t in {f'vozes/{k}_{v[1]}.mp3':v[0] for k,v in V.items()}.items():
    x=ler(n,af=VF,corta=False); k=int(.4*SR); e=np.sort([np.sqrt((x[i:i+k]**2).mean()) for i in range(0,len(x)-k,k//2)]); x=np.clip(x/e[int(len(e)*.8)]*10**(-17/20),-.75,.75); poe(x,t,20*np.log10(np.abs(x).max()),em=voz)
# ambiência o tempo todo
cama('noite',0,45.9,-43,'lowpass=f=5000'); cama('dia',45.6,50.2,-36,'highpass=f=200',fi=.4,fo=.3); cama('noite',50,62.3,-40,'lowpass=f=5000',fi=.2); cama('ventilador',0,62.3,-43,'lowpass=f=900')
# trilha
cama('t_agonia',0,3.6,-24,fi=.02,fo=.3,em=mus); cama('t_cello',3.4,13.2,-27,fi=.4,fo=.6,em=mus); cama('t_sombrio',12.8,28.3,-26,fi=1.2,fo=.08,em=mus); cama('t_arco',16.6,28.2,-29,'lowpass=f=3000',fi=2.5,fo=.05,em=mus); cama('t_agonia',28.4,41.2,-25,fi=.15,fo=.6,em=mus); cama('t_graves',30.0,41.4,-24,fi=1,fo=.5,em=mus); cama('t_porao',40.8,46,-24,fi=.8,fo=.6,em=mus); cama('t_cello',45.8,50.3,-30,fi=.8,fo=.4,em=mus); cama('t_sombrio',50,62.3,-26,fi=1,fo=.4,em=mus); cama('t_aleat',53.5,59.6,-28,fi=2,fo=.1,em=mus)
B=lambda t,db,f=220,fim=None: poe(ler('t_boom',af=f'lowpass=f={f}'),t,db,fo=.7,fim=fim or t+2.4)
# gancho
B(0.02,-12); poe(ler('respmonstro',0,1.6,Q),.05,-15); B(1.4,-9,300); poe(ler('t_choque',0,1.6,'lowpass=f=2500'),1.4,-17,fo=.8); poe(ler('unha',0,1.4,Q),2.0,-15,.3)
# lembrança
poe(ler('madeira',0,1,Q),3.45,-21); poe(ler('colher',.2,2.4),7.15,-15,.2,fo=.3); poe(ler('cama',0,2.4,Q),10.0,-14,.2); poe(ler('lencol',2,2,Q),10.1,-22); poe(ler('clique'),12.3,-12,.2)
# cada regra quebrada: pancada seca de madeira
for t in (9.25,12.55,27.75): poe(ler('tabua',0,.5,'lowpass=f=1800'),t,-9,fo=.2); B(t,-17,160,t+1)
# telhado e passos
for i in range(5): poe(ler('tabua' if i%2 else 'madeira2',0,.5,'highpass=f=250,'+Q),13.4+i*.65,-15,-.4+i*.2,fo=.2)
cama('respiramedo',16.6,19.3,-27,Q,fi=.2); cama('relogio',19.2,20.45,-20,'atempo=2.0,atempo=1.5',fi=.05,fo=.1); poe(ler('t_timpano',0,2.5,'lowpass=f=400'),20.45,-12,fo=1)
for i,t in enumerate((22.6,23.25,23.9,25.0,25.7,26.4)): poe(ler('madeira',0,.7,'lowpass=f=1400,'+Q),t,-10+min(i,3),(-.6,-.3,-.1,0,0,0)[i],fo=.3); B(t,-16,140,t+.7); poe(ler('poeira',0,.9,'highpass=f=1500'),t+.1,-27,fo=.3)
# abre o olho, silêncio curto e o buraco
poe(ler('inspira',0,1.0,Q),27.6,-11); poe(ler('madeira2',0,1.2,Q),28.3,-14,-.3); poe(ler('madeira',0,1.2,Q),28.5,-14,.3); cama('respmonstro',28.4,35.6,-25,Q,de=1,fi=.3,fo=.2); B(29.95,-8,320); poe(ler('t_choque',0,2,'lowpass=f=2200'),29.95,-15,fo=1)
c=ler('coracao',0,1.0,'lowpass=f=300'); t=16.8
while t<27.2: poe(c,t,-19,fo=.2); t+=max(.55,1.0-(t-16.8)*.04)
t=33.4
while t<45: poe(c,t,-18,fo=.2); t+=.62
poe(ler('cama',.4,2.2,Q),32.0,-14,.4); poe(ler('madeira2',0,1,Q),31.95,-15,.4)
B(33.35,-8,260); poe(ler('cama',af=Q),33.35,-11); poe(ler('lencol2',af=Q),33.33,-13); poe(ler('bafo',0,1,'highpass=f=500'),33.45,-15,fo=.4)
cama('respiramedo',36,39.1,-22,'highpass=f=900,'+Q,de=2,fi=.2); poe(ler('bafo',0,1.4,'highpass=f=700'),38.3,-17,fo=.7)
poe(ler('unha',.5,3,'highpass=f=250,acompressor=threshold=-30dB:ratio=4:makeup=6'),39.1,-9,.1,fi=.05,fo=.25,fim=41.0); poe(ler('cortina',0,1.8,'highpass=f=400'),39.2,-14,-.1,fo=.3)
cama('respiramedo',41,45.4,-28,Q,fi=.2); poe(ler('lencol',4,1.4,Q),44.35,-13)
poe(ler('galo',af='lowpass=f=6000,'+Q),45.6,-9,-.4,fo=.3,fim=49); poe(ler('bafo',0,2.2,'highpass=f=500'),46.3,-18,.3,fi=.3,fo=.9); poe(ler('respira',0,1.5),48.7,-15,fo=.3)
# embaixo da cama
cama('dormindo',50.1,55,-30,Q,fi=.3); poe(ler('madeira2',0,1.2,Q),52.6,-20,.2); cama('respmonstro',53.6,59.4,-23,Q,de=2,fi=1.5,fo=.05); 
for t in (56.8,57.4,57.9,58.3,58.7): poe(ler('unha',.6,.3,'highpass=f=300'),t,-13,-.4 if int(t*10)%2 else .4,fo=.1); poe(ler('tabua',0,.2,'highpass=f=700'),t,-19,fo=.08)
B(59.1,-6,340); poe(ler('t_choque',0,1.6,'lowpass=f=2600'),59.05,-12,fo=.9); poe(ler('rosna',0,1.2,Q),59.02,-13,fo=.6)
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
s=[20*np.log10(np.sqrt((y[i:i+SR//2]**2).mean())+1e-9) for i in range(0,N-SR//2+1,SR//2)]; print('baixos:',[(i/2,round(v)) for i,v in enumerate(s) if v<-28])
