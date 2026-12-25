/* 4번: 창 닫기 전에 묻기, 첫 칸, Tab */
const K=require('../../aud/kit.js');let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(c||x===undefined?'':' → '+JSON.stringify(x)))};
(async()=>{const b=await K.chromium.launch();const errs=[];
const p=await K.start(b,'SQE_portal.html#/app/audit/audits',{vp:{width:1440,height:900},t:1800});p.on('pageerror',e=>errs.push(String(e)));
let ans=true,msgs=[];p.on('dialog',async d=>{msgs.push(d.type()+':'+d.message());ans?await d.accept():await d.dismiss()});
const f=()=>K.frame(p,'audit'),open=()=>f().evaluate(()=>!!document.querySelector('#modal-root').innerHTML),act=()=>f().evaluate(()=>{const a=document.activeElement;return a.id||a.getAttribute('data-act')||a.tagName}),w=t=>p.waitForTimeout(t||150);
const reg=async()=>{await f().locator('#barActs [data-act="new-audit"]').click();await w(250)};
await reg();ok(await act()==='fSup','등록 창의 첫 칸(협력사)이 잡힘',await act());
const an=await f().evaluate(()=>document.getAnimations().filter(a=>a.effect.target&&a.effect.target.closest&&a.effect.target.closest('#modal-root')).length);console.log('  창 움직임',an);
let out=0,seen=new Set();for(let i=0;i<60;i++){await p.keyboard.press('Tab');const s=await f().evaluate(()=>{const a=document.activeElement;return a.closest('.modal')?1:0});if(!s)out++}ok(out===0,'Tab 60번 동안 창 안에만',out);
await p.keyboard.press('Shift+Tab');ok(await f().evaluate(()=>!!document.activeElement.closest('.modal')),'Shift+Tab도 창 안');
await p.keyboard.press('Escape');await w();ok(!await open()&&!msgs.length,'적은 것이 없으면 묻지 않고 닫힘',msgs);ok(await act()==='new-audit','닫으면 누른 단추로 초점이 돌아감',await act());
const ways=[['Esc',()=>p.keyboard.press('Escape')],['취소',()=>f().locator('.md-f [data-act="close-modal"]').click()],['X',()=>f().locator('.md-h .ib').click()],['바깥',()=>f().locator('.scrim').click({position:{x:8,y:300}})]];
for(const [nm,go] of ways){await reg();await f().locator('[data-fk="topic"]').fill('적던 글');msgs=[];ans=false;await go();await w();ok(msgs.length===1&&/저장하지 않은 내용이 있어요/.test(msgs[0])&&await open()&&await f().locator('[data-fk="topic"]').inputValue()==='적던 글',nm+': 물어보고, 그대로 두기',msgs);ans=true;await go();await w();ok(!await open(),nm+': 닫기를 고르면 닫힘')}
for(const [nm,go] of ways){await reg();msgs=[];await go();await w();ok(!msgs.length&&!await open(),nm+': 적은 것이 없으면 바로 닫힘',msgs)}
ok(await f().evaluate(()=>document.querySelector('#modal-root').innerHTML===''&&!document.body.classList.contains('lock')),'닫힌 뒤 화면이 풀림');
// 저장은 묻지 않는다
await reg();await f().selectOption('#fSup','s6');await f().locator('[data-fk="topic"]').fill('시험 등록');msgs=[];await f().locator('#fSave').click();await w(500);ok(!msgs.length&&!await open(),'저장하면 묻지 않음',msgs);await p.keyboard.press('Escape');await w(300);
// 일정 창
await f().evaluate(()=>{location.hash='#/plan/list'});await w(500);await f().locator('[data-act="pl-new"]').first().click();await w(200);await f().locator('#pTopic').fill('일정 글');msgs=[];ans=false;await p.keyboard.press('Escape');await w();ok(msgs.length===1&&await open(),'일정 창도 물어봄',msgs);
// 포털 메뉴로 옮겨 가기
msgs=[];await p.evaluate(()=>{location.hash='#/app/audit/dash'});await w(500);ok(msgs.length>=1&&await open(),'메뉴로 옮겨 갈 때도 물어봄',msgs);
// 새로고침·닫기
msgs=[];ans=false;await p.close({runBeforeUnload:true});await w(500).catch(()=>{});ok(msgs.some(m=>m.startsWith('beforeunload')),'적다가 닫으면 브라우저가 물어봄',msgs);
await b.close();
// 이어진 일정 창의 단추, raw data로 가기, 단독 화면
const b2=await K.chromium.launch();const q=await K.start(b2,'pages/audit.html#/plan/list',{t:900});q.on('pageerror',e=>errs.push(String(e)));msgs=[];ans=false;q.on('dialog',async d=>{msgs.push(d.type()+':'+d.message());ans?await d.accept():await d.dismiss()});
await q.evaluate(()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));s.plans.push({id:'p9',ym:'2026-12',date:'2026-12-10',endDate:'',supplierId:'s3',materials:['PGMEA'],kind:'정기',topic:'이은 일정',ours:'',memo:'',status:'예정',auditId:'a8'});s.audits.find(a=>a.id==='a8').planId='p9';localStorage.setItem(k,JSON.stringify(s))});await q.reload();await q.waitForTimeout(800);
const o2=()=>q.evaluate(()=>!!document.querySelector('#modal-root').innerHTML);
await q.locator('[data-plan="p9"] .sup-nm').click();await q.waitForTimeout(250);await q.locator('#pOpenA').click();await q.waitForTimeout(400);ok(!msgs.length&&!await o2()&&await q.locator('.drawer').count()===1,'이력 보기: 적은 것이 없으면 바로 상세',msgs);
await q.keyboard.press('Escape');await q.waitForTimeout(400);
await q.locator('[data-plan="p9"] .sup-nm').click();await q.waitForTimeout(250);await q.locator('#pTopic').fill('고친 글');await q.locator('#pOpenA').click();await q.waitForTimeout(200);ok(msgs.length===1&&await o2(),'이력 보기: 적은 것이 있으면 물어봄',msgs);
msgs=[];await q.locator('#pUnlink').click();await q.waitForTimeout(200);ok(msgs.length===1&&await o2()&&(await K.DB(q,'audit')).plans.find(p=>p.id==='p9').auditId==='a8','연결 끊기: 그대로 두기를 고르면 끊지 않음',msgs);
msgs=[];await q.locator('#pDel').click();await q.waitForTimeout(200);ok(msgs.length===1&&await o2(),'삭제도 적던 것을 먼저 물어봄',msgs);
ans=true;await q.locator('#pUnlink').click();await q.waitForTimeout(300);ok((await K.DB(q,'audit')).plans.find(p=>p.id==='p9').auditId===null&&!await o2(),'연결 끊기');
// 바깥을 눌러 글자를 끌어 고르다 놓아도 닫히지 않는지: 창 안에서 누르고 바깥에서 떼기
await q.locator('[data-act="pl-new"]').first().click();await q.waitForTimeout(400);const bx=await q.locator('.modal').boundingBox();msgs=[];await q.mouse.move(bx.x+60,bx.y+bx.height-100);await q.mouse.down();await q.mouse.move(20,300,{steps:4});await q.mouse.up();await q.waitForTimeout(200);ok(await o2(),'창 안에서 누르고 바깥에서 떼면 닫히지 않음');
await q.keyboard.press('Escape');
await q.goto('http://m.test/pages/audit.html#/materials');await q.waitForTimeout(500);await q.locator('[data-edit-sup="s0"]').first().click();await q.waitForTimeout(200);ok(await q.locator('.md-h h3').innerText()==='한빛케미칼 · 메모'&&await q.evaluate(()=>document.activeElement.id)==='sMemo','메모 창 이름과 첫 칸');ok(await q.locator('#sChem').count()===0,'CHEMICAL 칸 없음');
await q.locator('#sMemo').fill('메모 시험');await q.locator('#sSave').click();await q.waitForTimeout(300);const s0=(await K.DB(q,'audit')).suppliers.find(s=>s.id==='s0');ok(s0.memo==='메모 시험'&&s0.chemical===true,'메모만 바뀌고 chemical 값은 그대로',s0);
console.log(`-- ${n-bad}/${n} 오류 ${errs.length}`,errs.slice(0,3));await b2.close()})();
