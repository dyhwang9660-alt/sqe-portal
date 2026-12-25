/* 연결3: 위 숫자 칸 = 그 칸을 눌렀을 때 목록 건수. 포털에서 홈의 단추로 오는 길까지 */
const T=require('./lib.js'),{ok}=T;
(async()=>{const b=await T.K.chromium.launch();
const p=await T.start(b,'SQE_portal.html#/app/audit/audits',{vp:{width:1440,height:900},t:1800,after:()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));s.audits.push(Object.assign({},s.audits[1],{id:'z1',no:'AU-26-10',date:'2026-12-01',result:'',findings:[]}));s.audits.push(Object.assign({},s.audits[2],{id:'z2',no:'AU-25-11',date:'2025-03-01'}));localStorage.setItem(k,JSON.stringify(s))}});
let f=T.frame(p);const w=t=>p.waitForTimeout(t||450);
const see=()=>f.evaluate(()=>({st:[...document.querySelectorAll('.stat')].map(e=>[e.querySelector('span').textContent,+e.querySelector('b').textContent,e.classList.contains('on'),e.getAttribute('aria-pressed')]),n:+document.querySelector('.count b').textContent,rows:document.querySelectorAll('table.list tbody tr').length}));
const go=async h=>{await f.evaluate(h=>location.hash=h,h);await w(900)};
const press=async tag=>{for(const k of ['all','none','open','fail']){await f.locator('[data-austat="'+k+'"]').click();await w(700);const o=await see(),c=o.st.filter(x=>x[2]);ok(c.length===1&&c[0][1]===o.n&&o.rows===o.n,tag+' · '+(c[0]||[])[0]+' 칸 = 목록',[c.map(x=>x[1]),o.n])}};
let o=await see();console.log(JSON.stringify(o));await press('조건 없음');
await f.locator('[data-act="reset-f"]').first().click();await w();
await f.selectOption('[data-f="sup"]','s1');await w(700);o=await see();console.log('나래레진',JSON.stringify(o));ok(o.st[0][1]===o.n&&o.n===3,'협력사로 거르면 전체 칸도 그 협력사 것',o);await press('협력사');
await f.selectOption('[data-f="type"]','정기 AUDIT');await w(600);await press('협력사+유형');
await f.locator('[data-act="reset-f"]').first().click();await w();await f.selectOption('[data-f="cat"]','용제');await w(600);await press('종류');
await f.locator('[data-act="reset-f"]').first().click();await w();await f.fill('[data-f="q"]','동박');await w(1000);o=await see();ok(o.st[0][1]===o.n&&o.n===2,'찾기를 치면 숫자 칸도 바뀜',o);ok(await f.evaluate(()=>document.activeElement.getAttribute('data-f'))==='q','치던 칸에 초점 그대로');await press('찾기');
await f.locator('[data-act="reset-f"]').first().click();await w();
// 연도·월을 고르면 '전체' 칸이 켜져 있지 않다 (켜진 칸의 수 = 목록)
await f.selectOption('[data-f="y"]','2025');await w(600);o=await see();ok(o.n===2&&!o.st.some(x=>x[2]),'연도만 고르면 켜진 칸이 없음',o);
await f.selectOption('[data-f="r"]','FAIL');await w(600);o=await see();ok(!o.st.some(x=>x[2])&&o.n===1,'2025 FAIL은 올해 FAIL이 아님',o);
await f.selectOption('[data-f="y"]','2026');await w(600);o=await see();ok(o.st[3][2]&&o.st[3][1]===o.n,'2026 FAIL은 올해 FAIL 칸',o);
await f.selectOption('[data-f="m"]','10');await w(600);o=await see();ok(!o.st.some(x=>x[2]),'달까지 고르면 켜진 칸 없음',o);
// 홈의 업체 화면에서 '개선 미완료 지적'을 눌러 오기
for(const h of ['#/audits?open=1&s=s5','#/audits?open=1&s=s2','#/audits?y=2026&s=s2','#/audits?r=_none']){await go(h);o=await see();const c=o.st.filter(x=>x[2]);ok(c.every(x=>x[1]===o.n),h+' 켜진 칸 = 목록',[c,o.n])}
// 엑셀 받기도 그대로: 지금 목록만
const ex=await f.evaluate(()=>document.querySelector('[data-act="xls-filter"]')!==null);ok(ex,'엑셀 단추 있음');
ok(!p.errs.length,'화면 오류 없음',p.errs);await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
