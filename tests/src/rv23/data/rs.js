/* 백업 → 제조사 일 → 복원(raw만·한 화면만·전체) → 되돌리기 */
const X=require('./mkh.js'),J=JSON.stringify;const[,,S='1',SEC='40',MODE='mk',HOW='raw,solo,all',OLD='0']=process.argv;const t0=Date.now();let z=0,done=0;const cnt={},best={};const HW=HOW.split(',');
const CO=['S1','S2','M1','M2','M3'],MA=[['용제','x'],['용제','y'],['동박','z']],PL=['A공장','B공장'];
function bad(k,sz,t){cnt[k]=(cnt[k]||0)+1;if(!best[k]||sz<best[k].sz)best[k]={sz,t}}
while(Date.now()-t0<SEC*1000){z++;const s=+S*1e6+z,R=X.rng(s),pk=l=>l[R(l.length)];X.reset();
 const rows=[],seen={},tm={};const N=1+R(4);let g=0;while(rows.length<N&&g++<30){const m=pk(MA),s1=pk(['S1','S2','M1'].slice(0,2+R(2))),pl=pk(PL),k=m+s1;if(seen[k+pl])continue;seen[k+pl]=1;if(tm[k]===undefined)tm[k]=OLD==='1'||R(2)?'':pk(['M1','M2']);rows.push([m[0],m[1],s1,pl,tm[k]===s1?'':tm[k]])}
 const p=X.mm(rows,OLD==='1'?'prev':'new'),same=p.MD.same;let nr=0;const rs=p.get('mat').rows;
 rs.forEach((r,i)=>{const co=X.MKd(r);if(!R(3)&&nr<4){['2026-09','2026-10'].forEach(m=>{if(R(2))return;const k=p.get('kpi'),pl=k.plants.find(x=>x.name===r.plant),v=k.vendors.find(x=>x.plant===pl.id&&same(x.name,co));if(v&&!(k.rec[m]||{})[v.id]){X.kpi(p,co,r.plant,m,'k'+(nr++))}})}
  if(!R(3)&&nr<5)X.audit(p,co,[r.name],'a'+(nr++));if(!R(3))X.issue(p,r.category,r.name,r.supplier,r.plant,'i'+(nr++))});
 if(R(2)){p.get('audit').suppliers.forEach((a,i)=>X.setA(p,a.name,{memo:'메'+a.name}));const k=p.get('kpi');k.vendors.forEach((v,i)=>{if(R(2))v.from='2026-0'+(1+i%8)});p.set('kpi',k);p.all();p.all()}
 const sp0=X.spot(p),bk=p.backup(),s0=X.sig2(p),log=[];const q=new X.PC('new',p.LS);q.all();
 const T={};Object.keys(sp0).forEach(i=>{const k=sp0[i];T[i]=rs.filter(r=>i[0]==='r'?r.name===k[1]&&r.supplier===k[2]&&r.plant===k[3]:i[0]==='a'?X.MKd(r)===k[0]&&(k[1]?k[1].split(','):[r.name]).includes(r.name):X.MKd(r)===k[0]&&r.plant===k[1]).map(r=>r.memo)});
 const n=1+R(2);for(let j=0;j<n;j++){const d=q.rd(),l=d.rows.filter(x=>x.memo);if(!l.length)break;const r=pk(l),t=MODE==='mk'?0:R(4),id=r.id;let f,nm;
  if(t<1){const v=pk(CO.concat(''));nm='제조사 '+X.sh(r)+'→'+(v||'(비움)');f=(d,un)=>q.MAT.setMk(d,q.MAT.byId(d,id),v,un)}
  else if(t===1){const s2=pk(CO);if(same(s2,r.supplier))continue;nm='공급사만 '+X.sh(r)+'→'+s2;f=(d,un)=>q.MAT.moveTo(d,q.MAT.byId(d,id),{supplier:s2},un)}
  else if(t===2){const w=q.MD.why(d,[id]);if(w[id])continue;nm='지우기 '+X.sh(r);f=(d,un)=>q.MAT.del(d,[id],un)}
  else {const a=pk(CO),b='새회사'+j;if(!q.MAT.taken(d,'sup',a))continue;nm='회사 이름 '+a+'→'+b;f=(d,un)=>q.MAT.rename(d,'sup',a,b,un)}
  if(q.act(f))log.push(nm)}
 if(!log.length)continue;done++;const bf=X.sig2(q),ids=J(X.ids(q)),af=X.spot(q),rwb=q.get('mat').rows;const how=pk(HW),sz=rows.length*3+Object.keys(sp0).length+log.length*4;
 const st=(t)=>'  자료 '+rows.map(r=>r.slice(0,4).join('/')+(r[4]?'['+r[4]+']':'')).join(' | ')+'\n  기록 '+J(sp0)+'\n  한 일 '+log.join(' ; ')+'\n  복원 전 '+rwb.map(X.sh).join(' | ')+' '+J(af)+'\n  복원('+how+') 뒤 '+t;
 if(how==='raw'){const back=q.rest(bk.data.mat);const now=q.get('mat').rows.map(X.sh).join(' | ')+' '+J(X.spot(q));if(J(X.ids(q))!==ids)bad('raw 복원: 기록 없어짐',sz,st(now));
  const sp=X.spot(q),rw=q.get('mat').rows;Object.keys(sp).forEach(i=>{if(i[0]==='r')return;const tg=rw.filter(r=>T[i].includes(r.memo)),mk=tg.map(X.MKd);if(tg.length&&!mk.some(m=>same(m,sp[i][0]))&&same(af[i][0],sp0[i][0])&&!same(sp[i][0],sp0[i][0]))bad('raw 복원: '+i[0]+' 기록이 남의 것',sz,st(now))});
  back();const a=X.sig2(q);['rec','raw','au','kp'].forEach(k=>{if(a[k]!==bf[k])bad('raw 복원 되돌리기 다름('+q.how+') '+k,sz,st(now)+'\n  전 '+bf[k]+'\n  뒤 '+a[k])})}
 else if(how==='all'){q.put(bk.data);const a=X.sig2(q),now=q.get('mat').rows.map(X.sh).join(' | ')+' '+J(X.spot(q));['rec','raw','au','kp'].forEach(k=>{if(a[k]!==s0[k])bad('전체 복원 다름 '+k,sz,st(now)+'\n  바람 '+s0[k]+'\n  실제 '+a[k])})}
 else {const kk=pk(['kpi','audit','rm']);q.solo(kk,bk.data);const now=kk+' '+q.get('mat').rows.map(X.sh).join(' | ')+' '+J(X.spot(q));if(J(X.ids(q))!==ids)bad('한 화면 복원: 기록 없어짐 '+kk,sz,st(now));const a=X.sig2(q);['rec','raw'].forEach(k=>{if(a[k]!==bf[k])bad('한 화면 복원 다름 '+kk+' '+k,sz,st(now)+'\n  바람 '+bf[k]+'\n  실제 '+a[k])})}
}
console.log('판',z,'한 것',done,J(cnt,null,1));for(const k in best)console.log('### '+k+'\n'+best[k].t);
