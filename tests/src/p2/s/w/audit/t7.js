// 판정(PASS·조건부·FAIL·판정 전)이 현황판·연간 일정·제조사 화면·이력 목록·엑셀에 적은 그대로 나오는지
const L=require('./lib.js'),cp=require('child_process');const {ok}=L;const R=['PASS','CONDITIONAL PASS','FAIL',''],T={PASS:'PASS','CONDITIONAL PASS':'조건부',FAIL:'FAIL','':'대기'},C={PASS:'PASS','CONDITIONAL PASS':'etc',FAIL:'FAIL','':'none'};
/* 제조사 둘에 달마다 하나씩, 네 판정을 다른 수로: PASS 4, 조건부 3, FAIL 2, 판정 전 1. 작년 것 하나는 올해 수에 들지 않는다 */
const A=['PASS','CONDITIONAL PASS','FAIL','PASS','CONDITIONAL PASS','PASS','','FAIL','CONDITIONAL PASS','PASS'].map((r,i)=>({id:'q'+i,s:i%2?'s0':'s1',r,d:'2026-'+String(i+1).padStart(2,'0')+'-1'+i%10})).concat({id:'q99',s:'s0',r:'CONDITIONAL PASS',d:'2025-05-07'});
const seed=()=>{const o=JSON.parse(L.old());o.plans=[];o.audits=A.map((a,i)=>({id:a.id,no:'AU-'+a.d.slice(0,4)+'-1'+String(i).padStart(2,'0'),supplierId:a.s,materials:[],type:'정기 AUDIT',scope:'QSA',date:a.d,result:a.r,score:null,full:100,summary:'판정 '+i,findings:[],memo:''}));return o};
const N=(r,s,y='2026')=>A.filter(a=>a.r===r&&(!s||a.s===s)&&(!y||a.d.startsWith(y))).length;
(async()=>{const b=await L.chromium.launch();try{const c=await L.ctx(b,{rm:true}),p=await c.page('pages/audit.html#/dash',{'sqe-audit-v1':seed()});
const tx=s=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.innerText.replace(/\s+/g,' ').trim()),s);
let k=await tx('.kpis > *');const has=(n,v)=>k.some(x=>x.startsWith(n+' ')&&new RegExp('^'+n+' '+v+' ?건').test(x));
ok(has('올해 AUDIT',10)&&has('PASS',N('PASS'))&&has('FAIL',N('FAIL')),'현황판의 수 = 자료의 수 '+k.slice(0,3).join(' | '));
ok(k.some(x=>x.includes('조건부 '+N('CONDITIONAL PASS')+'건')&&x.includes('합격률 '+Math.round(N('PASS')/(N('PASS')+N('CONDITIONAL PASS')+N('FAIL'))*100)+'%')),'조건부는 합격에 넣지 않고 따로 셈');
await p.go('#/plan/year');let d=await p.evaluate(()=>[...document.querySelectorAll('.dot[data-audit]')].map(e=>[e.dataset.audit,e.querySelector('b').textContent,e.querySelector('b').className,e.title]));
if(!d.length){await p.go('#/plan');d=await p.evaluate(()=>[...document.querySelectorAll('.dot[data-audit]')].map(e=>[e.dataset.audit,e.querySelector('b').textContent,e.querySelector('b').className,e.title]))}
ok(d.length===10,'연간 일정에 올해 것 10개 '+d.length);const w=d.filter(x=>{const a=A.find(a=>a.id===x[0]);return x[1]!==T[a.r]||!x[2].split(' ').includes(C[a.r])||!x[3].includes(a.r||'판정 전')});ok(d.length&&!w.length,'연간 일정의 글·색·설명 '+JSON.stringify(w.slice(0,3)));
for(const s of ['s0','s1']){await p.go('#/supplier/'+s);const t=(await tx('.sstats > div'))[1]||'';ok(t.replace(/ /g,'')===('PASS/조건부/FAIL'+[N('PASS',s,''),N('CONDITIONAL PASS',s,''),N('FAIL',s,'')].join('/')),s+' 제조사 화면 '+t)}
for(const r of R.slice(0,3)){await p.go('#/audits?y=2026&r='+encodeURIComponent(r));const l=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#view [data-audit]')].map(e=>e.dataset.audit))].sort());ok(l.join()===A.filter(a=>a.r===r&&a.d.startsWith('2026')).map(a=>a.id).sort().join(),'이력 목록에서 '+r+'만 '+l)}
await p.go('#/dash');const [f]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.click('[data-act=xls-all]')]);await f.saveAs(__dirname+'/t7.xlsx');
const x=JSON.parse(cp.execFileSync('python3',['-I','-c',"import sys,json,openpyxl;w=openpyxl.load_workbook(sys.argv[1]);print(json.dumps({s.title:[[str(c.value) for c in r if c.value is not None] for r in s.iter_rows()] for s in w}))",__dirname+'/t7.xlsx'],{maxBuffer:1<<27}).toString());
const m=(x['2026년 월별 현황']||[]).flat().filter(v=>/^\d+일 /.test(v)),cnt=t=>m.filter(v=>v.replace(/^\d+일 /,'')===t).length;ok(m.length===10&&cnt('PASS')===N('PASS')&&cnt('조건부')===N('CONDITIONAL PASS')&&cnt('FAIL')===N('FAIL')&&cnt('판정 전')===N(''),'엑셀 월별 현황 '+m.join(' | '));
const h=(x['AUDIT 이력']||[]).flat();for(const r of R.slice(0,3))ok(h.filter(v=>v===r).length===N(r,'',''),'엑셀 이력의 '+r+' '+h.filter(v=>v===r).length+'건');
}catch(e){ok(0,'멈춤 '+e.stack.slice(0,600))}await b.close();L.end()})();
