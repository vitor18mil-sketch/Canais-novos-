import json
V={'p1':0.15,'p2':6.9,'p3':23.2,'p4':32.4}
F={'p1':[['Eu jantei às *onze.','a'],['Às três...','v'],['ela *sentou em *mim.','v']],
'p2':[['Minha avó avisava.','a'],['Barriga *cheia,','a'],['de *costas...','a'],['é *convite.','v']],
'p3':[['Eu tentei *gritar.','v'],['Só saiu *ar.','z']],
'p4':[['Ela não quer sua *alma.','z'],['Ela quer que você *acorde...','a'],['sabendo que ela','v'],['pode *voltar.','v']]}
L=[]
for p,li in F.items():
    w=json.load(open(f'vozes/{p}.json')); i=0
    if p=='p2': w[3][1]=w[4][1]-0.42
    for s,c in li:
        ps=s.split(); q=[[x.strip('*').upper(),round(V[p]+w[i+k][1],2),x[0]=='*'] for k,x in enumerate(ps)]; i+=len(ps); L.append([q,round(V[p]+w[i-1][2]+0.55,2),c])
    assert i==len(w),(p,i,len(w))
for a,b in zip(L,L[1:]): a[1]=min(a[1],b[0][0][1]-0.03)
open('legendas.js','w').write('const LEG = '+json.dumps(L,ensure_ascii=False)+';\n')
