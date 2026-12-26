# Baixa do Freesound (só CC0) e registra em creditos.txt
import requests, os, sys, time
from concurrent.futures import ThreadPoolExecutor
S = {'galo':411424,'cama':655947,'unha':103994,'ventilador':470591,'clique':440499,'lencol':320137,'lencol2':320144,'colher':644394}
ja = open('sons/creditos.txt','a+').read()
# um pedido por vez, com pausa, registrando o credito na hora (o site limita pedidos por minuto)
for n, i in S.items():
    o = f'sons/{n}_{i}.mp3'
    if os.path.basename(o) in ja: continue
    for k in range(5):
        r = requests.get(f'https://freesound.org/apiv2/sounds/{i}/', params={'fields':'name,username,license,previews'}, timeout=40)
        if r.ok: break
        print(n, r.status_code, flush=True); time.sleep(60)
    if not r.ok: print('FALHOU', n, flush=True); continue
    d = r.json()
    if 'zero' not in d['license']: print('LICENCA', n, d['license'], flush=True); continue
    if not os.path.exists(o):
        a = requests.get(d['previews']['preview-hq-mp3'], timeout=60)
        if not a.ok: print('FALHOU audio', n, flush=True); continue
        open(o,'wb').write(a.content)
    with open('sons/creditos.txt','a') as f: f.write(f"{os.path.basename(o)} | {d['name']} | {d['username']} | https://freesound.org/s/{i}/ | CC0 1.0\n")
    print('ok', n, flush=True); time.sleep(1.5)
print('FIM', flush=True)
