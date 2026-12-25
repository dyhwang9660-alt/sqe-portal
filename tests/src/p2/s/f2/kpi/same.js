/* 제조사를 하나도 적지 않은 자료: 1차 판(v1)과 지금 판의 화면·저장·엑셀이 낱말 말고 같은지 */
const K=require('./kk.js'),{ok}=K,fs=require('fs');
const word=s=>String(s).replace(/업체/g,'제조사').replace(/label=제조사·원자재 종류로 찾아 입력하기 placeholder=제조사·원자재 종류로 찾아 입력하기/g,'label=제조사·공급사·원자재 종류로 찾아 입력하기 placeholder=제조사·공급사·종류로 찾아 입력하기').replace(/협력사 Audit 점수/g,'제조사 Audit 점수').replace(/data-raw=(\\?["'])list\?sup=/g,'data-raw=$1list?maker=');   /* 일부러 바꾼 것: 낱말, 찾기 칸의 글, raw data로 가는 주소 */
const snap=f=>f.evaluate(()=>{const o=[],w=(e)=>{for(const n of e.childNodes){if(n.nodeType===3){const t=n.nodeValue.replace(/\s+/g,' ').trim();if(t)o.push(t)}else if(n.nodeType===1){const a=[...n.attributes].filter(a=>/^(data-|href|value|placeholder|aria-label|title|class)/.test(a.name)).map(a=>a.name+'='+a.value).sort().join(' ');o.push('<'+n.tagName+' '+a+(n.value!==undefined&&n.tagName!=='BUTTON'?' v:'+n.value:'')+'>');if(!/^(svg|SVG|path)$/.test(n.tagName))w(n)}}};w(document.querySelector('#bar'));w(document.querySelector('#view'));w(document.querySelector('#drawer-root'));w(document.querySelector('#notice'));return o});
K.go(async b=>{const R={};for(const site of ['v1','new']){const cx=await K.ctx(b,{site});await cx.seed(K.seed);const p=await cx.tab('pages/kpi.html#/score?ym=2026-12&f=all',900),o=R[site]={};
 const VS=(await p.DB('kpi')).vendors;
 for(const h of ['#/score?ym=2026-12&f=all','#/score?ym=2026-12&f=low','#/score?ym=2026-11&f=b','#/score?ym=2026-12&f=all&mat=PGMEA','#/score?ym=2026-08&f=all','#/reply?ym=2026-12&f=all','#/reply?ym=2026-12&f=todo','#/trend','#/data','#/config']){await p.H(h);o[h]=await snap(p)}
 for(const t of ['reply','excel','dash','etc']){await p.H('#/config/'+t);await p.waitForTimeout(250);o['구성 '+t]=await snap(p)}
 for(const v of VS.slice(0,17)){await p.H('#/score?ym=2026-12&f=all&v='+v.id,250);o['창 '+v.name+' '+v.plant]=await p.evaluate(()=>document.querySelector('#drawer-root').innerHTML)}
 await p.H('#/score?ym=2026-12&f=all');for(const q of ['한빛','pgm','용제','경화','미르','온','없는이름','라온포일','A']){await p.evaluate(q=>{const e=document.querySelector('#add');e.focus();e.value=q;e.dispatchEvent(new Event('input',{bubbles:true}))},q);await p.waitForTimeout(60);o['찾기 '+q]=await p.evaluate(()=>document.querySelector('#sug').innerHTML)}
 await p.keyboard.press('Escape');
 /* 하나 고쳐서 저장 */
 await p.evaluate(()=>{const e=document.querySelector('[data-k=rate]');e.focus();e.value='3.3';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur()});await p.waitForTimeout(600);
 o.kpi=await p.DB('kpi');o.mat=await p.DB('mat');
 const a=await K.dl(p,p,'[data-act=xls-month]','s_'+site+'_m.xlsx');await p.H('#/reply?ym=2026-12&f=all');const c=await K.dl(p,p,'[data-act=xls-form]','s_'+site+'_f.xlsx');o.names=[a.name,c.name];o.x1=K.xl(a.file);o.x2=K.xl(c.file);
 ok(!cx.errs.length,site+' 화면 오류 없음',cx.errs);await cx.close()}
 const A=R.v1,B=R.new;
 const diff=(k,a,b)=>{const J=x=>typeof x==='string'?x:JSON.stringify(x);if(Array.isArray(a)&&Array.isArray(b)&&a.every(x=>typeof x==='string')){const d=[];let i=0;for(;i<Math.max(a.length,b.length)&&d.length<6;i++)if(word(a[i])!==b[i])d.push([word(a[i]),b[i]]);ok(!d.length,k+' ('+a.length+')',d.length?d:undefined)}else ok(word(J(a))===J(b),k,word(J(a))===J(b)?undefined:(()=>{const x=word(J(a)),y=J(b);let i=0;while(x[i]===y[i])i++;return[x.slice(Math.max(0,i-60),i+160),y.slice(Math.max(0,i-60),i+160)]})())};
 for(const k in A)if(!/^(kpi|mat|x1|x2|names)$/.test(k))diff(k,A[k],B[k]);
 /* 저장된 자료 */
 const c=o=>{o=JSON.parse(JSON.stringify(o));delete o.sv;delete o.cfg.v;o.md=Object.keys(o.md||{}).filter(k=>k!=='mv'&&k!=='v').length?'md':'';return o};
 diff('저장된 KPI 자료(기록·평가 기간·점수 요약·구성)',c(A.kpi),c(B.kpi));diff('raw data 줄(빈 제조사 칸 말고)',A.mat.rows,B.mat.rows.map(r=>{r=Object.assign({},r);if(r.maker==='')delete r.maker;return r}));diff('파일 이름',A.names,B.names);
 for(const k of ['x1','x2']){ok(A[k].map(s=>s.name).join()===B[k].map(s=>s.name).join(),k+' 시트 이름',B[k].map(s=>s.name).join());A[k].forEach((s,i)=>{const f=x=>JSON.stringify(x.rows).replace(/cols:.*?\]\]/g,'cols');ok(word(f(s))===f(B[k][i])&&JSON.stringify([s.merge,s.w,s.hidden,s.state])===JSON.stringify([B[k][i].merge,B[k][i].w,B[k][i].hidden,B[k][i].state]),k+' '+s.name+' '+s.rows.length+'줄')})}
 fs.writeFileSync(K.D+'/same.json',JSON.stringify(R));
});
