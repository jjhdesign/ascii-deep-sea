// ASCII Deep Sea — 고블린샤크 Blender 메시용 리그
// 뼈 대신 정점마다 저장된 부위 정보(goblin_shark_mesh.js 참고)로 움직임을 만든다.
//
// 사냥 동작(8초 주기) — 실제 고블린샤크의 "새총 턱":
//   ① 0.50~0.56  아래턱이 먼저 벌어짐
//   ② 0.54~0.60  위·아래 턱이 통째로 앞·아래로 순식간에 튀어나감(입 바닥 피부가 끌려 나오며 늘어남)
//   ③ 0.60~0.66  튀어나온 채로 턱을 콱 닫음(물기)
//   ④ 0.70~0.92  천천히 원래 자리로 접혀 들어감
// 몸: 절차적 모델 SH.goblinShark와 같은 느린 꼬리질(머리 고정, 꼬리로 갈수록 크게), 휜 기울기만큼 법선 회전.
// 메시 좌표: m 단위, y-up, +x가 주둥이 끝(x=1.5), z가 좌우(왼쪽이 -z).
(function (g) {
  const A = g.ASCII;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const XT = 1.5, LEN = 2.95, K = 4.6 / 2.95;             // 절차적 모델(전체 4.6 단위) → 메시(2.95m)
  const HX = 0.881, HUY = -0.085, HLY = -0.13;            // 턱 경첩(입꼬리): 위턱 / 아래턱
  const PROT = [0.2, -0.1];                               // 최대로 튀어나왔을 때 이동(앞, 아래) m
  const ROOT = { 3: [0.482, -0.13, -0.19], 4: [0.482, -0.13, 0.19] };

  // 사냥 동작 상태. 페이지가 다른 박자를 쓰고 싶으면 skinGoblin의 feed 인자로 덮어쓸 수 있음
  A.mesh.goblinFeed = t => {
    const ph = (t / 8) % 1;
    return { gape: sm(0.5, 0.56, ph) * (1 - sm(0.6, 0.66, ph)), prot: sm(0.54, 0.6, ph) * (1 - sm(0.7, 0.92, ph)) };
  };

  const rot = (x, y, cx, cy, c, s) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];

  A.mesh.skinGoblin = function (M, t, feed) {
    if (!M.part) {
      M.part = new Uint8Array(M.n); M.sp = new Float32Array(M.n); M.MT = new Uint8Array(M.n); M.AL = new Float32Array(M.n);
      for (let i = 0; i < M.n; i++) { M.part[i] = M.J[i * 4]; M.MT[i] = M.J[i * 4 + 1]; M.AL[i] = M.J[i * 4 + 2] / 200; M.sp[i] = M.Wt[i * 4]; }
    }
    const f = feed || A.mesh.goblinFeed(t), P = f.prot, G = f.gape;
    const dx = PROT[0] * P, dy = PROT[1] * P;
    const ua = -0.12 * P, uc = Math.cos(ua), us = Math.sin(ua);                 // 위턱: 살짝 아래로 젖혀짐
    const la = -0.62 * G - 0.1 * P, lc = Math.cos(la), ls = Math.sin(la);       // 아래턱: 벌어짐
    const wave = u => (0.1 * Math.sin(t * 1.6 - u * 4) * u * u) / K;
    const dwave = u => (0.1 * (Math.cos(t * 1.6 - u * 4) * -4 * u * u + Math.sin(t * 1.6 - u * 4) * 2 * u)) / K;
    const pf = 0.1 * Math.sin(t * 1.2);
    const { P: Pm, N, DP, DN, n, part, sp } = M;
    for (let i = 0; i < n; i++) {
      const x = Pm[i * 3], y = Pm[i * 3 + 1], z = Pm[i * 3 + 2], p = part[i], s = sp[i];
      let X = x, Y = y, Z = z, nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      if (p === 8 || p === 10) {                          // 위턱·윗니
        const r = rot(x, y, HX, HUY, uc, us); X = r[0] + dx; Y = r[1] + dy;
        const q = rot(nx, ny, 0, 0, uc, us); nx = q[0]; ny = q[1];
      } else if (p === 9 || p === 11) {                   // 아래턱·아랫니
        const r = rot(x, y, HX, HLY, lc, ls); X = r[0] + dx; Y = r[1] + dy;
        const q = rot(nx, ny, 0, 0, lc, ls); nx = q[0]; ny = q[1];
      } else if (p === 0 && s > 0) {                      // 입 바닥 피부: 턱을 따라 끌려 나옴
        X += dx * s * 0.85; Y += dy * s * 0.85 - 0.03 * G * s;
      } else if (p === 3 || p === 4) {                    // 가슴지느러미: 몸통 축으로 천천히 오르내림
        const r = ROOT[p], sg = p === 3 ? -1 : 1, a = pf * s, c = Math.cos(a), sn = Math.sin(a);
        const o = (z - r[2]) * sg, dyy = y - r[1];
        Z = r[2] + (o * c - dyy * sn) * sg; Y = r[1] + o * sn + dyy * c;
        const no = nz * sg, no2 = no * c - ny * sn; ny = no * sn + ny * c; nz = no2 * sg;
      }
      const u = Math.max(0, (XT - x) / LEN), w = wave(u), sl = -dwave(u) / LEN;   // 꼬리질(원래 위치 기준)
      Z += w;
      const c = 1 / Math.sqrt(1 + sl * sl), sn = sl * c, nx2 = nx * c - nz * sn; nz = nx * sn + nz * c; nx = nx2;
      DP[i * 3] = X; DP[i * 3 + 1] = Y; DP[i * 3 + 2] = Z;
      DN[i * 3] = nx; DN[i * 3 + 1] = ny; DN[i * 3 + 2] = nz;
    }
  };
})(window);
