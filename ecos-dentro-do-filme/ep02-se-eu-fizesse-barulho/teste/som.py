# Mixagem do teste: silêncio como instrumento. Só gravações reais (sons/creditos.txt) e a voz.
import subprocess, numpy as np, sys
SR, DUR = 48000, 21.2; S = sys.argv[1]
def ler(f, de=0, dur=None, af='anull'):
    c = ['ffmpeg','-v','error','-ss',str(de)] + (['-t',str(dur)] if dur else []) + ['-i',f,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout,'f4').copy()
mix = np.zeros((int(SR*DUR),2),'f4')
def poe(x, t, pico, pan=0.0, fi=0.005, fo=0.05, fim=None, rms=False):
    x = x/ (np.sqrt((x**2).mean()) if rms else np.abs(x).max()+1e-9) * 10**(pico/20)
    if fim: x = x[:int((fim-t)*SR)]
    n=len(x); a=int(fi*SR); b=int(fo*SR); x[:a]*=np.linspace(0,1,a); x[n-b:]*=np.linspace(1,0,b)
    i=int(t*SR); x=x[:len(mix)-i]; an=(pan+1)*np.pi/4; mix[i:i+len(x),0]+=x*np.cos(an)*1.2; mix[i:i+len(x),1]+=x*np.sin(an)*1.2
SALA='aecho=0.9:0.5:23|41|67:0.25|0.16|0.09'
FORA='highpass=f=90,lowpass=f=1500,'+SALA   # atrás do vidro
v1=ler('vozes/audicao/diogo_1.mp3',af='highpass=f=75,acompressor=threshold=-26dB:ratio=3:attack=8:release=140:makeup=4'); v2=ler('vozes/audicao/diogo_2.mp3',af='highpass=f=75,acompressor=threshold=-26dB:ratio=3:attack=8:release=140:makeup=4')
poe(v1,2.2,-3); poe(v2,10.1,-3)
poe(ler('sons/respira_554906.mp3',2.15,0.85),0.2,-14,fi=0.04,fo=0.1)            # puxa o ar e prende
E='sons/cliquecriatura_719925.mp3'
poe(ler(E,0.322,0.11,FORA+',apad=pad_dur=0.25'),1.3,-7,-0.35,fo=0.1)                          # o estalo
N='sons/noite_364993.mp3'
poe(ler(N,2,3.2),1.3,-47,fi=0.6,fo=0.12,rms=True)                         # a noite some quando ELA para
for i,t in enumerate([2.33,2.98,3.63,4.28]): poe(ler('sons/passo_854190.mp3',[0,0.55,1.15,1.75][i],0.42,'lowpass=f=900,highpass=f=50,'+SALA),t,-7+i*0.8,-0.75+i*0.12,fo=0.12)
for c,t,p in [(1.465,5.0,-15),(1.79,5.3,-13),(2.44,5.95,-12)]: poe(ler(E,c,0.11,FORA+',apad=pad_dur=0.25'),t,p,-0.35,fo=0.1)
poe(ler('sons/bafo_467461.mp3',4.6,1.7,FORA),6.1,-19,-0.35,fi=0.2,fo=0.25,fim=7.05)
poe(ler(N,1,1.85),8.1,-60,fi=0.02,fo=0.02,rms=True)
poe(ler(N,6,11.05),9.9,-46,fi=0.5,fo=0.01,rms=True)
poe(ler('sons/respira_554906.mp3',1.0,3.3,'asetrate=44100*1.32,aresample=48000,highpass=f=500,lowpass=f=4200'),9.95,-25,0.1,fo=0.2,fim=11.95)
for a,b,p in [(1.0,12.06,-13),(2.0,13.64,-9)]: poe(ler('sons/tosse_395199.mp3',a,0.34,'lowpass=f=750,highpass=f=140'),b,p,0.08,fo=0.12)  # tosse abafada na palma
L='sons/lapis_337084.mp3'
poe(ler(L,0.1,0.95,'highpass=f=250'),14.85,-23,0.15,fo=0.04); poe(ler(L,2.4,1.1,'highpass=f=250'),16.02,-23,0.15,fo=0.04)
B='highpass=f=70,lowpass=f=3400,'+SALA
poe(ler('sons/madeira2_590154.mp3',0,0.6,B),19.12,-15,0.1,fo=0.2)               # a cabeça vira
poe(ler('sons/bafo_467461.mp3',4.4,0.9,B),19.45,-19,0.1,fi=0.15,fo=0.06,fim=20.2)
poe(ler(E,5.15,0.4,B),20.55,-6,0.1,fo=0.004,fim=20.95)                       # colada no vidro: estalo e corte seco
mix.astype('f4').tofile(S+'/mix.f32')
base=['ffmpeg','-hide_banner','-y','-f','f32le','-ar','48000','-ac','2','-i',S+'/mix.f32']
import json,re
# ganho único + limitador: mantém os silêncios intactos
g=0
for _ in range(4):
    af=f'volume={g:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=disabled:latency=1'
    r=subprocess.run(base+['-af',af+',loudnorm=I=-14:TP=-1:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; j=json.loads(r[r.rindex('{'):r.rindex('}')+1]); g+= -14.35-float(j['input_i'])
af=f'volume={g:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=disabled:latency=1'
subprocess.run(base+['-v','error','-af',af,S+'/mix.wav'],check=True); print(j['input_i'],j['input_tp'],'ganho',round(g,1))
