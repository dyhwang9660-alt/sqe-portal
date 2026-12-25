// 자료1: 진짜 화면으로. 저장 공간을 채우고 화면에서 적은 것이 전체 백업에 들어가는지 (그 화면이 unsaved를 보낼 때만)
const {start,ok,run,go,fill,frame,D,KEY}=require('./k.js'),fs=require('fs');const want=process.argv.slice(2);
const foot=p=>p.evaluate(()=>document.querySelector('#saved').textContent),toast=p=>p.evaluate(()=>{const t=document.querySelector('#toast');return t.classList.contains('show')?t.textContent:''});
const W='꽉찼을때적은글';
const write={
 audit:async(p,f)=>{await f.evaluate(()=>location.hash='#/materials');await p.waitForTimeout(500);await f.locator('[data-fav="s0"]').last().click()},
 kpi:async(p,f)=>{await f.evaluate(()=>location.hash='#/reply');await p.waitForTimeout(700);const t=f.locator('textarea:visible').first();if(await t.count()){await t.fill(W);await t.blur()}else console.log('글 칸 없음',(await f.innerText('body')).slice(0,300))},
 rm:async(p,f)=>{await go(p,'#/app/rm/issues/i-'+await p.evaluate(()=>JSON.parse(localStorage.getItem('rm-issue-manager-v2')).issues[0].id),900);await f.fill('#cmp-text',W);await f.click('[data-act=hist-add]')},
 mat:async(p,f)=>{await f.evaluate(()=>location.hash='#/new');await p.waitForTimeout(900);await f.fill('#drawer-root [data-v=name], #modal-root [data-v=name]',W);await f.fill('#drawer-root [data-v=supplier], #modal-root [data-v=supplier]','가나다');await f.evaluate(()=>{const b=[...document.querySelectorAll('#drawer-root button, #modal-root button')].find(b=>/^(저장|추가|등록)/.test(b.innerText.trim())&&b.offsetParent);b.click()})},
};
run(async b=>{for(const k of want){const p=await start(b,'SQE_portal.html#/app/'+k,{t:1800});const f=frame(p,k);await fill(p,0);await write[k](p,f);await p.waitForTimeout(700);await p.screenshot({path:D+'r1_'+k+'.png'});
ok(await foot(p)==='저장하지 못한 기록이 있어요',k+' 왼쪽 아래: '+await foot(p));await p.evaluate(()=>document.querySelector('#btnBk').click());await p.waitForTimeout(400);const w=p.waitForEvent('download');await p.click('#modal-root [data-bk=take]');const x=JSON.parse(fs.readFileSync(await(await w).path(),'utf8'));await p.waitForTimeout(200);
ok((k==='audit'?x.data.audit.suppliers.find(s=>s.id==='s0').fav===true:JSON.stringify(x.data[k]).includes(W)),k+' 전체 백업에 방금 적은 글이 있음 · '+await toast(p));ok(!(await p.evaluate(k=>localStorage.getItem(k),KEY[k])).includes(W),k+' (저장된 자료에는 없음)');
await p.evaluate(()=>localStorage.removeItem('zz_fill'));await p.keyboard.press('Escape');await p.context().close()}});
