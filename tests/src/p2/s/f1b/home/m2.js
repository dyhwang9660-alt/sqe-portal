// 메뉴: 접은 메뉴·휴대폰·아주 낮은 창, 움직임, 움직임 줄이기, 창 크기를 바꿀 때
const {start,ok,run,go,D}=require('./k.js');
const see=p=>p.evaluate(()=>{const s=document.querySelector('.side'),f=document.querySelector('.side-foot'),t=f.getBoundingClientRect().top;const L=[...s.querySelectorAll('.ni,.si')].filter(e=>e.offsetParent);return{hid:L.filter(e=>e.getBoundingClientRect().bottom>t+1).map(e=>e.title||e.textContent.trim()),fade:+getComputedStyle(f,'::before').opacity,ni:[...new Set(L.map(e=>e.offsetWidth+'x'+e.offsetHeight))].join(' '),sc:s.scrollHeight-s.clientHeight}});
run(async b=>{
 let p=await start(b,'SQE_portal.html#/app/audit',{vp:{width:1280,height:720},t:1200});await p.click('#btnRail');await p.waitForTimeout(600);let r=await see(p);ok(!r.hid.length&&/^46x46$/.test(r.ni),'접은 메뉴 1280x720 '+JSON.stringify(r));await p.screenshot({path:D+'m2_rail.png'});
 await p.setViewportSize({width:1280,height:560});await p.waitForTimeout(400);r=await see(p);ok(r.hid.length?r.fade===1:r.fade===0,'접은 메뉴 높이 560 '+JSON.stringify(r));await p.screenshot({path:D+'m2_rail560.png'});
 await p.click('#btnRail');await p.waitForTimeout(600);r=await see(p);ok(r.hid.length>0&&r.fade===1,'펼친 메뉴 높이 560 '+JSON.stringify(r));await p.screenshot({path:D+'m2_560.png'});
 await p.setViewportSize({width:1280,height:900});await p.waitForTimeout(400);r=await see(p);ok(!r.hid.length&&r.fade===0,'창을 키우면 표시가 사라짐 '+JSON.stringify(r));
 /* 가려진 줄로 Tab을 눌러 가면 굴러 와서 보인다 */
 await p.setViewportSize({width:1280,height:560});await p.waitForTimeout(300);await p.focus('#pnav a[href="#/ai"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.activeElement.getBoundingClientRect().bottom<=document.querySelector('.side-foot').getBoundingClientRect().top+1),'초점이 가면 가려지지 않음');
 /* 펼칠 때 하위 줄이 움직인다 */
 await p.evaluate(()=>document.querySelector('.side').scrollTop=0);await p.waitForTimeout(500);await p.click('[data-tog=kpi]');await p.waitForTimeout(60);const a=await p.evaluate(()=>document.getAnimations().map(a=>a.effect.target.className||a.effect.target.tagName));ok(a.length>0,'펼칠 때 움직임 '+a.slice(0,8));ok(!p.errs.length,'화면 오류 없음');await p.context().close();
 p=await start(b,'SQE_portal.html#/app/audit',{vp:{width:1280,height:560},rm:true,t:1000});await p.click('[data-tog=kpi]');await p.waitForTimeout(40);ok(await p.evaluate(()=>document.getAnimations().length)===0,'움직임 줄이기에서는 움직이지 않음');r=await see(p);ok(r.fade===1,'그래도 더 있다는 표시는 보임');await p.context().close();
 p=await start(b,'SQE_portal.html#/app/audit',{vp:{width:390,height:844},touch:true,t:1200});r=await see(p);ok(!r.hid.length&&r.fade===0&&/^44x46$/.test(r.ni),'휴대폰 390x844 '+JSON.stringify(r));await p.setViewportSize({width:844,height:390});await p.waitForTimeout(500);r=await see(p);ok(r.fade===1,'휴대폰을 눕힘 '+JSON.stringify(r));await p.screenshot({path:D+'m2_land.png'});await p.context().close();
});
