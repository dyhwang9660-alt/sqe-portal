// 두 탭에서 같은 이슈 (자료6): 이력은 하나도 사라지지 않고, 같은 칸은 나중에 저장한 것, 다른 칸은 둘 다
const L=require('./lib.js'),K=L.K,T=L.T,sh=L.sh;L.run('s3 두 탭',async({cx,ok,same})=>{
 const A=await cx.tab('SQE_portal.html#/app/rm/issues/i-i1',1300),B=await cx.tab('SQE_portal.html#/app/rm/issues/i-i1',1300),a=A.f,b=B.f;
 const on=async(P,id)=>{await P.bringToFront();if(await P.at()!==id){await P.go('#/issues/i-'+id)}};
 const add=async(P,text,st,date)=>{await P.f.fill('#cmp-text',text);if(date)await P.f.fill('#cmp-date',date);if(st)await P.f.selectOption('#cmp-status',st);await P.ck('[data-act=hist-add]')};
 const sv=P=>P.ck('#modal-root [data-act=form-save]'),ed=P=>P.ck('[data-act=edit-issue]');
 // 1) A 창 열어 둠 → B가 이력·상태·심각도 → A는 수량만
 await on(A,'i1');await ed(A);await a.fill('[data-f=qty]','드럼 9개');await on(B,'i1');await add(B,'B의 이력','완료','2026-12-20');await B.ck('[data-act=fedit][data-k=lotNo]');await b.fill('[data-fin=lotNo]','B-LOT');await b.press('[data-fin=lotNo]','Enter');await B.w(300);
 await on(A,'i1');await sv(A);let x=await A.it('i1');same([x.status,x.closeDate,x.qty,x.lotNo],['완료','2026-12-20','드럼 9개','B-LOT'],'서로 다른 칸은 둘 다 남음');same(x.history.map(h=>h.text),['협력사에 통보','B의 이력'],'이력 그대로, 적지 않은 상태 이력도 없음');
 // 2) 같은 칸은 나중에 저장한 것
 await ed(A);await a.fill('[data-f=qty]','A 수량');await on(B,'i1');await B.w(300);await B.ck('[data-act=fedit][data-k=qty]');await b.fill('[data-fin=qty]','B 수량');await b.press('[data-fin=qty]','Enter');await B.w(200);await on(A,'i1');await sv(A);x=await A.it('i1');same(x.qty,'A 수량','같은 칸은 나중에 저장한 것');
 // 3) 둘 다 상태를 바꿈: A 창에서 완료, B는 이력으로 완료 → 상태 이력은 B 것 하나, 완료일은 B의 것
 await on(A,'i2');await ed(A);await a.click('.segp.status [data-v="완료"]');await on(B,'i2');await add(B,'B 종결','완료','2026-12-18');await on(A,'i2');await sv(A);x=await A.it('i2');same([x.status,x.closeDate],['완료','2026-12-18'],'이미 완료됐으면 그대로');same(x.history.filter(h=>h.status).length,1,'상태 이력이 겹치지 않음');
 // 4) A는 완료일까지 직접 적음 → A의 것
 await on(A,'i4');await ed(A);await a.click('.segp.status [data-v="완료"]');await a.fill('[data-f=closeDate]','2026-12-11');await on(B,'i4');await add(B,'B 종결','완료','2026-12-18');await on(A,'i4');await sv(A);x=await A.it('i4');same([x.status,x.closeDate],['완료','2026-12-11'],'창에서 직접 적은 완료일이 남음');ok(x.history.some(h=>h.text==='B 종결'),'B 이력 남음');
 // 5) B가 이력만 적고 A는 창에서 완료 → 둘 다
 await on(A,'i5');await ed(A);await a.click('.segp.status [data-v="완료"]');await on(B,'i5');await add(B,'B 중간 글');await on(A,'i5');await sv(A);x=await A.it('i5');same([x.status,x.closeDate],['완료',T],'A 상태');same(x.history.slice(-2).map(h=>[h.text,h.status||'']),[['B 중간 글',''],['','완료']],'B 글 + A 상태 이력');
 // 6) 원자재·협력사는 한 묶음: A가 원자재를 바꾸고 B가 다른 칸
 await on(A,'i7');const was=await A.it('i7');await ed(A);await a.selectOption('[data-f=_cat]','용제');await a.fill('[data-f=_matName]','PGMEA');await a.fill('[data-f=supplier]','한빛케미칼');await on(B,'i7');await add(B,'B가 적음');await on(A,'i7');await sv(A);x=await A.it('i7');const db=await A.db(),m=db.materials.find(m=>m.id===x.materialId);same([m.name,x.supplier],['PGMEA','한빛케미칼'],'원자재·협력사');ok(x.history.some(h=>h.text==='B가 적음'),'이력 남음');
 // 7) B가 원자재를 바꾸고 A는 다른 칸 → B의 원자재
 await on(A,'i8');await ed(A);await a.fill('[data-f=remark]','A 비고');await on(B,'i8');await ed(B);await b.selectOption('[data-f=_cat]','용제');await b.fill('[data-f=_matName]','PGMEA');await b.fill('[data-f=supplier]','한빛케미칼');await sv(B);await on(A,'i8');await sv(A);x=await A.it('i8');same([(await A.db()).materials.find(m=>m.id===x.materialId).name,x.supplier,x.remark],['PGMEA','한빛케미칼','A 비고'],'B의 원자재와 A의 비고');
 // 8) 창에서 눌렀다가 제자리
 await on(A,'i10');const y=await A.it('i10');await ed(A);const o=y.status==='완료'?['진행중','완료']:['완료','진행중'];await a.click('.segp.status [data-v="'+o[0]+'"]');await a.click('.segp.status [data-v="'+o[1]+'"]');await on(B,'i10');await add(B,'사이 기록');await on(A,'i10');await sv(A);x=await A.it('i10');same([x.status,x.closeDate,x.history.length],[y.status,y.closeDate,y.history.length+1],'제자리면 상태 그대로, 이력은 B 것만 더함');
 console.log('  물음',JSON.stringify(cx.asked()));
});
