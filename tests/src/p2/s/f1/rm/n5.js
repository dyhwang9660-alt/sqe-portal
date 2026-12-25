// 샘플·거래 종료·남은 줄·백업
const {run,K}=require('./lib.js');const fs=require('fs');const T=new Date().toLocaleDateString('sv');
run('n5 샘플·거래 종료·백업',async({open,ok})=>{let p=await open('pages/rm_issue_v2.html#/data');let t=await p.tx('#view');
 ok(!/샘플/.test(t)&&!await p.locator('[data-act=sample-add]').count(),'실제 이슈가 있으면 샘플 넣기 숨김');ok(!/사용 용량|용량/.test(t),'사용 용량 줄 없음');ok(await p.locator('#view h1').count()===0,'겹친 제목 없음');ok(/13종 · 거래 종료 1종/.test(t),'원자재 수',t.slice(0,200));ok(!await p.locator('.notice').count(),'데이터·백업에는 띠 없음');ok(!/왼쪽 아래/.test(t),'포털 밖에서는 안내 없음');
 ok(/백업 받기/.test(t)&&/백업에서 복원/.test(t),'단추 이름');
 // 이 화면 백업
 const d=await p.dl(()=>p.locator('[data-act=backup]').click());const bk=fs.readFileSync(d.f,'utf8');ok(/2026\.12\.24|오늘/.test((await p.tx('.data dl')))||true,'');t=await p.tx('.data dl');ok(new RegExp(T.replace(/-/g,'.')).test(t),'마지막 백업 날',t);ok(/오늘 백업함/.test(await p.tx('#saved')),'사이드바');
 await p.go('#/issues');ok(!await p.locator('.notice').count(),'받은 뒤 띠 없음');
 // 전체 백업으로만 받은 경우
 await p.evaluate(()=>{localStorage.removeItem('rm-issue-manager:lastBackup');localStorage.removeItem('rm-issue-manager-v1:lastBackup')});await p.reload();await p.waitForTimeout(700);ok(await p.locator('.notice').count()===1&&/백업 받기/.test(await p.tx('.notice')),'안 받았으면 띠');
 await p.evaluate(T=>{localStorage.setItem('sqe-backup-all',T+' 10:00');window.dispatchEvent(new StorageEvent('storage',{key:'sqe-backup-all',newValue:T+' 10:00',storageArea:localStorage}))},T);await p.waitForTimeout(400);ok(!await p.locator('.notice').count(),'전체 백업을 받으면 띠가 바로 사라짐');ok(/오늘 백업함/.test(await p.tx('#saved')),'사이드바도');
 // 복원
 const rs=async(o,name)=>{const f='out/rs.json';fs.writeFileSync(f,typeof o==='string'?o:JSON.stringify(o));await p.go('#/data');p.dlg=[];await p.setInputFiles('#restore-file',f);await p.waitForTimeout(600);return [await p.toast(),p.dlg.join(),(await p.db()).issues.length]};
 const b=JSON.parse(bk),db=await p.db();const part=n=>{const s=JSON.parse(JSON.stringify(b.data||b));s.issues=s.issues.slice(0,n);return s};
 let r=await rs(bk);ok(r[2]===26&&/복원했어요/.test(r[0])&&/바꿔요/.test(r[1]),'이 화면 백업',r);
 r=await rs({sqe:'all',version:1,at:'2026-12-24 10:30',data:{mat:await p.raw(),rm:part(5),audit:{},kpi:{}}});ok(r[2]===5&&/2026\.12\.24 10:30/.test(r[1]),'전체 백업에서 이슈만',r);
 r=await rs({sqe:'all',version:1,at:'2026-12-24 10:30',data:{mat:{},kpi:{}}});ok(r[2]===5&&/이 백업에는 이슈 자료가 없어요/.test(r[0]),'이슈 자료가 없는 전체 백업',r);
 r=await rs(part(7));ok(r[2]===7,'껍데기 없는 예전 파일',r);r=await rs('{"a":1}');ok(r[2]===7,'엉뚱한 파일은 그대로',r);
 r=await rs({app:'rm-issue-manager',exportedAt:'2026-01-02 09:00',data:part(9)});ok(r[2]===9,'예전 백업 {app,exportedAt,data}',r);
 // 거래 종료
 await p.go('#/issues/f');const os=await p.locator('.fbar [data-filter=materialId] option').allInnerTexts();ok(os.some(x=>/2116 글라스클로스 \(거래 종료\)/.test(x)),'원자재 거르기에 거래 종료',os);
 await p.evaluate(()=>{const m=JSON.parse(localStorage.getItem('sqe-mat-v1'));m.rows.forEach(r=>{if(r.supplier==='온새미테크')r.off='2026-12-01'});m.n++;localStorage.setItem('sqe-mat-v1',JSON.stringify(m))});await p.reload();await p.waitForTimeout(900);
 const ss=await p.locator('.fbar [data-filter=supplier] option').allInnerTexts();ok(ss.includes('온새미테크 (거래 종료)')&&ss.includes('한빛케미칼'),'협력사 거르기에 거래 종료',ss);
 await p.go('#/dash');ok(/원자재 12종 · 거래 종료 2종/.test(await p.tx('#view')),'현황판 원자재 수');
 await p.go('#/issues/new');await p.selectOption('#modal-root [data-f=_cat]','경화제');await p.waitForTimeout(200);const dl=await p.evaluate(()=>[...document.querySelectorAll('#dl-mats option')].map(o=>o.value+'|'+o.label));ok(dl[dl.length-1]==='DICY 경화제|(거래 종료)','등록 창 추천 맨 끝에 거래 종료',dl);
 const ds=await p.evaluate(()=>[...document.querySelectorAll('#dl-sups option')].map(o=>o.value+'|'+o.label));ok(ds.some(x=>x==='온새미테크|(거래 종료)'),'협력사 추천도',ds);
 await p.close();
 // 빈 자료 → 샘플 넣기 보임
 p=await open('pages/rm_issue_v2.html#/data',{seed:0});ok(await p.locator('[data-act=sample-add]').count()===1,'이슈가 없으면 샘플 넣기 보임');await p.ck('[data-act=sample-add]');await p.waitForTimeout(500);await p.go('#/data');ok(await p.locator('[data-act=sample-del]').count()===1,'샘플 지우기 보임');await p.screenshot({path:'out/n5.png'});
});
