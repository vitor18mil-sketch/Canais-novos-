#!/bin/bash
# Junta o vídeo vertical de cada curto com o trecho do som final, normalizado para -14 LUFS / pico -1 dBTP.
set -e
cd "$(dirname "$0")"
S=som_final.wav; O=..
norm() { # $1 entrada wav  $2 saída wav
  m=$(ffmpeg -hide_banner -i "$1" -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g() { echo "$m" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
  ffmpeg -v error -y -i "$1" -af "loudnorm=I=-14:TP=-2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.76:level=false" -ar 48000 "$2"
}
corta() { ffmpeg -v error -y -ss "$2" -t "$3" -i $S -af "afade=t=in:d=0.04,afade=t=out:st=$(python3 -c "print(max(0,$3-0.3))"):d=0.3" "$1"; }
junta() { ffmpeg -v error -y -i "$1" -i "$2" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest "$3"; }
# hook
corta partes/a_hook.wav 44.341 50.140; norm partes/a_hook.wav partes/n_hook.wav; junta partes/v_hook.mp4 partes/n_hook.wav $O/ECOS_Ep01_curto_hook.mp4
# escolha
corta partes/a_escolha.wav 427.411 39.517; norm partes/a_escolha.wav partes/n_escolha.wav; junta partes/v_escolha.mp4 partes/n_escolha.wav $O/ECOS_Ep01_curto_escolha.mp4
# regras: dois trechos da senhora
corta partes/a_rA.wav 59.378 18.701; corta partes/a_rB.wav 343.25 23.116
ffmpeg -v error -y -i partes/a_rA.wav -i partes/a_rB.wav -filter_complex "[0][1]concat=n=2:v=0:a=1" partes/a_regras.wav
norm partes/a_regras.wav partes/n_regras.wav
printf "file 'v_regrasA.mp4'\nfile 'v_regrasB.mp4'\n" > partes/lista_regras.txt
ffmpeg -v error -y -f concat -safe 0 -i partes/lista_regras.txt -c copy partes/v_regras.mp4
junta partes/v_regras.mp4 partes/n_regras.wav $O/ECOS_Ep01_curto_regras.mp4
for f in $O/ECOS_Ep01_curto_*.mp4; do
  echo "$(basename $f): $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f) s, $(ffmpeg -hide_banner -i $f -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E 'I:|Peak' | tr -s ' ' | tr '\n' ' ')"
done
