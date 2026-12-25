/* 등록·수정 창의 제조사 */
const {run,K}=require('./lib.js');const P=process.argv[2]||'a';
const F=(p,k,v)=>p.fill('#modal-root [data-f="'+k+'"]',v);
const mk=p=>p.evaluate(()=>{const b=document.querySelector('#modal-root .mkr'),i=b.querySelector('input');return {hid:b.hidden,v:i.value,ro:i.readOnly,ph:i.placeholder,hint:document.querySelector('#hint-mk').textContent,link:(document.querySelector('#hint-code a')||{dataset:{}}).dataset.to||'',sup:document.querySelector('#hint-sup').textContent}});
const rest=async(p,d)=>{await p.selectOption('#modal-root [data-f="source"]','VOC');const pl=await p.$eval('#modal-root [data-f="plant"]',e=>e.value);if(!pl)await p.selectOption('#modal-root [data-f="plant"]','A공장');await p.fill('#modal-root [data-f="description"]',d)};
const save=async p=>{await p.click('#modal-root [data-act="form-save"]');await p.waitForTimeout(150);return p.evaluate(()=>document.querySelector('#toast').textContent)};
const T={
a:[2,async({rm,go,ok,same,get})=>{const p=await rm('#/issues/new');let s=await mk(p);ok(!s.hid&&s.ro&&s.ph==='자동 입력','처음',s);
 await p.selectOption('#modal-root [data-f="_cat"]','용제');await F(p,'_matName','PGMEA');await F(p,'supplier','세진정밀');s=await mk(p);ok(s.v==='한빛케미칼'&&s.ro&&/^list\?id=/.test(s.link),'세진정밀 → 한빛케미칼 보기만',s);
 await F(p,'supplier','한빛케미칼');s=await mk(p);ok(s.v===''&&s.ro&&s.ph==='공급사와 같음'&&/^list\?id=/.test(s.link),'한빛 → 같음',s);
 await F(p,'supplier','새로운상사');s=await mk(p);ok(!s.ro&&s.v===''&&s.hint==='비워 두면 공급사가 직접 만들어요'&&!s.link,'새 공급사 → 적을 수 있음',s);
 ok(await p.evaluate(()=>[...document.querySelectorAll('#dl-makers option')].map(o=>o.value).includes('아토캠')),'추천에 제조사');
 await F(p,'_maker','아토 캠');await F(p,'supplier','세진정밀');s=await mk(p);ok(s.v==='한빛케미칼'&&s.ro,'있는 공급사로 바꾸면 raw data 것',s);await F(p,'supplier','새로운상사');s=await mk(p);ok(s.v==='아토 캠'&&!s.ro,'돌아오면 적던 것',s);
 await rest(p,'새 공급사 이슈');const t=await save(p);ok(/등록했어요. raw data에 확인 필요로 추가했어요$/.test(t),'알림',t);
 let d=await get('mat'),r=d.rows.filter(r=>r.supplier==='새로운상사');ok(r.length===1&&r[0].maker==='아토캠'&&r[0].chk==='rm'&&r[0].name==='PGMEA','raw 줄',r);
 let i=(await get('rm')).issues.find(i=>i.description==='새 공급사 이슈');ok(i&&!('_maker' in i)&&!('_code' in i)&&!('maker' in i),'이슈에 제조사 없음',i);
 ok(await p.evaluate(()=>[...document.querySelectorAll('.drawer .fact')].some(f=>f.querySelector('dt').textContent==='제조사'&&f.querySelector('dd').textContent==='아토캠')),'상세에 제조사');
 // 비워 두면 공급사가 만든다 / 같은 이름을 적어도 같다
 for(const [v,desc] of [['','비움'],['직접상사','같은 이름']]){await go(p,'#/issues/new');await p.selectOption('#modal-root [data-f="_cat"]','용제');await F(p,'_matName','PGMEA '+desc);await F(p,'supplier','직접상사');await F(p,'_maker',v);await rest(p,desc);const t=await save(p);ok(/추가했어요$/.test(t),desc+' 알림',t);d=await get('mat');r=d.rows.filter(r=>r.name==='PGMEA '+desc);ok(r.length===1&&!r[0].maker,desc+' raw 줄 비움',r);ok(await p.evaluate(()=>[...document.querySelectorAll('.drawer .fact')].some(f=>f.querySelector('dt').textContent==='제조사'&&f.querySelector('dd').textContent==='공급사와 같음')),desc+' 상세')}
 // 수정: 제조사는 보기만, 다른 칸만 고침
 const id=(await get('rm')).issues.find(i=>i.supplier==='세진정밀').id;await go(p,'#/issues/i-'+id);await p.click('[data-act="edit-issue"]');s=await mk(p);ok(s.v==='한빛케미칼'&&s.ro,'수정 창',s);const b0=(await get('rm')).issues.find(i=>i.id===id);await F(p,'qty','99개');await save(p);const b1=(await get('rm')).issues.find(i=>i.id===id);same({...b0,qty:'99개',updatedAt:0},{...b1,updatedAt:0},'고친 칸만');
 // 수정에서 새 공급사로 바꾸며 제조사 적기
 await p.click('[data-act="edit-issue"]');await F(p,'supplier','또다른상사');await F(p,'_maker','새제조');const t2=await save(p);ok(/저장했어요/.test(t2)&&!/적어 주세요/.test(t2),'수정 알림',t2);d=await get('mat');ok(d.rows.some(r=>r.supplier==='또다른상사'&&r.maker==='새제조'&&r.name==='PGMEA'),'수정한 이슈의 새 줄에 제조사');
 // 복제
 await p.click('[data-act="more-menu"]');await p.click('[data-act="duplicate"]');s=await mk(p);ok(s.v==='새제조'&&s.ro,'복제 창',s);p.ans=true;await p.click('#modal-root [data-act="form-close"]');ok(!p.dlg.length,'복제 창 그냥 닫힘',p.dlg)}],
b:[1,async({rm,go,ok,same,get})=>{const p=await rm('#/issues/new');let s=await mk(p);ok(s.hid,'제조사 없는 자료: 안 보임',s);
 await p.selectOption('#modal-root [data-f="_cat"]','용제');await F(p,'_matName','PGMEA');await F(p,'supplier','세진정밀');s=await mk(p);ok(s.hid&&/^list\?id=/.test(s.link),'있는 공급사: 안 보임',s);
 await p.focus('#modal-root [data-f="supplier"]');await p.keyboard.press('Control+A');await p.keyboard.type('새상');s=await mk(p);ok(s.hid,'치는 중에는 기다림',s);await p.keyboard.type('사');await p.waitForTimeout(480);s=await mk(p);ok(!s.hid,'잠깐 멈추면 나옴',s);await p.keyboard.press('Tab');s=await mk(p);ok(!s.hid&&!s.ro&&s.hint,'다 치면 나옴',s);
 await p.focus('#modal-root [data-f="supplier"]');await F(p,'supplier','세진정밀');s=await mk(p);ok(s.hid&&!s.hint,'있는 공급사로 돌아가면 들어감',s);
 await F(p,'supplier','새상사');await p.waitForTimeout(480);await F(p,'_maker','첫제조');await F(p,'_code','NEW-1');await rest(p,'첫 제조사');const t=await save(p);ok(/추가했어요$/.test(t),'알림',t);const r=(await get('mat')).rows.filter(r=>r.supplier==='새상사');ok(r.length===1&&r[0].maker==='첫제조'&&r[0].itemCode==='NEW-1','제조사와 품목코드 함께',r);
 await p.click('[data-act="drawer-close"]');await p.waitForTimeout(100);ok(await p.evaluate(()=>[...document.querySelectorAll('.list th')].some(t=>t.textContent==='제조사')),'이제 목록에 제조사 열')}],
c:[2,async({rm,go,ok,same,get,m})=>{const p=await rm('#/issues/new');/* 저장 실패 → 백업 → 다시 저장 */
 await p.evaluate(()=>{const s=Storage.prototype.setItem;window.__b=1;Storage.prototype.setItem=function(k,v){if(window.__b&&k==='rm-issue-manager-v2')throw new DOMException('full','QuotaExceededError');return s.call(this,k,v)}});
 await p.selectOption('#modal-root [data-f="_cat"]','용제');await F(p,'_matName','PGMEA');await F(p,'supplier','막힌상사');await F(p,'_maker','아토캠');await rest(p,'막힌 저장');let t=await save(p);ok(/저장하지 못했어요/.test(t),'실패 알림',t);
 const st=await p.evaluate(()=>__RM.state().issues.find(i=>i.description==='막힌 저장'));ok(st&&st._maker==='아토캠','들고 있는 이슈에 제조사가 남음',st);ok(!(await get('rm')).issues.some(i=>i.description==='막힌 저장'),'저장 안 됨');
 await p.evaluate(()=>{window.__b=0});await p.fill('#cmp-text','한 줄');await p.click('[data-act="hist-add"]');await p.waitForTimeout(1500);let r=(await get('mat')).rows.filter(r=>r.supplier==='막힌상사');ok(r.length===1&&r[0].maker==='아토캠','다시 저장하면 raw data에 들어감',r);const i=(await get('rm')).issues.find(i=>i.description==='막힌 저장');ok(i&&!('_maker' in i),'임시 칸 지움',i);
 // raw data에 제조사가 이미 있는 줄이면 안내
 await p.evaluate(()=>{const s=__RM.state(),i=s.issues.find(i=>i.supplier==='세진정밀');i._maker='엉뚱';});await p.fill('#cmp-text','둘째');await p.click('[data-act="hist-add"]');await p.waitForTimeout(100);r=(await get('mat')).rows.find(r=>r.supplier==='세진정밀'&&r.name==='PGMEA');ok(r.maker==='한빛케미칼','있는 제조사는 그대로',r.maker);ok(!(await get('rm')).issues.some(i=>'_maker' in i),'임시 칸 없음')}],
d:[2,async({rm,go,ok,same,get,m})=>{const p=await rm();const col=()=>p.evaluate(()=>{const s=__RM.state();return [...document.querySelectorAll('#tbl tr.r')].map(r=>[s.issues.find(i=>i.id===r.dataset.id).supplier,(r.querySelector('.c-maker')||{}).textContent])});
 const ch=f=>m.evaluate(f);
 // raw data에서 제조사만 바꿈 → 이슈 목록이 따라감
 await ch(()=>{const d=MD.read();MD.setMaker(d,d.rows.find(r=>r.name==='PGMEA'&&r.supplier==='세진정밀'),'미르포장');MD.write(d)});await p.waitForTimeout(500);ok((await col()).some(x=>x[0]==='세진정밀'&&x[1]==='미르포장'),'제조사만 바뀌어도 목록이 바뀜',(await col()).filter(x=>x[0]==='세진정밀'));
 // 걸어 둔 제조사 조건: 회사 이름을 바꾸면 따라감
 await go(p,'#/issues/f?maker='+encodeURIComponent('아토캠'));const n=await p.evaluate(()=>+document.querySelector('#list-cnt b').textContent);ok(n>0,'아토캠 건수',n);await ch(()=>{const d=MD.read();MD.rename(d,'sup','아토캠','아토큼텍');MD.write(d)});await p.waitForTimeout(500);same(await p.evaluate(()=>[__RM.ui.filters.maker,+document.querySelector('#list-cnt b').textContent]),['아토큼텍',n],'이름을 바꾸면 조건도');
 // 등록 창을 열어 둔 채 이름 바꾸기
 await go(p,'#/issues/new');await p.selectOption('#modal-root [data-f="_cat"]','용제');await F(p,'_matName','PGMEA');await F(p,'supplier','세진정밀');await ch(()=>{const d=MD.read();MD.rename(d,'sup','미르포장','미르팩');MD.write(d)});await p.waitForTimeout(500);let s=await mk(p);ok(s.v==='미르팩','열어 둔 창의 제조사',s);
 await F(p,'supplier','새곳');await F(p,'_maker','미르팩');await ch(()=>{const d=MD.read();MD.rename(d,'sup','미르팩','미르');MD.write(d)});await p.waitForTimeout(500);s=await mk(p);ok(s.v==='미르'&&!s.ro,'적던 제조사도 이름을 따라감',s);await p.click('#modal-root [data-act="form-close"]');
 // 제조사를 모두 지우면 열이 사라짐
 await go(p,'#/issues');await ch(()=>{const d=MD.read();d.rows.filter(r=>r.maker).forEach(r=>MD.setMaker(d,r,''));MD.write(d)});await p.waitForTimeout(600);ok(!(await p.$('.c-maker')),'모두 비우면 열 없음')}],
e:[2,async({rm,go,ok,same,get,m})=>{/* 두 탭이 같은 순간에: 한 탭은 막혔다가 풀림 */const p=await rm('#/issues/new'),q=await rm();
 await p.evaluate(()=>{const s=Storage.prototype.setItem;window.__b=1;Storage.prototype.setItem=function(k,v){if(window.__b&&k==='rm-issue-manager-v2')throw new DOMException('full','QuotaExceededError');return s.call(this,k,v)}});
 await p.selectOption('#modal-root [data-f="_cat"]','용제');await F(p,'_matName','PGMEA');await F(p,'supplier','늦은상사');await F(p,'_maker','아토캠');await F(p,'_code','LATE-1');await rest(p,'늦은 저장');await save(p);
 await q.evaluate(()=>{const s=__RM.state().issues[0];location.hash='#/issues/i-'+s.id});await q.waitForTimeout(300);await p.evaluate(()=>{window.__b=0});await q.fill('#cmp-text','저쪽 기록');await q.click('[data-act="hist-add"]');await q.waitForTimeout(1900);
 const s=await get('rm'),i=s.issues.find(i=>i.description==='늦은 저장'),r=(await get('mat')).rows.filter(r=>r.supplier==='늦은상사');ok(i&&!('_maker' in i),'합쳐서 저장',i);ok(r.length===1&&r[0].maker==='아토캠'&&r[0].itemCode==='LATE-1','raw 줄',r);ok(s.issues.some(i=>i.history.some(h=>h.text==='저쪽 기록')),'저쪽 기록도')}]};
run('t2 '+P,T[P][0],T[P][1]);
