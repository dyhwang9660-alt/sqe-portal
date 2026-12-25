/* 번갈아 복원(raw data 화면)과, 포털에서 네 자료 모두 복원 */
const x = require('./t3.js');
const sh = o => JSON.stringify({ 수: [o.이슈, o.AUDIT, o.KPI], 확인필요: o.확인필요.length, 이슈가다른줄: o.이슈가다른줄, 업체: o.업체, 이슈업체: o.이슈업체, KPI업체: o.KPI업체 });
const all = p => p.evaluate(() => { const g = k => JSON.parse(localStorage.getItem(k)); return { sqe: 'all', version: 1, at: '2026-12-24 10:30', data: { mat: g('sqe-mat-v1'), rm: g('rm-issue-manager-v2'), audit: g('sqe-audit-v1'), kpi: g('sqe-kpi-v1') } }; });
x.run(async (b, v) => {
  const one = async ops => { const p = await x.start(b, v, 'pages/materials.html#/list', { t: 500 }); await x.link(p); await x.ops(p, ops); await p.reload(); await p.waitForTimeout(400); return p; };
  if (process.argv[2] !== 'full') {
    const A = await one([['sup', '나래레진', '나래소재']]), B = await one([['sup', '나래레진', '나래켐']]);
    const a0 = await all(A), pick = o => v === 'old' ? o.data.mat : o;
    await x.rawRestore(A, pick(await all(B))); let s = await x.link(A); console.log('1 A에 B 백업', sh(s));
    await x.rawRestore(B, pick(a0)); s = await x.link(B); console.log('2 B에 A의 처음 백업', sh(s));
    await x.rawRestore(A, pick(await all(B))); s = await x.link(A); console.log('3 A에 B의 새 백업', sh(s));
    x.ok(s.확인필요.length === 1 && !s.이슈가다른줄, '번갈아 복원');
    await A.context().close(); await B.context().close();
  } else {
    await x.go3(b, v, [['모두 복원', [['sup', '나래레진', '나래켐'], ['plant', 'A공장', '임시'], ['plant', 'B공장', 'A공장'], ['plant', '임시', 'B공장']], [['sup', '나래레진', '나래소재'], ['mv', 'r8', { plant: 'A공장' }]]]], () => {});
  }
});
