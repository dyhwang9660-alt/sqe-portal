/* 자료1: 저장에 실패했을 때 성공 알림이 덮는 곳. 하나씩 해 보고 알림을 모두 받아 적는다 */
const T=require('./lib.js'),{ok}=T;const fs=require('fs');
(async()=>{const b=await T.K.chromium.launch();const p=await T.start(b,'host.html',{vp:{width:1440,height:900}});let f=T.frame(p);const w=t=>p.waitForTimeout(t||200);
const go=async h=>{await f.evaluate(h=>location.hash=h,h);await w(500)};
const watch=()=>f.evaluate(()=>{window.TL=[];if(!window.OB){window.OB=1;new MutationObserver(()=>{const t=document.getElementById('toast');if(t.classList.contains('show')&&TL[TL.length-1]!==t.textContent)TL.push(t.textContent)}).observe(document.getElementById('toast'),{attributes:true,childList:true,characterData:true,subtree:true})}});
const seen=async()=>{const a=await f.evaluate(()=>window.TL),t=await T.toast(f);return{all:a,now:t.t,err:t.err,ce:t.ce}};
const uns=async()=>(await T.log(p)).filter(m=>m.sqe==='unsaved').map(m=>m.on);
// 1) 백업 받기
await go('#/data');await T.fill(f);await watch();
const [dl]=await Promise.all([p.waitForEvent('download'),f.locator('[data-act="backup"]').click()]);await w(300);let s=await seen();console.log('백업',s);
ok(/저장하지 못/.test(s.now),'데이터 화면 백업: 저장하지 못했다는 말이 남아 있음',s.now);ok(JSON.parse(fs.readFileSync(await dl.path())).audits.length===9,'파일은 받음');
// 2) 복원 (지금보다 큰 백업)
const was=await f.evaluate(()=>[localStorage.getItem('sqe-audit-v1'),localStorage.getItem('sqe-mat-v1')]);
const big=JSON.parse(was[0]);for(let i=0;i<300;i++)big.audits.push(Object.assign({},big.audits[0],{id:'b'+i,no:'AU-2027-'+(100+i),materials:['새 원자재 '+(i%3)],summary:'큰 백업 '.repeat(20)}));big.suppliers.push({id:'sx',name:'새업체',code:'',materials:[{category:'용제',name:'새 원자재 0'}]});
fs.writeFileSync(T.D+'big.json',JSON.stringify(big));
const mem=()=>f.evaluate(()=>document.querySelector('.view').innerText);
p.on('dialog',d=>d.accept());
await watch();await f.locator('#restoreFile').setInputFiles(T.D+'big.json');await w(300);await f.locator('#modal-root .btn.danger, #modal-root .btn.primary').last().click();await w(500);s=await seen();console.log('복원',s);
ok(!/복원했어요/.test(s.all.join())&&/복원하지 않았어요/.test(s.now)&&s.err,'복원 실패를 알림',s.all);
await go('#/audits');const cnt=await f.locator('.count b').innerText();ok(cnt==='9','화면의 자료도 복원 전으로',cnt);
const now=await f.evaluate(()=>[localStorage.getItem('sqe-audit-v1'),localStorage.getItem('sqe-mat-v1')]);ok(now[0]===was[0],'저장된 AUDIT 자료 그대로');ok(now[1]===was[1],'raw data도 그대로');
console.log('  unsaved',await uns());
// 3) 구성 편집 되돌리기
await T.free(f);await go('#/config/list');await w(500);
const hid=()=>f.evaluate(()=>JSON.parse(localStorage.getItem('sqe-audit-v1')).cfg.columns.map(c=>JSON.stringify(c)).join());
await f.locator('.ce [data-ce="on:list:endDate"], [data-ce="on:list:endDate"]').first().click();await w(400);s=await seen();ok(/넣었어요/.test(s.ce),'구성 고치기(저장됨)',s.ce);const h1=await hid();
await T.fill(f);await f.evaluate(()=>{const k='sqe-audit-v1',t=localStorage.getItem(k);localStorage.setItem(k,t.slice(0,-1)+' '.repeat(0)+'}')});
// 되돌리기가 저장에 실패하게: 쓰는 것을 막는다
await f.evaluate(()=>{window._si=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='sqe-audit-v1')throw new DOMException('full','QuotaExceededError');return window._si.call(this,k,v)}});
await watch();await f.locator('[data-ce="undo"]').first().click();await w(400);s=await seen();console.log('되돌리기',s);ok(!s.ce&&/저장하지 못했어요/.test(s.now)&&s.err,'구성 되돌리기: 되돌렸다는 말 대신 실패를 알림',s);
await f.locator('[data-ce="on:list:topic"]').first().click();await w(400);s=await seen();ok(!s.ce&&/저장하지 못했어요/.test(s.now),'구성 고치기: 실패만 알림',s);
await f.evaluate(()=>{Storage.prototype.setItem=window._si});await f.locator('[data-ce="undo"]').first().click();await w(400);s=await seen();ok(/되돌렸어요/.test(s.ce),'다시 저장되면 되돌렸다고 알림',s);console.log('  unsaved',await uns());
ok(!p.errs.length,'화면 오류 없음',p.errs);
await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
