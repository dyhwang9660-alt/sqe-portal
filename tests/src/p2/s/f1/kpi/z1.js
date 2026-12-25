/* 이어받아 새로 만든 시험: 홈에서 누른 숫자 = KPI에서 열린 줄 수. KPI에서 이것저것 해 둔 뒤에도 */
const {chromium,start,frame,DB}=require('@WORK@/p2/s/aud/kit.js');
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
(async()=>{const b=await chromium.launch();const errs=[];const p=await start(b,'SQE_portal.html#/home',{vp:{width:1440,height:900},t:1200});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const w=t=>p.waitForTimeout(t||500);
/* OFF=1: 거래 종료·평가 제외·공장 하나만 끝난 원자재가 섞인 자료 */
if(process.env.OFF){await p.evaluate(()=>{const d=JSON.parse(localStorage['sqe-mat-v1']);let i=0;d.rows.forEach(r=>{if(r.supplier==='온새미테크')r.off='2026-11-20';if(r.supplier==='한빛케미칼'&&r.name==='PGMEA'&&r.plant==='B공장')r.off='2026-10-01';if(r.supplier==='세진정밀'&&r.plant==='C공장')r.nk=1;if(r.supplier==='나래레진'&&i++%2)r.off='2026-09-01'});localStorage['sqe-mat-v1']=JSON.stringify(d)});await p.reload();await w(1500)}
const S=()=>frame(p,'kpi').evaluate(()=>({rows:document.querySelectorAll('#view tr[data-row]').length,sups:new Set([...document.querySelectorAll('#view tr[data-row] .nm>button')].map(x=>x.textContent)).size,on:(document.querySelector('.stat.on')||{}).textContent||'',onN:+((document.querySelector('.stat.on b')||{}).textContent),pp:(document.querySelector('#pp .on')||{}).textContent,chip:(document.querySelector('.fchip')||{}).textContent||'',h:location.hash,fine:(document.querySelector('.fine')||{}).textContent||''}));
const links=await p.evaluate(()=>[...document.querySelectorAll('#view .hsec')].filter(s=>/협력사 KPI/.test(s.querySelector('h2').textContent))[0].innerText);console.log('    홈:',links.replace(/\n+/g,' | '));
const list=await p.evaluate(()=>{const s=[...document.querySelectorAll('#view .hsec')].filter(s=>/협력사 KPI/.test(s.querySelector('h2').textContent))[0];return [...s.querySelectorAll('.stats a')].map(a=>[a.getAttribute('href'),+(a.querySelector('b')||a).textContent.replace(/\D/g,''),a.textContent.trim()])});
const sup=+/제조사 (\d+)곳/.exec(links)[1];
for(const dirty of [0,1]){for(const [h,num,t] of list){
 await p.evaluate(()=>location.hash='#/home');await w(350);
 if(dirty){/* KPI를 보던 채로: 공장 하나, 종류 하나, 감점 없는 줄 보기, 줄 하나 고쳐 두기 */
  await p.evaluate(()=>location.hash='#/app/kpi/score');await w(600);const f=frame(p,'kpi');await f.click('[data-f="score:low"]');await w(200);if(await f.$('.fine'))await f.click('.fine');await w(200);
  await f.fill('#add','온새미');await w(120);await f.press('#add','Enter');await w(250);await f.selectOption('#fcat',{index:1}).catch(()=>{});await w(200);await f.click('#pp button:nth-child(3)');await w(200);if(/reply/.test(h)){await p.evaluate(()=>location.hash='#/app/kpi/reply');await w(500);await f.click('[data-f="reply:done"]');await w(150);}
  await p.evaluate(()=>location.hash='#/home');await w(350);}
 await p.click('#view .stats a[href="'+h.replace(/&/g,'&')+'"]');await w(900);const s=await S();
 ok(s.rows===num&&s.onN===num&&(/reply/.test(h)||!/평가/.test(t)||s.sups===sup),(dirty?'해 둔 것이 있어도 · ':'')+t+' → 줄 '+s.rows+' · '+s.on+' · '+s.pp+' '+s.h);
}}
/* 같은 화면에서 줄을 고정해 두고 홈에서 바로 감점으로 */
{await p.evaluate(()=>location.hash='#/app/kpi/score?ym=2026-12&f=low');await w(700);const f=frame(p,'kpi');await f.click('.fine');await w(300);await f.fill('#add','온새미');await w(120);await f.press('#add','Enter');await w(300);let s=await S();console.log('    고정',s.rows,s.fine);await p.evaluate(()=>location.hash='#/home');await w(350);const h=list.find(x=>/f=low/.test(x[0]));await p.click('#view .stats a[href="'+h[0]+'"]');await w(900);s=await S();ok(s.rows===h[1],'KPI 월별 평가를 보다가 홈에서 감점 '+h[1]+' → 줄 '+s.rows+' '+s.fine)}
/* 원자재 대시보드의 KPI 칸 모두 */
const mats=[...new Set((await DB(p,'mat')).rows.map(r=>r.name))];let nk=0;
for(const m of mats){await p.evaluate(m=>location.hash='#/home?mat='+encodeURIComponent(m),m);await w(300);const a=await p.evaluate(()=>{const x=[...document.querySelectorAll('#view .tiles a')].find(a=>/KPI B등급/.test(a.textContent));return x&&[x.getAttribute('href'),x.textContent]});if(!a){console.log('    ',m,'KPI 칸 없음/누를 수 없음');continue}nk++;
 await p.evaluate(()=>[...document.querySelectorAll('#view .tiles a')].find(a=>/KPI B등급/.test(a.textContent)).click());await w(650);const s=await S(),nb=+/f=b/.test(a[0]),want=nb?+/(\d+)건(?:공장별 )?평가/.exec(a[1])?.[1]:+/평가 (\d+)건/.exec(a[1])?.[1];ok(s.rows===want&&s.chip==='원자재 '+m,m+': 홈 "'+a[1].replace(/^.*?월/,'')+'" → 줄 '+s.rows+' · '+s.chip)}
/* 조건을 지운 뒤 포털째 새로 고침 */
await p.evaluate(()=>location.hash='#/home');await w(300);await p.evaluate(()=>location.hash='#/app/kpi/score?ym=2026-12&f=all&mat=PGMEA');await w(800);console.log('    포털 주소',p.url().split('#')[1]);await frame(p,'kpi').click('.fchip');await w(300);console.log('    지운 뒤 포털 주소',p.url().split('#')[1]);await p.reload();await w(1500);const s=await S();ok(!s.chip,'조건을 지우고 포털째 새로 고쳐도 다시 걸리지 않음 '+s.chip+' '+p.url().split('#')[1]);
ok(!errs.length,'오류 '+errs);await b.close();console.log('--- '+n+'개 중 실패 '+bad)})().catch(e=>{console.log('ERR',e);process.exit(1)});
