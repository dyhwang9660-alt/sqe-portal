const {K,ok,run,go,anims,D}=require('./k.js');run(async b=>{const p=await K.start(b,'SQE_portal.html#/home',{vp:{width:1440,height:900}});
await p.screenshot({path:D+'h1.png'});console.log(await p.textContent('#saved'));
await go(p,'#/home?sup='+encodeURIComponent('한빛케미칼'),900);await p.screenshot({path:D+'sup.png'});
await go(p,'#/home?mat=PGMEA',900);await p.screenshot({path:D+'mat.png'});
await p.click('#btnBk');await p.waitForTimeout(60);console.log(await anims(p));await p.waitForTimeout(400);await p.screenshot({path:D+'bk1.png'});
})
