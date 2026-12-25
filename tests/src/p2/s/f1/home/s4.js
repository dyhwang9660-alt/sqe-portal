// 누른 숫자 = 열린 목록의 건수. 홈 화면의 칸·막대·표를 하나씩 실제로 눌러 견준다
const {K,ok,run,go,anims,D}=require('./k.js');const [,,part='mat=PGMEA',from='0',to='999']=process.argv;
run(async b=>{const p=await K.start(b,'SQE_portal.html#/home',{vp:{width:1440,height:900}});
const pages={sup1:'sup=한빛케미칼',sup2:'sup=라온포일',sup3:'sup=세진정밀',mat1:'mat=PGMEA',mat2:'mat=18μm 동박',mat3:'mat=Thinner EL-7'};
const names=await p.evaluate(()=>{const r=MD.read().rows;return [[...new Set(r.map(x=>x.supplier))],[...new Set(r.map(x=>x.name))]]});if(part==='names'){console.log(JSON.stringify(names));return}
const h='#/home?'+part.replace(/=(.*)$/,(m,v)=>'='+encodeURIComponent(v));
if(process.env.ODD){await p.evaluate(require('./odd.js'));await p.evaluate(()=>refresh())}
await go(p,'#/app/rm',2500);await go(p,h,700);
// 이슈로 가는 모든 링크와 그 숫자
const L=await p.evaluate(()=>[...document.querySelectorAll('#view a[href*="rm/issues/f?"], #view a[href*="kpi/score"], #view a[href*="audit/materials"], #view .tile[href*="mat/list"]')].map((a,i)=>{const t=(a.innerText||'').replace(/\s+/g,' ');let n;if(a.matches('.tile'))n=+a.querySelector('b').textContent;else if(a.matches('.col'))n=+(a.getAttribute('data-tip').match(/진행 중 (\d+)/)||[0,0])[1]+ +(a.getAttribute('data-tip').match(/완료 (\d+)/)||[0,0])[1];else if(a.matches('.hr'))n=+a.querySelector('b').textContent;else n=+(t.match(/(\d+)건?/)||[])[1];a.setAttribute('data-t',i);return {i,n,t:(a.closest('[data-mk]')||a).getAttribute('data-mk')+' '+t.slice(0,30),h:decodeURIComponent(a.getAttribute('href'))}}));
await p.screenshot({path:D+'li_home.png',fullPage:true});let done=0;for(const x of L.filter(x=>!/v=v/.test(x.h)).slice(+from,+to)){await go(p,h,350);await p.evaluate(i=>{const l=[...document.querySelectorAll('#view a[href*="rm/issues/f?"], #view a[href*="kpi/score"], #view a[href*="audit/materials"], #view .tile[href*="mat/list"]')];l[i].click()},x.i);await p.waitForTimeout(650);
const k=/app\/(\w+)/.exec(x.h)[1],f=K.frame(p,k);if(!f){await p.waitForTimeout(900)}
const g=await K.frame(p,k).evaluate(()=>({h:decodeURIComponent(location.hash),c:[...document.querySelectorAll('.count, .cnt, .n-cnt, [data-mk=count], .bar .n')].map(e=>e.innerText.replace(/\s+/g,'')).slice(0,3),rows:[...document.querySelectorAll('tbody tr')].filter(t=>t.offsetParent&&t.id!=='x').length,t:document.body.innerText.match(/(\d+)\s*(건|줄|곳)/g)?.slice(-0,6)}));
if(k==='rm')ok(g.rows===x.n||g.c.includes(x.n+'건'),x.t+' = '+x.n+' ← '+JSON.stringify(g));else{console.log('    ',k,x.t,'| 홈',x.n,x.h,JSON.stringify(g));await p.screenshot({path:D+'li_'+k+'.png'})}done++}
console.log(L.length,'개 가운데',done);
})
