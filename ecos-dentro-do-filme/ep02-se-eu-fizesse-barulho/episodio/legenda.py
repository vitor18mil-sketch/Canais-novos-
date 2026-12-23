# Gera o .srt com o texto do roteiro e o tempo real de cada palavra falada
import json, os, requests, re, sys
T={'d1':2.2,'d2':10.1,'c03_1':44.6,'c04_2':69.5,'c05_1':112.4,'c06_1':164.8,'c07_5':209.6,'c08_1':242.6,'c09_1':273.6,'c10_1':338.6,'c11_2':367.0,'c12_5':411.95,'c13_1':463.8,'c14_1':511.0}
def arq(n): return next(p for p in ([f'teste/vozes/audicao/diogo_{n[1]}.mp3',f'vozes/audicao/diogo_{n[1]}.mp3'] if n[0]=='d' else [f'episodio/vozes/{n}.mp3']) if os.path.exists(p))
def fala(n):
    c=f'episodio/vozes/palavras_{n}.json'
    if not os.path.exists(c):
        r=requests.post('https://api.elevenlabs.io/v1/speech-to-text',headers={'xi-api-key':os.environ['ELEVENLABS_API_KEY']},data={'model_id':'scribe_v1','language_code':'por'},files={'file':open(arq(n),'rb')},timeout=90).json(); json.dump([[w['text'],w['start'],w['end']] for w in r['words'] if w['type']=='word'],open(c,'w'),ensure_ascii=False)
    return json.load(open(c))
X={'d1':['Se eu tirasse a mão da boca dela...','a gente morria.'],'d2':['Duzentos e quatorze dias sem fazer barulho.','E a asma da minha irmã escolheu aquela noite.'],
'c03_1':['A regra era simples.','Elas não enxergam.','Elas escutam.','E tudo, tudo faz barulho.'],'c04_2':['A vó marcou a casa inteira antes de morrer.','Fita onde pode pisar.','Areia onde pode andar.','O resto... é armadilha.'],
'c05_1':['O relógio parou no dia em que elas chegaram.','Mas de vez em quando ele tenta.','E eu prendo a respiração junto.'],'c06_1':['Eu nunca tinha ouvido um som tão alto','quanto uma colher que não caiu.'],'c07_5':['Ela ouviu.'],
'c08_1':['Eu podia voltar pro porão.','Era só descer e fechar a tampa.','Mas ela sabia onde a tosse tinha vindo.'],'c09_1':['A vó dizia que água corrente é o único som','que elas não conseguem separar da gente.','O moinho estava parado havia duzentos dias.','Se eu soltasse a comporta...'],
'c10_1':['Eu tinha duas ideias.','E as duas faziam barulho.'],'c11_2':['Se eu soltasse a água, o barulho cobria a gente.','Mas chamava todas elas pra cá.','Se eu ficasse quieto...','ela ia achar o porão.'],'c12_5':['LIA! CORRE!'],
'c13_1':['A vó estava certa.','Dentro do barulho da água, a gente não existia.'],'c14_1':['Nem todo silêncio é vazio.','Às vezes... ele está esperando alguém fazer barulho.']}
B=[]
for n,t0 in T.items():
    P=fala(n); k=0
    for frase in X[n]:
        m=len(frase.split()); B.append((t0+P[k][1],t0+P[min(k+m,len(P))-1][2],frase)); k+=m
    if k!=len(P): print('CONFERIR',n,k,len(P),[w[0] for w in P])
f=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s%3600//60,s%60,round(s%1*1000)%1000)
o=''
for i,(a,b,x) in enumerate(B):
    fim=max(b+.35,a+1.0); fim=min(fim,B[i+1][0]-.04) if i+1<len(B) else fim; o+=f'{i+1}\n{f(a)} --> {f(fim)}\n{x}\n\n'
open('ECOS_Ep02_Se_eu_fizesse_barulho.srt','w').write(o); print(o)
