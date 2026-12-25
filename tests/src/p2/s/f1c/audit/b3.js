/* flow3: 등록 창에 적다가 홈에서 AUDIT 칸을 누르고 취소하면, 왼쪽 메뉴와 새로고침할 때 열 화면이 지금 화면 그대로인지 */
const T=require('./lib.js'),{ok}=T;
T.run('flow3',async c=>{const s=await T.seeded(c);await s.close();const p=await T.tab(c,'SQE_portal.html#/app/audit/audits',2000);let f=T.fr(p,'audit');
 const S=async()=>({화면:await f.evaluate(()=>location.hash),창:await f.evaluate(()=>!!document.querySelector('#modal-root .modal')),메뉴:await p.evaluate(()=>[...document.querySelectorAll('#side a.on')].map(a=>a.getAttribute('href')).pop()),적은것:await p.evaluate(()=>sessionStorage.getItem('sqe-portal:view')),글:await f.evaluate(()=>(document.querySelector('[data-fk="topic"]')||{}).value)});
 await f.locator('[data-act="new-audit"]').first().click();await p.waitForTimeout(300);await f.fill('[data-fk="topic"]','적는 중');const s0=await S();
 for(const [t,h] of [['원자재별(홈에서)','#/app/audit/materials?name=PGMEA'],['AUDIT 일정','#/app/audit/plan'],['협력사 한 곳','#/app/audit/supplier/s0']]){await p.evaluate(()=>{location.hash='#/home?mat=PGMEA'});await p.waitForTimeout(500);p.ans=[false];
  const a=t.includes('홈')&&p.locator('#home a[href*="#/app/audit/"]').filter({hasText:'FAIL'}).first();if(a&&await a.count())await a.click();else await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(600);
  const x=await S();ok(p.dlg.splice(0).length===1&&JSON.stringify(x)===JSON.stringify(s0),t+': 취소하면 화면·창·메뉴·기억한 화면이 그대로',x)}
 p.ans=[true];await p.reload();await p.waitForTimeout(1800);p.dlg.splice(0);f=T.fr(p,'audit');ok(await f.evaluate(()=>location.hash)==='#/audits','새로고침하면 보던 이력 화면',await f.evaluate(()=>location.hash));
 /* 승낙하면 옮겨 간다 */
 await f.locator('[data-act="new-audit"]').first().click();await p.waitForTimeout(300);await f.fill('[data-fk="topic"]','적는 중');await p.evaluate(()=>{location.hash='#/home'});await p.waitForTimeout(400);await p.evaluate(()=>{location.hash='#/app/audit/materials?name=PGMEA'});await p.waitForTimeout(700);
 const y=await S();ok(/^#\/materials/.test(y.화면)&&!y.창&&/audit\/materials/.test(y.메뉴),'승낙하면 그 화면으로',y);ok(!c.errs.length,'화면 오류 없음',c.errs)});
