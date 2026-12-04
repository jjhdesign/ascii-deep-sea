// ASCII Deep Sea — 수심별 환경 (수압·수온·남은 빛). 값은 deep_sea_creatures_38.json의 environment(NOAA 기반 12개 지점)이고
// 그 사이는 보간한다: 수압·수온은 선형, 남은 빛은 지수적으로 줄어드니 로그 선형.
(function (g) {
  const A = g.ASCII;
  // [수심 m, 수압 atm, 수온 °C, 남은 빛 %]
  const ENV = [[0, 1.0, 20.0, 100.0], [50, 6.0, 18.5, 5.0], [100, 11.0, 16.0, 1.0], [200, 21.0, 13.0, 0.01], [500, 51.0, 8.0, 1e-06], [1000, 101.0, 4.5, 1e-12], [2000, 201.0, 3.0, 0.0], [3000, 301.0, 2.2, 0.0], [4000, 401.0, 1.8, 0.0], [6000, 601.0, 1.5, 0.0], [8000, 801.0, 1.6, 0.0], [10935, 1095.0, 2.0, 0.0]];

  // 수심 d(m) → { atm, temp, light(%) }
  A.ocean = function (d) {
    d = d < 0 ? 0 : d;
    let i = 0; while (i < ENV.length - 2 && d > ENV[i + 1][0]) i++;
    const a = ENV[i], b = ENV[i + 1], k = Math.min(1, Math.max(0, (d - a[0]) / (b[0] - a[0])));
    const lin = j => a[j] + (b[j] - a[j]) * k;
    const FL = 1e-30, la = Math.log(Math.max(a[3], FL)), lb = Math.log(Math.max(b[3], FL));
    const light = Math.exp(la + (lb - la) * k);
    return { atm: lin(1), temp: lin(2), light: light < 1e-20 ? 0 : light };
  };
  // 남은 빛(%) 표시용 문자열
  A.fmtLight = l => l >= 10 ? Math.round(l) + '%' : l >= 1 ? l.toFixed(1) + '%' : l >= 0.01 ? l.toFixed(2) + '%' : l >= 1e-9 ? '0.01% 미만' : '0%';
})(typeof window !== 'undefined' ? window : globalThis);
