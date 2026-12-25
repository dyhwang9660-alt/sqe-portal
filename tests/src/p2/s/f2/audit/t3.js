/* 저장하지 못한 것을 든 창이 있을 때 다른 창에서 제조사를 고치면: 이력이 사라지거나 두 번 생기지 않는지 (실제 저장 공간을 채워서) */
const T=require('./h.js'),{ok}=T,J=JSON.stringify;
T.run('저장하지 못한 채 제조사를 고치면',async c=>{const p=await T.seeded(c);const a=await T.tab(c,'pages/audit.html#/audits?all=1'),b=await T.tab(c,'pages/audit.html#/audits?all=1'),m=await T.tab(c,'pages/materials.html#/list');
 const S=await a.evaluate(()=>AU.supLike('온새미테크').id),n0=(await T.get(p,'audit')).audits.length;await a.bringToFront();
 await T.fill(p);await a.evaluate(()=>{AU.sup('s1').memo='긴 메모'+'가'.repeat(5000);AU.save()});ok(await a.evaluate(()=>!AU.saveOk()),'저장하지 못하는 상태');
 for(const t of ['가','나']){await a.click('[data-act="new-audit"]');await a.waitForTimeout(250);await a.selectOption('#fSup',S);await a.fill('[data-fk="topic"]','못 저장 '+t);await a.click('#fSave');await a.waitForTimeout(300);ok(!/등록했어요/.test(await T.toast(a)),'저장하지 못하면 등록했다고 알리지 않음',await T.toast(a));await a.keyboard.press('Escape');await a.waitForTimeout(150)}
 ok((await T.get(p,'audit')).audits.length===n0,'아직 저장되지 않음');
 /* 다른 창 b에서도 같은 회사로 이력, 그리고 raw data에서 제조사를 고친다 */
 await p.evaluate(()=>{const z=localStorage.getItem('zz');localStorage.setItem('zz',z.slice(0,z.length-4000))});await b.bringToFront();
 const w=await m.evaluate(()=>{const d=MD.read();MD.setMaker(d,d.rows.find(r=>r.supplier==='온새미테크'),'아토캠');return MD.write(d)});ok(w,'제조사를 고침');await a.waitForTimeout(1400);console.log('   a 저장됨?',await a.evaluate(()=>AU.saveOk()),'a의 못 저장:',await a.evaluate(()=>AU.st.audits.filter(x=>/못 저장/.test(x.topic)).map(x=>AU.sup(x.supplierId).name)));
 await b.evaluate(()=>{const s=AU.supLike('아토캠');AU.st.audits.push({id:'bb',no:AU.nextNo('AU','2026-12-20',AU.st.audits),supplierId:s.id,materials:['DICY 경화제'],type:'정기 AUDIT',scope:'QSA',date:'2026-12-20',result:'PASS',score:80,full:100,findings:[],topic:'b의 이력'});return AU.save()});await a.waitForTimeout(400);
 await T.free(p);await m.evaluate(()=>{const d=MD.read();d.rows[0].memo='끝';MD.write(d)});for(let j=0;j<40&&!await a.evaluate(()=>AU.saveOk());j++)await a.waitForTimeout(100);await a.waitForTimeout(700);
 const d=await T.get(p,'audit'),nm=x=>(d.suppliers.find(s=>s.id===x.supplierId)||{}).name;
 ok(d.audits.length===n0+3&&d.audits.filter(x=>/못 저장/.test(x.topic)).length===2,'이력이 사라지거나 두 번 생기지 않음',d.audits.map(x=>x.topic));ok(d.audits.filter(x=>/못 저장|b의/.test(x.topic)).every(x=>nm(x)==='아토캠'),'모두 아토캠의 이력',d.audits.filter(x=>/못 저장|b의/.test(x.topic)).map(nm));
 ok(d.suppliers.filter(s=>s.name==='아토캠').length===1&&!d.suppliers.some(s=>s.name==='온새미테크'),'아토캠은 하나, 온새미테크는 없음',d.suppliers.map(s=>s.name));ok(new Set(d.audits.map(x=>x.no)).size===d.audits.length,'번호가 겹치지 않음');ok(d.suppliers.find(s=>s.id==='s1').memo.startsWith('긴 메모'),'들고 있던 메모도 저장');
 ok(J(await a.evaluate(()=>AU.st))===J(await b.evaluate(()=>AU.st)),'두 창이 같음');
 ok((await T.get(p,'mat')).rows.filter(r=>r.chk).length===(1),'raw data에 엉뚱한 줄이 생기지 않음',(await T.get(p,'mat')).rows.filter(r=>r.chk).map(r=>[r.name,r.supplier,r.maker,r.chk]));
});
