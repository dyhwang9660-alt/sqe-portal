/* 지적 8: 제조사 칸 '공급사와 같음'이 한 글자씩 세로로 서지 않는다. node b8.js [V=old] */
const U=require('./uu.js'),{K,X,V}=U;
K.go(async b=>{const L='아토캠머티리얼즈코리아 주식회사';const P=X.mk(V,[['용제','PGMEA','가나화학','A공장'],['필러','구형 실리카','다라상사','A공장','마바제조'],['용제','IPA','사아상사','B공장',L]]);
 const g=f=>f.evaluate(()=>{const t=document.querySelector('table.raw'),r=[...t.querySelectorAll('tr[data-row]')].map(e=>Math.round(e.getBoundingClientRect().height)),k=[...t.querySelectorAll('.mk0')].map(e=>[Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]);return {h:r,k,w:t.offsetWidth,over:document.documentElement.scrollWidth-innerWidth,th:[...t.querySelectorAll('th.h-maker')].map(e=>e.offsetWidth)[0]}});
 for(const [w,u] of [[1100,1],[1280,1],[1366,1],[1440,1],[1536,1],[1600,1],[1680,1],[1024,0],[800,0],[1280,0]]){const p=await U.open(b,P,{vp:{width:w,height:900},url:u?'SQE_portal.html#/app/mat/list':'pages/materials.html#/list'});await p.waitForTimeout(500);const f=u?p.F('mat'):p,r=await g(f);
  K.ok(r.k.length&&r.k.every(x=>x[1]<=46&&x[0]>=48)&&Math.max(...r.h)<=100,(u?'포털 ':'화면만 ')+w+': 칸 '+JSON.stringify(r.k)+' 줄 높이 '+r.h.join()+' 표 '+r.w+' 넘침 '+r.over);if(w===1440)await p.screenshot({path:'out/b8_'+V+'.png'});
  if(w===1440){await f.evaluate(()=>{location.hash='#/list?g=mat'});await p.waitForTimeout(500);const q=await g(f);K.ok(q.k.every(x=>x[1]<=46),'원자재별 보기도 같음',q)}await p.cx.close()}
 /* 제조사를 하나도 적지 않은 자료는 달라지지 않는다 */
 const Q=X.mk(V,[['용제','PGMEA','가나화학','A공장'],['필러','구형 실리카','다라상사','A공장']]);const p=await U.open(b,Q,{vp:{width:1440,height:900},url:'SQE_portal.html#/app/mat/list'});await p.waitForTimeout(400);const r=await p.F('mat').evaluate(()=>[...document.querySelectorAll('table.raw th')].map(e=>e.className+' '+e.offsetWidth).join('|'));console.log('제조사가 없는 자료의 칸',r);await p.cx.close();
});
