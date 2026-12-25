/* 포털에서 일부 복원 (백업에 KPI 자료가 없음) */
const x=require('./bk.js'),fs=require('fs');const sh=o=>JSON.stringify({수:[o.이슈,o.AUDIT,o.KPI],확인필요:o.확인필요,이슈가다른줄:o.이슈가다른줄,n:o.n});
x.portalRestore=async(p,o)=>{const f='@WORK@/p2/s/rv5/md/_bk2_'+process.pid+'.json';fs.writeFileSync(f,JSON.stringify(o));await p.evaluate(()=>BACK.open());await p.waitForSelector('[data-bk="pick"]');await p.setInputFiles('#bkFile',f);await p.waitForSelector('[data-bk="apply"]');const w=await p.evaluate(()=>document.querySelector('#modal-root .modal').innerText.replace(/\s+/g,' '));const nav=p.waitForNavigation();await p.click('[data-bk="apply"]');await nav;await p.waitForTimeout(900);return w+' || '+await x.toast(p)};
const run=async(b,v,T,cut)=>{for(const [nm,mine,cur,exp] of T){const o=await x.other(b,v,mine);cut(o.data);const p=await x.start(b,v,'pages/materials.html#/list',{t:500});await x.link(p);await x.ops(p,cur);console.log('--',nm,'\n 지금',sh(await x.link(p)));
  await p.goto('http://m.test/SQE_portal.html#/home');await p.waitForTimeout(900);const w=await x.portalRestore(p,o);console.log('  ',w.slice(0,0)+w.slice(-60));const s=await x.link(p);const d=await x.DB(p),rm=await x.DB(p,'rm');
  const row=i=>{const r=d.rows.find(r=>r.id===i);return[r.name,r.supplier,r.plant].join('/')};console.log(' 복원',sh(s),'줄',row('r8'),row('r2'),'이슈의 공장 수',JSON.stringify(rm.issues.reduce((n,i)=>(n[i.plant]=(n[i.plant]||0)+1,n),{})),'처음 공장별',JSON.stringify(exp||''));
  x.ok(s.확인필요.length===1&&!s.이슈가다른줄,nm);if(p.errs.length)console.log(p.errs);await p.context().close()}};
if(require.main===module)x.run(async(b,v)=>{const T=[
 ['지금: 줄을 다른 공장으로 / 백업: 그 업체 이름 바꿈',[['sup','나래레진','나래켐']],[['mv','r8',{plant:'A공장'}]]],
 ['지금: 원자재명 바꿈 / 백업: 종류 이름 바꿈',[['cat','에폭시 수지','에폭시']],[['mat',{category:'에폭시 수지',name:'BPA 에폭시 수지'},{category:'에폭시 수지',name:'BPA 수지'}]]],
 ['지금: 이슈와 상관없는 이름 하나 바꿈 / 백업: A공장과 B공장 이름을 서로 바꿈',[['plant','A공장','임시'],['plant','B공장','A공장'],['plant','임시','B공장']],[['sup','라온포일','라온소재']]],
 ];await run(b,v,T,D=>{D.kpi=null})});module.exports=x;x.go3=run;
