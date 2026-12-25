/* 저장하지 못한 채 고치는 동안 다른 창에서 한 일과 합치기: 지적사항, 체크시트 답, 이음, 줄이 지워진 업체, 같은 이름의 새 업체, 번호 (실제 화면에서 눌러서) */
const T=require('./lib.js'),{ok}=T;const J=JSON.stringify;
const more=()=>{const k='sqe-audit-v1',d=JSON.parse(localStorage.getItem(k));const q=(i,t)=>({itemId:'L'+i,kind:'QSA',sec:'기본',title:t,point:'',questions:[{text:t+' 질문1',answer:''},{text:t+' 질문2',answer:''}],score:null,note:''});
 d.sheets=[{id:'k1',no:'CK-2026-001',supplierId:'s0',materials:['PGMEA'],kind:'QSA',purposeId:'regular',purpose:'정기 점검',date:'2026-11-20',ours:'',theirs:'',auditId:'a1',items:[q(1,'가'),q(2,'나')]},{id:'k2',no:'CK-2026-002',supplierId:'s1',materials:[],kind:'QSA',purposeId:'regular',purpose:'정기 점검',date:'2026-11-21',ours:'',theirs:'',auditId:'a3',items:[q(3,'다')]}];localStorage.setItem(k,JSON.stringify(d))};
const typeIn=(a,s,v)=>a.evaluate(([s,v])=>{const e=document.querySelector(s);e.value=v;['input','change'].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})))},[s,v]);
T.run('합치기',async c=>{const p=await T.seeded(c,more);const a=await T.tab(c,'pages/audit.html#/audits'),b=await T.tab(c,'pages/audit.html#/audits');
 await T.fill(p);await a.evaluate(()=>{AU.sup('s2').memo='긴 메모'+'가'.repeat(6000);AU.save()});ok(await a.evaluate(()=>!AU.saveOk()),'저장하지 못하는 상태');
 /* 이쪽: a0을 수정 창으로 고친다 (지적사항 두 건은 그대로, 주요 내용만) */
 const f0=(await T.mem(a)).audits.find(x=>x.id==='a0').findings.map(f=>f.id);
 await a.click('tr[data-audit="a0"]');await a.waitForTimeout(250);await a.click('#drawer-root [data-act="edit-audit"]');await a.waitForTimeout(300);await a.fill('[data-fk="summary"]','이쪽에서 고친 내용');await a.click('#fSave');await a.waitForTimeout(300);await a.keyboard.press('Escape');
 ok(J((await T.mem(a)).audits.find(x=>x.id==='a0').findings.map(f=>f.id))===J(f0),'수정 창으로 고쳐도 지적사항의 id가 그대로');
 /* 이쪽: 체크시트 k1의 첫 항목에 답. 목록에 없던 협력사로 새 이력, 거래가 없어질 업체(온새미테크)로도 새 이력 */
 await a.evaluate(()=>{const s=AU.sheet('k1');s.items[0].questions[0].answer='이쪽 답';AU.save()});
 for(const [n,mat,t] of [['새봄화학','NMP','새 업체 이력'],['온새미테크','DICY 경화제','지워질 업체 이력']]){await a.evaluate(()=>{location.hash='#/audits'});await a.waitForTimeout(200);await a.click('[data-act="new-audit"]');await a.waitForTimeout(250);
  const id=await a.evaluate(n=>(AU.supLike(n)||{}).id||'_new',n);await a.selectOption('#fSup',id);if(id==='_new'){await a.fill('#fSupNew',n);await a.fill('#fNewMat',mat)}await a.fill('[data-fk="topic"]',t);await a.click('#fSave');await a.waitForTimeout(300);await a.keyboard.press('Escape');await a.waitForTimeout(150)}
 ok((await T.mem(a)).audits.filter(x=>/이력$/.test(x.topic||'')).length===2,'새 이력 둘');
 /* 저쪽: 자리가 조금 나고, a0의 지적 상태·k1의 다른 답·같은 이름의 새 업체로 이력·a3 지우기 */
 const z=await p.evaluate(()=>{const z=localStorage.getItem('zz');localStorage.setItem('zz',z.slice(0,z.length-4500));return z.length});
 await b.bringToFront();await b.evaluate(()=>{AU.audit('a0').findings[0].status='완료';AU.sheet('k1').items[1].questions[1].answer='저쪽 답'; AU.save()});await a.waitForTimeout(250);
 await T.del(b,'a3');await b.click('[data-act="new-audit"]');await b.waitForTimeout(250);await b.selectOption('#fSup','_new');await b.fill('#fSupNew','㈜ 새봄 화학');await b.fill('#fNewMat','PGMEA');await b.fill('[data-fk="topic"]','저쪽 새 업체 이력');await b.click('#fSave');await b.waitForTimeout(500);await b.keyboard.press('Escape');
 /* raw data에서 온새미테크 줄을 지운다 */
 const m=await T.tab(c,'pages/materials.html#/list');await T.fill(p);await m.waitForTimeout(400);const w=await m.evaluate(()=>{const z=localStorage.getItem('zz');localStorage.setItem('zz',z.slice(0,z.length-2600));const d=MD.read();MD.remove(d,d.rows.filter(r=>r.supplier==='온새미테크').map(r=>r.id));return MD.write(d)});ok(w&&!await a.evaluate(()=>AU.saveOk()),'raw data에서 온새미테크 줄을 지움 (이쪽은 아직 저장 못 함)',[w,await a.evaluate(()=>AU.saveOk()),await p.evaluate(()=>Object.keys(localStorage).map(k=>[k,localStorage[k].length]))]);await a.waitForTimeout(600);
 await T.free(p);await m.evaluate(()=>{const d=MD.read();d.rows[0].memo='끝';MD.write(d)});await a.waitForTimeout(700);for(let j=0;j<30&&!await a.evaluate(()=>AU.saveOk());j++)await a.waitForTimeout(100);await a.waitForTimeout(500);
 const d=await T.get(p,'audit'),M=(await T.get(p,'mat')).rows,by=t=>d.audits.filter(x=>x.topic===t),sup=x=>(d.suppliers.find(s=>s.id===x.supplierId)||{}).name;
 const a0=d.audits.find(x=>x.id==='a0');ok(a0.summary==='이쪽에서 고친 내용'&&a0.findings.length===2&&a0.findings[0].status==='완료','a0: 이쪽 글과 저쪽 지적 상태가 둘 다, 지적사항은 두 건 그대로',a0.findings.map(f=>f.status));
 const k=d.sheets.find(x=>x.id==='k1');ok(k.items[0].questions[0].answer==='이쪽 답'&&k.items[1].questions[1].answer==='저쪽 답','k1: 서로 다른 질문의 답이 둘 다',k.items.map(i=>i.questions.map(q=>q.answer)));
 ok(!d.audits.some(x=>x.id==='a3')&&d.sheets.find(x=>x.id==='k2').auditId===null,'저쪽이 지운 a3은 지워지고 체크시트의 이음도 빔');
 ok(by('새 업체 이력').length===1&&by('저쪽 새 업체 이력').length===1&&by('새 업체 이력')[0].supplierId===by('저쪽 새 업체 이력')[0].supplierId&&d.suppliers.filter(s=>/새봄/.test(s.name)).length===1,'같은 이름의 새 업체는 하나로',d.suppliers.filter(s=>/새봄/.test(s.name)).map(s=>[s.name,s.materials.map(m=>m.name)]));
 ok(by('지워질 업체 이력').length===1&&sup(by('지워질 업체 이력')[0])==='온새미테크','raw data에서 지운 업체로 적어 둔 새 이력의 업체 이름이 남음',by('지워질 업체 이력').map(sup));
 ok(M.some(r=>r.supplier==='온새미테크'&&r.chk==='audit'),"그 업체는 '확인 필요' 줄로",M.filter(r=>r.supplier==='온새미테크').map(r=>[r.name,r.chk]));
 ok(new Set(d.audits.map(x=>x.no)).size===d.audits.length,'번호가 겹치지 않음',d.audits.slice(-3).map(x=>x.no));ok(J(await T.mem(a))===J(await T.mem(b)),'두 창이 같음');ok(!c.errs.length,'화면 오류 없음',c.errs)});
