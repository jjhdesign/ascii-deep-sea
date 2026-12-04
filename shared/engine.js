// ASCII Deep Sea — 공통 3D 엔진: 표면 점 샘플링
// 투영·조명·깊이 버퍼 기록(pt, pose, step)은 페이지마다 다르므로 "백엔드"가 제공한다.
//   - 2D 스크롤 페이지: 화면 고정 카메라, 모델을 px 단위로 놓음
//   - 1인칭 페이지: 월드 좌표(m)와 자유 카메라
// 이 파일은 그 위에서 곡면/관/타원체/선을 "화면 한 칸에 점이 1~2개" 밀도로 샘플링해 pt()를 부르는 부분만 맡는다.
(function (g) {
  const A = g.ASCII;
  const clamp = A.clamp;

  // 백엔드에 섞어 넣는 메서드들. this = 엔진 객체.
  // 백엔드 필수: pt(x,y,z,nx,ny,nz,mat,em,two), step(), alb(속성)
  // 선택 한도: this.caps = { surf, tubeU, tubeV, line }
  const GEOM = {
    plen(f, n = 5) { let L = 0, p = f(0); for (let k = 1; k <= n; k++) { const q = f(k / n); L += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p = q; } return L; },

    // 매개변수 곡면 f(u,v) → [x,y,z]
    //   opt: two(양면) flip(법선 뒤집기) skip(p→true면 생략) em(u,v,p) alb(u,v,p) mat(u,v,p)
    surf(nu, nv, f, mat, opt = {}) {
      const st = this.step(), cap = this.caps.surf;
      const lu = Math.max(this.plen(u => f(u, 0.25)), this.plen(u => f(u, 0.5)), this.plen(u => f(u, 0.75)));
      const lv = Math.max(this.plen(v => f(0.25, v)), this.plen(v => f(0.5, v)), this.plen(v => f(0.75, v)));
      nu = clamp(Math.ceil(lu / st), Math.min(nu, 3), cap); nv = clamp(Math.ceil(lv / st), Math.min(nv, 3), cap);
      const h = 1e-3, two = !!opt.two;
      for (let a = 0; a <= nu; a++) {
        const u = a / nu;
        for (let b = 0; b <= nv; b++) {
          const v = b / nv;
          const p = f(u, v), pu = f(u + h, v), pv = f(u, v + h);
          const ux = pu[0] - p[0], uy = pu[1] - p[1], uz = pu[2] - p[2];
          const vx = pv[0] - p[0], vy = pv[1] - p[1], vz = pv[2] - p[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          if (opt.flip) { nx = -nx; ny = -ny; nz = -nz; }
          if (opt.skip && opt.skip(p)) continue;
          const em = opt.em ? opt.em(u, v, p) : 1;
          if (opt.alb) { this.alb = opt.alb(u, v, p); }
          this.pt(p[0], p[1], p[2], nx, ny, nz, opt.mat ? opt.mat(u, v, p) : mat, em, two);
        }
      }
      this.alb = 1;
    },

    // 중심선 c(u)를 따라가는 관. r(u) → [ry, rz]. opt: sq(단면 각짐) alb(u) em(u)
    tube(nu, nv, c, r, mat, opt = {}) {
      const sq = opt.sq || 1;
      const frame = u => {
        const a = c(Math.max(0, u - 0.002)), b = c(Math.min(1, u + 0.002));
        let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        let ux = 0, uy = 1, uz = 0; if (Math.abs(ty) > 0.9) { ux = 0; uy = 0; uz = 1; }
        let bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux; const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
        const nx = by * tz - bz * ty, ny = bz * tx - bx * tz, nz = bx * ty - by * tx;
        return [nx, ny, nz, bx, by, bz];
      };
      const st = this.step();
      const rr = Math.max(...r(0), ...r(0.5));
      nu = clamp(Math.ceil(this.plen(c, 8) / st), 2, this.caps.tubeU); nv = clamp(Math.ceil(2 * Math.PI * rr / st), 3, this.caps.tubeV);
      for (let a = 0; a <= nu; a++) {
        const u = a / nu, p = c(u), [nx, ny, nz, bx, by, bz] = frame(u), [ry, rz] = r(u);
        if (opt.alb) this.alb = opt.alb(u);
        const em = opt.em ? opt.em(u) : 1;
        for (let b = 0; b < nv; b++) {
          const v = b / nv * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
          const qc = Math.sign(cv) * Math.pow(Math.abs(cv), sq), qs = Math.sign(sv) * Math.pow(Math.abs(sv), sq);
          const ox = nx * ry * qc + bx * rz * qs, oy = ny * ry * qc + by * rz * qs, oz = nz * ry * qc + bz * rz * qs;
          const gx = nx * cv / ry + bx * sv / rz, gy = ny * cv / ry + by * sv / rz, gz = nz * cv / ry + bz * sv / rz;
          this.pt(p[0] + ox, p[1] + oy, p[2] + oz, gx, gy, gz, mat, em);
        }
      }
      this.alb = 1;
    },

    ellip(cx, cy, cz, a, b, c, n, mat, opt = {}) {
      this.surf(n, Math.ceil(n / 2), (u, v) => { const th = u * Math.PI * 2, ph = v * Math.PI; return [cx + a * Math.cos(th) * Math.sin(ph), cy + b * Math.cos(ph), cz + c * Math.sin(th) * Math.sin(ph)]; }, mat, { ...opt });
    },

    // 가는 선(촉수). em은 숫자 또는 u→숫자
    line(n, c, mat, em = 1) {
      n = clamp(Math.ceil(this.plen(c, 8) / (this.step() * 0.8)), 2, this.caps.line);
      for (let a = 0; a <= n; a++) { const u = a / n, p = c(u); this.pt(p[0], p[1], p[2], 0, 0, 1, mat, typeof em === 'function' ? em(u) : em, true); }
    }
  };

  // 백엔드 객체에 기하 메서드를 붙여 엔진으로 만든다. (같은 객체를 돌려줌)
  A.createEngine = function (backend, caps) {
    backend.caps = Object.assign({ surf: 700, tubeU: 800, tubeV: 400, line: 600 }, caps);
    return Object.assign(backend, GEOM);
  };
})(typeof window !== 'undefined' ? window : globalThis);
