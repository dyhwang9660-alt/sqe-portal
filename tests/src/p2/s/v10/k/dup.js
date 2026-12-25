// raw data에 새 업체(가끔 새 공장)를 넣을 때 KPI 두 창이 저마다 만든 업체가 둘이 되는지. node dup.js [번] [standalone|portal]
const K=require('./k.js'),{ok}=K;const N=+process.argv[2]||20,W=process.argv[3]||'kpi';
K.go('새 업체 등록 '+W,async cx=>{const s=await cx.seed();const u=W==='kpi'?'pages/kpi.html#/score':'SQE_portal.html#/app/kpi/score';const A=await cx.tab(u,1300),B=await cx.tab(u,1300),m=await cx.tab('pages/materials.html#/list',600);const f=p=>W==='kpi'?p:p.F('kpi');
 for(const p of [A,B,m])await K.w(p);let dups=[];
 for(let i=1;i<=N;i++){await m.evaluate(i=>{const d=MD.read();MD.insert(d,{category:'용제',name:'새원료'+i,supplier:'새업체'+i,plant:i%4?'A공장':'새공장'+i});MD.write(d)},i);await m.waitForTimeout(1250);
  const q=await s.evaluate(()=>{const q=JSON.parse(localStorage.getItem('sqe-kpi-v1'));const P=Object.fromEntries(q.plants.map(p=>[p.id,p.name]));const c={},d=[];q.vendors.forEach(v=>{const k=v.name+'/'+P[v.plant];c[k]=(c[k]||0)+1});q.plants.forEach(p=>{const k='공장 '+p.name;c[k]=(c[k]||0)+1});return Object.keys(c).filter(k=>c[k]>1).map(k=>k+' x'+c[k])});const nw=q.filter(k=>!dups.includes(k));if(nw.length)console.log(i,nw.join(', '));dups=q}
 console.log('  저장 횟수 A',(await K.w(A)).filter(x=>/kpi-v1/.test(x)).length,'B',(await K.w(B)).filter(x=>/kpi-v1/.test(x)).length);
 ok(!dups.length,N+'번 등록, 겹친 업체·공장',dups);
 const scr=async p=>f(p).evaluate(()=>{const c={};[...document.querySelectorAll('.main tr[data-v]')].forEach(t=>{const n=t.innerText.split('\n')[0].trim();c[n]=(c[n]||0)+1});return [document.querySelectorAll('.main tr[data-v]').length,JSON.stringify(KPI.st)===localStorage.getItem(KPI.KEY)]});console.log('  화면',await scr(A),await scr(B));
});
