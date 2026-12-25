// 셋째 창(C)이 여러 번 새로 열며 저장해 창 번호가 밀려도, A에서 적은 것을 B에서 고치면 B의 것이 남는지. sv12 변형: N, GAP(A에서 적고 B에서 고치기까지), BS=1 이면 셋째 창이 끝난 뒤 B가 다른 칸을 한 번 저장해 둠, C를 닫고 여는 대신 새로고침
const K=require('./k.js'),{ok}=K,N=+(process.env.N||11),GAP=+(process.env.GAP||700),BS=+(process.env.BS||0);let n=0,bad=0;const say=console.log;console.log=(...a)=>{if(/^ok /.test(a[0]))n++;if(/^\s*(FAIL|ERR)/.test(a[0])){n++;bad++}say(...a)};
K.go('N='+N+' GAP='+GAP+' BS='+BS,async cx=>{const s=await cx.seed();const u='pages/kpi.html#/score?f=all';const A=await cx.tab(u,600),B=await cx.tab(u,600);
 const ids=await A.evaluate(()=>[...document.querySelectorAll('.main tr[data-v]')].map(x=>x.dataset.v));const v=ids[1],q=(i,k)=>'.main tr[data-v="'+ids[i]+'"] [data-k="'+k+'"]';
 await K.put(A,q(0,'claim'),'1');await A.waitForTimeout(300);await K.put(B,q(0,'claim'),'2');await B.waitForTimeout(300);
 const C=await cx.tab(u,500);for(let i=0;i<N;i++){await K.put(C,q(2,'claim'),String(i+3));await C.waitForTimeout(120);await C.reload();await C.waitForTimeout(400)}
 await C.close();if(BS){await K.put(B,q(0,'claim'),'8')}await A.waitForTimeout(3300);
 const get=()=>s.evaluate(v=>{const d=JSON.parse(localStorage.getItem('sqe-kpi-v1'));return [(d.rec['2026-12'][v]||{}).claim,Object.keys(d.sv||{}).length]},v),row=i=>s.evaluate(v=>(JSON.parse(localStorage.getItem('sqe-kpi-v1')).rec['2026-12'][v]||{}).claim,ids[i]);const scr=(p)=>p.evaluate(s=>document.querySelector(s).value,q(1,'claim'));
 await A.bringToFront();await A.click(q(1,'claim'));await A.keyboard.press('Control+A');await A.keyboard.type('77');await A.keyboard.press('Tab');await A.waitForTimeout(GAP);let g=await get();ok(g[0]===77&&g[1]>2&&g[1]<=12,'A에서 적은 77이 저장되고 창 번호는 12개까지',[g,'B 화면',await scr(B)]);
 await B.bringToFront();await B.click(q(1,'claim'));await B.keyboard.press('Control+A');await B.keyboard.type('5');await B.keyboard.press('Tab');for(const t of [60,400,2500]){await B.waitForTimeout(t);g=[(await get())[0],await scr(B)];if(t<400)console.log('B에서 5로 +'+t,g);else ok(g[0]===5&&g[1]==='5','B에서 고친 5가 그대로 +'+t,g)}
 // 시험 브라우저는 뒤에 있는 창도 초점이 있다고 해서 적는 중으로 보고 다시 그리지 않는다. 초점을 떼고 본다
 await A.evaluate(()=>document.activeElement.blur());await A.waitForTimeout(1200);ok(await scr(A)==='5'&&(await get())[0]===5,'A 화면도 5',[await scr(A),await get()]);
 ok(await row(0)===(BS?8:2)&&await row(2)===N+2,'다른 줄에 적은 것도 남음',[await row(0),await row(2)]);
}).then(()=>{console.log(n+'개, 실패 '+bad);process.exit(bad?1:0)});
