const {S,run,ok,snap,diff,table,imp,undo,tune}=require('./h.js');
run({
/* 공장: A공장 → 본관 모두, 그리고 B공장 한 줄(Thinner)을 A공장으로 → 되돌리기 */
async plant(b){const p=await S(b);if(process.env.OLD)await p.evaluate(()=>{MAT.nameFirst=()=>{}});await tune(p,'rm-issue-manager-v2',d=>{const m=d.materials.find(m=>/Thinner/.test(m.name));d.issues.push({...d.issues[0],id:'i7',no:'RM-7',materialId:m.id,plant:'A공장'},{...d.issues[0],id:'i8',no:'RM-8',materialId:m.id,plant:'B공장'})});if(process.env.OLD)await p.evaluate(()=>{MAT.nameFirst=()=>{}});const a=await snap(p),l=await table(p);l.forEach(r=>{const t=/Thinner/.test(r.n)&&r.p==='B공장';r.p=t?'A공장':r.p.split(', ').map(x=>x==='A공장'?'본관':x).join(', ')});await imp(p,l,{q:1});console.log('   넣은 뒤: '+(await snap(p)).iss.join(', '));await undo(p);const z=await snap(p);ok(diff(a,z,'되돌린 뒤')===0,'되돌리면 처음과 같다')},
});
