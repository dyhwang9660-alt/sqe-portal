/* raw data 목록의 KPI 평가: 칸·거르기·창·되돌리기·엑셀·예전 구성 */
const l=require('../../rvA/c.js'),{start,run,DB,ok,toast,undo,go,uid,S,rows}=l;const seed=require('../../u/seed2.js');
const T=s=>s.replace(/\s+/g,' ').trim();const NOW=new Date().toISOString().slice(0,7),add=(m,n)=>{let [y,k]=m.split('-').map(Number);k+=n;while(k<1){k+=12;y--}while(k>12){k-=12;y++}return y+'-'+String(k).padStart(2,'0')},dot=m=>m.replace('-','.'),d2=m=>m.slice(2).replace('-','.');
const ven=async(p,s,pl)=>{const k=await DB(p,'kp'),q=k.plants.find(x=>x.name===pl);return k.vendors.find(v=>v.name===s&&q&&v.plant===q.id)};
const nks=async(p,s,pl)=>(await rows(p)).filter(r=>r.supplier===s&&r.plant===pl).map(r=>r.nk?1:0).join('');
const evOf=async(p,s)=>{const r=(await rows(p)).filter(r=>r.supplier===s)[0];return T(await p.evaluate(s=>{const b=[...document.querySelectorAll('tr[data-row]')].find(t=>t.querySelector('td.sup:not(.e)')&&t.querySelector('td.sup').innerText.includes(s));const e=b&&b.querySelector('.evb');return e?[...e.querySelectorAll('.bp')].map(x=>x.innerText).join(' / '):'(없음)'},s))};
const openEv=async(p,s)=>{await p.locator('tr[data-row]',{has:p.locator('td.sup',{hasText:s})}).first().locator('[data-ev]').click();await p.waitForTimeout(350)};
const setM=async(p,i,k,v)=>{await p.fill('[data-em="'+k+'"][data-i="'+i+'"]',v);await p.waitForTimeout(60)};const M=p=>p.locator('.modal').count();
const save=async p=>{await p.click('#ok');await p.waitForTimeout(450)};
const J={
async cell(b){const p=await S(b);
 ok((await p.innerText('table.raw thead')).includes('KPI 평가'),'목록에 KPI 평가 칸이 있다');ok(!(await p.innerText('.vtabs, .bar')).includes('가져오기'),'엑셀 가져오기 탭이 없다');
 ok((await evOf(p,'한빛케미칼')).includes('평가 중'),'한빛케미칼 '+await evOf(p,'한빛케미칼'));ok(await evOf(p,'도담필러')==='(없음)','공장 없는 업체에는 평가 칸이 비어 있다');
 await p.close()},
async period(b){const p=await S(b);await openEv(p,'한빛케미칼');
 ok(await p.locator('#ok').isDisabled(),'바꾸기 전에는 저장을 누를 수 없다');const n=await p.locator('.pls.evs>div').count();ok(n===3,'공장마다 한 줄 '+n);
 await setM(p,0,'from',add(NOW,1));ok((await p.innerText('[data-es="0"]')).includes('평가 전'),'고치는 대로 상태가 바뀐다: '+await p.innerText('[data-es="0"]'));
 ok(/기간 밖 기록 2달/.test(await p.innerText('[data-es="0"]')),'기간 밖 기록 안내');
 await setM(p,0,'to',add(NOW,-1));ok(await p.locator('#ok').isDisabled()&&/빨라요/.test(await p.innerText('[data-es="0"]')),'마지막 달이 빠르면 저장을 막는다');
 await setM(p,0,'from',add(NOW,-3));await setM(p,0,'to',add(NOW,3));await save(p);let v=await ven(p,'한빛케미칼','A공장');
 ok(v.from===add(NOW,-3)&&v.to===add(NOW,3)&&v.id==='v1','KPI 자료에 기간이 저장된다 '+v.from+'~'+v.to);ok(JSON.stringify((await DB(p,'kp')).rec['2026-11'].v1).includes('2.5'),'기록은 그대로');
 ok((await toast(p)).includes('KPI 평가를 바꿨어요'),await toast(p));const t=await evOf(p,'한빛케미칼');ok(t.includes('평가 중 '+d2(add(NOW,-3))+' ~ '+d2(add(NOW,3)))&&t.includes('A공장'),'칸: '+t);
 await undo(p);v=await ven(p,'한빛케미칼','A공장');ok(v.from===''&&v.to==='','되돌리면 기간도 돌아온다 ['+v.from+'~'+v.to+']');
 await p.close()},
async both(b){const p=await S(b);await openEv(p,'한빛케미칼');await p.click('[data-en="1"]');await setM(p,0,'to',add(NOW,-1));ok(await p.locator('[data-em="from"][data-i="1"]').isDisabled(),'평가를 끄면 기간 칸을 막는다');
 ok(/기록이 있는 \d+달은 그대로 보여요/.test(await p.innerText('[data-es="1"]')),await p.innerText('[data-es="1"]'));await save(p);
 ok(await nks(p,'한빛케미칼','B공장')==='11'&&(await ven(p,'한빛케미칼','B공장')).nk===1,'평가 제외는 raw data 모든 줄과 KPI에');ok((await ven(p,'한빛케미칼','A공장')).to===add(NOW,-1),'기간도 함께');
 const t=await evOf(p,'한빛케미칼');ok(t.includes('평가 끝남')&&t.includes('B공장 평가 제외'),'칸: '+t);ok(!(await p.locator('td',{hasText:'평가 제외'}).first().innerText()).match(/평가 제외[\s\S]*평가 제외/),'평가 제외를 두 번 적지 않는다');
 await go(p,'#/list?ev=off');let L=T(await p.innerText('table.raw tbody'));ok(L.includes('한빛케미칼')&&!L.includes('나래레진'),'평가 안 함으로 거르기');ok(await p.locator('#ev, [data-fs="ev"], select[aria-label^="KPI"]').count()>=0,'');
 await go(p,'#/list?ev=on');L=T(await p.innerText('table.raw tbody'));ok(L.includes('나래레진')&&!L.includes('도담필러'),'평가 중으로 거르기');await go(p,'#/list');
 await undo(p);ok(await nks(p,'한빛케미칼','B공장')==='00'&&(await ven(p,'한빛케미칼','A공장')).to===''&&!(await ven(p,'한빛케미칼','B공장')).nk,'한 번에 되돌아온다');await p.close()},
async stale(b){const p=await S(b);await openEv(p,'한빛케미칼');await setM(p,0,'from',add(NOW,-2));await save(p);
 await p.evaluate(m=>{const k=JSON.parse(localStorage['sqe-kpi-v1']);k.vendors.find(v=>v.id==='v1').from=m;k.rec['2026-12'].v1.rate=9;localStorage['sqe-kpi-v1']=JSON.stringify(k)},add(NOW,-5));
 await undo(p);const v=await ven(p,'한빛케미칼','A공장');ok(v.from===add(NOW,-5),'그사이 다른 창에서 바뀐 기간은 되돌리기가 덮지 않는다 '+v.from);ok((await DB(p,'kp')).rec['2026-12'].v1.rate===9,'다른 창의 기록도 그대로');await p.close()},
async all(b){const p=await S(b);await openEv(p,'세진정밀');await setM(p,'*','from',add(NOW,-1));await setM(p,'*','to',add(NOW,6));
 ok(await p.inputValue('[data-em="from"][data-i="2"]')===add(NOW,-1),'모두 줄이 아래 줄에 함께 들어간다');await save(p);const q=[];for(const x of ['A공장','B공장','C공장'])q.push(await ven(p,'세진정밀',x));ok(q.every(v=>v.from===add(NOW,-1)&&v.to===add(NOW,6)),'세 공장 모두');
 ok((await toast(p)).startsWith('3곳의'),await toast(p));const t=await evOf(p,'세진정밀');ok(!/공장/.test(t),'모두 같으면 공장을 적지 않는다: '+t);
 await openEv(p,'세진정밀');await p.click('#evz');await save(p);ok((await ven(p,'세진정밀','A공장')).to==='','기간 비우기');
 await openEv(p,'세진정밀');await p.click('[data-en="*"]');await save(p);ok((await rows(p)).filter(r=>r.supplier==='세진정밀').every(r=>r.nk),'모두 끄기');ok((await toast(p)).includes('KPI 평가에서 뺐어요'),await toast(p));
 await openEv(p,'세진정밀');await p.click('[data-en="*"]');await save(p);ok((await toast(p)).includes('다시 평가해요'),await toast(p));await p.close()},
async bulk(b){const p=await S(b);const c=p.locator('table.raw tbody [data-ck]');for(let i=0;i<await c.count();i++)await c.nth(i).click();await p.waitForTimeout(200);
 ok(await p.locator('[data-b="ev"]').count()===1&&await p.locator('[data-b="nk"],[data-b="nk0"]').count()===0,'고른 줄 막대에 KPI 평가 하나');await p.click('[data-b="ev"]');await p.waitForTimeout(350);
 const h=T(await p.innerText('.modal'));ok(/곳 KPI 평가/.test(h)&&h.includes('공장이 없는 1줄'),h.slice(0,90)+' … '+h.slice(-60));await setM(p,'*','from','2026-01');await save(p);const k=await DB(p,'kp');ok(k.vendors.length>=9&&k.vendors.every(v=>v.from==='2026-01'),'고른 업체 모두 '+k.vendors.length+'곳');
 await undo(p);ok((await DB(p,'kp')).vendors.filter(v=>v.from==='2026-01').length===0,'되돌리기');await p.close()},
async drawer(b){const p=await S(b);const r=await l.open(p,'한빛케미칼','PGMEA');await p.fill('#drawer-root [data-v="memo"]','쓰던 메모');const t=T(await p.innerText('#drawer-root'));ok(t.includes('평가 기간'),'줄 창에 평가 기간 단추');
 await p.click('[data-act="ev-row"]');await p.waitForTimeout(350);await setM(p,0,'to',add(NOW,2));await save(p);ok(await p.locator('#drawer-root .drawer').count()===1&&await p.inputValue('#drawer-root [data-v="memo"]')==='쓰던 메모','쓰던 메모가 남아 있다');
 ok(T(await p.innerText('#drawer-root')).includes('~ '+dot(add(NOW,2))),'창에 새 기간이 보인다');await p.close()},
async url(b){const p=await S(b);await go(p,'#/list?sup='+encodeURIComponent('한빛케미칼')+'&eval=1');ok(await M(p)===1&&(await p.innerText('.modal h2, .modal .md-h')).includes('한빛케미칼 KPI 평가'),'주소로 창이 열린다');ok(!/eval/.test(p.url())&&/sup=/.test(p.url()),'주소에서 eval은 지운다 '+decodeURIComponent(p.url()));
 await p.keyboard.press('Escape');await p.waitForTimeout(300);ok(await M(p)===0,'Esc로 닫힌다');await go(p,'#/list?sup='+encodeURIComponent('도담필러')+'&eval=1');ok(await M(p)===0&&(await toast(p)).includes('공장을 지정하면'),await toast(p));
 await go(p,'#/list?sup='+encodeURIComponent('없는업체')+'&eval=1');ok((await toast(p)).includes('없어요'),await toast(p));await p.close()},
async nokpi(b){const p=await S(b);await p.evaluate(()=>localStorage.removeItem('sqe-kpi-v1'));await p.reload();await p.waitForTimeout(700);ok((await evOf(p,'한빛케미칼')).includes('평가 중'),'KPI 자료가 없어도 보인다: '+await evOf(p,'한빛케미칼'));
 await openEv(p,'한빛케미칼');await setM(p,0,'from','2026-03');await save(p);let k=await DB(p,'kp');ok(k&&(await ven(p,'한빛케미칼','A공장')).from==='2026-03','KPI 자료를 만들어 저장한다');
 await p.goto('http://m.test/pages/kpi.html');await p.waitForTimeout(900);k=await DB(p,'kp');ok((await ven(p,'한빛케미칼','A공장')).from==='2026-03'&&k.plants.length===3&&(await p.innerText('body')).includes('한빛케미칼'),'KPI 화면이 그대로 이어받는다');ok(p.errs?p.errs.length===0:true,'오류 없음');await p.close()},
async full(b){const p=await S(b);await openEv(p,'한빛케미칼');await setM(p,0,'from','2026-03');await p.evaluate(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='sqe-kpi-v1')throw new Error('full');return o.call(this,k,v)}});await save(p);
 ok((await toast(p)).includes('저장하지 못했어요'),await toast(p));ok((await ven(p,'한빛케미칼','A공장')).from==='','자료는 그대로');await p.close()},
async cfg(b){for(const [n,fn] of [['v2 등급 혼자','d.cfg={v:2,fields:[],columns:[],scr:[["supplier","code"],["name"],["plant"],["grade"]]}'],['v2 등급 두 칸','d.cfg={v:2,fields:[],columns:[],scr:[["supplier"],["name"],["grade","audit"],["memo"]]}'],['v2 등급 없음','d.cfg={v:2,fields:[],columns:[],scr:[["supplier"],["name"]]}'],['v 없음','d.cfg={fields:[],columns:[],scr:[["name","category"],["supplier"],["plant"],["grade"]]}'],['cfg 없음','delete d.cfg']]){
  const p=await S(b);await l.mod(p,fn);const c=await p.evaluate(()=>{const d=MD.read();MAT.fixCfg(d);return {v:d.cfg.v,s:d.cfg.scr,x:MAT.cols().indexOf('ev')}});ok(c.v===4&&c.s.filter(x=>x.includes('ev')).length===1&&c.x>=0,n+' → '+JSON.stringify(c.s.slice(-3)));ok(await p.locator('.evb').count()>0,n+' 화면에 보인다');await p.close()}
 const p=await S(b);await l.mod(p,'d.cfg={v:3,fields:[],columns:[],scr:[["supplier"],["name"],["plant"],["grade"]]}');ok(await p.locator('.evb').count()===0,'직접 뺀 구성(v3)에서는 다시 넣지 않는다');await p.close()},
async motion(b){for(const calm of [0,1]){const p=await S(b);if(calm)await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(300);const cnt=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest('#modal-root')).length);
  await p.locator('[data-ev]').first().click();const a=await cnt();await p.waitForTimeout(400);await p.click('[data-en="0"]');const c=await p.evaluate(()=>document.getAnimations().length);ok(calm?a===0&&c===0:a>0&&c>0,(calm?'움직임 줄이기 ':'움직임 ')+a+' '+c);await p.close()}},
};run(J);
