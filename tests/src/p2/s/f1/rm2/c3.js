// 포털 안에서 raw data로 가는 길: 창의 'raw data에서 고치기', 저장 안내의 '보러 가기'. 고친 코드가 창·상세에 돌아오는지
const {run,K}=require('./lib.js');
run('c3 raw로 오가기',async({open,ok})=>{const p=await open('SQE_portal.html#/app/rm/issues/new',{t:2300,vp:{width:1440,height:900}});let f=K.frame(p,'rm'),x;const m='#modal-root ';
 const set=async o=>{for(const k in o){const e=f.locator(m+'[data-f="'+k+'"]');(await e.evaluate(e=>e.tagName))==='SELECT'?await e.selectOption(o[k]):await e.fill(o[k]);await p.waitForTimeout(80)}};
 await set({_cat:'용제',_matName:'PGMEA',supplier:'한빛케미칼',plant:'B공장',source:'VOC',description:'적던 글'});
 await f.locator('#hint-code [data-act=raw]').click();await p.waitForTimeout(1600);let mf=K.frame(p,'mat');ok(!!mf&&/#\/app\/mat/.test(await p.evaluate(()=>location.hash)),'raw data 화면으로',await p.evaluate(()=>location.hash));await p.screenshot({path:'out/c3a.png'});
 // raw에서 B공장(r2) 코드 고치기
 await mf.evaluate(()=>{const d=MD.read();d.rows.find(r=>r.id==='r2').itemCode='IC-101B';MD.write(d)});await p.waitForTimeout(500);
 p.say=false;await p.evaluate(()=>location.hash='#/app/rm/issues');await p.waitForTimeout(700);f=K.frame(p,'rm');p.say=true;console.log('   돌아올 때 묻는 말',p.dlg);
 ok(await f.locator(m+'.modal').count()===1&&await f.locator(m+'[data-f=description]').inputValue()==='적던 글','적던 창이 남아 있음');
 ok(await f.locator(m+'[data-f=_code]').inputValue()==='IC-101B','고친 코드가 창에',await f.locator(m+'[data-f=_code]').inputValue());
 await set({plant:'A공장'});ok(await f.locator(m+'[data-f=_code]').inputValue()==='IC-101','A공장은 그대로');await set({plant:'B공장'});
 await f.locator(m+'[data-act=form-save]').click();await p.waitForTimeout(700);ok(/IC-101B/.test(await f.locator('.drawer').innerText()),'상세도 B공장 코드');
 const rows=(await K.DB(p,'mat')).rows;ok(rows.find(r=>r.id==='r1').itemCode==='IC-101'&&rows.find(r=>r.id==='r2').itemCode==='IC-101B','다른 공장 줄 그대로');
 // 잘못 고른 공장 → 바로잡기 → 보러 가기
 await f.locator('[data-act=edit-issue]').click();await p.waitForTimeout(300);await set({plant:'C공장'});ok(await f.locator(m+'[data-f=_code]').inputValue()===''&&!await f.locator(m+'[data-f=_code]').evaluate(e=>e.readOnly),'새 공장이면 빈칸, 적을 수 있음');await f.locator(m+'[data-act=form-save]').click();await p.waitForTimeout(500);console.log('  ',await f.evaluate(()=>document.querySelector('#toast').textContent));
 await f.locator('[data-act=edit-issue]').click();await p.waitForTimeout(300);await set({plant:'B공장'});await f.locator(m+'[data-act=form-save]').click();await p.waitForTimeout(500);x=await f.evaluate(()=>document.querySelector('#toast').textContent);console.log('  ',x);ok(/한빛케미칼 · PGMEA · C공장 줄이 raw data에 남아 있어요/.test(x),'남은 줄 알림');await p.screenshot({path:'out/c3b.png'});
 await f.locator('#toast button').click();await p.waitForTimeout(900);mf=K.frame(p,'mat');await p.screenshot({path:'out/c3c.png'});console.log('  ',await p.evaluate(()=>decodeURIComponent(location.hash)),await mf.evaluate(()=>location.hash));
 // 거기서 줄을 지우면 이슈는 그대로
 await mf.evaluate(()=>{const d=MD.read(),r=d.rows.find(r=>r.plant==='C공장'&&r.name==='PGMEA'&&r.supplier==='한빛케미칼');MD.remove(d,[r.id]);MD.write(d)});await p.waitForTimeout(700);const db=await K.DB(p,'rm');ok(db.issues.length===27&&db.issues[26].plant==='B공장'&&!(await K.DB(p,'mat')).rows.some(r=>r.plant==='C공장'&&r.name==='PGMEA'),'줄을 지워도 이슈는 그대로');
});
