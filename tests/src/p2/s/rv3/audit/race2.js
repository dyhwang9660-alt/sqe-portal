/* 저장하지 못한 채 지운 AUDIT 이력이, 자리가 난 뒤 raw data에서 이름을 바꾸면 되살아나는지 여러 번. arg: one=AUDIT 창 하나+raw data 화면 파일, two=AUDIT 창 둘+raw data, portal=포털 두 창(한쪽 AUDIT, 한쪽 raw data. AUDIT은 한쪽에만 열림) */
const T=require('./b.js'),{ok}=T;const kind=process.argv[2]||'one',N=+process.argv[3]||12;
T.run('지운 이력 되풀이 '+kind,async c=>{const p=await T.seeded(c,()=>{const k='sqe-audit-v1',d=JSON.parse(localStorage.getItem(k)),o=d.audits[0];for(let i=0;i<20;i++)d.audits.push(Object.assign({},o,{id:'z'+i,no:'AU-2026-1'+String(i).padStart(2,'0'),findings:[]}));localStorage.setItem(k,JSON.stringify(d))});
 let a,A,b,m,M;if(kind==='portal'){a=await T.tab(c,'SQE_portal.html#/app/audit/audits',1700);A=T.fr(a,'audit');m=await T.tab(c,'SQE_portal.html#/app/mat/list',1500);M=T.fr(m,'mat')}else{A=a=await T.tab(c,'pages/audit.html#/audits');if(kind==='two')b=await T.tab(c,'pages/audit.html#/audits');M=m=await T.tab(c,'pages/materials.html#/list')}
 let back=[],n=0;const t0=Date.now();
 for(let i=0;i<N&&Date.now()-t0<42000;i++){n++;await T.fill(p);
  await A.evaluate(i=>{AU.st.audits=AU.st.audits.filter(x=>x.id!=='z'+i);AU.sup('s1').memo='긴 메모'+i+'가'.repeat(5000);AU.save()},i);if(await A.evaluate(()=>AU.saveOk())){console.log('저장돼 버림',i);continue}
  await T.free(p);await p.waitForTimeout(150);/* raw data 화면이 하는 그대로: 자료를 고치고 저장한 뒤 포털에 알린다 */
  await M.evaluate(i=>{const d=MD.read(),f=d.rows[0].name;MD.rename(d,'mat',{category:'용제',name:f},{category:'용제',name:'PGMEA-'+i});if(!MD.write(d))console.log('RAW못씀');if(parent!==window)parent.postMessage({sqe:'changed'},'*')},i);await p.waitForTimeout(700);for(let j=0;j<30&&!await A.evaluate(()=>AU.saveOk());j++)await p.waitForTimeout(100);await p.waitForTimeout(400);      /* 들고 있는 창은 0.5~1.2초 뒤에 저장한다 */
  const d=await T.get(p,'audit');if(d.audits.some(x=>x.id==='z'+i))back.push([i,await A.evaluate(()=>AU.saveOk()),await A.evaluate(i=>AU.st.audits.some(x=>x.id==='z'+i),i)]);
  await A.evaluate(()=>{AU.sup('s1').memo='';AU.save()});await p.waitForTimeout(250)}
 ok(!back.length,n+'번 가운데 지운 이력이 되살아난 것 '+back.length,back);ok(!c.errs.length,'오류 없음',c.errs)});
