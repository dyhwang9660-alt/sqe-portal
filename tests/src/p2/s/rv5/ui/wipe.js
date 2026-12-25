// KPI 화면을 두 창에 열어 둔 채: 저장 공간이 조금만 남음 → raw data에서 업체 이름을 바꿈(두 창 모두 KPI를 저장하지 못함) → 자리를 냄 → raw data를 한 번 더 고침. KPI 평가가 남는지. node wipe.js kpi|portal [남길 글자] [free 뒤 할 일]
const K=require('./k.js'),{ok,t,w}=K,W=process.argv[2]||'kpi';let L=+(process.argv[3]||10);
K.go('KPI 두 창 '+W+' 남긴 글자 '+L,async cx=>{const s=await cx.seed();const u=W==='kpi'?'pages/kpi.html#/score':'SQE_portal.html#/app/kpi/score';const A=await cx.tab(u,1500),B=await cx.tab(u,1500),m=await cx.tab('pages/materials.html#/list',800);const f=p=>W==='kpi'?p:p.F('kpi');
 const cnt=async()=>{const q=await s.evaluate(()=>JSON.parse(localStorage.getItem('sqe-kpi-v1')));return ['달 '+Object.keys(q.rec).length,'평가 '+Object.values(q.rec).reduce((n,m)=>n+Object.keys(m).length,0),'업체 '+q.vendors.length].join(' ')};
 const scr=async p=>f(p).evaluate(()=>Object.values(KPI.st.rec).reduce((n,m)=>n+Object.keys(m).length,0)+'건/'+document.querySelector('#notice').innerText.replace(/\s+/g,' ').slice(0,18));
 console.log('  처음',await cnt());
 L=await m.evaluate(()=>{const d0=MD.read();d0.rows[7].memo='먼저 저장';MD.write(d0);const t=localStorage.getItem(MD.KEY),d=JSON.parse(t);MD.rename(d,'sup','한빛케미칼','한빛케미칼 주식회사 인천공장');return JSON.stringify(d).length-t.length})+L;console.log('  남긴 글자',L);await A.waitForTimeout(500);
 // 저장 공간을 L글자만 남기고 채운다
 await s.evaluate(L=>{let lo=0,hi=12<<20;while(hi-lo>1){const m=(lo+hi)>>1;try{localStorage.setItem('zz','x'.repeat(m));lo=m}catch(e){hi=m}}localStorage.setItem('zz','x'.repeat(lo-L))},L);
 // raw data 화면에서 줄을 열어 이름을 고친다 (진짜 단추로)
 let okw=false;for(let i=0;i<30&&!okw;i++){okw=await m.evaluate(()=>{const d=MD.read();MD.rename(d,'sup','한빛케미칼','한빛케미칼 주식회사 인천공장');return MD.write(d)});if(!okw)await s.evaluate(()=>{const z=localStorage.getItem('zz');localStorage.setItem('zz',z.slice(0,z.length-15))})}console.log('  이름 바꾸기 저장',okw);
 await A.waitForTimeout(1200);console.log('  막힌 뒤 저장',await cnt(),'| A',await scr(A),'| B',await scr(B));
 await K.free(s);await m.evaluate(()=>{const d=MD.read();d.rows[5].memo='자리가 났어요';MD.write(d)});await A.waitForTimeout(3000);
 const c=await cnt();console.log('  끝 저장',c,'| A',await scr(A),'| B',await scr(B));ok(/평가 84/.test(c),'KPI 평가 84건이 그대로',c);await f(B).evaluate(()=>0);await A.screenshot({path:'wipe_'+K.VER+'_'+W+'.png'});
});
