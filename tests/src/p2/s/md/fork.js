/* 서로 다르게 이름을 바꾼 백업을 되돌리기. node fork.js <md 파일> <씨앗> <횟수> */
const fs=require('fs'),vm=require('vm');const LS={};global.localStorage={getItem:k=>k in LS?LS[k]:null,setItem:(k,v)=>{LS[k]=String(v)},removeItem:k=>delete LS[k]};
const src=fs.readFileSync(__dirname+'/'+(process.argv[2]||'md_v7b.js'),'utf8'),v8=/function setMaker/.test(src);const load=()=>vm.runInThisContext('(function(){'+src+';return MD})()');let MD;
let s=+process.argv[3]||1,N=+process.argv[4]||1500;const rnd=n=>{s=(s*1103515245+12345)&0x7fffffff;return (s>>8)%n},pk=l=>l[rnd(l.length)];const J=o=>JSON.stringify(o);let n=0,bad=0;const cnt={};const ok=(c,t,x)=>{n++;if(!c){bad++;cnt[t]=(cnt[t]||0)+1;if(cnt[t]<3)console.log('FAIL',t,x||'')}};
const get=a=>JSON.parse(LS[MD.APPS[a]]),M=()=>JSON.parse(LS[MD.KEY]);const all=()=>{let i=0,c;do{const w=LS[MD.KEY];c=['rm','audit','kpi'].map(a=>MD.syncStored(a)).some(Boolean)||LS[MD.KEY]!==w;i++}while(c&&i<9);return i};
const SUP=['가사','나사','다사','라사','마사','바사'],MAT=[['용제','X'],['용제','Y'],['동박','Z'],['필러','W']],PL=['A','B','C'];
const base=()=>{for(const k in LS)delete LS[k];MD=load();const d=MD.fresh();d.lists={categories:['용제','동박','필러'],plants:PL.slice()};
 SUP.forEach((q,i)=>{const m=MAT[i%4];MD.insert(d,{category:m[0],name:m[1],supplier:q,plant:PL[i%3]});if(i%2)MD.insert(d,{category:m[0],name:m[1],supplier:q,plant:PL[(i+1)%3]})});MD.write(d);
 LS[MD.APPS.rm]=J({version:2,lists:{categories:['용제','동박','필러'],plants:PL.slice()},materials:[],issues:[]});LS[MD.APPS.audit]=J({version:1,lists:{categories:['용제']},suppliers:[],audits:[],plans:[],sheets:[]});LS[MD.APPS.kpi]=J({version:1,plants:[],vendors:[],rec:{}});all();
 const r=get('rm'),a=get('audit'),k=get('kpi');d.rows.forEach((x,i)=>{const m=r.materials.find(z=>z.name===x.name&&z.category===x.category);r.issues.push({id:'i'+i,materialId:m.id,supplier:x.supplier,plant:x.plant})});SUP.forEach((q,i)=>a.audits.push({id:'a'+i,supplierId:a.suppliers.find(z=>z.name===q).id,materials:[MAT[i%4][1]],date:'2026-10-01'}));k.rec['2026-10']={};k.vendors.forEach((v,i)=>k.rec['2026-10'][v.id]={rate:i+1});
 LS[MD.APPS.rm]=J(r);LS[MD.APPS.audit]=J(a);LS[MD.APPS.kpi]=J(k);all()};
const iss=()=>{const r=get('rm');return r.issues.map(i=>{const m=r.materials.find(z=>z.id===i.materialId)||{};return[i.id,m.category,m.name,i.supplier,i.plant].join('|')}).sort()};
const aud=()=>{const a=get('audit');return a.audits.map(x=>[x.id,(a.suppliers.find(z=>z.id===x.supplierId)||{}).name,x.materials.join()].join('|')).sort()};
const kpi=()=>{const k=get('kpi'),o=[];for(const m in k.rec)for(const v in k.rec[m]){const x=k.vendors.find(z=>z.id===v)||{};o.push([k.rec[m][v].rate,x.name,(k.plants.find(z=>z.id===x.plant)||{}).name].join('|'))}return o.sort()};
const rowsOf=d=>d.rows.map(MD.keyOf).sort().join('\n');
/* 하나의 일: [종류, 대상, 새 이름]. 새 이름은 다른 곳에 없는 이름(new)이거나 이미 있는 이름 */
let u=0;const op=(free,tag)=>{const t=pk(['sup','sup','mat','cat','plant']);const l=t==='sup'?SUP:t==='mat'?MAT:t==='cat'?['용제','동박','필러']:PL;const i=rnd(l.length);return{t,i,l,to:free||rnd(3)?tag+(++u):l[rnd(l.length)]}};
const run1=(d,o,cur)=>{if(o.t==='row'){const r=d.rows[o.i%d.rows.length];MD.move(d,r,{[pk(['name','supplier','plant'])]:o.to});return}if(o.t==='mk'){MD.setMaker(d,d.rows[o.i%d.rows.length],o.to);return}/* cur: 대상의 지금 이름 */if(o.t==='mat'){const f=cur.mat[o.i];const t=typeof o.to==='string'?{category:f.category,name:o.to}:{category:o.to[0],name:o.to[1]};if(MD.same(f.name,t.name)&&MD.same(f.category,t.category))return;MD.rename(d,'mat',f,t);cur.mat[o.i]=t}else{const f=cur[o.t][o.i];if(MD.same(f,o.to))return;MD.rename(d,o.t,f,o.to);cur[o.t][o.i]=o.to;if(o.t==='cat')cur.mat.forEach(m=>{if(MD.same(m.category,f))m.category=o.to})}};
const fresh=()=>({sup:SUP.slice(),cat:['용제','동박','필러'],plant:PL.slice(),mat:MAT.map(m=>({category:m[0],name:m[1]}))});
for(let z=0;z<N;z++){base();const free=z%2===0;const ld=J(M());const A=[],B=[];const used={};const na=1+rnd(3),nb=1+rnd(3);
 const mk=(arr,k,tag)=>{for(let i=0;i<k;i++){const o=!free&&rnd(3)===0?{t:v8&&rnd(2)?'mk':'row',i:rnd(9),to:rnd(2)?tag+(++u):pk(SUP)}:op(free,tag);const key=o.t+o.i;if(free){if(used[key]&&used[key]!==tag)continue;used[key]=tag}arr.push(o)}};mk(A,na,'cu');mk(B,nb,'ba');if(!A.length||!B.length)continue;
 /* 백업 쪽: 원자재 자료만 바뀜(다른 화면은 아직 맞추지 않음) */
 let d=JSON.parse(ld);{const c=fresh();B.forEach(o=>run1(d,o,c))}const bk=J(d);
 const ni=iss().length,ka=kpi().length;
 {const c=fresh();const e=MD.read();A.forEach(o=>run1(e,o,c));MD.write(e);all()}
 const before=[iss(),aud(),kpi()];
 MD.restore(JSON.parse(bk));const k=all();ok(k<9,'끝없이 맞춤',k);
 ok(iss().length===ni&&aud().length===6&&kpi().length===ka&&!iss().some(x=>/undefined/.test(x)),'기록 수',[A,B].map(l=>l.map(o=>[o.t,o.i,o.to])));
 const raw=M();ok(!raw.rows.some((r,i)=>raw.rows.some((q,j)=>j>i&&MD.keyOf(q)===MD.keyOf(r))),'같은 줄 둘');
 {const keys=new Set(raw.rows.map(MD.keyOf));ok(iss().every(x=>{const p=x.split('|');return keys.has(MD.keyOf({category:p[1],name:p[2],supplier:p[3],plant:p[4]}))}),'이슈의 줄이 없음')}
 if(free){/* 갈라진 백업은 백업한 그대로. 백업 쪽에서 바꾼 이름만 들어가고, 이슈·AUDIT·KPI가 그 줄을 따라가며, 확인 필요 줄이 생기지 않는다 */
  const c=fresh();B.forEach(o=>{const f=o.t==='mat'?c.mat[o.i]:c[o.t][o.i];if(o.t==='mat')c.mat[o.i]={category:f.category,name:o.to};else c[o.t][o.i]=o.to});c.mat.forEach((m,i)=>m.category=c.cat[['용제','동박','필러'].indexOf(MAT[i][0])]);
  const want=[];SUP.forEach((q,i)=>{const e=m=>want.push(MD.keyOf({category:c.mat[i%4].category,name:c.mat[i%4].name,supplier:c.sup[i],plant:c.plant[m]}));e(i%3);if(i%2)e((i+1)%3)});
  ok(want.sort().join('\n')===rowsOf(raw)&&!raw.rows.some(r=>r.chk),'줄이 다름',[J([A,B].map(l=>l.map(o=>[o.t,o.i,o.to]))),want.join(' '),rowsOf(raw).replace(/\n/g,' ')]);
  {const w=JSON.parse(bk).rows;ok(iss().every(x=>{const p=x.split('|'),r=w[+p[0].slice(1)];return MD.keyOf(r)===MD.keyOf({category:p[1],name:p[2],supplier:p[3],plant:p[4]})}),'이슈의 줄',iss().join(' '))}
  ok(aud().every((x,i)=>x===['a'+i,c.sup[i],c.mat[i%4].name].join('|')),'AUDIT 이름',[aud().join(' ')]);
  ok(kpi().every(x=>c.sup.some(q=>x.split('|')[1]===q)&&c.plant.includes(x.split('|')[2])),'KPI 이름',kpi().join(' '))}
 else{cnt.확인필요=(cnt.확인필요||0)+raw.rows.filter(r=>r.chk).length}
 /* 한 번 더 되돌려도 그대로 */const w=rowsOf(raw);const i1=iss().join();MD.restore(M());all();ok(rowsOf(M())===w&&iss().join()===i1,'다시 되돌리기')}
console.log(process.argv[2],n+'개, 실패 '+bad,J(cnt));process.exit(0);
