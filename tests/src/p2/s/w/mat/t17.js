/* KPI 평가 창 무작위: node t17.js 씨앗…  저장 → 기대값과 견줌 → 되돌리기 → 처음과 같은지. 사이사이 업체 이름 바꾸기·줄 더하기 */
const l=require('../../rvA/c.js'),{L,ok,DB,S}=l;
const snap=async p=>{const m=await DB(p,'md'),k=await DB(p,'kp'),pn={};k.plants.forEach(x=>pn[x.id]=x.name);
 return JSON.stringify([m.rows.map(r=>[r.id,r.supplier,r.name,r.plant,r.off||'',r.nk?1:0]).sort(),k.vendors.map(v=>[v.id,v.name,pn[v.plant],v.from||'',v.to||'',v.nk?1:0,v.off||'']).sort(),k.rec])};
(async()=>{const b=await L.chromium.launch();let bad=0,n=0;
for(const seed of process.argv.slice(2).map(Number)){let s=seed;const R=k=>{s=(s*1103515245+12345)%2147483648;return Math.floor(s/65536)%k};const p=await S(b),er=[];p.on('pageerror',e=>er.push(e.message));
 const M=()=>['','2026-0'+(1+R(9)),'2026-1'+R(3),'2027-0'+(1+R(9))][R(4)];const t0=Date.now();
 for(let i=0;i<30&&Date.now()-t0<48000;i++){
  if(R(4)===0)await p.evaluate(([a,c])=>{const d=MD.read(),s=[...new Set(d.rows.map(r=>r.supplier).filter(Boolean))];const un=[];MAT.begin(d,un);if(a===0)MAT.rename(d,'sup',s[c%s.length],s[c%s.length]+'x',un);else if(a===1)MAT.add(d,{category:'용제',name:'N'+c,supplier:s[c%s.length],plant:['A공장','B공장','C공장'][c%3]},un);else{const r=d.rows[c%d.rows.length];MAT.setv(d,r,'off',r.off?'':'2026-11-01',un)}MD.write(d);MD.syncStored('rm');MD.syncStored('audit');MD.syncStored('kpi')},[R(3),R(100)]);
  await p.evaluate(()=>{location.hash='#/list'});await p.reload();await p.waitForTimeout(250);
  const a=await snap(p),e=p.locator('[data-ev]');const c=await e.count();if(!c)break;
  if(R(3)===0){await p.locator('table.raw thead .ck').first().click();await p.waitForTimeout(80);await p.click('[data-b="ev"]')}else await e.nth(R(c)).click();await p.waitForTimeout(120);
  const rows=await p.locator('.pls.evs>div').count(),want={},heads=await p.$$eval('.pls.evs>div',l=>l.map(x=>x.getAttribute('data-mk').slice(3)));
  for(let j=0,m=1+R(4);j<m;j++){const all=rows>1&&R(4)===0,w=all?'*':String(R(rows));if(R(3)===0)await p.click('[data-en="'+w+'"]');else{const q=p.locator('[data-em="'+(R(2)?'from':'to')+'"][data-i="'+w+'"]');if(await q.isEnabled())await q.fill(M())}}
  const st=await p.$$eval('.pls.evs>div',l=>l.map(x=>[x.querySelector('[data-en]').getAttribute('aria-checked')==='false'?1:0,x.querySelector('[data-em="from"]').value,x.querySelector('[data-em="to"]').value]));heads.forEach((h,j)=>want[h]=st[j]);
  if(await p.locator('#ok').isDisabled()){const badp=st.some(x=>x[1]&&x[2]&&x[1]>x[2]);const same=await p.evaluate(w=>{const k=JSON.parse(localStorage['sqe-kpi-v1']),pn={};k.plants.forEach(x=>pn[x.id]=x.name);return k.vendors.every(v=>{const x=w[v.name+'|'+pn[v.plant]];return !x||(v.nk?1:0)===x[0]&&(v.from||'')===x[1]&&(v.to||'')===x[2]})},want);n++;if(!badp&&!same){bad++;console.log('FAIL 저장이 막힘',seed,i,JSON.stringify(want))}await p.keyboard.press('Escape');await p.waitForTimeout(60);continue}
  await p.click('#ok');await p.waitForTimeout(200);n++;const k=await DB(p,'kp'),md=await DB(p,'md'),pn={};k.plants.forEach(x=>pn[x.id]=x.name);const got=Object.keys(want).filter(h=>{const v=k.vendors.find(v=>v.name+'|'+pn[v.plant]===h),x=want[h];return !v||(v.nk?1:0)!==x[0]||(v.from||'')!==x[1]||(v.to||'')!==x[2]||!md.rows.filter(r=>r.supplier+'|'+r.plant===h).every(r=>(r.nk?1:0)===x[0])});if(got.length){bad++;console.log('FAIL 저장값',seed,i,got.join(),JSON.stringify(want))}
  if(JSON.stringify(k.rec)!==JSON.stringify(JSON.parse(a)[2])){bad++;console.log('FAIL 기록이 바뀜',seed,i)}
  const u=p.locator('#toast [data-act="undo"]');if(!await u.count()){bad++;console.log('FAIL 되돌리기 없음',seed,i,await p.innerText('#toast'));continue}await u.click();await p.waitForTimeout(150);const z=await snap(p);if(z!==a){bad++;console.log('FAIL 되돌리기',seed,i,'\n',a.slice(0,1500),'\n',z.slice(0,1500))}
  if(R(2)){await e.first().click().catch(()=>{});await p.waitForTimeout(100);const f=p.locator('[data-em="from"][data-i="0"]');if(await f.count()&&await f.isEnabled()){await f.fill('2026-02');if(await p.locator('#ok').isEnabled())await p.click('#ok')}await p.waitForTimeout(100)}
 }if(er.length){bad++;console.log('FAIL 오류',er.slice(0,3))}await p.close()}
if(!n){bad++;console.log('FAIL 한 번도 못 함')}console.log(n+'번, 실패 '+bad);await b.close()})();
