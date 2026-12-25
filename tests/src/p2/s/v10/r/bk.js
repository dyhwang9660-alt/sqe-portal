/* 브라우저 공용 */
const x=module.exports=require('./k.js'),fs=require('fs');
/* 다른 컴퓨터: 같은 자료에서 시작해 ops를 raw data 화면에서 하고 백업 자료를 받는다 */
x.other=async(b,v,ops,seed)=>{const p=await x.start(b,v,'pages/materials.html#/list',{t:600,seed});await x.ops(p,ops);const o=await p.evaluate(()=>{const g=k=>JSON.parse(localStorage.getItem(k));return{sqe:'all',version:1,at:'2026-12-24 10:30',data:{mat:g('sqe-mat-v1'),rm:g('rm-issue-manager-v2'),audit:g('sqe-audit-v1'),kpi:g('sqe-kpi-v1')}}});await p.context().close();return o};
/* ops: ['sup',a,b] ['cat',a,b] ['plant',a,b] ['mat',{..},{..}] ['mv',줄 id,{plant:..}] ['ins',{..}] ['del',id] — 화면의 act()와 같은 함수(MAT·MD)를 쓰고, 세 화면을 맞춘다 */
x.ops=(f,ops)=>f.evaluate(ops=>{const all=()=>{for(let i=0,g=true;i<9&&g;i++){g=false;Object.keys(MD.APPS).forEach(a=>{if(MD.syncStored(a))g=true})}};ops.forEach(o=>{const d=MD.read(),un=[];MAT.begin(d,un);if(o[0]==='mv')MAT.moveTo(d,d.rows.find(r=>r.id===o[1]),o[2],un);else if(o[0]==='ins')MAT.add(d,o[1],un);else if(o[0]==='del')MAT.del(d,[o[1]],un);else MAT.rename(d,o[0],o[1],o[2],un);MD.write(d);all()})},ops);
/* 이슈·KPI·AUDIT가 처음에 걸려 있던 줄(id)과 지금 줄을 견준다 */
x.link=p=>p.evaluate(()=>{const g=k=>JSON.parse(localStorage.getItem(k)),d=g('sqe-mat-v1'),rm=g('rm-issue-manager-v2'),au=g('sqe-audit-v1'),kp=g('sqe-kpi-v1'),S=(a,b)=>String(a||'')===String(b||'');const live0=window.__L0;
 const o={이슈:rm.issues.length,AUDIT:au.audits.length,KPI:Object.values(kp.rec).reduce((n,m)=>n+Object.keys(m).length,0)};
 o.이슈줄없음=rm.issues.filter(i=>{const m=rm.materials.find(m=>m.id===i.materialId);return!m||!d.rows.some(r=>S(r.category,m.category)&&S(r.name,m.name)&&S(r.supplier,i.supplier)&&S(r.plant,i.plant))}).length;
 o.확인필요=d.rows.filter(r=>r.chk&&r.id!=='r9').map(r=>[r.category,r.name,r.supplier,r.plant].join('/')+'('+r.chk+')');
 const old=JSON.parse(localStorage.getItem('zz-link')||'null');const now={};rm.issues.forEach(i=>{const m=rm.materials.find(m=>m.id===i.materialId)||{},r=d.rows.find(r=>S(r.category,m.category)&&S(r.name,m.name)&&S(r.supplier,i.supplier)&&S(r.plant,i.plant));now[i.id]=r?r.id:''});
 if(!old)localStorage.setItem('zz-link',JSON.stringify(now));else o.이슈가다른줄=Object.keys(old).filter(i=>i in now&&old[i]&&d.rows.some(r=>r.id===old[i])&&now[i]!==old[i]).length;
 const ap={rm:rm.md,audit:au.md,kpi:kp.md};o.n=d.n+'/'+['rm','audit','kpi'].map(k=>(ap[k]||{}).n).join(',');
 o.업체=[...new Set(d.rows.map(r=>r.supplier))].join(',');o.이슈업체=[...new Set(rm.issues.map(i=>i.supplier))].join(',');o.AUDIT업체=[...new Set(au.audits.map(a=>(au.suppliers.find(s=>s.id===a.supplierId)||{}).name))].join(',');o.KPI업체=[...new Set(Object.values(kp.rec).flatMap(m=>Object.keys(m)).map(v=>(kp.vendors.find(z=>z.id===v)||{}).name))].join(',');return o});
/* raw data 화면에서 복원 */
x.rawRestore=async(p,o)=>{const f='@WORK@/p2/s/rv6/restore/_bk_'+process.pid+'.json';fs.writeFileSync(f,JSON.stringify(o));await p.setInputFiles('#restoreFile',f);await p.waitForSelector('#modal-root #ok');await p.click('#modal-root #ok');await p.waitForFunction(()=>/복원했어요|못했어요/.test(document.querySelector('#toast').innerText));await p.waitForTimeout(150);return x.toast(p)};
