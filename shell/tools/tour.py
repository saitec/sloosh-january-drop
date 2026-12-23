"""Joins the cards and the clips into one silent tour. python tools/tour.py MEDIA CARDS"""
import os, subprocess, sys
M, C = (os.path.abspath(x) for x in sys.argv[1:3])
PARTS = [("card", 1, 2.2), ("clip", "opening", 0, 99), ("card", 2, 2.2), ("clip", "setup", 0, 9.6), ("card", 3, 2.2), ("clip", "setup", 9.6, 99), ("card", 4, 2.2), ("clip", "companies", 0, 99), ("clip", "bridge", 0, 99), ("card", 5, 2), ("clip", "review", 0, 99), ("card", 6, 2), ("clip", "listening", 0, 99), ("card", 7, 1.8), ("clip", "edit", 0, 99), ("card", 8, 3)]
args, f = [], []
for i, p in enumerate(PARTS):
    if p[0] == "card": args += ["-loop", "1", "-t", str(p[2]), "-i", f"{C}/card{p[1]}.png"]; pre = ""
    else: args += ["-i", f"{M}/{p[1]}.mp4"]; pre = f"trim={p[2]}:{p[3]},setpts=(PTS-STARTPTS)/1.12,"
    f.append(f"[{i}:v]{pre}fps=30,scale=1600:1000,setsar=1,format=yuv420p,settb=1/30[v{i}]")
f.append("".join(f"[v{i}]" for i in range(len(PARTS))) + f"concat=n={len(PARTS)}:v=1[o]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args, "-filter_complex", ";".join(f), "-map", "[o]", "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-movflags", "+faststart", f"{M}/tour.mp4"], check=True)
