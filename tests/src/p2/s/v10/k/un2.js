// 이름을 바꾸고 바로 되돌리기(raw data 되돌리기와 같은 일)를 여러 번. 끝난 뒤 KPI의 이름과 저장 횟수. node un2.js [kpi|portal] [번] [sup|nk]
const K=require('./k.js'),{ok}=K,W=process.argv[2]||'kpi',N=+process.argv[3]||12,WHAT=process.argv[4]||'sup';
K.go('바꾸고 되돌리기 '+W+' '+WHAT,async cx=>{const s=await cx.seed();const u=W==='kpi'?'pages/kpi.html#/score?f=all':'SQE_portal.html#/app/kpi/score?f=all';const A=await cx.tab(u,1300),B=await cx.tab(u,1300),m=await cx.tab('pages/materials.html#/list',600);let bad=0;
 for(let i=0;i<N;i++){const d=+process.env.D||[300,400,500,600,700,800][i%6];const nm=['한빛케미칼','나래레진','라온포일','도담필러'][i%4];
  await m.evaluate(async([nm,d,W])=>{const go=(a,b,u)=>{const x=MD.read();if(W==='sup'){MD.rename(x,'sup',a,b);if(u)x.log[x.log.length-1].u=1}else MD.set(x,x.rows.filter(r=>r.supplier===nm)[0],'nk',u?'':1);MD.write(x)};go(nm,nm+'새');await new Promise(r=>setTimeout(r,d));go(nm+'새',nm,1)},[nm,d,WHAT]);
  await m.waitForTimeout(1500);await K.w(A);await K.w(B);await m.waitForTimeout(900);const n=[(await K.w(A)).filter(x=>/kpi-v1/.test(x)).length,(await K.w(B)).filter(x=>/kpi-v1/.test(x)).length];
  const z=await s.evaluate(nm=>{const q=JSON.parse(localStorage.getItem('sqe-kpi-v1')),r=JSON.parse(localStorage.getItem('sqe-mat-v1'));return [q.vendors.filter(v=>v.name.startsWith(nm)).map(v=>v.name+(v.nk?'(제외)':'')+':'+Object.keys(q.rec).filter(m=>q.rec[m][v.id]).length+'달').join(','),[...new Set(r.rows.filter(v=>v.supplier.startsWith(nm)).map(v=>v.supplier+(v.nk?'(제외)':'')+(v.chk?'(확인 필요)':'')))].join(','),q.md.n+'/'+r.n]},nm);
  if(n[0]||n[1]||/새/.test(z[0]+z[1])||/제외/.test(z[0])){bad++;console.log('  ',i,d+'ms','뒤 0.9초 저장',n+'',JSON.stringify(z));if(n[0]||n[1]){await m.waitForTimeout(500);if(bad>3)break}}}
 ok(!bad,'어긋난 것 '+bad);
});
