/* 구성 편집 되돌리기: 저장하지 못하면 네 화면 모두 '되돌렸어요'라고 하지 않고 실패를 알린다 */
const K=require('../aud/kit.js');let n=0,bad=0;const ok=(c,t,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t+(c?'':' '+JSON.stringify(x)))};
const P=[['mat','pages/materials.html#/config'],['rm','pages/rm_issue_v2.html#/config'],['audit','pages/audit.html#/config'],['kpi','pages/kpi.html#/config']];
(async()=>{const b=await K.chromium.launch();for(const [k,u] of P){const p=await K.start(b,u,{vp:{width:1440,height:900}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('dialog',d=>d.accept());
 const see=()=>p.evaluate(()=>{const c=document.querySelector('.ce-toast'),t=document.querySelector('#toast');return{ce:c&&!c.hidden?c.innerText:'',t:t&&t.classList.contains('show')?t.innerText:'',undo:!document.querySelector('[data-ce=undo]').disabled}});
 const has=await p.locator('[data-ce="undo"]').count();if(!has){ok(false,k+' 구성 편집이 열린다',p.url());continue}
const lt=p.locator('.tabs a[data-k="list"]');if(await lt.count())await lt.first().click();await p.waitForTimeout(400);const n0=await p.locator('.ce [data-ce]').evaluateAll(l=>l.map(e=>e.dataset.ce));let tg=p.locator('[data-ce^="on:list:"]');if(!await tg.count()){console.log(k,p.url(),[...new Set(n0)].slice(0,40).join(' '));}const c=await tg.count();
 const click=async i=>{await tg.nth(i).click();await p.waitForTimeout(350);return see()};
 let s=await click(c-1);ok(/넣었어요|뺐어요/.test(s.ce)&&s.undo,k+' 저장되면 바꿨다고 알림',s);
 await p.locator('[data-ce="undo"]').first().click();await p.waitForTimeout(350);s=await see();ok(/되돌렸어요/.test(s.ce),k+' 저장되면 되돌렸다고 알림',s);
 s=await click(c-1);
 await p.evaluate(()=>{let z='x'.repeat(1<<20),a='';try{for(;;){localStorage.setItem('zz_fill',a+z);a+=z}}catch(e){}for(let m=z.length>>1;m>=1;m>>=1){try{localStorage.setItem('zz_fill',a+z.slice(0,m));a+=z.slice(0,m)}catch(e){}}
  const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k!=='zz_fill')throw new DOMException('full','QuotaExceededError');return o.call(this,k,v)}});
 await p.locator('[data-ce="undo"]').first().click();await p.waitForTimeout(400);s=await see();ok(!s.ce&&/못/.test(s.t),k+' 되돌리기를 저장하지 못하면 실패만 알림',s);
 s=await click(0);ok(!s.ce&&/못/.test(s.t),k+' 고치기를 저장하지 못하면 실패만 알림',s);ok(!er.length,k+' 화면 오류 없음',er);await p.close()}
 console.log(n+'개, 실패 '+bad);await b.close();process.exit(bad?1:0)})();
