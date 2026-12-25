/* 저장하지 못한 채 지운 AUDIT 이력·일정·체크시트가 다른 창에서 이름을 바꾸거나 이어진 것을 지워도 되살아나지 않는지 (실제 화면에서 눌러서) */
const T=require('./lib.js'),{ok}=T;const J=JSON.stringify;
const seedMore=()=>{const k='sqe-audit-v1',d=JSON.parse(localStorage.getItem(k));const p=d.plans[0];d.sheets=[{id:'k1',no:'CK-2026-001',supplierId:'s0',materials:['PGMEA'],kind:'QSA',purposeId:'regular',purpose:'정기 점검',date:'2026-11-20',ours:'',theirs:'',auditId:'a1',items:[{itemId:'L1',kind:'QSA',sec:'기본',title:'가',point:'',questions:[{text:'질문1',answer:''},{text:'질문2',answer:''}],score:null,note:''},{itemId:'L2',kind:'QSA',sec:'기본',title:'나',point:'',questions:[{text:'질문3',answer:''}],score:null,note:''}]}];p.auditId='a2';d.audits.find(a=>a.id==='a2').planId=p.id;localStorage.setItem(k,JSON.stringify(d))};
T.run('지운 것',async c=>{const p=await T.seeded(c,seedMore);const a=await T.tab(c,'pages/audit.html#/audits'),b=await T.tab(c,'pages/audit.html#/audits'),m=await T.tab(c,'pages/materials.html#/list');await a.bringToFront();
 const no=await T.get(p,'audit').then(d=>d.audits.length);
 /* 자리를 채우고, 긴 메모를 적어 저장이 안 되게 */
 await T.fill(p);await a.evaluate(()=>{AU.sup('s1').memo='긴 메모'+'가'.repeat(6000);AU.save()});ok(await a.evaluate(()=>!AU.saveOk()),'저장하지 못하는 상태');
 await T.del(a,'a0');ok(!(await T.mem(a)).audits.some(x=>x.id==='a0')&&(await T.get(p,'audit')).audits.some(x=>x.id==='a0'),'a0을 지웠지만 저장되지 않음');
 /* 일정도 하나 지운다 (이력 a2와 이어진 것) */
 const pl=(await T.mem(a)).plans[0].id;await a.evaluate(()=>{location.hash='#/plan/list?ym='+AU.st.plans[0].ym});await a.waitForTimeout(400);await a.locator('[data-plan="'+pl+'"]').first().click();await a.waitForTimeout(300);await a.click('#pDel');await a.waitForTimeout(200);await a.click('#cfOk');await a.waitForTimeout(300);ok(!(await T.mem(a)).plans.some(x=>x.id===pl),'일정을 지움');
 /* 새 이력을 지운 업체가 될 곳으로 등록: 도담필러 */
 await T.free(p);
 /* 저쪽: 원자재명 바꾸기 → 업체 바꾸기 */
 await T.row(m,p,r=>r.name==='PGMEA'&&r.supplier==='한빛케미칼','name','PGMEA-X');await a.waitForTimeout(700);
 let d=await T.get(p,'audit');ok(!d.audits.some(x=>x.id==='a0'),'원자재명을 바꿔도 지운 이력은 지워진 채',d.audits.filter(x=>x.id==='a0').map(x=>x.materials));
 ok(!d.plans.some(x=>x.id===pl),'지운 일정도');ok(d.audits.length===no-1,'다른 이력은 그대로',d.audits.length);ok(d.suppliers.find(s=>s.id==='s1').memo.startsWith('긴 메모'),'들고 있던 메모도 저장됨');
 ok(J(await T.mem(a))===J(await T.mem(b))&&J(d)===J(await T.mem(a)),'두 창과 저장된 것이 같음');ok(!/저장하지 못한/.test(await a.innerText('#notice')),'띠가 사라짐');
 const names=(await T.get(p,'mat')).rows.map(r=>r.name);ok(!names.includes('PGMEA')||(await T.get(p,'mat')).rows.some(r=>r.name==='PGMEA'&&!r.chk),'raw data에 예전 이름이 되살아나지 않음');
 ok(!c.errs.length,'화면 오류 없음',c.errs)});
