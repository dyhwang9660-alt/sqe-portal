// 저장하지 못할 때 (자료1·2): 성공했다고 알리지 않고, 화면에는 남고, 포털에 unsaved를 알리고 dump로 넘긴다
const L=require('./lib.js'),K=L.K;L.run('s1 저장 실패',async({cx,ok,same})=>{
 const p=await cx.tab('SQE_portal.html#/app/rm/issues/i-i1',1500),f=p.f;
 await p.evaluate(()=>{window.__m=[];addEventListener('message',e=>{const d=e.data||{};if(d.sqe==='unsaved'||d.sqe==='dump')window.__m.push(d)})});const M=()=>p.evaluate(()=>{const m=window.__m.slice();window.__m.length=0;return m});
 await f.fill('#cmp-text','멀쩡할 때');await p.ck('[data-act=hist-add]');same(await f.t(),['진행 이력을 기록했어요'],'저장되면 성공 알림');same(await M(),[],'저장이 되는 동안에는 unsaved를 보내지 않음');
 await K.fill(p);const raw0=await p.evaluate(()=>localStorage.getItem('sqe-mat-v1')),rm0=await p.evaluate(()=>localStorage.getItem('rm-issue-manager-v2'));
 const step=async(name,fn,chk)=>{await f.t();await fn();await p.w(250);const t=await f.t();ok(t.length&&t.every(x=>/저장하지 못했어요/.test(x)),name+': 실패 알림만',t);if(chk)ok(await chk(),name+': 화면에는 남음');ok(await p.evaluate(r=>localStorage.getItem('rm-issue-manager-v2')===r,rm0),name+': 저장된 글 그대로')};
 await step('기록',async()=>{await f.fill('#cmp-text','꽉 찼을 때 적은 글');await p.ck('[data-act=hist-add]')},async()=>(await p.mem('i1')).history.some(h=>h.text==='꽉 찼을 때 적은 글'));
 same(await M(),[{sqe:'unsaved',on:true}],'처음 실패할 때 unsaved on 한 번');
 await step('상태 바꾸기(상세)',async()=>{await p.ck('[data-act=st-menu]');await p.ck('[data-act=st-set][data-v="완료"]')},async()=>(await p.mem('i1')).status==='완료');
 same(await M(),[],'이미 on이면 다시 보내지 않음');
 await step('칸 바로 고치기',async()=>{await p.ck('[data-act=fedit][data-k=qty]');await f.fill('[data-fin=qty]','드럼 77개');await f.press('[data-fin=qty]','Enter')},async()=>(await p.mem('i1')).qty==='드럼 77개');
 const h0=(await p.mem('i1')).history.find(h=>h.text==='꽉 찼을 때 적은 글').id;
 await step('이력 고치기',async()=>{await p.hist('hist-edit',h0);await f.fill('[data-he=text]','고친 글');await p.ck('[data-act=hist-save]')},async()=>(await p.mem('i1')).history.some(h=>h.text==='고친 글'));
 await step('이력 지우기',async()=>{await p.hist('hist-del',h0)},async()=>!(await p.mem('i1')).history.some(h=>h.id===h0));
 await step('전체 수정',async()=>{await p.ck('[data-act=edit-issue]');await f.fill('[data-f=lotNo]','LOT-FULL');await p.ck('[data-act=form-save]')},async()=>(await p.mem('i1')).lotNo==='LOT-FULL');
 ok(!await f.locator('#modal-root .modal').count(),'저장하지 못해도 창은 닫힘 (예전에는 원자재 칸이 빈 채로 남음)');
 await step('목록에서 심각도',async()=>{await f.evaluate(()=>{document.querySelector('[data-act=cell-menu][data-k=severity][data-id=i2]').click()});await p.w(150);await f.evaluate(()=>{const b=[...document.querySelectorAll('.cpop [data-act=pop-set]')].find(x=>!x.classList.contains('sel')&&x.dataset.v);window.__sv=b.dataset.v;b.click()})},async()=>(await p.mem('i2')).severity===await f.evaluate(()=>window.__sv));
 await step('목록에서 상태',async()=>{await f.evaluate(()=>{document.querySelector('[data-act=cell-menu][data-k=status][data-id=i2]').click()});await p.w(150);await f.evaluate(()=>{[...document.querySelectorAll('.cpop [data-act=pop-set]')].find(x=>!x.classList.contains('sel')).click()})},async()=>(await p.mem('i2')).history.slice(-1)[0].status);
 await step('이슈 등록',async()=>{await p.go('#/issues/new?cat='+encodeURIComponent('용제')+'&name=PGMEA&sup='+encodeURIComponent('한빛케미칼')+'&plant='+encodeURIComponent('A공장'));await f.selectOption('[data-f=source]','VOC');await f.fill('[data-f=description]','꽉 찼을 때 등록');await p.ck('[data-act=form-save]')},async()=>f.evaluate(()=>window.__RM.state().issues.some(i=>i.description==='꽉 찼을 때 등록')));
 ok(/꽉 찼을 때 등록/.test(await f.locator('.drawer .dr-title').innerText()),'등록하면 상세가 열림');
 await step('이슈 삭제',async()=>{await p.go('#/issues/i-i4');await p.ck('[data-act=more-menu]');await p.ck('[data-act=delete-issue]')},async()=>!(await p.mem('i4')));
 await p.evaluate(()=>document.querySelector('.app-frame:not([hidden])').contentWindow.postMessage({sqe:'dump',id:'q1'},'*'));await p.w(200);const d=(await M()).find(x=>x.sqe==='dump');
 ok(d&&d.id==='q1','dump에 id를 붙여 답함',d&&d.id);ok(d&&d.text===await f.evaluate(()=>JSON.stringify(window.__RM.state())),'dump는 화면의 자료 그대로');const D=JSON.parse(d.text);ok(D.version===2&&D.issues.some(i=>i.lotNo==='LOT-FULL')&&!D.issues.some(i=>i.id==='i4'),'저장하지 못한 것이 모두 들어 있음');
 ok(await p.evaluate(r=>localStorage.getItem('sqe-mat-v1')===r,raw0),'raw data 그대로');
 /* 새로고침 물음 */ cx.asked();cx.answer=false;await f.click('#cmp-text').catch(()=>{});await p.reload({timeout:1500}).catch(()=>{});await p.w(300);ok(cx.asked().some(x=>/^beforeunload/.test(x)),'새로고침하면 물음');cx.answer=true;ok(!!(await p.mem('i1')),'취소하면 그대로');
 /* 자리가 나면 다음 저장에 함께 들어감 */
 await p.evaluate(()=>localStorage.removeItem('zz_fill'));await p.go('#/issues/i-i1');await M();await f.t();await f.fill('#cmp-text','자리가 난 뒤');await p.ck('[data-act=hist-add]');same(await f.t(),['진행 이력을 기록했어요'],'자리가 나면 성공 알림');same(await M(),[{sqe:'unsaved',on:false}],'unsaved off');
 const i1=await p.it('i1'),db=await p.db();ok(i1.lotNo==='LOT-FULL'&&i1.qty==='드럼 77개'&&i1.status==='완료'&&i1.history.some(h=>h.text==='자리가 난 뒤')&&!db.issues.some(i=>i.id==='i4')&&db.issues.some(i=>i.description==='꽉 찼을 때 등록'),'못 저장한 것까지 모두 저장됨',L.sh(i1));
 cx.asked();await p.reload();await p.w(600);ok(!cx.asked().length,'저장된 뒤에는 새로고침에 묻지 않음');
});
