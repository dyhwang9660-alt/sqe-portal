/* 지적 23: 예전 판 탭이 저장하면 사라지던 제조사 칸이 새 판을 열면 돌아온다. 구성에서 숨긴 것은 숨은 채. node b23.js [V=old] (예전 판: rv20/prev) */
const fs=require('fs'),U=require('./uu.js'),{K,X,V}=U,PREV=__dirname+'/../../../rv20/prev/pages/materials.html';
K.go(async b=>{const P=X.mk(V,[['용제','IPA','한슬상사','A공장','',{memo:'R1'}]]),p=await U.open(b,P);let prev=0;const heads=q=>q.evaluate(()=>[...document.querySelectorAll('table.raw thead th')].map(e=>e.innerText.trim().replace(/\s+/g,' ')).join(' | '));
 /* 예전 판 화면: 같은 출처에서 prev의 파일을 내준다 */
 await p.cx.route('http://m.test/prev/**',r=>r.fulfill({body:fs.readFileSync(PREV),contentType:'text/html; charset=utf-8'}));
 await p.row('R1');await p.put('maker','동해화학');await p.save();if(await p.box())await p.okc();const a=await heads(p);await p.goto('http://m.test/blank');
 /* 새 MD는 두 판이 함께 열려 있으면 새 판을 멈추므로, 예전 판만 열어 저장하고 닫은 뒤 새 판을 연다 */
 const o=await p.cx.tab('prev/materials.html#/list',900);
 const od=await o.evaluate(()=>/제조사/.test(document.querySelector('thead').innerText));const id=await p.evaluate(()=>JSON.parse(localStorage.getItem('sqe-mat-v1')).rows[0].id);await o.evaluate(i=>location.hash='#/list?row='+i,id);await o.waitForTimeout(500);await o.fill('#drawer-root [data-v="spec"]','99%');await o.click('#drawer-root [data-act="save-row"]');await o.waitForTimeout(700);await o.close();
 const cf=()=>p.evaluate(()=>{const c=JSON.parse(localStorage.getItem('sqe-mat-v1')).cfg||{};return 'v'+c.v+' maker '+(c.fields||[]).some(f=>f.key==='maker')});const c1=await cf();await p.goto('http://m.test/pages/materials.html#/list');await p.waitForTimeout(900);const z=await heads(p);await p.evaluate(i=>location.hash='#/list?row='+i,id);await p.waitForTimeout(500);const box=!!await p.$('#drawer-root [data-v="maker"]'),v=box&&await p.inputValue('#drawer-root [data-v="maker"]');
 K.ok(/제조사/.test(a)&&/제조사/.test(z)&&z===a&&v==='동해화학','예전 판이 저장한 뒤 새 판을 열면 목록과 입력 창에 제조사가 돌아옴','예전 화면에 제조사 '+od+' · 저장된 구성 '+c1+' · 전 '+a+' → 뒤 '+z+' · 입력 창 '+v);
 /* 구성 편집에서 숨기면 숨은 채 */
 await p.evaluate(()=>location.hash='#/config/list');await p.waitForTimeout(700);const all=p.locator('.ce-panel [data-ce="all"]');if(await all.count())await all.first().click();await p.waitForTimeout(150);const T='.ce-panel [data-ce="tg:list:maker"]';await p.locator(T).first().click();await p.waitForTimeout(600);await p.evaluate(()=>location.hash='#/list');await p.waitForTimeout(500);const h1=await heads(p);await p.reload();await p.waitForTimeout(900);const h2=await heads(p),c2=await cf();
 K.ok(!/제조사/.test(h1)&&!/제조사/.test(h2)&&h1===h2,'구성에서 숨긴 제조사는 새로 열어도 숨은 채',h2+' · '+c2);
 await p.cx.close()});
