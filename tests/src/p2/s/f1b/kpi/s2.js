/* 자료2: 복원·되돌리기·양식 넣기가 저장에 실패했을 때 */
const K=require('./k.js'),{ok}=K,fs=require('fs');K.go(async cx=>{
 await cx.seed();const p=await cx.open('host?%23/data');let f=p.K();await K.toasts(f);const kv=()=>p.evaluate(()=>[localStorage.getItem('sqe-kpi-v1'),localStorage.getItem('sqe-mat-v1')]),band=()=>f.evaluate(()=>document.querySelector('#notice').innerText.replace(/\s+/g,' ')),L=()=>p.evaluate(()=>L.filter(m=>m.sqe==='unsaved')),box=()=>f.evaluate(()=>[...document.querySelectorAll('.box')].pop().innerText.replace(/\s+/g,' '));
 const bk=await p.DB('kpi');for(let y=2010;y<2026;y++)for(let m=1;m<=12;m++)bk.rec[y+'-'+String(m).padStart(2,'0')]=JSON.parse(JSON.stringify(bk.rec['2026-12']));
 bk.vendors.push({id:'vNEW',plant:bk.plants[0].id,name:'백업에만있는업체',cats:['용제']});bk.rec['2026-12'].vNEW={rate:1};fs.writeFileSync(K.D+'/big.json',JSON.stringify(bk));
 const rest=async(file)=>{const [c]=await Promise.all([p.waitForEvent('filechooser'),f.click('[data-act=restore]')]);await c.setFiles(file);await p.waitForTimeout(400);await f.click('#ok');await p.waitForTimeout(500)};
 const b0=await box();await K.fill(p,3000);const a=await kv();await K.said(f);await rest(K.D+'/big.json');let t=await K.said(f),z=await kv();
 console.log('     알림:',t);ok(z[0]===a[0],'(전제) KPI는 저장되지 않음');ok(!t.some(x=>/^복원했어요/.test(x))&&/복원하지 않았어요/.test(t[t.length-1]||''),'복원했다고 하지 않음',t[t.length-1]);
 ok(await box()===b0,'화면의 자료도 복원 전으로',await box());ok(z[1]===a[1],'raw data도 그대로',z[1].length+' / '+a[1].length);
 let l=await L();ok(!l.length||l[l.length-1].on===false,'되돌렸으니 저장하지 못한 것은 없음',l);
 await p.screenshot({path:K.D+'/s2_rest.png'});
 /* 저장하지 못한 글이 있을 때 복원이 실패하면 그 글도 남는다 */
 await K.free(p);await f.evaluate(()=>location.hash='#/score');await p.waitForTimeout(500);await f.evaluate(()=>document.querySelector('[data-f="score:all"]').click());await p.waitForTimeout(200);await K.fill(p);
 const why=f.locator('tr[data-row] [data-k=why]').first();await why.click();await why.pressSequentially('저장못한글 '.repeat(20));await p.waitForTimeout(700);await f.evaluate(()=>location.hash='#/data');await p.waitForTimeout(500);
 console.log('     데이터 화면 띠:',await band());ok(/저장하지 못/.test(await band()),'데이터·백업 화면에서도 실패 띠');await p.screenshot({path:K.D+'/s2_data.png'});
 await K.said(f);await rest(K.D+'/big.json');t=await K.said(f);ok(/복원하지 않았어요/.test(t[t.length-1]||''),'두 번째도 실패를 알림',t);await f.evaluate(()=>location.hash='#/score');await p.waitForTimeout(500);
 ok(await f.evaluate(()=>[...document.querySelectorAll('[data-k=why]')].some(x=>/저장못한글/.test(x.value))),'저장하지 못한 글은 화면에 그대로');l=await L();ok(l.length&&l[l.length-1].on===true,'포털에는 아직 저장하지 못했다고',l);
 /* 되돌리기가 실패 */
 await K.free(p);await why.pressSequentially('.');await p.waitForTimeout(700);ok(/저장못한글/.test((await kv())[0]),'(전제) 자리를 비우면 저장됨');
 await K.fill(p);await K.said(f);await f.evaluate(()=>[...document.querySelectorAll('[data-k=why]')].find(x=>/저장못한글/.test(x.value)).closest('tr').querySelector('[data-act=clear]').click());await p.waitForTimeout(300);t=await K.said(f);ok(/지웠어요/.test(t.join()),'지우기는 저장됨',t);
 await K.top(p);await f.click('#toast [data-act=undo]');await p.waitForTimeout(400);t=await K.said(f);ok(!t.some(x=>/^되돌렸어요/.test(x))&&/저장하지 못/.test(t.join()),'저장하지 못한 되돌리기는 되돌렸다고 하지 않음',t);
 await K.free(p);await why.pressSequentially('!');await p.waitForTimeout(700);
 /* 양식 넣기 */
 await f.evaluate(()=>location.hash='#/reply?f=all');await p.waitForTimeout(500);
 const buf=await f.evaluate(async()=>{await SQEAsset.excel();const wb=XL.form('2026-12','');wb.worksheets.forEach(ws=>{for(let r=5;r<=ws.rowCount;r++){ws.getCell(r,7).value='공장에서 적은 현상 '+r+' '+'가'.repeat(300);}});const b=await wb.xlsx.writeBuffer();let s='';new Uint8Array(b).forEach(x=>s+=String.fromCharCode(x));return btoa(s)});fs.writeFileSync(K.D+'/form.xlsx',Buffer.from(buf,'base64'));
 await K.fill(p);await K.said(f);await f.setInputFiles('#formFile',K.D+'/form.xlsx');await p.waitForTimeout(1500);await f.click('#ok');await p.waitForTimeout(500);t=await K.said(f);ok(!t.some(x=>/건을 넣었어요/.test(x))&&/저장하지 못/.test(t.join()),'저장하지 못한 양식은 넣었다고 하지 않음',t);
 ok(await f.evaluate(()=>[...document.querySelectorAll('[data-r=t]')].some(x=>/공장에서 적은/.test(x.value))),'적힌 것은 화면에 남아 있음');
 /* 새로고침하면 묻는다 */
 cx.dlg.length=0;await f.click('h2');await p.reload();await p.waitForTimeout(800);ok(cx.dlg.some(x=>/beforeunload/.test(x)),'저장하지 못한 것이 있으면 새로고침 전에 물음',cx.dlg);f=p.K();
 await K.free(p);cx.dlg.length=0;await f.click('.box h3');await p.reload();await p.waitForTimeout(800);ok(!cx.dlg.length,'저장돼 있으면 묻지 않음');f=p.K();await K.toasts(f);
 /* 자리가 있으면 예전처럼 복원된다 */
 await f.evaluate(()=>location.hash='#/data');await p.waitForTimeout(400);await rest(K.D+'/big.json');t=await K.said(f);ok(/복원했어요/.test(t.join()),'자리가 있으면 복원',t);ok(Object.keys((await p.DB('kpi')).rec).length>190&&(await p.DB('mat')).rows.some(r=>r.supplier==='백업에만있는업체'),'저장됨');
 await f.click('#toast [data-act=undo]');await p.waitForTimeout(400);ok(/되돌렸어요/.test((await K.said(f)).join())&&Object.keys((await p.DB('kpi')).rec).length<20&&!(await p.DB('mat')).rows.some(r=>r.supplier==='백업에만있는업체'),'되돌리기도 그대로');
});
