// 모양1: 창 높이가 낮을 때 메뉴. 기능 하나씩 펼친 것은 네 크기에서 다 보이고, 네 기능을 모두 펼쳐 넘치면 더 있다는 표시가 보인다
const {start,ok,run,go,D,VER}=require('./k.js');
const see=p=>p.evaluate(()=>{const s=document.querySelector('.side'),f=document.querySelector('.side-foot'),t=f.getBoundingClientRect().top,c=getComputedStyle(f,'::before');const L=[...s.querySelectorAll('.ni,.si')].filter(e=>e.offsetParent);return{st:Math.round(s.scrollTop),sh:s.scrollHeight,ch:s.clientHeight,foot:Math.round(t),n:L.length,hid:L.filter(e=>e.getBoundingClientRect().bottom>t+1).map(e=>e.textContent.trim()),fade:c.content==='none'?0:+c.opacity,min:Math.min(...L.map(e=>e.offsetHeight))}});
run(async b=>{for(const vp of [[1280,720],[1366,768],[1536,730],[1440,900],...(process.env.MORE?[[1366,650],[1920,1080]]:[])]){const p=await start(b,'SQE_portal.html#/home',{vp:{width:vp[0],height:vp[1]},t:700}),w=vp.join('x');
for(const id of ['mat','rm','audit','kpi']){await go(p,'#/app/'+id,900);const r=await see(p);ok((vp[1]>=710?!r.hid.length:true)&&r.fade===(r.hid.length?1:0),w+' '+id+' 하나 '+JSON.stringify(r));if(id==='audit'&&(vp[1]===720||vp[1]===900))await p.screenshot({path:D+'m1_'+VER+'_'+vp[1]+'.png'})}
for(const id of ['mat','rm','audit','kpi']){const q=p.locator('[data-tog='+id+'][aria-expanded=false]');if(await q.count())await q.click();await p.waitForTimeout(120)}await p.waitForTimeout(500);
let r=await see(p);console.log('    ',w,'넷 모두',JSON.stringify(r));ok(r.hid.length?r.fade===1:r.fade===0,w+' 넷 모두: 가려진 줄 '+r.hid.length+'개, 더 있다는 표시 '+r.fade);
if(vp[1]===720)await p.screenshot({path:D+'m1_'+VER+'_all.png'});
await p.evaluate(()=>{const s=document.querySelector('.side');s.scrollTop=9999});await p.waitForTimeout(400);r=await see(p);ok(!r.hid.length&&r.fade===0,w+' 끝까지 굴리면 마지막 줄까지 보이고 표시는 사라짐 '+JSON.stringify([r.hid,r.fade]));
await p.context().close()}});
