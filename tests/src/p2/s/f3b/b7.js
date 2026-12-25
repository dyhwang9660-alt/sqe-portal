/* 지적 7: raw data만 복원할 때의 확인 창 글. node b7.js [V=old] */
const U=require('./uu.js'),{K,X,V}=U;
K.go(async b=>{
 const file=async(p,txt)=>{await p.evaluate(()=>location.hash='#/data');await p.waitForTimeout(500);await p.setInputFiles('#restoreFile',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(txt)});await p.waitForTimeout(500);return p.box()};
 const P=X.mk(V,[['용제','x','S1','A공장','',{memo:'R1'}],['용제','y','S2','A공장','M2']]);X.kpi(P,'S1','A공장','2026-10');X.audit(P,'S1',['x']);const bk=JSON.stringify(P.get('mat'));
 /* 제조사를 적은 뒤 */
 {const p=await U.open(b,P);await p.row('R1');await p.put('maker','M2');await p.put('spec','99%');await p.save();if(await p.box())await p.okc();const m=await file(p,bk);K.ok(/바꾼 이름과 제조사는 바꾼 대로 두어요/.test(m)&&/제조사까지 되돌리려면 포털 왼쪽 아래 ‘백업 받기’에서 전체 백업으로 복원해 주세요/.test(m),'제조사를 적은 뒤에는 제조사도 그대로라고 알림',m);await p.okc();const r=await p.rows();K.ok(r.some(x=>x.startsWith('x/S1/A공장/M2//')),'글대로 제조사는 그대로이고 규격은 백업대로',r);await p.cx.close()}
 /* 규격만 고쳤을 때 */
 {const p=await U.open(b,P);await p.row('R1');await p.put('spec','99%');await p.save();const m=await file(p,bk);K.ok(/바꾼 이름과 제조사는 바꾼 대로 두어요/.test(m)&&!/제조사까지/.test(m),'제조사를 고친 적이 없으면 덧붙이지 않음',m);await p.cx.close()}
 /* 제조사를 적었다가 되돌렸을 때 */
 {const p=await U.open(b,P);await p.row('R1');await p.put('maker','M2');await p.save();if(await p.box())await p.okc();await p.click('#toast button');await p.waitForTimeout(500);const m=await file(p,bk);K.ok(!/제조사까지/.test(m),'적었다가 되돌렸으면 덧붙이지 않음',m);await p.cx.close()}
 /* 갈라진 백업 */
 {const p=await U.open(b,P);const d=JSON.parse(bk);const Q=new X.PC(V,Object.assign({},P.LS));Q.act((d,un)=>{Q.MAT.setMk(d,d.rows[0],'M7',un)});const bk2=JSON.stringify(Q.get('mat'));await p.row('R1');await p.put('maker','M2');await p.save();if(await p.box())await p.okc();const m=await file(p,bk2);K.ok(/이름과 제조사는 백업한 그대로 돌아가고/.test(m),'갈라진 백업의 글',m);await p.okc();K.ok((await p.rows()).some(x=>x.startsWith('x/S1/A공장/M7/')),'글대로 제조사가 백업한 그대로',await p.rows());await p.cx.close()}
});
