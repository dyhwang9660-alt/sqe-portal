const D=require('./dense.js'),{X,J,P,L}=D;const VS=['V14','V16','e65240e'],cnt={};let n=0,sh=0;const T0=Date.now();
const S=+process.argv[2]||1;
for(let z=0;z<3000&&Date.now()-T0<80000;z++){const R=X.rng(S*100000+z),O={sup:1,w:['row','row','row','sup','plant','mat','ins','del','nk','nk','code']},p=D.base('V14',R,{});
 const st=(q,l)=>{const t=O.w[R(O.w.length)];if(t==='nk'||t==='code'){const d=q.MD.read(),r=d.rows[R(d.rows.length)],v=t==='nk'?(R(2)?1:''):'C'+R(99);if(!r)return;l.push(t+' '+[r.name,r.supplier,r.plant]+'='+v);q.act((d,un)=>q.MAT.setv(d,d.rows.find(x=>x.id===r.id),t,v,un))}else D.op(q,R,l,{sup:1,w:[t]})};
 const l0=[],la=[];for(let i=0;i<3;i++)st(p,l0);const b=p.get('mat');for(let i=1+R(5);i>0;i--)st(p,la);n++;
 const inv=Q=>{const o=[],c={},k={};Q.get('mat').rows.forEach(r=>{if(!r.supplier)return;const s=r.code+'|'+r.contact;if(r.supplier in c&&c[r.supplier]!==s)o.push('코드 '+r.supplier+' '+c[r.supplier]+' ≠ '+s);c[r.supplier]=s;const q=r.supplier+'/'+r.plant,f=r.nk?1:0;if(q in k&&k[q]!==f)o.push('평가제외 '+q);k[q]=f});return o};
 if(inv(p).length)cnt['전부터']=(cnt['전부터']||0)+1;
 const res={};VS.forEach(v=>{const Q=p.copy(v);const u=Q.rest(P(J(b)));res[v]=inv(Q);if(res[v].length)cnt[v]=(cnt[v]||0)+1});
 if(res.V14.length&&sh++<3)console.log('#'+z,res.V14,'V16',res.V16,'\n',l0.join(' | '),'\n 뒤',la.join(' | '))}
console.log(n,J(cnt));
