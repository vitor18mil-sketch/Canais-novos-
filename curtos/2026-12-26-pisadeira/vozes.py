# Narração do curto da Pisadeira (texto do pacote, palavra por palavra) + tempo de cada palavra. rodar na pasta do curto
import os,json,requests
from concurrent.futures import ThreadPoolExecutor
V='fn8qxNxoskIDtmUvpbOw'; K={'xi-api-key':os.environ['ELEVENLABS_API_KEY']}
F={'p1':'[whispers] Eu jantei às onze. [pause] Às três... ela sentou em mim.','p2':'[whispers] Minha avó avisava. [long pause] Barriga cheia, de costas... [pause] é convite.','p3':'[whispers] [struggling to breathe] Eu tentei gritar. [long pause] Só saiu ar.','p4':'[whispers] Ela não quer sua alma. [long pause] Ela quer que você acorde... [pause] sabendo que ela pode voltar.'}
def f(a):
    n,k=a; o=f'vozes/{n}_{k}.mp3'
    if not os.path.exists(o):
        r=requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192',headers=K,json={'text':F[n],'model_id':'eleven_v3','language_code':'pt','seed':40+k,'voice_settings':{'stability':.5}},timeout=90)
        if not r.ok: return n,k,r.status_code,r.text[:150]
        open(o,'wb').write(r.content)
    q=requests.post('https://api.elevenlabs.io/v1/speech-to-text',headers=K,data={'model_id':'scribe_v1','language_code':'por'},files={'file':open(o,'rb')},timeout=90).json(); w=[(x['text'],round(x['start'],2),round(x['end'],2)) for x in q['words'] if x['type']=='word']; json.dump(w,open(o[:-3]+'json','w'),ensure_ascii=False); return n,k,w[-1][2],' '.join(f'{a}@{b}' for a,b,c in w)
with ThreadPoolExecutor(3) as e: print(*e.map(f,[(n,k) for n in F for k in (1,2)]),sep='\n')
