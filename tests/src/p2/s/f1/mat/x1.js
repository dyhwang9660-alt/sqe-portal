// 화면을 넘나드는 시험: node x1.js <이름…>  (포털 안에서 실제로 누른다) 이름이 없으면 모두
const K=require('./n1.js'),fs=require('fs');const {start,chromium,frame,T,toast,J,row,ok,opts,D,mk,tally}=K;
const P='SQE_portal.html#/app/mat/list',KEYS=['sqe-mat-v1','rm-issue-manager-v2','sqe-audit-v1','sqe-kpi-v1'];
const all=p=>p.evaluate(k=>Object.fromEntries(k.map(k=>[k,localStorage.getItem(k)])),KEYS);
const strip=s=>{const o=JSON.parse(s);delete o.lastBackup;return JSON.stringify(o)};
const R=d=>JSON.stringify(d.rows.map(r=>[r.id,r.supplier,r.name,r.category,r.plant,r.itemCode,r.spec,r.memo,r.off||'',r.nk||'',r.chk||'']).sort());
const A={
async band(b){ // 띠의 '백업 받기' → 포털이 파일 하나 → 띠가 사라짐
  const p=await start(b,P,{t:2500,vp:{width:1440,height:900}});const f=frame(p,'mat');ok(await f.locator('.notice').count()===1,'띠 있음');
  const [dl]=await Promise.all([p.waitForEvent('download'),f.locator('[data-act="backup-all"]').click()]);const o=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));const a=await all(p);ok(o.sqe==='all'&&['mat','rm','audit','kpi'].every((k,i)=>o.data[k]&&strip(JSON.stringify(o.data[k]))===strip(a[KEYS[i]])),'파일 하나에 저장된 그대로의 네 자료 '+o.at+' '+dl.suggestedFilename());await T(p,700);
  ok(await f.locator('.notice').count()===0,'띠가 사라짐');await p.evaluate(()=>location.hash='#/app/mat/data');await T(p,800);const t=(await f.locator('.main').innerText()).replace(/\s+/g,' ');console.log('   ',(t.match(/마지막 백업 \S+/)||['없음'])[0]);ok(t.includes('마지막 백업 '+o.at.slice(0,10).replace(/-/g,'.')),'데이터·백업 화면에도 그 날')},
async restore(b){ // 포털 전체 백업 → 이 화면에서 복원
  const p=await start(b,P,{t:2500,vp:{width:1440,height:900}});let f=frame(p,'mat');
  const [dl]=await Promise.all([p.waitForEvent('download'),f.locator('[data-act="backup-all"]').click()]);const F=D+'r_portal.json';fs.copyFileSync(await dl.path(),F);await T(p,500);const a=await all(p);
  // 백업한 뒤에 줄 하나를 고치고 하나를 지운다
  await p.evaluate(()=>{const f=[...document.querySelectorAll('iframe')].find(x=>/materials/.test(x.src));f.contentWindow.eval("(function(){var d=MD.read();d.rows=d.rows.filter(function(r){return r.id!=='r3'});d.rows[0].spec='백업 뒤에 고침';MD.write(d);})()")});await T(p,400);const m9=await J(p,'sqe-mat-v1');ok(m9.rows[0].spec==='백업 뒤에 고침'&&!m9.rows.some(r=>r.id==='r3'),'백업한 뒤에 고침');
  await p.evaluate(()=>location.hash='#/app/mat/data');await T(p,900);f=frame(p,'mat');await f.locator('input[type=file]').first().setInputFiles(F);await T(p,600);const t=(await f.locator('.modal').innerText()).replace(/\s+/g,' ');console.log('   ',t.slice(0,150));const an=await f.evaluate(()=>document.getAnimations().length);
  await f.locator('#ok').click();await T(p,900);const c=await all(p),m0=JSON.parse(a['sqe-mat-v1']),m1=JSON.parse(c['sqe-mat-v1']);
  ok(R(m0)===R(m1),'줄이 백업한 그대로');ok(m1.lastBackup===JSON.parse(fs.readFileSync(F,'utf8')).at.slice(0,10),'마지막 백업 '+m1.lastBackup);
  const S=s=>{const o=JSON.parse(s);delete o.md;return JSON.stringify(o)};for(const k of KEYS.slice(1))ok(S(a[k])===S(c[k]),k+' 기록 그대로');ok(/복원했어요/.test(await f.evaluate(()=>document.querySelector('#toast').innerText)),'복원했다고 알림')},
async old(b){ // 이 화면에서 따로 받은 예전 모양의 백업을 포털 안에서
  const p=await start(b,'SQE_portal.html#/app/mat/data',{t:2500});const f=frame(p,'mat');const [dl]=await Promise.all([p.waitForEvent('download'),f.locator('[data-act="backup"]').click()]);const F=D+'r_own.json';fs.copyFileSync(await dl.path(),F);const o=JSON.parse(fs.readFileSync(F,'utf8'));ok(!o.sqe&&Array.isArray(o.rows),'이 화면 것만');await f.evaluate(()=>{const d=MD.read();d.rows[0].spec='백업 뒤에 고침';MD.write(d)});await T(p,300);ok((await J(p,'sqe-mat-v1')).rows[0].spec==='백업 뒤에 고침','백업한 뒤에 고침');await f.locator('input[type=file]').first().setInputFiles(F);await T(p,500);ok(await f.locator('.modal #ok').count()===1,'복원 창');await f.locator('#ok').click();await T(p,700);ok(R(await J(p,'sqe-mat-v1'))===R(o),'복원됨 '+o.rows.length+'→'+(await J(p,'sqe-mat-v1')).rows.length)},
async home(b){ // 홈에서 누른 숫자 = 열린 목록의 숫자
  const p=await start(b,'SQE_portal.html#/home',{t:2000,vp:{width:1440,height:900},seed:mk("d.rows.push({id:'z1',supplier:'끝난업체',code:'',contact:'',name:'끝난원자재',category:'용제',plant:'A공장',itemCode:'',spec:'',memo:'',at:'2026-12-01',off:'2026-11-01'},{id:'z2',supplier:'온새미테크',code:'',contact:'',name:'DICY 경화제',category:'경화제',plant:'',itemCode:'',spec:'',memo:'',at:'2026-12-01'})")});
  const L=await p.$$eval('.stats a[href*="/mat/"]',l=>l.map(e=>[e.getAttribute('href'),e.innerText.replace(/\s+/g,' ')])),l=(await J(p,'sqe-mat-v1')).rows,g=tally(l),no=tally(l.filter(r=>!r.off&&!r.plant)).line;
  ok(L.map(x=>x[1]).join(' | ')===`공급사 ${g.sup} | 원자재 ${g.mat} | 확인 필요 ${g.chk} | 공장 없음 ${no}`,'홈의 수 '+L.map(x=>x[1]).join(' | '));
  for(const [h,t] of L){await p.evaluate(()=>location.hash='#/home');await T(p,500);await p.locator('.stats a[href="'+h+'"]').first().click();await T(p,1500);const f=frame(p,'mat');
    const s=await f.evaluate(()=>[[...document.querySelectorAll('.stats .stat')].map(e=>e.innerText.replace(/\s+/g,' ')).join(' | '),document.querySelectorAll('tr[data-row]').length]);console.log('   ',t,'→',h,s.join(' // '));
    const n=+t.match(/\d+/)[0];if(/공급사|원자재/.test(t))ok(s[0].split(' | ').includes(t),t+' 과 목록 숫자가 같음');else ok(s[1]===n&&(!/확인/.test(t)||s[0].split(' | ').includes(t)),t+' 과 줄 수가 같음 '+s[1])}},
async issue(b){ // 이슈의 'raw data에서 고치기' → 그 줄
  const p=await start(b,'SQE_portal.html#/app/rm/issues',{t:2600,vp:{width:1440,height:900}});let f=frame(p,'rm');const I=(await J(p,'rm-issue-manager-v2')).issues,R=(await J(p,'sqe-mat-v1')).rows;const i=I[0],nm=(await J(p,'rm-issue-manager-v2')).materials.find(m=>m.id===i.materialId).name,r=R.find(r=>r.plant===i.plant&&r.supplier===i.supplier&&r.name===nm);
  await p.evaluate(id=>location.hash='#/app/rm/issues/i-'+id,i.id);await T(p,1200);f=frame(p,'rm');const ed=f.locator('button:has-text("수정"),[data-act="edit"]').first();await ed.click();await T(p,700);const a=f.locator('a[data-to^="list?id="]').first();ok(await a.getAttribute('data-to')==='list?id='+r.id,'링크는 그 줄 '+[r.id,r.supplier,r.name,r.plant].join(' '));await a.click();await T(p,1800);const m=frame(p,'mat');const h=await m.$$eval('tr.hit',l=>l.map(e=>e.innerText.replace(/\s+/g,' ').slice(0,80)));ok(h.length===1&&[r.name,r.plant,r.itemCode,r.spec].every(x=>h[0].includes(x)),'그 줄이 표시됨 '+h);await p.screenshot({path:D+'x_issue.png'})},
};
K.run(A);
