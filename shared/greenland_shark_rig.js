// ASCII Deep Sea — 그린란드상어 Blender 메시용 리그
// 뼈 대신 정점마다 저장된 부위 정보(greenland_shark_mesh.js 참고)로 움직임을 만든다.
//   몸 전체: 절차적 모델 SH.greenlandShark와 같은 아주 느린 꼬리질(머리는 거의 고정, 꼬리로 갈수록 크게).
//            휘는 기울기만큼 법선도 돌려서 꼬리질에 따라 명암이 바뀜
//   가슴지느러미: 몸통 축을 중심으로 천천히 오르내림 / 눈에 매달린 요각류: 물살에 흔들림
// 메시 좌표: m 단위, y-up, +x가 머리(주둥이 x=2.25), z가 좌우(왼쪽이 -z).
(function (g) {
  const A = g.ASCII;
  const L = 4.5, NOSE = 2.25;
  const ROOT = { 3: [1.1925, -0.2, -0.36], 4: [1.1925, -0.2, 0.36], 8: [1.949, 0.061, -0.375], 9: [1.949, 0.061, 0.375] };
  const K = 3.7 / 4.5;                                    // 절차적 모델(몸길이 3.7 단위) → 메시(4.5m)

  A.mesh.skinGreenland = function (M, t) {
    if (!M.part) {
      M.part = new Uint8Array(M.n); M.sp = new Float32Array(M.n); M.MT = new Uint8Array(M.n); M.AL = new Float32Array(M.n);
      for (let i = 0; i < M.n; i++) { M.part[i] = M.J[i * 4]; M.MT[i] = M.J[i * 4 + 1]; M.AL[i] = M.J[i * 4 + 2] / 200; M.sp[i] = M.Wt[i * 4]; }
    }
    const wave = u => (0.18 * Math.sin(t * 0.8 - u * 3.2) * u * u + 0.02 * Math.sin(t * 0.4 - u * 1.5)) / K;
    const dwave = u => (0.18 * (Math.cos(t * 0.8 - u * 3.2) * -3.2 * u * u + Math.sin(t * 0.8 - u * 3.2) * 2 * u) + 0.02 * Math.cos(t * 0.4 - u * 1.5) * -1.5) / K;
    const pa = 0.12 * Math.sin(t * 0.6) + 0.04;
    const { P, N, DP, DN, n, part, sp } = M;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], p = part[i], s = sp[i];
      let X = x, Y = y, Z = z, nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      if (p === 3 || p === 4) {                           // 가슴지느러미: 뿌리를 지나는 몸통 축으로 회전
        const r = ROOT[p], sg = p === 3 ? -1 : 1, a = pa * s;
        const c = Math.cos(a), sn = Math.sin(a), o = (z - r[2]) * sg, dy = y - r[1];
        Z = r[2] + (o * c - dy * sn) * sg; Y = r[1] + o * sn + dy * c;
        const no = nz * sg, no2 = no * c - ny * sn; ny = no * sn + ny * c; nz = no2 * sg;
      } else if (p === 8 || p === 9) {                    // 요각류 흔들림
        X += 0.02 * s * Math.sin(t * 1.3 + p); Z += 0.015 * s * Math.sin(t * 1.1 + p);
      }
      const u = (NOSE - X) / L, w = wave(u), sl = -dwave(u) / L;   // 좌우로 휨 + 휜 기울기
      Z += w;
      const c = 1 / Math.sqrt(1 + sl * sl), sn = sl * c, nx2 = nx * c - nz * sn; nz = nx * sn + nz * c; nx = nx2;
      DP[i * 3] = X; DP[i * 3 + 1] = Y; DP[i * 3 + 2] = Z;
      DN[i * 3] = nx; DN[i * 3 + 1] = ny; DN[i * 3 + 2] = nz;
    }
  };
})(window);
