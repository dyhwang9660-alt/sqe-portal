/* 납품만 하는 회사(온새미테크)로 AUDIT을 등록하면 / 움직임 */
const T=require('./h.js'),{ok}=T,J=JSON.stringify;
T.run('납품만 하는 회사로 등록',async c=>{const p=await T.seeded(c,T.seed2);const a=await T.tab(c,'pages/audit.html#/audits?all=1');
 const add=async(sup,mat)=>{await a.locator('[data-act="new-audit"]:visible').first().click();await a.waitForTimeout(250);await a.selectOption('#fSup','_new');await a.fill('#fSupNew',sup);if(mat)await a.fill('#fNewMat',mat);await a.click('#fSave');await a.waitForTimeout(250);const t=await T.toast(a);await a.keyboard.press('Escape');await a.waitForTimeout(200);return t};
 const raw=async n=>(await T.get(p,'mat')).rows.filter(r=>r.supplier===n).map(r=>[r.name,r.maker||'',r.chk||'']);
 const n0=(await T.get(p,'mat')).rows.length;console.log('처음',J(await raw('온새미테크')));
 let t=await add('온새미테크','');console.log(t,J(await raw('온새미테크')));let d=await T.get(p,'audit');ok(d.suppliers.filter(s=>s.name==='온새미테크').length===1&&d.audits.length===10,'원자재 없이 등록: 이력이 남음');
 await a.reload();await a.waitForTimeout(700);d=await T.get(p,'audit');ok(d.audits.length===10&&d.audits.every(x=>d.suppliers.some(s=>s.id===x.supplierId)),'다시 열어도 이력과 회사가 그대로');const r1=(await T.get(p,'mat')).rows.length;ok(/확인 필요/.test(t)===(r1>n0),'알림이 실제와 맞음 ('+(r1-n0)+'줄 늘어남)',t);
 await T.go(a,'#/supplier/'+await a.evaluate(()=>AU.supLike('온새미테크').id));console.log((await a.innerText('#view')).slice(0,500).replace(/\n+/g,' | '));await a.screenshot({path:'shot/sold.png'});
});
T.run('움직임',async c=>{const p=await T.seeded(c,T.seed2);const a=await T.tab(c,'pages/audit.html#/audits?all=1');
 const id=n=>a.evaluate(n=>AU.supLike(n).id,n);const NA=await id('나래레진'),AT=await id('아토캠');
 const anim=async(f,arg,sel)=>{await a.evaluate(f,arg);await a.waitForTimeout(60);return a.evaluate(sel=>{const l=document.getAnimations().map(x=>x.effect&&x.effect.target).filter(Boolean);return[...document.querySelectorAll(sel)].map(e=>l.some(t=>t===e||t.contains(e)&&t!==document.body))},sel)};
 let r=await anim(h=>{location.hash=h},'#/supplier/'+NA,'.sup-rows tr[data-mk^="ss-"],.sup-rows tr[data-mk^="sm-"]');ok(r.length===3&&r.every(Boolean),'상세의 원자재 줄이 움직임 (공급하는 원자재 포함)',r);await a.waitForTimeout(900);
 r=await anim(h=>{location.hash=h},'#/materials','table.list tbody tr:not(.grp)');ok(r.length>5&&r.slice(0,5).every(Boolean),'원자재별 제조사 줄이 움직임',r);await a.waitForTimeout(900);
 await T.go(a,'#/supplier/'+AT,900);r=await anim(()=>document.querySelector('#barActs [data-edit-sup]').click(),0,'#sCon');ok(r[0],'담당자 창이 움직임',r);
},{mo:true});
T.run('움직임 줄이기',async c=>{const p=await T.seeded(c,T.seed2);const a=await T.tab(c,'pages/audit.html#/audits?all=1');const id=await a.evaluate(()=>AU.supLike('나래레진').id);await a.evaluate(h=>{location.hash=h},'#/supplier/'+id);await a.waitForTimeout(60);const n=await a.evaluate(()=>document.getAnimations().length);ok(n===0,'움직임 줄이기에서는 아무것도 움직이지 않음',n)});
