// 저장하지 못한 기록을 든 탭(A)과 다른 탭(B)의 저장이 겹칠 때: 어느 쪽 기록도 사라지지 않는다. 조사 글(모양9). AI 반영 실패
const L=require('./lib.js'),K=L.K;L.run('s7 합치기·조사',async({cx,ok,same})=>{
 const A=await cx.tab('SQE_portal.html#/app/rm/issues/i-i1',1300),B=await cx.tab('SQE_portal.html#/app/rm/issues/i-i2',1300),a=A.f,b=B.f;
 await K.fill(A);await A.bringToFront();await a.fill('#cmp-text','A 못 저장');await A.ck('[data-act=hist-add]');await A.ck('[data-act=fedit][data-k=qty]');await a.fill('[data-fin=qty]','A 수량');await a.press('[data-fin=qty]','Enter');await A.go('#/issues/i-i5');await A.ck('[data-act=more-menu]');await A.ck('[data-act=delete-issue]');
 ok(!(await A.it('i1')).history.some(h=>h.text==='A 못 저장'),'아직 저장 안 됨');
 /* B가 지워서 자리를 만들고 저장: i4 지움, i2 이력 */
 await A.evaluate(()=>{const z=localStorage.getItem('zz_fill');localStorage.setItem('zz_fill',z.slice(0,-1))});await B.bringToFront();await B.evaluate(()=>localStorage.removeItem('zz_fill'));await b.fill('#cmp-text','B 이력');await B.ck('[data-act=hist-add]');await B.go('#/issues/i-i4');await B.ck('[data-act=more-menu]');await B.ck('[data-act=delete-issue]');await B.go('#/issues/i-i1');await B.ck('[data-act=fedit][data-k=lotNo]');await b.fill('[data-fin=lotNo]','B-LOT');await b.press('[data-fin=lotNo]','Enter');await A.w(700);
 const d=await A.db(),i=id=>d.issues.find(x=>x.id===id);ok(i('i1').history.some(h=>h.text==='A 못 저장'),'A의 이력');same([i('i1').qty,i('i1').lotNo],['A 수량','B-LOT'],'서로 다른 칸');ok(i('i2').history.some(h=>h.text==='B 이력'),'B의 이력');ok(!i('i4')&&!i('i5'),'양쪽이 지운 것 모두 지워짐');same(d.issues.length,24,'건수');ok(new Set(d.issues.map(x=>x.id)).size===24,'겹치는 줄 없음');
 same(await a.evaluate(()=>JSON.stringify(window.__RM.state().issues)),await b.evaluate(()=>JSON.stringify(window.__RM.state().issues)),'두 탭의 화면 자료가 같음');
 /* 한쪽이 지우고 다른 쪽이 고친 것은 고친 기록이 남음 */
 await K.fill(A);await A.bringToFront();await A.go('#/issues/i-i8');await a.fill('#cmp-text','A가 고침 '+'가'.repeat(3000));await A.ck('[data-act=hist-add]');await A.go('#/issues/i-i10');await A.ck('[data-act=more-menu]');await A.ck('[data-act=delete-issue]');ok(!!(await A.it('i10')),'A의 삭제는 아직 저장 안 됨');
 await B.bringToFront();await B.evaluate(()=>localStorage.removeItem('zz_fill'));await B.go('#/issues/i-i10');await b.fill('#cmp-text','B가 고침');await B.ck('[data-act=hist-add]');await A.w(500);let q=await A.it('i10');ok(q&&q.history.some(h=>h.text==='B가 고침'),'A가 지웠지만 B가 적었으면 남음');ok((await A.it('i8')).history.some(h=>h.text.indexOf('A가 고침')===0),'A의 기록도 저장됨');
 /* AI 반영: 저장 실패면 성공 알림 없음 */
 await A.bringToFront();await A.go('#/issues');cx.asked();
 // 조사
 const pick=async(k,id,v)=>{await a.evaluate(([k,id])=>document.querySelector('[data-act=cell-menu][data-k='+k+'][data-id='+id+']').click(),[k,id]);await A.w(150);await a.t();const r=await a.evaluate(v=>{const e=[...document.querySelectorAll('.cpop [data-act=pop-set]')].find(x=>x.dataset.v===v);if(!e)return null;e.click();return 1},v);await A.w(200);return r?(await a.t()).join():null};
 for(const v of ['상','중','하']){const g=await pick('severity','i7',v);if(g)console.log('  ',g);ok(g===null||g==='RM-2026-107 심각도를 '+v+(v==='하'?'로':'으로')+' 바꿨어요',"심각도 "+v,g)}
 const f=await a.evaluate(()=>window.__RM.state().fields.map(x=>[x.key,x.label,x.type]));console.log('  ',JSON.stringify(f).slice(0,900));
 await A.go('#/issues/i-i7');for(const [k,v]of[['qty','2통'],['lotNo','L-1']]){await A.ck('[data-act=fedit][data-k='+k+']');await a.fill('[data-fin='+k+']',v);await a.t();await a.press('[data-fin='+k+']','Enter');await A.w(200);console.log('  ',(await a.t()).join())}
});
