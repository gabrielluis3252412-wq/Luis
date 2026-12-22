// Reprojeta as chaves (cor + profundidade) para uma camera nova: movimento de camera 3D de verdade.
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef struct { float p[3], r[3], u[3], w[3], f, cx, cy; } Cam;   // f,cx,cy em pixels
static float *zb = 0; static int zn = 0;
void quadro(int nk, const uint8_t **img, const float **dep, const Cam *K, const float *peso, int kw, int kh,
            const Cam *C, int W, int H, float planoY, uint8_t *bg, uint8_t *fg, float *zout) {
  float zoom = C->f / K[0].f; int step = 1;
  float ds = 1.0f; int DW = (int)(W / ds), DH = (int)(H / ds);
  if (zn < DW * DH) { free(zb); zb = malloc(sizeof(float) * DW * DH); zn = DW * DH; }
  for (int i = 0; i < DW * DH; i++) zb[i] = 1e9f;
  for (int k = 0; k < nk; k++) {
    if (peso[k] < 1e-3f) continue;
    const Cam *q = &K[k]; const float *D = dep[k];
    float dx = q->p[0] - C->p[0], dy = q->p[1] - C->p[1], dz = q->p[2] - C->p[2];
    float t[3] = { dx*C->r[0]+dy*C->r[1]+dz*C->r[2], dx*C->u[0]+dy*C->u[1]+dz*C->u[2], dx*C->w[0]+dy*C->w[1]+dz*C->w[2] };
    float m[9]; const float *ax[3] = { q->r, q->u, q->w }; const float *bx[3] = { C->r, C->u, C->w };
    for (int a = 0; a < 3; a++) for (int b = 0; b < 3; b++) m[a*3+b] = bx[a][0]*ax[b][0]+bx[a][1]*ax[b][1]+bx[a][2]*ax[b][2];
    for (int y = 0; y < kh; y += step) for (int x = 0; x < kw; x += step) {
      float z = fabsf(D[y*kw+x]); float X = (x+.5f-q->cx)/q->f*z, Y = -(y+.5f-q->cy)/q->f*z;
      float cz = m[6]*X+m[7]*Y+m[8]*z+t[2]; if (cz < .05f) continue;
      float px = (C->cx+C->f*(m[0]*X+m[1]*Y+m[2]*z+t[0])/cz)/ds, py = (C->cy-C->f*(m[3]*X+m[4]*Y+m[5]*z+t[1])/cz)/ds;
      float h = .5f*C->f/q->f*step*z/cz/ds; if (h < .5f) h = .5f; if (h > 6) h = 6;
      int x0 = (int)ceilf(px-h-.5f), x1 = (int)floorf(px+h-.5f), y0 = (int)ceilf(py-h-.5f), y1 = (int)floorf(py+h-.5f);
      if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 >= DW) x1 = DW-1; if (y1 >= DH) y1 = DH-1;
      for (int j = y0; j <= y1; j++) for (int i = x0; i <= x1; i++) { float *o = &zb[j*DW+i]; if (cz < *o) *o = cz; }
    }
  }
  // buracos: pega o vizinho mais distante da linha
  for (int j = 0; j < DH; j++) { float *L = zb+j*DW; int i = 0; while (i < DW) { if (L[i] < 1e8f) { i++; continue; } int a = i; while (i < DW && L[i] > 1e8f) i++;
      float l = a > 0 ? L[a-1] : -1, r = i < DW ? L[i] : -1; float v = l > r ? l : r; if (v < 0) v = 60; for (int q = a; q < i; q++) L[q] = v; } }
  float A[4][3], B[4][9];
  for (int k = 0; k < nk; k++) { const Cam *q = &K[k]; float d[3] = { C->p[0]-q->p[0], C->p[1]-q->p[1], C->p[2]-q->p[2] }; const float *bx[3] = { q->r, q->u, q->w }, *ax[3] = { C->r, C->u, C->w };
    for (int a = 0; a < 3; a++) { A[k][a] = d[0]*bx[a][0]+d[1]*bx[a][1]+d[2]*bx[a][2]; for (int b = 0; b < 3; b++) B[k][a*3+b] = bx[a][0]*ax[b][0]+bx[a][1]*ax[b][1]+bx[a][2]*ax[b][2]; } }
  for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
    float nx = (x+.5f-C->cx)/C->f, ny = -(y+.5f-C->cy)/C->f;
    float gx = (x+.5f)/ds-.5f, gy = (y+.5f)/ds-.5f; int ix = (int)gx, iy = (int)gy; if (ix < 0) ix = 0; if (iy < 0) iy = 0; if (ix > DW-2) ix = DW-2; if (iy > DH-2) iy = DH-2;
    float fx = gx-ix, fy = gy-iy; const float *o = &zb[iy*DW+ix]; float a = o[0], b = o[1], c = o[DW], d = o[DW+1];
    float mn = fminf(fminf(a,b),fminf(c,d)), mx = fmaxf(fmaxf(a,b),fmaxf(c,d)), z;
    if (mx < mn*1.03f) z = 1/((1-fy)*((1-fx)/a+fx/b)+fy*((1-fx)/c+fx/d)); else z = fy < .5f ? (fx < .5f ? a : b) : (fx < .5f ? c : d);
    float X = nx*z, Y = ny*z, s[3] = {0,0,0}, sw = 0;
    for (int k = 0; k < nk; k++) {
      if (peso[k] < 1e-3f) continue; const Cam *q = &K[k]; const float *m = B[k];
      float kz = m[6]*X+m[7]*Y+m[8]*z+A[k][2]; if (kz < .05f) continue;
      float u = q->cx+q->f*(m[0]*X+m[1]*Y+m[2]*z+A[k][0])/kz-.5f, v = q->cy-q->f*(m[3]*X+m[4]*Y+m[5]*z+A[k][1])/kz-.5f;
      float fora = 1; if (u < 0 || v < 0 || u > kw-1.01f || v > kh-1.01f) { fora = 1e-3f; u = fminf(fmaxf(u,0),kw-1.01f); v = fminf(fmaxf(v,0),kh-1.01f); }
      int ui = (int)u, vi = (int)v; float uf = u-ui, vf = v-vi; int at = vi*kw+ui;
      float dz = dep[k][(int)(v+.5f)*kw+(int)(u+.5f)]; float suja = dz < 0 ? .02f : 1; dz = fabsf(dz); float e = (kz-dz)/dz; float vis = fabsf(e) < .025f ? 1 : fabsf(e) < .06f ? .15f : .002f;
      float w = peso[k]*vis*fora*suja; const uint8_t *I = img[k]+at*3, *J = I+kw*3;
      for (int c2 = 0; c2 < 3; c2++) s[c2] += w*((1-vf)*((1-uf)*I[c2]+uf*I[c2+3])+vf*((1-uf)*J[c2]+uf*J[c2+3]));
      sw += w;
    }
    uint8_t *P = bg+(y*(size_t)W+x)*4; if (sw < 1e-9f) sw = 1; for (int c2 = 0; c2 < 3; c2++) P[c2] = (uint8_t)(s[c2]/sw+.5f); P[3] = 255;
    if (planoY > -900) { float dyw = C->r[1]*nx+C->u[1]*ny+C->w[1]; float t = dyw > 1e-4f ? (planoY-C->p[1])/dyw : 1e9f; zout[y*(size_t)W+x] = z < t-.01f ? 1 : 0; }
  }
  // suaviza so as silhuetas (antisserrilhado)
  { static uint8_t *tmp = 0; static int tn = 0; if (tn < W*H*4) { free(tmp); tmp = malloc(W*(size_t)H*4); tn = W*H*4; } memcpy(tmp, bg, W*(size_t)H*4);
    for (int y = 1; y < H-1; y++) for (int x = 1; x < W-1; x++) { const float *o = &zb[y*DW+x]; float c = *o, a = fminf(fminf(o[-1],o[1]),fminf(o[-DW],o[DW])), b = fmaxf(fmaxf(o[-1],o[1]),fmaxf(o[-DW],o[DW])); if (a > c*.97f && b < c*1.03f) continue;
      const uint8_t *q = tmp+(y*(size_t)W+x)*4; int L = W*4; for (int k = 0; k < 3; k++) bg[(y*(size_t)W+x)*4+k] = (q[k]*4+2*(q[k-4]+q[k+4]+q[k-L]+q[k+L])+q[k-4-L]+q[k+4-L]+q[k-4+L]+q[k+4+L]+8)/16; } }
  if (planoY > -900) for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
    int x0 = x ? x-1 : 0, x1 = x < W-1 ? x+1 : x, y0 = y ? y-1 : 0, y1 = y < H-1 ? y+1 : y; const float *a = zout+y0*(size_t)W, *b = zout+y*(size_t)W, *c = zout+y1*(size_t)W;
    float m = (a[x0]+a[x]+a[x1]+b[x0]+b[x]*2+b[x1]+c[x0]+c[x]+c[x1])/10; size_t i = (y*(size_t)W+x)*4; fg[i] = bg[i]; fg[i+1] = bg[i+1]; fg[i+2] = bg[i+2]; fg[i+3] = (uint8_t)(m*255);
  }
}
