# Gera cada fala do falas.json com a voz travada (ElevenLabs v3) e guarda o tempo de cada caractere.
# Uso: python3 gerar_falas.py [ids...]   (sem ids: gera as que faltam)
import json, os, sys, base64, urllib.request
VOZ = json.load(open('vozes_travadas.json'))
FALAS = json.load(open('falas.json'))
so = set(sys.argv[1:])
for f in FALAS:
    mp3, js = f"falas/{f['id']}_{f['quem']}.mp3", f"falas/{f['id']}_{f['quem']}.json"
    if (so and f['id'] not in so) or (not so and os.path.exists(mp3)):
        continue
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ[f['quem']]}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps({'text': f['texto'], 'model_id': 'eleven_v3', 'language_code': 'pt'}).encode(),
        headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=180))
    except urllib.error.HTTPError as e:
        print(f['id'], 'ERRO', e.code, e.read()[:200]); continue
    open(mp3, 'wb').write(base64.b64decode(r['audio_base64']))
    json.dump(r.get('alignment') or r.get('normalized_alignment'), open(js, 'w'))
    print(f['id'], f['quem'], 'ok')
