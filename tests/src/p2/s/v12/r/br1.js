/* 공장과 원자재명을 밀어 옮긴 줄들(C→A와 B→C, PGMEA→PGMEA-2와 NMP→PGMEA)을 복원·되돌리기. 포털의 전체 복원 → raw data 화면의 복원을 이어서, 그리고 다른 컴퓨터의 백업.
   KPI·AUDIT 기록이 저마다 제 줄을 따라가고, 하나로 합쳐지거나 남의 자리에 남지 않아야 한다 */
const x=require('./k.js'),L=require('./lib.js'),fs=require('fs'),J=JSON.stringify;
const sum=p=>p.evaluate(()=>{const g=k=>JSON.parse(localStorage.getItem(k)),d=g('sqe-mat-v1'),a=g('sqe-audit-v1'),k=g('sqe-kpi-v1'),pn=i=>(k.plants.find(z=>z.id===i)||{}).name;return{raw:d.rows.map(r=>[r.name,r.supplier,r.plant,r.chk?'확인':''].filter(Boolean).join('/')).join(' | '),AUDIT:a.audits.map(i=>i.id+':'+(a.suppliers.find(s=>s.id===i.supplierId)||{}).name+'/'+i.materials).join(' | '),KPI:Object.keys(k.rec).map(m=>Object.keys(k.rec[m]).map(id=>{const v=k.vendors.find(z=>z.id===id);return k.rec[m][id].id+':'+(v?v.name+'/'+pn(v.plant):'없음')}).join(',')).join(' | ')}});
const say=async(t,p,w)=>{const o=await sum(p);console.log('--',t,'\n   raw  ',o.raw,'\n   AUDIT',o.AUDIT,'\n   KPI  ',o.KPI);x.eq(o,w,t);x.eq((await x.lone(p)).join(' | '),'',t+': 줄 없는 기록·업체 없음')};
/* 바른 답: 옮기기 전(A)과 옮긴 뒤(B). 다른 줄이 떠난 자리로 들어가도 기록은 제 줄과 함께 간다 */
const A={raw:'35um/대한/C공장 | SF10/대한/B공장 | PGMEA/한빛/A공장 | NMP/한빛/A공장 | DMF/삼짐/A공장',AUDIT:'aP:한빛/PGMEA | aN:한빛/NMP',KPI:'kB:대한/B공장 | kC:대한/C공장'};
const B={raw:'35um/대한/A공장 | SF10/대한/C공장 | PGMEA-2/한빛/A공장 | PGMEA/한빛/A공장 | DMF/삼짐/A공장',AUDIT:'aP:한빛/PGMEA-2 | aN:한빛/PGMEA',KPI:'kB:대한/C공장 | kC:대한/A공장'};
/* 묻는 창(f: 화면)의 줄 수와, 이름을 백업한 그대로 돌린다는 말. 아래에서 정말 그렇게 되는지 본다 */
const ask=async f=>{const t=await f.evaluate(()=>document.querySelector('#modal-root .md-b').innerText.replace(/\s+/g,' '));console.log('  물음:',t);x.ok(/지금 목록 5줄을 백업의 5줄/.test(t)&&/백업한 그대로 돌아가고/.test(t),'물음: 5줄, 이름은 백업한 그대로')};
const told=async(f,w)=>x.eq(await x.toast(f),w,'알림 ‘'+w+'’');
const base=v=>{const p=L.mk(v,[['동박','35um','대한','C공장'],['필러','SF10','대한','B공장'],['용제','PGMEA','한빛','A공장'],['용제','NMP','한빛','A공장'],['용제','DMF','삼짐','A공장']]);L.kpi(p,'대한','B공장','2026-09','kB');L.kpi(p,'대한','C공장','2026-10','kC');L.audit(p,'한빛',['PGMEA'],'aP');L.audit(p,'한빛',['NMP'],'aN');return p};
const shift=p=>{L.mv(p,'R0',{plant:'A공장'});L.mv(p,'R1',{plant:'C공장'});L.mv(p,'R2',{name:'PGMEA-2'});L.mv(p,'R3',{name:'PGMEA'})};
const f=n=>__dirname+'/_'+n+'.json';
x.run(async(b,v)=>{const V=v==='site'?'e65240e':'V16';
 if(v==='new'){ // 컴퓨터 한 대: 포털의 전체 복원 → raw data 화면의 복원
  const p0=base(V);fs.writeFileSync(f('b1'),J(p0.backup()));shift(p0);fs.writeFileSync(f('b2'),J(p0.backup()));
  const p=await x.start(b,v,'SQE_portal.html#/app/kpi/score',{seed:o=>{Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]))},arg:p0.LS,t:1200});await p.evaluate(()=>{location.hash='#/app/audit/audits'});await p.waitForTimeout(900);await say('줄을 옮긴 뒤 (백업 2)',p,B);
  await p.evaluate(()=>BACK.open());await p.setInputFiles('#bkFile',f('b1'));await p.waitForSelector('[data-bk="apply"]');await p.click('[data-bk="apply"]');await p.waitForTimeout(1800);await say('포털에서 백업 1 전체 복원',p,A);
  await p.evaluate(()=>{location.hash='#/app/mat/data'});await p.waitForTimeout(1200);const m=x.frame(p,'mat');await m.setInputFiles('#restoreFile',f('b2'));await m.waitForSelector('#modal-root #ok');await ask(m);await m.click('#modal-root #ok');await p.waitForTimeout(1200);await told(m,'복원했어요 되돌리기');await say('raw data 화면에서 백업 2 복원 (나머지 화면도 열려 있음)',p,B);
  await m.click('#toast [data-act="undo"]');await p.waitForTimeout(1200);await told(m,'되돌렸어요');await say('되돌리기',p,A);await p.context().close()}
 // 다른 컴퓨터의 백업
 const a=base(V),q=a.copy();L.ren(q,'sup','삼짐','삼짐화학');fs.writeFileSync(f('b3'),J(q.get('mat')));shift(a);
 const p=await x.start(b,v,'pages/materials.html#/data',{seed:o=>{Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]))},arg:a.LS,t:900});await say('[다른 컴퓨터의 백업] 복원 전',p,B);await p.setInputFiles('#restoreFile',f('b3'));await p.waitForSelector('#modal-root #ok');await ask(p);await p.click('#modal-root #ok');await p.waitForTimeout(500);await told(p,'복원했어요 되돌리기');await say('[다른 컴퓨터의 백업] 복원',p,Object.assign({},A,{raw:A.raw.replace('삼짐','삼짐화학')}));await p.click('#toast [data-act="undo"]');await p.waitForTimeout(500);await told(p,'되돌렸어요');await say('[다른 컴퓨터의 백업] 되돌리기',p,B);await p.context().close()});
