/* 기능 시험의 도구. snap: 네 화면의 기록을 이름으로 풀어 적은 것(되돌리기 비교용) */
const X=module.exports=require('./k.js');
X.snap=p=>p.evaluate(()=>{const d=JSON.parse(localStorage['sqe-mat-v1']);const z=MD.dry(d,MAT.texts()),o={};
 o.rows=d.rows.slice().sort((a,b)=>a.id<b.id?-1:1).map(r=>['id','category','name','supplier','maker','plant','code','contact','itemCode','spec','memo','nk','chk','off','cost'].map(k=>r[k]||'').join('|'));
 const sn={};z.audit.suppliers.forEach(s=>sn[s.id]=s.name);o.audit=z.audit.audits.map(a=>a.id+'|'+sn[a.supplierId]+'|'+(a.materials||[]).join(',')).sort();
 const pn={};z.kpi.plants.forEach(q=>pn[q.id]=q.name);const v={};z.kpi.vendors.forEach(q=>v[q.id]=q.name+'|'+pn[q.plant]);
 o.per=z.kpi.vendors.map(q=>q.name+'|'+pn[q.plant]+'|'+(q.from||'')+'|'+(q.to||'')).sort();
 o.rec=[];Object.keys(z.kpi.rec).forEach(m=>Object.keys(z.kpi.rec[m]).forEach(i=>o.rec.push(m+'|'+v[i]+'|'+JSON.stringify(z.kpi.rec[m][i]).length)));o.rec.sort();
 o.rm=z.rm.issues.map(i=>[i.id,i.supplier,i.material||i.materialName||'',i.plant].join('|')).sort();return o});
X.diff=(a,b)=>{const o=[];Object.keys(a).forEach(k=>{a[k].filter(x=>!b[k].includes(x)).forEach(x=>o.push('-'+k+' '+x));b[k].filter(x=>!a[k].includes(x)).forEach(x=>o.push('+'+k+' '+x))});return o};
X.t=(p,ms=350)=>p.waitForTimeout(ms);
X.undo=async p=>{await p.click('#toast button');await X.t(p,500)};
X.row=async(p,id)=>{await p.evaluate(i=>{location.hash='#/list?row='+i},id);await X.t(p,600)};
X.modal=p=>p.evaluate(()=>{const m=document.querySelector('.modal');return m?m.innerText.replace(/\n+/g,' / '):''});
X.val=(p,k)=>p.evaluate(k=>{const e=document.querySelector('#drawer-root [data-v="'+k+'"]');return e?e.value:null},k);
X.fill=async(p,k,v)=>{await p.fill('#drawer-root [data-v="'+k+'"]',v);await p.press('#drawer-root [data-v="'+k+'"]','Tab');await X.t(p,120)};
