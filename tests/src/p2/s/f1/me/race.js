/* 포털 안 KPI에서 값을 적자마자 왼쪽 아래 '백업 받기'를 누르면 방금 적은 값이 파일에 들어가는지 */
const {start,frame,DB,chromium}=require('../../aud/kit.js');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await start(b,'SQE_portal.html#/app/kpi/score',{t:2500});
const f=p.frames().find(x=>/kpi\.html/.test(x.url()));if(!f){console.log('KPI 화면 없음',p.frames().map(x=>x.url()));return b.close()}
const ins=await f.evaluate(()=>[...document.querySelectorAll('input')].filter(i=>i.offsetParent).map(i=>[i.type,i.dataset.k||i.dataset.f||i.name||'',i.value,i.getAttribute('aria-label')||'',i.closest('tr')&&i.closest('tr').dataset.v||i.closest('tr')&&i.closest('tr').dataset.id||'']).slice(0,12));console.log(ins);
const i=f.locator('tr input:visible').first();await i.click();await i.fill('');await i.pressSequentially('37',{delay:5});
const btn=p.locator('[data-bk="open"]').first();const t0=Date.now();
await btn.click();await p.waitForTimeout(0);
const [d]=await Promise.all([p.waitForEvent('download',{timeout:9000}),p.locator('[data-bk="take"]').last().click({force:true})]);await d.saveAs(__dirname+'/race.json');console.log('걸린 ms',Date.now()-t0);
const o=JSON.parse(fs.readFileSync(__dirname+'/race.json','utf8'));const db=await p.evaluate(()=>localStorage['sqe-kpi-v1']);const has=s=>(JSON.stringify(s).match(/"?37"?/g)||[]).length;
console.log('파일 KPI에 37',has(o.data.kpi.rec),'· 저장된 KPI에 37',has(JSON.parse(db).rec),'· 같음',JSON.stringify(o.data.kpi.rec)===JSON.stringify(JSON.parse(db).rec));
await b.close()})();
