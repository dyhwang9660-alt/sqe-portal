/* 열린 업체 창에서 이름이 바뀔 때, 새 요소의 움직임, 뒤로 가기, 큰 자료, 여러 원자재 종류 */
const {chromium,start,frame,DB}=require('@WORK@/p2/s/aud/kit.js');let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
(async()=>{const b=await chromium.launch();const errs=[];const p=await start(b,'SQE_portal.html#/app/kpi/score?ym=2026-12&f=low',{vp:{width:1440,height:900},t:1500});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});const w=t=>p.waitForTimeout(t||500);let f=frame(p,'kpi');
/* 이름 바꾸기 */
await f.evaluate(()=>[...document.querySelectorAll('#view .nm button')].find(x=>x.textContent==='한빛케미칼').click());await w(500);
await p.evaluate(()=>{const d=MD.read();MD.rename(d,'sup','한빛케미칼','한빛소재');MD.write(d)});await w(900);
const dr=await f.evaluate(()=>{const d=document.querySelector('.drawer');return d&&[d.querySelector('h2').textContent,d.getAttribute('aria-label'),...[...d.querySelectorAll('.dr-f button')].map(x=>decodeURIComponent(x.dataset.raw||x.dataset.home))]});console.log('    ',dr);ok(dr&&dr.every(x=>x.includes('한빛소재')),'열린 창: 이름·창 이름·아래 단추까지 새 이름');
await f.press('.drawer','Escape');await w(300);
/* 움직임 */
const mo=async(act,sel)=>{await w(600);await act();await w(40);return f.evaluate(s=>document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest(s)&&a.constructor.name==='Animation').length,sel)};
ok(await mo(()=>f.click('[data-f="score:all"]'),'tr[data-row]')>0,'전체 평가로 바꾸면 늘어난 줄');ok(await mo(()=>f.click('[data-f="score:low"]'),'.fine')>0,"새로 나온 '감점 없이 입력한 …도 보기'");
await p.evaluate(()=>location.hash='#/home');await w(300);const a=await mo(async()=>{await p.evaluate(()=>location.hash='#/app/kpi/score?ym=2026-12&f=b&mat=PGMEA');await w(60)},'#view');ok(a>0,'원자재 조건으로 열 때 '+a);
ok(await mo(()=>f.click('.fchip'),'tr[data-row]')>0,'조건을 지우면 늘어난 줄');
const tg=await mo(()=>p.evaluate(()=>{const d=JSON.parse(localStorage['sqe-mat-v1']);d.rows.forEach(r=>{if(r.supplier==='라온포일')r.chk='이슈'});localStorage['sqe-mat-v1']=JSON.stringify(d)}).then(()=>w(200)),'.tg');ok(tg>0,"새로 붙은 '확인 필요' "+tg);
/* 움직임이 끝난 뒤 남은 것 없음 */
await w(1200);ok(await f.evaluate(()=>document.getAnimations().length)===0,'끝나면 남는 움직임 없음');
ok(!errs.length,'오류 '+errs);await b.close();console.log('--- '+n+'개 중 실패 '+bad)})().catch(e=>{console.log('ERR',e);process.exit(1)});
