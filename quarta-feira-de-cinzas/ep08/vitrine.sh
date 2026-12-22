#!/bin/bash
# bash ep08/vitrine.sh <saida.jpg> "<so=...>" "<cam=...>" [cols] [extra]   (monta uma folha com todas as câmeras)
cd "$(dirname "$0")/.."; T=$(mktemp -d); N=$(($(echo "$3" | tr -cd ';' | wc -c)+1)); L=$(seq -s, 0 $((N-1))); C=${4:-2}
Q4="res=${R:-720}&so=$2&cam=$3&$5" node engine3d/v4/quadros.mjs /ep08/vitrine.js "$T" $L; montage "$T"/f*.jpg -tile ${C}x -geometry 960x540+4+4 "$1" 2>/dev/null || ffmpeg -v error -y -pattern_type glob -i "$T/f*.jpg" -vf "scale=960:-1,tile=${C}x$(((N+C-1)/C))" -frames:v 1 "$1"
