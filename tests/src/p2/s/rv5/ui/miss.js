// 저장 공간이 가득 차 지우지 못한 줄을 그 뒤에 고치면, 나중에 고친 것이 백업에 들어가고 알림이 사실과 같은지. node miss.js [가 나 다 …]
const K=require('./k.js'),{ok}=K;
const J=JSON.stringify,only=process.argv.slice(2);
const T={
/* 지우기 실패 → 같은 줄을 고침 */
async 가(cx){const {p,f}=await open(cx),l=await line(p,f);await del(f,l);await K.matRow(f,l[0],{memo:'지우려다 고친 줄'});
 ok((await K.t(f)).some(t=>/저장하지 못했어요/.test(t)),'가 고친 것도 저장하지 못함');let b=await one(p,f);ok(l.every(i=>row(b.d,i)&&row(b.d,i).memo==='지우려다 고친 줄'),'가 백업에 고친 줄이 있음',l.map(i=>(row(b.d,i)||{}).memo));ok(/저장하지 못한 변경도 들어 있어요/.test(b.t),'가 알림',b.t);ok(!b.d.log.some(o=>o.op==='del'&&l.includes(o.id)),'가 지운 일로 적지 않음');
 b=await all(p);ok(l.every(i=>row(b.d.data.mat,i)&&row(b.d.data.mat,i).memo==='지우려다 고친 줄'),'가 전체 백업에도');ok(/저장하지 못한 기록도 담았어요/.test(b.t),'가 전체 백업 알림',b.t);
 /* 창을 저장하지 않고 닫으면 고친 것은 버리고, 지우려던 것만 남는다 */
 await K.matClose(f);if(await f.locator('#drop').count())await f.click('#drop');await f.waitForTimeout(300);ok(!await f.locator('#drawer-root [data-act="save-row"]').count(),'가 창이 닫힘');b=await one(p,f);ok(!l.some(i=>row(b.d,i))&&/들어 있어요/.test(b.t),'가 창을 닫으면 지운 채로',b.t)},
/* 지우기 → 거래 종료 → 다시 지우기: 마지막에 한 일이 이긴다 */
async 나(cx){const {p,f}=await open(cx),l=await line(p,f);await del(f,l);await end(f,l);let b=await one(p,f);ok(l.every(i=>row(b.d,i)&&row(b.d,i).off)&&/변경도 들어 있어요/.test(b.t),'나 지우려다 거래 종료로 바꾼 줄',[l.map(i=>(row(b.d,i)||{}).off),b.t]);
 await del(f,l);b=await one(p,f);ok(!l.some(i=>row(b.d,i))&&/변경도 들어 있어요/.test(b.t),'나 다시 지우면 지운 채로',b.t);
 /* 자리가 나면 다음에 저장한 것만 들어가고, 못 한 것은 그대로 알린다 */
 await p.evaluate(()=>{window.top.__full=0});ok(J((await p.DB('mat')).rows)===J(cx.was),'나 저장된 자료는 그대로')},
/* 다른 줄을 고친 것이 지우기를 물리지 않는다: 담당자는 같은 공급사의 줄에 함께 적힌다 */
async 다(cx){const {p,f}=await open(cx),l=await line(p,f),s=cx.was.find(r=>r.id===l[0]).supplier,o=cx.was.find(r=>r.supplier===s&&!l.includes(r.id));ok(!!o,'다 같은 공급사의 다른 줄이 있음');await del(f,l);await K.matRow(f,o.id,{contact:'새 담당'});const b=await one(p,f);ok(!l.some(i=>row(b.d,i))&&row(b.d,o.id).contact==='새 담당'&&/변경도 들어 있어요/.test(b.t),'다 지운 줄은 지운 채, 다른 줄의 담당자만',b.t)},
/* 앞서 못 한 일로 다른 줄에 합쳐진 줄은, 그 뒤에 고친 품목코드를 넣을 자리가 없다. 그러면 들어 있다고 하지 않고, 빠진 것이 있으면 전체 백업도 받은 것으로 치지 않는다 */
async 라(cx){const {p,f}=await open2(cx,[{itemCode:'I-1'},{plant:'',itemCode:'I-2'}],'sqe-mat-v1');const day=()=>p.evaluate(()=>localStorage.getItem(MD.ALL)),d0=await day();
 await K.hash(f,'#/list');await f.locator('select[data-pf="zz1"]').first().selectOption('A공장');await f.waitForTimeout(300);await fail(f,'라 공장 적기');
 let b=await one(p,f);ok(!row(b.d,'zz1')&&!!row(b.d,'zz0')&&/변경도 들어 있어요/.test(b.t),'라 한 줄로 합쳐짐',b.t);ok(/백업 파일에는 들어가니/.test(await K.band(f)),'라 아직은 들어간다는 띠',await K.band(f));
 await K.hash(f,'#/list?row=zz1');await f.waitForSelector('#drawer-root [data-act="save-row"]');await f.fill('#drawer-root [data-v="itemCode"][data-p="zz1"]','I-9');await f.click('#drawer-root [data-act="save-row"]');await f.waitForTimeout(300);await fail(f,'라 품목코드');
 b=await one(p,f);ok(!J(b.d.rows).includes('I-9')&&/넣지 못한 것이 있어요/.test(b.t)&&!/들어 있어요/.test(b.t),'라 넣지 못한 것이 있다고 알림',b.t);ok(/백업 파일에도 넣지 못한 것이 있으니 다시 고쳐 주세요/.test(await K.band(f)),'라 띠도 사실대로',await K.band(f));
 b=await all(p);ok(/원자재 raw data에서 저장하지 못한 변경 가운데 넣지 못한 것이 있어요/.test(b.t)&&!/담았어요/.test(b.t),'라 전체 백업도',b.t);ok(await day()===d0,'라 빠진 것이 있으면 받은 날을 적지 않음',[d0,await day()]);
 await K.matClose(f);if(await f.locator('#drop').count())await f.click('#drop');await K.hash(f,'#/data');await f.waitForTimeout(200);const z=await f.innerText('#view');ok(/백업 파일에는 들어가요/.test(z)&&!/넣지 못한/.test(z),'라 고치던 창을 닫으면 빠진 것이 없다고',z.slice(0,300));b=await one(p,f);ok(/변경도 들어 있어요/.test(b.t),'라 닫은 뒤의 백업',b.t)},
/* 같은 엑셀을 두 번 넣으려다 못 하면 줄은 한 번만 들어가고, 빠진 것이 있다고 하지 않는다 */
async 마(cx){const {p,f}=await open(cx);await f.click('[data-act="import"]');await f.setInputFiles('#imFile',{name:'a.csv',mimeType:'text/csv',buffer:Buffer.from('공급사,원자재명,원자재 종류,공장,비고\n새로운상사,엑셀 원료,용제,A공장,하나\n새로운상사,엑셀 원료,용제,B공장,둘\n')});
 for(let i=0;i<2;i++){await f.locator('[data-act="im-go"]').click();await f.waitForTimeout(400);if(await f.locator('#modal-root #ok').count())await f.click('#modal-root #ok');await f.waitForTimeout(200);ok(/저장하지 못했어요/.test((await K.t(f)).join()),'마 엑셀 등록을 저장하지 못함 '+(i+1))}
 const b=await one(p,f),l=b.d.rows.filter(r=>r.name==='엑셀 원료');ok(J(l.map(r=>r.plant+r.memo).sort())===J(['A공장하나','B공장둘']),'마 백업에 두 줄',l);ok(/변경도 들어 있어요/.test(b.t),'마 알림',b.t)},
/* 지우지 못한 줄을 다른 줄과 함께 골라 거래 종료: 둘 다 들어 있다 */
async 바(cx){const {p,f}=await open2(cx,[{},{name:'다른 원료',supplier:'딴상사'}]);await sel(f,['zz0']);await bulk(f,'del');await okm(f);await fail(f,'바 지우기');await sel(f,['zz0','zz1']);await bulk(f,'off');await fail(f,'바 거래 종료');const b=await one(p,f);ok(['zz0','zz1'].every(i=>row(b.d,i)&&row(b.d,i).off)&&/변경도 들어 있어요/.test(b.t),'바 두 줄 모두 거래 종료',b.t)},
/* 기록이 있는 A공장은 두고 B공장만 지우려다, 같은 창에서 비고를 고침: 두 공장 모두 고친 비고로 있다 */
async 사(cx){const {p,f}=await open2(cx,[{},{plant:'B공장'}],true,()=>{const k='rm-issue-manager-v2',d=JSON.parse(localStorage.getItem(k));d.materials.push({id:'mtz',category:'용제',name:'시험 원료',suppliers:[{name:'새상사',code:''}],memo:''});d.issues.push(Object.assign({},d.issues[0],{id:'izz',no:'RM-2026-900',materialId:'mtz',supplier:'새상사',plant:'A공장'}));localStorage.setItem(k,JSON.stringify(d))});
 await K.hash(f,'#/list?row=zz0');await f.waitForSelector('#drawer-root [data-act="del-row"]');await f.click('#drawer-root [data-act="del-row"]');ok(/B공장에는 기록이 없어서/.test(await f.innerText('#modal-root')),'사 B공장만 지우는 창');await okm(f);await fail(f,'사 B공장 지우기');await K.matRow(f,'zz0',{memo:'고친 비고'});await fail(f,'사 비고');const b=await one(p,f);ok(['zz0','zz1'].every(i=>row(b.d,i)&&row(b.d,i).memo==='고친 비고')&&/변경도 들어 있어요/.test(b.t),'사 두 공장에 고친 비고',b.t)},
/* 지우지 못한 줄을 골라 종류를 바꾸면 그 줄이 있고, 엑셀로 고쳐도 있다 */
async 아(cx){const {p,f}=await open2(cx,[{},{supplier:'딴상사'}]);await sel(f,['zz0']);await bulk(f,'del');await okm(f);await fail(f,'아 지우기');await sel(f,['zz0']);await cat(f,'첨가제');await fail(f,'아 종류');let b=await one(p,f);ok(row(b.d,'zz0')&&row(b.d,'zz0').category==='첨가제'&&row(b.d,'zz1').category==='첨가제'&&/변경도 들어 있어요/.test(b.t),'아 고른 줄이 고친 종류로 있음',b.t);
 await sel(f,['zz0']);await bulk(f,'del');await okm(f);await fail(f,'아 다시 지우기');b=await one(p,f);ok(!row(b.d,'zz0'),'아 다시 지우면 지운 채');await csv(f,'공급사,원자재명,원자재 종류,공장,비고\n새상사,시험 원료,용제,A공장,엑셀 비고\n');await go(f);await fail(f,'아 엑셀');b=await one(p,f);ok(row(b.d,'zz0')&&row(b.d,'zz0').memo==='엑셀 비고'&&/변경도 들어 있어요/.test(b.t),'아 엑셀로 고친 줄이 있음',b.t)},
/* 같은 원자재의 다른 공급사 줄만 골라 종류를 두 번 바꾸려 해도, 지우려던 줄은 지운 채 */
async 자(cx){const {p,f}=await open2(cx,[{},{supplier:'딴상사'}]);await sel(f,['zz0']);await bulk(f,'del');await okm(f);await fail(f,'자 지우기');for(const n of [1,2]){await sel(f,['zz1']);await cat(f,'첨가제');await fail(f,'자 종류 '+n);const b=await one(p,f);ok(!row(b.d,'zz0')&&row(b.d,'zz1').category==='첨가제'&&/변경도 들어 있어요/.test(b.t),'자 '+n+'번째 뒤',b.t)}},
/* 같은 회사·공장의 다른 원자재 줄만 골라 KPI 평가를 두 번. 줄의 상태 글을 눌러 연 창(고른 줄 = 그 묶음)도 */
async 차(cx){const {p,f}=await open2(cx,[{},{name:'다른 원료'}]);await sel(f,['zz0']);await bulk(f,'del');await okm(f);await fail(f,'차 지우기');
 for(const n of [1,2]){await sel(f,['zz1']);await bulk(f,'ev');await f.locator('#modal-root [data-en]').first().click();await okm(f);await fail(f,'차 평가 '+n);const b=await one(p,f);ok(!row(b.d,'zz0')&&row(b.d,'zz1').nk&&/변경도 들어 있어요/.test(b.t),'차 '+n+'번째 뒤',b.t)}
 await f.click('[data-b="x"]').catch(()=>{});const e=f.locator('tr:has([data-ck="zz1"]) [data-ev]').first();ok(await e.count()>0,'차 줄의 평가 상태가 단추임');await e.click();await f.waitForSelector('#modal-root [data-en]');await f.locator('#modal-root [data-en]').first().click();await okm(f);await fail(f,'차 줄에서 연 평가');const b=await one(p,f);ok(!row(b.d,'zz0')&&/변경도 들어 있어요/.test(b.t),'차 줄에서 열어도',b.t)},
/* 엑셀로 같은 공급사의 다른 줄에 담당자를 적는 것을 두 번 눌러도 */
async 카(cx){const {p,f}=await open2(cx,[{},{name:'다른 원료'}]);await sel(f,['zz0']);await bulk(f,'del');await okm(f);await fail(f,'카 지우기');await csv(f,'공급사,원자재명,원자재 종류,공장,담당자·연락처\n새상사,다른 원료,용제,A공장,김새로\n');for(const n of [1,2]){await go(f);await fail(f,'카 엑셀 '+n);const b=await one(p,f);ok(!row(b.d,'zz0')&&row(b.d,'zz1').contact==='김새로'&&/변경도 들어 있어요/.test(b.t),'카 '+n+'번째 뒤',b.t)}},
/* 공장 더하기 → 종류 → 공장 더하기 다시: 다 들어 있으니 빠졌다고 하지 않는다 */
async 타(cx){const {p,f}=await open2(cx,[{}]),plant=async()=>{await sel(f,['zz0']);await bulk(f,'plant');await f.locator('#modal-root .pls label',{hasText:'C공장'}).click();await okm(f);if(await f.locator('#modal-root #ok').count())await okm(f);await fail(f,'타 공장 더하기')};await plant();await sel(f,['zz0']);await cat(f,'첨가제');await fail(f,'타 종류');await plant();
 let b=await one(p,f);ok(J(b.d.rows.filter(r=>r.name==='시험 원료').map(r=>r.category+r.plant).sort())===J(['첨가제A공장','첨가제C공장']),'타 두 공장이 새 종류로',b.d.rows.filter(r=>r.name==='시험 원료'));ok(/변경도 들어 있어요/.test(b.t),'타 헛알림 없음',b.t);b=await all(p);ok(/저장하지 못한 기록도 담았어요/.test(b.t)&&!/넣지 못한/.test(b.t),'타 전체 백업도',b.t)},
/* 두 공장을 한 공장으로 바꾸다 못 하면 줄이 하나로 준다. 그 뒤에 고친 것이 남은 줄에 들어 있으면 빠졌다고 하지 않는다 (남은 줄이 이미 그 값이어도) */
async 파(cx){for(const [t,add,fn,has] of [['거래 종료',[{},{plant:'B공장'}],async f=>{await sel(f,['zz0']);await bulk(f,'off')},r=>!!r.off],['종류',[{},{plant:'B공장'}],async f=>{await sel(f,['zz0']);await cat(f,'첨가제')},r=>r.category==='첨가제'],['이미 거래 종료',[{off:'2026-11-01'},{plant:'B공장'}],async f=>{await sel(f,['zz0']);await bulk(f,'off')},r=>!!r.off]]){
 const {p,f}=await open2(cx,add,'sqe-mat-v1');await pls(f,['zz0'],'C공장','set');await fail(f,'파 공장 바꾸기');await fn(f);await fail(f,'파 '+t);let b=await one(p,f),l=mine(b.d);ok(l.length===1&&l[0].plant==='C공장'&&has(l[0])&&/변경도 들어 있어요/.test(b.t),'파 '+t+': 한 줄에 들어 있음',[l,b.t]);ok(/백업 파일에는 들어가니/.test(await K.band(f)),'파 '+t+': 띠',await K.band(f));
 b=await all(p);ok(/저장하지 못한 기록도 담았어요/.test(b.t)&&!/넣지 못한/.test(b.t)&&!!await p.evaluate(()=>localStorage.getItem(MD.ALL)),'파 '+t+': 전체 백업과 받은 날',b.t);await p.close()}
 /* 공장이 빈 줄이 있던 줄과 합쳐진 뒤 */
 const {p,f}=await open2(cx,[{},{plant:''}]);await blank(f,'zz1','A공장');await fail(f,'파 공장 적기');await sel(f,['zz0']);await cat(f,'첨가제');await fail(f,'파 합쳐진 뒤 종류');const b=await one(p,f),l=mine(b.d);ok(l.length===1&&l[0].category==='첨가제'&&/변경도 들어 있어요/.test(b.t),'파 합쳐진 뒤 종류: 들어 있음',[l,b.t])},
/* 지우지 못한 줄을 골라 공장을 더하면 그 줄도 더한 공장도 있다. 목록에서 한 줄, 다른 줄과 함께, 줄 창 */
async 하(cx){for(const [t,add,fn,n] of [['한 줄',[{}],f=>pls(f,['zz0'],'C공장','add'),['A공장','C공장']],['두 줄',[{},{name:'다른 원료'}],f=>pls(f,['zz0','zz1'],'C공장','add'),['A공장','C공장','A공장','C공장']],['줄 창',[{}],async f=>{await K.hash(f,'#/list?row=zz0');await f.waitForSelector('#drawer-root [data-act="save-row"]');await f.locator('#drawer-root label',{hasText:'C공장'}).first().click();await f.click('#drawer-root [data-act="save-row"]');await f.waitForTimeout(300)},['A공장','C공장']]]){
 const {p,f}=await open2(cx,add);await sel(f,['zz0']);await bulk(f,'del');await okm(f);await fail(f,'하 지우기');await fn(f);await fail(f,'하 공장 더하기');const b=await one(p,f),l=mine(b.d).map(r=>r.plant);ok(J(l.sort())===J(n.slice().sort())&&/변경도 들어 있어요/.test(b.t),'하 '+t+': 두 공장 모두 있음',[l,b.t]);await p.close()}},
/* 공장이 빈 줄에 공장을 다시 고르면 나중에 고른 공장. 목록, 줄 창, 이미 줄이 있는 공장, 다른 빈 줄과 함께. 더하기로 한 것은 둘 다 */
async 거(cx){const no={plant:''};for(const [t,add,p1,fn,n] of [['목록',[no],'A공장',f=>blank(f,'zz0','B공장'),['B공장']],['줄 창',[no],'A공장',async f=>{await K.hash(f,'#/list?row=zz0');await f.waitForSelector('#drawer-root [data-act="save-row"]');await f.locator('#drawer-root label',{hasText:'B공장'}).first().click();await f.click('#drawer-root [data-act="save-row"]');await f.waitForTimeout(300)},['B공장']],['있던 공장',[no,{}],'C공장',f=>blank(f,'zz0','A공장'),['A공장']],['두 줄 함께',[no,{plant:'',name:'다른 원료'}],'A공장',f=>pls(f,['zz0','zz1'],'B공장'),['B공장','B공장']],['더하기',[no,{name:'다른 원료'}],'A공장',f=>pls(f,['zz0','zz1'],'B공장','add'),['A공장','A공장','B공장','B공장']]]){
 const {p,f}=await open2(cx,add);await blank(f,'zz0',p1);await fail(f,'거 처음 공장');await fn(f);await fail(f,'거 다시 고르기');const b=await one(p,f),l=mine(b.d).map(r=>r.plant).sort();ok(J(l)===J(n)&&/변경도 들어 있어요/.test(b.t),'거 '+t+': 나중에 고른 공장',[l,b.t]);await p.close()}},
/* 못 한 엑셀을 고쳐서 다시 등록하면 고친 값이 들어 있다 */
async 너(cx){const {p,f}=await open2(cx,[]),h='공급사,원자재명,원자재 종류,공장,비고\n';await csv(f,h+'새상사,시험 원료,용제,A공장,처음 비고\n');await go(f);await fail(f,'너 처음');await f.click('#modal-root [data-act="im-back"]');await f.setInputFiles('#imFile',{name:'b.csv',mimeType:'text/csv',buffer:Buffer.from(h+'새상사,시험 원료,용제,A공장,고친 비고\n새상사,시험 원료,용제,B공장,둘\n')});await f.waitForTimeout(400);await go(f);await fail(f,'너 고친 파일');
 const b=await one(p,f),l=mine(b.d).map(r=>r.plant+' '+r.memo).sort();ok(J(l)===J(['A공장 고친 비고','B공장 둘'])&&/변경도 들어 있어요/.test(b.t),'너 고친 비고가 들어 있음',[l,b.t])},
};
const row=(d,i)=>d.rows.find(r=>r.id===i);
async function open(cx,fix){const s=await cx.seed(undefined,()=>{const k='sqe-mat-v1',d=JSON.parse(localStorage.getItem(k)),r=d.rows.find(r=>r.supplier&&r.plant);['A공장','B공장'].forEach((p,i)=>d.rows.push({id:'zz'+i,category:r.category,name:'지울 원료',supplier:r.supplier,plant:p,maker:'',code:r.code||'',contact:r.contact||'',itemCode:'',spec:'',memo:'',at:'2026-12-01'}));localStorage.setItem(k,JSON.stringify(d))});if(fix)await s.evaluate(fix);
 const p=await cx.tab('SQE_portal.html#/app/mat/list',1500),f=p.F('mat');cx.was=(await p.DB('mat')).rows;await p.evaluate(()=>{window.top.__full=true});await K.t(f);return {p,f}}
/* 줄 번호가 정해진 자료. full: 막을 저장 칸(true면 모두) */
async function open2(cx,add,full=true,fix){const s=await cx.seed(undefined);await s.evaluate(add=>{const k='sqe-mat-v1',d=JSON.parse(localStorage.getItem(k));add.forEach((a,i)=>d.rows.push(Object.assign({id:'zz'+i,category:'용제',name:'시험 원료',supplier:'새상사',plant:'A공장',maker:'',code:'',contact:'',itemCode:'',spec:'',memo:'',at:'2026-12-01'},a)));localStorage.setItem(k,JSON.stringify(d))},add);if(fix)await s.evaluate(fix);
 const p=await cx.tab('SQE_portal.html#/app/mat/list',1500),f=p.F('mat');await p.evaluate(x=>{window.top.__full=x},full);await K.t(f);return {p,f}}
async function sel(f,ids){await K.hash(f,'#/list');await f.evaluate(()=>{const b=document.querySelector('[data-b="x"]');if(b)b.click()});for(const i of ids)await f.locator('[data-ck="'+i+'"]').first().check();await f.waitForTimeout(120)}
async function bulk(f,b){await f.click('[data-b="'+b+'"]');await f.waitForTimeout(200)}
async function okm(f){await f.waitForSelector('#modal-root #ok');await f.click('#modal-root #ok');await f.waitForTimeout(300)}
/* 공장 지정 창. md가 없으면 창이 골라 둔 대로 */
async function pls(f,ids,v,md){await sel(f,ids);await bulk(f,'plant');if(md)await f.locator('#modal-root [name=pm][value='+md+']').check();const l=f.locator('#modal-root .pls>div:not([hidden]) label',{hasText:v});for(let i=0,n=await l.count();i<n;i++)await l.nth(i).click();await okm(f);if(await f.locator('#modal-root #ok').count())await okm(f)}
/* 목록에서 공장이 빈 칸에 바로 고르기 */
async function blank(f,id,v){await K.hash(f,'#/list');await f.locator('select[data-pf="'+id+'"]').first().selectOption(v);await f.waitForTimeout(300)}
const mine=d=>d.rows.filter(r=>/^(시험|다른) 원료$/.test(r.name));
async function cat(f,v){await bulk(f,'cat');await f.locator('#modal-root label',{hasText:v}).click();await okm(f)}
async function fail(f,t){const l=(await K.t(f)).join(' / ');ok(/저장하지 못했어요/.test(l),t+' 저장하지 못함',l)}
async function csv(f,t){await f.click('[data-b="x"]').catch(()=>{});await f.click('[data-act="import"]');await f.setInputFiles('#imFile',{name:'a.csv',mimeType:'text/csv',buffer:Buffer.from(t)});await f.waitForTimeout(400)}
async function go(f){await f.locator('[data-act="im-go"]').click();await f.waitForTimeout(400);if(await f.locator('#modal-root #ok').count())await okm(f);await f.waitForTimeout(200)}
async function line(p,f){const l=cx0(await p.DB('mat'));ok(l.length===2,'지울 줄이 있음',l);return l}
const cx0=d=>d.rows.filter(r=>r.name==='지울 원료').map(r=>r.id);
async function del(f,l){await K.hash(f,'#/list?row='+l[0]);await f.waitForSelector('#drawer-root [data-act="del-row"]');await f.click('#drawer-root [data-act="del-row"]');await f.waitForSelector('#modal-root #ok');await f.click('#modal-root #ok');await f.waitForTimeout(400);ok(/저장하지 못했어요/.test((await K.t(f)).join()),'지우지 못함')}
async function end(f,l){await K.hash(f,'#/list');await f.locator('tr:has([data-ck="'+l[0]+'"]) [data-ck]').first().check();await f.waitForTimeout(150);await f.click('[data-b="off"]');await f.waitForTimeout(300);ok(/저장하지 못했어요/.test((await K.t(f)).join()),'거래 종료도 저장하지 못함');await f.click('[data-b="x"]').catch(()=>{})}
/* 이 화면의 백업 받기. 창이 열린 채로 누른 것처럼 주소를 옮기지 않는다 */
async function one(p,f){await p.evaluate(()=>{window.__bk=null});await K.t(f);await f.evaluate(()=>{const b=document.createElement('button');b.setAttribute('data-act','backup');document.querySelector('#view').appendChild(b);b.click();b.remove()});await K.until(p,()=>!!window.__bk);await p.waitForTimeout(200);return {d:JSON.parse(await p.evaluate(()=>window.__bk)),t:(await K.t(f)).join(' / ')}}
/* 포털의 전체 백업. 알림이 있는 띠의 '백업 받기'와 같은 길 */
async function all(p){await p.evaluate(()=>{window.__bk=null});await K.t(p);await p.F('mat').evaluate(()=>document.querySelector('#notice [data-act="backup-all"]').click());await K.until(p,()=>!!window.__bk);await p.waitForTimeout(300);return {d:JSON.parse(await p.evaluate(()=>window.__bk)),t:(await K.t(p)).join(' / ')}}
(async()=>{for(const k of Object.keys(T))if(!only.length||only.includes(k))await K.go('저장 못 한 줄 '+k,T[k])})();
