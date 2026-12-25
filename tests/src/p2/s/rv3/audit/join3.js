/* 이쪽(저장 못 함)이 이름 같은 협력사를 합쳤고, 저쪽은 없어진 쪽 협력사로 새 이력을 등록 */
const T=require('./b.js'),{ok}=T;
T.run('합친 협력사로 저쪽이 새 이력',async c=>{const p=await T.seeded(c,()=>{const k='sqe-audit-v1',d=JSON.parse(localStorage.getItem(k));d.suppliers.push({id:'tw',name:'(주)한빛케미칼',code:'',chemical:true,contact:'',memo:'',materials:[{category:'용제',name:'PGMEA'}]});d.audits.find(a=>a.id==='a5').supplierId='tw';localStorage.setItem(k,JSON.stringify(d))});
 const a=await T.tab(c,'pages/audit.html#/audits'),b=await T.tab(c,'pages/audit.html#/audits');await T.fill(p);await a.bringToFront();
 await a.click('tr[data-audit="a1"]');await a.waitForTimeout(250);await a.click('#drawer-root [data-act="edit-audit"]');await a.waitForTimeout(300);await a.fill('[data-fk="summary"]','긴 글 '+'가'.repeat(4000));await a.click('#fSave');await a.waitForTimeout(300);await a.keyboard.press('Escape');
 await T.go(a,'#/supplier/s0');await a.click('[data-act="sup-join"]');await a.waitForTimeout(200);await a.click('#cfOk');await a.waitForTimeout(300);ok(!await a.evaluate(()=>AU.saveOk()&&!AU.sup('tw')),'이쪽: 합쳤지만 저장하지 못함');
 await T.free(p);await b.bringToFront();await b.click('[data-act="new-audit"]');await b.waitForTimeout(300);await b.selectOption('#fSup','tw');await b.waitForTimeout(100);await b.fill('[data-fk="topic"]','저쪽 새 이력');await b.click('#fSave');await b.waitForTimeout(900);
 const d=await T.get(p,'audit'),x=d.audits.find(x=>x.topic==='저쪽 새 이력');ok(x&&d.suppliers.some(s=>s.id===x.supplierId),'새 이력의 협력사가 남아 있음',[x&&x.supplierId,d.suppliers.filter(s=>/한빛/.test(s.name)).map(s=>[s.id,s.name])]);
 await T.go(b,'#/audits');console.log('목록 줄:',(await b.innerText('tr[data-audit="'+x.id+'"]')).replace(/\s+/g,' '));ok(!c.errs.length,'오류 없음',c.errs)});
