#!/bin/bash
# renderiza vistas + rostos + visuais (v4) dos 17 personagens do final: bash ep08/fichas_v4.sh [ids]
cd "$(dirname "$0")/.."; O=ep08/fichas/v4; mkdir -p $O; SO=${SO:-vistas rostos visuais}; L=${@:-toninho mari baltazar helena kaique valdo brutus jairzao kenji bia vo tiao cida neide leo rose jussara}
# id: modelo principal | altura | fundo | rostos | visuais do episódio (modelo:rosto:giro) | extra
declare -A VF=([kaique]=feliz [valdo]=triste [baltazar]=decidido [mari]=ternura [neide]=bravo [jussara]=ironia [cida]=ternura [helena]=ternura [rose]=ternura [brutus]=neutro [jairzao]=decidido)
dado() { case $1 in
 toninho) echo "toninhoNovo|1.72|ffe9bb|sorriso,ternura:toninhoFaixa,susto:toninhoRach,sorrisoTriste:toninhoFaixa,feliz|toninhoRach:preocupado:0.2,toninhoFaixa:decidido:0.2,toninhoNovo:sorriso:0.2|";;
 mari) echo "mari|1.76|5a3a6a|decidido,sorriso,ternura,sorrisoTriste,feliz|mari:ternura:0.2|";;
 baltazar) echo "baltazarLimpo|1.84|d6ecdf|decidido,grito:baltazar,ternura:baltazarCam,sorrisoTriste,feliz|baltazar:decidido:0.2,baltazarCam:ternura:0.2,baltazarLimpo:sorriso:0.2|";;
 helena) echo "helena|1.70|f8dfe9|preocupado,alivio,decidido:helenaLive,ternura:helenaLive,sorriso|helena:preocupado:0.2,helenaLive:ternura:0.2|";;
 kaique) echo "kaiqueAv|1.50|dcefd2|medo:kaique,decidido:kaique,riso:kaique,pranto:kaique,feliz|kaique:decidido:0.2,kaiqueCap:sorriso:0.2,kaiqueAv:feliz:0.2|";;
 valdo) echo "valdoFim|1.80|efe0c2|malicia:valdoMol,grito:valdoMol,susto:valdoMord,neutro:valdoZ,triste|valdoMol:malicia:0.2,valdoZ:neutro:0.2,valdoFim:triste:0.2|";;
 brutus) echo "brutus|1.98|e2dfe6|neutro,triste,pensativo,sorriso,alivio|brutus:pensativo:0.2,brutusOlho:sorriso:0.2|";;
 jairzao) echo "jairzao|1.82|ffdcd0|decidido,gritoBravo,cansado,triste,riso|jairzao:decidido:0.2,jairzaoSem:triste:0.2|";;
 kenji) echo "kenji|1.70|d9f0e3|preocupado,decidido,surpresa,alivio,sorriso|kenji:sorriso:0.2|";;
 bia) echo "biaBone|1.34|fdeeb5|cansado:biaOlh,triste:biaOlh,ternura:biaOlh,choro:biaOlh,sorriso|biaOlh:cansado:0.2,biaBone:ternura:0.2|";;
 vo) echo "vo|1.56|5a3a6a|sorriso,riso,decidido,ternura,feliz|vo:riso:0.2|";;
 tiao) echo "tiao|1.82|5a3a6a|sorriso,riso,decidido,ternura,feliz|tiao:sorriso:0.2|";;
 cida) echo "cida|1.72|fde2b4|decidido,ternura,triste,sorriso,riso|cida:ternura:0.2|";;
 neide) echo "neide|1.58|eadcf6|bravo,medo,pensativo,choro,feliz|neide:bravo:0.2|";;
 leo) echo "leo|1.80|d5e6f7|neutro:leoZ,confuso,surpresa,ternura,feliz|leoZ:neutro:0.2,leo:confuso:0.2|";;
 rose) echo "rose|1.74|fbe3cf|confuso,surpresa,choro,ternura,feliz|rose:confuso:0.2,roseNova:feliz:0.2|";;
 jussara) echo "jussara|1.76|ffd9cf|ironia,sorriso,surpresa,choro,riso|jussara:ironia:0.2|";;
esac; }
um() { Q4="res=1080&bg=$2&$3" node engine3d/v4/quadros.mjs /ep08/fichas_v4.js "$O/tmp-$1" 0 >/dev/null && mv "$O/tmp-$1/f00000.jpg" "$O/$1.jpg" && rmdir "$O/tmp-$1"; }
for c in $L; do IFS='|' read -r m h bg r v x <<< "$(dado $c)"; n=$(tr ',' '\n' <<< "$v" | wc -l)
  [[ $SO == *vistas* ]] && um "$c-vistas" $bg "modo=vistas&c=$m&h=$h&face=${VF[$c]:-sorriso}"; [[ $SO == *rostos* ]] && um "$c-rostos" $bg "modo=rostos&c=$m&h=$h&fov=17&dx=0.956&r=$r"; [ $n -gt 1 ] && [[ $SO == *visuais* ]] && um "$c-visuais" $bg "modo=fila&l=$v&h=1.95&sx=0.95"; echo "$c ok"; done
