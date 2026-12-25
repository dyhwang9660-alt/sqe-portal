/* 제목 줄·공장 줄이 위에 붙는지 (PC·좁은 창·폰), 옆으로 밀기, 찾기 목록, 구성 편집 미리보기 */
const {chromium,start,frame}=require('@WORK@/p2/s/aud/kit.js');const D=__dirname+'/';
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
const info=()=>{const v=document.querySelector('#view'),w=v.querySelector('.tw'),bar=document.querySelector('#bar').getBoundingClientRect().bottom,fit=w.classList.contains('fit'),p=v.querySelector('.hpin');
const hs=[...(fit?w:p||w).querySelectorAll('th')].map(x=>x.getBoundingClientRect()),td=[...w.querySelectorAll('tr[data-row]')].map(r=>[...r.children].map(c=>c.getBoundingClientRect())).filter(r=>r[0].top>bar+90)[0]||[];
let y=bar+20,x=document.querySelector('.main').getBoundingClientRect().left+60,e=document.elementFromPoint(x,y),vis=fit?getComputedStyle(w.querySelector('th')).visibility:p?getComputedStyle(p.firstChild).visibility:'없음';
const gps=[...w.querySelectorAll('tr.gp')],cur=gps.filter(g=>[...w.querySelectorAll('tr[data-row]')].some(r=>0)||1);
return {fit,bar,headTop:hs[0]&&hs[0].top,vis,dx:td.length?Math.max(...td.map((c,i)=>hs[i]?Math.abs(c.left-hs[i].left):99)):null,plant:fit?null:p&&p.lastChild.textContent,over:w.scrollWidth-w.clientWidth,mainOver:document.querySelector('.main').scrollWidth-document.querySelector('.main').clientWidth}};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [W,H] of [[1440,900],[1280,800],[1024,768],[390,844]]){const p=await start(b,'SQE_portal.html#/app/kpi/score',{vp:{width:W,height:H},t:1500});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});const f=frame(p,'kpi');
const go=async y=>{await f.evaluate(y=>{document.querySelector('.main').scrollTop=y},y);await p.waitForTimeout(150)};
await go(620);let i=await f.evaluate(info);ok(i.vis==='visible'&&Math.abs(i.headTop-i.bar)<1.5&&i.dx<1.5,W+': 제목 줄이 위에 붙고 칸이 맞음 '+JSON.stringify(i));ok(i.mainOver<=0,W+': 화면 전체는 옆으로 밀리지 않음');
/* 공장 이름 */
const pl=await f.evaluate(()=>{const b=document.querySelector('#bar').getBoundingClientRect().bottom,m=document.querySelector('.main').getBoundingClientRect();const e=document.elementsFromPoint(m.left+45,b+62).find(x=>x.closest('.gp,.hpin'));let real='';document.querySelectorAll('#view .tw tbody tr').forEach(t=>{if(t.classList.contains('gp'))t._n=t.querySelector('.r').firstChild.textContent});let cur='';for(const t of document.querySelectorAll('#view .tw tbody tr')){if(t.classList.contains('gp'))cur=t._n;else if(t.getBoundingClientRect().bottom>b+88){real=cur;break}}const h=document.querySelector('.hpin p');return [real,h?h.textContent:(e&&e.closest('.gp')?e.closest('.gp')._n:'')]});ok(pl[0]===pl[1],W+': 붙은 공장 이름이 지금 줄의 공장 '+pl);
await p.screenshot({path:D+'st'+W+'.png'});
if(!i.fit){await f.evaluate(()=>{document.querySelector('#view .tw').scrollLeft=170});await p.waitForTimeout(200);const j=await f.evaluate(info);ok(j.dx<1.5,W+': 옆으로 밀어도 칸이 맞음 '+j.dx);await p.screenshot({path:D+'st'+W+'x.png'});
await f.evaluate(()=>{const t=document.querySelectorAll('#view [data-k="rate"]')[7];t.value='3.75';t.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(250);const k=await f.evaluate(()=>[document.querySelector('#view .tw').scrollLeft]);ok(k[0]===Math.min(170,i.over),W+': 적어도 옆으로 민 자리가 그대로 '+k);const q=await f.evaluate(info);ok(q.dx<1.5,W+': 적은 뒤에도 칸이 맞음 '+q.dx)}
/* 끝까지·맨 위 */
await go(0);const top=await f.evaluate(()=>{const p=document.querySelector('.hpin');return !p||!p.classList.contains('on')});ok(top,W+': 맨 위에서는 사본이 안 보임');
/* 찾기 목록이 위에 */
await go(120);await f.fill('#add','공');await p.waitForTimeout(100);await f.fill('#add','레');await p.waitForTimeout(200);const s=await f.evaluate(()=>{const g=document.querySelector('#sug'),r=g.getBoundingClientRect(),e=document.elementFromPoint(r.left+40,Math.min(r.top+Math.min(r.height,90)-12,innerHeight-4));return !g.hidden&&!!e&&!!e.closest('#sug')});ok(s,W+': 찾기 목록이 제목 줄보다 위');await f.press('#add','Escape');await f.fill('#add','');
/* 위쪽 칸으로 옮겨 가도 붙은 줄 밑에 숨지 않음 */
await go(W===390?1100:620);const hid=await f.evaluate(async()=>{const b=document.querySelector('#bar').getBoundingClientRect().bottom,l=[...document.querySelectorAll('#view [data-k="rate"]')].filter(x=>x.getBoundingClientRect().bottom<b).pop();if(!l)return 'x';l.focus();await new Promise(r=>setTimeout(r,120));const r=l.getBoundingClientRect(),e=document.elementFromPoint(r.left+10,r.top+4);return e===l});ok(hid===true,W+': 위로 옮겨 간 칸이 가려지지 않음 '+hid);
if(W===1440||W===390){await p.evaluate(()=>location.hash='#/app/kpi/reply');await p.waitForTimeout(900);await go(700);i=await f.evaluate(info);ok(i.vis==='visible'&&Math.abs(i.headTop-i.bar)<1.5,W+': 대응 표도 붙음');await p.screenshot({path:D+'rp'+W+'.png'});
await p.evaluate(()=>location.hash='#/app/kpi/trend');await p.waitForTimeout(900);await go(W===390?1100:760);i=await f.evaluate(info);ok(i.vis==='visible'&&Math.abs(i.headTop-i.bar)<1.5,W+': 추이 표도 붙음');await p.screenshot({path:D+'tr'+W+'.png'});
await p.evaluate(()=>location.hash='#/app/kpi/config');await p.waitForTimeout(900);const c=await f.evaluate(()=>[...document.querySelectorAll('#view table th')].map(x=>getComputedStyle(x).position).filter(x=>x==='sticky').length+' '+document.querySelectorAll('.hpin').length+' '+document.querySelector('.main').style.scrollPaddingTop);ok(c==='0 0 ',W+': 구성 편집 미리보기는 그대로 ['+c+']');await p.screenshot({path:D+'cf'+W+'.png'});
await f.evaluate(()=>{const t=[...document.querySelectorAll('#view button')].find(x=>x.textContent==='엑셀');t&&t.click()});await p.waitForTimeout(500);await p.screenshot({path:D+'cx'+W+'.png'})}
await p.close()}
ok(!errs.length,'콘솔 오류 '+JSON.stringify(errs));await b.close();console.log('--- '+n+'개 중 실패 '+bad)})().catch(e=>{console.log('ERR',e);process.exit(1)});
