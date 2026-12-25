// 남은 줄(11) · Tab(uB-13) · 움직임 · 폰
const {run}=require('./lib.js');
run('n6 남은 줄·초점·움직임',async({open,ok})=>{let p=await open('pages/rm_issue_v2.html#/issues/new',{vp:{width:1440,height:900}});const f='#modal-root ';let x,t;
 const set=async o=>{for(const k in o){const e=p.locator(f+'[data-f="'+k+'"]');(await e.evaluate(e=>e.tagName))==='SELECT'?await e.selectOption(o[k]):await e.fill(o[k]);await e.dispatchEvent('change');await p.waitForTimeout(60)}};
 const act=()=>p.evaluate(()=>{const a=document.activeElement;return [a.tagName,a.getAttribute('data-act')||a.getAttribute('data-f')||a.className||'',!!a.closest('#modal-root'),!!a.closest('#drawer-root')]});
 // 창 안에서 Tab
 let out=0;for(let i=0;i<40;i++){await p.keyboard.press('Tab');if(!(await act())[2])out++}ok(!out,'등록 창: Tab이 안에서만',out);for(let i=0;i<5;i++){await p.keyboard.press('Shift+Tab');if(!(await act())[2])out++}ok(!out,'Shift+Tab도');
 await set({_cat:'용제',_matName:'PGMEA',supplier:'한빛캐미칼',plant:'A공장',source:'VOC',description:'이름 잘못 적음'});await p.ck(f+'[data-act=form-save]');await p.waitForTimeout(500);
 t=await p.toast();ok(/확인 필요로 추가/.test(t),'잘못 적은 업체 → 확인 필요',t);let raw=await p.raw();const bad=raw.rows.find(r=>r.supplier==='한빛캐미칼');ok(bad&&bad.chk==='rm','줄이 생김',bad);
 const id=(await p.db()).issues.slice(-1)[0].id;
 // 바로잡기
 await p.ck('[data-act=edit-issue]');await set({supplier:'한빛케미칼'});await p.ck(f+'[data-act=form-save]');await p.waitForTimeout(300);t=await p.toast();ok(/한빛캐미칼 · PGMEA · A공장 줄이 raw data에 남아 있어요/.test(t),'남은 줄 알림',t);
 ok(await p.locator('#toast button').getAttribute('data-to')==='list?id='+bad.id,'보러 가기 주소');await p.screenshot({path:'out/n6a.png'});raw=await p.raw();ok(raw.rows.some(r=>r.id===bad.id),'저절로 지우지 않음');
 // KPI에 쓰고 있으면 알리지 않음: 원래 있던 줄에서 옮기는 이슈
 await p.ck('[data-act=edit-issue]');await set({supplier:'세진정밀'});await p.ck(f+'[data-act=form-save]');await p.waitForTimeout(300);ok(!/남아 있어요/.test(await p.toast()),'확인이 끝난 줄은 알리지 않음',await p.toast());
 // 공장 바로 고치기에서도
 await p.ck('[data-act=edit-issue]');await set({supplier:'세진정밀',plant:'B공장'});await p.ck(f+'[data-act=form-save]');await p.waitForTimeout(300);await p.ck('[data-act=fedit][data-k=plant]');await p.locator('[data-fin=plant]').selectOption('A공장');await p.waitForTimeout(500);t=await p.toast();ok(/세진정밀 · PGMEA · B공장 줄이/.test(t),'공장 바로 고치기에서도',t);
 await p.locator('#toast button').click();await p.waitForTimeout(900);ok(/materials\.html#\/list/.test(p.url()),'보러 가기',p.url());await p.close();
 // 상세 창: 넓은 화면과 좁은 화면
 p=await open('pages/rm_issue_v2.html#/issues',{vp:{width:1100,height:900}});await p.locator('tr.r').nth(2).locator('td').nth(4).click();await p.waitForTimeout(500);let a=await act();ok(a[3],'열면 초점이 창 안',a);out=0;for(let i=0;i<30;i++){await p.keyboard.press('Tab');if(!(await act())[3])out++}ok(!out,'상세 창: Tab이 안에서만',out);
 await p.screenshot({path:'out/n6b.png'});await p.keyboard.press('Escape');await p.waitForTimeout(400);a=await act();ok(!a[3],'닫으면 창 밖',a);
 // 조건 칸 초점 표시
 await p.locator('.fbar input').focus();await p.keyboard.press('Tab');const ol=await p.evaluate(()=>{const c=getComputedStyle(document.activeElement);return [document.activeElement.tagName,c.outlineStyle,c.outlineWidth]});ok(ol[0]==='SELECT'&&ol[1]==='solid','조건 칸 초점 표시',ol);await p.screenshot({path:'out/n6c.png'});
 // 움직임
 const mv=async fn=>{await p.waitForTimeout(600);await fn();await p.waitForTimeout(40);return p.evaluate(()=>document.getAnimations().map(a=>a.effect&&a.effect.target).filter(Boolean).map(e=>e.className&&e.className.baseVal===undefined?e.className:e.tagName))};
 let m=await mv(()=>p.locator('[data-act=filt-toggle]').click());console.log('   조건 더:',[...new Set(m)].join(' | ').slice(0,300));ok(m.length>0,'조건 더 움직임');
 m=await mv(()=>p.evaluate(()=>{location.hash='#/issues/f?ym=2026-10'}));console.log('   달 알약:',[...new Set(m)].join(' | ').slice(0,300));ok(m.some(c=>/fpill/.test(c))||m.length>0,'알약 움직임');
 await p.close();p=await open('pages/rm_issue_v2.html#/issues/f?ym=2026-10',{vp:{width:1440,height:900},rm:1});const n=await p.evaluate(()=>{document.querySelector('[data-act=filt-toggle]').click();return new Promise(r=>requestAnimationFrame(()=>r(document.getAnimations().length)))});ok(n===0,'움직임 줄이기에서는 0',n);
});
