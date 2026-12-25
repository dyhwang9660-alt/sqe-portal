// 합치기 무작위 시험. node m1.js 씨 [한 일 수] [늦추기ms]
// 두 이슈 탭(A·B)과 raw data 탭이 한 저장소를 쓰며, 이슈 등록·지우기, 이력 적기·고치기·지우기, 칸 고치기, 저장 막기·풀기, raw data 이름 바꾸기·합치기·줄 옮기기·지우기·넣기를 섞는다
const L=require('./lib.js');let sd=+(process.argv[2]||1);const sd0=sd,N=+(process.argv[3]||110),SLOW=+(process.argv[4]||0);
const rnd=n=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)%n},pick=l=>l[rnd(l.length)];
const E=process.env,SET=JSON.parse(JSON.stringify(L.SET));if(E.NOID){const d=JSON.parse(SET[L.K.rm]);d.issues.forEach(i=>i.history.forEach(h=>delete h.id));SET[L.K.rm]=JSON.stringify(d)}
L.run('m1 '+sd0+(SLOW?' 늦춤':'')+(E.NOID?' id 없는 이력':'')+(E.CALM?' 막지 않음':''),async({raw,get,tab,ok,same})=>{const P=[await tab(),await tab()],log=[],say=()=>log.slice(-14).join(' / ');let k=0,ep=1,merges=0,cnt={};
 if(SLOW)for(const p of P)await p.evaluate(n=>{const o=window.setTimeout;window.setTimeout=(f,t,...x)=>o(f,(t||0)>=100&&(t||0)<=200?n:t,...x)},SLOW);
 /* 모형. I[id] = { desc, place, gone(지운 때), delBy, by:{탭:마지막으로 손댄 때}, h:{이력 id:{ text, gone, delBy, by }}, f:{칸:{v, tabs}} } */
 const I={},d0={issues:await P[0].evaluate(()=>T.issues()),materials:(await P[0].evaluate(()=>T.st())).materials},mm=Object.fromEntries(d0.materials.map(m=>[m.id,m]));
 for(const i of d0.issues)I[i.id]={desc:i.description,place:[mm[i.materialId].category,mm[i.materialId].name,i.supplier,i.plant],by:{},h:Object.fromEntries(i.history.map(h=>[h.id,{text:h.text,by:{}}])),f:{}};
 const codes={},junk={};
 const map=fn=>{for(const id in I)I[id].place=fn(I[id].place)};
 /* 탭마다 프로세스가 달라 쓴 글이 다른 탭에 닿기까지 몇 ms가 걸린다. 그 사이에 겹쳐 쓰는 것은 localStorage의 한계라 여기서는 닿을 때까지 기다린다 */
 const land=async()=>{for(let i=0;i<60;i++){const l=await Promise.all([raw].concat(P).map(p=>p.evaluate(()=>['rm-issue-manager-v2','sqe-mat-v1'].map(k=>{const s=localStorage.getItem(k)||'';let h=0;for(let i=0;i<s.length;i++)h=h*31+s.charCodeAt(i)|0;return s.length+':'+h}).join())));if(l[0]===l[1]&&l[1]===l[2])return;await raw.waitForTimeout(3)}ok(false,'저장된 글이 탭마다 다름')};
 /* 막혔다가 저장된 뒤 1초는 화면이 한 번 더 견줘 보는 때라, 다른 탭의 지우기는 그 뒤에 한다(사람 손은 그보다 늦다) */
 const calm=async()=>{const w=Math.max(...await Promise.all(P.map(p=>p.evaluate(()=>T.late()))));if(w>0){await raw.waitForTimeout(w);await land()}};
 const settle=async()=>{await land();for(const p of P)await p.evaluate(()=>{window.__block=0});for(let r=0;r<3;r++)for(const p of P){await p.evaluate(()=>T.poke());await land()}await P[0].waitForTimeout((SLOW||150)+120);await calm();await raw.waitForTimeout(60);for(const p of P){await p.evaluate(()=>T.poke());await land()}
  const d=await get('rm'),m=await get('mat'),ms=Object.fromEntries(d.materials.map(m=>[m.id,m])),seenId={},ctx=' ['+ep+'] '+say();
  for(const i of d.issues){const g=I[i.id];if(seenId[i.id])ok(false,'이슈가 겹침 '+i.id+ctx);seenId[i.id]=1;if(!g){ok(false,'모르는 이슈 '+i.id+' '+i.description+ctx);continue}
   if(g.gone){const amb=g.gone===ep&&Object.keys(g.by).some(t=>t!==g.delBy&&g.by[t]===ep);if(!amb)ok(false,'지운 이슈가 되살아남 '+i.no+' '+i.description+ctx);delete g.gone;g.amb=1}
   const x=ms[i.materialId],pl=x?[x.category,x.name,i.supplier,i.plant]:null;if(!x)ok(false,'원자재 없는 이슈 '+i.no+ctx);
   else{if(JSON.stringify(pl)!==JSON.stringify(g.place)){if(!(g.amb||g.pl&&g.pl.ep===ep&&g.pl.A&&g.pl.B))ok(false,'원자재·협력사·공장이 다름 '+i.no+ctx,[pl,g.place]);g.place=pl}
    if(!m.rows.some(r=>r.category===pl[0]&&r.name===pl[1]&&r.supplier===pl[2]&&r.plant===pl[3]))ok(false,'raw data에 줄이 없음 '+i.no+ctx,pl)}
   const hs={},tx={};for(const h of i.history){if(hs[h.id]||h.text&&tx[h.text])ok(false,'이력이 겹침 '+i.no+' '+h.text+ctx);hs[h.id]=1;tx[h.text]=1;const y=g.h[h.id];
     if(!y){if(!g.amb)ok(false,'모르는 이력 '+i.no+' '+h.text+ctx);g.h[h.id]={text:h.text,by:{}};continue}
     if(y.gone){const amb=g.amb||y.gone===ep&&Object.keys(y.by).some(t=>t!==y.delBy&&y.by[t]===ep);if(!amb)ok(false,'지운 이력이 되살아남 '+i.no+' '+h.text+ctx);delete y.gone}
     if(y.text!==h.text){if(Object.keys(y.by).filter(t=>y.by[t]===ep).length<2&&!g.amb)ok(false,'이력 글이 다름 '+i.no+ctx,[h.text,y.text]);y.text=h.text}}
   for(const h in g.h)if(!hs[h]){if(!g.h[h].gone&&!g.amb)ok(false,'이력이 사라짐 '+i.no+' '+g.h[h].text+ctx);if(!g.h[h].gone){delete g.h[h]}else g.h[h].gone=-1}
   for(const f in g.f)if(i[f]!==g.f[f].v){if(Object.keys(g.f[f].by).length<2&&!g.amb)ok(false,'칸이 다름 '+i.no+'.'+f+ctx,[i[f],g.f[f].v]);g.f[f].v=i[f]}
   for(const f in g.f)g.f[f].by={};
   const s=i.history.filter(h=>h.status),e=s[s.length-1];if(e&&e.status!==i.status)ok(false,'상태가 마지막 상태 이력과 다름 '+i.no+ctx,[i.status,e.status]);if(s.length&&(i.status==='완료')!==!!i.closeDate)ok(false,'완료일 '+i.no+ctx,[i.status,i.closeDate]);
   s.forEach((h,n)=>{if(h.was&&n&&s[n-1].status!==h.was.status)ok(false,'이력의 앞 상태가 어긋남 '+i.no+ctx,s.map(h=>[h.text,h.status,h.was]))});delete g.amb;
   if('_code' in i)ok(false,'임시 칸이 남음 '+i.no+ctx)}
  for(const id in I)if(!I[id].gone&&!seenId[id]){ok(false,'이슈가 사라짐 '+I[id].desc+ctx,I[id]);I[id].gone=-1}else if(I[id].gone)I[id].gone=-1;
  const no=d.issues.map(i=>i.no);same(no.filter((x,i)=>no.indexOf(x)!==i||!x),[],'번호가 겹치지 않음'+(no.some((x,i)=>no.indexOf(x)!==i)?ctx:''));
  for(const c in codes)if(!m.rows.some(r=>r.itemCode===c)){const g=I[codes[c]];if(g&&!g.gone&&!g.nocode)ok(false,'품목코드가 사라짐 '+c+ctx,g.place)}
  const key=r=>[r.category,r.name,r.supplier,r.plant].join('|');for(const r of m.rows)if(junk[key(r)]&&!d.issues.some(i=>I[i.id]&&I[i.id].place.join('|')===key(r)))ok(false,'지운 줄이 쓰는 이슈 없이 다시 생김 '+key(r)+ctx);
  for(const x in junk)delete junk[x];
  const q=await Promise.all(P.map(p=>p.evaluate(()=>{const a=T.issues(),b=RM.normalize(JSON.parse(localStorage.getItem('rm-issue-manager-v2'))).issues,x=a.findIndex((v,i)=>JSON.stringify(v)!==JSON.stringify(b[i]));return a.length===b.length&&x<0?0:[a.length,b.length,a[x],b[x]]})));same(q,[0,0],'두 탭과 저장된 것이 같음'+ctx);ep++;log.length=0};
 const was={};for(let n=0;n<N;n++){if(process.env.DBG){const d=await get('rm'),M=await Promise.all(P.map(p=>p.evaluate(()=>[T.issues().map(i=>i.id),window.__block])));for(const id in I){const x=[d.issues.some(i=>i.id===id),M[0][0].includes(id),M[1][0].includes(id)].map(Number).join('');if(was[id]&&was[id]!==x&&!I[id].gone)console.log('   ~',I[id].desc,was[id]+'→'+x,'막기',M[0][1],M[1][1],log.slice(-2).join(' / '));was[id]=x}}
 await land();const t=rnd(2),p=P[t],tag='AB'[t],op=rnd(24);if(!rnd(3))await p.waitForTimeout(pick([20,60,180]));
  const mine=await p.evaluate(()=>T.issues()),live=mine.filter(i=>I[i.id]),iss=pick(live.slice(-6).concat(live.slice(0,3))),g=iss&&I[iss.id];let r;
  const did=x=>{cnt[x]=(cnt[x]||0)+1};
  if(op<3){if(E.CALM)continue;const b=rnd(3)?pick([1,2]):0;await p.evaluate(b=>{window.__block=b},b);log.push(tag+' 막기'+b)}
  else if(op<6){const m=await get('mat'),row=pick(m.rows.filter(r=>r.name&&r.supplier&&r.plant&&r.category)),fresh=!rnd(3),code=fresh?'C-'+(++k):'',q={cat:row.category,name:fresh?'새'+tag+(++k):row.name,sup:row.supplier,plant:row.plant},desc='이슈 '+tag+(++k);r=await p.evaluate(([q,d,c])=>T.reg(q,d,c),[q,desc,code]);if(!r.id){ok(false,'등록하지 못함 '+JSON.stringify(q),r);continue}
   I[r.id]={desc,place:[q.cat,q.name,q.sup,q.plant],by:{[tag]:ep},h:{},f:{}};if(code)codes[code]=r.id;delete junk[I[r.id].place.join('|')];did('등록');log.push(tag+' 등록 '+r.no+' '+desc+' '+q.name)}
  else if(op<8){if(!iss)continue;await calm();if(await p.evaluate(i=>T.del(i),iss.id)){g.gone=ep;g.delBy=tag;did('이슈 지우기');log.push(tag+' 이슈 지우기 '+iss.no+' '+iss.description)}}
  else if(op<11){if(!iss)continue;const x=tag+'기록'+(++k),s=pick(['','','완료','진행중']);r=await p.evaluate(a=>T.rec(...a),[iss.id,x,s,'2026-12-'+(10+rnd(14))]);if(r){g.h[r]={text:x,by:{}};g.by[tag]=ep;did('이력');log.push(tag+' 적기 '+iss.no+' '+x+s)}}
  else if(op<13){const h=iss&&pick(iss.history);if(!h||!h.text)continue;const x=h.text.split('~')[0]+'~'+tag+(++k),s=pick([undefined,undefined,'','완료','진행중']);if(await p.evaluate(a=>T.hedit(...a),[iss.id,h.id,x,s])){const y=g.h[h.id];if(y){y.text=x;y.by[tag]=ep}g.by[tag]=ep;did('이력 고치기');log.push(tag+' 고치기 '+iss.no+' '+x+(s||''))}}
  else if(op<14){const h=iss&&pick(iss.history);if(!h)continue;await calm();if(await p.evaluate(a=>T.hdel(...a),[iss.id,h.id])){const y=g.h[h.id];if(y){y.gone=ep;y.delBy=tag}g.by[tag]=ep;did('이력 지우기');log.push(tag+' 이력 지우기 '+iss.no+' '+h.text)}}
  else if(op<16){if(!iss)continue;const f=pick(['qty','lotNo']),v=tag+'값'+(++k);if(await p.evaluate(a=>T.fld(...a),[iss.id,f,v])){g.f[f]=g.f[f]||{by:{}};g.f[f].v=v;g.f[f].by[tag]=1;g.by[tag]=ep;did('칸');log.push(tag+' 칸 '+iss.no+f)}}
  else if(op<18){if(!iss)continue;const m=await get('mat'),row=pick(m.rows.filter(r=>r.name&&r.supplier&&r.plant&&r.category)),w=rnd(3),q=w===0?{supplier:rnd(2)?row.supplier:'업체'+(++k)}:w===1?{plant:row.plant}:{_cat:row.category,_matName:row.name},p0=mine.find(i=>i.id===iss.id);r=await p.evaluate(a=>T.edit(...a),[iss.id,q]);if(r!==true){if(r&&r.err)ok(false,'고치지 못함 '+JSON.stringify(q),r);continue}
   if(w===0)g.place[2]=q.supplier;else if(w===1)g.place[3]=q.plant;else{g.place[0]=row.category;g.place[1]=row.name}g.place=g.place.slice();g.pl=g.pl||{};if(g.pl.ep!==ep)g.pl={ep};g.pl[tag]=1;g.nocode=1;g.by[tag]=ep;delete junk[g.place.join('|')];did('원자재·업체 고치기');log.push(tag+' 전체 수정 '+iss.no+' '+JSON.stringify(q))}
  else if(op<23){const kind=pick(['sup','sup','mat','mat','row','row','del','del','del','plant','cat','add']),z=++k,merge=!rnd(2),sy=rnd(2);
   r=await raw.evaluate(([kind,z,merge,sy,s])=>{const d=MD.read(),full=d.rows.filter(r=>r.name&&r.supplier&&r.plant&&r.category),pk=(l,i)=>l[s[i]%l.length],r=pk(full,0),o=pk(full,1);let x=null;if(!r)return null;
     if(kind==='sup'){const a=r.supplier,b=merge?o.supplier:'업체'+z;if(a===b)return null;MD.rename(d,'sup',a,b);x=['sup',a,b]}
     else if(kind==='mat'){const a={category:r.category,name:r.name},b=merge?{category:o.category,name:o.name}:{category:r.category,name:'원자재'+z};if(a.name===b.name)return null;MD.rename(d,'mat',a,b);x=['mat',a,b]}
     else if(kind==='cat'){const a=r.category,b=merge?o.category:'종류'+z;if(a===b)return null;MD.rename(d,'cat',a,b);x=['cat',a,b]}
     else if(kind==='plant'){const a=r.plant,b=merge?o.plant:'공장'+z;if(a===b)return null;MD.rename(d,'plant',a,b);x=['plant',a,b]}
     else if(kind==='row'){const f=[r.category,r.name,r.supplier,r.plant],to=[{plant:o.plant},{supplier:'업체'+z},{name:'원자재'+z},{name:o.name,category:o.category}][s[2]%4];if(!MD.move(d,r,to))return null;x=['row',f,[r.category,r.name,r.supplier,r.plant]]}
     else if(kind==='del'){x=['del',[r.category,r.name,r.supplier,r.plant]];MD.remove(d,[r.id])}
     else{const n=MD.insert(d,{category:r.category,name:'원자재'+z,supplier:o.supplier,plant:o.plant});if(!n)return null;x=['add',[n.category,n.name,n.supplier,n.plant]]}
     MD.write(d);if(sy)MD.syncStored('rm');return x},[kind,z,merge,sy,[rnd(1e6),rnd(1e6),rnd(1e6)]]);
   if(!r)continue;did('raw '+r[0]);log.push('raw '+r[0]+' '+JSON.stringify(r.slice(1))+(sy?' 맞춤':''));const ix={sup:2,cat:0,plant:3}[r[0]];
   const mv=fn=>{map(fn);for(const x in junk){const y=fn(x.split('|')).join('|');if(y!==x){delete junk[x]}}};
   if(ix!==undefined)mv(q=>q.map((v,i)=>i===ix&&v===r[1]?r[2]:v));
   else if(r[0]==='mat')mv(q=>q[0]===r[1].category&&q[1]===r[1].name?[r[2].category,r[2].name,q[2],q[3]]:q);
   else if(r[0]==='row')mv(q=>q.join('|')===r[1].join('|')?r[2].slice():q);
   if(r[0]==='mat'||r[0]==='cat'||r[0]==='row'||r[0]==='del'||r[0]==='sup'||r[0]==='plant')for(const c in codes)I[codes[c]]&&(I[codes[c]].nocode=1);      /* 줄이 합쳐지거나 지워지면 코드는 그 줄을 따라간다 */
   if(r[0]==='del'){const u=(await get('rm')).issues.some(i=>I[i.id]&&I[i.id].place.join('|')===r[1].join('|'));if(!u&&!Object.values(I).some(g=>!g.gone&&g.place.join('|')===r[1].join('|')))junk[r[1].join('|')]=1}}
  else await settle()}
 await settle();const M=await Promise.all(P.map(p=>p.evaluate(()=>window.__m||0)));if(E.CALM)same(M,[0,0],'저장이 잘 되면 합치기가 돌지 않음');else ok(M[0]+M[1]>0,'합치기가 실제로 돌았음',M);console.log('  한 일',JSON.stringify(cnt),'합치기',JSON.stringify(M),'이슈',Object.values(I).filter(g=>!g.gone).length)},{len:500,set:SET});
