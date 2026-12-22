"""Servidor de quadros: le uma linha JSON por quadro no stdin e devolve RGBA (e recorte do 1o plano) no stdout."""
import sys, os, json, ctypes, subprocess, math, numpy as np, cv2
cv2.setNumThreads(1)
D = os.path.dirname(os.path.abspath(__file__)); so = os.path.join(D, 'libdistorce.so'); c = os.path.join(D, 'distorce.c')
if not os.path.exists(so) or os.path.getmtime(so) < os.path.getmtime(c): subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', c, '-o', so+str(os.getpid()), '-lm'], check=True); os.replace(so+str(os.getpid()), so)
lib = ctypes.CDLL(so); F = ctypes.c_float
class Cam(ctypes.Structure): _fields_ = [('p', F*3), ('r', F*3), ('u', F*3), ('w', F*3), ('f', F), ('cx', F), ('cy', F)]
def mk(pos, alvo, f, cx, cy):
    p = np.array(pos, float); w = np.array(alvo, float)-p; w /= np.linalg.norm(w); r = np.cross(w, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, w)
    return Cam((F*3)(*p), (F*3)(*r), (F*3)(*u), (F*3)(*w), f, cx, cy)
def servidor(pasta, W, H, inp, out):
    views, cache, ordem = {}, {}, []
    bg = np.zeros((H, W, 4), np.uint8); fg = np.zeros((H, W, 4), np.uint8); zo = np.zeros((H, W), np.float32)
    def chave(v, k):
        if (v, k) not in cache:
            im = cv2.cvtColor(cv2.imread(f'{pasta}/{v}_{k}.jpg'), cv2.COLOR_BGR2RGB); z = np.load(f'{pasta}/{v}_{k}.npy').astype(np.float32); mz = cv2.erode(z, np.ones((7, 7), np.uint8)); z = np.where(mz < z*.988, -z, z).astype(np.float32); cache[v, k] = (im, np.ascontiguousarray(z)); ordem.append((v, k))
            while len(ordem) > 4: cache.pop(ordem.pop(0))
        elif ordem[-1] != (v, k): ordem.remove((v, k)); ordem.append((v, k))
        return cache[v, k]
    for line in inp:
        q = json.loads(line); v = q['v']
        if v not in views: views[v] = json.load(open(f'{pasta}/{v}.json'))
        J = views[v]; ks = J['keys']; us = [k['u'] for k in ks]; u = min(max(q['u'], us[0]), us[-1]); i = max(j for j in range(len(us)-1) if us[j] <= u or j == 0); t = (u-us[i])/(us[i+1]-us[i])
        ids = [i, i+1]; dat = [chave(v, k) for k in ids]; kf = J['f']*J['w']
        KC = (Cam*2)(*[mk(ks[k]['pos'], ks[k]['alvo'], kf, J['w']/2, J['h']/2) for k in ids])
        im = (ctypes.c_void_p*2)(*[d[0].ctypes.data for d in dat]); de = (ctypes.c_void_p*2)(*[d[1].ctypes.data for d in dat])
        C = mk(q['pos'], q['alvo'], q['f']*W, W/2+q.get('cx', 0)*W, H/2+q.get('cy', 0)*W); pl = q.get('plano')
        lib.quadro(2, im, de, KC, (F*2)(max(1-t, .02), max(t, .02)), J['w'], J['h'], ctypes.byref(C), W, H, F(-999 if pl is None else pl), bg.ctypes.data_as(ctypes.c_void_p), fg.ctypes.data_as(ctypes.c_void_p), zo.ctypes.data_as(ctypes.c_void_p))
        B = bg; bl = q.get('blur', 0)*W/2560
        if bl > .6:
            s = 4 if bl > 6 else 2; B = cv2.resize(cv2.GaussianBlur(cv2.resize(bg, (W//s, H//s), interpolation=cv2.INTER_AREA), (0, 0), bl/s), (W, H), interpolation=cv2.INTER_LINEAR)
        out.write(memoryview(B).cast('B')); 
        if pl is not None: out.write(memoryview(fg).cast('B'))
        out.flush()
if __name__ == '__main__': servidor(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.stdin, sys.stdout.buffer)
