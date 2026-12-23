# Baixa do Freesound (só CC0) e registra em creditos.txt
import requests, os, sys, time
from concurrent.futures import ThreadPoolExecutor
S = {'agua':188295,'agua_forte':241017,'roda':885975,'roda2':535013,'comporta':207993,'alavanca':94121,'sino':200318,'sino_ding':173932,'sino_longe':805156,'sino_longe2':390120,'colher':419972,'colher2':154659,'vibra':466787,'grama':478381,'folha':532953,'folhas':867127,'inspira':65620,'choro':218184,'choro2':877224,'relogio':237210,'vidro':379008,'janela':450381,'degrau':336389,'degrau2':553210,'tabua':502507,'drone':397091,'panico':336530,'mergulho':585744,'corre':369638,'areia':384082,'pagina':860360,'caderno':391350,'dia':458113,'cortina':330639,'roupa':320876,'poeira':179341,'menina':218309,'dormindo':198325,'caido':608368,'menina_medo':877224}
ja = open('sons/creditos.txt').read()
# um pedido por vez, com pausa, registrando o credito na hora (o site limita pedidos por minuto)
for n, i in S.items():
    o = f'sons/{n}_{i}.mp3'
    if os.path.basename(o) in ja: continue
    for k in range(40):
        r = requests.get(f'https://freesound.org/apiv2/sounds/{i}/', params={'fields':'name,username,license,previews'}, timeout=40)
        if r.ok: break
        print(n, r.status_code, flush=True); time.sleep(20)
    if not r.ok: print('FALHOU', n, flush=True); continue
    d = r.json()
    if 'zero' not in d['license']: print('LICENCA', n, d['license'], flush=True); continue
    if not os.path.exists(o):
        a = requests.get(d['previews']['preview-hq-mp3'], timeout=60)
        if not a.ok: print('FALHOU audio', n, flush=True); continue
        open(o,'wb').write(a.content)
    with open('sons/creditos.txt','a') as f: f.write(f"{os.path.basename(o)} | {d['name']} | {d['username']} | https://freesound.org/s/{i}/ | CC0 1.0\n")
    print('ok', n, flush=True); time.sleep(2.5)
print('FIM', flush=True)
