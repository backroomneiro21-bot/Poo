#!/bin/bash
# foto rápida do estúdio: bash ep08/estudio.sh <saida.jpg> "<parametros>"
cd "$(dirname "$0")/.."; T=$(mktemp -d); Q4="res=${R:-1080}&$2" node engine3d/v4/quadros.mjs /ep08/fichas_v4.js "$T" 0 && mv "$T/f00000.jpg" "$1"
