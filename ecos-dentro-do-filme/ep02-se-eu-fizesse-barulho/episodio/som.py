# MIXAGEM do episódio: silêncio como instrumento. Só gravações reais CC0 (sons/creditos.txt) e a voz.
import subprocess, numpy as np, sys, glob, json, re, os, hashlib
from concurrent.futures import ThreadPoolExecutor
SR, DUR = 48000, 532.0; OUT = sys.argv[1]; faltam=set(); os.makedirs(OUT+'/cache_som',exist_ok=True)
def arq(n):
    r=sorted(glob.glob(f'sons/{n}_[0-9]*.mp3')); 
    if not r: faltam.add(n); return None
    return r[0]
cache={}
def ler(f, de=0, dur=None, af='anull'):
    if not f.endswith('.mp3'): f=arq(f)
    if f is None: return None
    k=(f,de,dur,af)
    if k not in cache:
        c=['ffmpeg','-v','error','-ss',str(de)]+(['-t',str(dur)] if dur else [])+['-i',f,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-']
        h=OUT+'/cache_som/'+hashlib.md5(repr(k).encode()).hexdigest()+'.npy'      # trechos já filtrados ficam em disco
        if os.path.exists(h): cache[k]=np.load(h)
        else: cache[k]=np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,'f4').copy(); np.save(h,cache[k])
    return cache[k].copy()
mix=np.zeros((int(SR*DUR),2),'f4'); voz=np.zeros_like(mix)
def poe(x,t,pico,pan=0.0,fi=0.005,fo=0.05,fim=None,rms=False,em=None):
    if x is None or not len(x): return
    x=x/((np.sqrt((x**2).mean()) if rms else np.abs(x).max())+1e-9)*10**(pico/20)
    if fim: x=x[:int((fim-t)*SR)]
    n=len(x); a=min(int(fi*SR),n//2); b=min(int(fo*SR),n//2); x[:a]*=np.linspace(0,1,a); x[n-b:]*=np.linspace(1,0,b)
    m=mix if em is None else em; i=int(t*SR); x=x[:len(m)-i]; an=(pan+1)*np.pi/4; m[i:i+len(x),0]+=x*np.cos(an)*1.2; m[i:i+len(x),1]+=x*np.sin(an)*1.2
def cama(n,t0,t1,nivel,af='anull',de=0,trecho=20,fi=1.0,fo=1.0,pan=0):   # som contínuo: emenda trechos com cruzamento
    if arq(n) is None: return
    x=ler(n,de,trecho,af); L=len(x); f=int(1.5*SR); N=int((t1-t0)*SR); y=np.zeros(N+L+f,'f4'); i=0
    j=x.copy(); j[:f]*=np.sin(np.linspace(0,np.pi/2,f)); j[-f:]*=np.cos(np.linspace(0,np.pi/2,f))
    while i<N: y[i:i+L]+=j; i+=L-f
    y=y[f:f+N]; poe(y,t0,nivel,pan,fi,fo,rms=True)
SALA='aecho=0.9:0.5:23|41|67:0.25|0.16|0.09'; FORA='highpass=f=90,lowpass=f=1500,'+SALA; B='highpass=f=70,lowpass=f=3400,'+SALA
CASA='highpass=f=60,aecho=0.9:0.45:31|57|89:0.22|0.15|0.08'; LONGE='lowpass=f=700,highpass=f=60,'+SALA; PORAO='lowpass=f=620,highpass=f=120,aecho=0.9:0.5:40|75:0.25|0.15'
V='highpass=f=75,acompressor=threshold=-26dB:ratio=3:attack=8:release=140:makeup=4'
VOZ={'../../vozes/audicao/diogo_1':2.2,'../../vozes/audicao/diogo_2':10.1,'c03_1':44.6,'c04_2':69.5,'c05_1':112.4,'c06_1':164.8,'c07_5':209.6,'c08_1':242.6,'c09_1':273.6,'c10_1':338.6,'c11_2':367.0,'c13_1':463.8,'c14_1':511.0}
for n,t in VOZ.items():
    p='vozes/audicao/'+n.split('/')[-1]+'.mp3' if 'diogo' in n else f'episodio/vozes/{n}.mp3'
    if not glob.glob(p): p='teste/'+p
    x=ler(p,af=V); n5=int(.4*SR); e=np.sort([np.sqrt((x[i:i+n5]**2).mean()) for i in range(0,len(x)-n5,n5//2)]); x=x/e[int(len(e)*.8)]*10**(-19/20); x=np.clip(x,-.75,.75); poe(x*1.0,t,20*np.log10(np.abs(x).max()),em=voz)
E='cliquecriatura'; N='noite'; estalo=[0.322,1.465,1.79,2.44,2.93,3.26]
def clique(t,p,af=FORA,pan=-0.3,i=0): poe(ler(E,estalo[i%6],0.11,af+',apad=pad_dur=0.25'),t,p,pan,fo=0.1)
def passoEla(t,p,pan=-0.4,i=0,af='lowpass=f=900,highpass=f=50,'+SALA): poe(ler('passo',[0,0.55,1.15,1.75][i%4],0.42,af),t,p,pan,fo=0.12)
def pe(t,p=-30,i=0,pan=0.05): poe(ler('passo',[0.55,1.75,1.15,0][i%4],0.3,'lowpass=f=1300,highpass=f=70,'+CASA),t,p,pan,fi=0.02,fo=0.15)
def tabua(t,p,i=0,dur=0.8,pan=0.0):
    k=[('degrau',1.75,'anull'),('madeira',0.0,'asetrate=44100*0.9,aresample=48000'),('degrau',3.1,'anull'),('madeira',1.2,'anull'),('degrau',9.6,'asetrate=44100*0.88,aresample=48000'),('degrau',11.0,'anull'),('madeira2',0.1,'asetrate=44100*0.8,aresample=48000'),('degrau',6.1,'asetrate=44100*1.1,aresample=48000'),('degrau',13.0,'anull')][i%9]
    poe(ler(k[0],k[1],dur,k[2]+',highpass=f=90,'+CASA),t,p,pan,fi=0.06,fo=0.25)
R=ler('relogio',0,24); q=int(.03*SR); d=np.array([np.abs(np.diff(R[i:i+q])).max() for i in range(0,len(R)-q,q)]); pk=[i for i in range(2,len(d)-2) if d[i]>np.median(d)*2.2 and d[i]==d[i-2:i+3].max()]
print('tiques achados',len(pk),[round(i*.03,2) for i in pk[:12]]); TQ=[i*.03 for i in (sorted(pk,key=lambda i:-d[i])[:3] if pk else [1])]
def tique(t,p,af='highpass=f=300',pan=0.0): poe(ler('relogio',max(0,TQ[int(t*10)%len(TQ)]-0.03),0.16,af+','+CASA),t-0.03,p,pan,fi=0.003,fo=0.07)
# ---------- CENAS 1-2 (como no teste aprovado) ----------
poe(ler('respira',2.15,0.85),0.2,-14,fi=0.04,fo=0.1); clique(1.3,-7,i=0,pan=-.35); poe(ler(N,2,3.2),1.3,-47,fi=0.6,fo=0.12,rms=True)
for i,t in enumerate([2.33,2.98,3.63,4.28]): passoEla(t,-7+i*0.8,-0.75+i*0.12,i)
for i,(t,p) in enumerate([(5.0,-15),(5.3,-13),(5.95,-12)]): clique(t,p,i=i+1)
poe(ler('bafo',4.6,1.7,FORA),6.1,-19,-0.35,fi=0.2,fo=0.25,fim=7.05); poe(ler(N,1,1.85),8.1,-60,fi=0.02,fo=0.02,rms=True); poe(ler(N,6,11.05),9.9,-46,fi=0.5,fo=0.01,rms=True)
TREM='asetrate=44100*1.32,aresample=48000,highpass=f=500,lowpass=f=4200'
poe(ler('respira',1.0,3.3,TREM),9.95,-25,0.1,fo=0.2,fim=11.95)
for a,b,p in [(1.0,12.06,-13),(2.0,13.64,-9)]: poe(ler('tosse',a,0.34,'lowpass=f=750,highpass=f=140'),b,p,0.08,fo=0.12)
L='lapis'; HP='highpass=f=250'
poe(ler(L,0.1,0.95,HP),14.85,-23,0.15,fo=0.04); poe(ler(L,2.4,1.1,HP),16.02,-23,0.15,fo=0.04)
poe(ler('madeira2',0,0.6,B),19.12,-15,0.1,fo=0.2); poe(ler('bafo',4.4,0.9,B),19.45,-19,0.1,fi=0.15,fo=0.06,fim=20.2); poe(ler(E,5.15,0.4,B),20.55,-6,0.1,fo=0.004,fim=20.95)
cama(N,21.4,60.8,-50,de=4,fi=.8); poe(ler('respira',1.0,3.3,TREM),22.2,-27,0.1,fi=.3,fo=.4); poe(ler('bafo',4.6,1.7,FORA),25.6,-24,-0.35,fi=.3,fo=.4)
# ---------- CENA 3 ----------
poe(ler('pagina',0,1.2,HP),28.45,-22,0.1,fo=.2)
for i,t in enumerate([28.8,29.42,30.04,30.66,32.85,33.4,33.75]): poe(ler(L,[0.1,2.4,0.4,2.8,0.2,2.5,0.3][i],[.66,.66,.66,.6,.6,.45,.4][i],HP),t,-24,0.12,fo=.05)
for i,t in enumerate([31.7,32.4]): passoEla(t,-14,-.2+i*.4,i)
poe(ler('respira',1.0,3.3,TREM),36.0,-25,0.05,fi=.2,fo=.3); poe(ler('roupa',0,2.0),40.6,-27,.1,fi=.1,fo=.3); poe(ler('roupa',2,1.8),43.0,-29,.1,fi=.1,fo=.3)
tabua(45.9,-27,3); tabua(47.4,-29,5)
tique(52.9,-13,'highpass=f=250,lowpass=f=2600',.2); clique(53.05,-15,B,-.1,2)
for i in range(4): passoEla(58.08+i*.8,-13-i*2.4,-.2-i*.13,i,LONGE)
# ---------- CENA 4: só madeira e respiração ----------
for i,t in enumerate([61.75,63.1,64.45,65.8,67.15]): tabua(t,-21+[0,-3,1,-2,-4][i],i,.7+.12*(i%3),(-1)**i*.12)
def ar(t,p=-31,k=0): poe(ler('respira',[1.0,3.0][k%2],1.9,'highpass=f=250,lowpass=f=3800'),t,p,0,fi=.5,fo=.6)
for i,t in enumerate([62.3,65.2,73.4,79.0,84.2,89.2,93.4]): ar(t,-32,i)
tabua(75.75,-20,4,.9); tabua(77.7,-24,2,.6)
for i,t in enumerate([68.6,70.6,72.6]): tabua(t+.2,-30,i+5,.5)
for i,t in enumerate([80.6,82.0,83.4,84.8]): tabua(t,-22-i,i+6,.8,(-1)**i*.12)
tabua(88.35,-18,8,.9); tabua(90.3,-24,1,.7)
for i,t in enumerate([92.5,93.9,95.2]): tabua(t,-23,i+2,.8)
poe(ler('madeira',0.2,1.7,'asetrate=44100*1.25,aresample=48000,'+CASA),96.2,-21,-.1,fi=.2,fo=.4)
# ---------- CENA 5: o relógio que tenta andar ----------
cama(N,98.8,120.2,-55,de=9,fi=1.5,fo=.05)
for i in range(6): pe(99.8+i*1.3,-31,i); tabua(99.85+i*1.3,-33,i+3,.5)
for t,p in [(102.0,-30),(104.4,-28),(105.8,-26),(107.4,-24),(108.6,-23),(109.8,-22),(111.0,-21)]+[(112.5+1.2*i,-17) for i in range(6)]+[(120.7,-20),(121.9,-19)]: tique(t,p)
for i in range(5): pe(128.9+i*1.2,-29,i); tabua(128.95+i*1.2,-31,i,.5)
# ---------- CENA 6: cozinha e a colher ----------
cama(N,134.4,176,-48,de=12,fi=1.2,fo=1.0); poe(ler('cortina',0,4),135.2,-32,.4,fi=.5,fo=.8); poe(ler('cortina',3,4),141,-32,.4,fi=.5,fo=.8); tique(137.8,-27,pan=-.2)
for i,t in enumerate([141.6,142.9,144.2,146.6]): poe(ler('areia',1.4+i*.7,.5,'highpass=f=200'),t,-28,0,fi=.05,fo=.2); pe(t,-32,i)
C1='highpass=f=500'
poe(ler('colher2',0.75,.5,C1),147.4,-12,.15,fo=.3)
for i in range(13):                                       # gira: bate cada vez mais rápido e baixo
    t=147.75+3.2*(1-(1-i/13)**1.35); poe(ler('colher2',[3.1,7.0,9.2,11.6,14.0,16.3][i%6],.26,C1+',asetrate=44100*%.2f,aresample=48000'%(1.05+.02*(i%4))),t,-17-i*.35,.15+.02*i,fo=.18)
poe(ler('roupa',.5,.3,'lowpass=f=900'),151.44,-20,.1,fi=.01,fo=.15)
# passos lentos novos: um só, no instante em que o pé assenta
for a,b,p,x in [(22.5,24.9,-19,-.5),(48.4,50.6,-17,-.3),(54.3,56.7,-14,-.1),(161,163.6,-13,0),(387.7,389.9,-13,-.2),(413.6,415.6,-15,-.4),(424,426,-14,-.5),(433.1,434.2,-60,-.5)]:   # um passo = dois apoios: o pé que avança e o que junta
    for q in (.425,.925): passoEla(a+(b-a)*q,p-(q<.5)*2,x,int(q>.5),LONGE)
poe(ler('roupa',.3,.35),422.8,-20,.05,fi=.01,fo=.15)
for i in range(4): passoEla(156.6+i*.6,-13+i*1.6,-.6+i*.18,i)
clique(161.2,-5,B,-.05,0)
for i in range(4): passoEla(172.94+i*.64,-13-i*2.5,.1+i*.2,i)
# ---------- CENA 7 ----------
cama(N,176,186.2,-50,de=3,fi=.5,fo=.4); poe(ler('caderno',0,.35,'highpass=f=400'),178.5,-27,.05,fo=.1); poe(ler('respira',3.0,2.4,'lowpass=f=3500'),181.4,-22,0,fi=.3,fo=.7)
poe(ler('tosse',4.1,.75,PORAO),184.1,-3,0.05,fo=.3)
for i in range(4): passoEla(189.2+i*.4,-9+i*1.4,-.5+i*.17,i)
clique(191.6,-13,B,0,2); clique(192.1,-12,B,0,3); poe(ler(E,5.15,.4,B),193.4,-7,0,fo=.1); poe(ler('bafo',4.4,2.2,B),194.0,-13,0,fi=.2,fo=.5); poe(ler('bafo',4.0,1.7,B),196.1,-11,0,fi=.2,fo=.004,fim=197.8)
poe(ler('respiramedo',0,3.5),197.95,-13,0,fi=.02,fo=.2,fim=201.3); poe(ler('respiramedo',3.5,8,'lowpass=f=700,highpass=f=100'),201.3,-19,0,fi=.15,fo=.8,fim=208.9)
cama('drone',189,398.4,-43,'lowpass=f=240',de=3,trecho=36,fi=6,fo=.3)
# ---------- CENA 8 ----------
for i in range(6): poe(ler('areia',1.2+i*.5,.42,'highpass=f=180'),212.3+i*.8,-25,(-1)**i*.1,fi=.04,fo=.15); pe(212.3+i*.8,-28,i)
poe(ler('respiramedo',1,9,'lowpass=f=1100'),212,-31,0,fi=1,fo=1)
for i in range(3): pe(217.8+i*1.3,-31,i)
for t,a,p in [(223.0,5.75,-10),(224.2,4.45,-7)]: poe(ler('vidro',a,.55,'lowpass=f=4200,'+CASA),t,p,.25,fo=.3)
for i in range(5): poe(ler('areia',1.3+i*.5,.4,'highpass=f=180'),226.5+i*.7,-26,0,fi=.04,fo=.15)
poe(ler('roupa',0,1.2),229.4,-24,0,fi=.05,fo=.3)
for i in range(5): passoEla(231.9+i*.92,-12+i*1.2,-.6+i*.17,i,B); tabua(232.0+i*.92,-20+i,i,.8,-.5+i*.17)
poe(ler('poeira',0,3.6,'highpass=f=700'),237.7,-29,.1,fi=.3,fo=.8); clique(241.0,-15,B,.1,1); clique(246.4,-13,B,.1,4)
for i in range(4): passoEla(249.5+i*.85,-13-i*2.4,.1+i*.22,i,B)
# ---------- CENA 9 ----------
VB=2.4
for t,d in [(253.5,.7),(254.5,.7),(255.5,1.1),(257.4,.7),(258.4,.7)]: poe(ler('vibra',VB,d,'highpass=f=80'),t,-15 if t<256.6 else -18,.05,fi=.02,fo=.05)
for i,t in enumerate([260.4,263.6,266.6]): ar(t,-29,i)
poe(ler('clique',0,.25),269.98,-26,.05,fo=.1); cama(N,271.2,294,-46,de=8,fi=1.2,fo=.4); poe(ler('madeira',1.2,1.2,CASA),290.2,-25,.1,fi=.1,fo=.3)
# ---------- CENA 10 ----------
cama(N,294,318.4,-41,de=2,fi=.6,fo=.6); cama(N,318.4,346,-50,de=5,fi=.6,fo=.6); cama(N,346,399.6,-42,de=2,fi=.6,fo=.6)
G=[1.6,8.5,10.0,12.6,20.6,29.0]
import math
def mato(a,b):                                              # cada pisada no capim cai junto com o balanço da câmera
    for n in range(math.ceil(a*2.05),int(b*2.05)+1): t=n/2.05; poe(ler('grama',G[n%6]+.1,.5),t-.06,-17-(n%3),(-1)**n*.3,fi=.03,fo=.2); poe(ler('areia',1.2+(n%8)*.4,.28),t,-23,(-1)**n*.15,fi=.02,fo=.1)
mato(294.5,301.3); poe(ler('respiramedo',0,7,'lowpass=f=2600'),294.4,-24,0,fi=.5,fo=.4)
for i,t in enumerate([302.1,304.3,306.5]): poe(ler('folhas',.0+.25*i,.8,'highpass=f=500'),t,-23+[0,1,-2][i],.2,fi=.05,fo=.25)
mato(314.9,318.3); poe(ler('respiramedo',2,3.5,'lowpass=f=2600'),314.8,-23,0,fi=.2,fo=.4)
tabua(319.6,-26,4,1.1,-.4); tabua(322.6,-28,8,1.1,.5); tabua(326.2,-28,2,.8,.3)
poe(ler('sino_ding',.72,2.2),331.45,-36,.05,fo=.8); poe(ler('sino_ding',.72,4.0),335.0,-19,.05,fo=2); poe(ler('respira',2.15,.6),335.35,-20,0,fi=.02,fo=.08)
poe(ler('roupa',1,1.0),337.5,-24,0,fi=.03,fo=.3); poe(ler('respiramedo',2,7,'lowpass=f=900'),338.2,-33,0,fi=.8,fo=1)
# ---------- CENA 11 ----------
for i in range(4): poe(ler('grama',G[i],.9),346.3+i*1.2,-26,0,fi=.15,fo=.3)
tabua(349.4,-24,0,1.4,.3); poe(ler('comporta',47.3,.9,'lowpass=f=3000'),353.4,-26,0,fi=.05,fo=.3); poe(ler('roupa',.3,1.5),356.4,-25,0,fi=.05,fo=.3); poe(ler('caderno',.5,.8,HP),357.8,-27,0,fi=.05,fo=.2); poe(ler('sino_ding',.72,3),360.3,-31,.05,fo=1.5)
poe(ler('tosse',1.5,.5,PORAO),362.5,-10,.1,fo=.2); poe(ler('tosse',4.1,.8,PORAO),363.1,-7,.1,fo=.3)
for i in range(5): passoEla(363.4+i*.96,-15+i*.7,-.6+i*.12,i)
for i in range(3): passoEla(374.7+i*1.13,-13,-.3+i*.12,i)
clique(378.6,-12,i=0); poe(ler('respiramedo',0,9.5,'lowpass=f=1500'),381,-26,0,fi=.6,fo=.6)
for i in range(7): poe(ler('alavanca',0,.2,'lowpass=f=2500'),381.7+i*.74+.1*(i%2),-33,0,fo=.08)
# ---------- CENA 12: o barulho liberta ----------
poe(ler('madeira2',0,.5,LONGE),391.2,-24,-.1,fo=.2); poe(ler('respira',2.15,.85),394.9,-14,0,fi=.04,fo=.1)
poe(ler('comporta',45.7,1.3),395.7,-15,0,fi=.05,fo=.2); poe(ler('comporta',47.2,3.4),397.1,-7,.1,fi=.05,fo=.4); poe(ler('alavanca',0,.6),398.3,-5,0,fo=.2); poe(ler('comporta',12.2,2.2,'asetrate=44100*.7,aresample=48000'),398.6,-8,.15,fi=.05,fo=.4)
def curva(n,t0,t1,niveis,af='anull',de=0,trecho=20,pan=0):          # cama com volume que muda no tempo
    if arq(n) is None: return
    global mix; g=mix; mix=np.zeros_like(g); cama(n,t0,t1,0,af,de,trecho,.02,.02,pan); T=np.arange(int(t0*SR),int(t1*SR))/SR; mix[int(t0*SR):int(t1*SR)]*=(10**(np.interp(T,[a for a,_ in niveis],[b for _,b in niveis])/20))[:,None].astype('f4'); g+=mix; mix=g
curva('agua_forte',399.5,478,[(399.5,-50),(400.4,-27),(402,-22),(411.8,-21.5),(412,-25),(414,-25),(414.4,-21),(420.4,-21),(437.4,-20),(437.5,-60),(439.4,-60),(439.5,-20),(449,-19),(461,-24),(463.6,-26),(471.6,-26),(474,-44),(478,-60)],'highpass=f=60,lowpass=f=9000',de=10,trecho=34)
curva('roda2',401.5,476,[(401.5,-50),(403,-26),(411.8,-26),(412,-30),(414,-30),(414.4,-26),(420,-26),(437.4,-27),(437.5,-60),(439.4,-60),(439.5,-29),(461,-32),(474,-44),(476,-60)],'highpass=f=80',de=2,trecho=30,pan=.15)
curva('sino',400.7,470,[(400.7,-26),(402,-24),(408,-21),(411.8,-22),(412,-28),(414,-28),(414.4,-22),(420,-24),(437.4,-25),(437.5,-60),(439.4,-60),(439.5,-28),(449,-31),(461,-36),(470,-50)],'highpass=f=250',de=.0,trecho=4.9,pan=.25)
x=ler('episodio/vozes/c12_br.mp3',af='highpass=f=110,acompressor=threshold=-24dB:ratio=4:attack=4:release=120:makeup=6,aecho=0.9:0.35:180|340:0.22|0.12'); poe(x,411.95,-1.0,em=voz,fo=.2)
# ---------- CENA 13 ----------
poe(ler('madeira',0,.9,FORA),420.6,-17,.05,fo=.3)
for i in range(9): poe(ler('areia',1.2+i*.35,.3),423.1+i*.37,-20+i*.4,.05,fi=.02,fo=.1)
for t,p in [(426.42,-8),(427.12,-7),(427.82,-6),(428.02,-9),(428.27,-6),(429.4,-5)]: clique(t,p,'highpass=f=150,'+SALA,.1,int(t*7)%6)
for i in range(15): poe(ler('areia',1.2+(i%8)*.4,.28),432.4+i*.32,-19+i*.25,.05,fi=.02,fo=.1)
poe(ler('mergulho',0,3.0),437.75,-6,0,fo=.8,fim=440.5); curva('agua_forte',437.7,439.5,[(437.7,-24),(439.5,-24)],'lowpass=f=330',de=4,trecho=10); poe(ler('respira',2.15,.85),439.55,-12,0,fi=.02,fo=.1)
for i in range(4): passoEla(445.0+i,-13+i,.5-.12*i,i)
for i in range(4): passoEla(449.9+i*1.5,-8,-.5+i*.33,i,'lowpass=f=1400,highpass=f=45')
clique(451.6,-9,'highpass=f=200,'+SALA,0,0); clique(453.5,-13,'highpass=f=200,'+SALA,.5,2)
poe(ler('spray',0,1.4,'highpass=f=900'),456.75,-15,.05,fo=.15); poe(ler('inspira',.2,1.2,'asetrate=44100*1.2,aresample=48000'),456.95,-14,.05,fi=.05,fo=.2); poe(ler('respira',3.0,2.4,'asetrate=44100*1.2,aresample=48000'),459.0,-19,.05,fi=.2,fo=.5)
poe(ler('choro',16.4,2.6,'highpass=f=180'),461.4,-9,.05,fi=.08,fo=.3); poe(ler('choro',25.9,8.4,'highpass=f=180,lowpass=f=6500'),463.9,-19,.05,fi=.3,fo=1.5)
# ---------- CENA 14 ----------
cama('agua',471.5,509.4,-39,de=2,trecho=24,fi=3,fo=.004); cama('dia',474,509.4,-44,de=2,trecho=20,fi=3,fo=.004)
for i in range(3): tabua(473.6+i*2.1,-30,i+4,1.2,.2)
for i,t in enumerate([478.6,481.4]): poe(ler('respira',[1.0,3.0][i],2.0,'asetrate=44100*1.1,aresample=48000,lowpass=f=2500'),t,-33,.05,fi=.5,fo=.6)
poe(ler('sino_longe',6.2,5.2,'lowpass=f=1500,highpass=f=150,aecho=0.8:0.6:220|410|690:0.35|0.25|0.15'),490.2,-21,-.65,fi=.01,fo=3)
poe(ler('sino_longe2',47.4,4.6,'lowpass=f=1300,highpass=f=200,aecho=0.8:0.6:260|480|730:0.35|0.25|0.15'),494.0,-23,.7,fi=.05,fo=2.5)
poe(ler('roupa',0,1.2),497.3,-29,0,fi=.1,fo=.4)
for i,t in enumerate([502.4,503.4,504.3,505.3,506.2]): poe(ler(L,[0.1,2.4,0.4,2.8,0.2][i],0.75,HP),t,-25,0.12,fo=.05)
# ---------- FINAL ----------
poe(ler('sino_longe',6.2,5.2,'lowpass=f=1100,highpass=f=150,aecho=0.8:0.6:220|410|690:0.35|0.25|0.15'),523.2,-25,0,fi=.01,fo=3.5)
# a voz abre espaço: tudo abaixa um pouco enquanto ele fala
e=np.abs(voz).max(1); h=int(.05*SR); e=e[:len(e)//h*h].reshape(-1,h).max(1); at=(e>.02).astype('f4'); k=np.ones(9)/9; at=np.convolve(np.minimum(1,np.convolve(at,np.ones(11),'same')),k,'same'); du=np.interp(np.arange(len(mix)),np.arange(len(at))*h,at); mix*=(10**(-3.0*du/20))[:,None].astype('f4')
cama(N,120.2,134.6,-54,de=9,fi=.05,fo=.3)
mix[int(197.8*SR):int(197.94*SR)]*=.05
exec(open('episodio/trilha.py').read())
tri.tofile(OUT+'/ep_tri.f32'); mix.tofile(OUT+'/ep_mix.f32'); voz.tofile(OUT+'/ep_voz.f32'); (mix+voz).astype('f4').tofile(OUT+'/ep.f32'); print('faltam',sorted(faltam))
base=['ffmpeg','-hide_banner','-y','-f','f32le','-ar','48000','-ac','2','-i',OUT+'/ep.f32']; g=0
for _ in range(3):
    af=f'volume={g:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=disabled:latency=1'
    r=subprocess.run(base+['-af',af+',ebur128=peak=sample','-f','null','-'],capture_output=True,text=True).stderr; r=r[r.rindex('Summary'):]; j={k:float(re.search(p+r':\s+(-?[\d.]+)',r)[1]) for k,p in [('input_i','I'),('input_tp','Peak'),('input_lra','LRA')]}; g+=-14.2-j['input_i']
    if abs(j['input_i']+14.2)<.06: break
af=f'volume={g:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=disabled:latency=1'
subprocess.run(base+['-v','error','-af',af,OUT+'/ep.wav'],check=True); print(j['input_i'],j['input_tp'],'LRA',j['input_lra'],'ganho',round(g,1))
