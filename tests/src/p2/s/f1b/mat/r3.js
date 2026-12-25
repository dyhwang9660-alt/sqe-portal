/* 진짜 포털과 이어서: 저장 공간을 채우고 raw data에서 고친 뒤 왼쪽 아래 전체 백업 */
const K=require('./k.js'),fs=require('fs'),say=K.say,W=(p,t)=>p.waitForTimeout(t);let bad=0;const ok=(c,t)=>{if(!c)bad++;console.log((c?'  ok  ':'  NG  ')+t)};
K.run(async b=>{const cx=await K.ctx(b);await cx.seed();const p=await cx.open('SQE_portal.html#/app/mat/list',1800),f=K.frame(p,'mat');
const foot=()=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>/백업 받기/.test(e.innerText)).map(e=>e.innerText.replace(/\s+/g,' ')).join(' | '));
say('왼쪽 아래',await foot());await K.fill(p);
const row=f.locator('table.raw tbody tr[data-row]:not(.fd)',{hasText:'NMP'}).first();await row.click();await W(p,400);await f.fill('#drawer-root [data-v=memo]','꽉찼을때적은비고');await f.click('[data-act=save-row]');await W(p,400);
say('화면 알림',await f.innerText('#toast'));say('왼쪽 아래',await foot());ok(/저장하지 못한 기록이 있어요/.test(await foot()),'왼쪽 아래 글');await p.screenshot({path:'s/portal_miss.png'});
await f.click('.dr-h .ib');await W(p,300);await f.locator('#modal-root .md-f [data-act=close]').click();await W(p,300);
await p.locator('button').filter({hasText:/백업 받기/}).first().click();await W(p,500);const [d]=await Promise.all([p.waitForEvent('download'),p.click('#modal-root [data-bk=take]')]);const j=JSON.parse(fs.readFileSync(await d.path(),'utf8'));await W(p,300);
ok(j.sqe==='all'&&j.data.mat.rows.some(r=>r.name==='NMP'&&r.memo==='꽉찼을때적은비고'),'전체 백업에 들어 있다');say('포털 알림',await p.innerText('#toast'));ok(/저장하지 못한 기록도/.test(await p.innerText('#toast')),'알림이 사실대로');fs.writeFileSync('s/all.json',JSON.stringify(j));
/* 화면 띠의 단추로도 */await p.keyboard.press('Escape');await W(p,400);say('창',await p.evaluate(()=>document.querySelector('#modal-root').innerText.slice(0,80)));
cx.dlg.length=0;await p.evaluate(()=>localStorage.removeItem('zz_fill'));await f.click('[data-act=save-row]');await W(p,500);say('저장 뒤 왼쪽 아래',await foot());ok(!/저장하지 못한/.test(await foot())&&(await K.DB(p,'mat')).rows.some(r=>r.memo==='꽉찼을때적은비고'),'저장되면 글이 돌아온다');
/* 그 파일로 복원 */const c2=await K.ctx(b);await c2.seed();const q=await c2.open('pages/materials.html#/data',900);await q.setInputFiles('#restoreFile','s/all.json');await W(q,300);await q.click('#modal-root #ok');await W(q,500);ok((await K.DB(q,'mat')).rows.some(r=>r.memo==='꽉찼을때적은비고'),'그 파일로 복원하면 적은 것이 돌아온다 '+await q.innerText('#toast'));
console.log(bad?'실패 '+bad:'모두 통과')});
