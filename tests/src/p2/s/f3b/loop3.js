/* 화면에서 닿는 길: 두 제조사 줄의 공장을 C→B로 고치는데, B에 같은 달 KPI가 이미 있어 C의 KPI가 남는 경우. node loop3.js */
const X=require('./core.js'),V=process.env.V||'new';
const p=X.mk(V,[['용제','m1','가나','C공장','사아'],['용제','m2','가나','C공장','자차'],['용제','m3','가나','B공장','사아'],['용제','m4','가나','B공장','자차']]);
['사아','자차'].forEach(s=>['B공장','C공장'].forEach(q=>X.kpi(p,s,q,'2026-08')));p.all();const n=[];
['m1','m2'].forEach(m=>{p.act((d,un)=>{p.MAT.moveTo(d,d.rows.find(r=>r.name===m),{plant:'B공장'},un)});['rm','audit','kpi'].forEach(k=>p.MD.syncStored(k));n.push(p.get('mat').rows.length)});
for(let i=0;i<6;i++){['rm','audit','kpi'].forEach(k=>p.MD.syncStored(k));n.push(p.get('mat').rows.length)}
X.ok(n[2]===n[7],'공장을 고친 뒤 화면을 여러 번 열어도 줄 수가 그대로',n.join());console.log(p.get('mat').rows.slice(0,9).map(r=>[r.category,r.name,r.supplier,r.plant,r.maker,r.chk||''].join('/')).join(' | '));X.end();
