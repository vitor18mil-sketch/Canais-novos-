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
    # ATO 0 — dois anos olhando de longe (montagem: mercado, ponto, feira à noite, celular)
    ('cena', 'mercado'), ('p', 4.5), ('f', 'n01', 0), ('p', 4.5),
    ('cena', 'ponto'), ('p', 4.0), ('m', 'onibus', 0), ('p', 0.2), ('f', 'n02', 0), ('p', 4.2),
    ('cena', 'feira_longe'), ('p', 3.6), ('f', 'n03', 0), ('p', 3.8),
    ('cena', 'celular'), ('p', 2.2), ('m', 'digita1', 0), ('p', 2.6), ('m', 'apaga1', 0), ('p', 1.4),
    ('m', 'digita2', 0), ('p', 1.2), ('m', 'apaga2', 0), ('p', 1.6), ('m', 'audio_rafa', 0),
    ('f', 'n04', 0.3), ('p', 0.4), ('f', 'n05', 0), ('p', 0.9),

    # ATO 1 — o desejo
    ('cena', 'feira'),
    ('p', 0.3), ('f', '01', 0),
    ('m', 'giro_senhora', 0.15), ('p', 0.4),
    ('f', '02', 0), ('f', '03', 0.2), ('f', '04', 0.2),
    ('m', 'giro_volta', 0.2), ('p', 0.3), ('m', 'amarra', 0), ('p', 0.9),
    ('f', '05', 0.1),
    ('m', 'silencio_ini', 0.1), ('p', 2.0), ('m', 'silencio_fim', 0),
    ('m', 'para_de_rir', 0), ('p', 0.6), ('m', 'vira', 0), ('p', 1.5), ('m', 'close', 0),
    ('p', 0.2), ('m', 'pisca', 0), ('p', 0.4), ('m', 'obedece', 0),
    ('f', '06', 0.1), ('p', 0.6), ('m', 'titulo', 0), ('p', 2.4),

    # ATO 1B — o dia em que parece dar certo
    ('cena', 'parque'),
    ('p', 3.6), ('f', 'n06', 0), ('f', 'n07', 0.3), ('f', 'n08', 0.2),
    ('m', 'pega_mao', 0.4), ('p', 1.4), ('f', 'n09', 0), ('f', 'n10', 0.3), ('f', 'n11', 0.3),
    ('m', 'trilha', 0.2), ('p', 0.6), ('f', 'n12', 0), ('p', 0.8),
    ('m', 'banco', 0), ('p', 2.4), ('m', 'encosta', 0), ('p', 3.6),
    ('f', 'n13', 0), ('f', 'n14', 0.4), ('f', 'n15', 0.4), ('f', 'n16', 0.5),
    ('m', 'trilha_corta', 0.6), ('p', 3.0),

    # ATO 1C — sinais crescendo (quarto e padaria)
    ('cena', 'quarto'),
    ('p', 1.4), ('m', 'msgs', 0), ('p', 6.4), ('f', 'n17', 0),
    ('m', 'responde', 0.3), ('p', 1.6), ('m', 'apaga_luz', 0), ('p', 1.2), ('m', 'aperta', 0), ('p', 1.2),
    ('m', 'acende_luz', 0), ('p', 1.6),
    ('cena', 'padaria'),
    ('p', 2.4), ('f', 'n18', 0), ('f', 'n19', 0.4), ('m', 'vira_porta', 0.2), ('p', 1.4),
    ('f', 'n20', 0), ('f', 'n21', 0.3), ('f', 'n22', 0.3),
    ('m', 'escorrega', 0.2), ('p', 1.0), ('f', 'n23', 0.2), ('p', 1.2),

    # ATO 2 — o bar
    ('cena', 'bar'),
    ('p', 1.0), ('f', '07', 0), ('f', '08', 0.2), ('f', '09', 0.2),
    ('m', 'vibra_rafa', 0.2), ('p', 1.3), ('m', 'atende', 0),
    ('f', '10', 0.1), ('m', 'pega_celular', 0.1), ('p', 1.2),
    ('f', '11', 0.1), ('f', '12', 0.2), ('f', '13', 0.2),
    ('m', 'garcom', 0.2), ('p', 1.0),
    ('f', '14', 0.1), ('f', '15', 0.2),
    ('m', 'pulsos', 0.1), ('p', 1.5), ('m', 'pulso_dela', 0), ('p', 1.8),

    # ATO 2B — Rafa ao vivo desconfiando
    ('cena', 'calcada'),
    ('p', 2.4), ('f', 'n24', 0), ('f', 'n25', 0.3), ('f', 'n26', 0.3),
    ('m', 'arregala', 0.1), ('p', 2.0), ('f', 'n27', 0), ('f', 'n28', 0.6), ('f', 'n29', 0.3),
    ('f', 'n30', 0.4), ('m', 'recua', 0.1), ('p', 1.0), ('f', 'n31', 0),
    ('m', 'rafa_sai', 0.2), ('p', 2.6),

    # ATO 3 — a fuga que falha (enxuto)
    ('cena', 'rua'),
    ('p', 1.0), ('f', '16', 0), ('p', 0.8),
    ('cena', 'metro'),
    ('p', 0.8), ('m', 'senta', 0), ('p', 1.0), ('m', 'reflexo', 0), ('p', 1.2), ('m', 'vira_lado', 0), ('p', 0.4),
    ('f', '17', 0.1), ('f', '18', 0.2), ('m', 'vagao_olha', 0.1), ('p', 1.2), ('f', '19', 0.1),
    ('cena', 'escada'),
    ('p', 1.0), ('f', '20', 0.1), ('f', '21', 0.1), ('m', 'caiu', 0.1), ('p', 1.0), ('m', 'mapa', 0), ('p', 2.6),

    # ATO 3B — voltar à feira pra desfazer
    ('cena', 'feira_noite'),
    ('p', 3.6), ('m', 'chega_senhora', 0), ('p', 0.6),
    ('f', 'n32', 0), ('f', 'n33', 0.4), ('f', 'n34', 0.3), ('f', 'n35', 0.3), ('f', 'n36', 0.2), ('f', 'n37', 0.2),
    ('m', 'arranca', 0.3), ('p', 2.0), ('f', 'n38', 0.1),
    ('m', 'levanta', 0.4), ('p', 1.4), ('f', 'n39', 0), ('p', 0.8),

    # ATO 4 — elevador, com respiro
    ('cena', 'elevador'),
    ('p', 0.6), ('m', 'botao', 0), ('p', 3.0), ('m', 'aperta2', 0), ('p', 2.0), ('m', 'olha_tras', 0), ('p', 1.8),
    ('m', 'abre', 0), ('p', 1.4),
    ('f', '22', 0.1), ('m', 'respiro', 0.1), ('p', 3.0), ('f', '23', 0), ('f', '24', 0.3), ('f', '25', 0.3),
    ('m', 'inclina', 0.1), ('p', 0.8), ('f', '26', 0.1), ('f', '27', 0.5),
    ('m', 'apaga', 0.2), ('p', 2.0), ('m', 'acende', 0), ('p', 1.0), ('m', 'apita', 0), ('p', 3.0),

    # ATO 5 — corredor e escolha
    ('cena', 'corredor'),
    ('p', 0.6), ('m', 'respiro_mae', 0), ('p', 4.0), ('f', '28', 0), ('f', '29', 0.4), ('f', '30', 0.4),
    ('m', 'palma', 0.2), ('p', 3.2), ('f', '31', 0),
    ('m', 'congela', 0.1), ('p', 1.8), ('m', 'preto', 0), ('p', 0.4), ('m', 'cartela', 0), ('p', 6.5),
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


def frases(al, ini, perigo=True):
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
        atual.append({'p': p, 'ini': round(ini + s, 3), 'perigo': perigo and re.sub(r'\W', '', p.lower()) in PERIGO})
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
        fr = frases(al, t, f.get('ato') not in ('0', '1b') and f['quem'] != 'atendente')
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
