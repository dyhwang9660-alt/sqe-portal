// raw data에서 바꾸기: 화면이 열려 있을 때(open)와 닫혀 있다 열 때(closed)
const L=require('./lib.js'),fs=require('fs');const MDJ=fs.readFileSync('@WORK@/p2/s/md/md.js','utf8');
(async()=>{const b=await L.chromium.launch();for(const mode of ['open','closed']){console.log('==',mode);const cx=await L.ctx(b);
let p=await cx.page('pages/rm_issue_v2.html#/material/m0',{'rm-issue-manager-v2':L.S.rm()});const r=await cx.page('');await r.goto('http://m.test/blank.txt');await r.evaluate(s=>{const e=document.createElement('script');e.textContent=s+';window.MD=MD';document.head.append(e)},MDJ);
const before=await p.st();const go=async f=>{if(mode==='closed')await p.close();await f();if(mode==='closed')p=await cx.page('pages/rm_issue_v2.html#/material/m0');else await p.waitForTimeout(900)};
const cnt=s=>s.issues.length+'/'+s.issues.reduce((n,i)=>n+i.history.length,0);const c0=cnt(before);let s;
await go(()=>r.edit((d)=>{MD.rename(d,'sup','한빛케미칼','한빛신소재');MD.rename(d,'plant','A공장','1공장');MD.rename(d,'cat','용제','유기용제');MD.rename(d,'mat',{category:'유기용제',name:'PGMEA'},{category:'유기용제',name:'PGMEA-2'})}));
s=await p.st();L.ok(cnt(s)===c0,'이슈·이력 수 '+cnt(s));
L.ok(s.issues.filter(i=>i.supplier==='한빛신소재').length===2&&!s.issues.some(i=>i.supplier==='한빛케미칼'),'업체 이름');L.ok(!s.issues.some(i=>i.plant==='A공장')&&s.issues.filter(i=>i.plant==='1공장').length===before.issues.filter(i=>i.plant==='A공장').length&&s.lists.plants.includes('1공장')&&!s.lists.plants.includes('A공장'),'공장 이름 '+s.lists.plants);
const m=s.materials.find(x=>x.id==='m0');L.ok(m&&m.name==='PGMEA-2'&&m.category==='유기용제'&&m.memo==='규격 99.5% 이상'&&s.materials.length===6,'원자재·종류 이름, 메모 그대로 '+JSON.stringify(m&&m.suppliers));L.ok(s.lists.categories.includes('유기용제')&&!s.lists.categories.includes('용제'),'종류 '+s.lists.categories);
L.ok((await p.locator('.mat-h h1').innerText()).includes('PGMEA-2'),'화면에 새 이름 '+(await p.locator('.mat-h .cat').innerText()));
// 합치기: NMP → PGMEA-2, 세진소재 → 한빛신소재
await p.go('#/material/m1');const was=before.issues.filter(i=>i.materialId==='m1').length;
await go(()=>r.edit(d=>{MD.rename(d,'mat',{category:'유기용제',name:'NMP'},{category:'유기용제',name:'PGMEA-2'});MD.rename(d,'sup','세진소재','한빛신소재')}));
s=await p.st();const one=s.materials.filter(x=>x.name==='PGMEA-2');L.ok(one.length===1&&!s.materials.some(x=>x.name==='NMP'),'원자재 합침 '+one.map(x=>x.id));L.ok(s.issues.filter(i=>i.materialId===one[0].id).length===3+was&&cnt(s)===c0,'이슈가 합친 곳으로 '+s.issues.filter(i=>i.materialId===one[0].id).length);L.ok(one[0].suppliers.length===1&&one[0].suppliers[0].name==='한빛신소재','협력사 합침 '+JSON.stringify(one[0].suppliers));
if(mode==='open'){L.ok(await p.evaluate(()=>location.hash)==='#/material/'+one[0].id&&(await p.locator('.mat-h h1').innerText()).includes('PGMEA-2'),'보던 원자재가 합친 원자재로 바뀜 '+await p.evaluate(()=>location.hash))}
// 지우기·거래 종료: 이슈가 있는 것과 없는 것
await go(()=>r.edit(d=>{const del=n=>MD.remove(d,d.rows.filter(x=>x.name===n).map(x=>x.id));del('미리등록 첨가제');del('BPA 수지');d.rows.filter(x=>x.supplier==='새봄메탈').forEach(x=>MD.set(d,x,'off','2026-12-01'))}));
s=await p.st();L.ok(!s.materials.some(x=>x.name==='미리등록 첨가제'),'이슈 없는 원자재는 빠짐');const bp=s.materials.find(x=>x.name==='BPA 수지');L.ok(bp&&cnt(s)===c0&&s.issues.filter(i=>i.materialId===bp.id).length===2,'이슈 있는 원자재·이슈는 남음 off='+(bp&&bp.off)+' '+JSON.stringify(bp&&bp.suppliers));
const cf=s.materials.find(x=>x.name==='12㎛ 동박');L.ok(cf.suppliers.find(x=>x.name==='새봄메탈').off&&!cf.off,'거래 종료 표시 '+JSON.stringify(cf.suppliers));
await p.go('#/material/'+cf.id);await p.waitForTimeout(300);await p.screenshot({path:'t2_'+mode+'_off.png'});L.ok(/거래 종료 2026\.12\.01/.test(await p.locator('.rawt').innerText()),'납품 정보에 거래 종료');
await p.go('#/materials');await p.screenshot({path:'t2_'+mode+'_mats.png'});const raw=await r.raw();L.ok(!raw.rows.some(x=>/용제\|NMP|한빛케미칼|세진소재|A공장/.test([x.category,x.name].join('|')+x.supplier+x.plant)),'옛 이름이 raw에 되살아나지 않음');
const j=JSON.stringify(await p.st()),k=JSON.stringify(raw);await p.reload();await p.waitForTimeout(600);L.ok(JSON.stringify(await p.st())===j&&JSON.stringify(await p.raw())===k,'다시 열어도 변화 없음');
await cx.close()}await b.close();L.end()})();
