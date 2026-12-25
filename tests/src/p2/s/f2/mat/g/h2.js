/* 검토용: 컴퓨터 하나 = localStorage 하나. raw data 화면이 쓰는 MAT·MD를 그대로 부른다 */
const fs=require('fs'),J=JSON.stringify,X=exports;X.rw=[0,0];
const mk=X.mk=r=>r.maker||r.supplier||'';const src={};['V15','V14'].concat((process.env.MORE||'').split(',').filter(Boolean)).forEach(v=>src[v]=fs.readFileSync(__dirname+'/md_'+v+'.js','utf8')+'\n'+fs.readFileSync(__dirname+'/MAT_'+v+'.js','utf8'));
X.PC=class{constructor(ver,LS){this.ver=ver;this.LS=LS||{};const L=this.LS;this.boot()}
 boot(){const self=this;const st={getItem:k=>k in self.LS?self.LS[k]:null,setItem:(k,v)=>{self.LS[k]=String(v)},removeItem:k=>{delete self.LS[k]},get length(){return Object.keys(self.LS).length},key:i=>Object.keys(self.LS)[i]};
  const w={LP:0,LP2:0};w.parent=w;this.W=w;const o=new Function('localStorage','window','location',src[this.ver]+';return {MD:MD,MAT:MAT,RW:typeof RW==="undefined"?null:RW}')(st,w,{});this.MD=o.MD;this.MAT=o.MAT;this.RW=process.env.NORW?null:o.RW;return this}
 get(a){return JSON.parse(this.LS[a==='mat'?this.MD.KEY:this.MD.APPS[a]]||'null')}
 set(a,o){this.LS[a==='mat'?this.MD.KEY:this.MD.APPS[a]]=J(o)}
 all(){let i=0,c;do{const w=this.LS[this.MD.KEY];c=['rm','audit','kpi'].map(a=>this.MD.syncStored(a)).some(Boolean)||this.LS[this.MD.KEY]!==w;i++}while(c&&i<12);this.loops=i;return i}
 copy(ver){return new X.PC(ver||this.ver,Object.assign({},this.LS))}
 /* raw data 화면의 act() */
 act(fn){const d=this.MD.read(),was=J(d),un=[];if(this.RW)un.snap={was,t:this.MAT.texts()};this.MAT.begin(d,un);let r;try{r=fn(d,un)}catch(e){if(!e.say)throw e}if(J(d)===was)return null;this.MD.write(d);if(un.snap)un.snap.now=J(this.MD.read());this.all();un.r=r;return un}
 undo(un){if(this.RW&&un.snap){if(this.RW.rewind(un)){X.rw[0]++;this.all();return}X.rw[1]++}const d=this.MD.read(),n=d.n;un.slice().reverse().forEach(f=>f(d));this.MAT.nameFirst(d,n);this.MD.write(d);this.all()}
 backup(){return{sqe:'all',version:1,at:'2026-12-24 10:30',data:{mat:this.get('mat'),rm:this.get('rm'),audit:this.get('audit'),kpi:this.get('kpi')}}}
 /* 포털 BACK.put(D) 그대로 */
 put(D){const MD=this.MD,L=['mat','rm','audit','kpi'],cur=MD.read(),part=cur&&L.some(x=>D[x]==null&&this.LS[x==='mat'?MD.KEY:MD.APPS[x]]);D=JSON.parse(J(D));
  if(D.mat!=null){if(part){if(MD.fit){MD.restore(D.mat);L.forEach(x=>{if(x!=='mat'&&D[x])MD.fit(x,D[x],D.mat)})}else{if(MD.fork){const n=MD.fork(D.mat);L.forEach(x=>{const m=D[x]&&D[x].md;if(m&&m.id===D.mat.id&&m.n>n)m.n=n})}MD.restore(D.mat)}}else{if(cur&&cur.id===D.mat.id&&cur.n>(D.mat.n||0))D.mat.n=cur.n;this.set('mat',D.mat)}}
  L.forEach(x=>{if(x!=='mat'&&D[x]!=null)this.set(x,D[x])});this.boot();this.all()}
 /* raw data 화면의 복원. 되돌리기 함수를 준다 */
 rest(b){b=JSON.parse(J(b));const was=JSON.parse(J(this.MD.read()));const sn=this.RW&&{was:J(was),t:this.MAT.texts()};this.MD.restore(b);if(sn)sn.now=J(this.MD.read());this.all();const MD=this.MD;
  return ()=>{if(sn){if(this.RW.rewind({snap:sn})){X.rw[0]++;this.all();return}X.rw[1]++}const d=MD.read(),n0=d.n;if(MD.trail&&d.id===was.id){const o={n:d.n,log:d.log,rows:d.rows},w=JSON.parse(J(was));Object.keys(d).forEach(q=>delete d[q]);Object.keys(w).forEach(q=>d[q]=w[q]);d.n=o.n;d.log=o.log;MD.trail(d,o.rows,o.log.filter(e=>e.n>was.n),[],1);this.MAT.nameFirst(d,n0);MD.write(d);this.all();return}const n=d.id===was.id?d.n:0,k={};was.rows.forEach(r=>k[MD.keyOf(r)]=1);const x=d.rows.filter(r=>!k[MD.keyOf(r)]);Object.keys(d).forEach(q=>delete d[q]);const w=JSON.parse(J(was));Object.keys(w).forEach(q=>d[q]=w[q]);d.n=Math.max(d.n,n);MD.gone(d,x);this.MAT.nameFirst(d,n0);MD.write(d);this.all()}}
};
X.rng=s=>{let a=s>>>0;return n=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)%n}};
const PL=['A공장','B공장','C공장'],CT=['용제','동박','필러'];
/* 처음 자료: 업체 6곳, 원자재 6가지, 줄마다 꼬리표(memo) */
X.base=(ver,R)=>{const p=new X.PC(ver),MD=p.MD,d=MD.fresh();d.lists={categories:CT.slice(),plants:PL.slice()};let t=0;
 const M=[['용제','PGMEA'],['용제','NMP'],['동박','18um'],['동박','35um'],['필러','SF10'],['필러','SF20']];
 for(let s=0;s<6;s++){const k=1+R(2);for(let m=0;m<k;m++){const q=M[(s+m*2)%6],np=1+R(2);const mv=X.MKP&&!R(X.MKP)?(R(2)?'업체'+R(6):'제조'+R(4)):'';for(let i=0;i<np;i++)MD.insert(d,{maker:mv,category:q[0],name:q[1],supplier:'업체'+s,plant:PL[(s+i+m)%3],memo:'R'+(t++)})}}
 MD.write(d);p.set('rm',{version:2,lists:{categories:CT.slice(),plants:PL.slice()},materials:[],issues:[]});p.set('audit',{version:1,lists:{categories:CT.slice()},suppliers:[],audits:[],plans:[],sheets:[]});p.set('kpi',{version:1,plants:[],vendors:[],rec:{}});p.all();
 const D=p.get('mat');D.rows.forEach(r=>{if(R(4))X.rec(p,r,'0',R)});p.all();return p};
let u=0;X.reset=()=>{u=0};const mode2=p=>X.SUPMOVE;
/* 기록 더하기: 이슈·AUDIT·KPI. 꼬리표를 붙여 둔다 */
X.rec=(p,r,tag,R,what)=>{const id=tag+'_'+(u++),w=what===undefined?R(4):what;if(!r.name||!r.supplier||!r.plant)return;const all=p.get('mat').rows;
 if(w===0||w===3){const s=p.get('rm'),m=s.materials.find(x=>p.MD.same(x.name,r.name)&&p.MD.same(x.category,r.category));if(m){s.issues.push({id:'i'+id,materialId:m.id,supplier:r.supplier,plant:r.plant,T:[r.memo]});p.set('rm',s)}}
 if(w===1||w===3){const s=p.get('audit'),q=s.suppliers.find(x=>p.MD.same(x.name,mk(r)));if(q){s.audits.push({id:'a'+id,supplierId:q.id,materials:[r.name],date:'2026-10-01',T:all.filter(x=>p.MD.same(mk(x),mk(r))).map(x=>x.memo),TM:r.memo});p.set('audit',s)}}
 if(w===2||w===3){const s=p.get('kpi'),pl=s.plants.find(x=>p.MD.same(x.name,r.plant)),v=pl&&s.vendors.find(x=>x.plant===pl.id&&p.MD.same(x.name,mk(r))),m='2026-'+(R(3)+8);if(v){s.rec[m]=s.rec[m]||{};if(!s.rec[m][v.id]){s.rec[m][v.id]={rate:1,id:'k'+id,T:all.filter(x=>p.MD.same(mk(x),mk(r))&&p.MD.same(x.plant,r.plant)).map(x=>x.memo)};p.set('kpi',s)}}}
};
X.recs=p=>{const o={rm:{},audit:{},kpi:{}},r=p.get('rm'),a=p.get('audit'),k=p.get('kpi');
 r.issues.forEach(i=>{const m=r.materials.find(z=>z.id===i.materialId);o.rm[i.id]={T:i.T,k:m?[m.category,m.name,i.supplier,i.plant]:null}});
 a.audits.forEach(i=>{const s=a.suppliers.find(z=>z.id===i.supplierId);o.audit[i.id]={T:i.T,TM:i.TM,k:s?[s.name,i.materials.join()]:null}});
 Object.keys(k.rec).forEach(m=>Object.keys(k.rec[m]).forEach(v=>{const x=k.vendors.find(z=>z.id===v),pl=x&&k.plants.find(z=>z.id===x.plant);o.kpi[k.rec[m][v].id]={T:k.rec[m][v].T,k:x&&pl?[x.name,pl.name]:null}}));return o};
/* 살펴보기: 어긋난 것의 목록 */
X.check=p=>{const MD=p.MD,out=[],d=p.get('mat'),rc=X.recs(p),by={};if(p.loops>8)out.push(['끝없이',p.loops]);d.rows.forEach(r=>{(by[r.memo]=by[r.memo]||[]).push(r)});
 const keys={};d.rows.forEach(r=>{const k=MD.keyOf(r);if(keys[k])out.push(['같은 줄 둘',k]);keys[k]=1});
 const has=f=>d.rows.some(f),S=MD.same;
 for(const i in rc.rm){const x=rc.rm[i],k=x.k;if(!k){out.push(['이슈의 원자재가 없음',i]);continue}if(!keys[MD.keyOf({category:k[0],name:k[1],supplier:k[2],plant:k[3]})])out.push(['이슈의 줄이 raw에 없음',i,k.join('/')]);const t=x.T.map(m=>(by[m]||[])[0]).filter(Boolean);if(t.length&&!t.some(r=>MD.keyOf(r)===MD.keyOf({category:k[0],name:k[1],supplier:k[2],plant:k[3]})))out.push(['이슈가 다른 줄에',i,k.join('/'),'줄은',t.map(r=>[r.category,r.name,r.supplier,r.plant].join('/')).join()])}
 for(const i in rc.audit){const x=rc.audit[i],k=x.k;if(!k){out.push(['AUDIT의 업체가 없음',i]);continue}if(!has(r=>S(mk(r),k[0])&&S(r.name,k[1])))out.push(['AUDIT의 업체·원자재가 raw에 없음',i,k.join('/')]);const t=[].concat(...x.T.map(m=>by[m]||[]));if(t.length&&!t.some(r=>S(mk(r),k[0])))out.push(['AUDIT가 다른 업체에',i,k.join('/'),'줄은',t.map(mk).join()]);const n=(by[x.TM]||[])[0];if(n&&!S(n.name,k[1])&&!t.some(r=>S(r.name,k[1])))out.push(['AUDIT 원자재명이 다름',i,k.join('/'),n.name])}
 for(const i in rc.kpi){const x=rc.kpi[i],k=x.k;if(!k){out.push(['KPI의 업체가 없음',i]);continue}if(!has(r=>(S(mk(r),k[0])||S(r.supplier,k[0]))&&S(r.plant,k[1])))out.push(['KPI의 업체·공장이 raw에 없음',i,k.join('/')]);const t=[].concat(...x.T.map(m=>by[m]||[]));if(t.length&&!t.some(r=>(S(mk(r),k[0])||S(r.supplier,k[0]))&&S(r.plant,k[1])))out.push(['KPI가 다른 업체·공장에',i,k.join('/'),'줄은',t.map(r=>mk(r)+'/'+r.plant).join()])}
 {const g={};d.rows.forEach(r=>{if(!r.supplier)return;const q=[r.category,r.name,r.supplier].map(MD.norm).join('|');(g[q]=g[q]||new Set()).add(MD.norm(r.maker))});if(Object.values(g).some(x=>x.size>1))out.push(['제조사가 갈라짐'])}
 return out};
X.ids=p=>{const r=X.recs(p);return{rm:Object.keys(r.rm).sort().join(),audit:Object.keys(r.audit).sort().join(),kpi:Object.keys(r.kpi).sort().join()}};
/* 화면에서 할 수 있는 일 하나. mode: free 늘 새 이름 · reuse 비워진 이름을 다시 씀 · merge 있는 이름으로 합침도 */
X.op=(p,R,tag,mode,log)=>{const MD=p.MD,MAT=p.MAT,d=MD.read(),pk=l=>l[R(l.length)],t=pk(['sup','sup','mat','cat','plant','row','row','row','ins','del','undo','rec'].concat(X.MKP?['mk','mk','mk']:[])),nn=()=>tag+(++u);
 const L={sup:[...new Set(d.rows.map(r=>r.supplier).filter(Boolean))],plant:d.lists.plants.slice(),cat:d.lists.categories.slice(),mat:d.rows.filter(r=>r.name).map(r=>({category:r.category,name:r.name}))};
 if(t==='undo'){if(p.un&&!p.un.keep){log.push('되돌리기');p.undo(p.un);p.un=null}return}
 if(t==='mk'){const r=pk(d.rows);if(!r.supplier)return;const co=[...new Set([].concat(L.sup,d.rows.map(r=>r.maker).filter(Boolean)))],v=!R(4)?'':mode==='free'||R(2)?nn():pk(co),old=r.maker||'';if(MD.same(v||r.supplier,mk(r)))return;log.push('제조사 '+MD.keyOf(r)+' '+old+'→'+v);
   const un=p.act((d,un)=>{MAT.setMk(d,d.rows.find(q=>q.id===r.id),v,un)});if(un)p.un=un;return}
 if(t==='rec'){const r=pk(d.rows);log.push('기록 '+MD.keyOf(r));X.rec(p,r,tag,R);p.all();return}
 if(t==='ins'){const m=pk(L.mat),v={category:m.category,name:m.name,supplier:R(2)?pk(L.sup):nn(),plant:pk(L.plant),memo:'N'+nn()};log.push('넣기 '+J(v));p.un=p.act((d,un)=>MAT.add(d,v,un))||p.un;return}
 if(t==='del'){const r=pk(d.rows);if(MD.why(d,[r.id])[r.id])return;log.push('지우기 '+MD.keyOf(r));p.un=p.act((d,un)=>MAT.del(d,[r.id],un))||p.un;return}
 if(t==='row'){const r=pk(d.rows),k=pk(mode2(p)?['plant','plant','supplier','name']:['plant','plant','name']);let v=k==='plant'?pk(L.plant):k==='supplier'?(R(2)?pk(L.sup):nn()):(R(2)?pk(L.mat).name:nn());if(mode==='free'&&k!=='plant')v=nn();if(MD.same(r[k],v))return;const n=Object.assign({},r,{[k]:v});if(d.rows.some(x=>MD.keyOf(x)===MD.keyOf(n)))return;
  log.push('옮기기 '+MD.keyOf(r)+' '+k+'→'+v);const un=p.act((d,un)=>{const x=d.rows.find(q=>q.id===r.id);return MAT.moveTo(d,x,{[k]:v},un)});if(un)p.un=un;return}
 const a=pk(L[t]),nm=t==='mat'?a.name:a;let b;const freed=p.freed=p.freed||{sup:[],plant:[],cat:[],mat:[]};
 b=mode==='merge'&&!R(3)?pk(L[t]):mode!=='free'&&freed[t].length&&R(2)?pk(freed[t]):nn();if(t==='mat')b=typeof b==='string'?{category:a.category,name:b}:{category:R(2)?a.category:b.category,name:b.name};if(MAT.taken===undefined)throw 0;
 const same=t==='mat'?MD.same(a.name,b.name)&&MD.same(a.category,b.category):MD.same(a,b);if(same)return;
 if(MAT.taken(d,t,b)||t==='plant'&&L.plant.some(x=>MD.same(x,b))||t==='cat'&&L.cat.some(x=>MD.same(x,b))){if(mode!=='merge')return;if(t==='sup'&&MD.clash(a,b).length)return;log.push('합치기 '+t+' '+J(a)+'→'+J(b));p.act(d=>MD.rename(d,t,a,b));p.un=null}
 else{log.push('이름 '+t+' '+J(a)+'→'+J(b));const un=p.act((d,un)=>MAT.rename(d,t,a,b,un));if(un)p.un=un}
 freed[t].push(a)};
