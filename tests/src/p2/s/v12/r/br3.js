// 화면에서만: 입력 창으로 줄을 고치고, 단추로 백업·복원·되돌리기. 컴퓨터 한 대. same 은 두 KPI가 같은 달일 때
const x=require('./k.js'),L=require('./lib.js'),fs=require('fs'),J=JSON.stringify;
const sum=p=>p.evaluate(()=>{const g=k=>JSON.parse(localStorage.getItem(k)),d=g('sqe-mat-v1'),a=g('sqe-audit-v1'),k=g('sqe-kpi-v1'),pn=i=>(k.plants.find(z=>z.id===i)||{}).name;return{log:d.log.map(o=>o.op+(o.t?'t':'')).join(),raw:d.rows.map(r=>[r.name,r.supplier,r.plant,r.chk?'확인':''].filter(Boolean).join('/')).join(' | '),AUDIT:a.audits.map(i=>i.id+':'+(a.suppliers.find(s=>s.id===i.supplierId)||{}).name+'/'+i.materials).join(' | '),KPI:Object.keys(k.rec).map(m=>Object.keys(k.rec[m]).map(id=>{const v=k.vendors.find(z=>z.id===id);return k.rec[m][id].id+':'+(v?v.name+'/'+pn(v.plant):'없음')}).sort().join(',')).join(' | ')}});
const say=async(t,p,w)=>{const {log,...o}=await sum(p);console.log('--',t,'['+log+']\n   raw  ',o.raw,'\n   AUDIT',o.AUDIT,'\n   KPI  ',o.KPI);x.eq(o,w,t);x.eq((await x.lone(p)).join(' | '),'',t+': 줄 없는 기록·업체 없음')};
const told=async(f,w)=>x.eq(await x.toast(f),w,'알림 ‘'+w+'’');
const f=n=>__dirname+'/_e'+(process.argv[2]||'')+n+'.json';      // same 과 함께 돌아도 서로의 백업을 덮지 않게
// asks: 묻는 창에 꼭 있어야 하는 말. 건수는 아래 자료에서 센 것이다
const edit=async(p,q,ch,plant,pick,asks)=>{const m=x.frame(p,'mat');const d=await x.DB(p),r=d.rows.find(r=>Object.keys(q).every(k=>r[k]===q[k]));await m.evaluate(h=>{location.hash=h},'#/list?row='+r.id);await p.waitForTimeout(400);
 for(const k in ch)await x.put(m,'#drawer-root [data-v="'+k+'"]',ch[k]);
 if(plant)for(const n of plant)await m.evaluate(n=>{const l=[...document.querySelectorAll('#drawer-root [data-fk="plant"] label, #drawer-root [data-fk="plant"] button')].find(e=>e.innerText.trim()===n);if(!l)throw Error('공장 칩 없음 '+document.querySelector('#drawer-root [data-fk="plant"]').innerHTML);(l.querySelector('input')||l).click()},n);
 await m.click('#drawer-root [data-act="save-row"]');await p.waitForTimeout(400);
 const t=await m.evaluate(()=>{const e=document.querySelector('#modal-root .md-b');return e?e.innerText.replace(/\s+/g,' '):''});console.log('   물음:',t.slice(0,260));for(const a of asks)x.ok(t.includes(a),'물음: '+a);for(const s of pick){const e=await m.$('#modal-root input'+s);if(x.ok(e,'고를 것 '+s))await e.evaluate(e=>e.click())}await p.waitForTimeout(100);await m.click('#modal-root .md-f .primary');await p.waitForTimeout(500);
 await told(m,'저장했어요 되돌리기')};
const back=async p=>{await p.click('#btnBk');await p.click('[data-bk="take"]');await p.waitForTimeout(400);const t=await p.evaluate(()=>window.__bk);await p.evaluate(()=>{const e=document.querySelector('.md-h [data-bk="close"]');if(e)e.click()});await p.waitForTimeout(200);return JSON.parse(t)};
x.run(async(b,v)=>{
 const same=process.argv[2]==='same';
 const p0=L.mk('V16',[['동박','35um','대한','C공장'],['필러','SF10','대한','B공장'],['용제','PGMEA','한빛','A공장'],['용제','NMP','한빛','A공장'],['용제','PGMEA','삼짐','A공장'],['용제','NMP','삼짐','A공장']]);
 L.kpi(p0,'대한','B공장',same?'2026-10':'2026-09','kB');L.kpi(p0,'대한','C공장','2026-10','kC');L.audit(p0,'한빛',['PGMEA'],'aP');L.audit(p0,'한빛',['NMP'],'aN');
 const p=await x.start(b,v,'SQE_portal.html#/app/mat/list',{seed:o=>{Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]))},arg:p0.LS,t:1500});
 // 바른 답: 고치기 전(A)과 고친 뒤(B). 기록은 저마다 제 줄과 함께 간다
 const K=(b,c)=>'kB:대한/'+b+(same?',':' | ')+'kC:대한/'+c,A={raw:'35um/대한/C공장 | SF10/대한/B공장 | PGMEA/한빛/A공장 | NMP/한빛/A공장 | PGMEA/삼짐/A공장 | NMP/삼짐/A공장',AUDIT:'aP:한빛/PGMEA | aN:한빛/NMP',KPI:K('B공장','C공장')},B={raw:'35um/대한/A공장 | SF10/대한/C공장 | PGMEA-2/한빛/A공장 | PGMEA/한빛/A공장 | PGMEA/삼짐/A공장 | NMP/삼짐/A공장',AUDIT:'aP:한빛/PGMEA-2 | aN:한빛/PGMEA',KPI:K('C공장','A공장')};
 await say('처음',p,A);const b1=await back(p);fs.writeFileSync(f(1),J(b1));x.eq(Object.keys(b1.data).filter(k=>b1.data[k]).sort().join(),'audit,kpi,mat,rm','백업1에 네 자료가 모두 있음');
 await p.evaluate(()=>{location.hash='#/app/mat/list'});await p.waitForTimeout(700);
 await edit(p,{name:'35um'},{},['C공장','A공장'],['[name=qpl][value=mv]'],['C공장 → A공장','C공장의 KPI 1달 기록도 A공장 쪽으로 옮겨 가요']);
 await edit(p,{name:'SF10'},{},['B공장','C공장'],['[name=qpl][value=mv]'],['B공장 → C공장','B공장의 KPI 1달 기록도 C공장 쪽으로 옮겨 가요']);
 await edit(p,{name:'PGMEA',supplier:'한빛'},{name:'PGMEA-2'},null,['[name=qmat][value=one]'],['PGMEA → PGMEA-2','2줄·AUDIT 1건의 이름이 함께 바뀌어요','‘한빛’의 AUDIT 1건에 적힌 이름만 바뀌어요']);
 await edit(p,{name:'NMP',supplier:'한빛'},{name:'PGMEA'},null,['[name=qmat][value=one]'],['NMP → PGMEA','‘한빛’의 AUDIT 1건에 적힌 이름만 그쪽으로 옮겨요','‘NMP’의 2줄·AUDIT 1건이 모두 옮겨 가요']);
 await p.waitForTimeout(700);await say('입력 창에서 고친 뒤',p,B);
 const b2=await back(p);fs.writeFileSync(f(2),J(b2));
 await p.evaluate(()=>BACK.open());await p.setInputFiles('#bkFile',f(1));await p.waitForSelector('[data-bk="apply"]');await p.click('[data-bk="apply"]');await p.waitForTimeout(2000);await say('포털에서 백업1 전체 복원',p,A);
 await p.evaluate(()=>{location.hash='#/app/mat/data'});await p.waitForTimeout(1200);const m=x.frame(p,'mat');await m.setInputFiles('#restoreFile',f(2));await m.waitForSelector('#modal-root #ok');await m.click('#modal-root #ok');await p.waitForTimeout(1200);await told(m,'복원했어요 되돌리기');await say('raw data 화면에서 백업2 복원',p,B);
 await m.click('#toast [data-act="undo"]');await p.waitForTimeout(1200);await told(m,'되돌렸어요');await say('되돌리기',p,A);await p.context().close()});
