const {S,run,ok,snap,diff,table,imp,undo,tune}=require('./h.js');
run({
/* 엑셀: 서로 다른 업체 둘을 같은 새 이름으로 → 되돌리기 */
async sup2(b){const p=await S(b);const a=await snap(p),l=await table(p);l.forEach(r=>{if(r.s==='라온포일'||r.s==='나래레진')r.s='통합상사'});await imp(p,l);const m=await snap(p);console.log('   넣은 뒤 통합상사: '+m.raw.filter(x=>/^통합/.test(x)).join('\n      '));await undo(p);console.log('   '+(await p.innerText('#toast')));ok(diff(a,await snap(p),'되돌린 뒤')===0,'되돌리면 처음과 같다')},
/* 엑셀: 공장 둘을 같은 새 이름으로 → 되돌리기 */
async pl2(b){const p=await S(b);const a=await snap(p),l=await table(p);l.forEach(r=>{r.p=r.p.split(', ').map(x=>x==='B공장'||x==='C공장'?'통합공장':x).filter((x,i,s)=>s.indexOf(x)===i).join(', ')});await imp(p,l);const m=await snap(p);console.log('   넣은 뒤: '+m.raw.map(x=>x.split('|').slice(0,4).join('|')).join('\n      '));await undo(p);ok(diff(a,await snap(p),'되돌린 뒤')===0,'되돌리면 처음과 같다')},
/* 엑셀: 원자재 둘을 같은 새 이름으로 */
async mat2(b){const p=await S(b);const a=await snap(p),l=await table(p);l.forEach(r=>{if(r.n==='BPA 에폭시 수지'||r.n==='브롬화 에폭시'){r.n='에폭시 통합';if(r.p!=='B공장')r.p='C공장'}});await imp(p,l);await undo(p);ok(diff(a,await snap(p),'되돌린 뒤')===0,'되돌리면 처음과 같다')},
});
