// ASCII Deep Sea — 얼룩매가오리 Blender 메시용 리그
// 뼈 대신 정점마다 저장된 부위 정보(eagle_ray_mesh.js 참고)로 움직임을 만든다.
// 움직임 리듬은 절차적 모델 SH.eagleRay와 같다:
//   힘차게 젓는 시기 ↔ 날개를 펴고 활강하는 시기, 날갯짓은 몸 쪽에서 날개 끝으로 퍼지는 물결,
//   뒷가장자리는 조금 늦게 따라옴, 몸 전체가 날갯짓에 맞춰 오르내림, 긴 꼬리는 채찍처럼 물결침
// 메시 좌표: m 단위, y-up, +x가 머리, z가 좌우(날개 반폭 0.75m).
(function (g) {
  const A = g.ASCII;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const HALF = 0.75, K = HALF / 1.1;                      // 절차적 모델(반폭 1.1) → 메시(반폭 0.75) 비율

  // turn: 지금 진행 방향 - 조금 전 진행 방향(rad). 꺾을 때 꼬리가 이전 경로 쪽으로 남아 휘어짐
  A.mesh.skinEagleRay = function (M, t, turn = 0) {
    if (!M.part) {
      M.part = new Uint8Array(M.n); M.sp = new Float32Array(M.n); M.MT = new Uint8Array(M.n);
      for (let i = 0; i < M.n; i++) { M.part[i] = M.J[i * 4]; M.MT[i] = M.J[i * 4 + 1]; M.sp[i] = M.Wt[i * 4]; }
    }
    const ph = t * 1.05, power = 0.18 + 0.82 * sm(-0.3, 0.55, Math.sin(t * 0.19));
    const by = 0.06 * K * power * Math.sin(ph + 0.7);
    const flap = (a, v) => K * (0.55 * power * Math.sin(ph - Math.abs(a) * 2.0 - v * 0.5) + 0.1 * Math.sin(t * 0.8 + a * 2)) * Math.pow(Math.abs(a), 1.3);
    const { P, N, DP, DN, n, part, sp } = M;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], p = part[i], s = sp[i];
      let X = x, Y = y + by, Z = z, ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      if (p === 0) {                                      // 몸판: 날갯짓 + 법선도 날개 기울기만큼 돌림
        const a = Math.max(-1, Math.min(1, z / HALF)), e = 0.02;
        Y += flap(a, s);
        const sl = (flap(Math.min(1, a + e), s) - flap(Math.max(-1, a - e), s)) / (2 * e * HALF);
        const c = 1 / Math.sqrt(1 + sl * sl), sn = sl * c;
        const ny2 = c * ny + sn * nz, nz2 = -sn * ny + c * nz; ny = ny2; nz = nz2;
      } else if (p === 3) {                               // 꼬리: 채찍처럼. 모델 꼬리(2.4m)는 화면을 너무 차지해서 60%로 줄여 씀
        X = -0.375 + (x + 0.375) * 0.6;
        // 몸이 오르내린 궤적을 뿌리부터 늦게 따라감(끌리지 않고 몸의 움직임을 이어받음) + 끝으로 갈수록 작은 채찍질
        Y = y + K * 0.06 * power * Math.sin(ph + 0.7 - s * 2.4) + K * 0.05 * s * s * Math.sin(ph - 0.4 - s * 5);
        Z += K * 0.06 * s * s * Math.sin(t * 0.9 - s * 3.5);
        Z -= Math.sin(turn) * (-0.375 - X) * s;                   // 꺾을 때 뒤따라 휨 (끝으로 갈수록 더 늦게)
      }
      DP[i * 3] = X; DP[i * 3 + 1] = Y; DP[i * 3 + 2] = Z;
      DN[i * 3] = N[i * 3]; DN[i * 3 + 1] = ny; DN[i * 3 + 2] = nz;
    }
  };
})(window);
