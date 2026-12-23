#!/bin/bash
# Encodes the feed pieces: full film with sound, a silent loop, a poster and a small still.
cd /Users/saitec/Claude/sloosh-front; M=site/media
vid(){ k=$1; ss=$2; [ -f $M/$k.mp4 ] && return; ffmpeg -nostdin -v error -y -i raw2/$k.mp4 -vf "scale='if(gt(iw,ih),min(1080,iw),min(640,iw))':-2" -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 80k $M/$k.mp4
 ffmpeg -nostdin -v error -y -ss $ss -i raw2/$k.mp4 -t 5 -an -vf "scale='if(gt(iw,ih),min(720,iw),min(480,iw))':-2,fps=24" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart $M/$k-loop.mp4
 ffmpeg -nostdin -v error -y -ss $ss -i raw2/$k.mp4 -frames:v 1 -vf "scale='min(960,iw)':-2" -quality 78 $M/$k.webp; }
img(){ f=$(ls raw2/$1.*); [ -f $M/$1.webp ] && return; ffmpeg -nostdin -v error -y -i $f -frames:v 1 -vf "scale='if(gt(iw,ih),1600,1100)':-2" -quality 80 $M/$1.webp; ffmpeg -nostdin -v error -y -i $f -frames:v 1 -vf "scale='if(gt(iw,ih),800,560)':-2" -quality 74 $M/$1-s.webp; }
vid m72 1.5 & vid m39 3 & vid m22 2 & vid m4 1 & wait
vid anime 2 & vid moto 2 & vid staff 4 & vid actor 6 & wait
vid serum 0 & vid h7 0 & wait
for k in park library family dish street kurta ginger balm teal; do img $k & done; wait
