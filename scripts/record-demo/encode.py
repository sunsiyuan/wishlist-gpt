import json, sys, subprocess, os
d = sys.argv[1]; out = sys.argv[2]; cap = float(os.environ.get("CAP", "2.0"))
fr = json.load(open(f"{d}/frames.json"))
lines = []
for i, f in enumerate(fr):
    dur = (fr[i+1]["t"] - f["t"]) if i + 1 < len(fr) else 3.0
    lines += [f"file '{f['f']}'", f"duration {min(max(dur, 0.01), cap):.3f}"]
lines.append(f"file '{fr[-1]['f']}'")
open(f"{d}/concat.txt", "w").write("\n".join(lines) + "\n")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{d}/concat.txt",
  "-vf", "scale=1920:-2:flags=lanczos,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "24", "-preset", "slow",
  "-movflags", "+faststart", out], check=True)
print(out)
