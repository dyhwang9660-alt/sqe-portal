/* node sc.js <판> <방식> <free|reuse|merge> <횟수> <씨앗> [supmove] */
const X=require('./h.js'),J=JSON.stringify;const [,,ver='HEAD',kind='raw',mode='free',N='400',S='1',sm]=process.argv;X.SUPMOVE=!!sm;let bad=0,n=0,chk=0;const c={},SHOW=+process.env.SHOW||2,t0=Date.now();
const names=p=>J([X.recs(p),p.get('mat').rows.map(p.MD.keyOf).sort()]);
for(let z=0;z<+N;z++){const R=X.rng(+S*100000+z),p=X.base(ver,R),l0=[];for(let i=R(4);i>0;i--)X.op(p,R,'c',mode,l0);
 const A=p.copy(),B=p.copy(),la=[],lb=[];A.freed=JSON.parse(J(p.freed||null))||undefined;B.freed=JSON.parse(J(p.freed||null))||undefined;for(let i=1+R(3);i>0;i--)X.op(A,R,'a',mode,la);for(let i=1+R(3);i>0;i--)X.op(B,R,'b',mode,lb);
 if(X.check(A).length||X.check(B).length)continue;n++;
 let D=B.backup().data,e=[],want=X.ids(A),wb=X.ids(B),note='';const before=names(A);
 if(kind==='raw')A.rest(D.mat);
 else if(kind==='rawundo'){const un=A.rest(D.mat);un();const now=names(A);if(now!==before)e.push(['되돌려도 예전과 다름']);}
 else if(kind==='twice'){A.rest(D.mat);const w=names(A);A.rest(D.mat);if(names(A)!==w)e.push(['두 번째 복원에서 달라짐'])}
 else if(kind==='full'){A.put(D);want=wb}
 else if(kind==='part'||kind==='parttwice'){const k=['rm','audit','kpi'].filter(()=>R(2));if(k.length===3)k.pop();const E={mat:D.mat,rm:null,audit:null,kpi:null};k.forEach(x=>{E[x]=D[x];want[x]=wb[x]});note='백업에 있는 것 '+k.join();A.put(E);if(kind==='parttwice'){const w=names(A);A.put(E);if(names(A)!==w)e.push(['두 번째 복원에서 달라짐'])}}
 else if(kind==='solo'||kind==='rawsolo'){const ks=['rm','audit','kpi'].filter(()=>R(2));if(!ks.length)ks.push('kpi');if(kind==='rawsolo')A.rest(D.mat);note='화면 하나씩 복원 '+ks.join();ks.forEach(x=>{const s=JSON.parse(J(D[x]));if(A.MD.fit)A.MD.fit(x,s,D.mat);A.set(x,s);A.boot();A.all();want[x]=wb[x]})} else if(kind==='pp'){const a=A.backup().data;A.rest(D.mat);B.rest(a.mat);const b2=B.backup().data;A.rest(b2.mat);const a2=A.backup().data;B.rest(a2.mat);X.check(B).forEach(x=>e.push(['B '+x[0]].concat(x.slice(1))));}
 else if(kind==='fullback'){const a=A.backup().data;A.put(D);const E={mat:a.mat,rm:null,audit:null,kpi:null};const k=['rm','audit','kpi'][R(3)];E[k]=a[k];note='모두 복원한 뒤 예전 것 '+k+' 일부 복원';want=X.ids(A);A.put(E);want[k]=JSON.parse(J(a[k]))&&X.ids(p.constructor&&(()=>{const q=A.copy();q.set(k,a[k]);return q})())[k]}
 e=e.concat(X.check(A));const got=X.ids(A);['rm','audit','kpi'].forEach(k=>{if(got[k]!==want[k])e.push(['기록 수가 다름 '+k,got[k],want[k]])});
 if(mode==='free'&&kind!=='rawundo'){}
 if(e.length){bad++;const seen={};e.forEach(x=>{if(seen[x[0]])return;seen[x[0]]=1;c[x[0]]=(c[x[0]]||0)+1;if(c[x[0]]<=SHOW)console.log('#'+z,x.join(' '),'\n   처음:',l0.join(' | '),'\n   지금:',la.join(' | '),'\n   백업:',lb.join(' | '),note)})}
}
console.log('==',ver,kind,mode,n+'판, 어긋난 판 '+bad,J(c),Date.now()-t0+'ms');
