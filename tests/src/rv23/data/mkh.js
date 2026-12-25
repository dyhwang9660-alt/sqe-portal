/* 제조사가 있는 자료 틀. h.js 위에 얹는다 */
const X=require('./eq/h.js');module.exports=X;const J=JSON.stringify;
X.SM=X.MKd=r=>r.maker&&r.maker.trim()?r.maker:r.supplier;
/* rows [종류,이름,공급사,공장,제조사] */
X.mm=(rows,ver)=>{const p=new X.PC(ver||'new'),d=X.empty(p,['용제','동박'],['A공장','B공장','C공장']);rows.forEach((r,i)=>p.MD.insert(d,{category:r[0],name:r[1],supplier:r[2],plant:r[3],maker:r[4]||'',memo:'R'+i}));p.MD.write(d);X.zero(p);p.all();return p};
X.sh=r=>[r.category,r.name,r.supplier,r.plant||'(빈)'].join('/')+(r.maker?'['+r.maker+']':'')+(r.chk?'*':'')+(r.nk?'nk':'');
/* 기록의 자리 */
X.spot=p=>{const r=X.recs(p),o={};['rm','audit','kpi'].forEach(a=>Object.keys(r[a]).forEach(i=>o[a+':'+i]=r[a][i].k));return o};
X.sig2=p=>{const s=X.sig(p),d=p.get('mat'),au=p.get('audit'),kp=p.get('kpi'),pn={};kp.plants.forEach(q=>pn[q.id]=q.name);const L=l=>l.slice().sort();
 s.raw=L(d.rows.map(r=>[r.category,r.name,r.supplier,r.plant,r.maker||'',r.memo,r.chk||'',r.nk||'',r.off||'',r.itemCode,r.code,r.contact].join('/'))).join(' | ');
 s.au=L(au.suppliers.map(m=>[m.name,m.memo||'',m.fav||'',m.code||'',m.contact||'',m.chemical,L((m.materials||[]).map(x=>x.name)).join('+')].join('~'))).join(' | ');
 s.kp=L(kp.vendors.map(v=>[v.name,pn[v.plant],v.from||'',v.to||'',v.nk||'',v.off||''].join('~'))).join(' | ');return s};
X.pr=(p,t)=>{const d=p.get('mat'),s=X.sig2(p);console.log('-- '+(t||'')+'\n   raw  '+d.rows.map(X.sh).join(' | ')+'\n   기록 '+J(X.spot(p))+'\n   AUDIT회사 '+s.au+'\n   KPI회사 '+s.kp)};
X.setK=(p,name,plant,o)=>{const k=p.get('kpi'),pl=k.plants.find(x=>x.name===plant),v=k.vendors.find(x=>x.plant===pl.id&&p.MD.same(x.name,name));Object.assign(v,o);p.set('kpi',k)};
X.setA=(p,name,o)=>{const k=p.get('audit'),v=k.suppliers.find(x=>p.MD.same(x.name,name));Object.assign(v,o);p.set('audit',k)};
