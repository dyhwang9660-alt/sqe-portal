/* [MD 몫] 한 공급사가 납품하는 두 제조사의 KPI 기록이 있는 줄을 지우면, 맞출 때마다 '확인 필요' 줄이 한 줄씩 끝없이 늘어난다. node loop.js  (MDF=고친 화면 파일 이면 그 MD로) */
const X=require('./core.js'),V=process.env.V||'new';
const p=X.mk(V,[['용제','m1','가나','A공장','사아'],['용제','m2','가나','A공장','자차'],['용제','m1','가나','C공장','사아'],['용제','m2','가나','C공장','자차']]);
X.kpi(p,'사아','C공장','2026-08');X.kpi(p,'자차','C공장','2026-08');p.all();
p.act((d,un)=>{p.MD.remove(d,d.rows.filter(r=>r.plant==='C공장').map(r=>r.id))});const n=[];
for(let i=0;i<5;i++){['rm','audit','kpi'].forEach(k=>p.MD.syncStored(k));n.push(p.get('mat').rows.length)}
X.ok(n[0]===n[4]&&n[4]<=6,'지운 뒤 KPI 화면을 다섯 번 열어도 줄 수가 그대로',n.join());console.log(p.get('mat').rows.slice(0,8).map(r=>[r.category,r.name,r.supplier,r.plant,r.maker,r.chk||''].join('/')).join(' | '));X.end();
