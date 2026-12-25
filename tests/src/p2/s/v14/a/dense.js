/* 촘촘한 자료. 공통 틀 */
const L=require('./lib.js'),X=L.X,J=JSON.stringify,P=JSON.parse;
const E=exports;E.L=L;E.X=X;E.J=J;E.P=P;
E.base=(ver,R,o={})=>{const PL=['A','B','C','D'],MT=['m1','m2','m3','m4'],SU=['가','나','다'],rows=[],k={};
 for(let i=0;i<(o.rows||7);i++){const r=['용제',MT[R(4)],SU[R(3)],o.blank&&!R(5)?'':PL[R(4)]];if(k[r.join()])continue;k[r.join()]=1;rows.push(r)}
 const p=L.mk(ver,rows,{cats:['용제','동박'],plants:PL});
 const K=p.get('kpi');K.vendors.forEach((v,i)=>{if(R(2)){const m='2026-0'+(i%9+1);K.rec[m]=K.rec[m]||{};K.rec[m][v.id]={rate:1,id:'k'+i}}if(R(2)){v.from='20'+(10+i)+'-01'}});p.set('kpi',K);
 const A=p.get('audit');let q=0;A.suppliers.forEach((u,i)=>{u.memo='메모S'+i;if(R(2))u.fav='2026-01-0'+(i+1);u.materials.forEach(m=>{if(R(2))A.audits.push({id:'a'+q++,supplierId:u.id,date:'2026-10-01',materials:[m.name]})})});p.set('audit',A);
 const M=p.get('rm');q=0;M.materials.forEach((m,i)=>{m.memo='메모M'+i});p.get('mat').rows.forEach(r=>{if(r.plant&&!R(3)){const m=M.materials.find(x=>x.name===r.name);M.issues.push({id:'i'+q++,materialId:m.id,supplier:r.supplier,plant:r.plant})}});p.set('rm',M);p.all();return p};
let u=0;E.reset=()=>{u=0};
E.op=(p,R,log,o={})=>{const MD=p.MD,MAT=p.MAT,d=MD.read(),pk=l=>l[R(l.length)],W=o.w||['row','row','row','row','sup','plant','mat','ins','del','undo','row2'],t=pk(W),nn=x=>x+'~'.slice(1)+(++u);
 const kk=r=>[r.name,r.supplier,r.plant].join('/');if(!d.rows.length)return;
 if(t==='undo'){if(p.un&&!p.un.keep){log.push('되돌리기');p.undo(p.un);p.un=null}return}
 const go=(m,f)=>{const s=J(d);let un;try{un=p.act(f)}catch(e){throw e}if(un){log.push(m);p.un=un;p.un.keep=un.keep}return un};
 if(t==='ins'){const v={category:'용제',name:pk(['m1','m2','m3','m4']),supplier:pk(['가','나','다']),plant:o.blank&&!R(4)?'':pk(d.lists.plants),memo:'N'+(++u)};return go('넣기 '+kk(v),(d,un)=>MAT.add(d,v,un))}
 if(t==='del'){const r=pk(d.rows);if(MD.why(d,[r.id])[r.id])return;return go('지우기 '+kk(r),(d,un)=>MAT.del(d,[r.id],un))}
 const mv1=(r)=>{const k=pk(o.sup?['plant','plant','name','name','supplier']:['plant','plant','name','name']);const v=k==='plant'?pk(d.lists.plants):k==='name'?pk(['m1','m2','m3','m4']):pk(['가','나','다']);return[k,v]};
 if(t==='row'){const r=pk(d.rows),[k,v]=mv1(r);if(MD.same(r[k],v))return;return go('옮기기 '+kk(r)+' '+k+'→'+v,(d,un)=>MAT.moveTo(d,d.rows.find(q=>q.id===r.id),{[k]:v},un))}
 if(t==='row2'){const l=[];for(let i=2+R(3);i>0;i--){const r=pk(d.rows),[k,v]=mv1(r);l.push([r.id,k,v,kk(r)])}return go('한꺼번에 '+l.map(x=>x[3]+' '+x[1]+'→'+x[2]).join(' & '),(d,un)=>l.forEach(x=>MAT.moveTo(d,d.rows.find(q=>q.id===x[0]),{[x[1]]:x[2]},un)))}
 const LS={sup:[...new Set(d.rows.map(r=>r.supplier).filter(Boolean))],plant:d.lists.plants.slice(),mat:[...new Set(d.rows.map(r=>r.name).filter(Boolean))]};
 const POOL={sup:['가','나','다','라'],plant:['A','B','C','D','E'],mat:['m1','m2','m3','m4','m5']};const a=pk(LS[t]),b=pk(POOL[t]);if(a===b)return;const w=x=>t==='mat'?{category:'용제',name:x}:x;
 const there=MAT.taken(d,t,w(b))||t==='plant'&&LS.plant.includes(b);if(there&&!MAT.taken(d,t,w(b))&&t==='plant')return;
 if(there){if(o.nomerge)return;if(t==='sup'&&MD.clash(a,b).length)return;log.push('합치기 '+t+' '+a+'→'+b);p.act(d=>MD.rename(d,t,w(a),w(b)));p.un=null;return}
 return go('이름 '+t+' '+a+'→'+b,(d,un)=>MAT.rename(d,t,w(a),w(b),un))};
