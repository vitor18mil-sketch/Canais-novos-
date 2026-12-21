# Gera LISTA-DE-CENAS.md a partir da linha do tempo (os tempos batem com o vídeo).
import json, re, os
AQUI = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(AQUI, 'linha_do_tempo.json')))
TX = {f['id']: f for f in json.load(open(os.path.join(AQUI, '..', 'vozes', 'falas.json')))}
m = T['m']
def mmss(s): return f"{int(s // 60)}:{s % 60:05.2f}"
NOMES = {'mercado': 'ATO 0 — Mercado (montagem, tarde)', 'ponto': 'ATO 0 — Ponto de ônibus (entardecer)', 'feira_longe': 'ATO 0 — Feira de longe (noite)',
 'celular': 'ATO 0 — O celular (mensagem sem resposta, áudio do Rafa)', 'feira': 'ATO 1 — A feira: o pedido, "Caio?" e título',
 'parque': 'ATO 1B — O parque: o dia em que parece dar certo', 'quarto': 'ATO 1C — Quarto (mensagens, a pulseira aperta no escuro)',
 'padaria': 'ATO 1C — Padaria ("sem gelo", ela não pisca)', 'bar': 'ATO 2 — O bar', 'calcada': 'ATO 2B — Calçada: o Rafa ao vivo',
 'rua': 'ATO 3 — Rua (mensagens chegando)', 'metro': 'ATO 3 — Metrô (o reflexo, ela ao lado)', 'escada': 'ATO 3 — Escada (ligação cai, localização dela)',
 'feira_noite': 'ATO 3B — A feira fechando: tentar desfazer', 'elevador': 'ATO 4 — Portaria e elevador', 'corredor': 'ATO 5 — Corredor: a escolha, congela, cartela'}
BATIDAS = {'onibus': 'ônibus passa e tapa a vista', 'digita1': 'digita "você vem sábado?"', 'apaga1': 'apaga', 'digita2': 'digita "oi"', 'apaga2': 'apaga de novo',
 'audio_rafa': 'chega o áudio do Rafa', 'giro_senhora': 'giro rápido até a senhora', 'giro_volta': 'giro de volta pra Marina', 'amarra': 'amarra a pulseira',
 'silencio_ini': 'a feira fica muda, luzes tremem', 'silencio_fim': 'luzes voltam', 'para_de_rir': 'Marina e as amigas param de rir', 'vira': 'Marina vira pra câmera (dolly até o rosto)',
 'close': 'close no rosto', 'pisca': 'ela pisca uma vez', 'obedece': 'modo obediência + sting', 'titulo': 'ECOS DO ALÉM (título)',
 'pega_mao': 'close: ela pega a mão dele, a pulseira', 'trilha': 'entra a trilha bonita', 'banco': 'sentados no banco', 'encosta': 'ela encosta a cabeça no ombro',
 'trilha_corta': 'a trilha corta; ela não pisca', 'msgs': 'mensagens chegando sem parar', 'responde': 'ele responde "boa noite ❤"', 'apaga_luz': 'apaga a luz',
 'aperta': 'a pulseira aperta sozinha (sting)', 'acende_luz': 'acende a luz: nada', 'vira_porta': 'giro até a porta: Marina com dois cafés',
 'escorrega': 'o sorriso escorrega pra obediência por meio segundo', 'vibra_rafa': 'celular vibra: RAFA ligando', 'atende': 'atende', 'pega_celular': 'a mão dela pega o celular e desliga',
 'garcom': 'garçom passa (corte: ela aparece mais perto)', 'pulsos': 'close nos pulsos', 'pulso_dela': 'o fio vermelho no pulso dela (sting)',
 'arregala': 'silêncio: os olhos dela arregalam (sting)', 'recua': 'Rafa recua', 'rafa_sai': 'Rafa vai embora olhando pra trás', 'senta': 'senta', 'reflexo': 'o reflexo dela na janela',
 'vira_lado': 'giro: ela sentada colada nele', 'vagao_olha': 'o vagão inteiro olha', 'caiu': 'a ligação cai', 'mapa': 'localização dela chegando (sting)',
 'chega_senhora': 'chega na barraca da senhora', 'arranca': 'tenta arrancar a pulseira: ela aperta', 'levanta': 'olha pra frente: Marina acenando no fim da rua',
 'botao': 'aperta o botão várias vezes', 'aperta2': 'aperta de novo', 'olha_tras': 'olha pra trás: portaria vazia', 'abre': 'a porta abre: ela dentro',
 'respiro': 'respiro de 3 s dentro do elevador', 'inclina': 'ela inclina a cabeça', 'apaga': 'a luz apaga 2 s', 'acende': 'volta: ela mais perto (sting)',
 'apita': 'apita no andar dele; ninguém sai', 'respiro_mae': 'MÃE ligando na mão dela; 4 s só vibrando', 'palma': 'a mão dela, palma pra cima; chave, mão, celular',
 'congela': 'congela no sorriso', 'preto': 'corte pra preto', 'cartela': 'cartela: PORTA ou MÃE'}
out = [f"# ECOS DO ALÉM — Ep.01 \"Pedi pra ela me amar. Ela obedeceu.\" — lista de cenas\n",
       f"Duração total: **{mmss(T['duracao'])}** ({T['duracao']:.1f} s) · 16:9 1920×1080 · 24 fps · som -14 LUFS, pico -1 dBTP\n",
       "Gerado de `episodio/linha_do_tempo.json`: os tempos batem com o vídeo final.\n"]
for c in T['cenas']:
    out.append(f"\n## {mmss(c['ini'])}–{mmss(c['fim'])} · {NOMES.get(c['nome'], c['nome'])}\n")
    itens = []
    for k, v in m.items():
        if k in BATIDAS and c['ini'] <= v < c['fim']: itens.append((v, f"*{BATIDAS[k]}*"))
    for f in T['falas']:
        if c['ini'] <= f['ini'] < c['fim']:
            txt = re.sub(r'\[.*?\]\s*', '', TX[f['id']]['texto'])
            quem = f['quem'].upper() + (' (pensando)' if f.get('tipo') == 'pensa' else ' (celular)' if f.get('tipo') == 'celular' else '')
            itens.append((f['ini'], f"**{quem}:** {txt}"))
    for v, s in sorted(itens): out.append(f"- `{mmss(v)}` {s}")
cut = lambda a, b: f"{mmss(a)}–{mmss(b)} ({b - a:.1f} s)"
F = {f['id']: f for f in T['falas']}
cor = next(c for c in T['cenas'] if c['nome'] == 'corredor')
out += ["\n## Cortes verticais (9:16, 1080×1920)\n",
        f"- **Hook** (`curto_hook.mp4`): {cut(m['audio_rafa'] - 0.3, m['titulo'] + 2.4)}: áudio do Rafa, \"Hoje eu falo\", o pedido, \"Caio?\" e o título.",
        f"- **Escolha** (`curto_escolha.mp4`): {cut(cor['ini'], T['duracao'])}: o ato 5 inteiro, até a cartela PORTA ou MÃE.",
        f"- **Regras** (`curto_regras.mp4`): {cut(m['giro_senhora'] - 0.4, F['04']['fim'] + 0.6)} + {cut(F['n35']['ini'] - 0.6, F['n37']['fim'] + 0.8)}: as duas falas da senhora sobre a pulseira."]
open(os.path.join(AQUI, 'LISTA-DE-CENAS.md'), 'w').write('\n'.join(out) + '\n')
print('ok')
