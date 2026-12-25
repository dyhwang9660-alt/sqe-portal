/* 띠 '제조사 지정', 공급사가 따로 있어요, KPI 평가 창, 주소·거르기·찾기, 새 줄 */
const X=require('./h.js'),J=JSON.stringify;X.run(async(b,ok)=>{
 let p=await X.solo(b,'#/list',{seed:X.seed2,vp:{width:1440,height:900}}),s0=await X.snap(p),d,m,t;
 const rows=async(ids)=>{const x=await X.db(p,'mat');return ids.map(i=>{const r=x.rows.find(r=>r.id===i);return r?r.supplier+'/'+(r.maker||'-')+'/'+r.plant:'없음'})};
 const back=async n=>{await X.undo(p);const e=X.diff(s0,await X.snap(p));ok(!e.length,n+' 되돌리기 정확',e)};
 const pick=async ids=>{for(const i of ids){await p.click('[data-ck="'+i+'"]')}await X.t(p,300)};
 const cks=await p.evaluate(()=>[...document.querySelectorAll('[data-ck]')].map(x=>x.getAttribute('data-ck')));console.log(cks.join(' '));
 /* 1 띠 */
 await pick(['r12','r14']);await p.screenshot({path:'_f2a.png'});ok(/제조사 지정/.test(await p.innerText('.bulk')),'띠에 제조사 지정');
 await p.click('[data-b="maker"]');await X.t(p,500);m=await X.modal(p);console.log(m);ok(await p.evaluate(()=>document.querySelector('.modal #ok').disabled),'고르기 전에는 단추가 꺼짐');
 await p.click('.modal label:has-text("아토캠")');ok(!await p.evaluate(()=>document.querySelector('.modal #ok').disabled),'알약을 고르면 켜짐');
 await p.fill('#newco','한빛');await X.t(p,350);ok(await p.evaluate(()=>!document.querySelector('.modal [name=co]:checked')),'적으면 알약이 풀림');await p.screenshot({path:'_f2b.png'});
 await p.click('.modal .sug button');await X.t(p,200);ok(await p.inputValue('#newco')==='한빛케미칼','추천에서 고름',await p.inputValue('#newco'));
 await p.click('.modal #ok');await X.t(p,700);m=await X.modal(p);t=await X.toast(p);console.log('물음:',m,'알림:',t);await p.screenshot({path:'_f2c.png'});
 if(m){ok(/합쳐|옮겨|기록/.test(m),'합쳐지는 기록을 물음');await p.click('.modal [data-act="close"]');await X.t(p,400);ok(!X.diff(s0,await X.snap(p)).length,'취소하면 그대로');await p.click('[data-b="maker"]');await X.t(p,400);await p.fill('#newco','한빛케미칼');await p.click('.modal #ok');await X.t(p,500);await p.click('.modal #ok');await X.t(p,600);t=await X.toast(p);console.log('알림:',t)}
 console.log(await rows(['r12','r13','r14']));console.log(X.diff(s0,await X.snap(p)).join('\n').slice(0,1200));await back('제조사 지정');
 /* 일부 공장만 고르고 지정 */
 await p.evaluate(()=>{location.hash='#/list?plant=A%EA%B3%B5%EC%9E%A5'});await X.t(p,700);
 const pickOnly=async i=>{await p.keyboard.press('Escape');await X.t(p,200);await p.click('[data-ck="'+i+'"]');await X.t(p,200)};await pickOnly('r12');await p.click('[data-b="maker"]');await X.t(p,400);m=await X.modal(p);console.log(m);ok(/고르지 않은 공장\(B공장\)에도 함께 적혀요/.test(m),'고르지 않은 공장에도 적힌다고 알림');await p.fill('#newco','동박제조');await p.press('#newco','Enter');await X.t(p,600);console.log(await X.toast(p),await rows(['r12','r13']));await back('일부 공장');
 await pickOnly('r17');await p.click('[data-b="maker"]');await X.t(p,400);await p.click('.modal label:has-text("아토캠")');await p.click('.modal #ok');await X.t(p,500);t=await X.toast(p);ok(/이미 그 제조사예요/.test(t),'같은 제조사면 알림',t);
 /* 2 공급사가 따로 있어요 */
 await X.row(p,'r16');await p.screenshot({path:'_f2d.png'});m=await p.innerText('#drawer-root');ok(/공급사가 따로 있어요/.test(m),'확인 필요 줄의 단추');await p.click('[data-act="as-maker"]');await X.t(p,500);console.log(await X.modal(p));await p.screenshot({path:'_f2e.png'});
 await p.fill('#newco','온새미테크');await p.click('.modal #ok');await X.t(p,700);console.log(await X.modal(p),await X.toast(p));d=(await X.db(p,'mat')).rows.find(r=>r.id==='r16');console.log(J(d));ok(d&&d.supplier==='온새미테크'&&d.maker==='세진정밀'&&!d.chk,'제조사로 옮기고 공급사를 붙임');console.log(X.diff(s0,await X.snap(p)).join('\n').slice(0,600));await back('공급사가 따로');
 /* 3 KPI 평가: 아토캠 */
 await p.evaluate(()=>{location.hash='#/list?maker='+encodeURIComponent('아토캠')+'&eval=1'});await X.t(p,900);m=await X.modal(p);console.log(m);await p.screenshot({path:'_f2f.png'});
 ok((m.match(/아토캠/g)||[]).length>=1&&/A공장/.test(m)&&/B공장/.test(m)&&/C공장/.test(m),'아토캠의 공장 세 곳이 한 번씩');ok(/다른 공급사로 들어오는 같은 제조사/.test(m),'다른 공급사 줄에도 적용 안내');
 const n=await p.evaluate(()=>[...document.querySelectorAll('.modal .pls.evs>div')].length);console.log('칸',n);
 await p.evaluate(()=>{const e=[...document.querySelectorAll('.modal .pls.evs>div')].find(x=>/C공장/.test(x.innerText));e.querySelector('[data-en]').click()});await p.click('.modal #ok');await X.t(p,600);console.log(await X.toast(p));d=(await X.db(p,'mat')).rows;ok(d.find(r=>r.id==='r18').nk&&d.find(r=>r.id==='r25').nk&&!d.find(r=>r.id==='r17').nk&&!d.find(r=>r.id==='r11').nk,'두 공급사의 C공장 줄이 함께 꺼짐');await back('KPI 평가');
 ok(await p.evaluate(()=>[...document.querySelectorAll('tr[data-row]')].length)===3,'maker=아토캠 목록 3줄');await p.screenshot({path:'_f2g.png'});
 await p.evaluate(()=>{location.hash='#/list?maker='+encodeURIComponent('한빛케미칼')});await X.t(p,700);t=await p.evaluate(()=>[...document.querySelectorAll('tr[data-row]')].map(x=>x.innerText.replace(/\s+/g,' ').slice(0,60)));console.log(t);ok(t.length===5,'maker=한빛케미칼은 직접 만드는 4줄과 세진정밀 1줄',t.length);
 await p.evaluate(()=>{location.hash='#/list?q='+encodeURIComponent('아토캠')});await X.t(p,700);ok(await p.evaluate(()=>[...document.querySelectorAll('tr[data-row]')].length)===3,'제조사로 찾기');
 /* 4 새 줄: 이미 있는 원자재·공급사면 제조사가 따라온다 */
 await p.evaluate(()=>{location.hash='#/list'});await X.t(p,400);await p.click('[data-act="new"]');await X.t(p,600);await X.fill(p,'name','DICY 경화제');await X.fill(p,'supplier','온새미테크');ok(await X.val(p,'maker')==='아토캠','제조사가 저절로 채워짐',await X.val(p,'maker'));
 await p.click('#drawer-root .chips label:has-text("A공장")').catch(async()=>{await p.click('#drawer-root :text("A공장")')});await p.screenshot({path:'_f2h.png'});await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);console.log(await X.modal(p),await X.toast(p));console.log(X.diff(s0,await X.snap(p)).join('\n').slice(0,600));await back('새 줄');
 await p.click('[data-act="new"]');await X.t(p,600);await X.fill(p,'name','DICY 경화제');await X.fill(p,'supplier','온새미테크');await X.fill(p,'maker','');console.log((await p.innerText('#drawer-root')).split('\n').filter(x=>/요$|요\./.test(x)).join(' | '));await p.click('#drawer-root .chips label:has-text("A공장")').catch(async()=>{await p.click('#drawer-root :text("A공장")')});await p.click('#drawer-root [data-act="save-row"]');await X.t(p,600);console.log(await X.modal(p),'|',await X.toast(p));if(await X.modal(p)){await p.click('.modal #ok');await X.t(p,500);console.log(await X.toast(p))}console.log(X.diff(s0,await X.snap(p)).join('\n').slice(0,600));await back('새 줄에서 제조사 바꾸기');
 ok(!p.errs.length,'화면 오류 없음',p.errs);
});
