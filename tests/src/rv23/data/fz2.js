/* 이름 바꾸기·합치기·공급사가 따로 있어요·지우기·옮기기·공장 지정·제조사 지정을 모두 섞는다. 모양·되돌리기·미리 보기 */
const X=require('./mkh.js'),J=JSON.stringify;const[,,S='1',SEC='40',EXU='0']=process.argv;const t0=Date.now();let z=0,done=0;const cnt={},best={},how={};
const CO=['S1','S2','M1','M2','M3'],MA=[['용제','x'],['용제','y'],['동박','z']],PL=['A공장','B공장'];
function bad(k,sz,t){cnt[k]=(cnt[k]||0)+1;if(!best[k]||sz<best[k].sz)best[k]={sz,t}}
while(Date.now()-t0<SEC*1000){z++;const s=+S*1e6+z,R=X.rng(s),pk=l=>l[R(l.length)];X.reset();
 const rows=[],seen={},tm={};const N=1+R(5);let g=0;while(rows.length<N&&g++<30){const m=pk(MA),s1=pk(['S1','S2','M1'].slice(0,2+R(2))),pl=R(8)?pk(PL):'',k=m+s1;if(seen[k+pl])continue;seen[k+pl]=1;if(tm[k]===undefined)tm[k]=R(2)?'':pk(['M1','M2']);rows.push([m[0],m[1],s1,pl,tm[k]===s1?'':tm[k]])}
 const p=X.mm(rows),same=p.MD.same;let nr=0;const rs=p.get('mat').rows;
 rs.forEach((r,i)=>{const co=X.MKd(r);if(r.plant&&!R(3)&&nr<4){['2026-09','2026-10'].forEach(m=>{if(R(2))return;const k=p.get('kpi'),pl=k.plants.find(x=>x.name===r.plant),v=k.vendors.find(x=>x.plant===pl.id&&same(x.name,co));if(v&&!(k.rec[m]||{})[v.id]){X.kpi(p,co,r.plant,m,'k'+(nr++))}})}
  if(!R(3)&&nr<5)X.audit(p,co,R(2)?[r.name]:rs.filter(x=>same(X.MKd(x),co)).map(x=>x.name).filter((x,i,a)=>a.indexOf(x)===i),'a'+(nr++));if(!R(3))X.issue(p,r.category,r.name,r.supplier,r.plant,'i'+(nr++))});
 if(R(2)){p.get('audit').suppliers.forEach((a,i)=>X.setA(p,a.name,{memo:'메'+a.name,fav:1}));const k=p.get('kpi');k.vendors.forEach((v,i)=>{if(R(2))v.from='2026-0'+(1+i%8)});p.set('kpi',k);p.all();p.all()}
 const sp0=X.spot(p),log=[],ids0=J(X.ids(p)),n=1+R(3);const st=()=>'  자료 '+rows.map(r=>r.slice(0,4).join('/')+(r[4]?'['+r[4]+']':'')).join(' | ')+'\n  기록 '+J(sp0)+'\n  한 일 '+log.join(' ; ')+'\n  뒤 '+p.get('mat').rows.map(X.sh).join(' | ')+'\n  뒤기록 '+J(X.spot(p));
 for(let j=0;j<n;j++){const d=p.rd(),l=d.rows;if(!l.length)break;const r=pk(l),id=r.id,t=R(9);let f,nm,noun=0;const names=[...new Set(l.flatMap(x=>[x.supplier,x.maker]).filter(Boolean))];
  if(t<2){const v=pk(CO.concat(''));nm='제조사 '+X.sh(r)+'→'+(v||'(비움)');f=(d,un)=>p.MAT.setMk(d,p.MAT.byId(d,id),v,un)}
  else if(t===2){const c=pk(CO),ii=l.filter(()=>R(2)).map(x=>x.id);if(!ii.length)continue;nm='제조사 지정 '+l.filter(x=>ii.includes(x.id)).map(X.sh)+'→'+c;f=(d,un)=>{const seen={};ii.forEach(i=>{const r=p.MAT.byId(d,i),k=r&&p.MAT.k3(r);if(!r||seen[k]&&r.supplier)return;p.MAT.setMk(d,r,c,un);seen[k]=1})}}
  else if(t===3){const s2=pk(CO);if(same(s2,r.supplier))continue;nm='공급사만 '+X.sh(r)+'→'+s2;f=(d,un)=>p.MAT.moveTo(d,p.MAT.byId(d,id),{supplier:s2},un)}
  else if(t===4){const w=p.MD.why(d,[id]);if(w[id])continue;nm='지우기 '+X.sh(r);f=(d,un)=>p.MAT.del(d,[id],un)}
  else if(t===5){const a=pk(names),b='새'+j;nm='회사 이름 '+a+'→'+b;f=(d,un)=>p.MAT.rename(d,'sup',a,b,un)}
  else if(t===6){const a=pk(names),b=pk(names);if(same(a,b)||p.MD.clash(a,b).length)continue;nm='회사 합치기 '+a+'→'+b;noun=1;f=d=>p.MD.rename(d,'sup',a,b)}
  else if(t===7){const s2=pk(CO);if(same(s2,r.supplier)||r.maker)continue;nm='공급사 따로 '+X.sh(r)+' 공급사='+s2;f=(d,un)=>p.MAT.asMk(d,p.MAT.byId(d,id),s2,un)}
  else {const pl=PL.filter(()=>R(2)),k=p.MAT.k3(r),ii=l.filter(x=>p.MAT.k3(x)===k).map(x=>x.id),m=pk(['add','set','fill']);if(!pl.length)continue;nm='공장 지정 '+X.sh(r)+' '+m+' '+pl;f=(d,un)=>p.MAT.assign(d,[[ii,pl.slice()]],m,un)}
  const bf=X.sig2(p),b0=X.spot(p);const dz=JSON.parse(J(p.rd())),u2=[];p.MAT.begin(dz,u2);f(dz,u2);const tr=p.MAT.trips(p.rd(),dz);
  const un=p.act(f);if(!un)continue;log.push(nm);done++;const af=X.spot(p),sz=rows.length*3+log.length*4+Object.keys(sp0).length;
  if(J(X.ids(p))!==ids0)bad('기록이 없어짐',sz,st());X.check(p).filter(x=>!/다른|이름이 다름|raw에 없음/.test(x[0])).forEach(x=>bad('모양: '+x[0],sz,st()+'\n  '+J(x)));
  const rw=p.get('mat').rows,tm2={};rw.forEach(r=>{if(!r.supplier)return;const k=p.MAT.k3(r);if(tm2[k]===undefined)tm2[k]=p.MD.norm(r.maker);else if(tm2[k]!==p.MD.norm(r.maker))bad('같은 원자재·공급사인데 제조사가 다름',sz,st());if(r.maker&&same(r.maker,r.supplier))bad('제조사=공급사',sz,st())});
  /* 기록이 있는 회사의 줄이 있는지 */
  Object.keys(af).forEach(i=>{const k=af[i];if(i[0]==='k'&&!rw.some(r=>(same(X.MKd(r),k[0])||same(r.supplier,k[0]))&&same(r.plant,k[1])))bad('KPI 자리의 줄이 없음',sz,st()+i);if(i[0]==='a'&&k[1].split(',').some(n=>n&&!rw.some(r=>(same(X.MKd(r),k[0])||same(r.supplier,k[0]))&&same(r.name,n))))bad('AUDIT 자리의 줄이 없음',sz,st()+i);if(i[0]==='r'&&!rw.some(r=>same(r.name,k[1])&&same(r.category,k[0])&&same(r.supplier,k[2])))bad('이슈 자리의 줄이 없음',sz,st()+i)});
  /* KPI는 공장이 여럿이어도 같은 달을 한 번만 센다 */const mon={},kk={};{const c=p.get('kpi').rec;Object.keys(c).forEach(m=>Object.keys(c[m]).forEach(v=>mon['kpi:'+c[m][v].id]=m))}let a=0,k=0;if(!noun){Object.keys(b0).forEach(i=>{const x=b0[i],y=af[i];if(i[0]==='a'&&!same(x[0],y[0]))a++;if(i[0]==='k'&&!same(x[0],y[0])){const g=[x[0],y[0],mon[i]].join('|').toLowerCase();if(!kk[g]){kk[g]=1;k++}}});let ta=0,tk=0;tr.forEach(x=>{if(x.k==='mka')ta+=x.n;if(x.k==='mkk')tk+=x.n});if(a!==ta||k!==tk)bad('옮긴 수가 알림과 다름',sz,st()+'\n  알림 '+ta+','+tk+' 실제 '+a+','+k)}
  if(!R(2)&&!(noun&&0)){p.undo(un);how[p.how]=(how[p.how]||0)+1;log.push('되돌리기('+p.how+')');const s1=X.sig2(p);Object.keys(bf).forEach(k=>{if(bf[k]!==s1[k])bad('되돌리기 다름('+p.how+') '+k+(noun?' 합치기':''),sz,st()+'\n  전 '+bf[k]+'\n  뒤 '+s1[k])})}
 }}
console.log('판',z,'일',done,J(how),J(cnt,null,1));for(const k in best)console.log('### '+k+'\n'+best[k].t);
