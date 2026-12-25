// 전체 백업: 받기 · 되돌리기
const fs=require('fs');const {K,ok,run,go,anims,D}=require('./k.js');const part=process.argv[2];
const KEYS={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
const all=p=>p.evaluate(k=>{const o={};for(const x in k)o[x]=localStorage.getItem(k[x]);return o},KEYS);
const toast=async p=>{await p.waitForTimeout(120);return p.textContent('#toast')};
const put=(p,o,name='b.json')=>p.setInputFiles('#bkFile',{name,mimeType:'application/json',buffer:Buffer.from(typeof o==='string'?o:JSON.stringify(o))});
async function take(p,sel='.modal [data-bk=take]'){const [d]=await Promise.all([p.waitForEvent('download'),p.click(sel)]);return {name:d.suggestedFilename(),b:JSON.parse(fs.readFileSync(await d.path(),'utf8'))}}
const cnt=o=>({mat:JSON.parse(o.mat).rows.length,rm:JSON.parse(o.rm).issues.length,audit:JSON.parse(o.audit).audits.length,kpi:Object.keys(JSON.parse(o.kpi).rec).length});
// 네 자료를 조금씩 바꾼다
const mess=p=>p.evaluate(k=>{const g=x=>JSON.parse(localStorage.getItem(k[x])),s=(x,d)=>localStorage.setItem(k[x],JSON.stringify(d));let d=g('rm');d.issues=d.issues.slice(3);s('rm',d);d=g('audit');d.audits=d.audits.slice(2);s('audit',d);d=g('kpi');delete d.rec[Object.keys(d.rec)[0]];s('kpi',d);d=g('mat');d.rows=d.rows.slice(0,-2);s('mat',d);refresh()},KEYS);
run(async b=>{
if(!part||part==='take'){const p=await K.start(b,'SQE_portal.html#/home',{vp:{width:1440,height:900}});const w=await all(p);await p.click('#btnBk');await p.waitForTimeout(350);
ok(await p.evaluate(()=>document.activeElement.getAttribute('data-bk'))==='take','열면 백업 받기로 초점');const t=await take(p);ok(/^동욱용포털_전체백업_\d{4}-\d\d-\d\d\.json$/.test(t.name),t.name);ok(t.b.sqe==='all'&&t.b.version===1&&/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(t.b.at),'모양 '+t.b.at);
for(const k in KEYS)ok(JSON.stringify(t.b.data[k])===JSON.stringify(JSON.parse(w[k])),k+' 그대로 담김');ok(!t.b.broken,'깨진 것 없음');console.log(await toast(p));ok(await p.evaluate(()=>localStorage.getItem(MD.ALL)===today()),'MD.ALL에 오늘');ok(await p.textContent('#saved')==='자동 저장 · 백업 오늘',await p.textContent('#saved'));ok((await p.$$eval('.bkv td:last-child small',a=>a.map(e=>e.textContent).join()))==='오늘,오늘,오늘,오늘','창의 마지막 백업도 오늘');await p.screenshot({path:D+'bk2.png'});fs.writeFileSync(D+'all.json',JSON.stringify(t.b));
await p.keyboard.press('Escape');await p.waitForTimeout(300);
// 며칠 전
await p.evaluate(()=>{const d=new Date();d.setDate(d.getDate()-12);localStorage.setItem(MD.ALL,d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()));refresh()});ok(await p.textContent('#saved')==='자동 저장 · 백업 12일 전',await p.textContent('#saved'));
await p.evaluate(()=>{localStorage.removeItem(MD.ALL);const d=MD.read();d.lastBackup=today();MD.write?MD.write(d):0;localStorage.setItem(MD.KEY,JSON.stringify(d));refresh()});ok(/한 적 없음/.test(await p.textContent('#saved')),'하나만 받으면 여전히 한 적 없음 '+await p.textContent('#saved'));
// 기능 화면의 메시지
await go(p,'#/app/audit',1300);const [d2]=await Promise.all([p.waitForEvent('download'),K.frame(p,'audit').evaluate(()=>parent.postMessage({sqe:'backup'},'*'))]);ok(/전체백업/.test(d2.suggestedFilename()),'메시지로 받음');ok(/받았어요/.test(await toast(p))&&await p.evaluate(()=>document.getElementById('toast').classList.contains('show')),'알림 '+await toast(p));await p.screenshot({path:D+'bk_toast.png'});}
if(!part||part==='back'){const p=await K.start(b,'SQE_portal.html#/app/kpi',{vp:{width:1440,height:900}});const f=JSON.parse(fs.readFileSync(D+'all.json'));await go(p,'#/app/rm',2500);await go(p,'#/app/audit',1200);await go(p,'#/app/mat',1200);await go(p,'#/app/kpi',800);const n0=cnt(await all(p));await mess(p);await p.waitForTimeout(1500);const n1=cnt(await all(p));console.log(JSON.stringify([n0,n1]));
await p.click('#btnBk');await p.waitForTimeout(300);await put(p,f);await p.waitForTimeout(250);ok(await p.textContent('#bkT')==='백업에서 복원','비교 화면');console.log((await p.innerText('.md-b')).replace(/\s+/g,' '));await p.screenshot({path:D+'bk3.png'});ok(await p.evaluate(()=>document.activeElement.getAttribute('data-bk'))==='back','초점은 취소');
await p.click('[data-bk=back]');await p.waitForTimeout(200);ok(await p.textContent('#bkT')==='백업'&&JSON.stringify(cnt(await all(p)))===JSON.stringify(n1),'취소하면 그대로');await put(p,f);await p.waitForTimeout(200);
// KPI 화면에 아직 저장되지 않은 것을 남긴 채로 (밀린 저장 400ms)
await K.frame(p,'kpi').evaluate(()=>{if(typeof save==='function'){try{DB.vendors[0].name=DB.vendors[0].name}catch(e){}save()}});
await Promise.all([p.waitForNavigation(),p.click('[data-bk=apply]')]);await p.waitForTimeout(2500);const w=await all(p);for(const k in KEYS){const a=JSON.parse(w[k]),x=f.data[k];if(k==='mat')delete a.n,delete x.n;ok(JSON.stringify(a)===JSON.stringify(x)||cnt(w)[k]===n0[k],k+' 돌아옴 '+(JSON.stringify(a)===JSON.stringify(x)?'똑같음':'건수 같음(다시 맞춤)'))}
console.log(JSON.stringify(cnt(w)),await p.evaluate(()=>location.hash));ok(!!K.frame(p,'kpi'),'보던 화면으로');await go(p,'#/app/rm',2500);await go(p,'#/app/audit',1300);await go(p,'#/app/mat',1300);await go(p,'#/home',800);ok(JSON.stringify(cnt(await all(p)))===JSON.stringify(n0),'화면을 다 열어도 그대로 '+JSON.stringify(cnt(await all(p))));ok(/오늘|전/.test(await p.textContent('#saved')),await p.textContent('#saved'))}
if(!part||part==='say'){const p=await K.start(b,'SQE_portal.html#/home',{vp:{width:1440,height:900}});const f=JSON.parse(fs.readFileSync(D+'all.json'));await p.click('#btnBk');await put(p,f);await p.waitForTimeout(200);await Promise.all([p.waitForNavigation(),p.click('[data-bk=apply]')]);await p.waitForTimeout(400);ok(/복원했어요/.test(await toast(p)),'새로 뜬 뒤 알림 '+await toast(p));await p.reload();await p.waitForTimeout(600);ok(await p.textContent('#toast')==='','다시 새로고침하면 알림 없음');}
})
