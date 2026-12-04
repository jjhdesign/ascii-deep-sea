// ASCII Deep Sea — 붉은바다거북 Blender 메시용 리그
// 뼈 대신 정점마다 저장된 부위 정보(loggerhead_mesh.js 참고)로 움직임을 만든다.
// 움직임 리듬은 절차적 모델 SH.loggerhead와 같다:
//   앞지느러미를 날개처럼 크게 저음(끝이 늦게 따라와 휘어짐), 젓는 박자에 맞춰 몸이 오르내림,
//   목을 늘였다 줄이며 고개를 까딱, 뒷지느러미는 좌우 번갈아 방향타처럼, 짧은 꼬리 살랑
// 메시 좌표: m 단위, y-up, +x가 머리, z가 좌우(왼쪽 지느러미가 -z).
(function (g) {
  const A = g.ASCII;
  const K = 0.94 / 1.2;                                   // 절차적 모델(등갑 길이 1.2) → 메시(0.94m) 비율
  const ROOT = { 10: [0.27, -0.03, -0.28], 11: [0.27, -0.03, 0.28], 12: [-0.3, -0.04, -0.2], 13: [-0.3, -0.04, 0.2] };

  A.mesh.skinLoggerhead = function (M, t) {
    if (!M.part) {
      M.part = new Uint8Array(M.n); M.sp = new Float32Array(M.n); M.MT = new Uint8Array(M.n); M.AL = new Float32Array(M.n);
      for (let i = 0; i < M.n; i++) { M.part[i] = M.J[i * 4]; M.MT[i] = M.J[i * 4 + 1]; M.AL[i] = M.J[i * 4 + 2] / 200; M.sp[i] = M.Wt[i * 4]; }
    }
    const sp = t * 0.97, stroke = Math.sin(sp), fa = 0.78 * stroke;
    const by = K * 0.05 * Math.sin(sp - 0.9);
    const neck = K * 0.06 * Math.sin(sp - 0.4), nod = K * 0.05 * Math.sin(sp + 0.6);
    const { P, N, DP, DN, n, part, sp: S } = M;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], p = part[i], s = S[i];
      let X = x, Y = y + by, Z = z, nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      if (p === 1) {                                      // 머리: 목이 늘었다 줄고 고개 까딱 (뿌리 쪽은 거의 고정)
        X += neck * s; Y += nod * s;
      } else if (p >= 10) {                               // 지느러미: 몸 옆 뿌리를 축으로 위아래 회전
        const r = ROOT[p], sg = r[2] < 0 ? -1 : 1, front = p < 12;
        let a;
        if (front) { const lag = 0.78 * Math.sin(sp - 1.3 * s); a = fa * (1 - s) + lag * s; X -= K * 0.05 * s * Math.abs(stroke); }
        else { const rs = Math.sin(sp + (p === 12 ? 0 : Math.PI)); a = -0.35 * rs * s - 0.15 * s; }
        const c = Math.cos(a), sn = Math.sin(a);
        const o = (z - r[2]) * sg, dy = y - r[1];         // 바깥쪽 거리, 높이
        const o2 = o * c - dy * sn, dy2 = o * sn + dy * c;
        Z = r[2] + o2 * sg; Y = r[1] + dy2 + by;
        const no = nz * sg, no2 = no * c - ny * sn, ny2 = no * sn + ny * c; nz = no2 * sg; ny = ny2;
      } else if (p === 3) {                               // 꼬리
        Y += 0.015 * Math.sin(sp * 0.5 - s * 3) * s; Z += 0.025 * Math.sin(sp * 0.7) * s;
      }
      DP[i * 3] = X; DP[i * 3 + 1] = Y; DP[i * 3 + 2] = Z;
      DN[i * 3] = nx; DN[i * 3 + 1] = ny; DN[i * 3 + 2] = nz;
    }
  };
})(window);
