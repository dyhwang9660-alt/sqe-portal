// 새로 고친 것 시험: node n1.js <이름…>
const {start,chromium,frame,DB,seed}=require('../../aud/kit.js');let bad=0;const ok=(c,t)=>{console.log((c?'  ok ':'  XX ')+t);if(!c)bad++};
const U='pages/materials.html#/list',D=__dirname+'/';
const S0='('+seed.toString()+')()';
// 이름이 비슷한 '확인 필요' 줄을 더한 자료
const mk=(js)=>new Function(S0+';const d=JSON.parse(localStorage.getItem("sqe-mat-v1")),k=JSON.parse(localStorage.getItem("sqe-kpi-v1"));'+js+';localStorage.setItem("sqe-mat-v1",JSON.stringify(d));localStorage.setItem("sqe-kpi-v1",JSON.stringify(k))');
const T=(p,ms=350)=>p.waitForTimeout(ms),toast=p=>p.evaluate(()=>(document.querySelector('#toast,.toast')||{}).innerText||'');
const J=async(p,k)=>JSON.parse(await p.evaluate(k=>localStorage.getItem(k),k)),row=async(p,id)=>(await J(p,'sqe-mat-v1')).rows.find(r=>r.id===id);
const opts=p=>p.$$eval('.modal .opt label',l=>l.map(e=>({v:e.querySelector('input').value,n:e.querySelector('input').name,on:e.querySelector('input').checked,dis:e.querySelector('input').disabled,t:e.innerText.replace(/\s+/g,' ')})));
const open=async(p,id)=>{await p.evaluate(id=>location.hash='#/list?row='+id,id);await T(p,500)};
const A={
async merge(b){ // 같은 줄이 있어 옮길 수 없으면 합치기가 골라져 있다
  const p=await start(b,U,{seed:mk("d.rows.push({id:'z1',supplier:'한빛케미컬',code:'',contact:'',name:'PGMEA',category:'용제',plant:'A공장',itemCode:'',spec:'',memo:'',chk:'rm',at:'2026-12-01'},{id:'z2',supplier:'한빛케미컬',code:'',contact:'',name:'NMP',category:'용제',plant:'B공장',itemCode:'',spec:'',memo:'',chk:'rm',at:'2026-12-01'})")});
  await open(p,'z1');await p.fill('[data-v="supplier"]','한빛케미칼');await p.locator('[data-act="save-row"]').click();await T(p);
  let o=await opts(p);console.log('   ',JSON.stringify(o));ok(o.length===2&&o[0].v==='one'&&o[0].dis&&!o[0].on&&/A공장에는 같은 업체·원자재의 줄이 이미 있어서 고를 수 없어요/.test(o[0].t),'이 줄만 옮기기는 흐리고 까닭이 적힘');ok(o[1].v==='merge'&&o[1].on&&!o[1].dis,'합치기가 골라짐');ok(!await p.locator('#ok').isDisabled(),'저장 가능');await p.screenshot({path:D+'n_merge.png'});
  await p.locator('#ok').click();await T(p,900);const d=await J(p,'sqe-mat-v1');ok(!d.rows.some(r=>r.supplier==='한빛케미컬'),'합쳐짐');ok(d.rows.some(r=>r.supplier==='한빛케미칼'&&r.name==='NMP'&&r.plant==='B공장'),'다른 줄도 옮겨 옴');console.log('   ',await toast(p))},
async free(b){ // 옮길 수 있으면 예전처럼 옮기기가 먼저
  const p=await start(b,U,{seed:mk("d.rows.push({id:'z2',supplier:'한빛케미컬',code:'',contact:'',name:'NMP',category:'용제',plant:'B공장',itemCode:'',spec:'',memo:'',chk:'rm',at:'2026-12-01'})")});
  await open(p,'z2');await p.fill('[data-v="supplier"]','한빛케미칼');await p.locator('[data-act="save-row"]').click();await T(p);
  const o=await opts(p);ok(o[0].on&&!o[0].dis&&!o[1].dis,'둘 다 고를 수 있고 옮기기가 골라짐');await p.locator('.modal [data-act="close"]').first().click();await T(p);ok(await p.locator('.drawer').count()===1&&await p.inputValue('[data-v="supplier"]')==='한빛케미칼','취소하면 적던 창은 그대로');
  await p.locator('[data-act="save-row"]').click();await T(p);await p.locator('#ok').click();await T(p,800);ok((await row(p,'z2')).supplier==='한빛케미칼','옮겨짐')},
async stuck(b){ // KPI 기록이 겹쳐 합칠 수도, 같은 줄이 있어 옮길 수도 없다
  const p=await start(b,U,{seed:mk("d.rows.push({id:'z1',supplier:'한빛케미컬',code:'',contact:'',name:'PGMEA',category:'용제',plant:'A공장',itemCode:'',spec:'',memo:'',chk:'kpi',at:'2026-12-01'});var h=k.vendors.filter(v=>v.name==='한빛케미칼'&&v.plant==='p0')[0];k.vendors.push(Object.assign({},h,{id:'vz',name:'한빛케미컬'}));Object.keys(k.rec).forEach(m=>{if(k.rec[m][h.id])k.rec[m].vz=JSON.parse(JSON.stringify(k.rec[m][h.id]))})")});
  const before=await p.evaluate(()=>JSON.stringify(localStorage));await open(p,'z1');await p.fill('[data-v="supplier"]','한빛케미칼');await p.locator('[data-act="save-row"]').click();await T(p);
  const o=await opts(p);console.log('   ',JSON.stringify(o));ok(o.every(x=>x.dis&&!x.on),'둘 다 흐림');ok(/이미 있어서 고를 수 없어요/.test(o[0].t)&&/KPI 기록이 있어서 합칠 수 없어요/.test(o[1].t),'까닭 둘 다');const q=await p.locator('.qno').innerText();console.log('   ',q);ok(/거래 종료로 바꿔/.test(q)&&/겹치는 달/.test(q),'무엇을 하면 되는지');ok(await p.locator('#ok').isDisabled(),'저장 흐림');await p.screenshot({path:D+'n_stuck.png'});
  await p.keyboard.press('Escape');await T(p);ok(await p.locator('.drawer').count()===1,'닫아도 적던 창 그대로');const k=await J(p,'sqe-kpi-v1');ok(k.vendors.some(v=>v.name==='한빛케미컬'),'자료 그대로')},
async two(b){ // 업체와 원자재를 함께 고쳐 조합이 엉킬 때
  const p=await start(b,U,{seed:mk("d.rows.push({id:'z1',supplier:'한빛케미컬',code:'',contact:'',name:'NMPP',category:'용제',plant:'A공장',itemCode:'',spec:'',memo:'',chk:'rm',at:'2026-12-01'},{id:'z3',supplier:'나래레진',code:'V-200',contact:'',name:'NMPP',category:'용제',plant:'B공장',itemCode:'',spec:'',memo:'',at:'2026-12-01'})")});
  await open(p,'z1');await p.fill('[data-v="supplier"]','한빛케미칼');await p.fill('[data-v="name"]','NMP');await p.keyboard.press('Escape');await p.locator('[data-act="save-row"]').click();await T(p);
  let o=await opts(p);console.log('   ',JSON.stringify(o.map(x=>[x.n,x.v,x.on,x.dis])));const c0=o.filter(x=>x.on).map(x=>x.v);ok(c0.length===2,'두 답이 골라짐 '+c0);await p.screenshot({path:D+'n_two.png'});
  for(const x of o.filter(x=>!x.on&&!x.dis)){await p.locator(`[name=${x.n}][value=${x.v}]`).check();await T(p,80);console.log('   ',x.n,x.v,'→',(await opts(p)).filter(y=>y.on).map(y=>y.v).join('/'),'|',await p.locator('#qn').innerText())}
  await p.locator('#ok').click();await T(p,900);console.log('   ',await toast(p));const d=await J(p,'sqe-mat-v1');ok(!d.rows.some(r=>r.id==='z1'&&r.supplier==='한빛케미컬'),'저장됨')},
async cat(b){ // 하나 더: 아는 원자재면 종류가 맞춰진다
  const p=await start(b,'pages/materials.html#/new',{});const f=(k,v)=>p.fill(`[data-v="${k}"]`,v),val=k=>p.inputValue(`[data-v="${k}"]`);await T(p);
  await f('name','새수지 A');await f('supplier','새업체');await f('category','에폭시 수지');await p.locator('[data-pc="row"] label').first().click();await p.locator('[data-act="save-more"]').click();await T(p,700);ok(await val('category')==='에폭시 수지','종류를 이어 받음');
  await p.locator('[data-v="name"]').click();await p.keyboard.type('NMP');await p.keyboard.press('Tab');await T(p);ok(await val('category')==='용제','NMP → 용제로 바뀜 ('+await val('category')+')');await p.locator('[data-act="save-more"]').click();await T(p,700);let d=await J(p,'sqe-mat-v1');ok(d.rows.filter(r=>r.name==='NMP').every(r=>r.category==='용제'),'용제로 저장');
  await p.locator('[data-v="name"]').click();await p.keyboard.type('35㎛ 동박');await p.locator('[data-v="category"]').click();await T(p,80);await f('category','무기 필러');await p.keyboard.press('Tab');await T(p);ok(await val('category')==='무기 필러','직접 바꾼 종류는 그대로 '+await val('category'));console.log('   ',await p.locator('[data-h="category"]').innerText());ok(/동박\(Copper Foil\)/.test(await p.locator('[data-h="category"]').innerText()),'어디에 있는지 알려 줌');await p.screenshot({path:D+'n_cat.png'});
  await p.locator('[data-v="name"]').fill('');await p.locator('[data-v="name"]').fill('NMP');await p.keyboard.press('Tab');await T(p);ok(await val('category')==='무기 필러','이름을 다시 고쳐도 직접 고른 종류 그대로')},
async cat2(b){ // 같은 이름이 두 종류에
  const p=await start(b,'pages/materials.html#/new',{seed:mk("d.rows.push({id:'z1',supplier:'새업체',code:'',contact:'',name:'NMP',category:'첨가제',plant:'A공장',itemCode:'',spec:'',memo:'',at:'2026-12-01'})")});const f=(k,v)=>p.fill(`[data-v="${k}"]`,v),val=k=>p.inputValue(`[data-v="${k}"]`);await T(p);
  await f('name','새첨가 A');await f('supplier','새업체');await f('category','첨가제');await p.locator('[data-pc="row"] label').nth(1).click();await p.locator('[data-act="save-more"]').click();await T(p,700);await f('name','NMP');await p.keyboard.press('Tab');await T(p);ok(await val('category')==='첨가제','고른 종류(첨가제)를 따름 '+await val('category'));console.log('   ',await p.locator('[data-h="category"]').innerText());
  await p.locator('[data-act="save-row"]').click();await T(p,700);const d=await J(p,'sqe-mat-v1');ok(d.rows.some(r=>r.name==='NMP'&&r.category==='첨가제'&&r.plant==='B공장'),'첨가제로 저장')},
async ask(b){ // 적던 내용이 사라져요
  const p=await start(b,U,{});const n=()=>p.locator('.modal').count(),h=()=>p.locator('.modal h3').innerText();
  const ev=async()=>{await p.locator('[data-ck]').nth(5).check();await p.locator('.bulk [data-b="ev"]').click();await T(p)};
  await ev();ok(await h()!=='','KPI 평가 창: '+await h());await p.keyboard.press('Escape');await T(p);ok(await n()===0,'안 고쳤으면 그냥 닫힘');
  await p.locator('.bulk [data-b="ev"]').click();await T(p);const m=p.locator('.modal input[type=month],.modal input[data-em]').first();await m.fill('2026-03');await T(p,100);await p.locator('.md-b').evaluate(e=>e.scrollTop=20);
  for(const how of ['Escape','X','취소','바깥']){if(how==='Escape')await p.keyboard.press('Escape');if(how==='X')await p.locator('.md-h button').click();if(how==='취소')await p.locator('.md-f [data-act=close]').click();if(how==='바깥')await p.mouse.click(8,8);await T(p,120);const an=await p.evaluate(()=>document.getAnimations().filter(a=>a.effect.target.closest('#modal-root')).length);await T(p);ok(await h()==='적던 내용이 사라져요',how+' → 물어봄 (움직임 '+an+')');if(how==='X')await p.screenshot({path:D+'n_ask.png'});
    if(how==='X')await p.locator('.md-h button').click();else if(how==='바깥')await p.mouse.click(8,8);else if(how==='Escape')await p.keyboard.press('Escape');else await p.locator('.modal .btn.primary').click();await T(p);ok(await h()!=='적던 내용이 사라져요'&&await m.inputValue()==='2026-03','계속 적기: 적은 그대로')}
  await p.keyboard.press('Escape');await T(p);await p.locator('#drop').click();await T(p);ok(await n()===0,'저장하지 않고 닫기');
  await p.locator('.bulk [data-b="ev"]').click();await T(p);await m.fill('2026-03');await p.keyboard.press('Escape');await T(p);await p.keyboard.press('Escape');await T(p);await p.locator('#ok').click();await T(p,600);const k=await J(p,'sqe-kpi-v1');ok(k.vendors.some(v=>v.from==='2026-03'),'돌아온 뒤 저장도 됨');
  // 공장·종류 창
  await p.evaluate(()=>{location.hash='#/list'});await T(p);if(!await p.locator('.bulk').count()||!await p.locator('.bulk [data-b="plant"]').count())await p.locator('[data-ck]').nth(3).check();
  await p.locator('.bulk [data-b="plant"]').click();await T(p);await p.keyboard.press('Escape');await T(p);ok(await n()===0,'공장 창: 안 고쳤으면 그냥 닫힘');await p.locator('.bulk [data-b="plant"]').click();await T(p);await p.locator('.modal .pls label:not(:has(:checked))').first().click();await T(p,100);await p.keyboard.press('Escape');await T(p);ok(await h()==='적던 내용이 사라져요','공장 창: 고르다 닫으면 물어봄');await p.locator('#drop').click();await T(p);
  await p.locator('.bulk [data-b="cat"]').click();await T(p);await p.fill('#newc','새 종류');await p.locator('.md-f [data-act=close]').click();await T(p);ok(await h()==='적던 내용이 사라져요','종류 창: 물어봄');await p.locator('.modal .btn.primary').click();await T(p);ok(await p.inputValue('#newc')==='새 종류','적은 그대로');await p.locator('#ok').click();await T(p,500);ok((await J(p,'sqe-mat-v1')).rows.some(r=>r.category==='새 종류'),'저장됨');
  // 줄 창
  await open(p,'r1');await p.keyboard.press('Escape');await T(p);ok(await p.locator('.drawer').count()===0,'줄 창: 안 고쳤으면 그냥 닫힘');await open(p,'r1');const np=p.locator('[data-newp]');await np.fill('D공장');await p.locator('.dr-h button').last().click();await T(p);ok(/저장하지 않은/.test(await h()),'새 공장 이름만 적어도 물어봄');await p.locator('#drop').click();await T(p);ok(await p.locator('.drawer').count()===0,'닫힘');
  await p.locator('[data-act="new"],[data-act="add"]').first().click();await T(p);await p.keyboard.press('Escape');await T(p);ok(await p.locator('.drawer').count()===0,'새 줄: 안 적었으면 그냥 닫힘')},
};
module.exports={A,mk,start,chromium,frame,T,toast,J,row,ok,opts,open,D,U,bad:()=>bad};
if(require.main===module)(async()=>{const b=await chromium.launch();for(const n of process.argv.slice(2)){console.log('# '+n);try{await A[n](b)}catch(e){bad++;console.log('  XX 멈춤 '+e.message.slice(0,400))}for(const c of b.contexts())await c.close()}await b.close();console.log(bad?'안 맞는 것 '+bad:'모두 맞음')})();
