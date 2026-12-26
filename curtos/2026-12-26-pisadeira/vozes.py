# Narração v2 (roteiro das três regras) + tempo de cada palavra. rodar na pasta do curto
import os,json,requests
from concurrent.futures import ThreadPoolExecutor
V='fn8qxNxoskIDtmUvpbOw'; K={'xi-api-key':os.environ['ELEVENLABS_API_KEY']}
F={'a1':'[tense, low voice] Se você jantou pesado hoje, não dorme de costas.','a2':'[tense, low voice] Minha avó tinha três regras. Eu quebrei as três.','a3':'[tense, low voice] Regra um: não come tarde.','a4':'[tense, low voice] Regra dois: não deita de costas.','a5':'[whispers] Regra três: se ouvir passo no telhado, [pause] não abre o olho.','a6':'[whispers] Três da manhã. [pause] Passos. [pause] Bem em cima de mim.','a7':'[whispers] Eu abri.','a8':'[tense, low voice] A Pisadeira. Ela desce do telhado e pisa no peito de quem dorme de barriga cheia.','a9':'[whispers] [struggling to breathe] Eu tentei gritar. Só saiu ar.','b1':'[whispers] Minha avó dizia: mexe um dedo. [pause] Só um.','b2':'[tense, low voice] O galo cantou. Ela sumiu.','b3':'[tense, low voice] Agora eu só durmo de lado.','b4':'[whispers] Só que ela aprendeu [pause] a esperar embaixo da cama.'}
def f(a):
    n,k=a; o=f'vozes/{n}_{k}.mp3'
    if not os.path.exists(o):
        r=requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192',headers=K,json={'text':F[n],'model_id':'eleven_v3','language_code':'pt','seed':70+k,'voice_settings':{'stability':.5}},timeout=90)
        if not r.ok: return n,k,r.status_code,r.text[:150]
        open(o,'wb').write(r.content)
    q=requests.post('https://api.elevenlabs.io/v1/speech-to-text',headers=K,data={'model_id':'scribe_v1','language_code':'por'},files={'file':open(o,'rb')},timeout=90).json(); w=[(x['text'],round(x['start'],2),round(x['end'],2)) for x in q['words'] if x['type']=='word']; json.dump(w,open(o[:-3]+'json','w'),ensure_ascii=False); return n,k,w[-1][2],' '.join(f'{a}@{b}' for a,b,c in w)
if __name__=='__main__':
    with ThreadPoolExecutor(4) as e: print(*e.map(f,[(n,k) for n in F for k in (1,2)]),sep='\n')
