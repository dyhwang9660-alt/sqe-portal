const {run}=require('./lib.js');
run('n3b',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues');
 await p.evaluate(()=>{const m=JSON.parse(localStorage.getItem('sqe-mat-v1'));m.rows.find(r=>r.id==='r2').itemCode='IC-101B';const d=m.rows.find(r=>r.name==='DICY 경화제');d.plant='';d.itemCode='IC-701';m.n++;localStorage.setItem('sqe-mat-v1',JSON.stringify(m))});await p.reload();await p.waitForTimeout(900);
 console.log(JSON.stringify((await p.raw()).rows.filter(r=>/DICY/.test(r.name))),JSON.stringify((await p.db()).issues.filter(i=>i.supplier==='온새미테크').map(i=>i.plant)));
 console.log(JSON.stringify(await p.evaluate(()=>['A공장','C공장',''].map(x=>MD.codeOf({category:'경화제',name:'DICY 경화제',supplier:'온새미테크',plant:x})))));
 const mt=(await p.db()).materials.find(m=>m.name==='PGMEA').id;await p.go('#/materials/m-'+mt);console.log(await p.evaluate(()=>location.hash));
});
