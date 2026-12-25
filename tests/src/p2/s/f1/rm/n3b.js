// 이슈에 보이는 품목코드가 그 공장 줄의 것인지: raw data 줄마다 다른 코드를 적고, 이슈를 모두 열어 raw data에서 직접 찾은 것과 견줌. 공장이 빈 줄 하나(DICY)는 이슈의 공장이 적혀도 코드가 남는지
const {run}=require('./lib.js');let n=0,bad=0,fin=0;const say=console.log;console.log=(...a)=>{if(/^\s*(FAIL|ERR|CON|!!)/.test(a[0]))bad++;say(...a)};const ok=(c,m,x)=>{n++;if(!c)console.log('FAIL',m,x===undefined?'':JSON.stringify(x))};
run('n3b',async({open})=>{const p=await open('pages/rm_issue_v2.html#/issues');
 await p.evaluate(()=>{const m=JSON.parse(localStorage.getItem('sqe-mat-v1'));m.rows.forEach(r=>{if(r.name)r.itemCode='Q-'+r.id});const d=m.rows.find(r=>r.name==='DICY 경화제');d.plant='';m.n++;localStorage.setItem('sqe-mat-v1',JSON.stringify(m))});await p.reload();await p.waitForTimeout(900);
 const R=(await p.raw()).rows,db=await p.db(),mt=i=>db.materials.find(m=>m.id===i.materialId),at=(m,s)=>R.filter(r=>r.name===m.name&&r.category===m.category&&r.supplier===s);
 const D=R.filter(r=>r.name==='DICY 경화제');ok(D.length===1&&D[0].plant==='C공장'&&D[0].itemCode==='Q-'+D[0].id&&!D[0].chk,'공장이 빈 줄에 이슈의 공장이 적히고 코드는 그대로',D);
 const c=await p.evaluate(()=>['A공장','C공장',''].map(x=>MD.codeOf({category:'경화제',name:'DICY 경화제',supplier:'온새미테크',plant:x}).code));ok(c.join('|')==='|'+D[0].itemCode+'|'+D[0].itemCode,'없는 공장은 빈칸, 공장을 적지 않으면 그 공급사의 것',c);
 ok(db.issues.length===26&&new Set(db.issues.map(i=>i.supplier+i.materialId+i.plant)).size>12,'이슈가 여러 공장에',db.issues.length);
 for(const i of db.issues){const w=at(mt(i),i.supplier).filter(r=>r.plant===i.plant);await p.evaluate(h=>location.hash=h,'#/issues/i-'+i.id);await p.waitForTimeout(120);
  const g=await p.evaluate(()=>[document.querySelector('.drawer .no').textContent.trim(),[...document.querySelectorAll('.drawer .fact')].filter(e=>e.querySelector('dt').textContent==='공급사').map(e=>(e.querySelector('dd .muted')||{textContent:''}).textContent).join()]);ok(w.length===1&&g[0]===i.no&&g[1]===w[0].itemCode,i.no+' 상세의 품목코드',[i.supplier,mt(i).name,i.plant,g,w.map(r=>r.itemCode)])}
 // 원자재별 화면: 공급사마다, 공장이 여럿이면 공장별로
 for(const m of db.materials){const S=[...new Set(db.issues.filter(i=>i.materialId===m.id).map(i=>i.supplier))];if(!S.length)continue;await p.go('#/material/'+m.id);const g=await p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.sgroup-h')].map(e=>[e.querySelector('b').textContent,[...e.querySelectorAll('small')].map(x=>x.textContent).join()])));
  for(const s of S){const l=at(m,s),w=l.length>1?l.map(r=>r.plant+' '+r.itemCode).join(', '):l[0].itemCode;ok(g[s]===w,'원자재별 '+m.name+' '+s,[g[s],w])}}
 fin=1;
}).then(()=>{ok(fin,'끝까지 감');console.log(n+'개, 실패 '+bad);process.exit(bad?1:0)});
