/* 양쪽에서 같은 이름을 바꾸고 지금 쪽에서 그 이름으로 더 고친 경우 */
const x=require('./bk.js');const sh=o=>JSON.stringify({수:[o.이슈,o.AUDIT,o.KPI],확인필요:o.확인필요,이슈가다른줄:o.이슈가다른줄,n:o.n});
const ID={BPA:'나래레진 BPA B공장'};
x.run(async(b,v)=>{const T=[
 ['업체 이름을 양쪽에서 바꿈 + 지금 그 업체의 줄을 다른 공장으로',[['sup','나래레진','나래켐']],[['sup','나래레진','나래소재'],['mv','r8',{plant:'A공장'}]]],
 ['종류를 양쪽에서 바꿈 + 지금 그 종류의 원자재명 바꿈',[['cat','에폭시 수지','에폭시']],[['cat','에폭시 수지','수지'],['mat',{category:'수지',name:'BPA 에폭시 수지'},{category:'수지',name:'BPA 수지'}]]],
 ['견줄 것: 업체 이름만 양쪽에서 바꿈',[['sup','나래레진','나래켐']],[['sup','나래레진','나래소재']]]];
 for(const [nm,mine,cur] of T){const o=await x.other(b,v,mine),p=await x.start(b,v,'pages/materials.html#/list',{t:500});await x.link(p);await x.ops(p,cur);console.log('--',nm,'\n 지금',sh(await x.link(p)));await p.reload();await p.waitForTimeout(400);
  await x.rawRestore(p,v==='old'?o.data.mat:o);const s=await x.link(p);console.log(' 복원',sh(s),(await x.DB(p)).rows.filter(r=>/나래/.test(r.supplier)).map(r=>[r.category,r.name,r.supplier,r.plant].join('/')+(r.chk?' ★':'')).join(' | '));
  x.ok(s.확인필요.length===1&&!s.이슈가다른줄,nm);await p.context().close()}});
