/* 그때그때 맞춘 것 = 나중에 한꺼번에 맞춘 것. node rp.js <판,판> <mode> <판수> <씨앗> */
const X=require('./h2.js'),J=JSON.stringify,P=JSON.parse;const [,,vs='V14',mode='merge',N='500',S0='1']=process.argv;const cnt={};
vs.split(',').forEach(v=>{const c=cnt[v]={};let n=0,shown=0;for(let z=0;z<+N;z++){const R=X.rng(+S0*100000+z);X.reset&&X.reset();const p=X.base(v,R),s0={};['rm','audit','kpi'].forEach(a=>s0[a]=p.LS[p.MD.APPS[a]]);const l=[],r0=X.recs(p);
 let fused=0;for(let i=2+R(4);i>0;i--){X.op(p,R,'q',mode,l);}
 const q=p.copy();['rm','audit','kpi'].forEach(a=>q.LS[q.MD.APPS[a]]=s0[a]);q.boot();q.all();const a=X.recs(p),b=X.recs(q);n++;let bad=[];
 for(const k of ['rm','audit','kpi'])for(const i in r0[k])if(J(a[k][i]&&a[k][i].k)!==J(b[k][i]&&b[k][i].k))bad.push(k+' '+i+' 그때그때 '+J(a[k][i]&&a[k][i].k)+' 한꺼번에 '+J(b[k][i]&&b[k][i].k));
 const per=x=>{const k=x.get('kpi'),o={};k.vendors.forEach(y=>{if(y.to)o[y.to]=y.name+'|'+(k.plants.find(z=>z.id===y.plant)||{}).name});return o},A=per(p),B=per(q);const kd=new Set(bad.map(x=>x.split(' ')[0]));for(const i in A)if(!kd.has('kpi')&&A[i]!==B[i]){bad.push('기간 '+i+' '+A[i]+' / '+B[i]);kd.add('기간')}
 kd.forEach(x=>c[x]=(c[x]||0)+1);if(bad.length&&shown<+(process.env.SHOW||0)&&(!process.env.K||kd.has(process.env.K))){shown++;console.log(v,'#'+z,bad.slice(0,3).join('\n    '),'\n   ',l.join(' | '))}}
 console.log(v,mode,n+'판',J(c))});
