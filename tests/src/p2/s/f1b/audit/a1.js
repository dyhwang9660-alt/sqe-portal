/* 자료1: 저장하지 못한 자료 알리기(unsaved)와 넘겨주기(dump), 성공 알림이 실패 알림을 덮지 않는지, 복원 실패 */
const T=require('./lib.js'),{ok}=T;
(async()=>{const b=await T.K.chromium.launch();const vp={width:1440,height:900};
const p=await T.start(b,'host.html',{vp});let f=T.frame(p);const w=t=>p.waitForTimeout(t||200);
const uns=async()=>(await T.log(p)).filter(m=>m.sqe==='unsaved').map(m=>m.on);
const dump=async id=>{await p.evaluate(id=>document.getElementById('f').contentWindow.postMessage({sqe:'dump',id},'*'),id);await w(150);return (await T.log(p)).filter(m=>m.sqe==='dump'&&m.id===id)};
ok(JSON.stringify(await uns())==='[]','처음에는 아무 말도 없음',await uns());
let d=await dump('q0');ok(d.length===1&&d[0].text===await f.evaluate(()=>localStorage.getItem('sqe-audit-v1')),'저장이 된 상태에서 물어도 저장된 글과 같은 글',d.length);
// 가득 채우고 지적 상태를 바꾼다
await T.fill(f);
await f.locator('tr[data-audit="a0"]').click();await w(400);await f.selectOption('[data-fst="1"]','개선 중');await w(200);
let t=await T.toast(f);console.log(t);ok(/저장하지 못했어요/.test(t.t)&&t.err,'지적 상태: 실패 알림',t.t);ok(/bad/.test(t.cls),'왼쪽 아래 저장 실패');
ok((await T.db(f)).audits.find(a=>a.id==='a0').findings[1].status==='완료','저장된 값은 그대로');
ok(JSON.stringify(await uns())==='[true]','포털에 unsaved on:true 한 번',await uns());
await f.locator('.drawer [data-act="close-drawer"]').first().click();await w(300);await f.evaluate(()=>location.hash='#/materials');await w(500);await f.locator('[data-fav="s0"]').last().click();await w();ok(/저장하지 못했어요/.test((await T.toast(f)).t),'별표도 실패 알림');ok(JSON.stringify(await uns())==='[true]','또 실패해도 다시 보내지 않음',await uns());
d=await dump('q1');let o=d[0]&&JSON.parse(d[0].text);ok(o&&o.suppliers.find(x=>x.id==='s0').fav===true&&o.audits.find(a=>a.id==='a0').findings[1].status==='개선 중','dump 답에 저장하지 못한 것이 들어 있음',d.length);
ok(o&&o.version===1&&Array.isArray(o.suppliers)&&!o.app,'localStorage에 들어갈 모양 그대로');
// 다른 웹 주소에서 온 요청에는 답하지 않는다 (iframe 안 화면은 부모만 받으므로 창 자신이 보낸 것)
await f.evaluate(()=>window.postMessage({sqe:'dump',id:'self'},'*'));await w();ok(!(await T.log(p)).some(m=>m.id==='self'),'부모가 아닌 곳의 요청에는 답하지 않음');
// 자리가 생긴 뒤 다시 저장
await T.free(f);await f.evaluate(()=>location.hash='#/audits');await w(500);await f.locator('tr[data-audit="a0"]').click();await w(400);await f.selectOption('[data-fst="0"]','완료');await w(300);
ok(JSON.stringify(await uns())==='[true,false]','다시 저장되면 on:false',await uns());o=await T.db(f);ok(o.audits.find(a=>a.id==='a0').findings[0].status==='완료'&&o.audits.find(a=>a.id==='a0').findings[1].status==='개선 중'&&o.suppliers.find(x=>x.id==='s0').fav,'못 했던 것까지 저장됨');
t=await T.toast(f);ok(!/bad/.test(t.cls)&&/바꿨어요/.test(t.t),'성공 알림과 표시',t);
ok(!p.errs.length,'화면 오류 없음',p.errs);
await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
