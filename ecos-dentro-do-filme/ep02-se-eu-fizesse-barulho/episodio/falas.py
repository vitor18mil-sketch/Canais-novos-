# Falas do Ep.02 (palavra por palavra do roteiro). Marcas entre [] só dirigem a voz.
import os, sys, requests
from concurrent.futures import ThreadPoolExecutor
V = 'fn8qxNxoskIDtmUvpbOw'
F = {
 'c03': '[whispers] A regra era simples. [long pause] Elas não enxergam. [pause] Elas escutam. [long pause] E tudo... tudo faz barulho.',
 'c04': '[whispers] A vó marcou a casa inteira antes de morrer. [long pause] Fita onde pode pisar. [pause] Areia onde pode andar. [long pause] O resto... é armadilha.',
 'c05': '[whispers] O relógio parou no dia em que elas chegaram. [long pause] Mas de vez em quando ele tenta. [pause] E eu prendo a respiração junto.',
 'c06': '[whispers] Eu nunca tinha ouvido um som tão alto... [pause] quanto uma colher que não caiu.',
 'c07': '[whispers] Ela ouviu.',
 'c08': '[whispers] Eu podia voltar pro porão. [pause] Era só descer e fechar a tampa. [long pause] Mas ela sabia onde a tosse tinha vindo.',
 'c09': '[whispers] A vó dizia que água corrente é o único som que elas não conseguem separar da gente. [long pause] O moinho estava parado havia duzentos dias. [long pause] Se eu soltasse a comporta...',
 'c10': '[whispers] Eu tinha duas ideias. [long pause] E as duas faziam barulho.',
 'c11': '[whispers] Se eu soltasse a água, o barulho cobria a gente. [pause] Mas chamava todas elas pra cá. [long pause] Se eu ficasse quieto... [pause] ela ia achar o porão.',
 'c13': '[whispers] [relieved] A vó estava certa. [long pause] Dentro do barulho da água, a gente não existia.',
 'c14': '[whispers] [calm] Nem todo silêncio é vazio. [long pause] Às vezes... ele está esperando alguém fazer barulho.',
}
G = '[shouting] [hoarse, voice cracking] LIA! CORRE!'
os.makedirs('episodio/vozes', exist_ok=True)
def tts(a):
    n, t, st, k = a; o = f'episodio/vozes/{n}_{k}.mp3'
    if os.path.exists(o): return n, 'ok'
    r = requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192', headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY']}, json={'text': t, 'model_id': 'eleven_v3', 'language_code': 'pt', 'seed': 100 + k, 'voice_settings': {'stability': st}}, timeout=90)
    if r.ok: open(o, 'wb').write(r.content)
    return n, k, r.status_code if r.ok else r.text[:200]
J = [(n, t, 0.5, k) for n, t in F.items() for k in (1, 2)] + [('c12', G, 0.0, k) for k in range(1, 6)]
with ThreadPoolExecutor(4) as e: print(*e.map(tts, J), sep='\n')
