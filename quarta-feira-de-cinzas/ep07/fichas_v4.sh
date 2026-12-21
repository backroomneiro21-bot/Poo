#!/bin/bash
# renderiza vistas + rostos (v4) dos 11 personagens: bash ep07/fichas_v4.sh <pasta_saida> [lista de ids]
cd "$(dirname "$0")/.."; O=${1:?pasta}; shift; L=${@:-toninhoCap mari baltazar helena kaique valdo brutus jairzao bia socorro kenji}
declare -A BG=([toninhoCap]=ffe9bb [mari]=dfe9f8 [baltazar]=d6ecdf [helena]=f8dfe9 [kaique]=dcefd2 [valdo]=efe0c2 [brutus]=e2dfe6 [jairzao]=ffdcd0 [bia]=fdeeb5 [socorro]=dbe7f5 [kenji]=d9f0e3)
declare -A H=([toninhoCap]=1.78 [mari]=1.76 [baltazar]=1.88 [helena]=1.70 [kaique]=1.52 [valdo]=1.80 [brutus]=2.0 [jairzao]=1.82 [bia]=1.32 [socorro]=1.62 [kenji]=1.72)
declare -A X=([kaique]='&lodo=1' [toninhoCap]='&ral=1')
for c in $L; do for m in vistas rostos; do
  Q4="res=1080&bg=${BG[$c]}&c=$c&modo=$m&h=${H[$c]}${X[$c]}" node engine3d/v4/quadros.mjs /ep07/fichas_v4.js "$O/$c-$m" 0 && mv "$O/$c-$m/f00000.jpg" "$O/$c-$m.jpg" && rmdir "$O/$c-$m"
done; done
