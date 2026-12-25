/* 띠가 보이는 자리에서 움직임(390·1440), 움직임 줄이기에서는 아무것도 움직이지 않음 */
const K=require('./k.js'),{ok}=K,W=+process.env.W||390,mo=process.env.MO!=='0';K.go(async cx=>{await cx.seed(K.seedx);
 const p=await cx.open('host?%23/score?ym=2026-12&f=all',1200);const f=p.K();
 const watch=s=>f.evaluate(s=>{window.__m=0;const t=Date.now();(function g(){window.__m=Math.max(window.__m,document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.target&&(a.effect.target.closest(s)||s==='html')&&a.effect.getTiming().duration>1).length);if(Date.now()-t<1300)requestAnimationFrame(g)})()},s);
 const got=()=>f.evaluate(()=>window.__m);
 await K.fill(p);await watch('#notice');await f.evaluate(()=>{const e=document.querySelector('tr[data-row] [data-k=why]');e.value='긴 이유 '.repeat(80);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));scrollTo(0,0)});await p.waitForTimeout(1500);
 ok(/저장하지 못한/.test(await f.evaluate(()=>document.querySelector('#notice').textContent)),'(전제) 띠가 보임');let m=await got();ok(mo?m>0:!m,(mo?'띠가 움직임':'띠가 움직이지 않음'),m);await K.free(p);
 const step=async(t,s,fn)=>{await watch(s);await fn();await p.waitForTimeout(1400);const m=await got();ok(mo?m>0:!m,t+(mo?' 움직임':' 움직이지 않음'),m)};
 await f.evaluate(()=>location.hash='#/score?ym=2026-12&f=all&mat=PGMEA');await p.waitForTimeout(900);
 await step('엑셀 받기 창','#modal-root',()=>f.click('[data-act=xls-month]'));
 await step('고른 표시(다른 것 고르기)','.opt',()=>f.click('input[value=all]')).catch(()=>{});
 await p.keyboard.press('Escape');await p.waitForTimeout(500);
 await step('조건 이름표','.fbar',()=>f.click('a.stat[href*=reply]'));
 await step('조건을 지울 때 줄','#view',()=>f.click('.fchip'));
},{vp:{width:W,height:W<800?844:900},motion:mo});
