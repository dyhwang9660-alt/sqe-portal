/* 입력 창: 제조사 칸, 저절로 채움, 저장·되돌리기, 이름 바꾸기 물음 */
const X=require('./h.js'),J=JSON.stringify;X.run(async(b,ok)=>{
 let p=await X.solo(b,'#/list',{seed:X.seed2,vp:{width:1440,height:900}}),s0=await X.snap(p),d,m,t;
 const rows=async(ids)=>{const x=await X.db(p,'mat');return ids.map(i=>{const r=x.rows.find(r=>r.id===i);return r?r.supplier+'/'+(r.maker||'-')+'/'+r.plant:'없음'})};
 const back=async n=>{await X.undo(p);const e=X.diff(s0,await X.snap(p));ok(!e.length,n+' 되돌리기 정확',e)};
 /* 1 빈칸 → 이름 (기록 옮겨 가되 합쳐지지 않음): 라온포일 35㎛ 동박 */
 await X.row(p,'r14');ok(await X.val(p,'maker')==='','제조사 칸이 비어 있음');
 ok(/비워 두면 공급사가 직접 만드는 것으로 봐요/.test(await p.innerText('#drawer-root')),'안내 글');await p.screenshot({path:'_f1a.png'});
 await p.click('#drawer-root [data-v="maker"]');await p.fill('#drawer-root [data-v="maker"]','아');await X.t(p);t=await p.evaluate(()=>[...document.querySelectorAll('.sug button')].map(x=>x.innerText.replace(/\n/g,' ')));ok(t.length===1&&/아토캠/.test(t[0]),'추천 목록에 제조사',t);
 await p.fill('#drawer-root [data-v="maker"]','나래');await X.t(p);t=await p.evaluate(()=>[...document.querySelectorAll('.sug button')].map(x=>x.innerText.replace(/\n/g,' ')));ok(t.length===1&&/나래레진/.test(t[0]),'추천 목록에 공급사',t);await p.screenshot({path:'_f1b.png'});
 await X.fill(p,'maker','새제조');ok(/처음 적는 회사예요/.test(await p.innerText('#drawer-root')),'처음 적는 회사 안내');
 await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);m=await X.modal(p);ok(!m,'합쳐지지 않으면 묻지 않음',m);t=await X.toast(p);console.log('알림:',t);ok(/저장했어요/.test(t),'저장 알림');
 console.log(await rows(['r12','r13','r14']));let s1=await X.snap(p);console.log(X.diff(s0,s1).join('\n').slice(0,900));await back('빈칸→이름');
 /* 2 빈칸 → 이미 기록이 있는 회사: 가온글라스 7628 → 아토캠 */
 await X.row(p,'r20');await X.fill(p,'maker','아토캠');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);m=await X.modal(p);console.log('물음:',m);t=await X.toast(p);console.log('알림:',t);
 if(m){await p.click('.modal #ok');await X.t(p,600);t=await X.toast(p);console.log('알림:',t)}
 s1=await X.snap(p);console.log(X.diff(s0,s1).join('\n').slice(0,900));await back('있는 회사로');
 /* 3 제조사 A → B: 나래레진 페놀 경화제 아토캠 → 라온포일 (한 원자재만 / 회사 이름) */
 await X.row(p,'r11');await X.fill(p,'maker','신규화학');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);m=await X.modal(p);console.log('물음:',m);await p.screenshot({path:'_f1c.png'});
 ok(/이 원자재만 제조사 바꾸기/.test(m)&&/회사 이름 바꾸기/.test(m),'두 가지를 물음');
 await p.click('.modal [value="one"]');await p.click('.modal #ok');await X.t(p,600);m=await X.modal(p);t=await X.toast(p);console.log('물음:',m,'알림:',t);if(m){await p.click('.modal #ok');await X.t(p,600)}
 console.log(await rows(['r11','r17','r18','r25']));ok(J(await rows(['r11','r17']))===J(['나래레진/신규화학/B공장','도담필러/아토캠/A공장']),'이 원자재만 바뀜');console.log(X.diff(s0,await X.snap(p)).join('\n').slice(0,700));await back('이 원자재만');
 await X.row(p,'r11');await X.fill(p,'maker','신규화학');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);await p.click('.modal [value="all"]');await p.click('.modal #ok');await X.t(p,700);t=await X.toast(p);console.log('알림:',t);
 ok(J(await rows(['r11','r17','r18','r25']))===J(['나래레진/신규화학/B공장','도담필러/신규화학/A공장','도담필러/신규화학/C공장','온새미테크/신규화학/C공장']),'회사 이름 바꾸기는 모두');s1=await X.snap(p);ok(s1.audit.some(x=>/신규화학/.test(x))&&!s1.audit.some(x=>/아토캠/.test(x)),'AUDIT의 이름도 바뀜');await back('회사 이름');
 /* 4 한빛케미칼(공급사이기도 함)을 제조사로 둔 세진정밀 PGMEA에서 회사 이름 바꾸기 */
 await X.row(p,'r15');await X.fill(p,'maker','한빛화학');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);m=await X.modal(p);console.log('물음:',m);await p.click('.modal [value="all"]');await p.click('.modal #ok');await X.t(p,700);
 ok(J(await rows(['r15','r1','r7']))===J(['세진정밀/한빛화학/A공장','한빛화학/-/A공장','한빛화학/-/B공장']),'공급사 칸의 같은 이름도 바뀜',await rows(['r15','r1','r7']));await back('회사 이름(공급사 칸)');
 /* 5 제조사 → 빈칸 */
 await X.row(p,'r25');await X.fill(p,'maker','');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);m=await X.modal(p);t=await X.toast(p);console.log('물음:',m,'알림:',t);if(m){await p.click('.modal #ok');await X.t(p,600)}ok(J(await rows(['r25']))===J(['온새미테크/-/C공장']),'비움');console.log(X.diff(s0,await X.snap(p)).join('\n').slice(0,500));await back('비움');
 /* 6 공급사와 같은 이름 = 빈칸 */
 await X.row(p,'r12');await X.fill(p,'maker','라온 포일');await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);console.log('알림:',await X.toast(p),await X.modal(p));ok(J(await rows(['r12','r13']))===J(['라온포일/-/A공장','라온포일/-/B공장']),'공급사와 같으면 빈칸');
 ok(!p.errs.length,'화면 오류 없음',p.errs);
});
