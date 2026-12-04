// ASCII Deep Sea — 대왕오징어 Blender 메시용 리그
// 뼈 대신 정점마다 저장된 부위 정보(squid_mesh.js 참고)로 움직임을 만든다.
//   외투막: 물을 뿜을 때(jet) 둘레가 수축
//   지느러미: 위아래로 펄럭임
//   팔 8개: 뿌리는 고정, 끝으로 갈수록 크게 물결치며 흔들림. 뿜을 때는 한데 모임
//   촉완 2개: 팔보다 느리고 크게 물결침
// 메시 좌표: m 단위, y-up, x축이 몸 길이(+x 꼬리 끝, -x 팔 끝), z가 좌우.
(function (g) {
  const A = g.ASCII;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  A.mesh.skinSquid = function (M, t, jet = 0) {
    if (!M.part) {                                        // 처음 한 번: 부위·위치·재질 꺼내 두기
      M.part = new Uint8Array(M.n); M.sp = new Float32Array(M.n); M.MT = new Uint8Array(M.n);
      for (let i = 0; i < M.n; i++) { M.part[i] = M.J[i * 4]; M.MT[i] = M.J[i * 4 + 1]; M.sp[i] = M.Wt[i * 4]; }
    }
    const { P, N, DP, DN, n, part, sp } = M;
    const fin = Math.sin(t * 2.4), sq = 0.08 * jet;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], p = part[i], s = sp[i];
      let X = x, Y = y, Z = z;
      if (p === 0) {                                      // 외투막 수축 (입구 쪽 깃은 거의 그대로)
        const k = 1 - sq * sm(0.05, 0.6, x); Y *= k; Z *= k;
      } else if (p === 2) {                               // 지느러미 펄럭임 + 수축 따라가기
        const k = 1 - sq * 0.6; Y *= k; Z *= k;
        Y += 0.28 * Math.max(0, Math.abs(z) - 0.12) * fin;
      } else if (p >= 10 && p < 18) {                     // 팔
        const k = p - 10, a = Math.pow(s, 1.6);
        Y += 0.3 * a * Math.sin(t * 1.5 - s * 4 + k * 0.8);
        Z += 0.3 * a * Math.cos(t * 1.3 - s * 4 + k * 1.1);
        const c = 1 - 0.4 * jet * s; Y *= c; Z *= c;
      } else if (p >= 20) {                               // 촉완
        const sg = p === 20 ? 1 : -1, a = Math.pow(s, 1.3);
        Y += 0.85 * a * Math.sin(t * 0.9 - s * 3.5 + sg);
        Z += 0.65 * a * Math.cos(t * 0.7 - s * 2.8 + sg * 2);
        const c = 1 - 0.3 * jet * s; Y *= c; Z *= c;
      }
      DP[i * 3] = X; DP[i * 3 + 1] = Y; DP[i * 3 + 2] = Z;
      DN[i * 3] = N[i * 3]; DN[i * 3 + 1] = N[i * 3 + 1]; DN[i * 3 + 2] = N[i * 3 + 2];
    }
  };
})(window);
