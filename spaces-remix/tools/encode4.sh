#!/bin/bash
# v4: brand ad films from Sloosh's own showcase (raw4) and the technique films drawn in code (raw5).
cd /Users/saitec/Claude/sloosh-front; M=site/media
one(){ d=$1; k=$2; ss=$3; [ -f $d/$k.mp4 ] || return
 ffmpeg -nostdin -v error -y -i $d/$k.mp4 -vf "scale='if(gt(iw,ih),min(1120,iw),640)':-2" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 80k $M/$k.mp4
 if [ $d = raw5 ]; then t=20; s0=0; else t=5; s0=$ss; fi
 ffmpeg -nostdin -v error -y -ss $s0 -i $d/$k.mp4 -t $t -an -vf "scale='if(gt(iw,ih),720,480)':-2,fps=${4:-24}" -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -movflags +faststart $M/$k-loop.mp4
 ffmpeg -nostdin -v error -y -ss $ss -i $d/$k.mp4 -frames:v 1 -vf "scale='min(1120,iw)':-2" -quality 80 $M/$k.webp
 l=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $M/$k.mp4)
 ffmpeg -nostdin -v error -y -i $M/$k.mp4 -vf "fps=12/$l,scale=-2:120,tile=12x1" -frames:v 1 -quality 62 $M/$k-strip.webp; }
if [ "$1" = tech ]; then for a in type:4.6 dots:3 draw:4.6 cuts:1.1 wall:3.4 circle:0.6 loud:2.2; do one raw5 t-${a%:*} ${a#*:} 30 & done; wait
else for a in cans:0.4 dropper:0.6 before:3.5 lamb:0.6 pour:0.5 coal:9 collar:1.5 worn:9.8 band:0.3 silk:1.8 sapphire:2 bag1v:1.6 bag2v:2.5 bag3v:3.4; do one raw4 ${a%:*} ${a#*:}; done; fi
ls $M | wc -l; du -sh $M
