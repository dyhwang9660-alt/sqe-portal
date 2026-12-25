// 상태와 완료일 (fA-1, fA-9)
const {run}=require('./lib.js');const T=new Date().toLocaleDateString('sv');
run('n1 상태',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues/i-i1');let x;
 const st=async v=>{await p.ck('[data-act=st-menu]');await p.ck('#stmenu [data-act=st-set][data-v="'+v+'"]')};
 await st('완료');x=await p.it('i1');ok(x.status==='완료'&&x.closeDate===T,'완료 → 오늘이 완료일',x);
 // 완료일 직접 고침
 await p.ck('[data-act=fedit][data-k=closeDate]');await p.fill('#drawer-root input[type=date][data-k=closeDate],#drawer-root .fin input[type=date],#drawer-root [data-fin] ','2026-12-10').catch(async()=>{await p.locator('#drawer-root dd input[type=date], #drawer-root .ed input[type=date]').first().fill('2026-12-10')});await p.keyboard.press('Enter');await p.waitForTimeout(300);
 x=await p.it('i1');ok(x.closeDate==='2026-12-10','완료일 직접 고치기',x.closeDate);
 await st('진행중');x=await p.it('i1');ok(x.status==='진행중'&&!x.closeDate&&x.reopen.d==='2026-12-10','진행 중으로 → 완료일 비움',x);
 ok(await p.locator('[data-act=fedit][data-k=closeDate]').count()===0,'진행 중이면 완료일을 바로 못 고침');
 await st('완료');x=await p.it('i1');ok(x.closeDate==='2026-12-10'&&!x.reopen,'같은 날 다시 완료 → 원래 완료일',x);
 // 며칠 뒤에 다시 완료
 await st('진행중');await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));s.issues.find(i=>i.id==='i1').reopen.on='2026-12-20';localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(900);await p.go('#/issues/i-i1');
 await st('완료');x=await p.it('i1');ok(x.closeDate===T,'다른 날 다시 완료 → 그날',x.closeDate);
 // 이력 날짜로 완료
 await p.go('#/issues/i-i2');await p.fill('#cmp-text','개선품 확인, 종결');await p.fill('#cmp-date','2026-12-05');await p.selectOption('#cmp-status','완료');await p.ck('[data-act=hist-add]');x=await p.it('i2');ok(x.status==='완료'&&x.closeDate==='2026-12-05','이력에 적은 날짜가 완료일',x);
 // 그 이력의 날짜를 고치면 완료일도
 const hid=x.history.find(h=>h.status).id;const ed=async f=>{await p.locator('.tl li',{has:p.locator('[data-hid="'+hid+'"]')}).hover();await p.ck('[data-act=hist-edit][data-hid="'+hid+'"]');await f();await p.ck('[data-act=hist-save]')};
 await ed(()=>p.fill('[data-he=date]','2026-12-07'));x=await p.it('i2');ok(x.closeDate==='2026-12-07','완료 이력 날짜를 고치면 완료일도',x.closeDate);
 // 직접 고친 완료일은 그대로
 await p.ck('[data-act=fedit][data-k=closeDate]');await p.locator('#drawer-root input[type=date]:not(#cmp-date)').first().fill('2026-12-01');await p.keyboard.press('Enter');await p.waitForTimeout(300);
 await ed(()=>p.fill('[data-he=date]','2026-12-08'));x=await p.it('i2');ok(x.closeDate==='2026-12-01','직접 고친 완료일은 그대로',x.closeDate);
 await ed(()=>p.fill('[data-he=text]','글만 고침'));x=await p.it('i2');ok(x.status==='완료'&&x.closeDate==='2026-12-01','글만 고치면 상태 그대로',x);
 // 지우기 → 남은 상태 이력 없음 → 진행 중
 await p.locator('.tl li',{has:p.locator('[data-hid="'+hid+'"]')}).hover();await p.ck('[data-act=hist-del][data-hid="'+hid+'"]');x=await p.it('i2');ok(x.status==='진행중'&&!x.closeDate,'완료 이력을 지우면 진행 중',x);ok(/진행 중으로/.test(await p.toast()),'알림',await p.toast());
 // 진행 중으로 돌린 이력만 지우면(완료로 등록한 이슈) 다시 완료
 await p.go('#/issues/i-i0');x=await p.it('i0');const c0=x.closeDate;await st('진행중');x=await p.it('i0');const h0=x.history.find(h=>h.status==='진행중').id;ok(!x.closeDate,'i0 비움');
 await p.locator('.tl li',{has:p.locator('[data-hid="'+h0+'"]')}).hover();await p.ck('[data-act=hist-del][data-hid="'+h0+'"]');x=await p.it('i0');ok(x.status==='완료'&&x.closeDate===c0,'돌린 이력을 지우면 원래 완료·완료일',[x,c0]);
 // 완료(이력) → 진행 중(이력) → 진행 중 이력 삭제
 await p.go('#/issues/i-i4');await p.fill('#cmp-text','끝');await p.fill('#cmp-date','2026-12-02');await p.selectOption('#cmp-status','완료');await p.ck('[data-act=hist-add]');await p.ck('[data-act=fedit][data-k=closeDate]');await p.locator('#drawer-root input[type=date]:not(#cmp-date)').first().fill('2026-12-03');await p.keyboard.press('Enter');await p.waitForTimeout(300);
 await st('진행중');x=await p.it('i4');const h4=x.history.find(h=>h.status==='진행중').id;await p.locator('.tl li',{has:p.locator('[data-hid="'+h4+'"]')}).hover();await p.ck('[data-act=hist-del][data-hid="'+h4+'"]');x=await p.it('i4');ok(x.status==='완료'&&x.closeDate==='2026-12-03','남은 마지막 이력(완료)에 맞추고 직접 고친 완료일까지',x);
 await p.screenshot({path:'out/n1.png'});
 // 상태 없는 이력을 지워도 상태 그대로
 await p.go('#/issues/i-i3');x=await p.it('i3');await p.locator('.tl li').first().hover();await p.ck('[data-act=hist-del]');const y=await p.it('i3');ok(y.status===x.status&&y.closeDate===x.closeDate&&y.history.length===x.history.length-1,'상태 없는 이력 삭제',y);
});
