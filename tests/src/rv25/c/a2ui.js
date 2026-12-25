/* a2와 같은 것을 raw data 화면에서 눌러서 */
const {start,frame,go,ok,seed2,run}=require('./h.js');const E=encodeURIComponent;
const cnt=f=>f.evaluate(()=>[(document.querySelector('#list-cnt')||{}).innerText,(document.querySelector('.list-empty')||{}).innerText,(document.querySelector('#view').innerText.match(/조건에 맞는[^\n]*/)||[])[0]]);
run('a2ui',async b=>{const p=await start(b,'SQE_portal.html#/home?mat='+E('PGMEA'),{seed:process.env.ROOT==='old'?require('./h.js').seed1:seed2,t:1000});await p.click('#view .tile[data-mk="all"]');await p.waitForTimeout(1200);console.log('처음',await cnt(frame(p,'rm')));
 await p.click('#pnav a[data-f="mat"]');await p.waitForTimeout(1300);const m=frame(p,'mat');await m.evaluate(()=>{location.hash='#/list?name='+encodeURIComponent('PGMEA')});await p.waitForTimeout(500);await m.locator('table.raw tbody tr[data-row]').first().click();await p.waitForTimeout(500);
 const nm=m.locator('#drawer-root input[data-v="name"]');await nm.fill('PGMEA 전자급');await p.keyboard.press('Tab');await p.waitForTimeout(150);await m.locator('#drawer-root [data-act="save-row"]').click();await p.waitForTimeout(600);
 const md=await m.evaluate(()=>[(document.querySelector('#modal-root')||{}).innerText,[...document.querySelectorAll('#modal-root button')].map(e=>e.innerText+JSON.stringify(e.dataset))]);console.log('저장 창',JSON.stringify(md).slice(0,700));await p.screenshot({path:'shot/a2ui.png'});
 const all=m.locator('#modal-root .btn.primary');if(await all.count()){await all.first().click();await p.waitForTimeout(700)}
 console.log('raw data의 이름',await m.evaluate(()=>[...new Set(MD.read().rows.filter(r=>/PGMEA/.test(r.name)).map(r=>r.name))]));
 await p.click('#pnav a[data-f="rm"]');await p.waitForTimeout(1000);console.log('이슈로 돌아와',await cnt(frame(p,'rm')),decodeURIComponent(await p.evaluate(()=>sessionStorage['sqe-portal:view'])));
 await p.reload();await p.waitForTimeout(1800);const c=await cnt(frame(p,'rm'));console.log('새로 고침',c);await p.screenshot({path:'shot/a2ui2.png'});ok(!/^0건/.test(c[0]||'')&&!c[2],'새로 고쳐도 비지 않음',c)
});
