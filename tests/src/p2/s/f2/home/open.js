// 홈의 숫자를 눌러 실제로 열리는 목록(이슈·AUDIT·KPI·raw data)의 건수와 견준다. SEED, FZ, ONLY=rm|audit|kpi|mat
const {start,run,go,ok,frame,fuzz}=require('./k.js');const FZ=+process.env.FZ||0,ONLY=(process.env.ONLY||'rm,audit,kpi').split(',');
run(async b=>{
  const p=await start(b,'SQE_portal.html#/home',{rm:true,t:1200});if(FZ){await p.evaluate(fuzz(FZ));await p.goto('about:blank');await p.goto('http://m.test/SQE_portal.html#/home');await p.waitForTimeout(1200)}
  const names=await p.evaluate(()=>{const r=MD.read().rows,u=l=>[...new Set(l.filter(Boolean))];return [...u(r.flatMap(x=>[x.supplier,x.maker])).map(n=>['sup',n]),...u(r.map(x=>x.name)).map(n=>['mat',n])]});
  const all={};
  for(const [t,n] of [['',''],...names]){await go(p,'#/home'+(t?'?'+t+'='+encodeURIComponent(n):''),170);
    const l=await p.evaluate(()=>[...document.querySelectorAll('#view a[href*="issues/f?"],#view a[href*="open=1"],#view a[href*="kpi/score"][href*="f=b"],#view a.stat')].map(a=>{const x=a.classList.contains('tile')?a.querySelector('.tn b'):a.classList.contains('hr')?a.querySelector('.hv b'):a.classList.contains('col')||a.classList.contains('stat')?a.querySelector('b'):null,s=(x||a).innerText,m=s.match(/(\d+)건/)||s.match(/(\d+)/);return {h:a.getAttribute('href'),n:m?+m[1]:null,t:a.innerText.replace(/\s+/g,' ').slice(0,40)}}));
    l.forEach(x=>{if(x.n===null)return;(all[x.h]=all[x.h]||[]).push([x.n,(n||'홈')+' · '+x.t])})}
  let c=0,bad=[];const by={};Object.keys(all).forEach(h=>{const k=/app\/(\w+)/.exec(h)[1];(by[k]=by[k]||[]).push(h)});
  for(const k of ONLY){const hs=by[k]||[];if(!hs.length)continue;await go(p,hs[0],1900);
    for(const h of hs){await go(p,h,k==='rm'?130:260);const f=frame(p,k);
      const g=await f.evaluate(()=>{const vis=e=>e.offsetParent!==null,t=[...document.querySelectorAll('.count,.cnt,.n-cnt,[data-mk=count]')].filter(vis).map(e=>e.innerText.replace(/\s+/g,'')),rows=[...document.querySelectorAll('tbody tr')].filter(vis).filter(r=>!r.classList.contains('grp')&&r.cells.length>2).length;return {t,rows,st:[...document.querySelectorAll('.stat')].filter(vis).map(e=>e.innerText.replace(/\s+/g,' ')),h:decodeURIComponent(location.hash)}});
      for(const [n,w] of all[h]){c++;const hit=k==='mat'?g.st.some(s=>new RegExp('(^|\\D)'+n+'$').test(s))||g.rows===n:g.rows===n||g.t.some(s=>new RegExp('(^|\\D)'+n+'(건|곳|$)').test(s))||g.st.some(s=>new RegExp('(^|\\D)'+n+'$').test(s));if(!hit)bad.push(k+' '+w+' | 홈 '+n+' ≠ '+JSON.stringify(g).slice(0,260)+' '+decodeURIComponent(h))}}}
  ok(!bad.length,'열어 본 숫자 '+c+'개, 주소 '+Object.keys(all).length+'개');bad.slice(0,10).forEach(x=>console.log('   ',x));
});
