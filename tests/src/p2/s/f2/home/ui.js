// 찾기(역할·제조만 하는 회사), 움직임, 움직임 줄이기, 예전 구성 이름, 좁은 화면 넘침
const {start,run,go,ok,anims,seed2,D}=require('./k.js');
run(async b=>{
  let p=await start(b,'SQE_portal.html#/home',{seed:seed2,t:1400});
  const find=async q=>{await p.fill('#fq',q);await p.waitForTimeout(260);return p.evaluate(()=>[...document.querySelectorAll('#flist [role=option]')].map(e=>e.innerText.replace(/\s+/g,' ').trim()+' → '+(e.getAttribute('href')||e.dataset.h||'')))};
  let r=await find('아토캠');console.log(r);ok(r[0]&&/^아토캠 제조사/.test(r[0]),'제조만 하는 회사가 찾아져요');
  r=await find('한빛');console.log(r);ok(/공급사 · 제조사/.test(r[0]),'한빛케미칼은 공급사 · 제조사');
  r=await find('도담');ok(/^도담필러 공급사/.test(r[0])&&!/제조사/.test(r[0]),'도담필러는 공급사 '+r[0]);
  r=await find('V-310');ok(/세진정밀/.test(r.join()),'공급사코드로도');r=await find('PGMEA');console.log(r);
  await p.screenshot({path:D+'find.png'});
  await p.fill('#fq','아토');await p.waitForTimeout(200);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(60);
  let a=await anims(p);ok(await p.evaluate(()=>decodeURIComponent(location.hash))==='#/home?sup=아토캠','엔터로 회사 화면');ok(a.length>3,'회사 화면으로 갈 때 움직임 '+a.length+' '+[...new Set(a)].slice(0,9).join(','));
  await p.waitForTimeout(900);await go(p,'#/home?sup='+encodeURIComponent('도담필러'),70);a=await anims(p);ok(a.some(x=>/from|mats|bh|kpi|aud/.test(x)),'다른 회사로 '+[...new Set(a)].slice(0,14).join(','));
  await p.waitForTimeout(900);await go(p,'#/home?mat='+encodeURIComponent('PGMEA'),70);a=await anims(p);ok(a.length>2,'원자재로 '+[...new Set(a)].slice(0,14).join(','));
  await p.waitForTimeout(700);await p.click('#view .cmp .co a');await p.waitForTimeout(500);ok(await p.evaluate(()=>decodeURIComponent(location.hash))==='#/home?sup=한빛케미칼','비교 표의 제조사를 누르면 그 회사로');
  const pg=await p.evaluate(()=>[...document.querySelectorAll('#view .tl')].map(e=>e.innerText).join(','));console.log(pg);await p.close();
  p=await start(b,'SQE_portal.html#/home',{seed:seed2,rm:true,t:1000});await go(p,'#/home?sup='+encodeURIComponent('도담필러'),60);a=await anims(p);ok(!a.length,'움직임 줄이기 '+a.length);await p.close();
  /* 저장된 구성: 예전 기본 이름은 새 이름으로, 사용자가 지은 이름은 그대로 */
  for(const [lb,want] of [['업체','공급사'],['협력사','협력사']/* 사용자가 지은 이름. raw data 화면도 '업체'만 옮긴다 */,['거래처','거래처'],['공급사','공급사']]){p=await start(b,'SQE_portal.html#/home',{rm:true,seed:'('+seed2.toString()+')();(()=>{const m=JSON.parse(localStorage["sqe-mat-v1"]);m.cfg=m.cfg||{};window.__c=JSON.stringify(m.cfg).slice(0,200);m.cfg.fields=[{key:"supplier",label:"'+lb+'",on:true},{key:"code",label:"업체코드",on:true}];localStorage["sqe-mat-v1"]=JSON.stringify(m)})()'});
    const t=await p.evaluate(()=>document.querySelector('#view .stat span').innerText);await go(p,'#/home?mat=PGMEA',300);const u=await p.evaluate(()=>document.querySelector('#view .cmp th').innerText);await go(p,'#/home?sup='+encodeURIComponent('한빛케미칼'),300);const v=await p.evaluate(()=>document.querySelector('#view').innerText.split('\n').slice(0,4).join(' / '));ok(t===want&&u===want&&v.startsWith(want)&&/공급사코드/.test(v),'구성의 이름 '+lb+' → '+t+' · '+u+' · '+v);await p.close()}
  /* 넘치는 곳 */
  for(const w of [390,360,768,1024,1180,1440]){p=await start(b,'SQE_portal.html#/home',{seed:seed2,rm:true,vp:{width:w,height:844},t:700});for(const h of ['','?sup=한빛케미칼','?sup=아토캠','?sup=도담필러','?sup=나래레진','?mat=PGMEA','?mat='+'구형 실리카 SF-10']){await go(p,'#/home'+h.replace(/=(.*)/,(_,x)=>'='+encodeURIComponent(x)),200);
    const o=await p.evaluate(()=>{const v=document.querySelector('#view'),R=v.getBoundingClientRect();return [...v.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>R.right+2&&!(e.closest('thead')&&innerWidth<=980)||(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='visible'&&!e.closest('thead')&&!/^(ht)$/.test(e.className)&&!/tip/.test(e.className)))}).map(e=>e.tagName+'.'+(e.className.baseVal||e.className)+' '+(e.innerText||'').slice(0,30)).slice(0,4)});if(o.length)ok(false,w+' '+h+' 넘침 '+JSON.stringify(o))}await p.close()}
  ok(true,'넘침 검사 끝');
});
