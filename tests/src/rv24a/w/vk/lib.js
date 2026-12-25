/* 검토자(반박) 틀. AUDIT 화면의 저장(5417~5421줄)과 똑같이 새 회사·새 원자재를 등록하면서 기록을 남긴다 */
const X=require('./mkh.js');module.exports=X;
X.auditNew=(p,co,cat,name,id,o)=>{const s=p.get('audit'),S=p.MD.same;let q=s.suppliers.find(x=>S(x.name,co));if(!q)s.suppliers.push(q={id:'s_'+co,name:co,code:'',chemical:true,contact:'',memo:'',materials:[]});if(!q.materials.some(m=>S(m.name,name)))q.materials.push({category:cat,name});if(id)s.audits.push({id,supplierId:q.id,materials:[name],date:'2026-10-01'});Object.assign(q,o||{});p.set('audit',s);p.all()};
/* KPI에만 있던 업체(예전 KPI 자료나 KPI 백업에서 온 것) */
X.kpiNew=(p,co,plant,months,o)=>{const k=p.get('kpi'),pl=k.plants.find(x=>x.name===plant),v={id:'v_'+co+plant,name:co,plant:pl.id,cats:[],from:'',to:''};Object.assign(v,o||{});k.vendors.push(v);months.forEach(m=>{(k.rec[m]=k.rec[m]||{})[v.id]={rate:1,id:co+plant+m,m}});p.set('kpi',k);p.all()};
X.mk1=(p,memo,v)=>p.act((d,un)=>p.MAT.setMk(d,d.rows.find(r=>r.memo===memo),v,un));
X.touch=(p,memo)=>{const d=p.rd();d.rows.find(r=>r.memo===memo).spec='딴것'+Math.random();p.MD.write(d);p.all()};
/* 한 줄로 */
X.st=p=>{const d=p.get('mat'),s=X.sig2(p);return{raw:d.rows.map(X.sh).join(' | '),rec:Object.entries(X.spot(p)).map(([k,v])=>k+'→'+(v||[]).join('/')).join('  '),au:s.au,kp:s.kp}};
X.say=(p,t)=>{const z=X.st(p);console.log('  ['+t+']\n     raw  '+z.raw+'\n     기록 '+z.rec+'\n     AU   '+z.au+'\n     KP   '+z.kp)};
X.vers=()=>(process.env.V||'new,md0').split(',');
