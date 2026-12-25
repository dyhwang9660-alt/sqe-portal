/* 두 창: KPI에 적는 중(저장 전)에 다른 창에서 제조사를 고침. 적던 것이 이어받은 제조사에(가릴 수 없거나 겹치면 예전 이름에) 남는지. node mk2.js [낱낱이름] */
const K=require('./kk.js'),{ok}=K,only=process.argv[2];
const P=['A공장','B공장'];
/* 자료: x 옮길 회사, y 새 제조사. rec: {회사:{달:기록}} */
const mk=(rows,rec,extra)=>`(()=>{localStorage.clear();const S=(k,o)=>localStorage.setItem(k,JSON.stringify(o));
 S('sqe-mat-v1',{version:1,id:'t1',n:0,log:[],rows:${JSON.stringify(rows.map((r,i)=>({id:'r'+i,supplier:r[0],name:r[1],category:r[3]||'용제',plant:r[2],code:'',contact:'',itemCode:'',spec:'',memo:'',at:'2026-01-01'})))},lists:{categories:['용제','경화제'],plants:${JSON.stringify(P)}}});
 S('rm-issue-manager-v2',{version:2,uiVer:4,lists:{plants:${JSON.stringify(P)},categories:['용제']},materials:[],issues:[]});S('sqe-audit-v1',{version:1,resV:1,suppliers:[],audits:[],plans:[],sheets:[]});
 const V=${JSON.stringify([...new Set(rows.map(r=>r[0]+'|'+r[2]))])},rec=${JSON.stringify(rec)},R={};V.forEach((k,i)=>{const n=k.split('|')[0];Object.keys(rec[k]||rec[n]||{}).forEach(m=>{(R[m]=R[m]||{})['v'+i]=(rec[k]||rec[n])[m]})});
 S('sqe-kpi-v1',{version:1,own:true,plants:[{id:'p0',name:'A공장'},{id:'p1',name:'B공장'}],vendors:V.map((k,i)=>({id:'v'+i,name:k.split('|')[0],plant:k.split('|')[1]==='A공장'?'p0':'p1',cats:['용제'],from:'',to:''})),rec:R});
 ${extra||''}; })()`;
const all=`(()=>{for(let i=0;i<9;i++){const w=localStorage['sqe-mat-v1'];if(!['rm','audit','kpi'].map(a=>MD.syncStored(a)).some(Boolean)&&localStorage['sqe-mat-v1']===w)return}})()`;
const set=(n,s,m)=>`(()=>{const d=MD.read();MD.setMaker(d,d.rows.find(r=>r.name==='${n}'&&r.supplier==='${s}'),'${m}');MD.write(d)})()`;
/* [이름, 자료, 적을 업체, 달, 칸, 값, 다른 창에서 할 일, 봐야 할 것(q) ] */
const R1=(x)=>({rate:x}),C=[
 ['그대로 이름만 바뀜(새 제조사가 이 공장에 없음)',mk([['가나상사','원료1','A공장']],{'가나상사':{'2026-11':R1(1)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','새제조'),q=>q('새제조','2026-12').rate===7&&q('새제조','2026-11').rate===1&&!q('가나상사','2026-12')],
 ['기록이 옮겨 감(겹치는 달 없음)',mk([['가나상사','원료1','A공장'],['다라화학','원료2','A공장']],{'가나상사':{'2026-10':R1(1)},'다라화학':{'2026-09':R1(2)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학'),q=>q('다라화학','2026-12').rate===7&&q('다라화학','2026-10').rate===1&&q('다라화학','2026-09').rate===2&&!q('가나상사','2026-12')],
 ['저장된 기록이 없던 회사에 처음 적음 → 이어받은 제조사로',mk([['가나상사','원료1','A공장'],['다라화학','원료2','A공장']],{'다라화학':{'2026-09':R1(2)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학'),q=>q('다라화학','2026-12').rate===7&&!q('가나상사','2026-12')],
 ['저장된 기록이 없던 회사, 이어받을 제조사에 같은 달 기록 → 예전 이름에',mk([['가나상사','원료1','A공장'],['다라화학','원료2','A공장']],{'다라화학':{'2026-12':R1(2)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학'),(q,s)=>q('다라화학','2026-12').rate===2&&q('가나상사','2026-12').rate===7&&s.vendors.find(v=>v.name==='가나상사').nk===1],
 ['같은 달 기록이 양쪽에 → 옮기지 않으니 예전 이름에',mk([['가나상사','원료1','A공장'],['다라화학','원료2','A공장']],{'가나상사':{'2026-12':R1(1)},'다라화학':{'2026-12':R1(2)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학'),(q,s)=>q('다라화학','2026-12').rate===2&&q('가나상사','2026-12').rate===7&&s.vendors.find(v=>v.name==='가나상사').nk===1],
 ['가릴 수 없음(두 제조사로 갈림), 저장된 기록 없음 → 예전 이름에',mk([['가나상사','원료1','A공장'],['가나상사','원료3','A공장'],['다라화학','원료2','A공장']],{},set('원료3','가나상사','마바정밀')+';'+all),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학'),(q,s)=>q('가나상사','2026-12').rate===7&&!q('다라화학','2026-12')&&!q('마바정밀','2026-12')&&s.vendors.find(v=>v.name==='가나상사').nk===1],
 ['다른 원자재를 아직 직접 만듦 → 그대로',mk([['가나상사','원료1','A공장'],['가나상사','원료3','A공장'],['다라화학','원료2','A공장']],{'가나상사':{'2026-11':R1(1)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학'),(q,s)=>q('가나상사','2026-12').rate===7&&!q('다라화학','2026-12')&&!s.vendors.find(v=>v.name==='가나상사').nk],
 ['두 번 잇달아(가나→다라→마바)',mk([['가나상사','원료1','A공장'],['다라화학','원료2','B공장']],{'가나상사':{'2026-11':R1(1)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학')+';'+set('원료1','가나상사','마바정밀'),q=>q('마바정밀','2026-12').rate===7&&q('마바정밀','2026-11').rate===1],
 ['잇달아 다른 제조사로 옮겨 감(이미 적은 달을 고치는 중)',mk([['가나상사','원료1','A공장'],['다라화학','원료2','A공장'],['마바정밀','원료3','A공장']],{'가나상사':{'2026-12':R1(1)},'다라화학':{'2026-09':R1(2)},'마바정밀':{'2026-10':R1(3)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학')+';'+set('원료2','다라화학','마바정밀')+';'+set('원료1','가나상사','마바정밀'),(q,s)=>q('마바정밀','2026-12').rate===7&&q('마바정밀','2026-09').rate===2&&q('마바정밀','2026-10').rate===3&&s.vendors.length===1],
 ['제조사를 고친 뒤 그 제조사 이름까지 바꿈',mk([['가나상사','원료1','A공장'],['다라화학','원료2','A공장']],{'다라화학':{'2026-09':R1(2)}}),'가나상사','2026-12','rate','7',set('원료1','가나상사','다라화학')+";(()=>{const d=MD.read();MD.rename(d,'sup','다라화학','다라케미칼');MD.write(d)})()",q=>q('다라케미칼','2026-12').rate===7&&q('다라케미칼','2026-09').rate===2],
 ['되돌림(제조사를 비움): 제조사 쪽에 적던 것',mk([['가나상사','원료1','A공장'],['다라화학','원료2','B공장']],{'가나상사':{'2026-11':R1(1)}},set('원료1','가나상사','새제조')+';'+all),'새제조','2026-12','rate','7',set('원료1','가나상사',''),q=>q('가나상사','2026-12').rate===7&&q('가나상사','2026-11').rate===1],
];
K.go(async b=>{for(const [nm,seed,who,ym,k,v,act,chk] of C){if(only&&!nm.includes(only))continue;for(const mode of ['raw만','KPI까지']){const cx=await K.ctx(b,{site:process.env.SITE||'new'});const m=await cx.tab('pages/materials.html',300);await m.evaluate(seed);await m.goto('http://m.test/pages/materials.html');await m.waitForTimeout(500);
 const p=await cx.tab('pages/kpi.html#/score?ym='+ym+'&f=all',800);
 const typed=await p.evaluate(([who,k,v])=>{const r=[...document.querySelectorAll('tr[data-row]')].find(t=>t.querySelector('.nm button').textContent===who);if(!r)return'줄 없음 '+[...document.querySelectorAll('.nm button')].map(e=>e.textContent);const e=r.querySelector('[data-k='+k+']');e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));return KPI.st.rec},[who,k,v]);
 const before=await p.DB('kpi');await m.evaluate(act+(mode==='raw만'?'':';'+all));
 await p.waitForTimeout(1300);const s=await p.DB('kpi'),q=(n,ym)=>{const o=s.vendors.filter(x=>x.name===n&&x.plant==='p0');return o.length?((s.rec[ym]||{})[o[0].id]||0):0};
 const lone=Object.keys(s.rec).some(ym=>Object.keys(s.rec[ym]).some(id=>!s.vendors.some(v=>v.id===id))),dup=new Set(s.vendors.map(v=>v.name+v.plant)).size!==s.vendors.length,mem=await p.evaluate(()=>JSON.stringify(KPI.st.rec)===JSON.stringify(JSON.parse(localStorage[KPI.KEY]).rec));
 ok(chk(q,s)&&!lone&&!dup&&mem&&!JSON.stringify(before.rec).includes('"rate":7'),nm+' ['+mode+']',{who:s.vendors.map(v=>v.name+(v.nk?'(제외)':'')+'/'+v.plant),rec:Object.keys(s.rec).map(m=>m+':'+Object.keys(s.rec[m]).map(i=>(s.vendors.find(v=>v.id===i)||{name:'?'}).name+'='+s.rec[m][i].rate)),typeof:typeof typed==='string'?typed:undefined});
 ok(!cx.errs.length,'  오류 없음');await cx.close()}}});
