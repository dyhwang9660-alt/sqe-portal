/* 저장하지 못하는 창이 둘(포털 둘)이고 raw data 화면에서 이름 바꾸기·지우기를 할 때: 소식이 멎는지, 기록이 남는지, raw data가 깨지지 않는지 */
const T=require('./b.js'),{ok}=T;
T.run('두 창 다 저장 못 함',async c=>{const p=await T.seeded(c);
 const a=await T.tab(c,'SQE_portal.html#/app/audit/audits',1700),b=await T.tab(c,'SQE_portal.html#/app/audit/audits',1700),m=await T.tab(c,'pages/materials.html#/list',900);const A=T.fr(a,'audit'),B=T.fr(b,'audit');
 await p.evaluate(()=>{window.__ev=[];addEventListener('storage',e=>__ev.push([e.key,(e.newValue||'').length,Math.round(performance.now())]))});
 await T.fill(p);
 await A.evaluate(()=>{AU.sup('s1').memo='A메모'+'가'.repeat(3000);AU.st.audits=AU.st.audits.filter(x=>x.id!=='a8');AU.save()});await B.evaluate(()=>{AU.sup('s2').memo='B메모'+'나'.repeat(3000);AU.st.audits=AU.st.audits.filter(x=>x.id!=='a8');AU.save()});
 ok(!await A.evaluate(()=>AU.saveOk())&&!await B.evaluate(()=>AU.saveOk()),'둘 다 저장하지 못함');
 /* raw data만 저장될 만큼 자리를 조금 낸다 */
 await p.evaluate(()=>{__ev.length=0;const z=localStorage.getItem('zz');localStorage.setItem('zz',z.slice(0,z.length-2200))});
 const w=await m.evaluate(()=>{const d=MD.read();MD.remove(d,d.rows.filter(r=>r.supplier==='세진정밀').map(r=>r.id));const x=MD.write(d);return x});ok(w,'raw data에서 세진정밀 줄을 모두 지움');
 await p.waitForTimeout(2500);const n1=await p.evaluate(()=>__ev.length);await p.waitForTimeout(2500);const ev=await p.evaluate(()=>__ev);ok(ev.length===n1,'소식이 멎음',ev.filter(e=>e[0]!=='zz').map(e=>e.join('/')));
 console.log('A',await A.evaluate(()=>AU.saveOk()),'B',await B.evaluate(()=>AU.saveOk()));
 await T.free(p);await m.evaluate(()=>{const d=MD.read();MD.rename(d,'mat',{category:'용제',name:'PGMEA'},{category:'용제',name:'PGMEA-X'});MD.write(d)});await p.waitForTimeout(2500);
 const d=await T.get(p,'audit'),r=await T.get(p,'mat');ok(d.suppliers.find(s=>s.id==='s1').memo.startsWith('A메모')&&d.suppliers.find(s=>s.id==='s2').memo.startsWith('B메모'),'두 창의 메모가 모두 저장됨',d.suppliers.map(s=>s.memo.slice(0,3)).join());
 ok(!d.audits.some(x=>x.id==='a8'),'둘 다 지운 a8은 지워진 채');ok(d.audits.length===8&&d.audits.find(x=>x.id==='a0').materials.join()==='PGMEA-X','다른 이력은 그대로, 이름도 바뀜',d.audits.map(x=>x.materials.join()));
 ok(await A.evaluate(()=>AU.saveOk())&&await B.evaluate(()=>AU.saveOk()),'둘 다 저장됨');ok(r.rows.length>=20&&!r.rows.some(x=>x.name==='PGMEA'),'raw data',[r.rows.length,r.rows.filter(x=>x.chk).map(x=>[x.supplier,x.name,x.chk])]);
 ok(JSON.stringify(await A.evaluate(()=>AU.st))===JSON.stringify(await B.evaluate(()=>AU.st)),'두 창이 같음');ok(!c.errs.length,'오류 없음',c.errs)});
