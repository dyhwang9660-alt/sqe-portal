/* 공급사와 제조사를 함께 고칠 때, 합치기, 여러 줄의 이름 함께 */
const X=require('./h.js'),J=JSON.stringify;X.run(async(b,ok)=>{
 let p=await X.solo(b,'#/list',{seed:X.seed2,vp:{width:1440,height:900}}),s0=await X.snap(p),d,m,t,s1;
 const rows=async(ids)=>{const x=await X.db(p,'mat');return ids.map(i=>{const r=x.rows.find(r=>r.id===i);return r?r.supplier+'/'+(r.maker||'-')+'/'+r.plant:'없음'})};
 const back=async n=>{await X.undo(p);const e=X.diff(s0,await X.snap(p));ok(!e.length,n+' 되돌리기 정확',e)};
 const save=async(one)=>{await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);let a=[];for(let i=0;i<3;i++){m=await X.modal(p);if(!m)break;a.push(m);if(one){await p.click('.modal [value="'+one+'"]').catch(()=>{});}await p.click('.modal #ok');await X.t(p,600)}t=await X.toast(p);console.log('물음',a,'\n알림',t);return a};
 /* 1 공급사 칸에 적었던 회사를 제조사로 옮기고 공급사를 새로 적음 */
 await X.row(p,'r8');await X.fill(p,'supplier','중간상사');await X.fill(p,'maker','나래레진');console.log((await p.innerText('#drawer-root')).split('\n').filter(x=>/요$|요\./.test(x)).join(' | '));let a=await save();ok(!a.length,'묻지 않음');ok(J(await rows(['r8','r9','r10','r11']))===J(['중간상사/나래레진/B공장','나래레진/-/B공장','나래레진/-/C공장','나래레진/아토캠/B공장']),'그 원자재만',await rows(['r8','r9','r10','r11']));
 s1=await X.snap(p);console.log(X.diff(s0,s1).join('\n').slice(0,900));ok(J(s0.audit)===J(s1.audit)&&J(s0.rec)===J(s1.rec),'AUDIT·KPI는 그대로');await back('as');
 /* 1b 이미 있는 공급사로 (같은 원자재가 있음): 한빛케미칼 PGMEA → 세진정밀 + 제조사 한빛케미칼 */
 await X.row(p,'r1');await X.fill(p,'supplier','세진정밀');console.log('제조사 칸',await X.val(p,'maker'),(await p.innerText('#drawer-root')).split('\n').filter(x=>/요$|요\./.test(x)).join(' | '));await X.fill(p,'maker','한빛케미칼');a=await save();console.log(await rows(['r1','r2','r15','r3']));console.log(X.diff(s0,await X.snap(p)).join('\n').slice(0,900));await back('as 합쳐짐');
 /* 2 제조사가 있는 줄의 공급사만 바꿈: 도담필러 → 새상사 (이 줄뿐이면 이름 바꾸기) */
 await X.row(p,'r25');await X.fill(p,'supplier','새상사');a=await save('one');console.log(await rows(['r25']));s1=await X.snap(p);console.log(X.diff(s0,s1).join('\n').slice(0,600));ok(J(await rows(['r25']))===J(['새상사/아토캠/C공장']),'제조사는 그대로');await back('공급사만');
 /* 3 공급사와 제조사를 둘 다 */
 await X.row(p,'r11');await X.fill(p,'supplier','새상사');await X.fill(p,'maker','신규화학');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);console.log(await X.modal(p));await p.screenshot({path:'_f3a.png'});
 await p.click('.modal [name="qsup"][value="one"]');await p.click('.modal [name="qmk"][value="one"]');await p.click('.modal #ok');await X.t(p,600);m=await X.modal(p);if(m){console.log(m);await p.click('.modal #ok');await X.t(p,600)}console.log(await X.toast(p));ok(J(await rows(['r11','r8','r17']))===J(['새상사/신규화학/B공장','나래레진/-/B공장','도담필러/아토캠/A공장']),'둘 다 이 줄만',await rows(['r11','r8','r17']));console.log(X.diff(s0,await X.snap(p)).join('\n').slice(0,700));await back('둘 다 이 줄만');
 await X.row(p,'r11');await X.fill(p,'supplier','새상사');await X.fill(p,'maker','신규화학');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);await p.click('.modal [name="qsup"][value="all"]');await p.click('.modal [name="qmk"][value="all"]');await p.click('.modal #ok');await X.t(p,600);console.log(await X.toast(p));ok(J(await rows(['r11','r8','r17']))===J(['새상사/신규화학/B공장','새상사/-/B공장','도담필러/신규화학/A공장']),'둘 다 모두',await rows(['r11','r8','r17']));await back('둘 다 모두');
 /* 4 제조사 합치기: 아토캠 → 라온포일 */
 await X.row(p,'r11');await X.fill(p,'maker','라온포일');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);console.log(await X.modal(p));await p.screenshot({path:'_f3b.png'});
 await p.evaluate(()=>{const e=document.querySelector('.modal [name="qmk"][value="merge"]');return e&&e.disabled}).then(x=>console.log('합치기 막힘:',x));
 await p.click('.modal [data-act="close"]');await X.t(p,300);await p.keyboard.press('Escape');await X.t(p,500);console.log(await p.evaluate(()=>!!document.querySelector('.drawer')));
 ok(!p.errs.length,'화면 오류 없음',p.errs);await p.close();
 /* 5 KPI가 겹치지 않는 회사끼리 합치기: 아토캠 → 새이름 두 번. 먼저 온새미테크만 신규로 나누고 다시 아토캠으로 합친다 */
 p=await X.solo(b,'#/list',{seed:X.seed2,vp:{width:1440,height:900}});p.on('dialog',x=>x.accept());
 await X.row(p,'r25');await X.fill(p,'maker','신규화학');await save('one');s1=await X.snap(p);console.log(X.diff(s0,s1).join('\n'));
 await X.row(p,'r25');await X.fill(p,'maker','아토캠');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);console.log('물음',await X.modal(p),await X.toast(p));if(await X.modal(p)){await p.click('.modal #ok');await X.t(p,600);console.log(await X.toast(p))}
 s1=await X.snap(p);const e=X.diff(s0,s1);console.log('다시 처음과의 차이',e);
 ok(!p.errs.length,'화면 오류 없음',p.errs);
});
