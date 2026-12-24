# Projeto editável do Ep.02

- `arte/`: motor de desenho (`base.js`), mãos (`maos.js` é a versão atual), Lia, monstro (`monstro.js`), noite e quintal (`noite.js`), janelas (`janelas.js`) e cenários.
- `episodio/`: as cenas (`ato1.js` a `ato4.js`; `campos.js` e `refeitas.js` trocam as cenas refeitas na v2), a ordem delas (`linha.js`), os curtos (`curtos.js`), o som (`som.py`, `som_curtos.py`), a trilha de tensão (`trilha.py`), as falas (`vozes/`) e a legenda (`legenda.py`).
- `sons/`: gravações reais CC0. Origem de cada uma em `FICHA-DE-LICENCAS.md`.
- `thumbnail/`: capas prontas e o código delas.

## Refazer tudo (na pasta do projeto, com Node + Playwright, Python + numpy e ffmpeg)
```
node episodio/gravar_tudo.js SAIDA/planos          # episódio, ~30 min
python3 episodio/som.py SAIDA                      # gera SAIDA/ep.wav
episodio/montar.sh SAIDA/planos SAIDA/ep.wav SAIDA/episodio.mp4
node episodio/gravar_tudo.js SAIDA/c1 --curto 1    # curtos: 1 (gancho), 2 (regras), 3 (água e sino)
python3 episodio/som_curtos.py SAIDA               # depois do som.py
node episodio/legendas_curtos.js 1 curto1.mp4 curto1_legendado.mp4   # legenda pequena dos curtos (1, 2 ou 3), por cima do vídeo montado
python3 episodio/legenda.py                        # arquivo .srt
node thumbnail/gerar.js                            # capas
```
Para mudar só um plano: `--so 68.2,74` regrava os planos que começam nesses segundos.

## Pistas separadas (só no pacote .zip)
- `pistas/voz.flac`: narração e grito, já na posição certa do episódio.
- `pistas/trilha.flac`: a trilha de tensão sozinha.
- `pistas/ambiente_e_efeitos.flac`: ambiente e efeitos. Todas estão 5,4 dB mais baixas para não estourar, começam em 0:00 e têm 8:52: é só alinhar no editor.
- `pistas/planos.csv`: início e duração de cada um dos 103 planos do episódio.
