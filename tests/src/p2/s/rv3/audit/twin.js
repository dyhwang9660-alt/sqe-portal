/* 이쪽이 저장하지 못한 채 적은 협력사 메모가, 저쪽에서 이름이 같은 협력사를 '하나로 합치기' 하면 어떻게 되나 (모두 눌러서) */
const T=require('./b.js'),{ok}=T;
T.run('쌍둥이 합치기와 메모',async c=>{const p=await T.seeded(c,()=>{const k='sqe-audit-v1',d=JSON.parse(localStorage.getItem(k));d.suppliers.push({id:'tw',name:'(주)한빛케미칼',code:'',chemical:true,contact:'',memo:'',materials:[{category:'용제',name:'PGMEA'}]});d.audits.find(a=>a.id==='a5').supplierId='tw';localStorage.setItem(k,JSON.stringify(d))});
 const a=await T.tab(c,'pages/audit.html#/materials'),b=await T.tab(c,'pages/audit.html#/audits');
 ok((await T.get(p,'audit')).suppliers.filter(s=>/한빛케미칼/.test(s.name)).length===2,'예전 자료처럼 이름이 같은 협력사가 둘',(await T.get(p,'audit')).suppliers.filter(s=>/한빛케미칼/.test(s.name)).map(s=>[s.id,s.name,s.memo]));
 await T.fill(p);
 await a.bringToFront();await T.go(a,'#/supplier/s0');await T.go(a,'#/materials');await a.locator('[data-edit-sup="s0"]').first().click();await a.waitForTimeout(250);await a.fill('#sMemo','이쪽에서 적은 메모: 11월 방문 때 필터 교체 주기를 다시 확인하기로 했음');await a.click('#sSave');await a.waitForTimeout(300);
 ok(!await a.evaluate(()=>AU.saveOk()),'이쪽: 메모를 적었지만 저장하지 못함(띠)',(await a.innerText('#notice')).slice(0,40));
 await b.bringToFront();await T.go(b,'#/supplier/s0');await b.click('[data-act="sup-join"]');await b.waitForTimeout(200);await b.click('#cfOk');await b.waitForTimeout(700);
 if(!await a.evaluate(()=>AU.saveOk())){await T.free(p);await a.evaluate(()=>AU.save());await a.waitForTimeout(300)}
 const d=await T.get(p,'audit'),s=d.suppliers.filter(s=>/한빛케미칼/.test(s.name));ok(s.length===1&&/이쪽에서 적은 메모/.test(s[0].memo),'이쪽에서 적은 메모가 남음',s.map(s=>[s.id,s.name,s.memo]));
 ok(!/저장하지 못한/.test(await a.innerText('#notice')),'띠',await a.innerText('#notice'));console.log('알림',await a.innerText('#toast'),'| 이쪽 화면의 메모',await a.evaluate(()=>AU.sup('s0').memo));ok(!c.errs.length,'오류 없음',c.errs)});
