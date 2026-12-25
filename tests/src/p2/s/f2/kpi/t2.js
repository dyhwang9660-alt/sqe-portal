/* 제조사가 적힌 자료(seed2): 이름 아래 공급사·찾기·원자재 거르기·표시·창·주소·구성·엑셀 */
const K=require('./kk.js'),{ok}=K,cp=require('child_process'),part=process.argv[2];
const leak=(f,l)=>cp.execFileSync('python3',['-I',K.D+'/leak.py',f,l.join('|')]).toString().trim();
K.go(async b=>{const cx=await K.ctx(b,{});await cx.seed(K.seed2);const p=await cx.tab('pages/kpi.html#/score?ym=2026-12&f=all',900);
 const s0=await p.DB('kpi'),mat=await p.DB('mat'),PN=s0.plants.reduce((o,x)=>(o[x.id]=x.name,o),{}),mkr=r=>r.maker||r.supplier,id=(n,pl)=>s0.vendors.find(v=>v.name===n&&PN[v.plant]===pl).id;
 const rows=()=>p.evaluate(()=>[...document.querySelectorAll('#view tr[data-row]')].map(t=>{const c=t.querySelector('.nm'),g=[];let e=t;while(e&&!e.querySelector('th[colspan],.gp,td[colspan]')&&e.previousElementSibling)e=e.previousElementSibling;return{id:t.dataset.id||t.dataset.v||'',n:c.querySelector('button').textContent,tg:[...c.querySelectorAll('.tg')].map(x=>x.textContent).join(),sp:(c.querySelector('.sp')||{}).textContent||''}}));
 let l=await rows();const V=s0.vendors;
 /* 이름 아래 공급사: raw data에서 직접 구한 것과 같은지 */
 const want=(n,pl)=>{const r=mat.rows.filter(r=>mkr(r)===n&&r.plant===pl),on=r.filter(r=>!r.off),u=[...new Set((on.length?on:r).map(r=>r.supplier))];return u.some(x=>x!==n)?'공급사 '+u.join(', '):''};
 const ids=await p.evaluate(()=>[...document.querySelectorAll('#view tr[data-row] .nm button')].map(e=>e.dataset.open));
 ok(ids.every((i,k)=>{const v=V.find(v=>v.id===i);return want(v.name,PN[v.plant])===l[k].sp}),'이름 아래 공급사가 raw data와 같음',l.filter(x=>x.sp).map(x=>x.n+' ← '+x.sp));
 ok(l.some(x=>x.n==='한빛케미칼'&&x.sp==='공급사 한빛케미칼, 세진정밀')&&l.some(x=>x.n==='아토캠'&&/도담필러, 온새미테크/.test(x.sp)),'공급사가 둘이면 함께');
 ok(l.filter(x=>x.tg==='평가 제외').map(x=>x.n).sort().join()==='도담필러,세진정밀'&&l.filter(x=>x.tg==='확인 필요').map(x=>x.n).join()==='세진정밀','표시: 평가 제외·확인 필요',l.filter(x=>x.tg).map(x=>x.n+' '+x.tg));
 /* 원자재로 거르기: 만드는 회사로 */
 for(const m of ['PGMEA','DICY 경화제','구형 실리카 SF-10','페놀 경화제','NMP','18㎛ 동박']){await p.H('#/score?ym=2026-12&f=all&mat='+encodeURIComponent(m));const got=(await p.evaluate(()=>[...document.querySelectorAll('#view tr[data-row] .nm button')].map(e=>e.dataset.open))).sort(),w=V.filter(v=>mat.rows.some(r=>r.name===m&&mkr(r)===v.name&&r.plant===PN[v.plant])&&!v.nk&&!(v.off&&'2026-12'>v.off)).map(v=>v.id).sort(),n=await p.evaluate(()=>+document.querySelector('[data-n=all]').textContent);ok(got.join()===w.join()&&n===w.length,'mat='+m+': '+w.map(i=>V.find(v=>v.id===i)).map(v=>v.name+'/'+PN[v.plant]).join(', '),got.length+'='+n);
  await p.H('#/reply?ym=2026-12&f=all&mat='+encodeURIComponent(m));const r=await p.evaluate(()=>({n:+document.querySelector('[data-n=all]').textContent,l:[...new Set([...document.querySelectorAll('#view tr[data-row] .nm button')].map(e=>e.dataset.open))],c:document.querySelectorAll('#view tr[data-row]').length}));ok(r.n===r.c&&r.l.every(i=>w.includes(i)),'  대응 '+r.n+'='+r.c)}
 /* 찾기 */
 await p.H('#/score?ym=2026-12&f=all');const find=async q=>{await p.evaluate(q=>{const e=document.querySelector('#add');e.focus();e.value=q;e.dispatchEvent(new Event('input',{bubbles:true}))},q);await p.waitForTimeout(80);return p.evaluate(()=>[...document.querySelectorAll('#sug button')].map(e=>({n:(e.querySelector('b')||{}).textContent||'',s:(e.querySelector('small')||{}).textContent||'',t:e.textContent,off:e.classList.contains('off')})))};
 let r=await find('온새미');ok(r.some(x=>x.n==='아토캠'&&/C공장 · 공급사 온새미테크/.test(x.s)),'공급사 이름으로 제조사를 찾음',r.map(x=>x.t));await p.keyboard.press('Escape');await p.evaluate(()=>[...document.querySelectorAll('#pp button')].find(b=>b.textContent==='C공장').click());await p.waitForTimeout(250);r=await find('온새미테크');ok(r.length===1&&r[0].n==='아토캠','공장을 골랐을 때 이름이 꼭 맞는 공급사가 있으면 추가를 권하지 않음',r.map(x=>x.t));r=await find('세진정밀');ok(r.length===1,'제조사 이름이 꼭 맞을 때도',r.map(x=>x.t));await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelector('#pp button').click());await p.waitForTimeout(250);
 r=await find('나래레진');ok(r[0].n==='나래레진'&&r.some(x=>x.n==='아토캠'&&/공급사 나래레진/.test(x.s)),'제조사이면서 공급사인 이름',r.map(x=>x.t));
 r=await find('나래');await p.evaluate(()=>[...document.querySelectorAll('#sug button')].find(b=>/아토캠/.test(b.textContent)).dispatchEvent(new MouseEvent('mousedown',{bubbles:true})));await p.evaluate(()=>{const b=[...document.querySelectorAll('#sug button')].find(b=>/아토캠/.test(b.textContent));if(b)b.click()});await p.waitForTimeout(250);ok(await p.evaluate(i=>!!document.activeElement.closest('tr')&&document.activeElement.closest('tr').querySelector('.nm button').dataset.open===i,id('아토캠','B공장')),'고르면 그 제조사의 줄로');
 r=await find('가온');ok(!r.some(x=>/공급사/.test(x.s)),'제조사가 직접 납품하면 공급사를 적지 않음',r.map(x=>x.t));await p.keyboard.press('Escape');
 /* 창 */
 const dr=async(n,pl)=>{await p.H('#/score?ym=2026-12&f=all&v='+id(n,pl),300);return p.evaluate(()=>{const d=document.querySelector('#drawer-root');return{h:d.querySelector('.dr-h').innerText.replace(/\s+/g,' '),sp:[...d.querySelectorAll('.sp')].map(e=>e.textContent),b:[...d.querySelectorAll('.dr-f [data-raw]')].map(e=>[e.textContent,decodeURIComponent(e.dataset.raw)])}})};
 let d=await dr('아토캠','C공장');ok(d.sp.join()==='공급사 도담필러, 온새미테크'&&JSON.stringify(d.b)===JSON.stringify([['평가 기간','list?maker=아토캠&eval=1'],['raw data 보기','list?maker=아토캠']]),'창: 공급사와 raw data 주소',d);
 d=await dr('세진정밀','A공장');ok(d.sp.join()==='이 공장에서 직접 만드는 원자재가 없어요'&&JSON.stringify(d.b)===JSON.stringify([['raw data 보기','list?maker=세진정밀']]),'창: 직접 만드는 것이 없는 까닭 (다른 공장에는 만드는 줄이 있음)',d);
 d=await dr('도담필러','C공장');ok(d.sp.join()==='이 공장에서 직접 만드는 원자재가 없어요'&&d.b[0][1]==='list?sup=도담필러','창: 만드는 것이 하나도 없으면 납품하는 줄로',d);
 d=await dr('가온글라스','A공장');ok(!d.sp.length,'직접 납품하면 아무것도 적지 않음',d.h);
 await p.keyboard.press('Escape');await p.waitForTimeout(200);
 /* 만드는 것이 없는 회사는 기록이 없는 달에는 안 보임 */
 await p.H('#/score?ym=2026-06&f=all');l=await rows();ok(!l.some(x=>x.n==='도담필러'||(x.n==='세진정밀'&&x.tg==='평가 제외')),'기록이 없는 달에는 보이지 않음',l.map(x=>x.n).join());
 /* 낱말 */
 const tx=[];for(const h of ['#/score?ym=2026-12&f=all','#/score?ym=2026-12&f=b','#/reply?ym=2026-12&f=all','#/trend','#/config/list','#/config/reply','#/config/excel','#/config/dash','#/config/etc','#/data']){await p.H(h);tx.push(h+' '+await p.evaluate(()=>{const o=[...document.querySelectorAll('[placeholder],[aria-label],[title],[data-tip]')].flatMap(e=>['placeholder','aria-label','title','data-tip'].map(a=>e.getAttribute(a)||''));return document.body.innerText+o.join(' ')}))}ok(!tx.some(t=>/업체/.test(t)),'화면 어디에도 업체라는 말이 없음',tx.filter(t=>/업체/.test(t)).map(t=>t.match(/.{0,20}업체.{0,20}/)[0]));
 /* 엑셀 */
 const files=[];await p.H('#/score?ym=2026-12&f=all');let x=await K.dl(p,p,'[data-act=xls-month]','t2_all.xlsx');files.push(x.file);let w=K.xl(x.file);const head=Object.fromEntries(w.map(s=>[s.name,s.rows[3]]));
 ok(!x.m&&Object.entries(head).filter(([n])=>n!=='공장별 요약').every(([,h])=>h.indexOf('공급사')===h.indexOf('제조사')+1&&h.indexOf('제조사')>0)&&!JSON.stringify(w).includes('업체'),'모든 시트에 제조사 바로 뒤 공급사 열',head);
 {const c=w.find(s=>s.name==='등급평가표(C공장)'),i=c.rows[3].indexOf('제조사'),g=n=>c.rows.find(r=>r[i]===n);ok(g('아토캠')[i+1]==='도담필러, 온새미테크'&&g('도담필러')[i+1]===''&&g('나래레진')[i+1]==='나래레진','공급사 값');ok(w[0].rows[3].slice(0,2).join()==='공장,평가 제조사'&&w[0].rows[3].includes('감점 제조사')&&w[1].rows[0][0]==='2026년 12월 B등급 이하 제조사','공장별 요약·B등급 이하의 글',[w[0].rows[3],w[1].rows[0][0]]);
  /* 표의 값이 화면과 같은지: 점수 */
  const sc=await p.evaluate(()=>KPI.rows('2026-12').map(x=>[KPI.plant(x.v.plant).name,x.v.name,x.s.total]));ok(sc.every(([pl,n,t])=>{const s=w.find(s=>s.name==='등급평가표('+pl+')'),h=s.rows[3],k=h.findIndex(v=>/^총점/.test(v)),r=s.rows.find(r=>r[h.indexOf('제조사')]===n);return r&&r[k]===t}),'총점이 화면과 같음 '+sc.length+'곳')}
 /* 걸러 받기 → 상관없는 회사 이름이 없는지 */
 const co=[...new Set(mat.rows.flatMap(r=>[r.supplier,r.maker]).concat(V.map(v=>v.name)).filter(Boolean))];
 for(const [h,mt,ok2] of [['#/score?ym=2026-12&f=all&mat=PGMEA','PGMEA',['한빛케미칼','세진정밀']],['#/score?ym=2026-12&f=all&mat='+encodeURIComponent('DICY 경화제'),'DICY',['아토캠','도담필러','온새미테크']]]){await p.H(h);x=await K.dl(p,p,'[data-act=xls-month]','t2_f'+files.length+'.xlsx','some');files.push(x.file);const bad=leak(x.file,co.filter(n=>!ok2.includes(n)));ok(/거른 제조사만/.test(x.m)&&/이 달 전체/.test(x.m)&&!bad,'거른 파일('+mt+')에 다른 회사 이름 없음 · '+x.name,[x.m,bad])}
 await p.H('#/score?ym=2026-12&f=all&mat=PGMEA');x=await K.dl(p,p,'[data-act=xls-month]','t2_fall.xlsx','all');files.push(x.file);ok(JSON.stringify(K.xl(x.file).map(s=>s.rows))===JSON.stringify(w.map(s=>s.rows)),'이 달 전체를 고르면 모두');
 await p.H('#/reply?ym=2026-12&f=all&mat=PGMEA');x=await K.dl(p,p,'[data-act=xls-form]','t2_form1.xlsx','some');files.push(x.file);ok(!leak(x.file,co.filter(n=>!['한빛케미칼','세진정밀'].includes(n)))&&/거른 제조사만/.test(x.m),'거른 작성 양식도',x.m);
 await p.H('#/reply?ym=2026-12&f=all');x=await K.dl(p,p,'[data-act=xls-form]','t2_form.xlsx');files.push(x.file);w=K.xl(x.file);ok(w.every(s=>s.rows[3].slice(2,4).join()==='제조사,공급사'&&/^cols:\[\["제조사","name"\],\["공급사","sup"\]/.test(s.rows[2].slice(-1)[0]))&&w.map(s=>s.rows.length-4).reduce((a,b)=>a+b)===11,'작성 양식의 열',w[0].rows[3]);
 const o=K.oxv(files);ok(o.code===0,'엑셀 규격 검사 '+files.length+'개',o.out.slice(-300));
 ok(!cx.errs.length,'화면 오류 없음',cx.errs)});
