/* 모양4와 같은 까닭: 폰에서 글이 두 줄이 되는데 높이가 고정돼 넘치는 곳 훑기 (샘플 자료, 긴 판정 이름) */
const T=require('./lib.js'),{ok}=T;
(async()=>{const b=await T.K.chromium.launch();const W=+(process.argv[2]||390);
const p=await T.start(b,'SQE_portal.html#/app/audit/audits',{vp:{width:W,height:844},t:1700,touch:true,seed:()=>{localStorage.clear()}});const f=T.frame(p),w=t=>p.waitForTimeout(t||500);
await f.evaluate(()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));s.lists.results.push('조건부 합격 뒤 석 달 안에 다시 심사');s.lists.planKinds=(s.lists.planKinds||[]).concat('고객 요구로 하는 특별 점검 일정');localStorage.setItem(k,JSON.stringify(s))});await p.reload();await w(1700);const g=T.frame(p);
const scan=async tag=>{const l=await g.evaluate(()=>{const o=[];document.querySelectorAll('#view *,.modal *,.drawer *').forEach(e=>{const c=getComputedStyle(e);if(!e.offsetHeight||c.overflow!=='visible'||e.closest('svg')||/^(TR|TBODY|TABLE|THEAD|OPTION|SELECT|UL|LI|DIV)$/.test(e.tagName))return;const r=document.createRange();r.selectNodeContents(e);const a=r.getBoundingClientRect(),q=e.getBoundingClientRect(),bg=c.backgroundColor!=='rgba(0, 0, 0, 0)'||parseFloat(c.borderTopWidth);if(bg&&(a.bottom>q.bottom-1||a.top<q.top+1)&&!e.matches(".cd *,.ce,.mx *")&&e.textContent.trim())o.push(e.tagName+'.'+e.className+' '+e.textContent.trim().slice(0,24)+' '+Math.round(a.height)+'/'+Math.round(q.height))});return [...new Set(o)].slice(0,12)});ok(!l.length,tag+': 칸 밖으로 넘친 글 없음',l)};
const go=async h=>{await g.evaluate(h=>location.hash=h,h);await w(700)};
await scan('이력');const ids=await g.evaluate(()=>JSON.parse(localStorage.getItem('sqe-audit-v1')).suppliers.map(s=>s.id));
for(const i of ids.slice(0,5)){await go('#/supplier/'+i);await scan('협력사 '+i)}
await go('#/materials');await scan('원자재별');await go('#/plan/list');await scan('일정 표');await go('#/dash');await scan('현황판');await go('#/data');await scan('데이터');await go('#/sheets');await scan('체크시트');
await go('#/audits');await g.locator('[data-act="new-audit"]').first().click();await w();await g.selectOption('#fSup',ids[0]);await w();await scan('등록 창');await g.locator('#fRes').scrollIntoViewIfNeeded();await p.screenshot({path:T.D+`s_${W}_res.png`});
p.on('dialog',d=>d.accept());await p.keyboard.press('Escape');await w();await go('#/plan/list');await g.locator('[data-act="pl-new"]').first().click();await w();await scan('일정 창');
await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
