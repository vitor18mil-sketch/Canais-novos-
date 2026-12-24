# Som dos curtos: recorta a mixagem do episódio nos mesmos pontos da imagem e põe as falas extras. uso: som_curtos.py PASTA
import subprocess,numpy as np,sys,re
SR=48000; O=sys.argv[1]; M=np.fromfile(O+'/ep_mix.f32','f4').reshape(-1,2); Z=np.fromfile(O+'/ep_voz.f32','f4').reshape(-1,2)
V='highpass=f=75,acompressor=threshold=-26dB:ratio=3:attack=8:release=140:makeup=4'
def fala(n):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'episodio/vozes/{n}.mp3','-af',V,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy(); w=int(.4*SR); e=np.sort([np.sqrt((x[i:i+w]**2).mean()) for i in range(0,len(x)-w,w//2)]); return np.clip(x/e[int(len(e)*.8)]*10**(-15/20),-.75,.75)
C={1:([(0,8.5),(9.9,20.95),(21.4,27.8),(28.4,35.4),(35.4,60.6),(18.9,20.9)],True,[('s1_ir_1','fim',-4.4)]),
 2:([(426.6,431.2),(52.2,55.2),(74,79.4),(212.4,216.9),(141.2,145.2),(145.6,149.6),(149.9,154.6),(156,162.4),(396.6,402.8),(403,407),(439.6,444),(449.4,454.6),(22.4,28.4),(429.2,431.2)],False,[('s2_a_2',.6,0),('s2_r1_1',9.0,0),('s2_r2_2',28.2,0),('s2_r3_1',47.6,0),('s2_fim_1',57.2,0)]),
 3:([(337.9,344.4),(346.4,349.8),(355.8,361.4),(361.8,380.9),(390.4,403),(408,410.4),(411.6,415.9),(18.9,20.9)],True,[('s3_fim_1','fim',-.75)])}
def antes(Z,a,b,d):   # adianta uma fala inteira (só no curto) para a próxima não entrar por cima
    Y=Z.copy(); i,j,k=int(a*SR),int(b*SR),int(d*SR); Y[i-k:j]=0; Y[i-k:j-k]=Z[i:j]; return Y
Z1=antes(Z,44.5,57.7,1.7)
for n,(P,comvoz,F) in C.items():
    Zn=Z1 if n==1 else Z
    S=[]
    for p in P:
        if isinstance(p,tuple):
            a,b=int(p[0]*SR),int(p[1]*SR); x=(M[a:b]+(Zn[a:b] if comvoz and p is not P[-1] else 0)).copy(); 
            if n==2: x=np.tanh(x*1.0)*(.55 if p[0]>390 and p[0]<450 else 1)
            f=int(.012*SR); r=np.linspace(0,1,f)[:,None]; x[:f]*=r; x[-f:]*=r[::-1]
        else: x=np.zeros((int(p*SR),2),'f4')
        S.append(x)
    ini=sum(len(s) for s in S[:-1]); y=np.concatenate(S)
    for nome,t,d in F:
        v=fala(nome); i=ini+int(d*SR) if t=='fim' else int(t*SR); v=v[:len(y)-i]; e=np.ones(len(y),'f4'); e[max(0,i-SR//4):i+len(v)]=.42; e=np.convolve(e[::480],np.ones(25)/25,'same'); e=np.interp(np.arange(len(y)),np.arange(len(e))*480,np.where(e<.4,.42,e)); y*=e[:,None]; y[i:i+len(v)]+=v[:,None]*.85
    y.astype('f4').tofile(f'{O}/c{n}.f32'); base=['ffmpeg','-hide_banner','-y','-f','f32le','-ar','48000','-ac','2','-i',f'{O}/c{n}.f32']; g=0
    for _ in range(4):
        af=f'acompressor=threshold=-38dB:ratio=2.6:attack=12:release=260:makeup=12:knee=8,volume={g:.2f}dB,alimiter=limit=0.8:attack=2:release=60:level=disabled:latency=1'; r=subprocess.run(base+['-af',af+',ebur128=peak=sample','-f','null','-'],capture_output=True,text=True).stderr; r=r[r.rindex('Summary'):]; I=float(re.search(r'I:\s+(-?[\d.]+)',r)[1]); g+=-14.2-I
    subprocess.run(base+['-v','error','-af',af,f'{O}/c{n}.wav'],check=True); print('curto',n,round(len(y)/SR,2),'s',I)
