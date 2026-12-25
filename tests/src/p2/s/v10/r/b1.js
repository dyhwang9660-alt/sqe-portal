const x=require('./bk.js');const sh=s=>JSON.stringify(s);
/* 업체마다 이슈·AUDIT·KPI 몇 건이 걸렸는지 */
const cnt=p=>p.evaluate(()=>{const g=k=>JSON.parse(localStorage.getItem(k)),d=g('sqe-mat-v1'),rm=g('rm-issue-manager-v2'),au=g('sqe-audit-v1'),kp=g('sqe-kpi-v1'),o={};const a=(n,k)=>{(o[n]=o[n]||{줄:0,이슈:0,AUDIT:0,KPI:0})[k]++};d.rows.forEach(r=>{a(r.supplier,'줄');if(r.chk&&r.id!=='r9')o[r.supplier].확인필요=(o[r.supplier].확인필요||0)+1});rm.issues.forEach(i=>a(i.supplier,'이슈'));au.audits.forEach(i=>a((au.suppliers.find(s=>s.id===i.supplierId)||{}).name,'AUDIT'));Object.values(kp.rec).forEach(m=>Object.keys(m).forEach(v=>a((kp.vendors.find(z=>z.id===v)||{}).name,'KPI')));return o});
const pick=(o,l)=>l.map(n=>n+' '+(o[n]?Object.entries(o[n]).map(e=>e.join('')).join('·'):'없음')).join(' | ');
const undo=async p=>{await p.evaluate(()=>{const b=[...document.querySelectorAll('#toast button')].find(b=>/되돌리기/.test(b.textContent));b.click()});await p.waitForTimeout(400)};
const S1=[['sup','나래레진','임시'],['sup','라온포일','나래레진'],['sup','임시','라온포일']],S2=[['sup','나래레진','임시1'],['sup','라온포일','나래레진'],['sup','임시1','라온포일']];
const T={
 merge:['지금: 도담필러 이름만 바꿈 / 백업: 온새미테크를 미르포장에 합침',[['sup','도담필러','도담소재']],[['sup','온새미테크','미르포장']],['온새미테크','미르포장']],
 swap:['두 컴퓨터에서 똑같이 맞바꿈 (임시 이름만 다름)',S1,S2,['나래레진','라온포일']],
 hand:['지금: 라온포일→라온(구), 나래레진→라온포일 / 백업: 라온포일→라온소재',[['sup','라온포일','라온(구)'],['sup','나래레진','라온포일']],[['sup','라온포일','라온소재']],['나래레진','라온포일','라온(구)','라온소재']],
 row:['지금: 도담필러 이름만 바꿈 / 백업: 한빛케미칼→한빛소재, 그 가운데 r7(레벨링제) 한 줄을 온새미테크로',[['sup','도담필러','도담소재']],[['sup','한빛케미칼','한빛소재'],['mv','r7',{supplier:'온새미테크'}]],['한빛케미칼','한빛소재','온새미테크']],
 again:['지금: 그대로 / 백업: 한빛케미칼→한빛소재 (갈라지지 않은 앞선 백업)',[],[['sup','한빛케미칼','한빛소재']],['한빛케미칼','한빛소재']],
};
const W=(process.env.T||'swap').split(',');
x.run(async(b,v)=>{for(const k of W){const [nm,cur,back,l]=T[k];const o=await x.other(b,v,back);const p=await x.start(b,v,'pages/materials.html#/list',{t:500});await x.ops(p,cur);await p.reload();await p.waitForTimeout(500);console.log('■',nm);console.log('  복원 전  ',pick(await cnt(p),l));
 console.log('  알림:',await x.rawRestore(p,v==='site'?o.data.mat:o));console.log('  복원 뒤  ',pick(await cnt(p),l));if(process.env.SHOT)await p.screenshot({path:__dirname+'/shot_'+k+'_'+v+'.png'});await undo(p);console.log('  되돌린 뒤',await x.toast(p),pick(await cnt(p),l));
 console.log('  다시 복원:',await x.rawRestore(p,v==='site'?o.data.mat:o));console.log('  다시 복원 뒤',pick(await cnt(p),l));if(p.errs.length)console.log(p.errs);await p.context().close()}});
