# TRILHA DE TENSÃO E DIREÇÃO DE SOM. Só gravações reais CC0 (sons/creditos.txt). Tem barramento próprio (tri), que abaixa quando ele fala.
# Regra: a trilha cresce, corta seco ANTES do susto e volta com tudo. O silêncio nunca é zero: sempre sobra ar da sala.
tri=np.zeros_like(mix)
def cam(n,t0,t1,niveis,af='anull',de=0,trecho=20,largo=True):      # cama de trilha com volume desenhado; duas cópias deslocadas abrem o estéreo
    for pan,d in ([(-.55,0),(.55,.74)] if largo else [(0,0)]):
        x=ler(n,de+d,trecho,af); L=len(x); f=int(1.5*SR); N=int((t1-t0)*SR); y=np.zeros(N+L+f,'f4'); r=np.sin(np.linspace(0,np.pi/2,f)); x[:f]*=r; x[-f:]*=r[::-1]; q=0
        while q<N: y[q:q+L]+=x; q+=L-f
        y=y[f:f+N]; T=t0+np.arange(N)/SR; y*=(10**((np.interp(T,[a for a,_ in niveis],[b for _,b in niveis])-(3 if largo else 0))/20)/(np.sqrt((y**2).mean())+1e-9)).astype('f4'); k=(pan+1)*np.pi/4; o=int(t0*SR); y=y[:len(tri)-o]; tri[o:o+N,0]+=y*np.cos(k)*1.2; tri[o:o+N,1]+=y*np.sin(k)*1.2
def golpe(n,t,p,de=0,dur=None,af='anull',pan=0,fi=.004,fo=.3,fim=None): poe(ler(n,de,dur,af),t,p,pan,fi,fo,fim,em=tri)
def cor(t0,t1,b0,b1,p0,p1):                                         # coração: batida real, com o ritmo subindo de b0 a b1 batidas por minuto
    t=t0
    while t<t1:
        k=(t-t0)/(t1-t0); bpm=b0+(b1-b0)*k; golpe('coracao',t,p0+(p1-p0)*k,0,min(.92,60/bpm*.96),'lowpass=f=1400,bass=g=-4:f=70,treble=g=6:f=300',fo=.12); t+=60/bpm
G1='lowpass=f=420'; G2='lowpass=f=900,highpass=f=35'; AG='highpass=f=180'
# ar da sala por baixo de tudo, do primeiro ao último segundo
cam('noite',0,531.9,[(0,-56),(531,-56)],'lowpass=f=1200',4,20,False)
# ATO 1 — gancho: grave crescendo, coração, corte seco antes do título
cam('t_sombrio',0,20.95,[(0,-46),(1.2,-34),(7,-31),(12,-29),(19,-24),(20.9,-21)],G2,0,40)
golpe('t_cello',1.3,-19,af='lowpass=f=3000'); cam('t_aleat',6.5,20.9,[(6.5,-52),(13,-36),(20.9,-30)],'highpass=f=250',5,50); cor(5.0,20.6,62,104,-20,-11); golpe('t_boom',12.06,-15); golpe('t_boom',13.64,-10); golpe('t_riser',6.6,-14,fim=20.95,fo=.01)
golpe('t_explo',21.42,-5); golpe('t_choque',21.42,-10); cam('t_porao',21.6,60.8,[(21.6,-60),(24,-33),(44,-34),(50,-31),(54,-26),(60.8,-33)],G2,6,34); cor(52.2,60.5,64,74,-19,-15); golpe('t_graves',52.4,-20,17,9,'lowpass=f=2500',fi=1.2,fo=3)
# escada
cam('t_eerie',60.8,97.9,[(60.8,-40),(74,-33),(86,-28),(88.25,-26),(88.35,-44),(92,-36),(97.4,-29),(97.9,-60)],G2,2,20); golpe('t_choque',88.36,-13,af='lowpass=f=1800'); cor(88.9,97.2,84,68,-15,-19); cam('t_aleat',74,88.3,[(74,-54),(88.3,-35)],'highpass=f=300',20,50)
# corredor e relógio
cam('t_porao',98.2,134.6,[(98.2,-60),(101,-32),(112,-34),(120.2,-31),(122.9,-38),(127,-35),(134.6,-40)],G2,20,30); golpe('t_graves',120.6,-23,0,8,'lowpass=f=1800',fi=1.5,fo=3); cor(122.8,128.4,60,60,-20,-22); golpe('madeira',124.7,-31,.2,1.4,LONGE,-.4,fi=.2,fo=.5); golpe('respira',125.6,-30,1.0,2.2,'lowpass=f=2400',0,fi=.4,fo=.6)
# cozinha: a colher
cam('t_sombrio',134.6,176,[(134.6,-48),(140,-32),(147,-31),(151.4,-24),(151.45,-60),(155,-42),(160,-29),(161.1,-27),(166,-28),(172,-32),(176,-44)],G2,10,45); golpe('t_tremolo',145.9,-13,0,5.55,AG,fo=.02,fim=151.44); golpe('t_violinos',147.4,-24,.3,4,'highpass=f=300',fi=.2,fo=.02,fim=151.44); cor(147.5,151.3,96,140,-17,-11); cor(152.3,160.8,58,92,-15,-10); golpe('t_boom',161.2,-9); cor(161.9,172.6,104,72,-10,-17); cam('t_arco',156,172,[(156,-54),(161,-31),(166,-33),(172,-52)],'highpass=f=80,lowpass=f=2500',2,40)
# caderno, a tosse no porão, ela escuta
cam('t_porao',176,189,[(176,-44),(181,-35),(184,-33),(184.05,-60),(185.6,-38),(189,-28)],G2,30,24); golpe('t_violinos',184.02,-9,0,2.0,'highpass=f=140',fo=1.2); golpe('t_boom',184.1,-7); golpe('madeira2',186.9,-29,0,.6,LONGE,-.3,fi=.05,fo=.3); golpe('respira',187.5,-29,2.15,.85,'lowpass=f=2500',0,fi=.05,fo=.3); cor(185.9,189,66,96,-15,-11)
cam('t_monstro',189,197.8,[(189,-34),(191.5,-25),(193.3,-18),(193.36,-26),(195,-21),(197.8,-15)],'lowpass=f=2600',2,26); golpe('t_rosnariser',188.6,-9,fim=193.42,fo=.01); cor(189,193.3,110,150,-12,-8)
golpe('rugido',193.45,-4,0,2.6,'asetrate=44100*.86,aresample=48000',fo=.8); golpe('t_explo',193.44,-4); golpe('t_cordas',193.5,-15,2,4.2,'lowpass=f=5000',fo=.02,fim=197.78)
cor(198.0,208.9,132,74,-9,-15); cam('t_porao',198.4,232,[(198.4,-60),(201,-34),(208.9,-31),(209.2,-38),(214,-33),(222.9,-31),(223,-40),(228,-33),(232,-29)],G2,0,40); golpe('t_boom',209.22,-9); golpe('t_choque',209.22,-18,af='lowpass=f=900')
golpe('t_violinos',223.0,-20,0,1.6,'highpass=f=200',fo=1); cor(224.6,231,82,82,-17,-15)
# a sombra atravessa a parede
cam('t_ameaca',231,253.4,[(231,-44),(235,-28),(241,-22),(246.4,-23),(250,-31),(253.4,-42)],'lowpass=f=1600',1,36); cor(232,246.3,84,122,-14,-9); golpe('respmonstro',241.6,-13,.5,4.5,'lowpass=f=1500',.15,fi=.2,fo=.6); cor(247,253,100,72,-12,-18)
# o celular
golpe('t_violinos',253.44,-12,0,1.6,'highpass=f=200',fo=1); cam('t_agonia',253.6,269.98,[(253.6,-36),(257,-30),(263,-26),(269.9,-20)],'lowpass=f=2400',0,26); cor(254.6,269.7,96,146,-14,-8); golpe('t_tremolo',264.4,-14,0,5.5,AG,fim=269.96,fo=.01)
# lá fora
cam('t_terror',271.2,318.6,[(271.2,-50),(275,-32),(288,-30),(294,-27),(301.3,-23),(302,-31),(308.6,-29),(314.8,-26),(318.3,-21),(318.6,-60)],'lowpass=f=1800',0,90); cor(294.2,301.2,118,136,-14,-11); cor(314.8,318.2,132,146,-12,-9); golpe('t_cello',309.0,-23,af='lowpass=f=2200'); golpe('t_graves',309.6,-26,17,9,'lowpass=f=1800',fi=1.5,fo=3)
cam('t_porao',318.4,346.4,[(318.4,-60),(320.5,-31),(331.4,-29),(331.5,-44),(334,-34),(335,-31),(346.4,-42)],G2,4,40); golpe('t_choque',331.46,-22,af='lowpass=f=1200'); golpe('t_choque',335.02,-14,af='lowpass=f=1600'); cor(335.6,344,112,76,-12,-19)
cam('t_arco2',346,362.4,[(346,-54),(350,-33),(358,-31),(362.4,-34)],'highpass=f=70,lowpass=f=2600',0,60)
# o monstro ronda a casa
cam('t_monstro',361.8,381.2,[(361.8,-44),(364,-29),(370,-31),(375,-26),(378.5,-21),(381.2,-28)],'lowpass=f=1900',1,28); golpe('rosna',363.9,-17,1.2,5,'lowpass=f=1800',-.4,fi=.5,fo=1.5); golpe('rosna',376.9,-12,1.2,6.5,'asetrate=44100*.8,aresample=48000,lowpass=f=1800',-.2,fi=.3,fo=1); cor(373.6,381,80,112,-13,-10); golpe('t_boom',377.4,-11)
cam('t_agonia',381,399.4,[(381,-34),(387,-28),(390.4,-26),(395,-21),(398.2,-16),(398.35,-60)],'lowpass=f=3000',2,27); cor(381,398.1,108,156,-12,-7); golpe('t_riser',384.4,-10,fim=398.3,fo=.01); golpe('respmonstro',387.8,-11,5.6,3,'lowpass=f=1700',-.1,fi=.2,fo=.6)
# a água chama todas elas
golpe('t_explo',399.6,-4); golpe('t_choque',399.62,-13); cam('t_terror',399.6,426.2,[(399.6,-30),(403,-23),(411.8,-20),(411.86,-50),(413.4,-46),(413.8,-20),(420.4,-19),(426.1,-22),(426.2,-60)],'lowpass=f=3000',36,70)
golpe('t_boom',411.9,-7); golpe('rugido',413.3,-7,9,3.0,'asetrate=44100*.8,aresample=48000,'+SALA,-.15,fi=.03,fo=1.2); cor(414.6,426,126,142,-11,-9)
# ele escuta — quase tudo some
cam('t_aleat',426.2,430.25,[(426.2,-31),(428.6,-28),(430.2,-24),(430.25,-60)],'highpass=f=260',30,40); golpe('respmonstro',426.5,-12,.5,3.2,'lowpass=f=1800',0,fi=.2,fo=.8); cor(426.5,430.0,96,96,-10,-6); golpe('t_crescendo',428.0,-11,fim=430.24,fo=.01)
# o bote e a perseguição
golpe('rugido',430.28,-.5,0,3.0,'asetrate=44100*.88,aresample=48000',fo=1.0); golpe('grito2',430.3,-9,8.8,1.8,'asetrate=44100*.75,aresample=48000',fo=.5); golpe('t_explo',430.3,-3); golpe('t_stinger',430.32,-9,4.4,2.1,fo=.6)
cam('t_pulsa',431.1,437.45,[(431.1,-22),(433.6,-18),(436.4,-15),(437.4,-15)],'highpass=f=150',.3,3.4); cam('t_ameaca',431.1,437.45,[(431.1,-18),(437.4,-13)],'lowpass=f=1500',6,30); cam('t_cordas',433.4,437.45,[(433.4,-34),(437.4,-21)],'lowpass=f=5200',1,12); cor(431.1,437.3,160,184,-9,-6)
def pata(t,p,pan): golpe('t_boom',t,p,.05,.5,'lowpass=f=160',pan,fo=.35); golpe('cavalo',t,p-5,3.0+(int(t*50)%8)*.33,.3,'asetrate=44100*.72,aresample=48000',pan,fi=.01,fo=.12); golpe('areia',t,p-9,1.2+(int(t*31)%8)*.4,.3,'highpass=f=200',pan,fi=.01,fo=.15)
fase=lambda u:(1150*u+530*min(1,u/2.3)**2*(3-2*min(1,u/2.3)))/.86*.36/760          # mesma conta do desenho: a pata soa quando encosta
U=np.arange(0,2.4,.005); Fq=np.array([fase(u) for u in U])
for of in (0,.11,.52,.64):
    for k in range(0,5):
        i=int(np.searchsorted(Fq,k+1-of if of else k)); 
        if 0<i<len(U): pata(431.2+U[i],-7,-.35)
for k in range(int(433.6*3.5),int(436.5*3.5)+1):
    t=k/3.5+.02
    if t>433.6: pata(t,-9+(t-433.6)*1.6,-.1)
golpe('respiramedo',431.2,-13,0,6.0,'asetrate=44100*1.3,aresample=48000,highpass=f=200',.35,fi=.1,fo=.2,fim=436.6); golpe('grito2',433.75,-11,0,1.7,'asetrate=44100*.7,aresample=48000',-.2,fi=.05,fo=.5); golpe('rugido',435.45,-3,36,2.6,'asetrate=44100*.92,aresample=48000',-.2,fo=.4,fim=437.45)
golpe('roupa',436.62,-13,.3,.35,fo=.1); golpe('t_explo',437.0,-4,0,1.4,fim=437.46); golpe('madeira2',437.0,-9,0,.5,'lowpass=f=1800',fim=437.46)
# água
cam('t_sombrio',437.5,449,[(437.5,-24),(439.4,-22),(439.5,-31),(444.3,-28),(449,-24)],'lowpass=f=240',4,40); cor(437.7,439.4,70,64,-7,-7); golpe('rosna',444.8,-14,1.2,4.4,'asetrate=44100*.85,aresample=48000,lowpass=f=1900',.35,fi=.2,fo=.8)
for i in range(6): pata(444.7+i*.56,-15,.45-.06*i)
cam('t_monstro',449,455,[(449,-28),(451,-20),(453.5,-17),(453.9,-26),(455,-44)],'lowpass=f=2200',4,26); pata(449.55,-5,-.6); pata(450.25,-5,.6); golpe('respmonstro',450.9,-6,.5,4.4,'lowpass=f=2200',0,fi=.2,fo=.4,fim=453.9); cor(449,453.6,92,132,-9,-6); golpe('t_aleat',449.4,-30,10,4.4,'highpass=f=280',fi=1,fo=.2)
# alívio: a trilha solta o ar junto com ela
cor(455.2,463,92,58,-14,-24); cam('t_eerie',456,474,[(456,-52),(461,-35),(468,-37),(474,-56)],'lowpass=f=700',4,18)
# amanhecer... e a última ameaça
cam('drone',474,509.4,[(474,-56),(480,-40),(496,-40),(502,-34),(509.35,-25),(509.4,-60)],'lowpass=f=600',3,36); golpe('t_riser',495.6,-17,fim=509.4,fo=.01); golpe('t_choque',509.42,-9); golpe('t_boom',509.42,-7)
cam('t_porao',509.6,531.8,[(509.6,-50),(512,-31),(521.5,-28),(526,-29),(531.8,-60)],G2,6,34); golpe('t_explo',521.62,-8); cor(519.8,521.4,60,60,-14,-14); cor(523,530.6,58,58,-17,-24)
# CAMADA QUE O CELULAR TOCA (250 Hz para cima): o grave sozinho some em caixa pequena
MD='highpass=f=200,lowpass=f=3200'
cam('t_agonia',1.0,20.95,[(1,-46),(7,-33),(13,-28),(20.9,-22)],MD,0,28); cam('t_graves',22.5,60.8,[(22.5,-50),(27,-33),(44,-33),(52,-27),(56,-28),(60.8,-33)],MD,0,26)
cam('t_arco2',60.8,98,[(60.8,-38),(74,-33),(84,-28),(88.25,-25),(88.4,-42),(93,-33),(97.4,-28),(98,-50)],MD,0,60); cam('t_graves',98.6,134.6,[(98.6,-46),(103,-33),(112,-36),(120.2,-30),(123,-36),(128,-33),(134.6,-37)],MD,1,25)
cam('t_arco',134.6,151.44,[(134.6,-40),(142,-33),(147,-30),(151.4,-22)],MD,0,45); cam('t_agonia',154,176,[(154,-46),(160.8,-27),(166,-31),(176,-38)],MD,0,28); cam('t_arco2',176,189,[(176,-40),(183.9,-31),(184.05,-46),(186,-34),(189,-25)],MD,40,50)
cam('t_agonia',199,231.4,[(199,-34),(205,-32),(212,-34),(222.9,-30),(223.1,-40),(231.4,-29)],MD,0,28); cam('t_arco',231.4,253.4,[(231.4,-30),(240,-25),(246,-26),(253.4,-34)],MD,3,44)
cam('t_graves',271.2,302,[(271.2,-42),(276,-32),(290,-31),(294,-28),(302,-28)],MD,0,26); cam('t_agonia',302,318.5,[(302,-34),(309,-30),(314.8,-27),(318.4,-21)],MD,0,28); cam('t_arco2',318.8,361.8,[(318.8,-44),(323,-32),(331.4,-29),(331.6,-40),(340,-33),(350,-32),(361.8,-29)],MD,0,70)
cam('t_arco',361.8,381,[(361.8,-32),(370,-29),(376,-25),(381,-27)],MD,4,44); cam('t_arco2',439.5,449,[(439.5,-34),(445,-28),(449,-26)],MD,80,20); cam('t_graves',480,509.4,[(480,-50),(490,-40),(500,-34),(509.35,-26)],MD,0,26); cam('t_arco2',509.6,531.8,[(509.6,-44),(513,-34),(521.6,-28),(528,-32),(531.8,-56)],MD,0,40)
# quando ele fala, a trilha sai da frente
dv=np.interp(np.arange(len(mix)),np.arange(len(at))*h,at); dv=np.minimum(1,np.convolve(dv[::480],np.ones(60)/45,'same')).clip(0,1); dv=np.interp(np.arange(len(mix)),np.arange(len(dv))*480,dv)
tri*=(10**((2.0-10.5*dv)/20))[:,None].astype('f4'); mix*=(10**(-3.0*dv/20))[:,None].astype('f4'); mix+=tri
