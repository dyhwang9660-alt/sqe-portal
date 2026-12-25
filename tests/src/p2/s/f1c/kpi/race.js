/* KPI 화면을 두 창에 열고, 한 창(또는 둘 다)이 점수를 저장하지 못한 채 들고 있을 때 raw data에서 이름을 바꾼다. 점수가 사라지는지.  node race.js one|two [번수]  FILE=파일이면 그 KPI로 */
const K=require('../../f1b/kpi/k.js'),{ok}=K,fs=require('fs');const W=process.argv[2]||'one',N=+process.argv[3]||10;
K.go(async cx=>{if(process.env.FILE)await cx.route('http://m.test/pages/kpi.html*',r=>r.fulfill({body:fs.readFileSync(process.env.FILE),contentType:'text/html; charset=utf-8'}));
 await cx.seed();const p=await cx.open('blank',50),a=await cx.open('pages/kpi.html#/score',900),b=await cx.open('pages/kpi.html#/score',900),m=await cx.open('pages/materials.html#/list',900);
 const lost=[];let n=0;const t0=Date.now();
 const clr=at=>{const i=document.querySelectorAll('.main textarea[data-k=why]')[at];if(!i.value)return;i.focus();i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.blur()};
 const put=(q,at,v)=>q.evaluate(([at,v])=>{const i=document.querySelectorAll('.main textarea[data-k=why]')[at];i.focus();i.value=v+'가'.repeat(2500);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));i.blur();return i.value.length},[at,v]);
 for(let i=0;i<N&&Date.now()-t0<48000;i++){n++;await a.evaluate(clr,0);await b.evaluate(clr,1);await p.waitForTimeout(700);await K.fill(p);const va='A사유'+i+'가',vb='B사유'+i+'가';const w=await put(a,0,va);if(!i)console.log(w);if(W==='two')await put(b,1,vb);await p.waitForTimeout(700);
  if((await p.evaluate(()=>localStorage.getItem('sqe-kpi-v1'))).includes(va)){console.log('저장돼 버림');continue}
  await K.free(p);await m.evaluate(i=>{const d=MD.read(),r=d.rows[0];MD.rename(d,'mat',{category:r.category,name:r.name},{category:r.category,name:'바뀐이름'+i});MD.rename(d,'sup',r.supplier,'업체'+i);MD.write(d)},i);await p.waitForTimeout(W==='two'?2600:1700);
  const t=await p.evaluate(()=>localStorage.getItem('sqe-kpi-v1'));if(!t.includes(va)||W==='two'&&!t.includes(vb))lost.push([i,t.includes(va),t.includes(vb)]);if(!t.includes('업체'+i))lost.push([i,'이름']);}
 ok(n>2&&!lost.length,W+' '+n+'번 가운데 점수가 사라진 것 '+lost.length,lost)});
