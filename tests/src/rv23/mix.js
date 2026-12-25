/* 두 판의 탭이 같은 저장소를 쓴다. A에서 고치고 B가 먼저 맞춘 뒤 A가 맞춘다. 기록이 사라지거나 이름을 잃는지 */
const X=require('./data/eq/h.js');const [,,va,vb,s0,n]=process.argv;const bad={},ex={};let g=0,ops=0;const add=(k,e)=>{bad[k]=(bad[k]||0)+1;ex[k]=ex[k]||e};
for(let s=+s0;s<+s0+ +n;s++){const R=X.rng(s*31+7),pk=l=>l[R(l.length)];X.reset();let a;try{a=X.base(va,R)}catch(e){add('처음 '+e.message,s);continue}g++;const ids=JSON.stringify(X.ids(a));let b=new X.PC(vb,a.LS);b.all();const path=[];
 for(let q=0;q<8;q++){const w=R(5)?a:b,o=w===a?b:a,M=w.MAT,k=R(7);let un=null;try{un=w.act((d,un)=>{const r=pk(d.rows),t=pk(d.rows),nn='새'+q;let z=1;
  if(k===0&&r.supplier)M.rename(d,'sup',r.supplier,R(3)?nn:t.supplier||nn,un);else if(k===1&&r.name)M.rename(d,'mat',{category:r.category,name:r.name},R(3)?{category:r.category,name:nn}:{category:t.category,name:t.name},un);
  else if(k===2)z=M.moveTo(d,r,{supplier:R(2)?nn:t.supplier||nn},un);else if(k===3)z=M.moveTo(d,r,{name:R(2)?nn:t.name||nn,category:t.category||'용제'},un);else if(k===4)M.assign(d,[[[r.id],[pk(X.PL),pk(X.PL)].filter((v,i,l)=>l.indexOf(v)===i)]],pk(['fill','set','add']),un);
  else if(k===5){const wy=w.MD.why(d,[r.id]);if(!wy[r.id]&&d.rows.length>3)M.del(d,[r.id],un)}else M.add(d,{category:pk(['용제','동박']),name:'m'+R(5),supplier:pk(['가나','다라',nn]),plant:pk(X.PL)},un);path.push(w.ver+k);return z},true)}catch(e){add('오류 '+e.message,[s,q,k]);break}
  if(!un)continue;ops++;o.MD.read();['rm','audit','kpi'].forEach(x=>o.MD.syncStored(x));w.all();o.all();w.all();
  if(!R(4)){const f=JSON.stringify(X.recs(w)).length;w.undo(un);o.all();w.all()}
  if(JSON.stringify(X.ids(a))!==ids){add('기록 수가 달라짐',[s,q,path.join()]);break}
  const r=X.recs(a);for(const i in r.rm)if(!r.rm[i].k||!r.rm[i].k[1]||!r.rm[i].k[2])add('이슈가 원자재나 업체를 잃음',[s,q,path.join(),i,r.rm[i].k]);for(const i in r.audit)if(!r.audit[i].k)add('AUDIT이 업체를 잃음',[s,q]);for(const i in r.kpi)if(!r.kpi[i].k)add('KPI가 업체를 잃음',[s,q])}
}console.log(va,'고침 /',vb,'맞춤',g+'판',ops+'일',JSON.stringify(bad),JSON.stringify(ex).slice(0,500));
