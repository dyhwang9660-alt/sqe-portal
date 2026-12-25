/* 연결2: 대응 미작성의 수와 눌러서 열린 수. 조건 표시·지우기, 홈에서 오는 주소, 양식 엑셀 */
const K=require('./k.js'),{ok}=K,cp=require('child_process'),files=[];K.go(async cx=>{await cx.seed(K.seedx);
 const p=await cx.open('host?%23/score',1200);let f=p.K();const all=[...new Set((await p.DB('kpi')).vendors.map(v=>v.name))];
 const H=async h=>{await f.evaluate(h=>location.hash=h,h);await p.waitForTimeout(450)};
 const st=()=>f.evaluate(()=>({h:decodeURIComponent(location.hash),n:Object.fromEntries([...document.querySelectorAll('.stat [data-n]')].map(e=>[e.dataset.n,+e.textContent])),chip:[...document.querySelectorAll('.fchip')].map(e=>e.innerText.trim()),rows:document.querySelectorAll('#view tr[data-row]').length,who:[...new Set([...document.querySelectorAll('#view tr[data-row] .nm button')].map(e=>e.textContent))].join(),on:(document.querySelector('#pp .on')||{}).textContent,empty:(document.querySelector('.empty')||{}).innerText}));
 const go=async()=>{await f.click('a.stat[href*=reply]');await p.waitForTimeout(450)};
 const cat=async v=>{await f.selectOption('#fcat',v);await p.waitForTimeout(300)};
 let a,b;
 await H('#/score?ym=2026-12&f=all');a=await st();await go();b=await st();ok(a.n.todo===b.rows&&!b.chip.length,'조건 없음 '+a.n.todo+' = '+b.rows);const T=a.n.todo;
 await H('#/score?ym=2026-12&f=b&mat=PGMEA');a=await st();await go();b=await st();ok(a.n.todo<T&&a.n.todo===b.rows&&b.n.todo===b.rows&&/PGMEA/.test(b.chip.join()),'PGMEA '+a.n.todo+' = '+b.rows,b);
 await H('#/score?ym=2026-12&f=all');await cat('동박(Copper Foil)');a=await st();await go();b=await st();ok(a.n.todo===2&&b.rows===2&&b.who==='라온포일'&&/동박/.test(b.chip.join()),'동박 '+a.n.todo+' = '+b.rows,b);await p.screenshot({path:K.D+'/s4_1440.png'});
 /* 새로 고쳐도, 조건을 지우면 */
 if(b.chip.length){await H(b.h.slice(1)+'');await f.evaluate(()=>location.reload());await p.waitForTimeout(1200);f=p.K();b=await st();ok(b.rows===2&&b.chip.length===1,'새로 고쳐도 그대로',b);
  await f.click('.fchip');await p.waitForTimeout(400);b=await st();ok(!b.chip.length&&b.rows===T&&!/cat=/.test(b.h),'지우면 모두 '+b.rows,b.h);await f.evaluate(()=>location.reload());await p.waitForTimeout(1200);f=p.K();b=await st();ok(!b.chip.length&&b.rows===T,'지운 뒤 새로 고쳐도 지워진 채')}
 /* 종류 + 원자재 + 공장 */
 await H('#/score?ym=2026-12&f=all&mat=PGMEA');await cat('용제');await f.evaluate(()=>[...document.querySelectorAll('#pp button')].find(b=>b.textContent==='A공장').click());await p.waitForTimeout(300);a=await st();await go();b=await st();ok(a.n.todo===b.rows&&b.on==='A공장'&&b.chip.length===2,'공장·종류·원자재 '+a.n.todo+' = '+b.rows,b);
 if(b.chip.length===2){await f.click('.fchip');await p.waitForTimeout(300);b=await st();ok(b.chip.length===1&&/PGMEA/.test(b.chip[0]),'하나씩 지움',b.chip)}
 /* 적으면 수가 함께 바뀐다 (거른 수로) */
 await H('#/score?ym=2026-12&f=all');await f.evaluate(()=>document.querySelector('#pp button').click());await p.waitForTimeout(200);await cat('동박(Copper Foil)');await go();a=await st();for(const k of ['p','t','a']){const x=f.locator('tr[data-row]').first().locator('[data-r='+k+']');if(await x.count())await x.fill('적음')}await p.waitForTimeout(600);b=await st();ok(b.n.all===a.n.all&&b.n.todo===a.n.todo-1&&b.n.done===a.n.done+1,'적는 동안 위의 수',[a.n,b.n]);
 /* 거른 채 양식 엑셀 */
 const dl=async(sel,pick,n)=>{const w=p.waitForEvent('download',{timeout:9000}).catch(()=>0);await f.click(sel);await p.waitForTimeout(350);const m=await f.evaluate(()=>{const m=document.querySelector('#modal-root .modal');return m?m.innerText.replace(/\s+/g,' '):''});if(m){if(pick)await f.click('#modal-root input[value='+pick+']');await f.click('#ok')}const d=await w,g=K.D+'/x_'+n+'.xlsx';if(!d)return{m,name:''};await d.saveAs(g);files.push(g);return{m,name:d.suggestedFilename(),o:cp.execFileSync('python3',['-I',K.D+'/leak.py',g,'라온포일',all.join('|')]).toString()}};
 let r=await dl('[data-act=xls-form]','','form1');ok(/거른 제조사만/.test(r.m)&&/CLEAN/.test(r.o),'양식 엑셀도 거른 업체만',[r.m,r.name,r.o.split('\n')[1]]);r=await dl('[data-form]','','form2');ok(/CLEAN/.test(r.o),'공장마다 있는 양식 단추도',[r.m,r.name]);r=await dl('[data-act=xls-form]','all','form3');ok(!/CLEAN/.test(r.o),'전체를 고르면 모두',[r.name,r.o.split('\n')[1]]);
 /* 홈에서 오는 주소 */
 await H('#/reply?ym=2026-12&f=todo');b=await st();ok(!b.chip.length&&b.rows>=T-1&&b.on==='전체','홈에서 오는 주소는 조건 없이',b.rows);
 await H('#/score?ym=2026-12&f=all');await cat('동박(Copper Foil)');await go();await H('#/reply');b=await st();ok(!b.chip.length,'왼쪽 이름표로 다시 누르면 조건 없이',b.h);
 /* 맞는 것이 없을 때 */
 await H('#/reply?f=all&mat='+encodeURIComponent('없는 원자재'));b=await st();ok(/이 조건/.test(b.empty||''),'맞는 것이 없으면',b.empty);
 /* 빈 화면 글 (모양9) */
 await H('#/score?mat='+encodeURIComponent('PET 이형필름'));b=await st();ok(!/\([를로는]\)/.test(b.empty||'(를)'),'조사',b.empty);
 /* 뒤로 */
 await H('#/score?ym=2026-12&f=b&mat=PGMEA');a=await st();await go();await f.evaluate(()=>history.back());await p.waitForTimeout(500);b=await st();ok(b.chip.join()===a.chip.join()&&b.rows===a.rows,'뒤로 가면 그 조건 그대로',b.chip);
});process.on('exit',()=>{if(!files.length)return;const o=cp.spawnSync('dotnet',[K.S+'/oxv/bin/Release/net8.0/oxv.dll',...files]);console.log(o.stdout.toString()+o.stderr.toString());if(o.status)process.exitCode=1});
