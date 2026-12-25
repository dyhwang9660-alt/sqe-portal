/* 여러 제조사를 차례로 채우기 + 되돌리기 */
const {run,ctx,tab,dump,D,ok,modal,toast}=require('./h.js');
const sum=async p=>{const a=await p.db('audit'),k=await p.db('kpi'),m=await p.db('mat');const s=Object.fromEntries(a.suppliers.map(s=>[s.id,s.name]));const pl=Object.fromEntries(k.plants.map(x=>[x.id,x.name]));
 return {au:a.audits.map(x=>x.no+':'+s[x.supplierId]).join(' '),kp:k.vendors.map(v=>v.name+'/'+pl[v.plant]+'='+Object.keys(k.rec).filter(m=>k.rec[m][v.id]).length).join(' '),chk:m.rows.filter(r=>r.chk).map(r=>r.name+'/'+r.supplier+'/'+r.plant+'/'+r.chk).join(' '),mk:m.rows.filter(r=>r.maker).map(r=>r.supplier+'>'+r.maker+'/'+r.name+'/'+r.plant).join(' ')}};exports.sum=sum;
if(require.main===module)run('제조사 여러 개',async b=>{const c=await ctx(b,{ls:'c1'});const p=await tab(c,'SQE_portal.html#/app/mat',1800);const f=p.f('mat');console.log(await sum(p));
let i=0;for(const [n,s,m] of [['PGMEA','세진정밀','한빛케미칼'],['DICY 경화제','온새미테크','아토캠'],['페놀 경화제','나래레진','아토캠'],['PET 이형필름','미르포장','(주)새제조소']]){i++;
 const id=(await p.db('mat')).rows.find(r=>r.name===n&&r.supplier===s).id;await p.h('#/app/mat/list?row='+id,900);await f.fill('#drawer-root [data-v="maker"]',m);await p.keyboard.press('Tab');await p.waitForTimeout(300);
 const h=await f.evaluate(()=>{const e=document.querySelector('#drawer-root [data-v="maker"]');return e?e.closest('div').parentElement.innerText.replace(/\n+/g,' / '):''});await p.shot('c3_'+i+'a');
 await f.click('#drawer-root [data-act="save-row"]');await p.waitForTimeout(500);let w=await modal(f);if(w){await p.shot('c3_'+i+'b');await f.click('#modal-root #ok');await p.waitForTimeout(600);const w2=await modal(f);if(w2)w+=' || '+w2;}
 console.log('\n##',n,s,'→',m,'| 도움글',h,'\n창:',w,'\n알림:',await toast(f));const S1=await sum(p);console.log(S1);
 if(i===1){await f.click('#toast button');await p.waitForTimeout(700);console.log('되돌림',await toast(f),await sum(p));await p.h('#/app/mat/list?row='+id,900);await f.fill('#drawer-root [data-v="maker"]',m);await p.keyboard.press('Tab');await f.click('#drawer-root [data-act="save-row"]');await p.waitForTimeout(500);if(await modal(f)){await f.click('#modal-root #ok');await p.waitForTimeout(600)}ok(JSON.stringify(await sum(p))===JSON.stringify(S1),'다시 하면 같은 결과',await sum(p))}
}
await p.h('#/app/mat/list',900);await p.shot('c3_list');await dump(p,'c3');ok(!c.errs.length,'오류 없음')});
