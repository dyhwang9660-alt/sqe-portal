/* 이쪽 창 하나만 저장하지 못한 메모를 들고 있고(다른 창 B는 저장이 되는 상태), 자리가 난 뒤 raw data 화면에서 이름을 바꾼다. 들고 있던 메모가 저장되는지 여러 번. arg: 창 종류(file|portal) 번수 */
const T=require('./b.js'),{ok}=T;const kind=process.argv[2]||'file',N=+process.argv[3]||12;
T.run('되풀이 '+kind,async c=>{const p=await T.seeded(c);const u=kind==='portal'?'SQE_portal.html#/app/audit/audits':'pages/audit.html#/audits',w=kind==='portal'?1700:900;
 const a=await T.tab(c,u,w),b=await T.tab(c,u,w),m=await T.tab(c,'pages/materials.html#/list');const A=kind==='portal'?T.fr(a,'audit'):a,B=kind==='portal'?T.fr(b,'audit'):b;
 let lost=[],n=0;const t0=Date.now();
 for(let i=0;i<N&&Date.now()-t0<42000;i++){n++;await T.fill(p);await A.evaluate(i=>{AU.sup('s1').memo='메모'+i+'가'.repeat(3000);AU.save()},i);if(await A.evaluate(()=>AU.saveOk())){console.log('저장돼 버림',i);continue}
  await T.free(p);await p.waitForTimeout(150);for(let j=0,w=false;!w&&j<40;j++){w=await m.evaluate(i=>{const d=MD.read(),f=d.rows[0].name;MD.rename(d,'mat',{category:'용제',name:f},{category:'용제',name:'PGMEA-'+i});return !!MD.write(d)},i);if(!w){if(j===39)console.log('FAIL raw data를 끝내 못 씀',i);await p.waitForTimeout(100)}}      /* 바쁠 때는 이 창이 빈 자리가 난 것을 늦게 안다 */await p.waitForTimeout(700);for(let j=0;j<30&&!await A.evaluate(()=>AU.saveOk());j++)await p.waitForTimeout(100);await p.waitForTimeout(400);      /* 들고 있는 창은 0.5~1.2초 뒤에 저장한다 */
  const d=await T.get(p,'audit'),x=d.suppliers.find(s=>s.id==='s1').memo.slice(0,5),y=await A.evaluate(()=>AU.sup('s1').memo.slice(0,5));if(!x.startsWith('메모'+i))lost.push([i,x,y,await A.evaluate(()=>AU.saveOk())]);
  await A.evaluate(()=>{AU.sup('s1').memo='';AU.save()});await p.waitForTimeout(250)}
 ok(!lost.length,n+'번 가운데 메모가 사라진 것 '+lost.length,lost);ok(!c.errs.length,'오류 없음',c.errs)});
