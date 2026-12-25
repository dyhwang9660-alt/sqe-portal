// 저장 공간이 꽉 찬 채 A에서 긴 이유(저장 안 됨) → B에서 지우기 단추 → 공간 풀림 → B에서 불량률 44 → A에서 다른 칸
const K=require('./k.js');K.go('꽉 찬 때 지우기',async cx=>{const s=await cx.seed();const u='pages/kpi.html#/score?f=all';const A=await cx.tab(u,700),B=await cx.tab(u,700);
 const ids=await A.evaluate(()=>[...document.querySelectorAll('.main tr[data-v]')].map(x=>x.dataset.v));
 const d0=await s.evaluate(()=>JSON.parse(localStorage.getItem('sqe-kpi-v1')).rec['2026-12']);const v=ids.find(i=>d0[i]&&d0[i].rate!=null&&(d0[i].late||[]).length)||ids.find(i=>d0[i]&&d0[i].rate!=null);console.log('업체',v,JSON.stringify(d0[v]));const o=ids.find(i=>i!==v);
 const q=(i,k)=>'.main tr[data-v="'+i+'"] [data-k="'+k+'"]';const get=()=>s.evaluate(v=>{const r=(JSON.parse(localStorage.getItem('sqe-kpi-v1')).rec['2026-12']||{})[v];return r?JSON.stringify(Object.assign({},r,r.why?{why:r.why.length+'자'}:{})):'없음'},v);
 const band=p=>p.evaluate(()=>(document.querySelector('#notice')||{innerText:''}).innerText.replace(/\s+/g,' ').trim());
 console.log('채움',await K.fill(s));
 await A.click(q(v,'why'));await A.fill(q(v,'why'),'아주 긴 이유를 적었어요 '.repeat(20));await A.keyboard.press('Tab');await A.waitForTimeout(600);console.log('A 적음 저장된 것',await get(),'| A 띠:',await band(A));
 await B.hover('.main tr[data-v="'+v+'"]');await B.click('.main tr[data-v="'+v+'"] [data-act="clear"]');await B.waitForTimeout(1200);console.log('B 지움',await get(),'| A 띠:',await band(A));
 await K.free(s);await s.waitForTimeout(+(process.env.W||4000));console.log('공간 풀림 +4초',await get());
 await B.click(q(v,'rate'));await B.keyboard.press('Control+A');await B.keyboard.type('44');await B.keyboard.press('Tab');await B.waitForTimeout(1200);console.log('B에서 44',await get(),'A 화면',await A.evaluate(s=>document.querySelector(s).value,q(v,'rate')),'B 화면',await B.evaluate(s=>document.querySelector(s).value,q(v,'rate')));
 await A.click(q(o,'claim'));await A.keyboard.press('Control+A');await A.keyboard.type('3');await A.keyboard.press('Tab');await A.waitForTimeout(1200);console.log('A 다른 칸',await get(),'A 화면',await A.evaluate(s=>document.querySelector(s).value,q(v,'rate')),'B 화면',await B.evaluate(s=>document.querySelector(s).value,q(v,'rate')));
});
