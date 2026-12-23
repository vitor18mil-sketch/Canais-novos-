#!/bin/bash
# fotos.sh saida.png colunas t1 t2 ...  (4 navegadores em paralelo -> mosaico)
cd "$(dirname "$0")/.."; D=/tmp/claude-0/s/330628889851/scratchpad/fotos$FX; mkdir -p $D; rm -f $D/f_*.png; O=$1; C=$2; shift 2; for i in 0 1 2 3; do L=""; n=0; for t in "$@"; do [ $((n%4)) = $i ] && L="$L $t"; n=$((n+1)); done; [ -n "$L" ] && node teste/gravar.js --pagina episodio/episodio.html --dir $D --fotos $L & done | grep ERRO; wait
n=0; for t in "$@"; do cp $D/f_$t.png $D/m_$(printf %03d $n).png; n=$((n+1)); done; ffmpeg -v error -y -i $D/m_%03d.png -vf "scale=${LG:-960}:-1,tile=${C}x$(((n+C-1)/C))" -frames:v 1 $O; rm $D/m_*.png
