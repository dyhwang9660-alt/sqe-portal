// 저장 공간이 꽉 찬 채 A에서 긴 이유(저장 안 됨) → B에서 지우기 단추 → 공간 풀림 → B에서 불량률 44 → A에서 다른 칸. A의 이유와 B의 44가 함께 남고 B에서 지운 것은 되살아나지 않는다
const K=require('./k.js'),{ok}=K;let n=0,bad=0;const say=console.log;console.log=(...a)=>{if(/^ok /.test(a[0]))n++;if(/^\s*(FAIL|ERR)/.test(a[0])){n++;bad++}say(...a)};
K.go('꽉 찬 때 지우기',async cx=>{const s=await cx.seed();const u='pages/kpi.html#/score?f=all';const A=await cx.tab(u,700),B=await cx.tab(u,700);
 const ids=await A.evaluate(()=>[...document.querySelectorAll('.main tr[data-v]')].map(x=>x.dataset.v));
 const d0=await s.evaluate(()=>JSON.parse(localStorage.getItem('sqe-kpi-v1')).rec['2026-12']);const v=ids.find(i=>d0[i]&&d0[i].rate!=null&&(d0[i].late||[]).length)||ids.find(i=>d0[i]&&d0[i].rate!=null);console.log('업체',v,JSON.stringify(d0[v]));const o=ids.find(i=>i!==v);
 const q=(i,k)=>'.main tr[data-v="'+i+'"] [data-k="'+k+'"]';const get=()=>s.evaluate(v=>{const r=(JSON.parse(localStorage.getItem('sqe-kpi-v1')).rec['2026-12']||{})[v];return r?JSON.stringify(Object.assign({},r,r.why?{why:r.why.length+'자'}:{})):'없음'},v);
 const band=p=>p.evaluate(()=>(document.querySelector('#notice')||{innerText:''}).innerText.replace(/\s+/g,' ').trim());
 console.log('채움',await K.fill(s));
 await A.click(q(v,'why'));await A.fill(q(v,'why'),'아주 긴 이유를 적었어요 '.repeat(20));await A.keyboard.press('Tab');await A.waitForTimeout(600);const w0=JSON.stringify(d0[v]);ok(await get()===w0&&/저장하지 못한 기록이 있어요/.test(await band(A)),'꽉 차서 저장 못 한 것을 A가 알림',[await get(),await band(A)]);
 await B.hover('.main tr[data-v="'+v+'"]');await B.click('.main tr[data-v="'+v+'"] [data-act="clear"]');await B.waitForTimeout(1200);ok(await get()==='없음'&&/저장하지 못한 기록이 있어요/.test(await band(A)),'B에서 지운 것은 저장되고 A의 이유는 아직 못 함',[await get(),await band(A)]);
 await K.free(s);await s.waitForTimeout(+(process.env.W||4000));console.log('공간 풀림 +4초',await get());ok((await A.inputValue(q(v,'why'))).length>200,'A 화면에 이유가 남아 있음');
 await B.click(q(v,'rate'));await B.keyboard.press('Control+A');await B.keyboard.type('44');await B.keyboard.press('Tab');await B.waitForTimeout(1200);const see=async m=>{const r=await s.evaluate(v=>JSON.parse(localStorage.getItem('sqe-kpi-v1')).rec['2026-12'][v]||{},v),g=[await A.inputValue(q(v,'rate')),await B.inputValue(q(v,'rate'))];ok(r.rate===44&&(r.why||'').length>200&&!(r.late||[]).length&&g.join()==='44,44',m,[await get(),g])};await see('B의 44와 A의 이유가 함께 남고 지운 회신은 그대로 지워짐');
 await A.click(q(o,'claim'));await A.keyboard.press('Control+A');await A.keyboard.type('3');await A.keyboard.press('Tab');await A.waitForTimeout(1200);await see('A에서 다른 칸을 고친 뒤에도');
 await B.evaluate(()=>document.activeElement.blur());await B.waitForTimeout(1200);      // 시험 브라우저는 뒤에 있는 창도 초점이 있다고 해서 적는 중이면 다시 그리지 않는다
 const c=await s.evaluate(o=>(JSON.parse(localStorage.getItem('sqe-kpi-v1')).rec['2026-12'][o]||{}).claim,o);ok(c===3&&await B.inputValue(q(o,'claim'))==='3'&&!/저장하지 못한/.test(await band(A)+await band(B)),'A에서 고친 다른 칸도 저장되고 띠가 사라짐',[c,await B.inputValue(q(o,'claim')),await band(A)]);
}).then(()=>{console.log(n+'개, 실패 '+bad);process.exit(bad?1:0)});
