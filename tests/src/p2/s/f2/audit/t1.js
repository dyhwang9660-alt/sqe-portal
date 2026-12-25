/* 제조사가 있는 자료(seed2)에서 AUDIT 화면: 목록·상세·담당자·찾기·등록 */
const T=require('./h.js'),{ok}=T,J=JSON.stringify;const enc=encodeURIComponent;
T.run('제조사 화면',async c=>{const p=await T.seeded(c,T.seed2);const a=await T.tab(c,'pages/audit.html#/materials');
 const id=n=>a.evaluate(n=>(AU.supLike(n)||{}).id,n),AT=await id('아토캠'),NA=await id('나래레진'),HB=await id('한빛케미칼');
 /* 1. 원자재별 제조사 = raw data */
 const rows=await a.$$eval('table.list tbody tr:not(.grp)',l=>l.map(r=>[...r.cells].slice(0,3).map(x=>x.innerText.trim().replace(/\s+/g,' '))));
 const M=(await T.get(p,'mat')).rows;const by={};M.forEach(r=>{if(!r.name)return;const m=r.maker||r.supplier,k=r.name+'|'+m;(by[k]=by[k]||[]).includes(r.supplier)||by[k].push(r.supplier)});
 let cur='';const seen={};rows.forEach(r=>{cur=r[0].replace(/ \(.*/,'')||cur;seen[cur+'|'+r[1].replace(/ 거래 종료$/,'')]=r[2]});
 const bad=Object.keys(by).filter(k=>{const m=k.split('|')[1],s=seen[k];return s===undefined||!(by[k].length===1&&by[k][0]===m?/^제조사와 같음/.test(s):by[k].every(x=>s.includes(x)))});
 ok(!bad.length,'원자재별 제조사의 제조사·공급사가 raw data와 같음 ('+Object.keys(by).length+'개)',[bad,seen]);
 ok(!J(rows).includes('온새미테크","온새'),'공급만 하는 회사는 제조사 칸에 없음');console.log('   머리글',await a.$$eval('table.list th',l=>l.map(x=>x.innerText).join(' | ')));
 /* 2. 상세 */
 await T.go(a,'#/supplier/'+AT);const txt=()=>a.innerText('#view');let t=await txt();ok(['공급사 나래레진','공급사 도담필러','공급사 온새미테크'].every(x=>t.includes(x))&&/만드는 원자재\s*3종/.test(t)&&!t.includes('공급하는 원자재'),'아토캠: 원자재 3종에 공급사가 적힘');
 ok(await a.getAttribute('#view .sec-h [data-md]','data-md')==='list?maker='+enc('아토캠'),'raw data 단추는 만드는 회사로 거른 목록');
 ok((await a.innerText('#barActs')).includes('담당자·메모'),'공급사가 아닌 제조사는 담당자·메모 단추');
 await T.go(a,'#/supplier/'+NA);t=await txt();ok(/만드는 원자재\s*2종/.test(t)&&/공급하는 원자재\s*1종/.test(t)&&t.includes('페놀 경화제'),'나래레진: 만드는 원자재 2종, 공급하는 원자재 1종');
 ok(/담당: 기술영업 이OO/.test(t)&&!(await a.innerText('#barActs')).includes('담당자'),'공급사이기도 하면 담당자는 raw data 것, 단추는 메모');
 await a.click('.sup-rows a');await a.waitForTimeout(350);ok(await a.evaluate(()=>location.hash)==='#/supplier/'+AT&&/audit\.html/.test(a.url()),'제조사 이름을 누르면 그 제조사 화면',a.url());
 await T.go(a,'#/supplier/'+HB);t=await txt();ok(t.includes('공급사 세진정밀')&&t.includes('직접 납품')&&/만드는 원자재\s*4종/.test(t),'한빛케미칼: 같은 원자재의 직접 납품과 공급사 세진정밀');
 const a2=await T.tab(c,'pages/audit.html#/supplier/'+NA);await a2.click('.sup-rows tr[data-mk^="ss-"] td:nth-child(4)');await a2.waitForTimeout(700);ok(/materials\.html#\/list\?row=/.test(decodeURIComponent(a2.url())),'공급하는 원자재 줄의 다른 칸을 누르면 raw data의 그 줄',a2.url());await a2.close();
 /* 3. 찾기 */
 await a.fill('#supSearch','온새미');await a.waitForTimeout(150);ok((await a.innerText('#tree')).includes('아토캠'),'왼쪽 찾기: 공급사 이름으로 제조사가 나옴',await a.innerText('#tree'));await a.fill('#supSearch','');
 /* 4. 담당자 */
 await T.go(a,'#/supplier/'+AT);await a.click('#barActs [data-edit-sup]');await a.waitForTimeout(250);ok(await a.locator('#sCon').count()===1&&(await a.innerText('#modal-root .modal')).includes('이름·원자재 목록은'),'담당자 칸이 있음');await a.screenshot({path:'shot/form_at.png'});
 await a.fill('#sCon','품질팀 정OO 부장');await a.fill('#sMemo','울산 2공장');await a.click('#sSave');await a.waitForTimeout(250);t=await txt();ok(t.includes('담당: 품질팀 정OO 부장')&&t.includes('울산 2공장'),'적은 담당자·메모가 보임');
 const con=async()=>((await T.get(p,'audit')).suppliers.find(s=>s.name==='아토캠')||{}).contact;ok(await con()==='품질팀 정OO 부장','저장됨');ok(!J((await T.get(p,'mat'))).includes('정OO 부장'),'raw data에는 올라가지 않음');
 const m=await T.tab(c,'pages/materials.html#/list');await m.evaluate(()=>{const d=MD.read();MD.set(d,d.rows.find(r=>r.supplier==='온새미테크'),'contact','온새미 담당');MD.set(d,d.rows.find(r=>r.supplier==='온새미테크'),'code','V-777');MD.rename(d,'sup','도담필러','도담소재');MD.write(d)});await a.waitForTimeout(500);
 for(const u of ['pages/rm_issue_v2.html','pages/kpi.html','SQE_portal.html']){const x=await T.tab(c,u);await x.close()}await a.reload();await a.waitForTimeout(700);
 ok(await con()==='품질팀 정OO 부장'&&(await txt()).includes('담당: 품질팀 정OO 부장'),'다른 화면이 맞춘 뒤에도 담당자가 그대로',await con());t=await txt();ok(t.includes('공급사 도담소재'),'바꾼 공급사 이름이 따라옴');
 await T.go(a,'#/materials');ok(/온새미테크\s*V-777/.test(await txt()),'공급사코드는 그 공급사의 것');
 await a.click('tr[data-go="#/supplier/'+HB+'"] [data-edit-sup]');await a.waitForTimeout(250);ok(await a.locator('#sCon').count()===0&&(await a.innerText('#modal-root .modal')).includes('이름·코드·담당자·원자재 목록은'),'공급사이기도 하면 담당자 칸이 없음');await a.keyboard.press('Escape');await a.waitForTimeout(200);
 /* 5. 등록 */
 await T.go(a,'#/audits');await a.click('[data-act="new-audit"]');await a.waitForTimeout(250);await a.selectOption('#fSup','_new');await a.fill('#fSupNew','온새미테크');let hint=await a.innerText('#fSupHint');ok(/공급사로 있는 회사/.test(hint)&&hint.includes('아토캠'),'납품만 하는 회사를 적으면 만드는 회사를 알려 줌',hint);
 await a.fill('#fSupNew','바른화학');hint=await a.innerText('#fSupHint');ok(/확인 필요/.test(hint)&&/공급사가 따로 있으면/.test(hint),'새 회사 안내',hint);await a.fill('#fNewMat','특수 용제 Z');await a.screenshot({path:'shot/form_new.png'});await a.click('#fSave');await a.waitForTimeout(200);const ts=await T.toast(a);ok(ts.includes('raw data에 확인 필요로 추가했어요. 공급사가 따로 있으면 raw data에서 정해 주세요'),'등록 알림',ts);await a.screenshot({path:'shot/toast.png'});
 let r=(await T.get(p,'mat')).rows.filter(r=>r.supplier==='바른화학');ok(r.length===1&&r[0].chk==='audit'&&r[0].name==='특수 용제 Z','확인 필요 줄 하나',r);await a.keyboard.press('Escape');
 /* 있는 제조사의 새 원자재: 공급사인 회사면 그 말은 붙지 않는다 */
 for(const [who,mat,want] of [[HB,'새 원자재 1',false],[AT,'새 원자재 2',true]]){await T.go(a,'#/supplier/'+who);await a.click('[data-act="new-audit-sup"]');await a.waitForTimeout(250);await a.fill('#fNewMat',mat);await a.click('#fSave');await a.waitForTimeout(200);const x=await T.toast(a);ok(x.includes('확인 필요로 추가했어요')&&x.includes('공급사가 따로')===want,'새 원자재 알림 '+mat,x);await a.keyboard.press('Escape');await a.waitForTimeout(150)}
 r=(await T.get(p,'mat')).rows.filter(r=>r.name==='새 원자재 2');ok(r.length===1&&r[0].supplier==='아토캠'&&r[0].contact==='품질팀 정OO 부장','제조만 하던 회사의 새 원자재는 그 회사를 공급사로 한 확인 필요 줄, 담당자도 함께',r);
 /* 공급사를 정해 주면 다시 제조만 하는 회사 */
 await m.evaluate(()=>{const d=MD.read();MD.asMaker(d,d.rows.find(r=>r.name==='새 원자재 2'),'온새미테크');MD.write(d)});await a.waitForTimeout(500);const d2=await T.get(p,'audit');ok(d2.audits.filter(x=>x.materials.includes('새 원자재 2')).length===1&&d2.suppliers.find(s=>s.id===d2.audits.find(x=>x.materials.includes('새 원자재 2')).supplierId).name==='아토캠'&&await con()==='품질팀 정OO 부장','공급사를 정해도 이력은 아토캠에, 담당자도 그대로',await con());
});
