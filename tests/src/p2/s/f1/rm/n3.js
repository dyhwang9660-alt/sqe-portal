// 품목코드 (약속5)
const {run}=require('./lib.js');const T=new Date().toLocaleDateString('sv');
run('n3 품목코드',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues');let x,R;
 // 공장마다 코드가 다르고, 하나는 비어 있고, 하나는 공장이 빈 줄
 await p.evaluate(()=>{const m=JSON.parse(localStorage.getItem('sqe-mat-v1'));m.rows.find(r=>r.id==='r2').itemCode='IC-101B';const n=m.rows.find(r=>r.name==='구형 실리카 SF-10'&&r.plant==='C공장');n.itemCode='';const d=m.rows.find(r=>r.name==='DICY 경화제');d.plant='';d.itemCode='IC-701';m.n++;localStorage.setItem('sqe-mat-v1',JSON.stringify(m))});await p.reload();await p.waitForTimeout(900);
 const f='#modal-root ',code=()=>p.locator(f+'[data-f=_code]').evaluate(e=>[e.value,e.readOnly]),sv=()=>p.ck(f+'[data-act=form-save]');
 const snap=async()=>{const o={};(await p.raw()).rows.forEach(r=>o[r.id]=r.itemCode||'');return o},diff=(a,b)=>Object.keys(b).filter(k=>a[k]!==b[k]).map(k=>[k,a[k],b[k]]);
 const s0=await snap();
 const add=async o=>{await p.go('#/issues/new');for(const k of ['_cat','_matName','supplier','plant','_code','source','description']){if(o[k]===undefined)continue;const e=p.locator(f+'[data-f="'+k+'"]');(await e.evaluate(e=>e.tagName))==='SELECT'?await e.selectOption(o[k]):await e.fill(o[k]);await e.dispatchEvent('change');await p.waitForTimeout(60)}};
 await add({_cat:'용제',_matName:'PGMEA',supplier:'한빛케미칼',plant:'A공장',source:'VOC',description:'코드 시험'});let c=await code();ok(c[0]==='IC-101'&&c[1],'A공장 코드, 보기만',c);
 ok(/raw data에서 고치기/.test(await p.tx('#hint-code')),'고치는 곳 안내');ok(await p.locator('#hint-code a').getAttribute('data-to')==='list?id=r1','그 줄로 바로',await p.locator('#hint-code a').getAttribute('data-to'));
 await p.selectOption(f+'[data-f=plant]','B공장');c=await code();ok(c[0]==='IC-101B'&&c[1],'공장을 바꾸면 코드도',c);ok(await p.locator('#hint-code a').getAttribute('data-to')==='list?id=r2','링크도 r2');
 await p.selectOption(f+'[data-f=plant]','C공장');c=await code();ok(c[0]===''&&!c[1],'그 공장 줄이 없으면 적을 수 있음',c);ok(!(await p.tx('#hint-code')),'안내 없음');
 await p.fill(f+'[data-f=_code]','NEW-C');await p.selectOption(f+'[data-f=plant]','A공장');c=await code();ok(c[0]==='IC-101'&&c[1],'다시 A',c);await p.selectOption(f+'[data-f=plant]','C공장');c=await code();ok(c[0]==='NEW-C'&&!c[1],'적은 것은 남음',c);
 await p.screenshot({path:'out/n3a.png'});await sv();await p.waitForTimeout(400);let s1=await snap(),d=diff(s0,s1);ok(d.length===1&&d[0][2]==='NEW-C','새 공장 줄에만 코드',d);R=(await p.raw()).rows.find(r=>r.id===d[0][0]);ok(R.plant==='C공장'&&R.supplier==='한빛케미칼'&&R.chk==='rm','C공장 줄',R);
 ok(/NEW-C/.test(await p.tx('.drawer')),'상세에 C공장 코드');
 // 비어 있는 코드 채우기 (도담필러 C공장)
 x=(await p.db()).issues.find(i=>i.supplier==='도담필러'&&i.plant==='C공장');if(!x){x=(await p.db()).issues.find(i=>i.supplier==='도담필러')}
 await p.go('#/issues/i-'+x.id);await p.ck('[data-act=edit-issue]');await p.selectOption(f+'[data-f=plant]','C공장');c=await code();ok(c[0]===''&&!c[1],'빈 코드는 적을 수 있음',c);await p.fill(f+'[data-f=_code]','IC-401C');await sv();await p.waitForTimeout(300);let s2=await snap();d=diff(s1,s2);ok(d.length===1&&d[0][2]==='IC-401C','C공장 줄에만',d);
 // 고친 값이 이미 있는 코드를 못 바꾸는지: 다른 항목만 저장
 await p.ck('[data-act=edit-issue]');c=await code();ok(c[1],'이제 보기만',c);await p.locator(f+'[data-f=_code]').evaluate(e=>{e.readOnly=false;e.value='HACK';e.dispatchEvent(new Event('input',{bubbles:true}))});await sv();await p.waitForTimeout(300);ok(!diff(s2,await snap()).length,'있는 코드는 창에서 안 바뀜');
 // 공장이 빈 줄 (DICY)
 await add({_cat:'경화제',_matName:'DICY 경화제',supplier:'온새미테크',plant:'A공장',source:'VOC',description:'공장 빈 줄'});c=await code();console.log('  공장 빈 줄',c);
 await p.keyboard.press('Escape');await p.waitForTimeout(300);
 // 새 업체 + 코드
 let s3=await snap();await add({_cat:'용제',_matName:'NMP',supplier:'새업체',plant:'A공장',source:'VOC',description:'새 업체'});c=await code();ok(c[0]===''&&!c[1],'새 업체는 적음',c);await p.fill(f+'[data-f=_code]','N-1');await sv();await p.waitForTimeout(400);d=diff(s3,await snap());ok(d.length===1&&d[0][2]==='N-1','새 업체 줄에만',d);
 // 다시 열어도, 다른 화면이 저장해도 유지
 await p.reload();await p.waitForTimeout(900);ok(!diff(await snap(),await snap()).length&&(await snap()).r1==='IC-101'&&(await snap()).r2==='IC-101B','다시 열어도 그대로',await snap());
 // 찾기 · 원자재별 · 목록
 await p.fill('#q, .fbar input[data-q], .fbar input','IC-101B').catch(()=>{});await p.waitForTimeout(400);const rows=await p.locator('tr.r').count();const db=await p.db(),mt=db.materials.find(m=>m.name==='PGMEA').id;ok(rows===db.issues.filter(i=>i.materialId===mt&&i.supplier==='한빛케미칼'&&i.plant==='B공장').length,'코드로 찾기: 그 공장 것만',rows);
 await p.go('#/material/'+mt);await p.screenshot({path:'out/n3b.png'});const t=await p.tx('#view');console.log('  원자재별:',(t.match(/[^\n]*IC-101[^\n]*/g)||[]).join(' | '));ok(/A공장 IC-101, B공장 IC-101B/.test(t),'협력사 묶음에 공장별 코드');
});
