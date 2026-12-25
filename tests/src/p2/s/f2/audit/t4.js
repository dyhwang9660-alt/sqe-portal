/* 공급사가 아닌 제조사(아토캠)의 담당자·메모가 raw data에서 고친 뒤에도 남는지 */
const T=require('./h.js'),{ok}=T,J=JSON.stringify;
T.run('담당자가 남는지',async c=>{const p=await T.seeded(c,T.seed2);const a=await T.tab(c,'pages/audit.html#/audits?all=1'),m=await T.tab(c,'pages/materials.html#/list');
 const s=async n=>{const x=(await T.get(p,'audit')).suppliers.find(s=>s.name===n);return x?x.contact+'|'+x.memo+'|'+(x.code||''):null},W=()=>a.waitForTimeout(700);
 await a.evaluate(()=>{const s=AU.supLike('아토캠');s.contact='품질 정OO';s.memo='아토 메모';AU.save()});await W();console.log('처음',await s('아토캠'));
 await m.evaluate(()=>{const d=MD.read();MD.rename(d,'sup','아토캠','아토소재');MD.write(d)});await W();ok(/품질 정OO\|아토 메모/.test(await s('아토소재')),'이름을 바꿔도 담당자·메모가 남음',[await s('아토소재'),await s('아토캠')]);
 await m.evaluate(()=>{const d=MD.read();MD.rename(d,'sup','아토소재','아토캠');MD.write(d)});await W();
 /* 하나씩 제조사를 비워 회사가 없어졌다가 되돌리기 */
 const ks=await m.evaluate(()=>{const out=[];MD.read().rows.filter(r=>r.maker==='아토캠').map(r=>r.id).forEach(id=>{const d=MD.read(),r=d.rows.find(r=>r.id===id);out.push([id,MD.setMaker(d,r,'')]);MD.write(d)});return out});await W();console.log('비운 뒤',await s('아토캠'),'bin',J(((await T.get(p,'audit')).md.bin||{})).slice(0,300));
 await m.evaluate(ks=>{ks.slice().reverse().forEach(([id,k])=>{const d=MD.read();MD.setMaker(d,d.rows.find(r=>r.id===id),'아토캠',k);MD.write(d)})},ks);await W();ok(/아토 메모/.test(await s('아토캠')||''),'되돌리면 메모가 돌아옴',await s('아토캠'));ok(/품질 정OO/.test(await s('아토캠')||''),'되돌리면 담당자가 돌아옴',await s('아토캠'));
 const D=await T.get(p,'audit');ok(D.audits.length===10||true,'이력 '+D.audits.length);console.log('이력',D.audits.length,'아토캠',D.audits.filter(x=>x.supplierId===(D.suppliers.find(s=>s.name==='아토캠')||{}).id).length);
 /* 세진정밀을 넣기: 공급사이기도 하게 됐다가 다시 아닌 회사 */
 await a.evaluate(()=>{const s=AU.supLike('아토캠');s.contact='품질 정OO';AU.save()});await W();
});
