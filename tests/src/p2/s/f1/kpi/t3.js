/* 백업·복원·안내 띠·제목·이름 */
process.env.LC_ALL='C.UTF-8';      /* 한글 파일 이름을 받으려면 */
const {chromium,start,frame,DB}=require('@WORK@/p2/s/aud/kit.js');const fs=require('fs'),D=__dirname+'/';
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
(async()=>{const b=await chromium.launch();const errs=[];const hook=p=>{p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())})};
const day=k=>{const d=new Date();d.setDate(d.getDate()-k);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
{ /* 포털 안 */
const p=await start(b,'SQE_portal.html#/app/kpi/score',{t:1500});hook(p);let f=frame(p,'kpi');
await p.evaluate(()=>{window.__m=[];addEventListener('message',e=>{if(e.data&&e.data.sqe)__m.push(e.data.sqe)},true)});
ok(/아직 백업 파일을 받은 적이 없어요/.test(await f.textContent('#notice')),'띠: 받은 적 없음');
const down=[];p.on('download',d=>down.push(d.suggestedFilename()));await f.click('#notice button');await p.waitForTimeout(700);
ok((await p.evaluate(()=>__m)).filter(x=>x==='backup').length===1,'띠의 단추 → 포털에 전체 백업을 맡김');ok(!down.some(x=>/협력사KPI/.test(x)),'KPI만 담긴 파일은 받지 않음 (받은 파일: '+(down.join(',')||'없음')+')');const kp0=await DB(p,'kpi');ok(!kp0.lastBackup,'KPI에서 따로 받은 날로는 적지 않음');
/* 포털이 받은 날을 적으면 띠가 사라짐 */
await p.evaluate(d=>localStorage.setItem('sqe-backup-all',d),day(9));await p.waitForTimeout(300);ok(/마지막 백업 후 9일이 지났어요/.test(await f.textContent('#notice')),'다른 곳에서 전체 백업한 날이 바뀌면 띠도: '+(await f.textContent('#notice')).slice(0,30));
await p.evaluate(d=>localStorage.setItem('sqe-backup-all',d),day(0));await p.waitForTimeout(300);ok((await f.textContent('#notice'))==='','오늘 받았으면 띠가 없음');
await p.evaluate(()=>location.hash='#/app/kpi/data');await p.waitForTimeout(900);const t=await f.textContent('#view');ok((await f.textContent('#bar h1'))==='협력사 KPI데이터·백업'&&await f.getAttribute('#bar h1 a','href')==='#/score','제목: 협력사 KPI > 데이터·백업');
ok(t.includes("네 자료를 한 번에 받으려면 왼쪽 아래 '백업 받기'를 눌러요")&&!/따로 백업해요/.test(t),'포털 안: 한 번에 받는 법');ok(t.includes('마지막 백업 '+day(0).replace(/-/g,'.')),'마지막 백업 날짜 모양 '+(/마지막 백업 [\d.]+/.exec(t)||[])[0]);ok(t.includes('제조사 8곳, 6달치'),'업체 이름으로 셈: '+(/제조사 \d+곳, \d+달치/.exec(t)||[])[0]);
ok((await f.$$eval('#view .btn',l=>l.map(x=>x.textContent).join())) ==='백업 받기,백업에서 복원','단추 이름');await p.screenshot({path:D+'data1.png'});
/* 여기서 받으면 KPI만 */
await p.evaluate(d=>localStorage.setItem('sqe-backup-all',d),day(3));await p.waitForTimeout(300);ok((await f.textContent('#view')).includes(day(3).replace(/-/g,'.')),'데이터 화면도 받은 날을 새로 그림');
const [dl]=await Promise.all([p.waitForEvent('download'),f.click('[data-act="backup"]')]);const own=D+'own.json';await dl.saveAs(own);ok(/협력사KPI_백업/.test(dl.suggestedFilename())&&JSON.parse(fs.readFileSync(own)).vendors.length===17,'데이터 화면의 단추는 KPI 것만 '+dl.suggestedFilename());ok((await f.textContent('#view')).includes(day(0).replace(/-/g,'.')),'둘 중 늦은 날로');
/* 전체 백업에서 복원 */
const all={sqe:'all',version:1,at:'2026-12-24 10:30',data:{mat:await DB(p,'mat'),rm:await DB(p,'rm'),audit:await DB(p,'audit'),kpi:JSON.parse(fs.readFileSync(own))}};const w=(nm,o)=>{fs.writeFileSync(D+nm,typeof o==='string'?o:JSON.stringify(o));return D+nm};
await p.evaluate(()=>{const d=JSON.parse(localStorage['sqe-kpi-v1']);delete d.rec['2026-12'];localStorage['sqe-kpi-v1']=JSON.stringify(d)});await f.evaluate(()=>location.reload());await p.waitForTimeout(1000);f=frame(p,'kpi');ok(!(await DB(p,'kpi')).rec['2026-12'],'(준비) 12월 기록을 지움');
await f.setInputFiles('#restoreFile',w('all.json',all));await p.waitForTimeout(500);const m=await f.textContent('.modal');ok(/제조사 8곳, 6달치 평가/.test(m),'전체 백업에서 KPI만 꺼냄: '+(/\(제조사[^)]*\)/.exec(m)||[])[0]);ok(await f.evaluate(()=>document.querySelector('.modal').contains(document.activeElement)),'창에 초점');for(let i=0;i<7;i++)await p.keyboard.press('Tab');ok(await f.evaluate(()=>document.querySelector('.modal').contains(document.activeElement)),'Tab이 창 안에서만');
await f.click('#ok');await p.waitForTimeout(600);let k=await DB(p,'kpi');ok(Object.keys(k.rec['2026-12']||{}).length===Object.keys(all.data.kpi.rec['2026-12']).length&&k.vendors.length===17,'복원됨: 12월 '+Object.keys(k.rec['2026-12']||{}).length+'건');
const before=JSON.stringify((await DB(p,'kpi')).rec);
const toast=async o=>{await f.setInputFiles('#restoreFile',w('x.json',o));await p.waitForTimeout(400);return [await f.textContent('#toast'),await f.evaluate(()=>!document.querySelector('.modal'))]};
let r=await toast({...all,data:{...all.data,kpi:null}});ok(/이 백업에는 협력사 KPI 자료가 없어요/.test(r[0])&&r[1],'KPI가 없는 전체 백업: '+r[0]);r=await toast({sqe:'all',version:1});ok(r[1],'내용이 없는 전체 백업: '+r[0]);r=await toast(all.data.mat);ok(/협력사 KPI 백업 파일이 아니에요/.test(r[0])&&r[1],'다른 화면의 백업: '+r[0]);r=await toast('깨진 글');ok(/협력사 KPI 백업 파일이 아니에요/.test(r[0]),'깨진 파일: '+r[0]);ok(JSON.stringify((await DB(p,'kpi')).rec)===before,'잘못된 파일로는 자료가 바뀌지 않음');
/* 예전 백업 (cfg의 옛 이름, 지은 이름) */
const old=JSON.parse(fs.readFileSync(own));old.cfg.fields.find(x=>x.key==='cat').label='원자재 분류';await f.setInputFiles('#restoreFile',w('old.json',old));await p.waitForTimeout(400);await f.click('#ok');await p.waitForTimeout(500);k=await DB(p,'kpi');ok(k.cfg.fields.find(x=>x.key==='cat').label==='원자재 종류','예전 백업의 옛 기본 이름 → 원자재 종류');
old.cfg.fields.find(x=>x.key==='cat').label='재료 구분';await f.setInputFiles('#restoreFile',w('old.json',old));await p.waitForTimeout(400);await f.click('#ok');await p.waitForTimeout(500);k=await DB(p,'kpi');ok(k.cfg.fields.find(x=>x.key==='cat').label==='재료 구분','따로 지은 이름은 그대로');await p.close()}
{ /* 포털 밖 */
const p=await start(b,'pages/kpi.html#/score',{t:1200});hook(p);const [d]=await Promise.all([p.waitForEvent('download'),p.click('#notice button')]);ok(/협력사KPI_백업/.test(d.suggestedFilename()),'포털 밖: 띠의 단추는 KPI 백업');await p.waitForTimeout(300);ok((await p.textContent('#notice'))==='','받으면 띠가 사라짐');await p.goto('http://m.test/pages/kpi.html#/data');await p.waitForTimeout(700);const t=await p.textContent('#view');ok(!/왼쪽 아래/.test(t)&&/따로 백업해요/.test(t),'포털 밖에는 왼쪽 아래 안내가 없음');ok((await p.textContent('#notice'))==='','데이터 화면에는 띠가 없음');
const g=await p.evaluate(()=>document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g,''));ok(!/원자재 분류|업체 코드/.test(g),'화면에 옛 낱말 없음');await p.close()}
ok(!errs.length,'콘솔 오류 '+JSON.stringify(errs));await b.close();console.log('--- '+n+'개 중 실패 '+bad)})().catch(e=>{console.log('ERR',e);process.exit(1)});
