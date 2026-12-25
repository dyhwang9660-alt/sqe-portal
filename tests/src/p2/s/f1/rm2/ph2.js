// 폰(포털 안): 남은 줄 알림과 단추, 새 요소 움직임, 창 안 Tab
const {run,K}=require('./lib.js');
run('ph2',async({open,ok})=>{const p=await open('SQE_portal.html#/app/rm/issues/i-i9',{t:2300,vp:{width:390,height:844}});let f=K.frame(p,'rm');const m='#modal-root ';
 const set=async o=>{for(const k in o){await f.locator(m+'[data-f="'+k+'"]').selectOption(o[k]);await p.waitForTimeout(80)}};
 for(const pl of ['C공장','B공장']){await f.locator('[data-act=edit-issue]').click();await p.waitForTimeout(300);await set({plant:pl});await f.locator(m+'[data-act=form-save]').click();await p.waitForTimeout(500)}
 const t=await f.evaluate(()=>{const a=document.querySelector('#toast'),b=a.getBoundingClientRect(),c=a.querySelector('button').getBoundingClientRect();return [a.textContent,Math.round(b.left),Math.round(b.right),Math.round(c.right),innerWidth]});console.log('  ',t);ok(t[1]>=0&&t[2]<=t[4]&&t[3]<=t[2],'알림이 화면 안',t);await p.screenshot({path:'out/ph2.png'});
 let out=0;for(let i=0;i<30;i++){await p.keyboard.press('Tab');const x=await f.evaluate(()=>!!document.activeElement.closest('#drawer-root'));if(!x)out++}ok(!out,'폰 이슈 창 Tab',out);
 await f.locator('[data-act=drawer-close]').click();await p.waitForTimeout(500);
 await f.locator('[data-act=filt-toggle]').click();await p.waitForTimeout(40);const an=await f.evaluate(()=>document.getAnimations().map(a=>a.effect&&a.effect.target).filter(Boolean).map(e=>e.className||e.tagName));ok(an.some(x=>/fsel/.test(x)),'새로 나온 조건 칸이 움직임',an.slice(0,8));
});
