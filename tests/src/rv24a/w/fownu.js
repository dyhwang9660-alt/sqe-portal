/* 회사가 스스로 가진 것(raw에 만드는 줄이 없던 회사의 AUDIT·KPI 기록, 메모, 평가 기간)이 제조사 일 때문에 남에게 가거나 사라지는지. 사용: fown.js 판 씨앗 초 */
const X=require('./lib.js'),J=JSON.stringify;const[,,V='new',S='1',SEC='40']=process.argv;const t0=Date.now();let z=0,ops=0;const cnt={},best={};
const CO=['S1','S2','M1','M2','M3'],MA=[['용제','x'],['용제','y'],['동박','z']],PL=['A공장','B공장'];
function bad(k,sz,t){cnt[k]=(cnt[k]||0)+1;if(!best[k]||sz<best[k].sz)best[k]={sz,t}}
while(Date.now()-t0<SEC*1000){z++;const s=+S*1e6+z,R=X.rng(s),pk=l=>l[R(l.length)];X.reset();
 const rows=[],seen={},tm={};const N=1+R(3);let g=0;while(rows.length<N&&g++<30){const m=pk(MA),s1=pk(['S1','S2']),pl=pk(PL),k=m+s1;if(seen[k+pl])continue;seen[k+pl]=1;if(tm[k]===undefined)tm[k]=R(2)?'':pk(['M1','M2']);rows.push([m[0],m[1],s1,pl,tm[k]])}
 const p=X.mm(rows,V),same=p.MD.same,own=[];
 /* 만드는 줄이 없는 회사를 AUDIT·KPI에 등록 */
 const made=()=>new Set(p.get('mat').rows.map(X.MKd));const m0=made();
 for(const c of ['M1','M2','M3','M4'])if(!m0.has(c)&&!p.get('mat').rows.some(r=>r.supplier===c)&&!R(2)){const w=R(3);
   if(w!==1){const ms=R(3)?[pk(MA)]:[pk(MA),pk(MA)];const l=ms.filter((x,i)=>ms.findIndex(y=>y[1]===x[1])===i);const memo=R(2)?'메모'+c:'';X.regA(p,c,l,{memo,fav:R(2)});if(memo)own.push(['memo',c,memo]);if(R(2)){X.audit(p,c,[l[0][1]],'A'+c);own.push(['audit','A'+c,c])}}
   if(w!==0){const pl=pk(PL),per=R(2);if(!p.get('kpi').vendors.some(v=>v.name===c)){const f=per?'2025-0'+(1+R(8)):'';X.regK(p,c,pl,{from:f});if(per)own.push(['per',c,f,pl]);if(!R(3)){X.kpi(p,c,pl,'2026-10','K'+c);own.push(['kpi','K'+c,c,pl])}}}}

 if(!own.length)continue;const st0=J(own),raw0=p.get('mat').rows.map(X.sh).join(' | ');const log=[];const n=1+R(2);const oth=R(2);
 const touch=q=>{const d=q.rd(),r=d.rows.find(x=>x.memo);r.spec='딴것';q.MD.write(d);q.all()};
 let un,b;for(let j=0;j<n;j++){const d=p.rd(),l=d.rows.filter(x=>x.memo);const r=pk(l),v=pk(CO.concat('')),id=r.id;const nm=X.sh(r)+'→'+(v||'(비움)');const c=p.copy();const u=p.act((d,un)=>p.MAT.setMk(d,p.MAT.byId(d,id),v,un));if(!u)continue;b=c;un=u;log.push(nm)}
 if(!un)continue;ops++;if(oth){touch(p);touch(b)}p.undo(un);b.all();const A=X.sig2(b),B=X.sig2(p),sz=rows.length*3+own.length*2+log.length*4;
 ['raw','rec','au','kp'].forEach(k=>{if(A[k]!==B[k])bad('되돌리기('+p.how+') 뒤 다름 '+k,sz,'  처음 '+raw0+'\n  가진 것 '+st0+'\n  한 일 '+log.join(' ; ')+' ; 되돌리기\n  바람 '+A[k]+'\n  실제 '+B[k])});
}
console.log(V,'판',z,'일',ops,J(cnt,null,1));for(const k in best)console.log('### '+k+'\n'+best[k].t);
