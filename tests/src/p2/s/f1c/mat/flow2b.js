// 앞선 이력이 적을 때, 메뉴의 기능 이름(home)·다른 메뉴·앞으로에서 취소했을 때
const K=require('./kit.js'),{ok}=K,W=(process.argv[2]||'few,home,fwd,same').split(',');
K.run(async b=>{for(const ver of K.VER)for(const w of W){console.log('==',ver,w);
 const p=await K.start(b,ver,'SQE_portal.html#/app/mat/data');const f=K.frame(p,'mat'),H=()=>f.evaluate(()=>location.hash.split('?')[0]),back=async()=>{await p.evaluate(()=>history.back());await p.waitForTimeout(500)};
 const type=async()=>{await f.click('table.raw tbody tr[data-row] td:nth-child(3)');await p.waitForTimeout(400);await f.click('#drawer-root [data-v="name"]');await p.keyboard.type('X')},val=()=>f.evaluate(()=>(document.querySelector('#drawer-root [data-v="name"]')||{}).value||'');
 const close=async()=>{await f.click('#drawer-root .dr-h [data-act="close-dr"]');await p.waitForTimeout(300);await f.click('#drop');await p.waitForTimeout(400)};
 const go=async h=>{await p.click('#pnav a[href="#/app/mat'+h+'"]');await p.waitForTimeout(500)};
 await go('');const n0=await p.evaluate(()=>history.length);
 if(w==='few'){await type();p.ans=[false,false];await back();await back();ok(p.dlg.length===2&&p.dlg.every(x=>/^confirm/.test(x)),'두 번 취소해도 앱을 떠나지 않아요 '+p.dlg.splice(0));ok(/X$/.test(await val()),'적던 것 그대로')
  await close();await back();ok(await H()==='#/data','뒤로는 데이터·백업 '+await H())}
 if(w==='home'){await type();p.ans=[false];await go('');ok(p.dlg.length===1,'물어요 '+p.dlg.splice(0));ok(/X$/.test(await val()),'적던 것 그대로');ok(await p.evaluate(()=>history.length)===n0,'이력이 늘지 않아요');await close();await back();ok(await H()==='#/data','뒤로 한 번에 데이터·백업 '+await H());
  await go('');await type();await go('');ok(p.dlg.length===1&&!await val(),'승낙하면 닫혀요 '+p.dlg.splice(0)+' '+await H()+' '+await K.nav(p));await p.waitForTimeout(300);ok(!await f.evaluate(()=>document.querySelector('#drawer-root').innerHTML),'창이 사라져요')}
 if(w==='fwd'){await go('/data');await back();await type();p.ans=[false];await p.evaluate(()=>history.forward());await p.waitForTimeout(500);ok(p.dlg.length===1&&/X$/.test(await val())&&await H()==='#/list','앞으로 취소 '+p.dlg.splice(0)+await H());await close();const l=[];for(let i=0;i<3;i++){await back();l.push(await H())}console.log('  그 뒤 뒤로:',l.join(' '))}
 if(w==='same'){await type();p.ans=[false];await go('/config');ok(p.dlg.length===1&&/X$/.test(await val()),'다른 메뉴 취소 '+p.dlg.splice(0));ok(await K.nav(p)==='#/app/mat','메뉴 표시 '+await K.nav(p));ok(await p.evaluate(()=>history.length)===n0,'이력이 늘지 않아요');await go('/config');ok(await H()==='#/config','승낙하면 옮겨요 '+p.dlg.splice(0));await back();ok(await H()==='#/list','뒤로 목록 '+await H())}
 ok(!p.errs.length&&!p.dlg.length,'오류·묻는 창 없음 '+p.errs+p.dlg);await p.context().close()}
});
