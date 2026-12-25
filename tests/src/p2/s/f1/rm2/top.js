// 폰(포털 안)에서 이슈 창 머리의 단추가 다 보이는지, 넘치는 칸이 있는지
const {run,K}=require('./lib.js');const w=+(process.argv[2]||390),out=process.argv[3]||'top';
run('top '+w,async({open,ok})=>{const p=await open('SQE_portal.html#/app/rm/issues',{t:2200,vp:{width:w,height:844}});const f=K.frame(p,'rm');
 await f.evaluate(()=>location.hash='#/issues/i-i9');await p.waitForTimeout(800);
 const r=await f.evaluate(()=>{const d=document.querySelector('.drawer').getBoundingClientRect();return [...document.querySelectorAll('.dr-top>*,.dr-top button')].map(e=>{const b=e.getBoundingClientRect();return[e.getAttribute('data-act')||e.className,Math.round(b.left),Math.round(b.right),Math.round(b.top),b.right<=d.right+.5]}).concat([['drawer',Math.round(d.left),Math.round(d.right),innerWidth]])});console.log(JSON.stringify(r));
 ok(r.every(x=>x[4]!==false),'이슈 창 머리 단추가 창 안에');await p.screenshot({path:'out/'+out+'.png'});
 await f.locator('.dr-top [data-act=more-menu]').click();await p.waitForTimeout(250);await p.screenshot({path:'out/'+out+'_m.png'});await f.locator('.dr-top [data-act=more-menu]').click();
 await f.locator('.dr-top [data-act=drawer-close]').click();await p.waitForTimeout(400);ok(!await f.locator('.drawer').count(),'X로 닫힘');
 await f.locator('[data-act=export]').click();await p.waitForTimeout(400);const o=await f.evaluate(()=>{const m=document.querySelector('.modal'),b=m.getBoundingClientRect();const mb=m.querySelector('.mb');return [mb.scrollWidth-mb.clientWidth,[...m.querySelectorAll('.optlist *')].filter(e=>e.getBoundingClientRect().right>b.right).map(e=>e.textContent)]});ok(o[0]<=0&&!o[1].length,'엑셀 창에 넘치는 글 없음',o);await p.screenshot({path:'out/'+out+'_x.png'});
});
