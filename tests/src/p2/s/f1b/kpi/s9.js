/* 모양12: 390에서 '전체 항목' 표 제목 사이의 틈. 열 때부터 저장하지 못하는 자료도 포털에 알리는지 */
const K=require('./k.js'),{ok}=K;K.go(async cx=>{await cx.seed(K.seedx);
 let p=await cx.open('host?%23/config',1200),f=p.K();
 for(const w of [390,360]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(400);
 const g=await f.evaluate(()=>{const h=[...document.querySelectorAll('.ce-panel th,.ce-side th,.v-cfg th')].filter(e=>/^(이름|월별 평가|불량·지연 대응|엑셀)$/.test(e.textContent.trim()));const r=h.map(e=>{const n=document.createRange();n.selectNodeContents(e);const b=n.getBoundingClientRect();return[e.textContent.trim(),Math.round(b.left),Math.round(b.right),Math.round(b.height)]});return r});
 const gap=g.slice(1).map((x,i)=>x[1]-g[i][2]);ok(g.length>=4&&gap.every(x=>x>=10),w+' 제목 사이 틈 px',{gap,g})}
 await p.close();
 /* 열 때 맞춘 것이 저장되지 않음 */
 p=await cx.open('blank',200);await p.evaluate(()=>{const d=JSON.parse(localStorage['sqe-kpi-v1']);delete d.md;d.vendors.push({id:'zz1',name:'새로온업체'.repeat(60),plant:d.plants[0].id,cats:[],from:'2026-01',to:''});localStorage['sqe-kpi-v1']=JSON.stringify(d)});await K.fill(p);
 const q=await cx.open('host?%23/score',1500);f=q.K();const L=await q.evaluate(()=>window.L.map(x=>x.sqe+(x.on===undefined?'':':'+x.on)));const t=await f.evaluate(()=>document.querySelector('#notice').textContent);console.log('     포털이 들은 말',L.join(' '),'| 띠:',t.slice(0,30));
 ok(L.includes('unsaved:true')===/저장하지 못한/.test(t),'열 때부터 저장하지 못하면 띠와 포털 알림이 같음');
},{vp:{width:390,height:844}});
