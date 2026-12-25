// flow2: 줄 창에서 '뒤로' → 취소를 되풀이해도 이력이 그대로인지.  flow2.js [취소 횟수들]
const K=require('./kit.js'),{ok}=K;
K.run(async b=>{for(const ver of K.VER)for(const n of (process.argv[2]||'0,1,2').split(',').map(Number)){
 const p=await K.start(b,ver,'SQE_portal.html#/home');await p.click('#pnav a[href="#/app/mat"]');await p.waitForTimeout(1500);const f=K.frame(p,'mat'),H=()=>f.evaluate(()=>location.hash.split('?')[0]);
 for(const h of ['/config','/data','']){await p.click('#pnav a[href="#/app/mat'+h+'"]');await p.waitForTimeout(500)}
 console.log('==',ver,'취소',n);
 for(let i=0;i<n;i++){if(!i){await f.click('table.raw tbody tr[data-row] td:nth-child(3)');await p.waitForTimeout(400);await f.click('#drawer-root [data-v="name"]');await p.keyboard.type('X')}
  p.ans=[false];await p.evaluate(()=>history.back());await p.waitForTimeout(500);const v=await f.evaluate(()=>(document.querySelector('#drawer-root [data-v="name"]')||{}).value);
  ok(p.dlg.length===1&&/X$/.test(v)&&/^#\/list/.test(await H()),'취소하면 그대로 '+p.dlg.splice(0)+' '+v+' '+await H()+' '+await K.nav(p))}
 if(n){await f.click('#drawer-root .dr-h [data-act="close-dr"]');await p.waitForTimeout(300);await f.click('#drop');await p.waitForTimeout(400)}
 const l=[];for(let i=0;i<4;i++){await p.evaluate(()=>history.back());await p.waitForTimeout(500);l.push(await K.nav(p))}
 ok(l.join(' ')==='#/app/mat/data #/app/mat/config #/app/mat #/home','뒤로 네 번: '+l.join(' '));ok(!p.errs.length&&!p.dlg.length,'오류·묻는 창 없음 '+p.errs+p.dlg);await p.context().close()}
});
