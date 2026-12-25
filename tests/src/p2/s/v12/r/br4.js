// 엑셀로 등록: 두 줄의 공장을 한 번에 밀어 옮김(C→A, B→C). 미리 보기와 묻는 창에 적은 대로 되고, 되돌리면 합쳐진 KPI도 처음처럼 나뉜다
const x=require('./k.js'),L=require('./lib.js');
const s=p=>p.evaluate(()=>{const g=k=>JSON.parse(localStorage.getItem(k)),d=g('sqe-mat-v1'),k=g('sqe-kpi-v1'),pn=i=>(k.plants.find(z=>z.id===i)||{}).name;return'raw '+d.rows.map(r=>[r.name,r.supplier,r.plant,r.chk?'확인':''].filter(Boolean).join('/')).join(' | ')+'\n   KPI '+Object.keys(k.rec).map(m=>Object.keys(k.rec[m]).map(id=>{const v=k.vendors.find(z=>z.id===id);return m+' '+k.rec[m][id].id+':'+v.name+'/'+pn(v.plant)}).join(', ')).join(' | ')});
x.run(async(b,v)=>{const p0=L.mk(v==='site'?'e65240e':'V16',[['동박','35um','대한','C공장'],['필러','SF10','대한','B공장']]);L.kpi(p0,'대한','B공장','2026-09','kB');L.kpi(p0,'대한','C공장','2026-10','kC');
 const p=await x.start(b,v,'pages/materials.html#/list',{seed:o=>{Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]))},arg:p0.LS,t:900});
 // K: KPI 기록이 있는 공장. C공장에는 SF10이 새로 들어와 줄이 남으므로 거기 있던 기록은 그대로고, B공장은 비어서 기록이 SF10을 따라간다
 const say=async(t,a,b,K)=>{const o=await s(p);console.log('--',t+'\n  ',o);x.eq(o,'raw 35um/대한/'+a+' | SF10/대한/'+b+'\n   KPI 2026-09 kB:대한/'+K+' | 2026-10 kC:대한/C공장',t);x.eq((await x.lone(p)).join(' | '),'',t+': 줄 없는 기록·업체 없음')},body=()=>p.evaluate(()=>{const e=document.querySelector('#modal-root .md-b');return e?e.innerText.replace(/\s+/g,' '):''}),has=(t,l,n)=>l.forEach(a=>x.ok(t.includes(a),n+': '+a));
 await say('처음','C공장','B공장','B공장');const id=p0.get('mat').rows.map(r=>r.id);
 const T=[['고유번호','원자재 종류','원자재명','업체','공장'],[id[0],'동박','35um','대한','A공장'],[id[1],'필러','SF10','대한','C공장']];
 x.eq(await x.imp(p,T,false),'all2 new0 upd2 same0 bad0','미리 보기: 바뀌는 줄 둘');let t=await body();console.log('  ',t.slice(-300));has(t,['공장C공장→A공장 KPI 1달은 C공장에 남아요','공장B공장→C공장 B공장의 KPI 1달 기록도 C공장 쪽으로 옮겨 가요'],'미리 보기');
 await p.click('[data-act="im-go"]');await p.waitForTimeout(300);t=await body();console.log('  물음:',t.slice(0,300));has(t,['아래 기록이 그쪽과 합쳐져요','‘대한’ KPI 1달: B공장 → C공장'],'물음');x.ok((t.match(/→/g)||[]).length===1,'물음: 합쳐지는 기록만');await p.click('#modal-root #ok');await p.waitForTimeout(400);
 x.eq(await x.toast(p),'2줄을 고쳤어요 되돌리기','알림');await say('넣은 뒤','A공장','C공장','C공장');await p.click('#toast [data-act="undo"]');await p.waitForTimeout(400);x.eq(await x.toast(p),'되돌렸어요','알림');await say('되돌리기','C공장','B공장','B공장');await p.context().close()});
