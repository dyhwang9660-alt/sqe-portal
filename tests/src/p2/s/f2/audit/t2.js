/* 제조사를 고친 일(mk)을 열려 있는 창이 따라가는지: 등록 창·상세·목록 조건·별표·되돌리기·담당자 */
const T=require('./h.js'),{ok}=T,J=JSON.stringify;
T.run('제조사를 고치면',async c=>{const p=await T.seeded(c);/* 온새미테크에 이력 하나와 메모·별표 */
 await p.evaluate(()=>{const k='sqe-audit-v1',d=JSON.parse(localStorage[k]);const s=d.suppliers.find(s=>s.name==='온새미테크');s.memo='온새미 메모';s.fav=true;d.audits.push({id:'z1',no:'AU-26-50',supplierId:s.id,materials:['DICY 경화제'],type:'정기 AUDIT',scope:'QSA',date:'2026-08-01',result:'PASS',score:81,full:100,findings:[],theirs:'온새미 팀'});d.plans.push({id:'pz',ym:'2027-02',date:'2027-02-10',supplierId:s.id,materials:['DICY 경화제'],kind:'정기',topic:'온새미 일정',status:'예정',auditId:null});localStorage[k]=JSON.stringify(d)});
 const S7=(await T.get(p,'audit')).suppliers.find(s=>s.name==='온새미테크').id;
 const a=await T.tab(c,'pages/audit.html#/supplier/'+S7),f=await T.tab(c,'pages/audit.html#/audits?all=1'),l=await T.tab(c,'pages/audit.html#/audits?all=1'),m=await T.tab(c,'pages/materials.html#/list');
 /* f: 등록 창에 적는 중, l: 목록을 온새미테크로 거름 */
 await f.click('[data-act="new-audit"]');await f.waitForTimeout(250);await f.selectOption('#fSup',S7);await f.fill('[data-fk="topic"]','적던 주제');ok(await f.locator('#fMats input:checked').count()===1,'원자재가 골라짐');
 await l.selectOption('select[data-f="sup"]',S7).catch(()=>l.evaluate(s=>{const e=[...document.querySelectorAll('select')].find(e=>[...e.options].some(o=>o.value===s));e.value=s;e.dispatchEvent(new Event('change',{bubbles:true}))},S7));await l.waitForTimeout(300);ok(await l.locator('tr[data-audit]').count()===1,'목록을 온새미테크로 거르면 1건');
 const all=async()=>{const d=await T.get(p,'audit');return{n:d.audits.length,p:d.plans.length,z:(d.suppliers.find(s=>s.id===d.audits.find(x=>x.id==='z1').supplierId)||{}).name,pz:(d.suppliers.find(s=>s.id===d.plans.find(x=>x.id==='pz').supplierId)||{}).name,sup:d.suppliers.map(s=>s.name+(s.fav?'*':'')+(s.memo?'#':'')+(s.contact?'@':'')).sort().join(' ')}};const w0=await all();
 const key=await m.evaluate(()=>{const d=MD.read(),k=MD.setMaker(d,d.rows.find(r=>r.supplier==='온새미테크'),'아토캠');MD.write(d);return k});await a.waitForTimeout(900);const w1=await all();
 ok(w1.n===w0.n&&w1.p===w0.p&&w1.z==='아토캠'&&w1.pz==='아토캠','이력·일정이 아토캠으로, 수는 그대로',w1);ok(!/온새미테크/.test(w1.sup)&&/아토캠#/.test(w1.sup)&&!/아토캠#?\*/.test(w1.sup),'온새미테크는 목록에서 빠지고 메모는 옮겨짐, 별표는 옮기지 않음',w1.sup);
 ok((await a.innerText('.sp-h h1'))==='아토캠'&&await a.evaluate(()=>location.hash==='#/supplier/'+AU.supLike('아토캠').id),'열어 둔 상세가 아토캠으로',await a.evaluate(()=>location.hash));ok((await a.innerText('#view')).includes('공급사 온새미테크'),'원자재 줄에 공급사 온새미테크');
 ok(await f.evaluate(()=>{const e=document.querySelector('#fSup');return e.options[e.selectedIndex].text})==='아토캠'&&await f.inputValue('[data-fk="topic"]')==='적던 주제'&&await f.locator('#fMats input:checked').count()===1&&(await f.innerText('#fMats')).includes('DICY'),'적던 등록 창의 제조사가 아토캠으로, 적던 글·원자재는 그대로');
 ok(await l.locator('tr[data-audit]').count()===1&&(await l.innerText('.fbar')).includes('아토캠'),'거른 목록이 아토캠으로',(await l.innerText('.fbar')).slice(0,200));
 await f.click('#fSave');await f.waitForTimeout(500);let d=await T.get(p,'audit');const nw=d.audits.find(x=>x.topic==='적던 주제');ok(d.audits.length===w0.n+1&&d.suppliers.find(s=>s.id===nw.supplierId).name==='아토캠'&&d.suppliers.filter(s=>s.name==='아토캠').length===1,'저장하면 아토캠의 이력, 아토캠은 하나');ok((await T.get(p,'mat')).rows.filter(r=>/DICY/.test(r.name)).length===1,'raw data에 새 줄이 생기지 않음',(await T.get(p,'mat')).rows.filter(r=>/DICY/.test(r.name)));await f.keyboard.press('Escape');
 /* 되돌리기 */
 await a.evaluate(()=>{location.hash='#/audits'});await m.evaluate(k=>{const d=MD.read();MD.setMaker(d,d.rows.find(r=>r.supplier==='온새미테크'),'',k);MD.write(d)},key);await a.waitForTimeout(900);const w2=await all();ok(w2.n===w0.n+1&&w2.z==='온새미테크'&&w2.pz==='온새미테크'&&/온새미테크\*#/.test(w2.sup),'되돌리면 옮긴 이력·일정·메모·별표가 온새미테크로',w2);
 ok(w2.sup.split(' ').filter(x=>/^온새미테크/.test(x)).length===1&&!/아토캠[^ ]*\*/.test(w2.sup),'두 번 생기지 않고 아토캠에 별표가 남지 않음',w2.sup);
 const mem=await Promise.all([a,f,l].map(x=>x.evaluate(()=>JSON.stringify(AU.st))));ok(new Set(mem).size===1&&mem[0]===J(await T.get(p,'audit')),'세 창과 저장된 것이 같음');
});
