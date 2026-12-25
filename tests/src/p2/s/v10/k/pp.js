// 한 창에서 적은 값을 D ms 뒤 다른 창에서 지우면(또는 원래 값으로 되돌리면) 끝나는지. node pp.js [kpi|portal]
const K=require('./k.js'),{ok}=K,W=process.argv[2]||'kpi';
K.go('적은 뒤 다른 창에서 지우기 '+W,async cx=>{const s=await cx.seed();const u=W==='kpi'?'pages/kpi.html#/score?f=all':'SQE_portal.html#/app/kpi/score?f=all';const A=await cx.tab(u,1300),B=await cx.tab(u,1300);const f=p=>W==='kpi'?p:p.F('kpi');
 const vs=await f(A).evaluate(()=>[...document.querySelectorAll('.main tr[data-v]')].map(t=>t.dataset.v));
 const set=(p,v,k,x)=>f(p).evaluate(([v,k,x])=>{const e=document.querySelector('.main tr[data-v="'+v+'"] [data-k="'+k+'"]');e.focus();e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur()},[v,k,x]);
 const get=(v,k)=>s.evaluate(([v,k])=>{const q=JSON.parse(localStorage.getItem('sqe-kpi-v1'));const m=Object.keys(q.rec).sort().pop();return (q.rec[m][v]||{})[k]},[v,k]);
 const scr=(p,v,k)=>f(p).evaluate(([v,k])=>document.querySelector('.main tr[data-v="'+v+'"] [data-k="'+k+'"]').value,[v,k]);
 let i=0;for(const d of [250,500,750]){const v=vs[i++];await set(A,v,'claim','');await A.waitForTimeout(1500);await K.w(A);await K.w(B);
  await set(A,v,'claim','7');await B.waitForTimeout(d);await set(B,v,'claim','');await B.waitForTimeout(1500);await K.w(A);await K.w(B);const see=[];for(let j=0;j<10;j++){see.push(await get(v,'claim'));await B.waitForTimeout(170)}await B.waitForTimeout(3300);const n=[(await K.w(A)).filter(x=>/kpi-v1/.test(x)).length,(await K.w(B)).filter(x=>/kpi-v1/.test(x)).length];
  ok(!n[0]&&!n[1]&&see.every(x=>x===undefined),d+'ms 뒤 지움. 1.5초가 지난 뒤 5초 동안 저장 횟수',n);console.log('   0.17초마다 본 저장된 값',see.map(x=>x===undefined?'빈칸':x).join(' '),'| 화면 A',await scr(A,v,'claim')||'빈칸','B',await scr(B,v,'claim')||'빈칸')}
});
