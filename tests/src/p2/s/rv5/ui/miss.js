// 저장 공간이 가득 차 지우지 못한 줄을 그 뒤에 고치면, 나중에 고친 것이 백업에 들어가고 알림이 사실과 같은지. node miss.js [가 나 다 …]
const K=require('./k.js'),{ok}=K;
const J=JSON.stringify,only=process.argv.slice(2);
const T={
/* 지우기 실패 → 같은 줄을 고침 */
async 가(cx){const {p,f}=await open(cx),l=await line(p,f);await del(f,l);await K.matRow(f,l[0],{memo:'지우려다 고친 줄'});
 ok((await K.t(f)).some(t=>/저장하지 못했어요/.test(t)),'가 고친 것도 저장하지 못함');let b=await one(p,f);ok(l.every(i=>row(b.d,i)&&row(b.d,i).memo==='지우려다 고친 줄'),'가 백업에 고친 줄이 있음',l.map(i=>(row(b.d,i)||{}).memo));ok(/저장하지 못한 변경도 들어 있어요/.test(b.t),'가 알림',b.t);ok(!b.d.log.some(o=>o.op==='del'&&l.includes(o.id)),'가 지운 일로 적지 않음');
 b=await all(p);ok(l.every(i=>row(b.d.data.mat,i)&&row(b.d.data.mat,i).memo==='지우려다 고친 줄'),'가 전체 백업에도');ok(/저장하지 못한 기록도 담았어요/.test(b.t),'가 전체 백업 알림',b.t);
 /* 창을 저장하지 않고 닫으면 고친 것은 버리고, 지우려던 것만 남는다 */
 await K.matClose(f);if(await f.locator('#drop').count())await f.click('#drop');await f.waitForTimeout(300);ok(!await f.locator('#drawer-root [data-act="save-row"]').count(),'가 창이 닫힘');b=await one(p,f);ok(!l.some(i=>row(b.d,i))&&/들어 있어요/.test(b.t),'가 창을 닫으면 지운 채로',b.t)},
/* 지우기 → 거래 종료 → 다시 지우기: 마지막에 한 일이 이긴다 */
async 나(cx){const {p,f}=await open(cx),l=await line(p,f);await del(f,l);await end(f,l);let b=await one(p,f);ok(l.every(i=>row(b.d,i)&&row(b.d,i).off)&&/변경도 들어 있어요/.test(b.t),'나 지우려다 거래 종료로 바꾼 줄',[l.map(i=>(row(b.d,i)||{}).off),b.t]);
 await del(f,l);b=await one(p,f);ok(!l.some(i=>row(b.d,i))&&/변경도 들어 있어요/.test(b.t),'나 다시 지우면 지운 채로',b.t);
 /* 자리가 나면 다음에 저장한 것만 들어가고, 못 한 것은 그대로 알린다 */
 await p.evaluate(()=>{window.top.__full=0});ok(J((await p.DB('mat')).rows)===J(cx.was),'나 저장된 자료는 그대로')},
/* 다른 줄을 고친 것이 지우기를 물리지 않는다: 담당자는 같은 공급사의 줄에 함께 적힌다 */
async 다(cx){const {p,f}=await open(cx),l=await line(p,f),s=cx.was.find(r=>r.id===l[0]).supplier,o=cx.was.find(r=>r.supplier===s&&!l.includes(r.id));ok(!!o,'다 같은 공급사의 다른 줄이 있음');await del(f,l);await K.matRow(f,o.id,{contact:'새 담당'});const b=await one(p,f);ok(!l.some(i=>row(b.d,i))&&row(b.d,o.id).contact==='새 담당'&&/변경도 들어 있어요/.test(b.t),'다 지운 줄은 지운 채, 다른 줄의 담당자만',b.t)},
/* 앞서 못 한 일로 다른 줄에 합쳐진 줄은 그 뒤에 고친 것을 넣을 수 없다. 그러면 들어 있다고 하지 않는다 */
async 라(cx){const {p,f}=await open(cx,()=>{const k='sqe-mat-v1',d=JSON.parse(localStorage.getItem(k)),r=i=>d.rows.find(r=>r.id===i);r('zz1').plant='';r('zz0').off='2026-12-01';localStorage.setItem(k,JSON.stringify(d))}),l=await line(p,f);
 await f.evaluate(()=>{const s=document.createElement('select');s.setAttribute('data-pf','zz1');s.innerHTML='<option value="A공장">A공장</option>';document.querySelector('#view').appendChild(s);s.value='A공장';s.dispatchEvent(new Event('change',{bubbles:true}));s.remove()});await f.waitForTimeout(300);ok(/저장하지 못했어요/.test((await K.t(f)).join()),'라 공장 적기를 저장하지 못함');
 let b=await one(p,f);ok(!row(b.d,'zz1')&&!!row(b.d,'zz0')&&/변경도 들어 있어요/.test(b.t),'라 한 줄로 합쳐짐',[b.t,row(b.d,'zz0')]);await end(f,l);
 b=await one(p,f);ok(!row(b.d,'zz1')&&/넣지 못한 것이 있어요/.test(b.t)&&!/들어 있어요/.test(b.t),'라 넣지 못한 것이 있다고 알림',[b.t,row(b.d,'zz0')]);b=await all(p);ok(/원자재 raw data에서 저장하지 못한 변경 가운데 넣지 못한 것이 있어요/.test(b.t)&&!/담았어요/.test(b.t),'라 전체 백업도',b.t)},
/* 같은 엑셀을 두 번 넣으려다 못 하면 줄은 한 번만 들어가고, 빠진 것이 있다고 하지 않는다 */
async 마(cx){const {p,f}=await open(cx);await f.click('[data-act="import"]');await f.setInputFiles('#imFile',{name:'a.csv',mimeType:'text/csv',buffer:Buffer.from('공급사,원자재명,원자재 종류,공장,비고\n새로운상사,엑셀 원료,용제,A공장,하나\n새로운상사,엑셀 원료,용제,B공장,둘\n')});
 for(let i=0;i<2;i++){await f.locator('[data-act="im-go"]').click();await f.waitForTimeout(400);if(await f.locator('#modal-root #ok').count())await f.click('#modal-root #ok');await f.waitForTimeout(200);ok(/저장하지 못했어요/.test((await K.t(f)).join()),'마 엑셀 등록을 저장하지 못함 '+(i+1))}
 const b=await one(p,f),l=b.d.rows.filter(r=>r.name==='엑셀 원료');ok(J(l.map(r=>r.plant+r.memo).sort())===J(['A공장하나','B공장둘']),'마 백업에 두 줄',l);ok(/변경도 들어 있어요/.test(b.t),'마 알림',b.t)},
};
const row=(d,i)=>d.rows.find(r=>r.id===i);
async function open(cx,fix){const s=await cx.seed(undefined,()=>{const k='sqe-mat-v1',d=JSON.parse(localStorage.getItem(k)),r=d.rows.find(r=>r.supplier&&r.plant);['A공장','B공장'].forEach((p,i)=>d.rows.push({id:'zz'+i,category:r.category,name:'지울 원료',supplier:r.supplier,plant:p,maker:'',code:r.code||'',contact:r.contact||'',itemCode:'',spec:'',memo:'',at:'2026-12-01'}));localStorage.setItem(k,JSON.stringify(d))});if(fix)await s.evaluate(fix);
 const p=await cx.tab('SQE_portal.html#/app/mat/list',1500),f=p.F('mat');cx.was=(await p.DB('mat')).rows;await p.evaluate(()=>{window.top.__full=true});await K.t(f);return {p,f}}
async function line(p,f){const l=cx0(await p.DB('mat'));ok(l.length===2,'지울 줄이 있음',l);return l}
const cx0=d=>d.rows.filter(r=>r.name==='지울 원료').map(r=>r.id);
async function del(f,l){await K.hash(f,'#/list?row='+l[0]);await f.waitForSelector('#drawer-root [data-act="del-row"]');await f.click('#drawer-root [data-act="del-row"]');await f.waitForSelector('#modal-root #ok');await f.click('#modal-root #ok');await f.waitForTimeout(400);ok(/저장하지 못했어요/.test((await K.t(f)).join()),'지우지 못함')}
async function end(f,l){await K.hash(f,'#/list');await f.locator('tr:has([data-ck="'+l[0]+'"]) [data-ck]').first().check();await f.waitForTimeout(150);await f.click('[data-b="off"]');await f.waitForTimeout(300);ok(/저장하지 못했어요/.test((await K.t(f)).join()),'거래 종료도 저장하지 못함');await f.click('[data-b="x"]').catch(()=>{})}
/* 이 화면의 백업 받기. 창이 열린 채로 누른 것처럼 주소를 옮기지 않는다 */
async function one(p,f){await p.evaluate(()=>{window.__bk=null});await K.t(f);await f.evaluate(()=>{const b=document.createElement('button');b.setAttribute('data-act','backup');document.querySelector('#view').appendChild(b);b.click();b.remove()});await K.until(p,()=>!!window.__bk);await p.waitForTimeout(200);return {d:JSON.parse(await p.evaluate(()=>window.__bk)),t:(await K.t(f)).join(' / ')}}
/* 포털의 전체 백업. 알림이 있는 띠의 '백업 받기'와 같은 길 */
async function all(p){await p.evaluate(()=>{window.__bk=null});await K.t(p);await p.F('mat').evaluate(()=>document.querySelector('#notice [data-act="backup-all"]').click());await K.until(p,()=>!!window.__bk);await p.waitForTimeout(300);return {d:JSON.parse(await p.evaluate(()=>window.__bk)),t:(await K.t(p)).join(' / ')}}
(async()=>{for(const k of Object.keys(T))if(!only.length||only.includes(k))await K.go('저장 못 한 줄 '+k,T[k])})();
