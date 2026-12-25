/* 진짜 포털 안에서: 자료1(전체 백업), 연결1·2(홈에서 온 조건) */
const K=require('./k.js'),{ok}=K,fs=require('fs'),cp=require('child_process');K.go(async cx=>{await cx.seed(K.seedx);
 const p=await cx.open('SQE_portal.html#/app/kpi/score',2000);let f=p.K();
 const H=async(h,t=700)=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(t)};
 const st=()=>p.K().evaluate(()=>({n:Object.fromEntries([...document.querySelectorAll('.stat [data-n]')].map(e=>[e.dataset.n,+e.textContent])),chip:[...document.querySelectorAll('.fchip')].map(e=>e.innerText.trim()),rows:document.querySelectorAll('#view tr[data-row]').length}));
 /* 홈 → 원자재 PGMEA → B등급 이하 → 대응 미작성 → 엑셀 */
 await H('#/home?mat=PGMEA');await p.click('.tiles a[href*="kpi/score"]');await p.waitForTimeout(900);let a=await st();ok(/PGMEA/.test(a.chip.join()),'홈에서 온 조건',a);await p.K().click('a.stat[href*=reply]');await p.waitForTimeout(500);let b=await st();ok(a.n.todo===b.rows&&b.rows===4,'대응 미작성 '+a.n.todo+' = '+b.rows,b.chip);
 await H('#/home');const t=await p.evaluate(()=>[...document.querySelectorAll('.stats a[href*="kpi/reply"]')].map(e=>[e.getAttribute('href'),+e.innerText.match(/\d+/)[0]])[0]);if(t){await H(t[0]);b=await st();ok(b.rows===t[1]&&!b.chip.length,'홈의 대응 미작성 '+t[1]+' = '+b.rows,t[0])}
 /* 공간이 찼을 때 */
 await H('#/app/kpi/score?ym=2026-12&f=all');f=p.K();await K.fill(p);const why=f.locator('tr[data-row] [data-k=why]').first();await why.click();await why.pressSequentially('꽉찼을때적은이유 '.repeat(20));await p.waitForTimeout(800);
 const say=()=>p.evaluate(()=>[document.querySelector('#saved').textContent,document.querySelector('#toast').textContent]);
 console.log('     왼쪽 아래:',(await say())[0]);ok(/저장하지 못한/.test((await say())[0]),'왼쪽 아래 글');await p.screenshot({path:K.D+'/s6_held.png'});
 await p.click('#btnBk');await p.waitForTimeout(400);const [d]=await Promise.all([p.waitForEvent('download'),p.click('#modal-root [data-bk=take]')]);const o=JSON.parse(fs.readFileSync(await d.path(),'utf8'));await p.waitForTimeout(300);
 ok(/꽉찼을때적은이유/.test(JSON.stringify(o.data.kpi)),'전체 백업에 방금 적은 글이 들어 있음',(await say())[1]);await p.evaluate(()=>document.querySelector('[data-bk=close]').click());await p.waitForTimeout(300);
 const [d2]=await Promise.all([p.waitForEvent('download'),f.click('#notice [data-act=backup-all]')]);ok(/꽉찼을때적은이유/.test(fs.readFileSync(await d2.path(),'utf8')),'띠의 단추로 받아도 들어 있음',d2.suggestedFilename());
 await H('#/app/kpi/data');f=p.K();const [d3]=await Promise.all([p.waitForEvent('download'),f.click('.box [data-act=backup]')]);ok(/꽉찼을때적은이유/.test(fs.readFileSync(await d3.path(),'utf8')),'KPI 화면만 받아도 들어 있음',d3.suggestedFilename());
 await K.free(p);await H('#/app/kpi/score');f=p.K();const w2=f.locator('tr[data-row] [data-k=why]').first();await w2.click();await w2.pressSequentially('.');await p.waitForTimeout(900);ok(!/저장하지 못한/.test((await say())[0])&&/꽉찼을때적은이유/.test(JSON.stringify(await p.DB('kpi'))),'다시 저장되면 원래 글로',(await say())[0]);
 /* 받은 전체 백업을 KPI에서 복원 */
 fs.writeFileSync(K.D+'/all.json',JSON.stringify(o));await H('#/app/kpi/data');f=p.K();const [c]=await Promise.all([p.waitForEvent('filechooser'),f.click('[data-act=restore]')]);await c.setFiles(K.D+'/all.json');await p.waitForTimeout(400);await f.click('#ok');await p.waitForTimeout(500);ok(/복원했어요/.test(await f.evaluate(()=>document.querySelector('#toast').textContent)),'그 전체 백업으로 KPI 복원');
});
