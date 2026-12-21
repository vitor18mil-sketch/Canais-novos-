# Monta a linha do tempo do Ep.01 a partir das falas geradas (duração real de cada voz).
# Saída: linha_do_tempo.js (window.TL) e linha_do_tempo.json (usado pela mixagem e pela lista de cenas).
#   TL.cenas:   [{nome, ini, fim}]
#   TL.falas:   [{id, quem, tipo, ini, fim, frases:[{ini, fim, palavras:[{p, ini, perigo}]}], boca:[0..1 a cada 1/24 s]}]
#   TL.m:       marcadores nomeados (segundos absolutos) usados pelas cenas e pelos sons
#   TL.duracao
import json, os, re, subprocess, array

AQUI = os.path.dirname(os.path.abspath(__file__))
VOZES = os.path.join(AQUI, '..', 'vozes')
FPS = 24
FALAS = {f['id']: f for f in json.load(open(os.path.join(VOZES, 'falas.json')))}
PERIGO = {'errado', 'obedece', 'sempre', 'mente', 'mentir', 'pediu'}

# Roteiro de batidas: ('cena', nome) abre cena | ('f', id, pausa_antes) fala | ('m', nome, pausa_antes) marcador | ('p', segundos) pausa
ROTEIRO = [
    ('cena', 'feira'),
    ('p', 0.3), ('f', '01', 0),
    ('m', 'giro_senhora', 0.15), ('p', 0.4),
    ('f', '02', 0), ('f', '03', 0.2), ('f', '04', 0.2),
    ('m', 'giro_volta', 0.2), ('p', 0.3), ('m', 'amarra', 0), ('p', 0.9),
    ('f', '05', 0.1),
    ('m', 'silencio_ini', 0.1), ('p', 1.8), ('m', 'silencio_fim', 0),
    ('m', 'para_de_rir', 0), ('p', 0.6), ('m', 'vira', 0), ('p', 1.5), ('m', 'close', 0),
    ('p', 0.2), ('m', 'pisca', 0), ('p', 0.4), ('m', 'obedece', 0),
    ('f', '06', 0.1), ('p', 0.6), ('m', 'titulo', 0), ('p', 0.8),

    ('cena', 'bar'),
    ('p', 1.0), ('f', '07', 0), ('f', '08', 0.2), ('f', '09', 0.2),
    ('m', 'vibra_rafa', 0.2), ('p', 1.3), ('m', 'atende', 0),
    ('f', '10', 0.1), ('m', 'pega_celular', 0.1), ('p', 1.2),
    ('f', '11', 0.1), ('f', '12', 0.2), ('f', '13', 0.2),
    ('m', 'garcom', 0.2), ('p', 1.0),
    ('f', '14', 0.1), ('f', '15', 0.2),
    ('m', 'pulsos', 0.1), ('p', 1.5), ('m', 'pulso_dela', 0), ('p', 1.6),

    ('cena', 'rua'),
    ('p', 1.6), ('f', '16', 0), ('p', 1.2),

    ('cena', 'metro'),
    ('p', 1.2), ('m', 'senta', 0), ('p', 1.2), ('m', 'reflexo', 0), ('p', 1.4), ('m', 'vira_lado', 0), ('p', 0.5),
    ('f', '17', 0.1), ('f', '18', 0.2), ('m', 'vagao_olha', 0.1), ('p', 1.3), ('f', '19', 0.1),

    ('cena', 'escada'),
    ('p', 1.5), ('f', '20', 0.1), ('f', '21', 0.1), ('m', 'caiu', 0.1), ('p', 1.2), ('m', 'mapa', 0), ('p', 2.6),

    ('cena', 'elevador'),
    ('p', 1.8), ('m', 'abre', 0), ('p', 1.2),
    ('f', '22', 0.1), ('f', '23', 0.2), ('f', '24', 0.2), ('f', '25', 0.2),
    ('m', 'inclina', 0.1), ('p', 0.8), ('f', '26', 0.1),
    ('m', 'arranca', 0.2), ('p', 2.0), ('f', '27', 0.1),
    ('m', 'apaga', 0.2), ('p', 2.0), ('m', 'acende', 0), ('p', 1.0),

    ('cena', 'corredor'),
    ('p', 1.4), ('f', '28', 0), ('f', '29', 0.2), ('f', '30', 0.2),
    ('m', 'vibra_mae', 0.1), ('p', 1.4), ('f', '31', 0.1),
    ('m', 'congela', 0.1), ('p', 1.6), ('m', 'preto', 0), ('p', 0.4), ('m', 'cartela', 0), ('p', 6.0),
]


def duracao(mp3):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3],
                                capture_output=True, text=True).stdout)


def boca(mp3, dur):
    # envelope de volume a cada quadro -> abertura da boca 0..1
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
    a = array.array('h', raw)
    passo = 8000 // FPS
    env = []
    for i in range(0, len(a), passo):
        bloco = a[i:i + passo]
        env.append((sum(x * x for x in bloco) / max(1, len(bloco))) ** 0.5)
    pico = sorted(env)[int(len(env) * 0.95)] or 1
    return [round(min(1.0, max(0.0, (e / pico - 0.12) / 0.88)), 2) for e in env]


def frases(al, ini):
    # palavras com o tempo de início (sem as marcas [whispers] etc.), agrupadas por frase
    ch, st = al['characters'], al['character_start_times_seconds']
    txt = ''.join(ch)
    palavras, buf, t0, dentro = [], '', None, False
    for c, s in zip(ch, st):
        if c == '[':
            dentro = True; continue
        if dentro:
            if c == ']': dentro = False
            continue
        if c.isspace():
            if buf: palavras.append((buf, t0)); buf = ''
            continue
        if not buf: t0 = s
        buf += c
    if buf: palavras.append((buf, t0))
    out, atual = [], []
    for p, s in palavras:
        atual.append({'p': p, 'ini': round(ini + s, 3), 'perigo': re.sub(r'\W', '', p.lower()) in PERIGO})
        if re.search(r'[.?!…]$', p) and len(atual) >= 2 or len(atual) >= 7:
            out.append(atual); atual = []
    if atual: out.append(atual)
    res = []
    for i, fr in enumerate(out):
        res.append({'ini': fr[0]['ini'], 'palavras': fr})
    return res


t = 0.0
cenas, falas, m = [], [], {}
for item in ROTEIRO:
    if item[0] == 'cena':
        if cenas: cenas[-1]['fim'] = round(t, 3)
        cenas.append({'nome': item[1], 'ini': round(t, 3)})
    elif item[0] == 'p':
        t += item[1]
    elif item[0] == 'm':
        t += item[2]; m[item[1]] = round(t, 3)
    elif item[0] == 'f':
        t += item[2]
        f = FALAS[item[1]]
        base = os.path.join(VOZES, 'falas', f"{f['id']}_{f['quem']}")
        d = duracao(base + '.mp3')
        al = json.load(open(base + '.json'))
        fr = frases(al, t)
        for i, x in enumerate(fr):
            x['fim'] = round(fr[i + 1]['ini'] if i + 1 < len(fr) else t + d, 3)
        falas.append({'id': f['id'], 'quem': f['quem'], 'tipo': f.get('tipo', ''), 'ini': round(t, 3), 'fim': round(t + d, 3),
                      'mp3': os.path.relpath(base + '.mp3', AQUI), 'frases': fr, 'boca': boca(base + '.mp3', d)})
        m['f' + f['id']] = round(t, 3)
        t += d
cenas[-1]['fim'] = round(t, 3)
TL = {'cenas': cenas, 'falas': falas, 'm': m, 'duracao': round(t, 3), 'fps': FPS}
json.dump(TL, open(os.path.join(AQUI, 'linha_do_tempo.json'), 'w'), ensure_ascii=False, indent=0)
open(os.path.join(AQUI, 'linha_do_tempo.js'), 'w').write('window.TL = ' + json.dumps(TL, ensure_ascii=False) + ';\n')
for c in cenas:
    print(f"{c['nome']:10s} {c['ini']:7.2f} -> {c['fim']:7.2f}  ({c['fim'] - c['ini']:.1f} s)")
print('duração total:', round(t, 2), 's')
