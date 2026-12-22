# Ep.01 — "Pedi pra ela me amar. Ela obedeceu." — como o episódio é feito

Tudo desenhado por código (Canvas 2D), com os personagens travados de `../../personagens/personagens.js`.

**Peças reutilizáveis para todos os episódios** (ficam fora da pasta do episódio):
- `../../cenario/cenario.js` — kit de cenário `K`: paredes com textura (tijolo, azulejo, madeira, papel de parede, reboco), chão (taco, piso, calçada, asfalto, grama, carpete), portas com batente/olho mágico/número/capacho, janelas, quadros, luminárias, arandelas, extintor, árvores que balançam, grama com flores, vasos, postes, bancos, lixeiras, prédios com loja e letreiro, carros, produtos com preço, gôndolas, caixotes, figurantes variados que respiram, sombra de contato, folhas e batentes desfocados em primeiro plano.
- `../../cenario/marca.js` — identidade do canal: logo ECOS DO ALÉM animado (a palavra ecoa, o "O" é um olho que abre e pisca, ondas de eco, interferência vermelha). `marcaEcos(k, x, y, escala, {subtitulo})` e `fundoMarca(k)`.

| Arquivo | O que é |
|---|---|
| `linha_do_tempo.py` | Encaixa as 70 falas (31 originais + 39 do roteiro expandido) e as batidas de cada cena. Gera `linha_do_tempo.js/.json` (tempos, palavras da legenda, boca por quadro). |
| `motor.js` | Câmera 2.5D, desfoque por camada, giro rápido, legenda palavra por palavra, telas do celular, figurantes no mesmo traço. |
| `cenas1.js` | Ato 0 (mercado, ponto, feira de longe, celular), Ato 1 (feira) e Ato 1B (parque). |
| `cenas2.js` | Ato 1C (quarto, padaria), Ato 2 (bar) e Ato 2B (calçada com o Rafa). |
| `cenas3.js` | Ato 3 (rua, metrô, escada), Ato 3B (feira fechando), Ato 4 (elevador) e Ato 5 (corredor, congela, cartela). |
| `episodio.html` | O episódio 16:9. Abrir no navegador toca em tempo real (`episodio.html#120` começa em 2:00). |
| `vertical.html` | Os cortes 9:16: recorta seguindo o centro de interesse e põe a legenda maior, em até duas linhas. |
| `gravar.js` | `node gravar.js --fotos 10 95` (fotos de conferência) · `node gravar.js --de 0 --ate 117 --saida partes/p0.mp4` (trecho) · `--vertical` para os curtos. |
| `mixar.py` | Mixagem: vozes niveladas, Rafa com filtro de telefone, ambiente por cena, efeitos nos marcadores, trilha do parque, drone, stings, ambiente que abaixa sozinho quando alguém fala. Normaliza para -14 LUFS / pico -1 dBTP. |
| `montar_curtos.sh` | Junta o vídeo vertical de cada curto com o trecho do som, normalizado de novo. |
| `lista_de_cenas.py` | Gera `LISTA-DE-CENAS.md` com os tempos reais. |
| `sons/` | Sons CC0 do Freesound, todos os ambientes conferidos por transcrição (sem fala em outra língua), e o toque original do celular da mãe (créditos em `sons/creditos.txt`). |

Para refazer tudo: `python3 linha_do_tempo.py`, gravar as 4 partes em paralelo (0–117, 117–234, 234–351, 351–fim), `python3 mixar.py`, juntar com `ffmpeg -f concat` + `som_final.wav`, gravar os curtos com `--vertical` e rodar `./montar_curtos.sh`.

Quatro processos em paralelo gravam o episódio inteiro (com o cenário detalhado leva mais tempo que a versão antiga).

O que mudou na revisão 2: ver `ALTERACOES-REV2.md`.
