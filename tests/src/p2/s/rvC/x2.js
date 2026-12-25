const {S,run,ok,snap,diff,table,imp,undo,tune,rows,DB}=require('./h.js');
const old=async p=>{if(process.env.OLD)await p.evaluate(()=>{MAT.nameFirst=()=>{}})};
const Q=l=>l.filter(r=>r.s==='한빛케미칼'||r.s==='세진정밀');
run({
/* 원자재명: PGMEA → PGMEA(구) 모두, 한빛 NMP를 새 PGMEA로 → 되돌리기 (이슈가 NMP로 딸려 가는지) */
async mat(b){const p=await S(b);await old(p);const a=await snap(p),l=await table(p);l.forEach(r=>{if(r.n==='PGMEA')r.n='PGMEA 구형';else if(r.n==='NMP')r.n='PGMEA'});await imp(p,l,{q:1});const m=await snap(p);console.log('   넣은 뒤: '+m.iss.join(', '));await undo(p);console.log('   '+(await p.innerText('#toast')));const z=await snap(p);console.log('   되돌린 뒤: '+z.iss.join(', '));ok(diff(a,z,'되돌린 뒤')===0,'되돌리면 처음과 같다')},
/* 업체: 한빛 → 한빛머티 모두, 세진정밀 PGMEA를 한빛케미칼로 → 되돌리기 */
async sup(b){const p=await S(b);await old(p);const a=await snap(p),l=await table(p);l.forEach(r=>{if(r.s==='한빛케미칼')r.s='한빛머티';else if(r.s==='세진정밀'&&r.n)r.s='한빛케미칼'});await imp(p,l,{q:1});const m=await snap(p);console.log('   넣은 뒤: '+m.iss.join(', ')+'\n   '+m.kpi.join('\n   '));await undo(p);const z=await snap(p);console.log('   되돌린 뒤: '+z.iss.join(', '));ok(diff(a,z,'되돌린 뒤')===0,'되돌리면 처음과 같다')},
/* 공장: A공장 → 본관 모두, 한빛 PGMEA B공장을 A공장으로 → 되돌리기 */
async plant(b){const p=await S(b);await old(p);const a=await snap(p),l=await table(p);l.forEach(r=>{r.p=r.p.split(', ').map(x=>x==='A공장'?'본관':x).join(', ');if(r.n==='PGMEA'&&r.s==='한빛케미칼')r.p='본관, A공장'});await imp(p,l,{q:1});const m=await snap(p);console.log('   넣은 뒤: '+m.iss.join(', '));await undo(p);const z=await snap(p);console.log('   되돌린 뒤: '+z.iss.join(', '));ok(diff(a,z,'되돌린 뒤')===0,'되돌리면 처음과 같다')},
/* 업체 이름 모두 바꾸고, 예전 이름으로 새 줄 하나 → 되돌리기 (AUDIT CHEMICAL·메모) */
async addold(b){const p=await S(b);await old(p);await tune(p,'sqe-audit-v1',d=>{const s=d.suppliers.find(s=>s.name==='나래레진');s.memo='메모N';s.fav=1});const a=await snap(p),l=await table(p);l.forEach(r=>{if(r.s==='나래레진')r.s='나래케미칼'});l.push({s:'나래레진',n:'신규수지',c:'에폭시 수지',p:'A공장'});await imp(p,l,{q:1});await undo(p);const z=await snap(p);ok(diff(a,z,'되돌린 뒤')===0,'되돌리면 처음과 같다')},
});
