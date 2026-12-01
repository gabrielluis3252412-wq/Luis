# tira a camada de luz uniforme (alpha baixo) do render e reescala as bordas: <entrada.raw.png> <saida.png>
import sys, subprocess, numpy as np
src, dst = sys.argv[1], sys.argv[2]
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True).stdout
a = np.frombuffer(r, np.uint8).reshape(1440, 2560, 4).copy()
al = a[..., 3].astype(np.float32)
a[..., 3] = (np.clip((al - 40) / (255 - 40), 0, 1) * 255).astype(np.uint8)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '2560x1440', '-i', '-', dst], input=a.tobytes(), check=True)
