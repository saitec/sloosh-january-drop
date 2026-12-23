#!/bin/bash
# v3: Discover films (full, loop, wide hero loop, poster) and a 12 frame strip for every film on the site.
cd /Users/saitec/Claude/sloosh-front; M=site/media
vid(){ k=$1; ss=$2; [ -f $M/$k.mp4 ] || ffmpeg -nostdin -v error -y -i raw3/$k.mp4 -vf "scale='if(gt(iw,ih),1120,640)':-2" -c:v libx264 -preset slow -crf 29 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 80k $M/$k.mp4
 [ -f $M/$k-loop.mp4 ] || ffmpeg -nostdin -v error -y -ss $ss -i raw3/$k.mp4 -t 5 -an -vf "scale='if(gt(iw,ih),720,480)':-2,fps=24" -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart $M/$k-loop.mp4
 [ -f $M/$k.webp ] || ffmpeg -nostdin -v error -y -ss $ss -i raw3/$k.mp4 -frames:v 1 -vf "scale='min(1280,iw)':-2" -quality 78 $M/$k.webp; }
hero(){ [ -f $M/$1-hero.mp4 ] || ffmpeg -nostdin -v error -y -ss $2 -i raw3/$1.mp4 -t 7 -an -vf "scale=1280:-2,fps=24" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart $M/$1-hero.mp4; }
strip(){ d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $M/$1.mp4); [ -f $M/$1-strip.webp ] || ffmpeg -nostdin -v error -y -i $M/$1.mp4 -vf "fps=12/$d,scale=-2:120,tile=12x1" -frames:v 1 -quality 62 $M/$1-strip.webp; }
vid chase 1 & vid granny 4 & vid jazz 4 & vid keeper 6 & wait
vid lamp 13 & vid montage 9 & vid news 7 & vid noodle 0 & wait
vid parkour 4 & vid pool 9 & vid portal 11 & vid puppets 3 & wait
vid race 13 & vid ringsand 8 & vid lisbon 0 & vid metro 0 & wait
hero portal 9.5 & hero montage 12 & hero lamp 14 & hero race 13 & wait
for f in $M/*.mp4; do k=$(basename $f .mp4); case $k in *-loop|*-hero) ;; *) strip $k;; esac; done
for f in $M/*.mp4; do k=$(basename $f .mp4); case $k in *-loop|*-hero) ;; *) c=$(ffmpeg -nostdin -i $f -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 | tr '\n' ' '); echo "$k $(ffprobe -v error -select_streams v -show_entries stream=width,height,duration -of csv=p=0 $f) | $c";; esac; done > tools/films.txt
echo done
