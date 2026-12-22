# Mixa o som do Ep.01: vozes nos tempos da linha do tempo, ambientes por cena, efeitos nos marcadores,
# trilha do parque, drone e stings. Depois normaliza para -14 LUFS com pico máximo -1 dBTP (duas passadas).
# Uso: python3 mixar.py  ->  som_final.wav
import json, os, subprocess, glob

AQUI = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(AQUI, 'linha_do_tempo.json')))
M, D = TL['m'], TL['duracao']
CENA = {c['nome']: c for c in TL['cenas']}
FAL = {f['id']: f for f in TL['falas']}
FALAS_TXT = {f['id']: f['texto'] for f in json.load(open(os.path.join(AQUI, '..', 'vozes', 'falas.json')))}


def som(nome):
    return glob.glob(os.path.join(AQUI, 'sons', nome + '_*.mp3'))[0]


entradas = []  # é voz? marcado em VOZ; (arquivo, inicio_s, dur_s|None, volume, filtro_extra, loop, fade_in, fade_out, offset_no_arquivo)


def poe(nome, ini, vol=1.0, dur=None, filtro='', loop=False, fi=0.0, fo=0.0, ofs=0.0, arquivo=None):
    entradas.append((arquivo or som(nome), ini, dur, vol, filtro, loop, fi, fo, ofs))


# ---------------- vozes ----------------
TELEFONE = 'highpass=f=350,lowpass=f=3300,acompressor=threshold=0.1:ratio=4,volume=1.4'
def rms_db(arq):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', arq, '-af', 'silenceremove=stop_periods=-1:stop_threshold=-45dB,astats=measure_overall=RMS_level:measure_perchannel=none', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float([l for l in r.splitlines() if 'RMS level' in l][-1].split(':')[-1])


# cada fala é nivelada para o mesmo volume (a voz da Marina sai bem mais baixa que a do Caio)
for f in TL['falas']:
    filtro = TELEFONE if f.get('tipo') == 'celular' else ''
    ganho = max(-6, min(14, -17.0 - rms_db(os.path.join(AQUI, f['mp3']))))
    filtro = (filtro + ',' if filtro else '') + f'volume={ganho:.1f}dB'
    vol = 1.0
    if f.get('tipo') == 'pensa': vol = 1.1           # sussurro do Caio inteligível no celular
    if '[whispers]' in FALAS_TXT[f['id']] or '[softly]' in FALAS_TXT[f['id']]: vol = max(vol, 1.15)
    poe(None, f['ini'], vol, filtro=filtro, arquivo=os.path.join(AQUI, f['mp3']))
NVOZ = len(entradas)


# ---------------- ambientes por cena ----------------
def amb(nome, a, b, vol, filtro='', ofs=0.0):
    if b - a > 0.05: poe(nome, a, vol, dur=b - a, filtro=filtro, loop=True, fi=0.25, fo=0.25, ofs=ofs)


c = CENA
amb('mercado', c['mercado']['ini'], c['mercado']['fim'], 0.5, 'lowpass=f=2200')   # abafado: ele escondido atrás da prateleira
amb('ponto', c['ponto']['ini'], c['ponto']['fim'], 0.55)
amb('feira', c['feira_longe']['ini'], c['feira_longe']['fim'], 0.5)
amb('feira', c['celular']['ini'], c['celular']['fim'], 0.2, 'lowpass=f=1200', ofs=12)
amb('feira', c['feira']['ini'], M['silencio_ini'], 0.55, ofs=20)            # a feira fica muda quando ela obedece
amb('feira', M['silencio_fim'] + 2.6, M['titulo'], 0.35, ofs=40)
amb('parque', c['parque']['ini'], c['parque']['fim'], 0.5)
amb('quarto', c['quarto']['ini'], M['apaga_luz'], 0.5)
amb('quarto', M['apaga_luz'], c['quarto']['fim'], 0.35, ofs=30)
amb('padaria', c['padaria']['ini'], FAL['n22']['ini'] - 0.45, 0.45)              # silêncio seco antes de "Eu sempre sei"
amb('padaria', FAL['n22']['ini'] + 0.9, M['escorrega'] + 0.15, 0.45, ofs=14)
amb('padaria', M['escorrega'] + 0.9, c['padaria']['fim'], 0.3, ofs=20)
amb('bar', c['bar']['ini'], M['pulsos'], 0.45)
amb('copos', c['bar']['ini'], M['pulsos'], 0.15)
amb('bar', M['pulsos'], c['bar']['fim'], 0.18, 'lowpass=f=900', ofs=30)
amb('rua', c['calcada']['ini'], M['arregala'], 0.5)
amb('rua', M['arregala'] + 2.0, c['calcada']['fim'], 0.4, ofs=20)          # 2 s de silêncio quando os olhos arregalam
amb('rua', c['rua']['ini'], c['rua']['fim'], 0.6, ofs=40)
amb('metroporta', c['metro']['ini'], M['senta'] + 0.4, 0.7)
amb('metro', M['senta'], FAL['17']['ini'] - 0.4, 0.26)                             # o trem some antes de "eu sempre sei"
amb('metro', FAL['17']['ini'] + 1.4, c['metro']['fim'], 0.26, ofs=20)
amb('escada', c['escada']['ini'], M['caiu'], 0.6)
amb('fluor', c['escada']['ini'], c['escada']['fim'], 0.25)
amb('rua', c['feira_noite']['ini'], M['levanta'], 0.3, 'lowpass=f=2500', ofs=10)
amb('escada', c['feira_noite']['ini'], M['chega_senhora'], 0.5, ofs=4)
amb('predio', c['elevador']['ini'], M['respiro'], 0.4)
amb('fluor', M['respiro'], M['apaga'], 0.45)                               # dentro do elevador: zumbido
amb('elevador', M['respiro'], M['apaga'], 0.2, 'lowpass=f=700', ofs=0.5)      # e o cabo/motor rangendo
amb('fluor', M['acende'], c['elevador']['fim'], 0.45, ofs=10)
amb('predio', c['corredor']['ini'], M['congela'], 0.25, ofs=20)
amb('fluor', c['corredor']['ini'], M['congela'], 0.35, ofs=5)

# ---------------- trilha do parque (corta seco) ----------------
poe('trilha', M['trilha'], 0.3, dur=M['trilha_corta'] - M['trilha'], fi=2.0, fo=0.02)

# ---------------- drone por baixo dos diálogos (partes de terror) ----------------
poe('drone', M['obedece'] - 0.5, 0.22, dur=M['titulo'] - M['obedece'] + 0.5, loop=True, fi=0.4, fo=0.3)
poe('drone', M['aperta'], 0.15, dur=c['quarto']['fim'] - M['aperta'], loop=True, fi=0.5, fo=0.5)
poe('drone', M['escorrega'], 0.14, dur=c['padaria']['fim'] - M['escorrega'], loop=True, fi=0.3, fo=0.5)
poe('drone', c['bar']['ini'], 0.13, dur=M['cartela'] - c['bar']['ini'], loop=True, fi=3, fo=0.3)

# drone que SOBE a cada sinal estranho e corta seco no silêncio
for k, sobe in [('obedece', 3.0), ('escorrega', 3.0), ('arregala', 3.5), ('reflexo', 2.5), ('vagao_olha', 3.0), ('mapa', 3.0), ('levanta', 3.0), ('abre', 3.5), ('palma', 3.0)]:
    poe('drone', M[k] - sobe, 0.42, dur=sobe, fi=sobe * 0.9, fo=0.02, ofs=5)
for fid in ['n22', '17']:
    poe('drone', FAL[fid]['ini'] - 4.0, 0.45, dur=3.55, fi=3.4, fo=0.02, ofs=12)

# toque do celular da mãe: som-assinatura do final (melodia original)
poe('toque', M['respiro_mae'], 0.5, dur=FAL['28']['ini'] - M['respiro_mae'], loop=True, fo=0.3)
poe('toque', FAL['28']['ini'], 0.2, dur=M['palma'] - FAL['28']['ini'], loop=True, fo=0.3)
poe('toque', M['palma'], 0.45, dur=M['congela'] - M['palma'], loop=True)
poe('toque', M['congela'], 0.55, dur=M['preto'] - M['congela'], loop=True, filtro='atempo=1.25,aecho=0.8:0.6:120:0.4')

# ---------------- efeitos ----------------
for k in ['giro_senhora', 'giro_volta', 'vira_porta', 'vira_lado', 'olha_tras', 'levanta']: poe('whoosh', M[k] - 0.25, 0.5, dur=1.0)
poe('whoosh', M['olha_tras'] + 1.25, 0.5, dur=1.0)
poe('whoosh', M['garcom'] - 0.1, 0.35, dur=1.0)
for k in ['obedece', 'pulso_dela', 'arregala', 'acende']: poe('stab', M[k] + (0.3 if k == 'pulso_dela' else 0), 0.4 if k == 'obedece' else 0.55)
poe('stab', M['escorrega'] + 0.15, 0.45)
poe('stab', M['mapa'] + 0.4, 0.5)
poe('acento', M['titulo'], 0.6)
poe('boom', M['titulo'], 0.5)
poe('acento', M['aperta'], 0.5)
poe('acento', M['reflexo'], 0.3)
poe('acento', M['levanta'] + 0.3, 0.55)
poe('acento', M['trilha_corta'] + 0.3, 0.35)
poe('boom', M['congela'], 0.6)
poe('stab', M['congela'], 0.4)
# celular
poe('notif', M['audio_rafa'], 0.45)
for a in [0.3, 1.4, 2.5, 3.6, 4.9]:
    poe('notif', M['msgs'] + a, 0.4); poe('vibra', M['msgs'] + a, 0.6, dur=0.35)
for a in [0.4, 1.7, 3.2]:
    poe('notif', c['rua']['ini'] + a, 0.4); poe('vibra', c['rua']['ini'] + a, 0.5, dur=0.35)
poe('vibra', M['vibra_rafa'], 0.7, dur=M['atende'] - M['vibra_rafa'], loop=True)
poe('desliga', M['pega_celular'] + 0.9, 0.5)
poe('desliga', M['caiu'], 0.55)
poe('vibra', M['respiro_mae'], 0.6, dur=FAL['28']['ini'] - M['respiro_mae'], loop=True)
poe('vibra', FAL['28']['ini'], 0.25, dur=M['palma'] - FAL['28']['ini'], loop=True)
poe('vibra', M['palma'], 0.65, dur=M['congela'] - M['palma'], loop=True)
poe('vibra', M['congela'], 0.8, dur=M['preto'] - M['congela'], filtro='atempo=1.6', loop=True)   # vibração acelera no congelamento
poe('chave', M['respiro_mae'] + 1.0, 0.4)
poe('chave', M['palma'] + 0.2, 0.45)
# quarto, elevador, coração
for k in ['apaga_luz', 'acende_luz', 'apaga', 'acende']: poe('interruptor', M[k], 0.6)
poe('elevador', M['abre'] - 0.3, 0.55, dur=3.0)
poe('ding', M['abre'] - 0.5, 0.45, dur=1.6)
poe('ding', M['apita'], 0.5, dur=1.6)
poe('coracao', M['caiu'] + 0.2, 0.5, dur=c['escada']['fim'] - M['caiu'], fi=0.3, fo=0.3)
poe('coracao', M['palma'], 0.45, dur=M['congela'] - M['palma'], fi=0.3, fo=0.1)
poe('coracao', M['arranca'], 0.4, dur=M['levanta'] - M['arranca'], fi=0.3, fo=0.2)
poe('buzina', c['rua']['ini'] + 2.5, 0.25)
poe('ponto', M['onibus'] - 0.5, 0.3, dur=2.5, ofs=8)

# ---------------- trilha sonora (instrumentos de verdade: piano e orquestra, CC0) ----------------
# Cada música é nivelada para -24 LUFS e vai num barramento próprio, que abaixa de leve quando alguém fala.
IMUS = len(entradas)
LUFS = {}
def lufs(arq):
    if arq not in LUFS:
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', arq, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        LUFS[arq] = float([l for l in r.splitlines() if l.strip().startswith('I:')][-1].split()[1])
    return LUFS[arq]
def mus(nome, a, b, vol=1.0, ofs=0.0, fi=1.5, fo=1.5):
    arq = som(nome)
    poe(None, a, vol, dur=b - a, filtro=f'volume={-24 - lufs(arq):.1f}dB', fi=fi, fo=fo, ofs=ofs, arquivo=arq)

mus('musica_abertura', 0.0, 49.0, 0.9, fi=2.5, fo=3.0)                              # piano apaixonado: ele olhando pra ela
mus('musica_noite', 46.0, M['silencio_ini'], 0.8, fi=3.0, fo=0.4)                  # vira piano escuro na feira; corta no silêncio
mus('musica_abertura', c['parque']['ini'] + 1.5, M['trilha'] + 1.0, 0.75, fi=3.0, fo=2.0)   # passeio no parque, até a trilha do banco
mus('musica_quarto', c['quarto']['ini'] + 0.5, FAL['n22']['ini'] - 0.45, 0.9, fi=2.0, fo=0.05)
mus('musica_quarto', FAL['n22']['ini'] + 1.0, c['padaria']['fim'], 0.9, ofs=41, fi=1.0, fo=1.5)
mus('musica_bar', c['bar']['ini'], M['arregala'], 0.9, fi=3.0, fo=0.05)
mus('musica_bar', M['arregala'] + 2.0, c['calcada']['fim'] + 0.5, 0.9, ofs=57.7, fi=1.5, fo=1.0)
mus('musica_fuga', c['rua']['ini'], FAL['17']['ini'] - 0.4, 0.8, fi=1.5, fo=0.05)
mus('musica_fuga', FAL['17']['ini'] + 1.4, c['feira_noite']['fim'], 0.8, ofs=11.4, fi=2.0, fo=1.5)
mus('musica_final', c['elevador']['ini'], M['apaga'], 0.9, fi=2.0, fo=0.05)
mus('musica_final', M['acende'], M['congela'], 1.0, ofs=47.3, fi=0.5, fo=0.05)
mus('musica_noite', M['cartela'], D, 0.9, fi=1.0, fo=1.5)                          # cartela final

# ---------------- monta o ffmpeg ----------------
args = ['ffmpeg', '-v', 'error', '-y']
filtros, rotulos = [], []
for i, (arq, ini, dur, vol, fx, loop, fi, fo, ofs) in enumerate(entradas):
    if loop: args += ['-stream_loop', '-1']
    if ofs: args += ['-ss', str(ofs)]
    if dur: args += ['-t', f'{dur:.3f}']
    args += ['-i', arq]
    ch = [f'[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo']
    if fx: ch.append(fx)
    if fi: ch.append(f'afade=t=in:d={fi}')
    if fo and dur: ch.append(f'afade=t=out:st={max(0, dur - fo):.3f}:d={fo}')
    ch.append(f'volume={vol}')
    ms = int(round(ini * 1000))
    ch.append(f'adelay={ms}|{ms}')
    filtros.append(','.join(ch) + f'[a{i}]'); rotulos.append(f'[a{i}]')
# vozes num barramento, o resto noutro; o resto abaixa sozinho quando alguém fala (sidechain)
fim = f'apad=whole_dur={D:.3f},atrim=0:{D:.3f}'
filtros.append(''.join(rotulos[:NVOZ]) + f'amix=inputs={NVOZ}:normalize=0:dropout_transition=0,{fim},asplit[voz1][voz2]')
filtros.append(''.join(rotulos[NVOZ:IMUS]) + f'amix=inputs={IMUS - NVOZ}:normalize=0:dropout_transition=0,{fim}[fx]')
filtros.append(''.join(rotulos[IMUS:]) + f'amix=inputs={len(rotulos) - IMUS}:normalize=0:dropout_transition=0,{fim}[mus]')
filtros[-3] = filtros[-3].replace('asplit[voz1][voz2]', 'asplit=3[voz1][voz2][voz3]')
filtros.append('[fx][voz2]sidechaincompress=threshold=0.015:ratio=8:attack=15:release=350:makeup=1[fxd]')
filtros.append('[mus][voz3]sidechaincompress=threshold=0.02:ratio=2.5:attack=60:release=900:makeup=1[musd]')   # a música só abaixa um pouco, sem "bombear"
filtros.append('[voz1][fxd][musd]amix=inputs=3:normalize=0[mix]')
grafo = os.path.join(AQUI, 'partes', 'grafo.txt')
os.makedirs(os.path.dirname(grafo), exist_ok=True)
open(grafo, 'w').write(';\n'.join(filtros))
bruto = os.path.join(AQUI, 'partes', 'som_bruto.wav')
subprocess.run(args + ['-filter_complex_script', grafo, '-map', '[mix]', '-c:a', 'pcm_s24le', bruto], check=True)

# normalização em duas passadas
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', bruto, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True).stderr
med = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={med['input_i']}:measured_TP={med['input_tp']}:measured_LRA={med['input_lra']}"
      f":measured_thresh={med['input_thresh']}:offset={med['target_offset']}:linear=true,alimiter=limit=0.85:level=false")
final = os.path.join(AQUI, 'som_final.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af', af, '-ar', '48000', '-c:a', 'pcm_s24le', final], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', final, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(len(entradas), 'sons na mixagem')
print(r[r.rindex('Summary:'):])
