#!/bin/sh
# Run from the project root. Check the new H.264 clips before copying them to docs/.
set -eu
out="${1:-encoded}"
mkdir -p "$out"
encode() {
    ffmpeg -nostdin -loglevel error -n -ss "$2" -i "assets/originals/$1" -t "$3" -an \
        -vf "scale='min(900,iw)':-2,setsar=1" -c:v libx264 -threads 3 -preset fast \
        -crf "$5" -pix_fmt yuv420p -movflags +faststart "$out/$4.mp4"
}
encode Paramecium_bursaria.ogv 2 20 par 21
encode Euglena_metaboly_and_swimming_movement.ogv 12 21 eug 20
encode Collective-Motion-of-Spherical-Bacteria-pone.0083760.s003.ogv 0 9.52 bac 23
encode Cytoplasmic_streaming.webm 6 24 onion 20
