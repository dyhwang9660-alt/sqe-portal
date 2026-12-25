// 복원 실패 (자료2): 화면의 자료·raw data·저장 표시가 모두 복원 전으로. 먼저 저장하지 못한 기록이 있었으면 그것도 그대로
const L=require('./lib.js'),K=L.K,fs=require('fs');L.run('s2 복원 실패',async({cx,ok,same})=>{
 const p=await cx.tab('pages/rm_issue_v2.html#/issues',900),f=p.f;await p.go('#/issues/i-i1');await f.fill('#cmp-text','복원 전 기록');await p.ck('[data-act=hist-add]');await p.go('#/data');
 const big=await p.db();big.issues=big.issues.slice(0,5).concat(Array.from({length:400},(_,k)=>Object.assign({},big.issues[1],{id:'x'+k,no:'RM-2027-'+k,supplier:'새업체'+(k%7),description:'긴 글 '.repeat(60),history:[]})));delete big.md;
 fs.writeFileSync('out/big.json',JSON.stringify({app:'rm-issue-manager',exportedAt:'2026-12-20 10:00',data:big}));const small=await p.db();small.issues=small.issues.slice(0,3);fs.writeFileSync('out/small.json',JSON.stringify({app:'rm-issue-manager',exportedAt:'2026-12-20 10:00',data:small}));
 const all=()=>p.evaluate(()=>[localStorage.getItem('rm-issue-manager-v2'),localStorage.getItem('sqe-mat-v1'),JSON.stringify(window.__RM.state())]);
 for(const left of[0,3000,60000]){await K.fill(p,left);const a=await all();await f.t();await p.setInputFiles('#restore-file','out/big.json');await p.w(700);const b=await all();same(await f.t().then(t=>t.slice(-1)),['저장하지 못해서 복원하지 않았어요. 지금 자료는 그대로예요'],'알림 (남은 자리 '+left+')');
  ok(a[0]===b[0],'저장된 이슈 그대로');ok(a[1]===b[1],'raw data 그대로 (새 업체 줄이 남지 않음)',[a[1].length,b[1]&&b[1].length]);ok(a[2]===b[2],'화면의 자료 그대로');ok(!/새업체/.test(await f.locator('body').innerText()),'화면에 새 업체 없음')}
 await p.go('#/issues');ok(!await f.locator('.notice',{hasText:'자동 저장이 되지'}).count(),'잃은 것이 없으니 띠 없음');cx.asked();await p.click('#q');await p.reload();await p.w(700);ok(!cx.asked().length,'새로고침에 묻지 않음');await K.toasts(p.mainFrame());
 /* 저장하지 못한 기록이 있는 채로 복원이 실패 */
 await K.fill(p);await p.go('#/issues/i-i1');await f.fill('#cmp-text','들고 있는 기록');await p.ck('[data-act=hist-add]');await p.go('#/data');await p.setInputFiles('#restore-file','out/big.json');await p.w(700);ok((await p.mem('i1')).history.some(h=>h.text==='들고 있는 기록'),'들고 있던 기록이 복원 실패 뒤에도 남음');
 await p.go('#/issues');ok(await f.locator('.notice',{hasText:'자동 저장이 되지'}).count()===1,'띠도 그대로');
 /* 작은 백업은 저장되므로 복원됨 */
 await p.go('#/data');await f.t();await p.setInputFiles('#restore-file','out/small.json');await p.w(700);same(await f.t(),['백업에서 복원했어요 (이슈 3건)'],'저장되면 복원');same((await p.db()).issues.length,3,'저장된 이슈 3건');ok(!await f.locator('.notice',{hasText:'자동 저장이 되지'}).count(),'띠 사라짐');
 /* 모두 지우기는 줄어드는 일이라 꽉 차도 저장됨. 샘플 넣기는 실패 */
 await p.evaluate(()=>{window.prompt=()=>'삭제'});await p.go('#/data');await p.ck('[data-act=wipe]');same((await p.db()).issues.length,0,'모두 지우기');await K.fill(p);await p.go('#/data');await f.t();await p.ck('[data-act=sample-add]');ok((await f.t()).every(t=>/저장하지 못했어요/.test(t)),'샘플 넣기 실패 알림');ok(await f.evaluate(()=>window.__RM.state().issues.length)>10,'샘플은 화면에 남음');
});
