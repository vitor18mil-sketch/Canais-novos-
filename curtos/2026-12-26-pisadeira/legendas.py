import json
# início de cada fala no vídeo e tomada escolhida
V={'a1':(.1,2),'a2':(3.5,1),'a3':(7.2,1),'a4':(10.0,2),'a5':(13.2,1),'a6':(19.6,1),'a7':(27.2,1),'a8':(30.0,2),'a9':(35.6,2),'b1':(41.0,1),'b2':(46.6,2),'b3':(50.0,1),'b4':(52.4,2)}
F={'a1':[['Se você jantou *pesado hoje,','a'],['não dorme de *costas.','v']],'a2':[['Minha avó tinha *três *regras.','a'],['Eu *quebrei as três.','v']],
'a3':[['Regra um: não come *tarde.','a']],'a4':[['Regra dois: não deita de *costas.','a']],'a5':[['Regra três: se ouvir *passo no telhado,','a'],['não abre o *olho.','v']],
'a6':[['Três da manhã.','z'],['*Passos.','v'],['Bem em *cima de mim.','v']],'a7':[['Eu *abri.','v']],'a8':[['A *Pisadeira.','v'],['Ela desce do *telhado','a'],['e *pisa no peito','v'],['de quem dorme de *barriga *cheia.','a']],
'a9':[['Eu tentei *gritar.','v'],['Só saiu *ar.','z']],'b1':[['Minha avó dizia:','a'],['mexe um *dedo.','z'],['Só *um.','z']],'b2':[['O *galo cantou.','a'],['Ela *sumiu.','z']],'b3':[['Agora eu só durmo de *lado.','z']],'b4':[['Só que ela *aprendeu','a'],['a *esperar','v'],['*embaixo da *cama.','v']]}
L=[]
for p,li in F.items():
    w=json.load(open(f'vozes/{p}_{V[p][1]}.json')); i=0
    for s,c in li:
        ps=s.split(); q=[[x.strip('*').upper(),round(V[p][0]+w[i+k][1],2),x[0]=='*'] for k,x in enumerate(ps)]; i+=len(ps); L.append([q,round(V[p][0]+w[i-1][2]+0.55,2),c])
    assert i==len(w),(p,i,len(w))
for a,b in zip(L,L[1:]): a[1]=min(a[1],b[0][0][1]-0.03)
open('legendas.js','w').write('const LEG = '+json.dumps(L,ensure_ascii=False)+';\n')
