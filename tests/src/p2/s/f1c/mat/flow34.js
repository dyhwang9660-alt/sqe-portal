// flow3: 포털 주소로 들어오다 취소하면 메뉴 표시가 지금 화면으로. flow4: 칸에 초점을 둔 채 뒤로 → 확인해도 오류가 없는지
const K=require('./kit.js'),{ok}=K,W=(process.argv[2]||'menu,name,supplier,newp,memo').split(',');
K.run(async b=>{for(const ver of K.VER)for(const w of W){console.log('==',ver,w);
 const p=await K.start(b,ver,'SQE_portal.html#/app/mat/data');const f=K.frame(p,'mat');await p.click('#pnav a[href="#/app/mat"]');await p.waitForTimeout(500);await f.click('table.raw tbody tr[data-row] td:nth-child(3)');await p.waitForTimeout(400);
 const rows=()=>f.evaluate(()=>JSON.stringify(JSON.parse(localStorage['sqe-mat-v1']))),was=await rows();
 await f.click(w==='newp'?'#drawer-root [data-newp]':'#drawer-root [data-v="'+(w==='menu'?'name':w)+'"]');await p.keyboard.type('X');
 if(w==='menu'){for(const go of ['#/app/mat/data','#/app/mat/config']){p.ans=[false];await p.evaluate(h=>location.hash=h,go);await p.waitForTimeout(600);const s=await p.evaluate(()=>JSON.stringify(Object.values(sessionStorage)));ok(p.dlg.length===1,'물어요 '+p.dlg.splice(0));ok(/^#\/list/.test(await f.evaluate(()=>location.hash)),'화면은 목록 그대로');ok(/^#\/app\/mat(\/list)?$/.test(await K.nav(p)),'메뉴 표시 '+await K.nav(p));ok(!/data|config/.test(s),'마지막 화면 '+s)}
  await p.evaluate(()=>location.hash='#/app/mat/data');await p.waitForTimeout(600);ok(await K.nav(p)==='#/app/mat/data'&&await f.evaluate(()=>location.hash)==='#/data','승낙하면 옮겨요')}
 else{await p.evaluate(()=>history.back());await p.waitForTimeout(700);ok(p.dlg.length===1,'물어요 '+p.dlg);ok(await f.evaluate(()=>location.hash)==='#/data','옮겨요');ok(was===await rows(),'자료 그대로');ok(!await f.evaluate(()=>document.querySelector('#drawer-root').innerHTML),'창이 사라져요')}
 ok(!p.errs.length,'오류 없음 '+p.errs);await p.context().close()}
});
