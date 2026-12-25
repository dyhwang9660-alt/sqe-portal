// 남은 줄 둘이 쓸 때 · 복제 · 샘플 코드 · 예전 상태값 · 삭제된 원자재 링크
const {run}=require('./lib.js');const T=new Date().toLocaleDateString('sv');
run('n8 그 밖',async({open,ok})=>{let p=await open('pages/rm_issue_v2.html#/issues');const f='#modal-root ';let x,t;
 await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));['i0','i7'].forEach(i=>{const x=s.issues.find(y=>y.id===i);x.supplier='오타상사';x.plant='B공장'});s.issues.find(y=>y.id==='i7').materialId=s.issues.find(y=>y.id==='i0').materialId;localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(900);
 const fix=async id=>{await p.go('#/issues/i-'+id);await p.ck('[data-act=edit-issue]');await p.fill(f+'[data-f=supplier]','한빛케미칼');await p.locator(f+'[data-f=supplier]').dispatchEvent('change');await p.ck(f+'[data-act=form-save]');await p.waitForTimeout(300);return p.toast()};
 t=await fix('i0');ok(!/남아/.test(t),'다른 이슈가 쓰고 있으면 알리지 않음',t);t=await fix('i7');ok(/오타상사 · \S.* · B공장 줄이 raw data에 남아/.test(t),'마지막 것을 고치면 알림',t);
 // 복제
 await p.go('#/issues/i-i9');await p.ck('.dr-top [data-act*=more], .dr-top .ib');await p.ck('[data-act=duplicate]');await p.waitForTimeout(300);const r=await p.locator(f+'[data-f=closeDate]').evaluate(e=>[e.value,e.disabled]);ok(r[0]===''&&r[1],'복제한 것은 진행 중·완료일 없음',r);await p.ck(f+'[data-act=form-save]');await p.waitForTimeout(400);x=(await p.db()).issues.slice(-1)[0];ok(x.status==='진행중'&&!x.closeDate&&!x.reopen,'복제 저장',x);
 // 완료로 새로 등록
 await p.go('#/issues/new?cat='+encodeURIComponent('용제')+'&name=PGMEA&sup='+encodeURIComponent('한빛케미칼')+'&plant='+encodeURIComponent('A공장'));await p.selectOption(f+'[data-f=source]','VOC');await p.fill(f+'[data-f=description]','바로 완료');await p.ck(f+'.segp [data-v="완료"], '+f+'[data-act=seg][data-v="완료"]');await p.ck(f+'[data-act=form-save]');await p.waitForTimeout(400);x=(await p.db()).issues.slice(-1)[0];ok(x.status==='완료'&&x.closeDate===T&&!x.reopen,'완료로 등록하면 오늘',x);
 // 예전 자료의 네 단계 상태 이력
 await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));const i=s.issues.find(i=>i.id==='i6');i.status='완료';i.closeDate='2026-09-09';i.history=[{id:'a',date:'2026-09-01',text:'x',status:'접수'},{id:'b',date:'2026-09-03',text:'y',status:'효과확인'},{id:'c',date:'2026-09-09',text:'z',status:'완료'}];localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(900);await p.go('#/issues/i-i6');
 await p.locator('.tl li').first().hover();await p.ck('[data-act=hist-del][data-hid=c]');x=await p.it('i6');ok(x.status==='진행중'&&!x.closeDate&&x.history.length===2,'효과확인 이력에 맞춤 → 진행 중',x);
 // 이력 상태를 진행 중 → 완료로 고침
 await p.locator('.tl li').first().hover();await p.ck('[data-act=hist-edit][data-hid=b]');await p.selectOption('[data-he=status]','완료');await p.ck('[data-act=hist-save]');x=await p.it('i6');ok(x.status==='완료'&&x.closeDate==='2026-09-03','이력의 상태를 완료로 고치면 그 날짜가 완료일',x);
 // 등록일 범위 → 엑셀 이름
 await p.go('#/issues/f');await p.ck('.fbar [data-act*=rng], .fbar button:has-text("등록일")');await p.locator('.fbar input[type=date]').nth(0).fill('2026-11-01');await p.locator('.fbar input[type=date]').nth(0).dispatchEvent('change');await p.waitForTimeout(250);await p.locator('.fbar input[type=date]').nth(1).fill('2026-11-30');await p.locator('.fbar input[type=date]').nth(1).dispatchEvent('change');await p.waitForTimeout(300);
 await p.evaluate(()=>{const c=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.__dn=this.download;return c.call(this)}});await p.ck('[data-act=export]');console.log('  ',(await p.tx('#modal-root .modal')).match(/목록에서.*/)[0]);const d=await p.dl(()=>p.locator('[data-act=do-export]').click());console.log('  ',await p.evaluate(()=>window.__dn));require('fs').renameSync(d.f,'out/x_rng.xlsx');
 await p.close();
 // 샘플 품목코드
 p=await open('pages/rm_issue_v2.html#/issues',{seed:0});await p.ck('[data-act=sample-add]');await p.waitForTimeout(500);x=(await p.db()).issues[0];await p.go('#/issues/i-'+x.id);t=await p.tx('.drawer');const m=(await p.db()).materials.find(m=>m.id===x.materialId);const cd=m.suppliers.find(s=>s.name===x.supplier).code;ok(cd&&t.includes(cd),'샘플 품목코드는 그대로 보임',[cd]);
 await p.ck('[data-act=edit-issue]');const c=await p.locator(f+'[data-f=_code]').evaluate(e=>[e.value,e.readOnly]);console.log('   샘플 창 코드',c,await p.locator('#hint-code').innerText());
});
run('n8b 어긋난 예전 자료',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues');let x;
 await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));const i=s.issues.find(i=>i.id==='i9');i.status='완료';i.closeDate='2026-10-30';i.history=[{id:'a',date:'2026-10-20',text:'x',status:'진행중'}];localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(900);await p.go('#/issues/i-i9');
 await p.locator('.tl li').first().hover();await p.ck('[data-act=hist-edit][data-hid=a]');await p.fill('[data-he=date]','2026-10-21');await p.ck('[data-act=hist-save]');x=await p.it('i9');ok(x.status==='완료'&&x.closeDate==='2026-10-30'&&x.history[0].date==='2026-10-21','날짜만 고치면 완료 그대로',x);
 await p.locator('.tl li').first().hover();await p.ck('[data-act=hist-del][data-hid=a]');x=await p.it('i9');ok(x.status==='완료'&&x.closeDate==='2026-10-30'&&!x.history.length,'그 이력을 지워도 완료 그대로',x);
});
