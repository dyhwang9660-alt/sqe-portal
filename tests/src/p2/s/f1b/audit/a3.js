/* 자료1 이어서: 복원(raw data만 저장될 만큼 자리가 남은 때·성공·전체 백업 파일), 다른 탭이 덮은 때, 열 때부터 실패, 주소가 다른 요청 */
const T=require('./lib.js'),{ok}=T,fs=require('fs');
(async()=>{const b=await T.K.chromium.launch();const p=await T.start(b,'host.html',{vp:{width:1440,height:900}});let f=T.frame(p);const w=t=>p.waitForTimeout(t||200);
const go=async h=>{await f.evaluate(h=>location.hash=h,h);await w(500)};const uns=async()=>(await T.log(p)).filter(m=>m.sqe==='unsaved').map(m=>m.on);
const LS=()=>f.evaluate(()=>[localStorage.getItem('sqe-audit-v1'),localStorage.getItem('sqe-mat-v1')]);
const rst=async file=>{await go('#/data');await f.locator('#restoreFile').setInputFiles(file);await w(300);if(await f.locator('#cfOk').count()){await f.locator('#cfOk').click();await w(500)}return T.toast(f)};
const was=await LS();const small=JSON.parse(was[0]);small.audits.push(Object.assign({},small.audits[0],{id:'n1',no:'AU-2026-901',supplierId:'sx',materials:['새 원자재 Q']}));small.suppliers.push({id:'sx',name:'새업체 하나',code:'',contact:'',memo:'',materials:[{category:'용제',name:'새 원자재 Q'}]});
const big=JSON.parse(JSON.stringify(small));for(let i=0;i<200;i++)big.audits.push(Object.assign({},big.audits[0],{id:'b'+i,no:'AU-2027-'+(100+i),summary:'큰 백업 '.repeat(20)}));
fs.writeFileSync(T.D+'small.json',JSON.stringify(small));fs.writeFileSync(T.D+'big2.json',JSON.stringify(big));fs.writeFileSync(T.D+'all.json',JSON.stringify({sqe:'all',version:1,at:'2026-12-24 10:30',data:{mat:null,rm:null,audit:small,kpi:null}}));
// 1) raw data 줄은 들어갈 만큼, AUDIT은 못 들어갈 만큼만 남긴다. raw data에 쓴 적이 있는지도 본다
await T.fill(f,3000);await f.evaluate(()=>{window.W=[];const s=Storage.prototype.setItem;window._s=s;Storage.prototype.setItem=function(k,v){try{s.call(this,k,v);W.push(k+':ok:'+v.length)}catch(e){W.push(k+':no');throw e}}});
let t=await rst(T.D+'big2.json');console.log(t.t,await f.evaluate(()=>W));let now=await LS();
ok(/복원하지 않았어요/.test(t.t)&&t.err,'실패를 알림');ok(now[0]===was[0],'AUDIT 자료 그대로');ok(now[1]===was[1],'raw data에 올라갔던 줄이 도로 빠짐');ok(JSON.stringify(await uns())==='[]','저장된 자료를 보고 있으므로 on:true를 보내지 않음',await uns());
await go('#/materials');ok(!(await f.locator('#view').innerText()).includes('새업체 하나'),'화면에도 새업체가 없음');
await f.evaluate(()=>{Storage.prototype.setItem=_s});
// 2) 저장하지 못한 것을 든 채 복원에 실패하면 그것이 남아 있어야 한다
await T.free(f);await T.fill(f,0);await f.locator('[data-fav="s0"]').last().click();await w();ok(JSON.stringify(await uns())==='[true]','저장 실패',await uns());
t=await rst(T.D+'big2.json');ok(/복원하지 않았어요/.test(t.t),'또 복원 실패');await go('#/materials');ok(await f.locator('[data-fav="s0"].on').count()>0,'저장하지 못한 별표가 화면에 남음');ok(JSON.stringify(await uns())==='[true]','아직 저장되지 않은 상태 그대로',await uns());
// 3) 자리가 생기면 복원된다 + unsaved 풀림
await T.free(f);t=await rst(T.D+'small.json');ok(t.t==='복원했어요'&&!t.err,'복원 성공',t.t);ok(JSON.stringify(await uns())==='[true,false]','on:false',await uns());now=await LS();ok(JSON.parse(now[0]).audits.length===10&&JSON.parse(now[1]).rows.some(r=>r.supplier==='새업체 하나'),'이력 10건, raw data에도 올라감');
t=await rst(T.D+'all.json');ok(t.t==='복원했어요','전체 백업 파일에서 AUDIT만',t.t);
// 4) 다른 탭이 덮은 때
await T.fill(f,0);await go('#/materials');await f.locator('[data-fav="s1"]').last().click();await w();const q=await p.context().newPage();await q.goto('http://m.test/pages/none');
await q.evaluate(()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));localStorage.removeItem('zz_fill');s.audits[0].topic='다른 탭에서 고침';localStorage.setItem(k,JSON.stringify(s))});await w(500);{const s=await T.db(f);ok(s.suppliers.find(x=>x.id==='s1').fav===true&&s.audits[0].topic==='다른 탭에서 고침','다른 탭 것과 합쳐 저장됨 (이쪽 별표 + 저쪽 주제)',[s.suppliers.find(x=>x.id==='s1').fav,s.audits[0].topic])}ok((await uns()).pop()===false,'지금은 저장된 것을 보고 있음',await uns());
await q.evaluate(()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));s.audits[0].topic='또 고침';localStorage.setItem(k,JSON.stringify(s))});await w(400);await f.evaluate(()=>{document.getElementById('toast').className='toast'});
// 5) 열 때부터 저장이 안 되는 때: raw data에서 이름을 바꿔 두고 가득 채운다
await q.evaluate(()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));delete s.resV;s.lists.results=['PASS','FAIL'];s.suppliers.forEach(x=>{x.memo=''});localStorage.setItem(k,JSON.stringify(s));const r=JSON.parse(localStorage.getItem('sqe-mat-v1'));r.rows.push({id:'zz1',category:'용제',name:'나중에 넣은 원자재',supplier:'한빛케미칼',plant:'A공장',itemCode:'',spec:'',memo:'',code:'V-100',contact:'품질팀 김OO',at:'2026-12-01'});localStorage.setItem('sqe-mat-v1',JSON.stringify(r))});
await p.goto('about:blank');await T.fill(q,0);await p.goto('http://m.test/host.html');await w(1200);f=T.frame(p);const lg=(await T.log(p)).filter(m=>/hello|unsaved/.test(m.sqe)).map(m=>m.sqe+(m.on===undefined?'':m.on));console.log(lg,(await T.toast(f)).saved);
ok(lg.join()==='hello,unsavedtrue','열면서 저장하지 못했으면 hello 다음에 on:true',lg);
await q.evaluate(()=>localStorage.removeItem('zz_fill'));
ok(!p.errs.length,'화면 오류 없음',p.errs);await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
