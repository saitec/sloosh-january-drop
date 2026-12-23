#!/bin/bash
R=/Users/saitec/Claude/sloosh-front/raw; O=/Users/saitec/Claude/sloosh-front/site/media
for n in chalk clay coupe dancer ferry freeze fisheye popup rainy vhshorse vhsskate; do
  ffmpeg -nostdin -v error -y -i $R/$n.mp4 -vf "scale='min(960,iw)':-2" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart $O/$n.mp4
  ffmpeg -nostdin -v error -y -i $R/$n.mp4 -t 8 -vf "scale='if(gt(iw,ih),720,480)':-2,fps=24" -an -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart $O/$n-loop.mp4
done
grab(){ ffmpeg -nostdin -v error -y -ss $2 -i $R/$1.mp4 -frames:v 1 -vf "scale='min(960,iw)':-2" -c:v libwebp -quality 80 $O/$1.webp; }
grab chalk 0; grab clay 0; grab coupe 0; grab dancer 0; grab ferry 0; grab freeze 0; grab fisheye 0; grab popup 0; grab rainy 0; grab vhshorse 0; grab vhsskate 0
for n in burger ramen tacos paella biryani dimsum night1 night2 night3 horse orbit stairs trench1 photog1 alpine pixelfood ribbon rings sequin toy; do
  f=$(ls $R/$n.*); ffmpeg -nostdin -v error -y -i $f -vf "scale=1400:-2" -c:v libwebp -quality 82 $O/$n.webp
  ffmpeg -nostdin -v error -y -i $f -vf "scale=720:-2" -c:v libwebp -quality 78 $O/$n-s.webp
done
du -sh $O; ls -laS $O | head -30
