/* 구성 이름 옮기기: 예전 기본 이름은 새 이름으로, 지은 이름은 그대로, 옮긴 뒤 일부러 고친 것도 그대로 */
const T=require('./h.js'),{ok}=T,J=JSON.stringify;
T.run('구성 이름',async c=>{const p=await T.seeded(c);const st=async()=>T.get(p,'audit');
 const old=async(f)=>{/* 옛 판으로 한 번 열어 저장된 구성을 만든 뒤 v4를 없앤 것과 같게 */await p.evaluate(f=>{const k='sqe-audit-v1',d=JSON.parse(localStorage[k]);d.cfg=d.cfg||{};(new Function('d',f))(d);localStorage[k]=JSON.stringify(d)},f)};
 let a=await T.tab(c,'pages/audit.html#/audits?all=1');await a.evaluate(()=>AU.save());let d=await st();const F=(d,k)=>d.cfg.fields.find(f=>f.key===k);console.log('v4',d.cfg.v4,F(d,'supplierId').label,F(d,'theirs').label,F(d,'summary').ph);await a.close();
 await old("delete d.cfg.v4;d.cfg.fields.find(f=>f.key==='supplierId').label='협력사';d.cfg.fields.find(f=>f.key==='theirs').label='협력사 참석자'");
 a=await T.tab(c,'pages/audit.html#/audits?all=1');let h=await a.$$eval('table.list th',l=>l.map(x=>x.innerText.trim()));ok(h.some(x=>x.startsWith('제조사·'))&&!J(h).includes('협력사'),'예전 기본 이름은 새 이름으로',h);
 await a.click('tr[data-audit]');await a.waitForTimeout(250);await a.locator('#drawer-root [data-act],#drawer-root button').filter({hasText:'수정'}).first().click();await a.waitForTimeout(250);let m=await a.innerText('#modal-root');ok(m.includes('제조사 참석자')&&!m.includes('협력사'),'등록 창에도',m.slice(0,200));await a.keyboard.press('Escape');await a.close();
 await old("delete d.cfg.v4;d.cfg.fields.find(f=>f.key==='supplierId').label='협력사(본사)';d.cfg.fields.find(f=>f.key==='theirs').label='상대 참석자';d.cfg.fields.find(f=>f.key==='summary').ph='내 안내'");
 a=await T.tab(c,'pages/audit.html#/audits?all=1');h=await a.$$eval('table.list th',l=>l.map(x=>x.innerText.trim()));ok(h.some(x=>x.startsWith('협력사(본사)·')),'지은 이름은 그대로',h);d=await a.evaluate(()=>AU.st);ok(F(d,'theirs').label==='상대 참석자'&&F(d,'summary').ph==='내 안내','참석자·안내 글도 그대로');await a.evaluate(()=>AU.save());await a.close();
 await old("d.cfg.fields.find(f=>f.key==='supplierId').label='협력사'");a=await T.tab(c,'pages/audit.html#/audits?all=1');h=await a.$$eval('table.list th',l=>l.map(x=>x.innerText.trim()));ok(h.some(x=>x.startsWith('협력사·')),'옮긴 뒤 일부러 협력사로 바꾸면 그대로',h);
 /* 구성 편집 화면의 기본값 */
 await T.go(a,'#/config');const t=await a.innerText('body');ok(t.includes('제조사'),'구성 편집 화면');await a.evaluate(()=>window.scrollTo(0,0));
});
