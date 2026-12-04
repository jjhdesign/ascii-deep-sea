// ASCII Deep Sea — 공통 메시 렌더: Blender 메시 읽기 → 척추 뼈로 휘게 하기 → 삼각형을 글자 칸에 채워 그리기
// 투영·조명·깊이 기록은 호스트(2D 페이지/1인칭 페이지)가 제공한다.
//
// 호스트 인터페이스 H (draw에 전달):
//   H.cols, H.rows        현재 격자 크기(칸)
//   H.cull                +1 | -1  화면상 삼각형 방향 부호. area*cull <= 0 이면 뒷면으로 보고 생략
//   H.project(M)          M.DP(변형된 정점)를 현재 자세로 투영해 M.SX, M.SY(칸 단위), M.ZD(클수록 가까움), M.OK(1=그릴 수 있음) 채움.
//                         조명에 월드 좌표가 필요하면 M.WX/WY/WZ도 채워도 됨
//   H.tri(M, a, b, c)     삼각형 한 장의 조명 계산(호스트 내부 상태에 저장)
//   H.put(q, zz)          칸 q에 깊이 zz로 기록 시도(z 테스트는 호스트가 함)
(function (g) {
  const A = g.ASCII;

  const mesh = A.mesh = {
    // 압축 데이터(whale_mesh.js의 window.WHALE_MESH 같은 형태) → 메시 객체
    //   위치 int16, 노멀 int8, 조인트/웨이트 uint8, 인덱스 uint16
    decode(D) {
      const raw = atob(D.data), u8 = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
      const n = D.n, buf = u8.buffer; let o = 0;
      const Pq = new Int16Array(buf, o, n * 3); o += n * 6;
      const Nq = new Int8Array(buf, o, n * 3); o += n * 3;
      const Jq = new Uint8Array(buf, o, n * 4); o += n * 4;
      const Wq = new Uint8Array(buf, o, n * 4); o += n * 4;
      const Ib = new Uint8Array(D.tris * 2); Ib.set(u8.subarray(o, o + D.tris * 2));
      const M = { n };
      M.P = Float32Array.from(Pq, v => v / 32767 * D.scale);
      M.N = Float32Array.from(Nq, v => v / 127);
      M.J = Jq; M.Wt = Float32Array.from(Wq, v => v / 255); M.I = new Uint16Array(Ib.buffer);
      M.DP = new Float32Array(n * 3); M.DN = new Float32Array(n * 3);
      M.SX = new Float32Array(n); M.SY = new Float32Array(n); M.ZD = new Float32Array(n); M.OK = new Uint8Array(n);
      M.WX = new Float32Array(n); M.WY = new Float32Array(n); M.WZ = new Float32Array(n);
      return M;
    },

    // <script src>로 데이터 파일을 읽고(전역 globalName에 데이터가 올라옴) 메시를 만들어 콜백에 전달
    load(src, globalName, cb) {
      const sc = document.createElement('script');
      sc.src = src;
      sc.onload = () => { const D = window[globalName]; if (D) cb(mesh.decode(D)); };
      document.head.appendChild(sc);
    },

    // 척추 뼈 스키닝. boneX = 각 뼈 시작 x(머리→꼬리), bend[k] = 뼈 k가 앞 뼈에 대해 z축으로 굽는 각(rad).
    // 모델은 y-up, 척추는 x축, pivotY = 척추 높이. 결과는 M.DP / M.DN (z는 그대로).
    skinSpine(M, boneX, bend, pivotY = 0.1) {
      const nb = boneX.length, c = [], s = [], px = [], py = [];
      let acc = 0, cx = boneX[0], cy = pivotY;
      for (let k = 0; k < nb; k++) {
        if (k > 0) { const dx = boneX[k] - boneX[k - 1]; cx += Math.cos(acc) * dx; cy += Math.sin(acc) * dx; }
        acc += bend[k]; c.push(Math.cos(acc)); s.push(Math.sin(acc)); px.push(cx); py.push(cy);
      }
      const { P, N, J, Wt, DP, DN, n } = M;
      for (let i = 0; i < n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
        let ox = 0, oy = 0, nx = 0, ny = 0;
        for (let q = 0; q < 4; q++) {
          const w = Wt[i * 4 + q]; if (w <= 0) continue;
          const k = J[i * 4 + q], lx = x - boneX[k], ly = y - pivotY;
          ox += w * (c[k] * lx - s[k] * ly + px[k]); oy += w * (s[k] * lx + c[k] * ly + py[k]);
          const vx = N[i * 3], vy = N[i * 3 + 1];
          nx += w * (c[k] * vx - s[k] * vy); ny += w * (s[k] * vx + c[k] * vy);
        }
        DP[i * 3] = ox; DP[i * 3 + 1] = oy; DP[i * 3 + 2] = z;
        DN[i * 3] = nx; DN[i * 3 + 1] = ny; DN[i * 3 + 2] = N[i * 3 + 2];
      }
    },

    // 삼각형을 글자 칸에 채움 (바리센트릭 + z 테스트는 호스트의 put이 담당)
    draw(M, H) {
      H.project(M);
      const COLS = H.cols, ROWS = H.rows, cull = H.cull;
      const I = M.I, nt = I.length / 3, { SX, SY, ZD, OK } = M;
      for (let tr = 0; tr < nt; tr++) {
        const a = I[tr * 3], b = I[tr * 3 + 1], c = I[tr * 3 + 2];
        if (!OK[a] || !OK[b] || !OK[c]) continue;
        const ax = SX[a], ay = SY[a], bx = SX[b], by = SY[b], cx = SX[c], cy = SY[c];
        const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (area * cull <= 0) continue;                                   // 뒷면 생략
        const i0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), i1 = Math.min(COLS - 1, Math.floor(Math.max(ax, bx, cx)));
        const j0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), j1 = Math.min(ROWS - 1, Math.floor(Math.max(ay, by, cy)));
        if (i0 > i1 || j0 > j1) continue;
        H.tri(M, a, b, c);
        const za = ZD[a], zb = ZD[b], zc = ZD[c];
        let hit = false;
        for (let j = j0; j <= j1; j++) {
          const py = j + 0.5;
          for (let i = i0; i <= i1; i++) {
            const px = i + 0.5;
            const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, w2 = 1 - w0 - w1;
            if (w0 < 0 || w1 < 0 || w2 < 0) continue;
            hit = true;
            H.put(j * COLS + i, w0 * za + w1 * zb + w2 * zc);
          }
        }
        if (!hit) {                                                       // 칸보다 작은 삼각형은 무게중심 칸에 찍기
          const i = Math.floor((ax + bx + cx) / 3), j = Math.floor((ay + by + cy) / 3);
          if (i >= 0 && j >= 0 && i < COLS && j < ROWS) H.put(j * COLS + i, (za + zb + zc) / 3);
        }
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
