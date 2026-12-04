// ASCII Deep Sea — 심해아귀 Blender 메시용 리그
// 뼈 대신 정점마다 저장된 부위 정보(anglerfish_mesh.js 참고)로 움직임을 만든다.
//   입 벌리기(gape 0~1): 아래턱·아랫니가 입꼬리 경첩을 축으로 아래로 내려가고, 입 안 면은 위→아래로 갈수록 더 따라감
//   가슴지느러미 펄럭임, 꼬리지느러미 좌우 쓸기, 등·뒷지느러미 살랑, 낚싯대 끝이 천천히 흔들림
// 발광 미끼는 메시에 없음 — 페이지가 anglerLure(t)로 낚싯대 끝 위치를 받아 빛나는 점으로 그린다.
// 메시 좌표: Blender 단위(몸길이 약 0.85), y-up, +x가 머리, z가 좌우(왼쪽이 -z).
(function (g) {
  const A = g.ASCII;
  const HX = 0.13, HY = -0.22;                          // 아래턱 경첩(입꼬리)
  const ROOT = { 10: [-0.02, -0.02, -0.27], 11: [-0.02, -0.02, 0.27], 12: [-0.42, 0, 0] };
  A.ANGLER_ESCA = [0.57, 0.389, 0];                      // 미끼 중심(메시 좌표)

  const rod = (t, s) => { const k = Math.pow(s, 1.5); return [0.02 * k * Math.sin(t * 1.3), 0.018 * k * Math.sin(t * 1.7 + 0.6), 0.025 * k * Math.sin(t * 1.1)]; };
  A.mesh.anglerLure = t => rod(t, 1);

  A.mesh.skinAngler = function (M, t, gape = 0) {
    if (!M.part) {
      M.part = new Uint8Array(M.n); M.sp = new Float32Array(M.n); M.MT = new Uint8Array(M.n); M.AL = new Float32Array(M.n);
      for (let i = 0; i < M.n; i++) { M.part[i] = M.J[i * 4]; M.MT[i] = M.J[i * 4 + 1]; M.AL[i] = M.J[i * 4 + 2] / 200; M.sp[i] = M.Wt[i * 4]; }
    }
    const ja = -0.55 * gape, jc = Math.cos(ja), js = Math.sin(ja);
    const pf = 0.35 * Math.sin(t * 2.4), cf = 0.28 * Math.sin(t * 3), df = 0.03 * Math.sin(t * 3 - 1);
    const { P, N, DP, DN, n, part, sp } = M;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], p = part[i], s = sp[i];
      let X = x, Y = y, Z = z, nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      if (p === 2 || p === 5 || p === 3) {              // 아래턱·아랫니·입 안
        const w = p === 3 ? s * s : 1, dx = x - HX, dy = y - HY;
        const rx = HX + dx * jc - dy * js, ry = HY + dx * js + dy * jc;
        X = x + (rx - x) * w; Y = y + (ry - y) * w;
        const rnx = nx * jc - ny * js, rny = nx * js + ny * jc; nx += (rnx - nx) * w; ny += (rny - ny) * w;
      } else if (p === 10 || p === 11 || p === 12) {    // 가슴지느러미·꼬리: 뿌리를 지나는 세로축으로 회전
        const r = ROOT[p], a = (p === 12 ? cf : (p === 10 ? pf : -pf)) * (0.4 + 0.6 * s);
        const c = Math.cos(a), sn = Math.sin(a), dx = x - r[0], dz = z - r[2];
        X = r[0] + dx * c - dz * sn; Z = r[2] + dx * sn + dz * c;
        const nx2 = nx * c - nz * sn, nz2 = nx * sn + nz * c; nx = nx2; nz = nz2;
      } else if (p === 13 || p === 14) {
        Z += df * s;
      } else if (p === 7) {                             // 낚싯대
        const o = rod(t, s); X += o[0]; Y += o[1]; Z += o[2];
      }
      DP[i * 3] = X; DP[i * 3 + 1] = Y; DP[i * 3 + 2] = Z;
      DN[i * 3] = nx; DN[i * 3 + 1] = ny; DN[i * 3 + 2] = nz;
    }
  };
})(window);
