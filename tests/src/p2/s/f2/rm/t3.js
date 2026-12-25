/* 구성: 예전 구성 옮기기 · 직접 지은 이름 · 구성 편집에서 끄고 켜고 이름 바꾸기 · 되돌리기·기본값 */
const {run}=require('./lib.js');const P=process.argv[2]||'a';
const old=(o={})=>{const s=JSON.parse(localStorage['rm-issue-manager-v2']);s.uiVer=o.ver||4;s.columns=(s.columns||[]).filter(c=>c.key!=='_maker');const f=s.fields.find(f=>f.key==='supplier');f.label=o.label||'협력사';if(o.noScreen)s.columns.find(c=>c.key==='supplier').screen=false;if(o.noExcel)s.columns.find(c=>c.key==='supplier').excel=false;if(o.scr)s.scr=o.scr;if(o.layout)s.layout.find(l=>l.t==='sec').label=o.layout;localStorage['rm-issue-manager-v2']=JSON.stringify(s)};
const S=p=>p.evaluate(()=>{const s=__RM.state();return {l:s.fields.find(f=>f.key==='supplier').label,c:s.columns.map(c=>c.key+(c.screen?'S':'')+(c.excel?'X':'')),scr:s.scr,cells:RM.screenCells(s),v:s.uiVer,names:s.names||null}});
const T={
a:[async({rm,ok,same,get,m,go})=>{{const p=await rm();await m.evaluate(x=>localStorage['rm-issue-manager-v2']=x,await p.evaluate(()=>JSON.stringify(__RM.state())));await p.close()}const each=async(o,f)=>{await m.evaluate(k=>{if(!window.__s0)window.__s0=localStorage[k];else localStorage[k]=window.__s0},'rm-issue-manager-v2');await m.evaluate(old,o);const p=await rm();await f(await S(p),p);await p.close()};
 await each({},async(s,p)=>{ok(s.l==='공급사'&&s.v===5,'예전 기본 이름 → 공급사',s.l);const i=s.c.indexOf('supplierSX');ok(i>=0&&s.c[i+1]==='_makerSX'&&s.c.filter(c=>/^_maker/.test(c)).length===1,'공급사 바로 뒤',s.c);ok(!s.scr,'순서를 옮긴 적 없으면 그대로');
  // 저장하고 다시 열어도 한 번뿐. 나중에 다시 '협력사'로 지으면 그대로
  await p.evaluate(()=>{location.hash='#/config/list'});await p.waitForTimeout(300);await p.evaluate(()=>{const s=__RM.state();s.fields.find(f=>f.key==='supplier').label='협력사';s.columns.find(c=>c.key==='_maker').screen=false});await p.evaluate(()=>{location.hash='#/issues/i-'+__RM.state().issues[0].id});await p.waitForTimeout(300);await p.fill('#cmp-text','저장');await p.click('[data-act="hist-add"]');await p.waitForTimeout(200);await p.reload();await p.waitForTimeout(600);const t=await S(p);ok(t.l==='협력사','다시 지은 협력사는 그대로',t.l);ok(t.c.includes('_makerX')&&t.c.filter(c=>/^_maker/.test(c)).length===1,'끈 것도 그대로',t.c)});
 await each({label:'납품업체'},async s=>ok(s.l==='납품업체','직접 지은 이름은 그대로',s.l));
 await each({ver:2,label:'협력사'},async s=>ok(s.l==='공급사'&&s.v===5,'더 예전 구성도',s));
 await each({noScreen:1},async(s,p)=>{ok(s.c.includes('_makerX'),'공급사를 목록에서 뺐으면 제조사도',s.c);ok(!(await p.$('.c-maker')),'목록에 안 나옴')});
 await each({noExcel:1},async s=>ok(s.c.includes('_makerS'),'공급사를 엑셀에서 뺐으면 제조사도',s.c));
 await each({scr:[['materialName','supplier'],['status','no'],['description']]},async s=>{same(s.scr.slice(0,4),[['materialName','supplier'],['_maker'],['status','no'],['description']],'옮긴 순서에는 공급사 칸 뒤에');});
 await each({scr:[['status'],['supplier'],['no']]},async s=>same(s.scr.slice(0,4),[['status'],['supplier'],['_maker'],['no']],'옮긴 순서 2'));
}],
b:[async({rm,ok,same,get,go})=>{const p=await rm('#/config/list');const inp=()=>p.evaluate(()=>[...document.querySelectorAll('.ce-side input, .ce-op input, .ce-r input')].map(e=>e.outerHTML.slice(0,120)));
 ok(await p.evaluate(()=>[...document.querySelectorAll('.ce-stage th,.v-cfg th')].some(t=>/제조사/.test(t.textContent))),'편집 목록에 제조사');
 // 머리 칸을 눌러 이름을 바꾼다
 const th=p.locator('.v-cfg th',{hasText:'제조사'}).first();await th.click();await p.waitForTimeout(250);const side=await p.evaluate(()=>document.querySelector('.v-cfg').innerText);ok(/고른 원자재와 공급사를 따라와요/.test(side),'설명',side.slice(-400));
 const id=await p.evaluate(()=>{const e=[...document.querySelectorAll('.v-cfg input')].find(e=>e.value==='제조사');if(!e)return null;e.id='t-name';return 1});ok(id,'이름 칸');await p.fill('#t-name','메이커');await p.keyboard.press('Tab');await p.waitForTimeout(250);
 let s=await S(p);same(s.names&&s.names._maker,'메이커','이름 저장');
 const seen=async h=>{await go(p,h,400);return p.evaluate(()=>document.body.innerText)};
 let t=await seen('#/issues');ok(/메이커/.test(t)&&!/제조사/.test(t),'목록에 메이커');t=await seen('#/issues/i-'+(await get('rm')).issues.find(i=>i.supplier==='세진정밀').id);ok(/메이커/.test(t)&&!/제조사/.test(t),'상세');await p.click('[data-act="drawer-close"]');t=await seen('#/dash');ok(/메이커/.test(t)&&!/제조사/.test(t),'현황판');t=await seen('#/materials');ok(/메이커/.test(t)&&!/제조사/.test(t),'원자재별');
 await go(p,'#/issues/new');ok(await p.evaluate(()=>document.querySelector('.mkr span').textContent)==='메이커','등록 창');await p.click('#modal-root [data-act="form-close"]');
 // 기본값으로 되돌리면 이름도
 await go(p,'#/config/list',400);await p.evaluate(()=>[...document.querySelectorAll('.v-cfg button')].find(b=>/기본값/.test(b.textContent)).click());await p.waitForTimeout(300);await p.evaluate(()=>{const b=[...document.querySelectorAll('#modal-root button,.ce-ask button,dialog button')].find(b=>/되돌|기본값/.test(b.textContent));if(b)b.click()});await p.waitForTimeout(200);s=await S(p);ok(!(s.names&&s.names._maker),'기본값이면 제조사로',s.names);
 // 전체 항목에서 목록·엑셀 끄기
 await p.keyboard.press('Escape');await p.waitForTimeout(150);const cb=await p.evaluate(()=>{const r=[...document.querySelectorAll('.ce-all tr')].find(r=>/^제조사/.test(r.textContent));return r?[...r.querySelectorAll('input,button,td')].map(e=>e.outerHTML.slice(0,140)):null});ok(cb,'전체 항목 표에 제조사',cb);
 const tg=async k=>{await p.click('[data-ce="tg:'+k+':_maker"]');await p.waitForTimeout(250);return S(p)};
 s=await tg('list');ok(s.c.includes('_makerX'),'목록에서 끔',s.c);await go(p,'#/issues',400);ok(!(await p.$('.c-maker')),'목록에 없음');await go(p,'#/config/list',400);s=await tg('list');ok(s.c.includes('_makerSX'),'다시 켬',s.c);await go(p,'#/issues',400);ok(await p.$('.c-maker'),'목록에 다시 나옴');await go(p,'#/config/excel',400);s=await tg('excel');ok(s.c.includes('_makerS'),'엑셀에서 끔',s.c);await p.click('[data-ce="undo"]');await p.waitForTimeout(200);s=await S(p);ok(s.c.includes('_makerSX'),'되돌리기',s.c)}],
/* 제조사 없는 자료의 구성 편집: 오류 없이 */
c:[async({rm,ok,same,go})=>{const p=await rm('#/config/list');for(const h of ['form','list','excel','dash'])await go(p,'#/config/'+h,300);const s=await S(p);ok(s.cells.some(c=>c[0]==='_maker'),'편집에는 남음');await go(p,'#/config/list',300);await p.locator('.v-cfg th',{hasText:'제조사'}).first().click();await p.waitForTimeout(200);ok(/하나라도 적으면 나와요/.test(await p.evaluate(()=>document.querySelector('.v-cfg').innerText)),'안 보이는 까닭');await go(p,'#/issues',300);const n=await p.evaluate(()=>[document.querySelectorAll('.list th').length,document.querySelector('.list tbody tr.r').children.length]);ok(n[0]===7&&n[1]===7,'목록 열 수',n)},1]};
run('t3 '+P,T[P][1]||2,T[P][0]);
