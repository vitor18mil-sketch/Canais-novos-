#!/bin/bash
# montar.sh PASTA_DOS_PLANOS SOM.wav SAIDA.mp4  -> junta os planos, põe o som e confere
set -e; ls $1/s_*.mp4 | grep -v "\.tmp\." | sort | sed "s#.*/#file '#; s#\$#'#" > $1/lista.txt; ffmpeg -v error -y -f concat -safe 0 -i $1/lista.txt -i $2 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $3
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,duration,nb_frames -of csv=p=0 $3; ffmpeg -hide_banner -nostats -i $3 -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I|Peak|LRA):"
