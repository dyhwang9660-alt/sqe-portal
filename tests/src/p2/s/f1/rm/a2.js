const {run}=require('./lib.js');
run('a2 폰',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues/f?sup='+encodeURIComponent('한빛케미칼')+'&ym=2026-12&plant='+encodeURIComponent('A공장'),{vp:{width:390,height:844}});
 const sh=n=>p.screenshot({path:'out/p_'+n+'.png'}),w=async n=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth);ok(o<=390,'옆으로 안 넘침 '+n,o)};
 await sh('list');await w('list');await p.ck('[data-act=filt-toggle]');await p.waitForTimeout(400);await sh('more');await w('more');
 await p.go('#/dash');await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('.main').scrollTop=300);await sh('dash');await w('dash');await p.go('#/materials');await sh('mats');await w('mats');await p.go('#/data');await sh('data');await w('data');
 await p.go('#/issues/i-i5');await p.waitForTimeout(400);await sh('dr');await p.ck('[data-act=edit-issue]');await p.waitForTimeout(400);await sh('form');await w('form');
 await p.evaluate(()=>{});
});
