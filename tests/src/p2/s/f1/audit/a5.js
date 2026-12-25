/* 포털 안에서 */
const K=require('../../aud/kit.js'),fs=require('fs');let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(c||x===undefined?'':' → '+JSON.stringify(x)))};
(async()=>{const b=await K.chromium.launch();const errs=[];
const p=await K.start(b,'SQE_portal.html#/app/audit/materials?name=PGMEA',{vp:{width:1440,height:900},t:1800});p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
const f=()=>K.frame(p,'audit'),w=t=>p.waitForTimeout(t||500),T=s=>f().locator(s).innerText();
ok(/PGMEA/.test(await T('#view'))&&!/NMP/.test(await T('#view')),'포털 주소 materials?name=');
await f().locator('.fsel.on .fx').click();await w();ok(await f().evaluate(()=>location.hash)==='#/materials'&&/NMP/.test(await T('#view')),'조건을 빼면 모두 보임',p.url());
await p.evaluate(()=>{location.hash='#/app/audit/materials?name='+encodeURIComponent('Thinner EL-7')});await w(700);ok(/Thinner/.test(await T('#view'))&&!/NMP/.test(await T('#view')),'열려 있는 채로 주소만 바꿔도 걸러짐');
ok(await f().evaluate(()=>getComputedStyle(document.querySelector('#quick')).display)==='none'&&await f().locator('#btnAddSup').count()===1,'모아 보기는 숨고 +는 그대로');
ok(await f().locator('#barActs button').count()===1&&/raw data에서 고치기/.test(await T('#barActs')),'위쪽 단추 하나');
await p.evaluate(()=>{window.got=[];addEventListener('message',e=>{if(e.data&&e.data.sqe==='backup')got.push(e.data)},true)});
const dl=p.waitForEvent('download',{timeout:5000}).catch(()=>null);await f().locator('#notice button').first().click();const d=await dl;await w(700);ok((await p.evaluate(()=>got.length))===1,'띠의 단추가 포털에 전체 백업을 청함',await p.evaluate(()=>got));console.log('  포털이 받은 뒤 내려받기:',d?d.suggestedFilename():'없음','띠:',JSON.stringify((await T('#notice')).trim()));
if(d){await d.saveAs(__dirname+'/portal_all.json');const j=JSON.parse(fs.readFileSync(__dirname+'/portal_all.json','utf8'));console.log('  전체 백업',j.sqe,j.version,Object.keys(j.data||{}));
 await p.evaluate(()=>{location.hash='#/app/audit/data'});await w(700);ok(/네 자료를 한 번에 받으려면/.test(await T('#view')),'데이터 화면의 포털 안내',(await T('#view')).slice(0,300));await f().locator('#restoreFile').setInputFiles(__dirname+'/portal_all.json');await w(500);ok(/AUDIT 9건/.test(await T('.modal .md-b')),'포털 전체 백업으로 복원',await T('#toast'));await p.keyboard.press('Escape')}
// 일정·체크시트가 이어진 AUDIT 지우기 글
await p.evaluate(()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));const a=s.audits.find(a=>a.id==='a2');a.planId='px';s.plans.push({id:'px',ym:'2026-10',date:'2026-10-14',endDate:'',supplierId:a.supplierId,materials:a.materials,kind:'정기',topic:'이은 일정',ours:'',memo:'',status:'예정',auditId:'a2'});localStorage.setItem(k,JSON.stringify(s))});await p.reload();await w(1500);
await p.evaluate(()=>{location.hash='#/app/audit/audits'});await w(700);await f().locator('[data-audit="a2"]').first().click();await w();await f().locator('[data-act="del-audit"]').click();await w(300);const dt=await T('.modal .md-b');ok(/되돌릴 수 없어요/.test(dt)&&/일정/.test(dt),'이어진 일정이 있는 AUDIT 지우기 글',dt);console.log('  ',dt.replace(/\n/g,' / '));
await f().locator('#cfOk').click();await w();const s=await K.DB(p,'audit');ok(!s.audits.some(a=>a.id==='a2')&&s.plans.find(x=>x.id==='px').auditId===null,'지운 뒤 일정은 남고 이음이 풀림',s.plans.find(x=>x.id==='px'));
// 원자재가 많은 업체
await p.evaluate(()=>{const m=JSON.parse(localStorage.getItem('sqe-mat-v1'));for(let i=0;i<12;i++)m.rows.push({id:'k'+i,supplier:'온새미테크',code:'',contact:'',name:'경화제 '+(i+1)+'호',category:'경화제',plant:'A공장',itemCode:'',spec:'',memo:''});localStorage.setItem('sqe-mat-v1',JSON.stringify(m))});await p.reload();await w(1500);await p.evaluate(()=>{location.hash='#/app/audit/supplier/s7'});await w(800);
console.log('  원자재 13종',await f().evaluate(()=>document.querySelector('.sec-h h2').innerText+' / '+document.querySelectorAll('.sup-rows tbody tr').length+'줄 / '+[...document.querySelectorAll('#view button')].map(b=>b.innerText.trim()).join(',')));
// 구성 기본값으로 되돌려도 목적은 꺼짐
await p.evaluate(()=>{location.hash='#/app/audit/config/form'});await w(900);const rb=f().locator('button:has-text("기본값")').first();await rb.click();await w(500);const c=(await K.DB(p,'audit')).cfg;ok(!c.layout.some(l=>l.key==='purpose'),'기본값에도 목적은 꺼져 있음');
console.log(`-- ${n-bad}/${n} 오류 ${errs.length}`,errs.slice(0,3));await b.close()})();
