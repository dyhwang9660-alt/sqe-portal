// 저장이 잘 되는 평소에: KPI 두 창을 열어 두고 raw data에서 이름을 바꾼 직후(D ms) 한 창에서 KPI 비고를 적는다. 적은 것이 남는지. node race.js
const K=require('./k.js'),{ok}=K;
K.go('이름 바꾼 직후 KPI 입력',async cx=>{const s=await cx.seed();const A=await cx.tab('pages/kpi.html#/score',1200),B=await cx.tab('pages/kpi.html#/score',1200),m=await cx.tab('pages/materials.html#/list',600);const D=[0,60,120,180,250,350],lost=[];let nm='라온포일',n=0;
 for(let r=0;r<4;r++)for(const d of D){n++;const T='글'+n+'끝',to='라온포일'+n;await m.evaluate(([a,b])=>{const x=MD.read();MD.rename(x,'sup',a,b);MD.write(x)},[nm,to]);nm=to;await B.waitForTimeout(d);
  const v=await B.evaluate(T=>{const l=[...document.querySelectorAll('.main tr[data-v] [data-k="why"]')],e=l[0];const v=e.closest('tr').dataset.v;e.focus();e.value=T;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur();return v},T);
  await B.waitForTimeout(1300);const q=await s.evaluate(()=>localStorage.getItem('sqe-kpi-v1'));if(!q.includes(T))lost.push(T+'@'+d+'/화면 '+await B.evaluate(T=>JSON.stringify(KPI.st).includes(T),T));}
 ok(!lost.length,n+'번 가운데 사라진 것 '+lost.length,lost.join(' '))});
