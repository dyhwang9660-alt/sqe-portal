/* 진짜 포털 전체 백업 파일 → KPI에서 복원 (자료가 다른 새 브라우저, 포털 안·밖) */
const {chromium,start,frame,DB}=require('@WORK@/p2/s/aud/kit.js');const fs=require('fs'),D=__dirname+'/';
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
(async()=>{const b=await chromium.launch();const errs=[];const hook=p=>{p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())})};
let p=await start(b,'SQE_portal.html#/app/kpi/score',{vp:{width:1440,height:900},t:1500});hook(p);let f=frame(p,'kpi');
/* 적자마자 띠의 백업 받기: 방금 적은 것까지 */
const vid=await f.evaluate(()=>document.querySelector('#view tr[data-row]').dataset.v);await f.click('tr[data-v="'+vid+'"] [data-k="rate"]');await p.keyboard.press('Control+A');await p.keyboard.type('4.4');
const [dl]=await Promise.all([p.waitForEvent('download'),f.click('#notice button')]);await dl.saveAs(D+'real_all.json');const all=JSON.parse(fs.readFileSync(D+'real_all.json'));ok(all.sqe==='all'&&Object.keys(all.data).join()==='mat,rm,audit,kpi'&&all.data.kpi.rec['2026-12'][vid].rate===4.4,'띠에서 받은 전체 백업 '+dl.suggestedFilename()+' · 방금 적은 4.4도 들어감');
await p.waitForTimeout(500);ok((await f.textContent('#notice'))==='','받고 나면 띠가 사라짐');
const want=JSON.stringify(all.data.kpi.rec);await p.close();
for(const [u,T] of [['SQE_portal.html#/app/kpi/data','포털 안'],['pages/kpi.html#/data','포털 밖']]){
 /* 조금 다른 자료를 가진 브라우저 */
 p=await start(b,u,{vp:{width:1440,height:900},t:1500});hook(p);const inP=/portal/.test(u);await p.evaluate(()=>{const d=JSON.parse(localStorage['sqe-kpi-v1']);delete d.rec['2026-12'];delete d.rec['2026-11'];localStorage['sqe-kpi-v1']=JSON.stringify(d)});await p.reload();await p.waitForTimeout(1400);f=inP?frame(p,'kpi'):p.mainFrame();
 if(inP&&!/data/.test(await f.evaluate(()=>location.hash))){await p.evaluate(()=>location.hash='#/app/kpi/data');await p.waitForTimeout(700)}
 const m0=await DB(p,'mat'),a0=JSON.stringify(await DB(p,'audit')),r0=JSON.stringify(await DB(p,'rm'));
 await f.setInputFiles('#restoreFile',D+'real_all.json');await p.waitForTimeout(400);const t=await f.textContent('.modal .md-b');await f.click('#ok');await p.waitForTimeout(700);let k=await DB(p,'kpi');
 ok(JSON.stringify(k.rec)===want&&k.vendors.length===all.data.kpi.vendors.length,T+': 달마다 적은 것이 그대로 복원 · '+t.slice(0,60));ok(JSON.stringify(k.rules)===JSON.stringify(all.data.kpi.rules)&&JSON.stringify(k.vendors.map(v=>[v.name,v.from,v.to]).sort())===JSON.stringify(all.data.kpi.vendors.map(v=>[v.name,v.from,v.to]).sort()),T+': 기준·평가 기간도');
 const m1=await DB(p,'mat');ok(m1.rows.length===m0.rows.length&&JSON.stringify(await DB(p,'audit'))===a0&&JSON.stringify(await DB(p,'rm'))===r0,T+': 다른 화면의 자료는 그대로');
 await f.click('#toast [data-act="undo"]');await p.waitForTimeout(500);k=await DB(p,'kpi');ok(!k.rec['2026-12']&&!k.rec['2026-11'],T+': 되돌리기 → 앞의 자료로');
 /* KPI 없이 받은 전체 백업 */
 fs.writeFileSync(D+'real_nokpi.json',JSON.stringify({...all,data:{...all.data,kpi:null}}));await f.setInputFiles('#restoreFile',D+'real_nokpi.json');await p.waitForTimeout(400);ok(/이 백업에는 협력사 KPI 자료가 없어요/.test(await f.textContent('#toast')),T+': '+await f.textContent('#toast span'));await p.close()}
ok(!errs.length,'오류 '+errs);await b.close();console.log('--- '+n+'개 중 실패 '+bad)})().catch(e=>{console.log('ERR',e);process.exit(1)});
