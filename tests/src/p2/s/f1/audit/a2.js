/* 3·5·6·8·9·10번 */
const K=require('../../aud/kit.js');let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(c||x===undefined?'':' → '+JSON.stringify(x)))};
(async()=>{const b=await K.chromium.launch();const errs=[];
const p=await K.start(b,'pages/materials.html#/list',{t:500});p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
const w=t=>p.waitForTimeout(t||250),A=()=>K.DB(p,'audit'),go=async h=>{await p.goto('about:blank');await p.goto('http://m.test/pages/audit.html#/'+h);await w(600)},T=s=>p.locator(s).innerText();
// 예전 구성(저장된 양식·CHEMICAL 열)
await p.evaluate(()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));
 s.audits[0].purpose='정기 점검';
 s.cfg={v2:1,fields:[{key:'purpose',label:'목적',type:'list',list:'purposes',required:1},{key:'chemical',label:'CHEMICAL',type:'check'},{key:'c_x1',label:'고객사',type:'date',custom:true},{key:'result',label:'최종 판정',type:'result'}],
  layout:[{t:'sec',id:'s1',label:'기본'},{t:'f',key:'supplierId',w:2},{t:'f',key:'date',w:1},{t:'f',key:'materials',w:4},{t:'f',key:'type',w:1},{t:'f',key:'scope',w:1},{t:'f',key:'purpose',w:2},{t:'f',key:'chemical',w:1},{t:'f',key:'topic',w:4},{t:'f',key:'c_x1',w:1},{t:'f',key:'findings',w:4}],
  columns:[{key:'no',screen:true,excel:true},{key:'date',screen:true,excel:true},{key:'chemical',screen:true,excel:true},{key:'supplierId',screen:true,excel:true},{key:'purpose',screen:true,excel:true},{key:'result',screen:true,excel:true}],scr:[['no','date'],['chemical'],['supplierId','chemical'],['purpose'],['result']],dash:[]};
 s.audits[0].cf={c_x1:'2026-12-31'};
 s.suppliers.find(x=>x.id==='s1').off='2026-10-01';localStorage.setItem(k,JSON.stringify(s));
 const m=JSON.parse(localStorage.getItem('sqe-mat-v1'));m.rows.filter(r=>r.supplier==='나래레진').forEach(r=>r.off='2026-10-01');
 m.rows.push({id:'z1',supplier:'한빛케미칼',code:'V-100',contact:'',name:'pgmea',category:'용제',plant:'C공장',itemCode:'IC-101C',spec:'99.9% EL급',memo:''});
 m.cfg=m.cfg||undefined;localStorage.setItem('sqe-mat-v1',JSON.stringify(m))});
await go('audits');const head=await T('table.list thead');ok(!/CHEMICAL|chemical/.test(head)&&/최종 판정/.test(head)&&/목적/.test(head),'예전 구성의 CHEMICAL 열은 빠지고 나머지는 그대로',head);
await p.locator('[data-act="new-audit"]').first().click();await w();ok(await p.locator('[data-fk="purpose"]').count()===0,'등록 창에 목적 없음');ok(!/CHEMICAL/.test(await T('.modal')),'등록 창에 CHEMICAL 없음');
const ws=await p.evaluate(()=>['type','scope'].map(k=>document.querySelector('[data-fk="'+k+'"]').closest('.fld').className));ok(ws.every(x=>/w2/.test(x)),'유형·범위가 빈 자리를 채움',ws);
const so=await p.evaluate(()=>[...document.querySelectorAll('#fSup option')].map(o=>o.text));ok(!so.some(x=>/나래레진/.test(x)),'거래 종료 업체는 새 등록 목록에 없음',so);
await p.keyboard.press('Escape');await w();
const fo=await p.evaluate(()=>[...document.querySelectorAll('[data-f=sup] option')].map(o=>o.text));ok(fo.includes('나래레진 (거래 종료)'),'거르기 목록에 (거래 종료)',fo);
// 목적이 적힌 AUDIT 상세·수정
await p.locator('[data-audit="a0"]').first().click();await w(400);const d0=await T('.drawer');ok(/목적\s*정기 점검/.test(d0)&&/2026\.12\.31/.test(d0)&&!/2026-/.test(d0),'상세에 목적과 점 날짜',d0.slice(0,300));
await p.locator('[data-act="edit-audit"]').click();await w();ok(await p.locator('[data-fk="purpose"]').count()===0,'수정 창에도 목적 없음');await p.locator('[data-fk="topic"]').fill('고친 주제');await p.locator('#fSave').click();await w(400);let a0=(await A()).audits.find(a=>a.id==='a0');ok(a0.purpose==='정기 점검'&&a0.topic==='고친 주제','숨긴 채 저장해도 목적이 남음',a0.purpose);
await p.keyboard.press('Escape');await w(300);await p.locator('[data-audit="a3"]').first().click();await w(400);ok(!/목적/.test(await T('.facts')),'적지 않은 목적은 상세에 안 나옴');await p.keyboard.press('Escape');
let c=(await A()).cfg;ok(c.v3===1&&!c.layout.some(l=>l.key==='purpose')&&!JSON.stringify(c).includes('chemical'),'구성에 한 번만 적용한 표시',c.v3);
// 구성 편집에서 다시 켜기
await go('config/form');await w(300);const tray=await p.evaluate(()=>[...document.querySelectorAll('.ce *')].length&&[...document.querySelectorAll('button')].filter(b=>/^목적/.test(b.innerText.trim())).map(b=>b.outerHTML.slice(0,160)));console.log('  꺼진 항목',tray);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(b=>/^목적/.test(b.innerText.trim()))[0];b&&b.click()});await w(500);c=(await A()).cfg;ok(c.layout.some(l=>l.key==='purpose'),'구성 편집에서 목적을 다시 켬',c.layout.map(l=>l.key));
await go('audits');await p.locator('[data-act="new-audit"]').first().click();await w();ok(await p.locator('[data-fk="purpose"]').count()===1&&(await A()).cfg.layout.some(l=>l.key==='purpose'),'다시 열어도 켠 대로');
// 구성에 없는 이름을 적어 일정 저장
await p.keyboard.press('Escape');await go('plan/list');await p.locator('[data-act="pl-new"]').first().click();await w();await p.selectOption('#pSup','s2');await w(100);await p.fill('#pNewMat','새 동박 X');await p.locator('#pSave').click();await w(300);ok(/raw data에 확인 필요로 추가했어요/.test(await T('#toast')),'일정 저장 알림에 확인 필요 문장',await T('#toast'));
await p.locator('[data-act="pl-new"]').first().click();await w();await p.selectOption('#pSup','s2');await p.locator('#pSave').click();await w(300);ok(!/raw data/.test(await T('#toast'))&&/일정에 추가했어요/.test(await T('#toast')),'늘지 않았으면 문장 없음',await T('#toast'));
// 협력사 상세
await go('supplier/s0');const sr=await T('.sup-rows'),h2=await p.locator('.sec-h h2').first().innerText();ok(/4종/.test(h2),'납품 원자재 4종',h2);ok(await p.locator('.sup-rows tbody tr').count()===4,'네 줄로 묶임',sr);
const r1=await p.locator('.sup-rows tbody tr').first().innerText();ok(/A공장, B공장, C공장/.test(r1)&&/A공장, B공장\s*IC-101/.test(r1)&&/C공장\s*IC-101C/.test(r1),'공장마다 다른 품목코드는 공장과 함께',r1);ok(/C공장 \(거래 종료\)/.test(sr),'끝난 공장 표시',sr);
ok(/원자재명/.test(sr)&&/원자재 종류/.test(sr),'머리글이 raw data 항목 이름');
await p.screenshot({path:__dirname+'/a2_sup.png'});
await p.evaluate(()=>{const m=JSON.parse(localStorage.getItem('sqe-mat-v1'));m.cfg={fields:[{key:'itemCode',label:'자재번호'}]};localStorage.setItem('sqe-mat-v1',JSON.stringify(m))}).catch(e=>console.log('  cfg 없음',String(e).slice(0,80)));
await go('supplier/s0');ok(/자재번호/.test(await T('.sup-rows thead')),'raw data 구성에서 바꾼 이름을 따름',await T('.sup-rows thead'));
await go('supplier/s1');ok(/0종\s*거래 종료 3/.test(await p.locator('.sec-h h2').first().innerText())&&await p.locator('.sup-rows .tag.off').count()===3,'모두 끝난 업체',await p.locator('.sec-h h2').first().innerText());
// 원자재별
await go('materials');ok(/제조사 최근 최종 판정/.test(await T('table.list thead'))&&/제조사 최근 점수/.test(await T('table.list thead')),'구성에서 바꾼 이름이 붙음',await T('table.list thead'));ok(await p.locator('#barActs button').count()===1,'단추 하나',await T('#barActs'));
ok(await p.locator('#btnAddSup').count()===1&&await p.locator('#quick a').first().isVisible(),'단독으로 열면 모아 보기·+ 그대로');
await go('materials?name='+encodeURIComponent('PGMEA '));const ms=await T('#view');ok(/PGMEA/.test(ms)&&!/NMP|SF-10/.test(ms)&&await p.locator('.fsel.on').count()===1,'원자재 하나만',ms);await p.screenshot({path:__dirname+'/a2_mat.png'});
await p.locator('.fsel.on .fx').click();await w(400);ok(await p.evaluate(()=>location.hash)==='#/materials'&&/NMP/.test(await T('#view')),'조건을 빼면 모두');
await go('materials?name='+encodeURIComponent('없는 원자재'));ok(/만드는 제조사가 없어요/.test(await T('#view')),'없는 이름');await p.locator('.empty [data-go]').click();await w(400);ok(/NMP/.test(await T('#view')),'조건 지우기');
ok(/^7\s*거래 종료 1$/.test((await T('#supN')).trim()),'왼쪽 협력사 수',await T('#supN'));
await go('dash');console.log('  현황판 제목',await p.evaluate(()=>document.querySelector('.page-h p').textContent));
await go('library');await p.locator('[data-act="new-sheet"]').first().click();await w();const ks=await p.evaluate(()=>[...document.querySelectorAll('#kSup option')].map(o=>o.text));ok(!ks.some(x=>/CHEMICAL/.test(x))&&JSON.stringify(ks.slice(1,-1))===JSON.stringify(ks.slice(1,-1).slice().sort((a,b)=>a.localeCompare(b,'ko'))),'체크시트 고르기는 가나다 순',ks);
await p.keyboard.press('Escape');
// 표 복사
await go('plan/year');const cp=await p.evaluate(()=>new Promise(r=>{document.addEventListener('copy',e=>setTimeout(()=>{}),true);const o=DataTransfer.prototype.setData;const got={};DataTransfer.prototype.setData=function(t,v){got[t]=v;return o.call(this,t,v)};document.querySelector('[data-act="pl-copy"]').click();setTimeout(()=>r(got),200)}));
const done=(cp['text/plain']||'').split('상태: 완료').length-1,cnt=+(/완료\s*(\d+)/.exec(await T('.pl-cnt'))||[])[1],rows=((cp['text/html']||'').match(/<tr/g)||[]).length-1;ok(done===cnt&&/일정 없이 시행/.test(cp['text/html']),'표 복사의 완료 수가 화면과 같음',[done,cnt,rows]);
console.log(`-- ${n-bad}/${n} 오류 ${errs.length}`,errs.slice(0,3));await b.close()})();
