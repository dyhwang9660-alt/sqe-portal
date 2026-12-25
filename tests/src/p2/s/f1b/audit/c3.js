/* 1440·390 사진, 움직임, 인쇄, 데스크톱 모양이 그대로인지 */
const T=require('./lib.js'),{ok}=T,tag=T.old?'old':'new';
(async()=>{const b=await T.K.chromium.launch();
const p=await T.start(b,'SQE_portal.html#/app/audit/audits',{vp:{width:1440,height:900},t:1700});const f=T.frame(p),w=t=>p.waitForTimeout(t||500);const shot=n=>p.screenshot({path:T.D+`d_${tag}_${n}.png`});
const go=async h=>{await f.evaluate(h=>location.hash=h,h);await w(900)};
// 협력사를 골라 숫자가 바뀔 때 움직임
await f.selectOption('[data-f="sup"]','s0');const an=await f.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r({a:document.getAnimations().filter(a=>a.effect.target).map(a=>(a.effect.target.className||a.effect.target.tagName)+(a.effect.pseudoElement||'')).slice(0,12),num:document.querySelector('.stat b').firstChild._run!==undefined||document.querySelector('.stat b').textContent}))));console.log('  움직임',JSON.stringify(an));ok(an.a.length>0,'조건을 바꾸면 움직임');await w(700);await shot('sup');
await f.locator('[data-austat="open"]').click();const an2=await f.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(document.getAnimations().filter(a=>a.effect.target&&a.effect.target.classList.contains('stat')).map(a=>a.effect.pseudoElement)))));ok(an2.includes('::before'),'검은 알약이 미끄러짐',an2);await w(700);
await f.locator('[data-act="new-audit"]').first().click();await w();await f.selectOption('#fSup','s0');
const an3=await f.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(document.getAnimations().filter(a=>a.effect.target&&a.effect.target.closest&&a.effect.target.closest('.mchk')).length))));console.log('  새 알약 움직임',an3);await w();
const pl=await f.evaluate(()=>[...document.querySelectorAll('.mchk label')].map(l=>{const c=l.getBoundingClientRect();return[l.textContent,Math.round(c.width),c.height]}));ok(pl.every(x=>x[2]===30),'넓은 화면의 알약 높이는 30 그대로',pl);
const rd=await f.evaluate(()=>[...document.querySelectorAll('.radios label')].map(l=>l.offsetHeight));ok(rd.every(x=>x===34),'판정 단추 높이는 34 그대로',rd);
ok(await f.evaluate(()=>getComputedStyle(document.querySelector('.pl-newmat')).gridTemplateColumns.split(' ').length)===2,'넓은 화면은 종류와 이름이 한 줄');await shot('form');
await f.locator('.mchk label').first().click();await w(200);ok(await f.locator('.mchk label.on').count()===1,'알약을 누르면 골라짐');await shot('form2');
p.on('dialog',d=>d.accept());await p.keyboard.press('Escape');await w();
await go('#/plan/year');await shot('year');const e=await f.evaluate(()=>{const t=document.querySelector('.v-plan .tbl-wrap:has(.mx)');t.scrollLeft=9999;return t.scrollLeft});await w(300);await shot('year2');console.log('  1440 가로 밀림',e);
await p.setViewportSize({width:1280,height:720});await w(700);await shot('year1280');
// 인쇄: 화면 하나만 열어 종이 모양으로
const q=await p.context().newPage();await q.setViewportSize({width:1100,height:760});await q.goto('http://m.test/pages/audit.html#/plan/year');await q.waitForTimeout(1200);await q.emulateMedia({media:'print'});await q.waitForTimeout(300);
ok(await q.evaluate(()=>[...document.querySelectorAll('.mx th:first-child,.mx td:first-child')].every(e=>getComputedStyle(e).boxShadow==='none')),'인쇄에서는 틈 덮개 없음');await q.screenshot({path:T.D+`d_${tag}_print.png`});await q.close();
ok(!p.errs.length,'화면 오류 없음',p.errs);await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
