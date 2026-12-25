// raw data에서 이름을 바꾸거나 합치거나 지웠을 때
const L=require('./lib.js');const {ok}=L;const ed=(m,f)=>m.evaluate(f=>{const d=MD.read();eval('('+f+')')(d);MD.write(d)},f.toString());
const count=s=>[s.audits.length,s.plans.length,s.sheets.length,s.audits.reduce((n,a)=>n+a.findings.length,0)].join();
const sum=s=>s.audits.concat(s.plans,s.sheets).map(a=>[a.id,(s.suppliers.find(x=>x.id===a.supplierId)||{}).name||'?',(a.materials||[]).join('+')].join('/')).sort().join('\n');
const OPS=[d=>MD.rename(d,'sup','대솜화학','대솜화학공업'),d=>MD.rename(d,'mat',{category:'용제',name:'PGMEA'},{category:'용제',name:'PGMEA-HP'}),d=>MD.rename(d,'cat','첨가제','코팅 첨가제'),d=>MD.rename(d,'sup','세진정밀화학','한빛케미칼'),d=>MD.remove(d,d.rows.filter(r=>r.supplier==='나래소재').map(r=>r.id)),d=>MD.move(d,d.rows.find(r=>r.name==='카본블랙 CB-3'),{name:'카본블랙 CB-5',plant:'A공장'})];
(async()=>{const b=await L.chromium.launch();const res=[];
for(const mode of ['열림','닫힘']){const c=await L.ctx(b,{rm:true});let p=await c.page('pages/audit.html#/supplier/s2',{'sqe-audit-v1':L.old()});const m=await L.mdPage(c);const n0=count(await p.st());
if(mode==='닫힘')await p.close();for(const f of OPS){await ed(m,f);if(mode==='열림')await p.waitForTimeout(260)}
if(mode==='닫힘')p=await c.page('pages/audit.html#/audits');await p.waitForTimeout(400);const s=await p.st();
ok(count(s)===n0,mode+': 기록 수 그대로 '+n0);ok(s.suppliers.map(x=>x.name).join()==='한빛케미칼,대솜화학공업,우진소재,(주)가온 케미칼',mode+': 협력사 '+s.suppliers.map(x=>x.name));
ok(!s.audits.concat(s.plans,s.sheets).some(a=>(a.materials||[]).includes('PGMEA')||(a.materials||[]).includes('카본블랙 CB-3')),mode+': 원자재 이름이 따라옴');ok(s.lists.categories.includes('코팅 첨가제')&&!s.lists.categories.includes('첨가제'),mode+': 종류');ok(s.suppliers[0].fav,mode+': 즐겨찾기');res.push(sum(s));
if(mode==='열림'){ok(await p.evaluate(()=>location.hash)==='#/supplier/s0'&&/한빛케미칼/.test(await p.locator('.sp-h h1').innerText()),'보던 업체가 합쳐지면 합친 업체로 '+await p.evaluate(()=>location.hash))}
await c.close()}
ok(res[0]===res[1],'열려 있을 때와 닫혀 있을 때 결과가 같음');
// 등록 창을 연 채로
{const c=await L.ctx(b,{rm:true});const p=await c.page('pages/audit.html#/audits',{'sqe-audit-v1':L.old()});const m=await L.mdPage(c);const T=async s=>{await p.waitForTimeout(450)};
await p.locator('[data-act=new-audit]').click();await p.selectOption('#fSup','s2');await p.locator('#fMats label',{hasText:'PGMEA'}).click();await p.locator('#fMats label',{hasText:'LV-200'}).click();await p.fill('[data-fk=summary]','적던 글');await p.fill('[data-fk=ours]','황OO');
await ed(m,OPS[1]);await T();ok(/PGMEA-HP/.test(await p.locator('#fMats').innerText())&&await p.locator('#fMats input:checked').count()===2,'창: 바뀐 원자재 이름이 고른 채로');
await ed(m,OPS[3]);await T();ok(await p.inputValue('#fSup')==='s0','창: 고른 업체가 합쳐지면 합친 업체로');ok(await p.locator('#fMats input:checked').count()===2&&await p.inputValue('[data-fk=summary]')==='적던 글','창: 고른 것과 적던 글이 그대로');
await p.locator('#fSave').click();await p.waitForTimeout(300);let s=await p.st(),a=s.audits.at(-1);ok(a.supplierId==='s0'&&a.materials.join()==='레벨링제 LV-200,PGMEA-HP'||a.materials.length===2&&a.supplierId==='s0','저장: '+a.materials+' '+a.summary+' '+a.ours);await p.keyboard.press('Escape');await p.waitForTimeout(250);
// 고른 업체가 지워짐 (이력이 없는 업체)
await p.locator('[data-act=new-audit]').click();await p.selectOption('#fSup','s9');await p.fill('[data-fk=summary]','지워진 업체');await ed(m,OPS[4]);await T();ok(await p.inputValue('#fSup')==='_new'&&await p.inputValue('#fSupNew')==='나래소재','창: 고른 업체가 지워지면 이름이 남음');await p.locator('#fSave').click();await p.waitForTimeout(300);s=await p.st();a=s.audits.at(-1);ok(s.suppliers.find(x=>x.id===a.supplierId).name==='나래소재'&&(await p.raw()).rows.some(r=>r.supplier==='나래소재'&&r.chk==='audit'),'저장하면 다시 생기고 확인 필요');await p.keyboard.press('Escape');await p.waitForTimeout(250);
// 이미 있는 이력을 고치는 중에 합쳐짐
await p.evaluate(()=>document.querySelector('[data-audit="a90"]').click());await p.locator('[data-act=edit-audit]').click();await p.fill('[data-fk=summary]','고치던 글');await ed(m,d=>MD.rename(d,'sup','(주)가온 케미칼','대솜화학'));await ed(m,d=>MD.rename(d,'mat',{category:'세정액',name:'세정액 K-1'},{category:'세정액',name:'세정액 K-2'}));await T();ok(await p.inputValue('#fSup')==='s1','고치는 창: 합친 업체로');await p.locator('#fSave').click();await p.waitForTimeout(300);s=await p.st();a=s.audits.find(x=>x.id==='a90');ok(a.supplierId==='s1'&&a.materials.join()==='세정액 K-2'&&a.summary==='고치던 글'&&a.findings.length===1,'고친 이력 '+a.materials);await p.keyboard.press('Escape');await p.waitForTimeout(250);
// 일정·체크시트 창
await p.go('#/plan');await p.locator('[data-act=pl-new]').click();await p.selectOption('#pSup','s3');await p.fill('#pTopic','주제');await ed(m,d=>MD.rename(d,'sup','우진소재','대솜화학'));await T();ok(await p.inputValue('#pSup')==='s1'&&await p.inputValue('#pTopic')==='주제'&&await p.locator('#pMats input:checked').count()===1,'일정 창: 합친 업체로 '+await p.locator('#pMats label.on').innerText());await p.locator('#pSave').click();await p.waitForTimeout(300);ok((await p.st()).plans.at(-1).supplierId==='s1','일정 저장');
await p.go('#/sheets');await p.locator('[data-act=new-sheet]').first().click();await p.selectOption('#kSup','s1');await ed(m,d=>MD.rename(d,'sup','대솜화학','한빛케미칼'));await T();ok(await p.inputValue('#kSup')==='s0','체크시트 창: 합친 업체로');await p.locator('#kMake').click();await p.waitForTimeout(500);ok((await p.st()).sheets.at(-1).supplierId==='s0','체크시트 저장');
// 이력 목록의 협력사 조건
s=await p.st();ok(s.suppliers.length===2,'남은 협력사 '+s.suppliers.map(x=>x.name));ok(s.audits.every(a=>a.id==='a91'||s.suppliers.some(x=>x.id===a.supplierId)),'떠도는 이력 없음(원래 지워진 업체 것만)');await c.close()}
{const c=await L.ctx(b,{rm:true});const p=await c.page('pages/audit.html#/audits?s=s2',{'sqe-audit-v1':L.old()});const m=await L.mdPage(c);const n=await p.locator('.count b').innerText();await ed(m,OPS[3]);await p.waitForTimeout(500);ok(await p.inputValue('[data-f=sup]')==='s0','목록 조건도 합친 업체로 '+n+'→'+await p.locator('.count b').innerText());await c.close()}
await b.close();L.end()})()
