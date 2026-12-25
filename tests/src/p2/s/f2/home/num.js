// 제조사가 적힌 자료: 회사·원자재 화면의 모든 이슈 숫자를, 그 주소의 조건으로 시험 쪽에서 따로 센 수와 견준다.
// 회사마다 공급한 것과 만든 것을 합친 수(겹치지 않게)도 맞는지, AUDIT·KPI 칸이 누구의 것인지도 본다.   FZ=씨앗: 제조사를 마구 넣은 자료
const {start,run,go,ok}=require('./k.js');const FZ=+process.env.FZ||0;
const N=s=>String(s==null?'':s).normalize('NFKC').replace(/\s+/g,'').toLowerCase(),NOS='(협력사 미지정)';
const fuzz=require('./k.js').fuzz(FZ);
run(async b=>{
  const p=await start(b,'SQE_portal.html#/home',{rm:true,seed:undefined});if(FZ){await p.evaluate(fuzz);await p.goto('about:blank');await p.goto('http://m.test/SQE_portal.html#/home');await p.waitForTimeout(900)}
  const d=await p.evaluate(()=>['sqe-mat-v1','rm-issue-manager-v2','sqe-audit-v1','sqe-kpi-v1'].map(k=>JSON.parse(localStorage[k])));const [mat,rm,au,kp]=d,M={};rm.materials.forEach(m=>M[m.id]=m);
  const makerOf=(m,s)=>{const r=mat.rows.find(r=>N(r.maker)&&N(r.name)===N(m.name)&&N(r.category)===N(m.category)&&N(r.supplier)===N(s===NOS?'':s));return r?r.maker:s};
  const cnt=q=>rm.issues.filter(i=>{const m=M[i.materialId];return (!q.cat||(q.cat==='-'?!N(m.category):N(m.category)===N(q.cat)))&&(!q.name||N(m.name)===N(q.name))&&(!q.sup||N(i.supplier)===N(q.sup))&&(!q.maker||N(makerOf(m,i.supplier))===N(q.maker))&&(!q.st||(q.st==='_open'?i.status!=='완료':i.status===q.st))&&(!q.type||i.issueType===q.type)&&(!q.ym||(i.reportDate||'').startsWith(q.ym))}).length;
  const Q=h=>Object.fromEntries(new URLSearchParams(h.split('?')[1]));
  const co=[...new Set([...mat.rows.flatMap(r=>[r.supplier,r.maker]),...au.suppliers.map(s=>s.name),...kp.vendors.map(v=>v.name)].filter(Boolean))],ma=[...new Set(mat.rows.map(r=>r.name).filter(Boolean))];
  let links=0,bad=[],shown={};
  for(const [t,n] of [...co.map(c=>['sup',c]),...ma.map(c=>['mat',c])]){
    await go(p,'#/home?'+t+'='+encodeURIComponent(n),160);
    const r=await p.evaluate(()=>{const v=document.querySelector('#view'),num=a=>{const x=a.classList.contains('tile')?a.querySelector('.tn b'):a.classList.contains('hr')?a.querySelector('.hv b'):a.classList.contains('col')?a.querySelector('b'):null;const s=(x||a).innerText;const m=s.match(/(\d+)건/)||s.match(/(\d+)/);return m?+m[1]:null};
      return {l:[...v.querySelectorAll('a[href*="issues/f?"]')].map(a=>({h:a.getAttribute('href'),n:num(a),c:a.className,t:a.innerText.replace(/\s+/g,' ')})),tiles:Object.fromEntries([...v.querySelectorAll('.tile')].map(t=>[t.dataset.mk,{n:t.querySelector('.tn b').innerText,l:t.querySelector('.tl').innerText,s:t.querySelector('small').innerText,h:t.getAttribute('href')}])),tb:Object.fromEntries([...v.querySelectorAll('.cell,section,[data-mk]')].filter(e=>e.querySelector('table')).map(e=>[e.dataset.mk,[...e.querySelectorAll('tbody tr')].map(r=>[...r.cells].map(c=>c.innerText.replace(/\s+/g,' ').trim()))])),bh:!!v.querySelector('.bh'),kind:(v.querySelector('.dk')||{}).innerText,none:(v.querySelector('.nones')||v.querySelector('.noneline')||{}).innerText}});
    r.l.forEach(a=>{links++;const c=cnt(Q(a.h));if(c!==a.n)bad.push(n+' · '+a.t+' · 보임 '+a.n+' 셈 '+c+' '+decodeURIComponent(a.h))});
    if(t==='sup'){const iS=rm.issues.filter(i=>N(i.supplier)===N(n)),iM=rm.issues.filter(i=>N(i.supplier)!==N(n)&&N(makerOf(M[i.materialId],i.supplier))===N(n));const sum=+r.tiles.all.n+(r.tiles.via?+r.tiles.via.n:0);if(sum!==iS.length+iM.length)bad.push(n+' 합계 '+sum+' ≠ '+(iS.length+iM.length));
      const open=[...iS,...iM].filter(i=>i.status!=='완료').length,so=+r.tiles.open.n+(r.tiles.via?+((r.tiles.via.s.match(/진행 중 (\d+)/)||[])[1]||NaN):0);if(!Number.isNaN(so)&&so!==open)bad.push(n+' 진행 중 '+so+' ≠ '+open);
      const rowsS=(r.tb.mats||[]).reduce((s,c)=>s+ +c[c.length-1],0),rowsM=(r.tb.made||[]).reduce((s,c)=>s+ +c[c.length-1],0);if((r.tb.mats||[]).length<10&&rowsS!==iS.length&&iS.length)bad.push(n+' 납품 표 합 '+rowsS+' ≠ '+iS.length);if((r.tb.made||[]).length<10&&rowsM!==iM.length)bad.push(n+' 만드는 표 합 '+rowsM+' ≠ '+iM.length);
      const mk=r0=>r0.maker||r0.supplier,buy=[...new Set(mat.rows.filter(x=>N(x.supplier)===N(n)&&N(mk(x))!==N(n)).map(x=>N(mk(x))))],made=mat.rows.some(x=>N(mk(x))===N(n));
      const f=(r.tb.from||[]).map(c=>N(c[0].replace(/ 거래 종료$/,'')));if(f.slice().sort().join()!==buy.slice().sort().join())bad.push(n+' 제조사 표 '+f+' ≠ '+buy);
      if(!made&&buy.length&&!/제조사/.test(r.tiles.aud.l+r.tiles.kpi.l))bad.push(n+' 남의 결과인데 제조사라고 적지 않음');if(made&&/제조사/.test(r.tiles.aud.l))bad.push(n+' 자기 결과인데 제조사라고 적음');
      shown[n]=[r.kind&&r.kind.split('\n')[0],r.tiles.open.n+'/'+r.tiles.all.n+(r.tiles.via?' +'+r.tiles.via.n+(r.tiles.via.h?'':'(칸 안 링크)'):''),r.tiles.aud.l+' '+r.tiles.aud.n+' '+r.tiles.aud.s,r.tiles.kpi.l+' '+r.tiles.kpi.n+' '+r.tiles.kpi.s,'지적 '+r.tiles.fnd.n+' '+r.tiles.fnd.s].join(' | ')}
    else {const all=rm.issues.filter(i=>N(M[i.materialId].name)===N(n)).length;if(+r.tiles.all.n!==all)bad.push(n+' 전체 '+r.tiles.all.n+' ≠ '+all);const c=(r.tb.cmp||[]).filter(c=>c.length>2),s=c.reduce((s,x)=>s+ +(x[3].match(/\d+$/)||[0])[0],0);if(s!==all)bad.push(n+' 표 합 '+s+' ≠ '+all);
      const ks=new Set(mat.rows.filter(x=>N(x.name)===N(n)&&N(x.supplier)).map(x=>N(x.supplier)));const on=mat.rows.filter(x=>N(x.name)===N(n)&&!x.off),u=l=>new Set(l.filter(Boolean).map(N)).size,js=(r.tiles.sup.s.match(/제조사 (\d+)곳/)||[])[1];
      /* 이슈에만 적힌 공급사도 센다 */const io=rm.issues.filter(i=>N(M[i.materialId].name)===N(n)&&i.supplier!==NOS&&!mat.rows.some(x=>N(x.name)===N(n)&&N(x.supplier)===N(i.supplier)));const want=u([...on.map(x=>x.supplier),...io.map(i=>i.supplier)]);if(+r.tiles.sup.n!==want)bad.push(n+' 공급사 '+r.tiles.sup.n+' ≠ '+want);const wj=u([...on.map(x=>x.maker||x.supplier),...io.map(i=>makerOf(M[i.materialId],i.supplier))]);if(js!==undefined&&+js!==wj)bad.push(n+' 제조사 '+js+' ≠ '+wj);}
  }
  console.log('나누어 센 회사',Object.keys(shown).filter(k=>/ \+\d/.test(shown[k])).map(k=>k+' '+shown[k].split(' | ')[1]).join(', ')||'없음');if(!FZ)Object.keys(shown).forEach(k=>console.log(k,'|',shown[k]));
  ok(!bad.length,'이슈 숫자 '+links+'곳 (회사 '+co.length+', 원자재 '+ma.length+')');[...new Set(bad)].slice(0,12).forEach(x=>console.log('   ',x));
});
