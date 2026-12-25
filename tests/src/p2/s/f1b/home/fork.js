/* 두 컴퓨터에서 이름을 따로 바꾼 뒤, 한쪽의 전체 백업(모두 또는 일부)을 다른 쪽에 복원 */
const K=require('../../aud/kit.js');let n=0,bad=0;const ok=(c,t,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t+(c?'':' '+JSON.stringify(x)))};
const KEY={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
(async()=>{const b=await K.chromium.launch();for(const ids of [['mat','rm'],['mat','audit','kpi'],['mat'],['mat','rm','audit','kpi']]){const p=await K.start(b,'SQE_portal.html#/home',{vp:{width:1440,height:900},t:1800});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
 const file=await p.evaluate(([KEY,ids])=>{const all=()=>{for(let i=0;i<5;i++)['rm','audit','kpi'].forEach(a=>MD.syncStored(a))};all();const S0=Object.values(KEY).map(k=>[k,localStorage.getItem(k)]);
  const ren=(f,t)=>{const d=MD.read();MD.rename(d,'sup',f,t);MD.write(d);all()};ren('한빛케미칼','한빛소재');const data={};ids.forEach(i=>data[i]=JSON.parse(localStorage.getItem(KEY[i])));
  S0.forEach(([k,v])=>localStorage.setItem(k,v));ren('나래레진','나래화학');return JSON.stringify({sqe:'all',version:1,at:MD.today(),data})},[KEY,ids]);
 const sum=()=>p.evaluate(KEY=>{const g=k=>JSON.parse(localStorage.getItem(KEY[k])),m=g('mat'),r=g('rm'),a=g('audit'),k=g('kpi');const u=l=>[...new Set(l)].sort().join();return{raw:u(m.rows.map(x=>x.supplier)),줄:m.rows.length,확인:m.rows.filter(x=>x.chk).length,이슈:r.issues.length,이슈업체:u(r.issues.map(x=>x.supplier)),A:a.audits.length,A업체:u(a.suppliers.map(x=>x.name)),K업체:u(k.vendors.map(x=>x.name)),K:Object.values(k.rec).reduce((s,x)=>s+Object.keys(x).length,0)}},KEY);
 const w=await sum();await p.click('#btnBk');await p.waitForTimeout(500);
 await p.setInputFiles('#bkFile',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(file)});await p.waitForTimeout(600);
 await Promise.all([p.waitForNavigation(),p.click('[data-bk=apply]')]);await p.waitForTimeout(2200);await p.evaluate(()=>{for(let i=0;i<5;i++)['rm','audit','kpi'].forEach(a=>MD.syncStored(a))});const s=await sum();
 const f=x=>!/한빛케미칼|나래레진/.test(x),part=ids.length<4;
 if(part)ok(['raw','이슈업체','A업체','K업체'].every(q=>/한빛소재/.test(s[q])&&/나래레진/.test(s[q])&&!/나래화학|한빛케미칼/.test(s[q])),ids.join('+')+' 네 자료 모두 백업의 이름',s);else ok(['raw','이슈업체','A업체','K업체'].every(q=>/한빛소재/.test(s[q])&&/나래레진/.test(s[q])&&!/나래화학|한빛케미칼/.test(s[q])),'모두 든 백업은 백업 그대로',s);
 ok(s.이슈===w.이슈&&s.A===w.A&&s.K===w.K&&s.줄===w.줄&&s.확인===w.확인,ids.join('+')+' 기록과 줄 수 그대로',[w,s]);ok(!er.length,'화면 오류 없음',er);await p.close()}
 console.log(n+'개, 실패 '+bad);await b.close()})();
