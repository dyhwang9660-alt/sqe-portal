/* 화면마다 따로 복원: raw data 화면 다음 이슈 화면(또는 이슈 화면만), 같은 전체 백업 파일로 */
const x = require('./bk.js'), fs = require('fs');
const F = __dirname + '/_bk3.json';
const sh = o => JSON.stringify({ 수: [o.이슈, o.AUDIT, o.KPI], 확인필요: o.확인필요.length, 이슈가다른줄: o.이슈가다른줄, n: o.n, 업체: o.업체, 이슈업체: o.이슈업체 });
const A = [['sup', '나래레진', '나래켐']], B = [['sup', '라온포일', '라온소재']];
const T = [['raw data 다음 이슈', A, B, 1], ['이슈만', A, B, 0], ['견줄 것: 갈라지지 않은 백업, raw data 다음 이슈', [], B, 1]];
x.run(async (b, v) => {
  for (const [nm, mine, cur, raw] of T) {
    const o = await x.other(b, v, mine), p = await x.start(b, v, 'pages/materials.html#/list', { t: 500 });
    await x.link(p); await x.ops(p, cur); console.log('--', nm);
    if (raw) { await p.reload(); await p.waitForTimeout(400); await x.rawRestore(p, v === 'old' ? o.data.mat : o); console.log(' raw 복원 뒤', sh(await x.link(p))); }
    fs.writeFileSync(F, JSON.stringify(v === 'old' ? { app: 'rm-issue-manager', exportedAt: '2026-12-24 10:30', data: o.data.rm } : o));
    await p.goto('http://m.test/pages/rm_issue_v2.html#/data'); await p.waitForTimeout(700);
    const ids = await p.evaluate(() => Array.from(document.querySelectorAll('input[type=file]')).map(i => i.id));
    const id = ids.find(i => /rest|back|json|bk/i.test(i)) || ids[0];
    await p.setInputFiles('#' + id, F);
    await p.waitForFunction(() => /복원/.test(document.querySelector('#toast').textContent), null, { timeout: 5000 }).catch(() => console.log(' 알림 없음', ids, p.dlg));
    await p.goto('http://m.test/pages/materials.html#/list'); await p.waitForTimeout(400);
    await p.evaluate(() => { for (let i = 0; i < 5; i++) Object.keys(MD.APPS).forEach(a => MD.syncStored(a)); });
    const s = await x.link(p); console.log(' 이슈 복원 뒤', sh(s));
    x.ok(s.확인필요.length === 1 && !s.이슈가다른줄, nm); await p.context().close();
  }
});
