// sv12 변형: N, GAP(A에서 적고 B에서 고치기까지), BS=1 이면 셋째 창이 끝난 뒤 B가 다른 칸을 한 번 저장해 둠, C를 닫고 여는 대신 새로고침
const K=require('./k.js'),N=+(process.env.N||11),GAP=+(process.env.GAP||700),BS=+(process.env.BS||0);K.go('N='+N+' GAP='+GAP+' BS='+BS,async cx=>{const s=await cx.seed();const u='pages/kpi.html#/score?f=all';const A=await cx.tab(u,600),B=await cx.tab(u,600);
 const ids=await A.evaluate(()=>[...document.querySelectorAll('.main tr[data-v]')].map(x=>x.dataset.v));const v=ids[1],q=(i,k)=>'.main tr[data-v="'+ids[i]+'"] [data-k="'+k+'"]';
 await K.put(A,q(0,'claim'),'1');await A.waitForTimeout(300);await K.put(B,q(0,'claim'),'2');await B.waitForTimeout(300);
 const C=await cx.tab(u,500);for(let i=0;i<N;i++){await K.put(C,q(2,'claim'),String(i+3));await C.waitForTimeout(120);await C.reload();await C.waitForTimeout(400)}
 await C.close();if(BS){await K.put(B,q(0,'claim'),'8')}await A.waitForTimeout(3300);
 const get=()=>s.evaluate(v=>{const d=JSON.parse(localStorage.getItem('sqe-kpi-v1'));return [(d.rec['2026-12'][v]||{}).claim,Object.keys(d.sv||{}).length]},v);const scr=(p)=>p.evaluate(s=>document.querySelector(s).value,q(1,'claim'));
 await A.bringToFront();await A.click(q(1,'claim'));await A.keyboard.press('Control+A');await A.keyboard.type('77');await A.keyboard.press('Tab');await A.waitForTimeout(GAP);console.log('A에서 77',await get(),'B 화면',await scr(B));
 await B.bringToFront();await B.click(q(1,'claim'));await B.keyboard.press('Control+A');await B.keyboard.type('5');await B.keyboard.press('Tab');for(const t of [60,400,2500]){await B.waitForTimeout(t);console.log('B에서 5로 +'+t,await get(),'A',await scr(A),'B',await scr(B))}
});
