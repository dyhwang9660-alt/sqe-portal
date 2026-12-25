/* 다른 컴퓨터에서 이름을 바꾼 백업을 raw data 화면에서 복원 → 되돌리기 → 다시 복원 → 다른 창에서 이슈를 고친 뒤 되돌리기. 업체마다 이슈·AUDIT·KPI 몇 건이 걸렸는지 적고, 줄과 기록 하나하나가 바른 자리에 있는지 본다 */
const x=require('./bk.js'),C=o=>JSON.parse(JSON.stringify(o));
/* 처음 자료. KPI 기록에는 저마다 꼬리표(달·업체 번호)를 붙여 합쳐진 뒤에도 알아본다 */
const seed=new Function('('+require('../../aud/seed.js')+')();const k=JSON.parse(localStorage.getItem("sqe-kpi-v1"));Object.keys(k.rec).forEach(m=>Object.keys(k.rec[m]).forEach(v=>{k.rec[m][v].T=m+v}));localStorage.setItem("sqe-kpi-v1",JSON.stringify(k))');
const all=async p=>({mat:await x.DB(p,'mat'),rm:await x.DB(p,'rm'),audit:await x.DB(p,'audit'),kpi:await x.DB(p,'kpi')});
/* 바른 답: 처음 자료에 바꾼 일(ops)을 손으로 한 것. 이름을 바꾸면 그 업체의 줄과 기록이 모두, 한 줄만 옮기면 그 줄과 거기 걸린 이슈만 간다(옮겨 간 뒤에도 그 업체의 그 공장 줄이 남아 있어 KPI는 그대로다) */
const by=(D,ops)=>{D=C(D);ops.forEach(([t,a,b])=>{if(t==='sup'){D.mat.rows.concat(D.rm.issues).forEach(r=>{if(r.supplier===a)r.supplier=b});D.audit.suppliers.concat(D.kpi.vendors).forEach(s=>{if(s.name===a)s.name=b});return}const r=D.mat.rows.find(r=>r.id===a),m=D.rm.materials.find(m=>m.name===r.name&&m.category===r.category);D.rm.issues.filter(i=>i.materialId===m.id&&i.supplier===r.supplier&&i.plant===r.plant).concat(r).forEach(o=>Object.assign(o,b))});return D};
/* 줄·이슈·AUDIT·일정·KPI 기록마다 걸린 자리. 양쪽 이름이 같아도(swap) 복원한 것을 알아보게 메모도 본다 */
const at=D=>{const o={},f=(l,i)=>l.find(z=>z.id===i)||{};D.mat.rows.forEach(r=>{o['줄 '+r.id]=[r.category,r.name,r.supplier,r.plant,r.chk||'',r.memo].join('/')});D.rm.issues.forEach(i=>{const m=f(D.rm.materials,i.materialId);o['이슈 '+i.id]=[m.category,m.name,i.supplier,i.plant].join('/')});['audits','plans'].forEach(l=>D.audit[l].forEach(a=>{o[l+' '+a.id]=[f(D.audit.suppliers,a.supplierId).name,a.materials.join()].join('/')}));Object.values(D.kpi.rec).forEach(m=>Object.keys(m).forEach(i=>{const v=f(D.kpi.vendors,i);o['KPI '+m[i].T]=[v.name,f(D.kpi.plants,v.plant).name].join('/')}));return o};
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
x.run(async(b,v)=>{const z=await x.start(b,v,'blank',{t:1,seed}),S=await all(z);await z.context().close();
 for(const k of W){const [nm,cur,back,l]=T[k],o=await x.other(b,v,back,seed),z=by(S,back);z.mat.rows[0].memo=o.data.mat.rows[0].memo='백업에만 적은 메모';const A=at(by(S,cur)),B=at(z);const p=await x.start(b,v,'pages/materials.html#/list',{t:500,seed});await x.ops(p,cur);await p.reload();await p.waitForTimeout(500);console.log('■',nm);
 const see=async(t,w)=>{const D=await all(p);console.log('  '+t.padEnd(7),pick(await cnt(p),l));x.eq(at(D),w,t+': 줄 '+S.mat.rows.length+' · 기록 '+(Object.keys(w).length-S.mat.rows.length)+'이 바른 자리');x.eq((await x.lone(p)).join(' | '),'',t+': 줄 없는 기록·업체 없음');return D};
 const say=(t,w)=>x.eq(t,w,'알림 ‘'+w+'’');x.eq(at(o.data),B,'백업 자료가 바름');const D0=await see('복원 전',A);
 say(await x.rawRestore(p,v==='site'?o.data.mat:o),'복원했어요 되돌리기');const D1=await see('복원 뒤',B);if(process.env.SHOT)await p.screenshot({path:__dirname+'/shot_'+k+'_'+v+'.png'});await undo(p);say(await x.toast(p),'되돌렸어요');const D2=await see('되돌린 뒤',A);x.eq({줄:D2.mat.rows,칸:D2.mat.lists,기간:D2.kpi.vendors},{줄:D0.mat.rows,칸:D0.mat.lists,기간:D0.kpi.vendors},'되돌린 뒤: 줄의 값과 평가 기간이 복원 전 그대로');
 say(await x.rawRestore(p,v==='site'?o.data.mat:o),'복원했어요 되돌리기');const D3=await see('다시 복원 뒤',B);x.eq({줄:D3.mat.rows},{줄:D1.mat.rows},'다시 복원 뒤: 줄의 값이 처음 복원과 같음');
 /* 그사이 다른 창이 이슈를 고쳤으면 통째로 되돌려 놓지 않고 하나씩 거꾸로 고친다. 그래도 답은 같고, 다른 창에서 적은 것은 남는다. 한 업체로 합쳐진 KPI만은 다시 나눌 수 없어 합쳐진 대로 두고 그렇게 알린다 */
 await p.evaluate(()=>{const k='rm-issue-manager-v2',d=JSON.parse(localStorage.getItem(k));d.issues[0].containment='그사이 적음';localStorage.setItem(k,JSON.stringify(d))});const mg=k==='merge',A4=C(A);if(mg)Object.keys(B).forEach(i=>{if(/^KPI/.test(i)&&B[i]==='미르포장/C공장')A4[i]=B[i]});await undo(p);say(await x.toast(p),'되돌렸어요'+(mg?'. 다른 줄로 합쳐진 KPI·AUDIT 기록은 그대로예요':''));const D4=await see('이슈를 고친 뒤 되돌림',A4);x.eq(D4.rm.issues[0].containment,'그사이 적음','이슈를 고친 뒤 되돌림: 다른 창에서 적은 것이 남음');await p.context().close()}});
