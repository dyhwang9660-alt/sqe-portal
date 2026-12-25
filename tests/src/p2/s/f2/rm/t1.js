/* 목록 · 거르기 · 주소 · 현황판 */
const {run}=require('./lib.js');const W=+process.argv[2]||2;
run('t1 자료'+W,W,async({rm,go,ok,same,get,m})=>{const p=await rm();const txt=()=>p.evaluate(()=>document.body.innerText);
 const list=()=>p.evaluate(()=>[...document.querySelectorAll('#tbl tr.r')].map(r=>r.dataset.id).sort());
 const cnt=()=>p.evaluate(()=>+document.querySelector('#list-cnt b').textContent);
 const st=await p.evaluate(()=>{const s=__RM.state();return {i:s.issues.map(i=>({id:i.id,s:i.supplier,k:RM.makerName(s,i),st:i.status})),col:s.columns.map(c=>c.key+(c.screen?'S':'')+(c.excel?'X':'')),has:RM.hasMaker(),cells:RM.screenCells(s)}});
 ok(st.has===(W===2),'제조사 있는지');const ci=st.col.findIndex(c=>c.startsWith('supplier'));ok(st.col[ci+1]==='_makerSX','_maker 열 자리',st.col);
 const th=await p.evaluate(()=>[...document.querySelectorAll('.list th')].map(t=>t.textContent));ok(th.some(x=>/제조사/.test(x))===(W===2),'목록 열',th);ok(th.join().includes('공급사')&&!th.join().includes('협력사'),'목록 이름',th);
 const t=(await txt()).replace(/협력사에 통보/g,'');ok(!/협력사|업체/.test(t),'목록 글에 협력사 없음',(t.match(/.{8}(협력사|업체).{8}/)||[])[0]);
 // 조건 더
 await p.click('[data-act="filt-toggle"]');const opts=await p.evaluate(()=>{const s=document.querySelector('[data-filter="maker"]');return s?[...s.options].map(o=>o.value).filter(Boolean):null});
 if(W===1){ok(opts===null,'제조사 칸 없음')}else{const want=[...new Set((await m.evaluate(()=>MD.read().rows.filter(r=>r.name).map(r=>MD.mk(r)))))].sort();same(opts,want,'제조사 선택지');
  for(const k of ['아토캠','한빛케미칼','나래레진']){await p.selectOption('[data-filter="maker"]',k);const w=st.i.filter(i=>i.k===k).map(i=>i.id).sort();same(await list(),w,'거르기 '+k);ok(await cnt()===w.length,'건수 '+k);const s=await p.evaluate(()=>[...document.querySelectorAll('.stat b')].map(b=>+b.textContent));ok(s[1]===w.length&&s[2]===st.i.filter(i=>i.k===k&&i.st!=='완료').length,'지표 '+k,s);
   await go(p,'#/issues/f?maker='+encodeURIComponent(k));same(await list(),w,'주소 '+k);await go(p,'#/issues/f?maker='+encodeURIComponent('(주) '+k)+'&st=open');same(await list(),st.i.filter(i=>i.k===k&&i.st!=='완료').map(i=>i.id).sort(),'주소 표기 다름 '+k);ok(await p.evaluate(()=>document.querySelector('[data-filter="maker"]').value)===k,'고른 값 '+k);await p.click('[data-act="reset-filters"]');await p.waitForTimeout(80);if(!await p.$('[data-filter="maker"]'))await p.click('[data-act="filt-toggle"]')}
  await p.fill('#q','아토캠');same(await list(),st.i.filter(i=>i.k==='아토캠').map(i=>i.id).sort(),'찾기 제조사');await p.fill('#q','');
  await p.evaluate(()=>{const s=document.querySelector('#side-search');s.hidden=false});await p.fill('#tree-q','아토캠');same(await p.evaluate(()=>[...document.querySelectorAll('.t-mat .nm')].map(x=>x.textContent).sort()),['DICY 경화제','구형 실리카 SF-10','페놀 경화제'],'트리 찾기');await p.fill('#tree-q','');
  // 제조사로 줄 세우기
  await p.click('.thb[data-key="_maker"]');const ks=await p.evaluate(()=>{const s=__RM.state();return [...document.querySelectorAll('#tbl tr.r')].map(r=>RM.makerName(s,s.issues.find(i=>i.id===r.dataset.id)))});same(ks,[...ks].sort(),'제조사 순');await p.click('.thb[data-key="reportDate"]')}
 // 현황판: 숫자 = 열리는 목록
 await go(p,'#/dash');const card=()=>p.evaluate(()=>{const c=[...document.querySelectorAll('.board .cell')].find(c=>/^(공급사|제조사)별 현황/.test((c.querySelector('h3')||{}).textContent||''));return {h:c.querySelector('h3').firstChild.textContent,seg:[...c.querySelectorAll('.seg-f button')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')),r:[...c.querySelectorAll('.bar-row')].map(b=>[b.querySelector('.bn').textContent,+b.querySelector('.bc').textContent,b.dataset.df])}});
 let c=await card();ok(c.h==='공급사별 현황','카드 이름',c.h);same(c.seg,W===2?['공급사*','제조사']:[],'바꾸기 단추');
 const chk=async by=>{const c=await card();for(let i=0;i<c.r.length;i++){await p.evaluate(([i,df])=>document.querySelectorAll('.bar-row[data-df="'+df+'"]')[i].click(),[i,by]);await p.waitForTimeout(120);ok(await cnt()===c.r[i][1],by+' '+c.r[i][0]+' 막대 수 = 목록',[await cnt(),c.r[i][1]]);await go(p,'#/dash',150)}return c};
 const a=await chk('supplier');ok(a.r[0][0]==='한빛케미칼'&&a.r[0][1]===8,'공급사 한빛 8',a.r);
 if(W===2){await p.click('[data-act="firm-by"][data-v="maker"]');c=await card();ok(c.h==='제조사별 현황'&&c.seg[1]==='제조사*','제조사로 바꿈',c);const k=await chk('maker');ok(k.r.find(x=>x[0]==='한빛케미칼')[1]===9&&k.r.find(x=>x[0]==='아토캠')&&!k.r.some(x=>x[0]==='세진정밀'),'제조사별 수',k.r);
  const sum=st.i.reduce((o,i)=>(o[i.k]=(o[i.k]||0)+1,o),{});ok(k.r.every(x=>sum[x[0]]===x[1]),'제조사별 수가 맞음')}
 // 화면마다 낱말
 for(const h of ['#/materials','#/dash','#/config/form','#/config/list','#/config/excel','#/config/dash','#/data','#/issues/new']){await go(p,h,300);const t=(await txt()).replace(/협력사에 통보/g,'');ok(!/협력사|업체/.test(t),h+' 낱말',(t.match(/.{8}(협력사|업체).{8}/)||[])[0])}
 const at=await p.evaluate(()=>[...document.querySelectorAll('[title],[aria-label],[placeholder]')].map(e=>[e.title,e.getAttribute('aria-label'),e.placeholder].join('|')).filter(x=>/협력사|업체/.test(x)));same(at,[],'도움말 낱말')
});
