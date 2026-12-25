// rm: 가득 찬 채 적은 뒤 자리가 나서 다른 화면 소식에 저장됐을 때 띠가 바뀌는지
const K=require('./k.js'),{ok,t,w}=K;
K.go('rm 띠',async cx=>{const s=await cx.seed();const p=await cx.tab('pages/rm_issue_v2.html#/issues',900),m=await cx.tab('pages/materials.html#/list',900);await K.fill(s);await K.rmHist(p,'i1','막힌 이력 '+'가'.repeat(200));console.log(await K.band(p));await K.free(s);
 await m.evaluate(()=>{const d=MD.read();d.rows[0].memo='메모만 바꿈';MD.write(d)});ok(await K.until(p,()=>localStorage.getItem('rm-issue-manager-v2').includes('막힌 이력'),0,4000),'저장됨');await p.waitForTimeout(3500);const b=await K.band(p);ok(!/자동 저장이 되지 않/.test(b),'띠가 사라짐',b);p.ans=[];
 await p.screenshot({path:'band_'+K.VER+'.png'})});
