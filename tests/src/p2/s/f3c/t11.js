/* 11: 이슈 목록을 조건 주소로 연 뒤 새로 고쳐도 조건이 남는다. 뒤로·앞으로, 다른 화면, 조건을 고친 뒤도 */
const {start,frame,go,hash,ok,seed2,run}=require('./h.js');const E=encodeURIComponent;
run('새로 고침',async b=>{
 const p=await start(b,'SQE_portal.html#/home?sup='+E('아토캠'),{seed:seed2,t:1200});
 const st=async()=>{const f=frame(p,'rm');return f?f.evaluate(()=>({n:+(document.querySelector('#list-cnt b')||{}).textContent||0,rows:document.querySelectorAll('#tbl tbody tr[data-id], #tbl tbody tr[data-act]').length,reset:!(document.querySelector('#reset-f')||{hidden:true}).hidden,h:location.hash})):null};
 const re=async()=>{await p.reload();await p.waitForTimeout(1300)};
 const all=(await p.evaluate(()=>JSON.parse(localStorage['rm-issue-manager-v2']).issues.length));
 /* 홈의 숫자를 눌러 연 것 */
 const link=p.locator('#view a[href*="issues/f?maker="]').first(),href=await link.getAttribute('href');await link.click();await p.waitForTimeout(1300);
 let a=await st();ok(a.n>0&&a.n<all&&await hash(p)==='#/app/rm','홈의 숫자로 연 목록은 거른 것 '+a.n+'/'+all+'건',a);const n1=a.n;
 await re();a=await st();ok(a.n===n1&&a.reset,'새로 고쳐도 '+n1+'건 그대로',a);ok(await hash(p)==='#/app/rm','주소는 전처럼 짧다',await hash(p));
 await re();a=await st();ok(a.n===n1,'두 번 새로 고쳐도 그대로',a);
 await p.goBack();await p.waitForTimeout(900);ok((await hash(p)).startsWith('#/home?sup='),'새로 고친 뒤 뒤로 → 보던 홈 화면',await hash(p));
 await p.goForward();await p.waitForTimeout(900);a=await st();ok(await hash(p)==='#/app/rm'&&a.n===n1,'앞으로 → 그 목록',a);
 /* 조건을 고치면 처음 조건으로 되돌아가지 않는다 */
 await frame(p,'rm').click('[data-act="reset-filters"]');await p.waitForTimeout(400);a=await st();ok(a.n===all,'초기화하면 모두 '+all+'건',a);await re();a=await st();ok(a.n===all,'초기화한 뒤 새로 고치면 모두',a);
 /* 다른 조건 주소들 */
 for(const h of ['month','st-_open','st-'+E('완료'),'f?sup='+E('나래레진')+'&st=_open','q-d8','f?q=PGMEA']){await go(p,'#/app/rm/issues/'+h,900);const x=await st();await re();a=await st();ok(a.n===x.n,'issues/'+decodeURIComponent(h)+' → '+x.n+'건, 새로 고친 뒤 '+a.n+'건',[x,a])}
 /* 글로 찾다가 새로 고침: 고친 조건은 전처럼 풀린다 (처음 조건으로 되살아나지 않는다) */
 await go(p,'#/app/rm/issues/f?sup='+E('나래레진'),900);await frame(p,'rm').fill('#q','경화');await p.waitForTimeout(500);await re();a=await st();ok(a.n===all,'조건을 더 고친 뒤 새로 고치면 전처럼 모두',a);
 /* 다른 화면으로 갔다가 새로 고침 */
 await go(p,'#/app/rm/issues/f?maker='+E('아토캠'),900);await go(p,'#/app/audit/audits',1200);await re();ok(await hash(p)==='#/app/audit'&&!!frame(p,'audit')&&!frame(p,'rm'),'AUDIT에서 새로 고치면 AUDIT',await hash(p));
 await go(p,'#/app/rm/issues',1200);a=await st();ok(a.n===all,'그 뒤 메뉴로 이슈 목록을 열면 모두',a);
 await go(p,'#/app/rm/issues/f?maker='+E('아토캠'),900);await go(p,'#/home',700);await re();await p.evaluate(()=>{location.hash='#/app/rm'});await p.waitForTimeout(1300);a=await st();ok(a.n===all,'홈에서 새로 고친 뒤 기능 이름으로 열면 모두',a);
 /* 화면 안에서 현황판으로 갔다가 */
 await go(p,'#/app/rm/issues/f?maker='+E('아토캠'),900);await frame(p,'rm').evaluate(()=>{location.hash='#/dash'});await p.waitForTimeout(600);await re();a=await st();ok(a.h==='#/dash','현황판에서 새로 고치면 현황판',a);
 /* 상세 주소는 조건이 아니다 */
 const id=await p.evaluate(()=>JSON.parse(localStorage['rm-issue-manager-v2']).issues[3].id);await go(p,'#/app/rm/issues/i-'+E(id),900);await re();a=await st();ok(a.n===all&&!await frame(p,'rm').locator('#drawer-root .drawer').count(),'이슈 하나를 연 주소는 전처럼 목록으로',a);
 /* 조건 주소를 새 창에서 바로 연 것 */
 const q=await p.context().newPage();await q.goto('http://m.test/SQE_portal.html#/app/rm/issues/f?maker='+E('아토캠'));await q.waitForTimeout(1300);const c=async()=>+(await frame(q,'rm').innerText('#list-cnt b')),x=await c();await q.reload();await q.waitForTimeout(1300);ok(x>0&&x<all&&await c()===x,'새 창에서 바로 연 조건 주소도 새로 고침에 남음 '+x+'건',await c());
});
