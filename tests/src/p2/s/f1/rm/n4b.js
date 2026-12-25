const {run}=require('./lib.js');
run('n4b',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues');
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));s.materials.push({id:'mx',category:'첨가제',name:'PGMEA',suppliers:[{name:'한빛케미칼',code:''}],memo:''});s.issues.push(Object.assign({},s.issues[0],{id:'ix',no:'RM-2026-900',materialId:'mx'}));localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(900);
for(const h of ['#/dash']){await p.go(h);await p.ck('.kpi[data-df=month]')}
for(let i=0;i<3;i++){await p.selectOption('.fbar [data-filter=supplier]',i==1?'':'한빛케미칼');await p.waitForTimeout(500);
 console.log((await p.tx('.stats')).replace(/\s+/g,' '),await p.evaluate(()=>JSON.stringify(__RM.ui.filters)+[...document.querySelectorAll('.stats .stat b')].map(b=>b.outerHTML)));}
await p.waitForTimeout(800);console.log((await p.tx('.stats')).replace(/\s+/g,' '));
});
