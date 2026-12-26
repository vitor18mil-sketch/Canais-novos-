# Pisadeira — projeto editável

- `vozes.py`: gera a narração (precisa da chave da ElevenLabs no ambiente). `legendas.py`: monta a legenda no tempo da voz.
- `arte/kit.js`: personagens, cenário e luz. `cenas.js`: os 23 planos, na ordem. `pisadeira.html`: abre tudo (usar com `?v`).
- `node gravar.js --folha saida.jpg 5 1.2 4.6`: quadros de conferência. `node gravar.js --video imagem.mp4 4`: grava. Um 5º argumento (`3,4`) regrava só esses blocos de 3 s.
- `python3 som.py som.wav`: mixagem. `node capa.js capa.png`: capa.
- Juntar: `ffmpeg -i imagem.mp4 -i som.wav -c:v copy -c:a aac -b:a 256k video.mp4`
- O motor de desenho e parte dos sons vêm da pasta `ecos-dentro-do-filme/ep02-se-eu-fizesse-barulho`.
