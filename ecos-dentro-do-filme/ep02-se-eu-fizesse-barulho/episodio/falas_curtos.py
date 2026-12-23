# Falas extras dos curtos (textos da seção 7 do roteiro)
import os, requests
from concurrent.futures import ThreadPoolExecutor
V='fn8qxNxoskIDtmUvpbOw'
F={'s1_ir':'[whispers] Episódio completo no canal. [pause] Você iria buscar a bombinha... ou ficaria com ela?','s2_a':'[whispers] Como sobreviver onde o som mata.','s2_r1':'[whispers] Regra um. [pause] Descalço... e só onde tem areia.','s2_r2':'[whispers] Regra dois. [pause] O segundo barulho é o que te mata. [pause] O primeiro só chama atenção.','s2_r3':'[whispers] Regra três. [pause] Água corrente apaga você.','s2_fim':'[whispers] Você aguentaria duzentos e quatorze dias sem falar? [pause] Sim... ou não?','s3_fim':'[whispers] Água... ou silêncio?'}
def tts(a):
    n,t,k=a; o=f'episodio/vozes/{n}_{k}.mp3'
    if os.path.exists(o): return n
    r=requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192',headers={'xi-api-key':os.environ['ELEVENLABS_API_KEY']},json={'text':t,'model_id':'eleven_v3','language_code':'pt','seed':200+k,'voice_settings':{'stability':0.5}},timeout=90)
    if r.ok: open(o,'wb').write(r.content)
    q=requests.post('https://api.elevenlabs.io/v1/speech-to-text',headers={'xi-api-key':os.environ['ELEVENLABS_API_KEY']},data={'model_id':'scribe_v1','language_code':'por'},files={'file':open(o,'rb')},timeout=90).json()
    w=[x for x in q['words'] if x['type']=='word']; return f"{n}_{k} {w[-1]['end']:.1f}s {q['text']}"
with ThreadPoolExecutor(4) as e: print(*e.map(tts,[(n,t,k) for n,t in F.items() for k in (1,2)]),sep='\n')
