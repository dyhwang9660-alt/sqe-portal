/* 되돌리기 */
const x=require('./bk.js');
x.run(async(b,v)=>{
 for(const [nm,mine,cur] of [['갈라짐(지금: 라온포일 이름 바꿈)',[['sup','나래레진','나래켐']],[['sup','라온포일','라온소재']]],['앞선 백업(지금은 그대로)',[['sup','나래레진','나래켐']],[]]]){
  const o=await x.other(b,v,mine),p=await x.start(b,v,'pages/materials.html#/list',{t:600});await x.ops(p,cur);const s0=await x.link(p);await p.reload();await p.waitForTimeout(500);
  console.log('--',nm);console.log(' 처음  ',JSON.stringify(s0));
  console.log(' ',await x.rawRestore(p,v==='old'?o.data.mat:o));console.log(' 복원  ',JSON.stringify(await x.link(p)));
  await p.click('#toast [data-act="undo"]');await p.waitForFunction(()=>/되돌렸어요/.test(document.querySelector('#toast').innerText));await p.waitForTimeout(200);const s2=await x.link(p);console.log('  되돌림',JSON.stringify(s2));
  x.ok(s2.확인필요.join()===s0.확인필요.join()&&s2.이슈업체===s0.이슈업체,nm+': 되돌리면 처음과 같음');if(p.errs.length)console.log(p.errs);await p.context().close()}
});
