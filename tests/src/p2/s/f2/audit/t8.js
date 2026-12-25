/* 지금 repo의 다른 화면과 이어 보기: raw data maker= 목록, 홈 #/home?sup=, 포털 안에서 */
const T=require('./h.js'),{ok}=T;
T.run('다른 화면과 이어 보기',async c=>{const p=await T.seeded(c,T.seed2);const w=await T.tab(c,'SQE_portal.html',1500);
 const F=k=>w.frames().find(f=>f.url().includes('/pages/'+k));const nav=async(h,k)=>{await w.evaluate(h=>{location.hash=h},h);for(let i=0;i<60&&!(F(k)&&await F(k).evaluate(()=>document.readyState==='complete'&&!!document.querySelector('#toast')).catch(()=>0));i++)await w.waitForTimeout(100);await w.waitForTimeout(500);return F(k)};
 let a=await nav('#/app/audit/materials','audit.html').catch(e=>null);console.log(w.url(),!!a);
 const D=await T.get(p,'audit'),id=D.suppliers.find(s=>s.name==='아토캠').id;a=await nav('#/app/audit/supplier/'+id,'audit.html');ok((await a.innerText('.sp-h h1'))==='아토캠','포털 안 아토캠 상세');await w.screenshot({path:'shot/portal_at.png'});
 await a.locator('.sec-h [data-md]').first().click();for(let i=0;i<40&&!F('materials.html');i++)await w.waitForTimeout(100);await w.waitForTimeout(900);const m=F('materials.html');const mt=await m.innerText('body');ok(['페놀 경화제','구형 실리카 SF-10','DICY 경화제'].every(x=>mt.includes(x))&&!mt.includes('Thinner EL-7'),'raw data에서 고치기 → 아토캠이 만드는 것만 3줄');await w.screenshot({path:'shot/portal_raw.png'});
 a=await nav('#/app/audit/supplier/'+id,'audit.html');await a.locator('[data-act="sup-home"]').click();await w.waitForTimeout(900);ok(decodeURIComponent(w.url()).endsWith('#/home?sup=아토캠'),'한눈에 보기 → #/home?sup=아토캠',decodeURIComponent(w.url()));const ht=await w.innerText('body');ok(ht.includes('아토캠'),'홈에 아토캠');await w.screenshot({path:'shot/portal_home.png'});
 const lk=await w.evaluate(()=>[...document.querySelectorAll('a[href*="audit"]')].map(a=>a.getAttribute('href')));console.log('홈의 AUDIT 주소',lk.slice(0,8));
});
