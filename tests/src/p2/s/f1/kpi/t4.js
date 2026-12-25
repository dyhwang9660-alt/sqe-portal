/* 업체 상세 창: Tab, Esc, 적던 Audit 점수, 초점, 폰, 움직임 줄이기 */
const {chromium,start,frame,DB}=require('@WORK@/p2/s/aud/kit.js');const D=__dirname+'/';
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
(async()=>{const b=await chromium.launch();const errs=[];const hook=p=>{p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())})};
for(const inP of [1,0]){const p=await start(b,inP?'SQE_portal.html#/app/kpi/score':'pages/kpi.html#/score',{t:1500});hook(p);const f=inP?frame(p,'kpi'):p.mainFrame(),T=inP?'포털 안':'포털 밖';const w=t=>p.waitForTimeout(t);
const act=()=>f.evaluate(()=>{const a=document.activeElement;return {in:!!a.closest('.drawer'),t:a.getAttribute('aria-label')||a.textContent.trim().slice(0,14)||a.className,au:a.hasAttribute('data-au'),k:a.getAttribute('data-k')}});
const vid=await f.evaluate(()=>[...document.querySelectorAll('#view .nm button')].find(x=>x.textContent==='한빛케미칼').dataset.open);const before=JSON.stringify((await DB(p,'kpi')).rec);
await f.focus('[data-open="'+vid+'"]');await p.keyboard.press('Enter');await w(80);ok(await f.evaluate(()=>document.getAnimations().length)>0,T+': 창에 움직임');await w(400);let a=await act();ok(a.in,T+': 열면 초점이 창 안으로');
const seen=[];let out=0;for(let i=0;i<45;i++){await p.keyboard.press('Tab');a=await act();if(!a.in)out++;seen.push(a.t)}ok(!out&&seen.includes('Audit 점수 직접 입력')&&seen.filter(x=>x==='닫기').length>1,T+': Tab 45번 모두 창 안 (한 바퀴 '+(seen.indexOf('닫기',1)-seen.indexOf('닫기'))+'칸)');
out=0;for(let i=0;i<30;i++){await p.keyboard.press('Shift+Tab');if(!(await act()).in)out++}ok(!out,T+': Shift+Tab 30번도');
await p.keyboard.type('7');ok(JSON.stringify((await DB(p,'kpi')).rec)===before,T+': Tab으로 돌아다녀도 뒤의 값이 바뀌지 않음');
/* 처음 연 창에서 Shift+Tab */
await p.keyboard.press('Escape');await w(300);a=await act();ok(!a.in&&a.t==='한빛케미칼',T+': 닫으면 누르던 이름으로 돌아감 '+a.t);await p.keyboard.press('Enter');await w(300);await p.keyboard.press('Shift+Tab');a=await act();ok(a.in,T+': 열자마자 Shift+Tab → '+a.t);
/* 적고 Tab */
await f.fill('[data-au]','95');await p.keyboard.press('Tab');await w(100);a=await act();let k=await DB(p,'kpi');ok(k.rec['2026-12'][vid].audit===95&&a.in&&!a.au,T+': 적고 Tab → 저장하고 다음 칸 ('+a.t+')');ok(/75점/.test(await f.textContent('.brk')),T+': 창의 총점도 새로 '+(await f.textContent('.brk tr:last-child')));
/* 적고 Esc */
await f.fill('[data-au]','60');await p.keyboard.press('Escape');await w(300);k=await DB(p,'kpi');ok(k.rec['2026-12'][vid].audit===60&&!(await f.$('.drawer')),T+': 적고 Esc → 사라지지 않고 저장');
/* 잘못 적고 Esc */
await f.click('[data-open="'+vid+'"]');await w(300);await f.fill('[data-au]','700');await p.keyboard.press('Escape');await w(300);ok(await f.$('.drawer')&&/0에서 100/.test(await f.textContent('#toast'))&&await f.evaluate(()=>document.querySelector('[data-au]').classList.contains('bad')),T+': 잘못 적고 Esc → 닫지 않고 알림');await p.keyboard.press('Escape');await w(300);ok(!(await f.$('.drawer')),T+': 한 번 더 누르면 닫힘');
/* 적고 X · 바깥 */
await f.click('[data-open="'+vid+'"]');await w(300);await f.fill('[data-au]','65');await f.click('.dr-h [data-act="close-dr"]');await w(300);k=await DB(p,'kpi');ok(k.rec['2026-12'][vid].audit===65&&!(await f.$('.drawer')),T+': 적고 X → 한 번에 저장하고 닫힘');
await f.click('[data-open="'+vid+'"]');await w(300);await f.fill('[data-au]','');await f.click('#drawer-root .scrim',{position:{x:20,y:300}});await w(300);k=await DB(p,'kpi');ok(!('audit' in k.rec['2026-12'][vid])&&!(await f.$('.drawer')),T+': 비우고 바깥을 누름 → 지우고 닫힘');
/* 날짜 */
await f.click('[data-open="'+vid+'"]');await w(300);const t=await f.textContent('.brk');ok(/\d{4}\.\d\d\.\d\d/.test(t)&&!/\d{4}-\d\d-\d\d/.test(await f.textContent('.drawer')),T+': 날짜 모양 '+(/\d{4}\.\d\d\.\d\d/.exec(t)||[])[0]);if(inP)await p.screenshot({path:D+'dr1440.png'});
/* 적다가 왼쪽 메뉴 */
if(inP){await f.fill('[data-au]','77');await p.evaluate(()=>location.hash='#/app/kpi/trend');await w(900);k=await DB(p,'kpi');ok(k.rec['2026-12'][vid].audit===77&&!(await f.$('.drawer')),T+': 적다가 다른 화면으로 → 저장됨')}
await p.close()}
{ /* 폰 */
const p=await start(b,'SQE_portal.html#/app/kpi/score',{vp:{width:390,height:844},t:1500});hook(p);const f=frame(p,'kpi');await p.screenshot({path:D+'ph1.png'});await f.evaluate(()=>[...document.querySelectorAll('#view .nm button')].find(x=>x.textContent==='한빛케미칼').click());await p.waitForTimeout(500);
const r=await f.evaluate(()=>[...document.querySelectorAll('.brk td:first-child')].map(x=>{const g=document.createRange();g.selectNodeContents(x);return [x.textContent,Math.round(g.getBoundingClientRect().height)]}));ok(r.every(x=>x[1]<30),'폰: 항목 이름이 한 줄 '+JSON.stringify(r));ok(await f.evaluate(()=>{const b=document.querySelector('.dr-b');return b.scrollWidth<=b.clientWidth}),'폰: 창이 옆으로 넘치지 않음');await p.screenshot({path:D+'ph2.png'});await p.close()}
{ /* 움직임 줄이기 */
const cx=await b.newContext({reducedMotion:'reduce',viewport:{width:1440,height:900}});await cx.close();const p=await start(b,'pages/kpi.html#/score',{t:1000});hook(p);await p.emulateMedia({reducedMotion:'reduce'});await p.reload();await p.waitForTimeout(800);const q=[];for(const s of ['.fine','[data-f="score:all"]','[data-f="score:low"]','#view .nm button']){await p.click(s);await p.waitForTimeout(30);q.push(await p.evaluate(()=>document.getAnimations().length))}ok(q.every(x=>x===0),'움직임 줄이기: '+q);
await p.close()}
ok(!errs.length,'콘솔 오류 '+JSON.stringify(errs));await b.close();console.log('--- '+n+'개 중 실패 '+bad)})().catch(e=>{console.log('ERR',e);process.exit(1)});
