// 포털 안: 띠 단추·백업 안내·AI 품목코드·홈에서 넘어오기
const {run,K}=require('./lib.js');const T=new Date().toLocaleDateString('sv');
run('n7 포털 안',async({open,ok})=>{const p=await open('SQE_portal.html#/app/rm/issues',{t:2500,vp:{width:1440,height:900}});let f=K.frame(p,'rm');ok(!!f,'화면이 열림');
 await p.evaluate(()=>{window.__m=[];window.addEventListener('message',e=>{if(e.data&&e.data.sqe)window.__m.push(e.data)})});
 ok(await f.locator('.notice').count()===1,'띠');await p.screenshot({path:'out/n7a.png'});
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),f.locator('.notice [data-act=backup-all]').click()]);await p.waitForTimeout(700);const m=await p.evaluate(()=>window.__m.map(x=>x.sqe));ok(m.includes('backup'),'포털에 전체 백업을 부탁',m);ok(!!dl,'포털이 전체 백업을 내려 줌');
 ok(!await f.locator('.notice').count(),'받은 뒤 띠가 사라짐');
 await f.evaluate(()=>location.hash='#/data');await p.waitForTimeout(500);ok(/왼쪽 아래 ‘백업 받기’/.test(await f.locator('#view').innerText()),'포털 안 안내');await p.screenshot({path:'out/n7b.png'});
 // AI: 새 협력사 + 품목코드 + 이슈
 await f.evaluate(()=>location.hash='#/issues');await p.waitForTimeout(400);const mt=(await K.DB(p,'rm')).materials.find(m=>m.name==='NMP').id,r0=(await K.DB(p,'mat')).rows;
 const send=ops=>f.evaluate(ops=>{let s=+localStorage.getItem('sqe-ai:rm')||0;ops=ops.map(o=>Object.assign({app:'rm',seq:++s},o));window.dispatchEvent(new MessageEvent('message',{data:{sqe:'ops',ops,on:true},source:window.parent,origin:location.origin}))},ops);
 const iss=(id,sup,pl,m)=>({id,no:'RM-2026-9'+id.length+id.slice(-1),materialId:m||mt,supplier:sup,plant:pl,reportDate:T,source:'VOC',status:'진행중',description:'AI '+id,history:[]});
 // 기존 줄(NMP·한빛케미칼·A공장)이 있는데 C공장 이슈에 코드
 await send([{coll:'materials',id:mt,push:{suppliers:{name:'새상사',code:'AI-9'}}},{coll:'issues',id:'ai1',add:iss('ai1','새상사','C공장'),note:'이슈 등록'}]);await p.waitForTimeout(700);
 let r=(await K.DB(p,'mat')).rows,nw=r.filter(x=>!r0.some(y=>y.id===x.id));ok(nw.length===1&&nw[0].plant==='C공장'&&nw[0].itemCode==='AI-9','AI 품목코드는 그 공장 줄에만',nw);
 await send([{coll:'issues',id:'ai2',add:iss('ai2','새상사','A공장')}]);await p.waitForTimeout(700);r=(await K.DB(p,'mat')).rows;const x=r.filter(x=>x.supplier==='새상사');ok(x.length===2&&!x.find(y=>y.plant==='A공장').itemCode,'다른 공장 줄에는 안 들어감',x.map(y=>[y.plant,y.itemCode]));
 ok(r0.every(y=>r.find(z=>z.id===y.id).itemCode===y.itemCode),'원래 줄은 그대로');
 // 수정으로 새 협력사 + 코드 (push + set)
 await send([{coll:'materials',id:mt,push:{suppliers:{name:'옮긴상사',code:'MV-1'}}},{coll:'issues',id:'ai2',set:{supplier:'옮긴상사'}}]);await p.waitForTimeout(700);r=(await K.DB(p,'mat')).rows.filter(x=>x.supplier==='옮긴상사');ok(r.length===1&&r[0].itemCode==='MV-1'&&r[0].plant==='A공장','AI 수정의 코드도 그 공장에',r);
 // 홈 → 이슈 주소
 await p.evaluate(()=>location.hash='#/app/rm/issues/f?sup='+encodeURIComponent('나래레진')+'&st=_open');await p.waitForTimeout(1200);f=K.frame(p,'rm');console.log('  ',await p.evaluate(()=>location.hash),await f.evaluate(()=>JSON.stringify([__RM.ui.filters.supplier,__RM.ui.filters.status])));
});
