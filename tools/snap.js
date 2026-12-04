// 회귀 검증: 시간·랜덤을 고정하고 프레임을 수동으로 돌려, 수심별 캔버스 그리기 호출 전체를 해시한다.
// 리팩터 전/후 json을 비교해 같으면 렌더 결과가 비트 단위로 같다. (생물을 일부러 바꾼 경우엔 달라지는 게 정상)
// 준비: npm i playwright-core (이 폴더 밖 임시 위치 권장). Chrome 경로는 CHROME 환경변수로 바꿀 수 있음.
// 사용법: node snap.js <main|sub> <html절대경로> <출력json> [스크린샷폴더]
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const [kind, file, out, shotDir] = process.argv.slice(2);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const INIT = () => {
  // 시드 랜덤
  let s = 12345;
  Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // 가짜 시계 + 수동 rAF
  window.__clock = 0;
  performance.now = () => window.__clock;
  window.__cbs = [];
  window.requestAnimationFrame = cb => { window.__cbs.push(cb); return 1; };
  window.__step = (n, dt) => { for (let i = 0; i < n; i++){ window.__clock += dt; const c = window.__cbs; window.__cbs = []; for (const f of c) f(window.__clock); } };
  // 그리기 호출 해시
  let h = 2166136261 >>> 0, n = 0;
  const mix = str => { for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  const P = CanvasRenderingContext2D.prototype;
  const fT = P.fillText, fR = P.fillRect;
  P.fillText = function(t, x, y){ n++; mix(t + '|' + x.toFixed(2) + '|' + y.toFixed(2) + '|' + this.fillStyle + '|' + this.font + '|' + this.letterSpacing); return fT.apply(this, arguments); };
  P.fillRect = function(x, y, w, hh){ n++; mix('R' + x + '|' + y + '|' + w + '|' + hh + '|' + this.fillStyle); return fR.apply(this, arguments); };
  window.__hash = () => { const r = [h.toString(16), n]; h = 2166136261 >>> 0; n = 0; return r; };
  window.__errs = [];
  addEventListener('error', e => window.__errs.push(String(e.message)));
};

(async () => {
  const br = await chromium.launch({ executablePath: CHROME, headless: true });
  const pg = await br.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const errs = [];
  pg.on('pageerror', e => errs.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await pg.addInitScript(INIT);
  await pg.goto('file:///' + file.replace(/\\/g, '/'));
  await pg.waitForTimeout(400);       // 스크립트 로드(whale_mesh.js 등)
  const res = {};
  const T0 = 5000;                    // ms
  if (kind === 'main'){
    const depths = [-60, 0, 55, 95, 125, 140, 235, 330, 520, 610, 720, 980, 1250, 1700, 1900, 2100, 2500, 2800, 3450, 3750, 3950, 4650, 5250, 5800, 8000, 8600, 10890];
    for (const d of depths){
      await pg.evaluate(([d]) => { window.scrollTo(0, Math.max(0, window.depthToScroll(d))); }, [d]);
      await pg.evaluate(() => { window.__step(1, 40); window.__hash(); });
      // 마우스(탐조등) 없는 상태, 있는 상태 둘 다
      await pg.evaluate(() => window.__step(8, 40));
      const a = await pg.evaluate(() => window.__hash());
      await pg.mouse.move(640, 400);
      await pg.evaluate(() => window.__step(6, 40));
      const b = await pg.evaluate(() => window.__hash());
      res['d' + d] = [a, b];
      if (shotDir){ fs.mkdirSync(shotDir, { recursive: true }); await pg.screenshot({ path: path.join(shotDir, `main_${d}.png`) }); }
      await pg.mouse.move(-5, -5);
    }
  } else {
    // 잠수정: 휠로 목표 수심을 밀고 프레임을 충분히 돌려 수렴
    const goals = [140, 720, 980, 1249];
    let cur = 0;
    for (const g of goals){
      await pg.mouse.move(700, 380);
      let guard = 0;
      while (guard++ < 400){
        const d = await pg.evaluate(() => parseFloat(document.getElementById('depth').textContent.replace(/,/g, '')));
        if (Math.abs(d - g) < 1.5 && guard > 3) break;
        if (d < g - 2) await pg.mouse.wheel(0, 300); else if (d > g + 2) await pg.mouse.wheel(0, -300);
        await pg.evaluate(() => window.__step(6, 40));
      }
      await pg.evaluate(() => { window.__step(40, 40); window.__hash(); });
      await pg.evaluate(() => window.__step(8, 40));
      const a = await pg.evaluate(() => window.__hash());
      res['d' + g] = [a];
      if (shotDir){ fs.mkdirSync(shotDir, { recursive: true }); await pg.screenshot({ path: path.join(shotDir, `sub_${g}.png`) }); }
    }
  }
  res.errors = errs;
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(kind, 'done; errors:', errs.length, errs.slice(0, 3));
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
