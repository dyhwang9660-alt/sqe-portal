// (미지정) 막대와 주소 조건 (연결4·6): 모든 카드의 모든 막대를 눌러 막대 숫자 = 걸러진 건수, 고른 칸 글자도 맞음
const L=require('./lib.js'),K=L.K;const OLD=process.env.VER==='old';L.run('s6 미지정',async({cx,ok,same})=>{
 const p=await cx.tab('pages/rm_issue_v2.html#/dash',900),f=p.f;await p.w(300);
 const n=await f.evaluate(()=>document.querySelectorAll('.bar-row[data-act]').length);let none=0,mats=0;
 for(let i=0;i<n;i++){await p.go('#/dash');const b=await f.evaluate(i=>{const e=[...document.querySelectorAll('.bar-row[data-act]')][i];const r={df:e.dataset.df,t:e.innerText.replace(/\s+/g,' ').trim(),c:e.closest('.card')&&e.closest('.card').querySelector('h3,h2')?e.closest('.card').querySelector('h3,h2').innerText.replace(/\s+/g,' '):''};e.click();return r},i);await p.w(300);
  const r=await f.evaluate(()=>({ui:JSON.stringify(window.__RM.ui.filters),cnt:+((document.querySelector('.fbar .count b')||{}).textContent||'-1').replace(/\D/g,''),rows:document.querySelectorAll('#tbl tr.r').length,h:location.hash,on:[...document.querySelectorAll('.fsel.on select')].map(e=>e.selectedOptions[0]&&e.selectedOptions[0].textContent).join('|')}));
  const num=+(b.t.match(/(\d+)(?:건)?(?:\s|$)(?!.*\d)/)||b.t.match(/(\d+)/)||[0,-1])[1];const nums=(b.t.match(/\d+/g)||[]).map(Number);
  if(/^#\/material\//.test(r.h)){mats++;continue}/* 원자재 막대는 원자재 화면으로 감 */ok(nums.indexOf(r.cnt)>=0&&r.cnt>0,b.df+' / '+b.t+' → '+r.cnt+'건',[b,r]);if(/^\(미지정\)/.test(b.t)){none++;ok(/^\S+ 없음$/.test(r.on),'고른 칸에 ○○ 없음이 보임: '+b.df,r);console.log('  (미지정)',b.c,b.df,b.t,'→',r.cnt+'건',r.on)}}
 ok(mats>0&&none>=4,'(미지정) 막대가 있는 카드 '+none+'개');
 const cnt=()=>f.evaluate(()=>[+((document.querySelector('.fbar .count b')||{}).textContent||'-1').replace(/\D/g,''),[...document.querySelectorAll('.fsel.on select')].map(e=>e.selectedOptions[0].textContent)]);
 const D=await p.db(),M={};D.materials.forEach(m=>M[m.id]=m);const cat=D.issues.filter(i=>!(M[i.materialId]||{}).category).length,plant=D.issues.filter(i=>!(i.plant||'').trim()).length,sup=D.issues.filter(i=>!(i.supplier||'').trim()).length;
 for(const [u,w]of[['cat=-',cat],['plant=-',plant],['sup=-',sup]]){await p.go('#/issues');await p.go('#/issues/f?'+u);const c=await cnt();console.log('  주소',u,JSON.stringify(c),'기대',w);ok(c[0]===w,u+' 건수',[c,w])}
 await p.go('#/dash');await p.go('#/issues/f?st=_open&cat=-');const c=await cnt();ok(c[0]===D.issues.filter(i=>!(M[i.materialId]||{}).category&&i.status!=='완료').length,'미완료 + 구분 없음',c);
 // 골라 둔 것을 풀면 전체
 await f.evaluate(()=>{const e=[...document.querySelectorAll('.fsel.on select')].find(s=>/ 없음$/.test(s.selectedOptions[0].textContent));e.value='';e.dispatchEvent(new Event('change',{bubbles:true}))});await p.w(300);ok(!/ 없음/.test(JSON.stringify(await cnt())),'풀면 사라짐');
},{prep:()=>{const k='rm-issue-manager-v2',d=JSON.parse(localStorage.getItem(k));const m=d.materials[0];d.issues.forEach((i,n)=>{if(n%7===0)i.source='';if(n%5===0)i.plant='';if(n%6===0)i.type='';if(n%8===0)i.severity='';if(n%9===0)i.supplier=''});const x=d.issues.slice(1,4);x.forEach(i=>i.materialId='');localStorage.setItem(k,JSON.stringify(d))}});
