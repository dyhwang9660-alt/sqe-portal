/* 12·13번 */
const K=require('../../aud/kit.js'),fs=require('fs');let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(c||x===undefined?'':' → '+JSON.stringify(x)))};
(async()=>{const b=await K.chromium.launch();const errs=[];
const p=await K.start(b,'pages/audit.html#/audits',{vp:{width:1440,height:900},t:900});p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
const w=t=>p.waitForTimeout(t||250),A=()=>K.DB(p,'audit'),go=async h=>{await p.goto('about:blank');await p.goto('http://m.test/pages/audit.html#/'+h);await w(600)},T=s=>p.locator(s).innerText();
// 상세의 지적 상태
await p.locator('[data-audit="a0"]').first().click();await w(500);
const s0=await p.evaluate(()=>[...document.querySelectorAll('.drawer [data-fst]')].map(s=>[s.tagName,s.value,getComputedStyle(s).height]));ok(s0.length===2&&s0[0][1]==='개선 중'&&s0[1][1]==='완료'&&s0[0][2]===s0[1][2],'두 상태가 같은 모양의 고르기 칸',s0);
ok(await p.locator('.drawer .tag.due').count()===1&&/기한 지남/.test(await T('.drawer .tag.due'))&&await p.evaluate(()=>getComputedStyle(document.querySelector('.drawer .tag.due')).backgroundColor)==='rgb(20, 20, 22)','기한 지남이 검게');
await p.screenshot({path:__dirname+'/a3_dr.png'});
await p.selectOption('.drawer [data-fst="0"]','완료');await w(400);ok((await A()).audits[0].findings[0].status==='완료'&&await p.locator('.drawer .tag.due').count()===0&&await p.locator('.drawer').count()===1,'고르면 바로 저장, 창은 그대로');ok(/1번 지적사항을 ‘완료’ 상태로 바꿨어요/.test(await T('#toast')),'알림',await T('#toast'));
await p.selectOption('.drawer [data-fst="0"]','개선 중');await w(300);
const st1=await T('.stats');await p.evaluate(()=>{const s=document.querySelector('.drawer [data-fst="0"]');s.dataset.x=1});
// 지우기 글
await p.locator('[data-act="del-audit"]').click();await w(300);const t1=await T('.modal .md-b');ok(/지적사항 2건도 함께 지워지고, 되돌릴 수 없어요/.test(t1),'AUDIT 지우기 글',t1);ok(await p.evaluate(()=>!!document.activeElement.closest('.modal')),'확인 창도 초점이 안에');await p.screenshot({path:__dirname+'/a3_del.png'});await p.keyboard.press('Escape');await w(200);ok(await p.locator('.drawer').count()===1&&(await A()).audits.length===9,'취소하면 그대로');await p.keyboard.press('Escape');await w(400);
await go('plan/list');await p.locator('[data-plan="p2"] .sup-nm').click();await w();await p.locator('#pDel').click();await w();ok(/되돌릴 수 없어요/.test(await T('.modal .md-b')),'일정 지우기 글',await T('.modal .md-b'));await p.keyboard.press('Escape');
// 현황판
await go('dash');const du=await p.evaluate(()=>[...document.querySelectorAll('.board .tag.due')].map(e=>e.innerText));ok(du.length===2&&du.every(x=>x==='기한 지남'),'현황판 기한 지남',du);ok(!/\d{4}-\d\d-\d\d/.test(await T('#view')),'현황판 날짜는 점으로');
// 화면마다 하이픈 날짜·~니다 말투·CHEMICAL이 없는지
for(const r of ['audits','plan','plan/list','plan/year','materials','library','sheets','dash','data','supplier/s0','supplier/s2','config/form','config/list','config/excel','config/dash']){await go(r);const t=await p.evaluate(()=>{const q=[document.body.innerText];document.querySelectorAll('[title],[placeholder],[aria-label]').forEach(e=>q.push(e.title,e.placeholder||'',e.getAttribute('aria-label')||''));return q.join('\n')});const h=[...t.matchAll(/.{0,14}\d{4}-\d\d-\d\d/g)].map(x=>x[0]),c=[...t.matchAll(/.{0,20}니다/g)].map(x=>x[0]);const ex=r==='config/excel'||r==='config/form';ok((ex||!h.length)&&!/CHEMICAL/.test(t)&&!c.length,'글 살피기 '+r,[h.slice(0,3),c.slice(0,3),/CHEMICAL/.test(t)])}
// 찾은 것이 없을 때
await go('audits');await p.fill('[data-f="q"]','없는글자');await w(500);await p.locator('.empty [data-act="reset-f"]').click();await w(300);ok(await p.locator('table.list tbody tr').count()===9,'조건 지우기');
await p.fill('[data-f="q"]','라온포일');await w(500);ok(await p.locator('table.list tbody tr').count()===1,'협력사로 찾기');await p.locator('[data-act="reset-f"]').first().click();await w(200);
await p.locator('[data-f="q"]').focus();await p.keyboard.press('Tab');const oc=await p.evaluate(()=>{const e=document.activeElement.closest('.fsel');return e?getComputedStyle(e).outlineStyle+getComputedStyle(e).outlineWidth:''});ok(oc==='solid2px','조건 칸 초점 테두리',oc);
// 백업·복원
ok(/백업 받기/.test(await T('#notice'))&&!/백업 받기/.test(await (async()=>{await go('data');return T('#notice')})()),'데이터·백업 화면에는 띠가 없음');
ok(!/네 자료를/.test(await T('#view')),'단독이면 포털 안내 없음');
const dl=async()=>{const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#view [data-act="backup"]').click()]);const f=__dirname+'/bk.json';await d.saveAs(f);return f};const bf=await dl();await w(300);ok(/마지막 백업 \d{4}\.\d\d\.\d\d/.test(await T('#view')),'마지막 백업 날',await T('#view'));
const bk=JSON.parse(fs.readFileSync(bf,'utf8')),wr=(nm,o)=>{const f=__dirname+'/'+nm;fs.writeFileSync(f,JSON.stringify(o));return f};
const rs=async f=>{await p.locator('#restoreFile').setInputFiles(f);await w(400)};
await rs(wr('all.json',{sqe:'all',version:1,at:'2026-12-24',data:{mat:{},rm:{},audit:Object.assign({},bk,{audits:bk.audits.slice(0,4)}),kpi:{}}}));ok(/AUDIT 4건/.test(await T('.modal .md-b')),'전체 백업에서 AUDIT만 꺼냄',await T('#toast'));await p.locator('#cfOk').click();await w(500);ok((await A()).audits.length===4&&/복원했어요/.test(await T('#toast')),'복원');
await rs(wr('all0.json',{sqe:'all',version:1,at:'2026-12-24',data:{mat:{}}}));ok(/이 백업에는 AUDIT 자료가 없어요/.test(await T('#toast'))&&!await p.evaluate(()=>document.querySelector('#modal-root').innerHTML),'자료가 없는 전체 백업',await T('#toast'));
await rs(wr('bad.json',{a:1}));ok(/백업 파일이 아니에요/.test(await T('#toast')),'다른 파일');
await rs(bf);await p.locator('#cfOk').click();await w(500);ok((await A()).audits.length===9,'이 화면 백업으로 복원');await rs(bf);ok(/AUDIT 9건/.test(await T('.modal .md-b')),'같은 파일을 다시 골라도 읽음');await p.keyboard.press('Escape');
// 예전 백업(정기 시험에 쓰는 옛 자료)
await rs('@WORK@/p2/s/w/audit/old.json');const ot=await T('.modal .md-b').catch(()=>'');const on=(/AUDIT (\d+)건/.exec(ot)||[])[1];await p.locator('#cfOk').click();await w(500);ok(+on>0&&(await A()).audits.length===+on,'옛 자료 복원',[ot,(await A()).audits.length]);
for(const r of ['audits','materials','dash','plan/year']){await go(r);ok((await T('#view')).length>50,'옛 자료로 '+r)}
// 전체 백업 날이 바뀌면 띠가 다시 그려짐
await go('audits');await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('sqe-audit-v1'));s.lastBackup='2026-12-01';localStorage.setItem('sqe-audit-v1',JSON.stringify(s));localStorage.removeItem('sqe-backup-all')});await go('audits');const n1=await T('#notice');const q=await p.context().newPage();await q.route('http://m.test/**',r=>r.fulfill({body:'<i>',contentType:'text/html'}));await q.goto('http://m.test/x.html');await q.evaluate(()=>localStorage.setItem('sqe-backup-all',new Date().toISOString().slice(0,10)));await w(400);const n2=await T('#notice');ok(/마지막 백업 후 \d+일이 지났어요/.test(n1)&&!n2.trim(),'전체 백업을 받으면 띠가 사라짐',[n1,n2]);
console.log(`-- ${n-bad}/${n} 오류 ${errs.length}`,errs.slice(0,3));await b.close()})();
