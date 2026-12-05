// ASCII Deep Sea — 공통 코어: 수학·색·글자 램프·글자 묶어 그리기
// 빌드 없이 <script src>로 불러오는 클래식 스크립트. 전역 ASCII 아래에 붙는다.
(function (g) {
  const A = g.ASCII = g.ASCII || {};

  A.RAMP = " .`'-,:;~=+*icrxsvoea%nz&$S8#@";   // 밝기 → 글자

  // ---------- 수학 ----------
  const clamp = A.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = A.smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = A.hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  A.gauss = (d, w) => Math.exp(-(d * d) / (w * w));
  A.fmt = n => Math.round(n).toLocaleString('en-US');
  A.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 값 노이즈 + fbm (구름, 달 표면, 물결)
  const vnoise = A.vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  A.fbm = (x, y) => { let s = 0, a = 0.5, f = 1; for (let k = 0; k < 5; k++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= 0.5; } return s / 0.97; };
  A.light = d => d < 0 ? 1 : Math.exp(-d / 110);   // 수심 d(m)에서 남은 햇빛·달빛 비율

  // ---------- 색: 0xRRGGBB 정수로 패킹 ----------
  const c255 = A.c255 = x => x < 0 ? 0 : x > 255 ? 255 : x | 0;
  const rgbI = A.rgbI = (r, g2, b) => (c255(r) << 16) | (c255(g2) << 8) | c255(b);
  A.tint = (base, top, k) => rgbI(base[0] + (top[0] - base[0]) * k, base[1] + (top[1] - base[1]) * k, base[2] + (top[2] - base[2]) * k);
  A.shade = (col, v) => { const k = clamp(0.2 + v * 0.85, 0, 1.25); return rgbI(col[0] * k, col[1] * k, col[2] * k); };
  A.glowColor = (col, v) => {
    const w = smooth(0.7, 1.3, v), k = 0.35 + 0.65 * clamp(v, 0, 1);
    return rgbI((col[0] + (255 - col[0]) * w) * k, (col[1] + (255 - col[1]) * w) * k, (col[2] + (255 - col[2]) * w) * k);
  };

  // ---------- 글자 묶어 그리기 ----------
  // 비슷한 색(5비트 양자화)끼리 모으고, 같은 줄에서 이어지는 같은 색 칸은 한 문자열로 한 번에 fillText.
  // 반환한 emit/drawBatch/applyFont는 구조분해해서 쓰면 호출 비용이 없다.
  // qb: 색 한 채널당 양자화 비트 수(기본 5). 줄이면(4) 같은 색으로 묶이는 칸이 늘어 fillText 호출이 줄고, 색은 약간 거칠어진다.
  // gap: 같은 색 글자 사이가 gap칸 이하로 떨어져 있으면 공백으로 이어 한 문자열로 그림(고정폭이라 모양은 같고 fillText 호출만 줄어듦). 기본 0 = 바로 옆 칸만 병합(기존 동작)
  A.createBatcher = function (ctx, qb = 5, gap = 0) {
    const PAD = ['']; for (let k = 1; k <= gap; k++) PAD.push(PAD[k - 1] + ' ');
    const BATCH = new Map(), KEYSTR = new Map();
    const QS = 8 - qb, QM = (1 << qb) - 1, QH = qb < 5 ? 1 << (QS - 1) : 0;   // 5비트 미만일 땐 반올림(어두운 글자가 더 어두워지는 것 방지)
    let MERGE = false, runKey = -1, runRow = -1, runI = -1, runX = 0, runY = 0, runStr = '';
    function flushRun() { if (runKey < 0) return; let a = BATCH.get(runKey); if (!a) { a = []; BATCH.set(runKey, a); } a.push(runX, runY, runStr); runKey = -1; }
    function emit(i, j, x, y, col, chr) {
      let key;
      if (qb === 5) key = ((col >> 19) & 31) << 10 | ((col >> 11) & 31) << 5 | ((col >> 3) & 31);
      else {
        const r = Math.min(255, ((col >> 16) & 255) + QH) >> QS, g2 = Math.min(255, ((col >> 8) & 255) + QH) >> QS, b = Math.min(255, (col & 255) + QH) >> QS;
        key = (r << (2 * qb)) | (g2 << qb) | b;
      }
      if (MERGE && key === runKey && j === runRow && i > runI && i - runI <= gap + 1) { runStr += PAD[i - runI - 1] + chr; runI = i; return; }
      flushRun(); runKey = key; runRow = j; runI = i; runX = x; runY = y; runStr = chr;
    }
    function drawBatch() {
      flushRun();
      for (const [key, a] of BATCH) {
        if (!a.length) continue;
        let st = KEYSTR.get(key);
        if (!st) { const k = 255 / QM; st = `rgb(${((key >> (2 * qb)) & QM) * k | 0},${((key >> qb) & QM) * k | 0},${(key & QM) * k | 0})`; KEYSTR.set(key, st); }
        ctx.fillStyle = st;
        for (let q = 0; q < a.length; q += 3) ctx.fillText(a[q + 2], a[q], a[q + 1]);
        a.length = 0;
      }
    }
    function applyFont(size, cellW) {
      ctx.font = '600 ' + size + 'px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
      ctx.textBaseline = 'top';
      if ('letterSpacing' in ctx) { ctx.letterSpacing = '0px'; const adv = ctx.measureText('0000000000').width / 10; ctx.letterSpacing = (cellW - adv).toFixed(3) + 'px'; MERGE = true; }
      else { const adv = ctx.measureText('0000000000').width / 10; MERGE = Math.abs(adv - cellW) < 0.04; }
    }
    return { emit, drawBatch, applyFont, flushRun };
  };

  // ---------- 헤엄 경로 ----------
  // 3D 곡선 P(t)를 따라가며 진행 방향으로 몸을 돌리고, 꺾일 때 기울어짐
  A.heading = function (P, t, pmax = 0.4, rmax = 0.5) {
    const p = P(t), q = P(t + 0.05), q2 = P(t + 0.1);
    const vx = q[0] - p[0], vy = q[1] - p[1], vz = q[2] - p[2];
    const yaw = Math.atan2(-vz, vx), yaw2 = Math.atan2(-(q2[2] - q[2]), q2[0] - q[0]);
    let dy = yaw2 - yaw; if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2;
    return { p, yaw, pitch: clamp(Math.atan2(vy, Math.hypot(vx, vz)), -pmax, pmax), roll: clamp(-dy * 12, -rmax, rmax) };
  };
  // 리사주 곡선: 진폭 A, 주파수 w, 위상 ph (각 축)
  A.lissajous = (Amp, w, ph) => q => [Amp[0] * Math.sin(w[0] * q + ph[0]), Amp[1] * Math.sin(w[1] * q + ph[1]), Amp[2] * Math.sin(w[2] * q + ph[2])];
})(typeof window !== 'undefined' ? window : globalThis);
