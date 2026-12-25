/* 저장하지 못한 기록을 든 채 다른 탭이 저장했을 때: 둘을 합친다. 위의 띠, 닫기 전 물음 */
const T=require('./lib.js'),{ok}=T;
(async()=>{const b=await T.K.chromium.launch();const p=await T.start(b,'host.html',{vp:{width:1440,height:900}});let f=T.frame(p);const w=t=>p.waitForTimeout(t||300);
const go=async h=>{await f.evaluate(h=>location.hash=h,h);await w(500)};const uns=async()=>(await T.log(p)).filter(m=>m.sqe==='unsaved').map(m=>m.on);
const note=()=>f.evaluate(()=>document.querySelector('#notice').innerText.replace(/\s+/g,' '));
const q=await p.context().newPage();await q.goto('http://m.test/pages/none');
await T.fill(f,0);
// 이쪽: 지적 상태, 별표, 새 AUDIT(목록에 없는 협력사로), 이력 하나 지우기
await f.locator('[data-act="new-audit"]').first().click();await w();await f.selectOption('#fSup','_new');await f.fill('#fSupNew','두탭업체');await f.fill('#fNewMat','NMP');await f.fill('[data-fk="topic"]','저장 못 한 등록');await f.fill('[data-fk="summary"]','긴 글 '.repeat(400));await f.locator('#fSave').click();await w(600);
let t=await T.toast(f);ok(/저장하지 못했어요/.test(t.t),'등록: 실패만 알림',t.t);await p.keyboard.press('Escape');await f.locator('body').press('Escape');await w();
ok(/저장하지 못한 기록이 있어요/.test(await note())&&await f.locator('#notice [data-act="backup-all"]').count()===1,'위에 띠와 백업 단추',await note());
await go('#/data');ok(await f.locator('#notice [data-act]').count()===0&&/저장하지 못한/.test(await note()),'데이터 화면은 띠만');await go('#/audits');
await f.locator('tr[data-audit="a0"]').click();await w(400);await f.selectOption('[data-fst="0"]','완료');await w();await f.locator('.drawer [data-act="close-drawer"]').first().click();await w(400);
await f.locator('tr[data-audit="a7"]').click();await w(400);await f.locator('.drawer [data-act="del-audit"]').click();await w();await f.locator('#cfOk').click();await w(500);
ok(JSON.stringify(await uns())==='[true]','아직 저장되지 않음',await uns());const no=await f.evaluate(()=>[...document.querySelectorAll('table.list tbody tr')].map(r=>r.innerText).find(x=>x.includes('두탭업체')).match(/AU-[\d-]+/)[0]);console.log('  새 번호',no);
// 저쪽: 다른 것을 고치고, 같은 번호의 AUDIT과 같은 이름의 업체를 만들고, 자리는 그대로 가득 (자기 글은 들어가게 조금만 비운다)
const put=(fn,free)=>q.evaluate(([fn,free])=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));(0,eval)('('+fn+')')(s);const z=localStorage.getItem('zz_fill')||'';if(free<0)localStorage.removeItem('zz_fill');else localStorage.setItem('zz_fill',z.slice(0,z.length-free));localStorage.setItem(k,JSON.stringify(s));if(free>=0){let t=localStorage.getItem('zz_fill'),n=1<<14;while(n>=1){try{localStorage.setItem('zz_fill',t+'x'.repeat(n));t+='x'.repeat(n)}catch(e){n=n>>1}}}},[fn.toString(),free]);
await put(s=>{s.audits.find(a=>a.id==='a0').topic='저쪽에서 고친 주제';s.audits.find(a=>a.id==='a1').score=95;s.suppliers.push({id:'other',name:'두탭업체',code:'',contact:'',memo:'저쪽 메모',materials:[]});s.audits.push(Object.assign({},s.audits[1],{id:'zz',no:window.NO||'AU-2026-001',supplierId:'other',topic:'저쪽 등록'}));s.plans=s.plans.filter(x=>x.id!=='p1')},2000);
await w(700);console.log('  합친 뒤',await uns(),(await T.toast(f)).t);
const mem=async()=>{await p.evaluate(()=>document.getElementById('f').contentWindow.postMessage({sqe:'dump',id:'m'+Math.random()},'*'));await w(200);const l=(await T.log(p)).filter(m=>m.sqe==='dump');return JSON.parse(l[l.length-1].text)};
const check=(m,tag)=>{const a0=m.audits.find(a=>a.id==='a0'),mine=m.audits.find(a=>a.topic==='저장 못 한 등록'),th=m.audits.find(a=>a.id==='zz'),tw=m.suppliers.filter(s=>s.name==='두탭업체');
ok(a0.topic==='저쪽에서 고친 주제'&&a0.findings[0].status==='완료',tag+': 같은 이력의 서로 다른 칸이 둘 다 남음',[a0.topic,a0.findings[0].status]);ok(m.audits.find(a=>a.id==='a1').score===95,tag+': 저쪽이 고친 점수');
ok(mine&&th&&mine.no!==th.no,tag+': 새 AUDIT 둘 다 남고 번호가 다름',[mine&&mine.no,th&&th.no]);ok(tw.length===1&&mine.supplierId===tw[0].id&&th.supplierId===tw[0].id&&tw[0].memo==='저쪽 메모',tag+': 같은 이름의 업체는 하나로',tw.map(x=>[x.id,x.memo]));
ok(!m.audits.some(a=>a.id==='a7'),tag+': 이쪽에서 지운 것은 지워진 채');ok(!m.plans.some(x=>x.id==='p1'),tag+': 저쪽에서 지운 일정도 지워진 채');ok(new Set(m.audits.map(a=>a.id)).size===m.audits.length&&m.audits.length===10,tag+': 겹친 줄 없음',m.audits.length)};
check(await mem(),'화면');ok((await uns()).length===1,'자리가 없어 아직 저장되지 않음',await uns());
// 저쪽이 자리를 비우며 또 저장하면 이쪽 것도 저장된다
await put(s=>{s.audits.find(a=>a.id==='a2').topic='자리를 비움'},-1);await w(800);ok((await uns()).join()==='true,false','다시 저장됨',await uns());const d=await T.db(f);check(d,'저장');ok(d.audits.find(a=>a.id==='a2').topic==='자리를 비움','마지막에 고친 것도');ok(!/저장하지 못한/.test(await note()),'띠가 사라짐',await note());
const raw=await q.evaluate(()=>JSON.parse(localStorage.getItem('sqe-mat-v1')).rows.filter(r=>r.supplier==='두탭업체').map(r=>[r.name,r.chk]));ok(raw.length===1&&raw[0][0]==='NMP','raw data에도 한 줄',raw);
// raw data 소식만 와도 다시 저장해 본다
await T.fill(f,0);await go('#/materials');await f.locator('[data-fav="s2"]').last().click();await w();ok((await uns()).pop()===true,'다시 저장 실패');
let msg=[];p.on('dialog',async x=>{msg.push(x.type());await x.accept()});
await q.evaluate(()=>{localStorage.removeItem('zz_fill');const r=JSON.parse(localStorage.getItem('sqe-mat-v1'));r.rows[0].memo='메모';localStorage.setItem('sqe-mat-v1',JSON.stringify(r))});await w(1500);ok((await uns()).pop()===false&&(await T.db(f)).suppliers.find(s=>s.id==='s2').fav,'raw data 소식에 다시 저장됨',await uns());
await T.fill(f,0);await f.locator('[data-fav="s3"]').last().click();await w();ok((await uns()).pop()===true,'또 실패');await p.reload().catch(()=>{});await w(900);ok(msg.includes('beforeunload'),'새로고침하면 물어봄',msg);
ok(!p.errs.length,'화면 오류 없음',p.errs);await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
