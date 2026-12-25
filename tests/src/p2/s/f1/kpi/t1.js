/* 건수 이름·감점 거르기·표시·mat= */
const {chromium,start,frame,DB}=require('@WORK@/p2/s/aud/kit.js');const D=__dirname+'/';
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
(async()=>{const b=await chromium.launch();const errs=[];
const p=await start(b,'SQE_portal.html#/app/kpi/score',{t:1500});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});let f=frame(p,'kpi');
const S=()=>f.evaluate(()=>({rows:document.querySelectorAll('#view tr[data-row]').length,sups:new Set([...document.querySelectorAll('#view tr[data-row] .nm>button')].map(x=>x.textContent)).size,n:Object.fromEntries([...document.querySelectorAll('.stat [data-n]')].map(x=>[x.dataset.n,+x.textContent])),u:Object.fromEntries([...document.querySelectorAll('.stat [data-u]')].map(x=>[x.dataset.u,x.textContent])),on:(document.querySelector('.stat.on span')||{}).textContent,fine:(document.querySelector('.fine')||{}).textContent||'',chip:(document.querySelector('.fchip')||{}).textContent||'',tot:[...document.querySelectorAll('#view .tot')].map(x=>+x.textContent)}));
const w=t=>p.waitForTimeout(t||500);
let s=await S();ok(s.rows===12&&s.n.low===12&&s.tot.every(x=>x<100),'감점: 수 12 = 줄 12, 100점 없음');ok(s.u.low==='제조사 '+s.sups+'곳','업체 수도 줄에서 센 것과 같음 '+s.u.low);ok(s.fine==='감점 없이 입력한 2건도 보기',s.fine);
await f.click('.fine');await w(60);const an=await f.evaluate(()=>document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('tr[data-row]')).length);ok(an>0,'나타난 줄에 움직임 '+an);await w();s=await S();ok(s.rows===14&&s.fine==='감점 없이 입력한 2건 숨기기'&&s.n.low===12,'눌러서 보면 14줄 · '+s.fine);await f.click('.fine');await w();
await f.click('[data-f="score:b"]');await w();s=await S();ok(s.rows===4&&s.n.b===4&&s.u.b==='제조사 '+s.sups+'곳'&&!s.fine,'B등급 이하 4 = 줄 4 · '+s.u.b);
await f.click('[data-f="score:all"]');await w();s=await S();ok(s.rows===14&&s.n.all===14&&s.u.all==='제조사 7곳'&&s.on.startsWith('전체 평가'),'전체 평가 14건 · '+s.u.all);
await f.click('[data-f="score:low"]');await w();
/* 원자재 종류를 골라도 수 = 줄 */
await f.selectOption('#fcat','용제');await w();s=await S();ok(s.rows===s.n.low&&s.rows>0&&s.rows<12,'종류를 고르면 수도 함께 '+s.n.low+' = '+s.rows);await f.selectOption('#fcat','');await w();
/* 입력하면 그 줄은 남고 수만 바뀜 */
const id=await f.evaluate(()=>document.querySelector('#view tr[data-row]').dataset.v);await f.fill('tr[data-v="'+id+'"] [data-k="rate"]','0');await w(700);s=await S();ok(s.n.low===11&&s.rows===12&&s.fine.includes('2건'),'0으로 고치면 감점 11, 적던 줄은 그대로 '+s.rows+'줄');
await f.click('[data-m="-1"]');await w();await f.click('[data-m="1"]');await w();s=await S();ok(s.rows===11&&s.n.low===11&&s.fine.includes('3건'),'다시 열면 11 = 11줄, 접힌 것 3건');
await f.click('.fine');await w();await f.fill('tr[data-v="'+id+'"] [data-k="rate"]','2.5');await w(700);s=await S();ok(s.n.low===12&&s.fine.includes('2건'),'보는 채로 고치면 글도 바뀜: '+s.fine);await f.click('.fine');await w();
/* 공장 */
await f.click('#pp button:nth-child(2)');await w();s=await S();ok(s.rows===s.n.low&&s.n.all===s.u.all.replace(/\D/g,'')*1,'한 공장이면 건수 = 업체 수 '+s.n.all);
/* 홈에서 온 것처럼: 공장을 골라 두었어도 홈의 수와 같은 줄 */
await p.evaluate(()=>location.hash='#/home');await w();await p.evaluate(()=>location.hash='#/app/kpi/score?ym=2026-12&f=low');await w(900);s=await S();ok(s.rows===12&&s.n.low===12,'홈에서 감점을 누르면 고르던 공장이 풀려 12줄');
/* mat= */
const raw=await DB(p,'mat'),kp=await DB(p,'kpi');const pl=Object.fromEntries(kp.plants.map(x=>[x.id,x.name]));
for(const [mat,q] of [['PGMEA','&f=all'],['PGMEA','&f=b'],['pg mea','']]){const set=new Set(raw.rows.filter(r=>r.name.toLowerCase()===mat.replace(/\s/g,'').toLowerCase()).map(r=>r.supplier+'|'+r.plant));
await p.evaluate(()=>location.hash='#/home');await w(400);await p.evaluate(h=>location.hash=h,'#/app/kpi/score?ym=2026-12'+q+'&mat='+encodeURIComponent(mat));await w(900);s=await S();
const got=await f.evaluate(()=>[...document.querySelectorAll('#view tr[data-row]')].map(t=>t.dataset.v));const names=got.map(i=>{const v=kp.vendors.find(x=>x.id===i);return v.name+'|'+pl[v.plant]});ok(names.length>0&&names.every(x=>set.has(x)),mat+q+' → '+names.join(', '));
ok(s.chip==='원자재 '+mat,'걸린 조건이 보임: '+s.chip);if(q!=='&f=b')ok(names.length===set.size&&s.n.all===set.size&&s.on.startsWith('전체 평가'),'raw data의 업체·공장 '+set.size+'곳과 같음');else ok(s.rows===s.n.b,'B등급 이하 수 = 줄 수 '+s.n.b)}
await p.screenshot({path:D+'mat1.png'});
await f.click('[data-m="-1"]');await w();s=await S();ok(!!s.chip,'달을 바꿔도 조건은 남음');
await f.click('.fchip');await w(60);const an2=await f.evaluate(()=>document.getAnimations().length);await w();s=await S();ok(!s.chip&&s.n.all===14,'누르면 풀림, 전체 '+s.n.all+' (움직임 '+an2+')');ok(!(await f.evaluate(()=>location.hash)).includes('mat='),'주소에서도 지워짐 '+await f.evaluate(()=>location.hash));
await f.evaluate(()=>location.reload());await w(1200);f=frame(p,'kpi');s=await S();ok(!s.chip,'새로 고쳐도 다시 걸리지 않음');
await p.evaluate(()=>location.hash='#/home');await w(300);await p.evaluate(h=>location.hash=h,'#/app/kpi/score?ym=2026-12&f=b&mat='+encodeURIComponent('없는"<원자재>&1'));await w(900);const t=await f.textContent('#view .empty');ok(/이 달에 평가하는 .* 제조사가 없어요/.test(t)&&await f.isVisible('.fchip'),'모르는 원자재: '+t.slice(0,60));
/* 다른 화면으로 갔다 오면 풀림, 업체를 찾아 넣으면 풀림 */
await p.evaluate(()=>location.hash='#/home');await w(300);await p.evaluate(h=>location.hash=h,'#/app/kpi/score?ym=2026-12&f=b&mat=PGMEA');await w(900);await f.fill('#add','도담');await w(200);await f.press('#add','Enter');await w(700);s=await S();ok(!s.chip&&await f.evaluate(()=>document.activeElement.dataset.k)==='rate','조건 밖의 업체를 찾아 넣으면 조건이 풀리고 그 칸으로');
/* 표시 */
await p.evaluate(()=>{const d=JSON.parse(localStorage['sqe-mat-v1']);d.rows.forEach(r=>{if(r.supplier==='나래레진'&&r.plant==='B공장')r.nk=1;if(r.supplier==='온새미테크')r.off='2026-12-20';if(r.supplier==='라온포일'&&r.plant==='A공장')r.chk='이슈'});localStorage['sqe-mat-v1']=JSON.stringify(d)});
await p.evaluate(()=>location.hash='#/home');await w(300);await f.evaluate(()=>location.reload());await w(1000);await p.evaluate(()=>location.hash='#/app/kpi/score?ym=2026-12&f=all');await w(900);f=frame(p,'kpi');
const tg=()=>f.evaluate(()=>{const o={};let pl='';document.querySelectorAll('#view tbody tr').forEach(t=>{if(t.classList.contains('gp'))pl=t.querySelector('.r').firstChild.textContent;const g=t.querySelector('.nm .tg');if(g)o[pl+' '+t.querySelector('.nm button').textContent]=[...t.querySelectorAll('.tg')].map(x=>x.textContent).join('+')});return o});
let g=await tg();console.log('    ',JSON.stringify(g));ok(g['B공장 나래레진']==='평가 제외'&&g['C공장 온새미테크']==='거래 종료'&&g['A공장 라온포일']==='확인 필요'&&!g['B공장 라온포일'],'월별 평가: 업체 이름 옆 표시 셋');s=await S();ok(s.n.all===14,'세는 수는 그대로 14');await p.screenshot({path:D+'tag1.png'});
await p.evaluate(()=>location.hash='#/app/kpi/reply');await w(800);g=await tg();ok(g['A공장 라온포일']==='확인 필요','대응 표에도 '+JSON.stringify(g));
await p.evaluate(()=>location.hash='#/app/kpi/trend');await w(900);await f.click('[data-f="trend:all"]');await w();g=await tg();ok(Object.keys(g).length===5,'추이 표에도 (자료에 있던 둘까지) '+JSON.stringify(g));const tr=await S();ok(tr.rows===tr.n.all&&tr.u.all==='제조사 '+tr.sups+'곳','추이: 전체 '+tr.n.all+'건 = 줄 '+tr.rows+' · '+tr.u.all);await p.screenshot({path:D+'trend1.png'});await f.click('[data-f="trend:low"]');await w();const t2=await S();ok(t2.rows===t2.n.low,'추이: 감점된 적 있음 '+t2.n.low+' = '+t2.rows);
await f.selectOption('#fcat','용제');await w();const t3=await S();ok(t3.rows===t3.n.low&&t3.rows<t2.rows,'추이: 종류를 골라도 수 = 줄 '+t3.rows);
ok(errs.length===0,'콘솔 오류 '+JSON.stringify(errs));await b.close();console.log('--- '+n+'개 중 실패 '+bad)})().catch(e=>{console.log('ERR',e);process.exit(1)});
