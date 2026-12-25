/* 네 저장소를 흉내 낸다. 판: new(3ee5f76) prev(257604c) site */
const fs=require('fs'),J=JSON.stringify,P=JSON.parse,X=exports;X.J=J;X.P=P;X.rw=[0,0];
const src={};fs.readdirSync(__dirname).filter(f=>/^core_/.test(f)).map(f=>f.slice(5,-3)).forEach(v=>src[v]=fs.readFileSync(__dirname+'/core_'+v+'.js','utf8'));
const comp={};
X.PC=class{constructor(ver,LS){this.ver=ver;this.LS=LS||{};this.boot()}
 boot(){const self=this;const st={getItem:k=>k in self.LS?self.LS[k]:null,setItem:(k,v)=>{self.LS[k]=String(v)},removeItem:k=>{delete self.LS[k]},get length(){return Object.keys(self.LS).length},key:i=>Object.keys(self.LS)[i]};
  const w={};w.parent=w;comp[this.ver]=comp[this.ver]||new Function('localStorage','window','location','XL',src[this.ver]+';return {MD:MD,MAT:MAT,IMP:IMP,RW:RW}');const o=comp[this.ver](st,w,{},{ID:'고유번호'});Object.assign(this,o);const rd=o.MD.read,wr=this;const d=rd();if(d)o.MAT.fixCfg(d);return this}
 rd(){const d=this.MD.read();if(d&&!d.cfg)this.MAT.fixCfg(d);return d}
 get(a){return P(this.LS[a==='mat'?this.MD.KEY:this.MD.APPS[a]]||'null')}
 set(a,o){this.LS[a==='mat'?this.MD.KEY:this.MD.APPS[a]]=J(o)}
 all(){let i=0,c;do{const w=this.LS[this.MD.KEY];c=['rm','audit','kpi'].map(a=>this.MD.syncStored(a)).some(Boolean)||this.LS[this.MD.KEY]!==w;i++}while(c&&i<12);this.loops=i;return i}
 copy(ver){return new X.PC(ver||this.ver,Object.assign({},this.LS))}
 act(fn,lag){const d=this.rd(),was=J(d),un=[];if(this.RW)un.snap={was,t:this.MAT.texts()};this.MAT.begin(d,un);let r;try{r=fn(d,un)}catch(e){if(!e.say)throw e;const w=P(was);Object.keys(d).forEach(k=>delete d[k]);Object.assign(d,w);return null}if(J(d)===was)return null;this.MD.write(d);if(un.snap)un.snap.now=J(this.MD.read());if(!lag)this.all();un.r=r;return un}
 undo(un){if(un.cfg){const d=this.rd();this.MD.rename(d,un.cfg[0],un.cfg[2],un.cfg[1]);this.MD.write(d);this.all();this.how='구성';return}if(this.RW&&un.snap){const z=this.RW.rewind(un);if(z===true){X.rw[0]++;this.how='rewind';this.all();return}X.rw[1]++}this.how='하나씩';const d=this.rd(),n=d.n;un.slice().reverse().forEach(f=>f(d));this.MAT.nameFirst(d,n);this.MD.write(d);this.all()}
 backup(){return P(J({sqe:'all',version:1,at:'2026-12-24 10:30',data:{mat:this.get('mat'),rm:this.get('rm'),audit:this.get('audit'),kpi:this.get('kpi')}}))}
 put(D){const MD=this.MD,L=['mat','rm','audit','kpi'],cur=MD.read(),part=cur&&L.some(x=>D[x]==null&&this.LS[x==='mat'?MD.KEY:MD.APPS[x]]);D=P(J(D));
  if(D.mat!=null){if(part){MD.restore(D.mat);if(MD.fit)L.forEach(x=>{if(x!=='mat'&&D[x])MD.fit(x,D[x],D.mat)});else if(MD.fork){const n=MD.fork(D.mat);L.forEach(x=>{const m=D[x]&&D[x].md;if(m&&m.id===D.mat.id&&m.n>n)m.n=n})}}else{if(cur&&cur.id===D.mat.id&&cur.n>(D.mat.n||0))D.mat.n=cur.n;this.set('mat',D.mat)}}
  L.forEach(x=>{if(x!=='mat'&&D[x]!=null)this.set(x,D[x])});this.boot();this.all()}
 solo(k,D){const s=P(J(D[k]));if(this.MD.fit)this.MD.fit(k,s,P(J(D.mat)));this.set(k,s);this.boot();this.all()}
 rest(b){b=P(J(b));const was=P(J(this.MD.read()));const sn=this.RW&&{was:J(was),t:this.MAT.texts()};this.MD.restore(b);if(sn)sn.now=J(this.MD.read());this.all();const MD=this.MD;
  return ()=>{if(sn){if(this.RW.rewind({snap:sn})===true){X.rw[0]++;this.how='rewind';this.all();return}X.rw[1]++}this.how='하나씩';const d=MD.read(),n0=d.n;if(MD.trail&&d.id===was.id){const o={n:d.n,log:d.log,rows:d.rows},w=P(J(was));Object.keys(d).forEach(q=>delete d[q]);Object.keys(w).forEach(q=>d[q]=w[q]);d.n=o.n;d.log=o.log;MD.trail(d,o.rows,o.log.filter(e=>e.n>was.n),[],1);this.MAT.nameFirst(d,n0);MD.write(d);this.all();return}
   const n=d.id===was.id?d.n:0,k={};was.rows.forEach(r=>k[MD.keyOf(r)]=1);const x=d.rows.filter(r=>!k[MD.keyOf(r)]);Object.keys(d).forEach(q=>delete d[q]);const w=P(J(was));Object.keys(w).forEach(q=>d[q]=w[q]);d.n=Math.max(d.n,n);MD.gone(d,x);this.MAT.nameFirst(d,n0);MD.write(d);this.all()}}
 imp(ch){/* 엑셀: ch [[id,{바꿀 값}]] */const d=this.rd(),by={};d.rows.forEach(r=>by[r.id]=r);const T=[['고유번호','원자재 종류','원자재명','업체','공장']];ch.forEach(([id,to])=>{const r=by[id];T.push([id].concat(['category','name','supplier','plant'].map(k=>to[k]===undefined?r[k]:to[k])))});
  const sh=this.IMP.parseText(T.map(r=>r.join('\t')).join('\n')),cols=this.IMP.columns(sh,0,{}),opt={upd:true,plant0:'',cat0:''};['','category','name','supplier','plant'].forEach((f,i)=>{if(i)cols[i].f=f;else cols[0].f='_id'});cols.own=true;const c=this.IMP.collect(d,sh,0,cols,opt),p=this.IMP.plan(d,c,opt);return{p,opt,go:(lag)=>this.act((d,un)=>this.IMP.apply(d,p,opt,un),lag)}}
};
X.rng=s=>{let a=s>>>0;return n=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)%n}};
let u=0;X.reset=()=>{u=0};
X.empty=(p,cats,plants)=>{const d=p.MD.fresh();p.MAT.fixCfg(d);d.lists={categories:cats.slice(),plants:plants.slice()};return d};
X.zero=p=>{p.set('rm',{version:2,lists:{categories:[],plants:[]},materials:[],issues:[]});p.set('audit',{version:1,lists:{categories:[]},suppliers:[],audits:[],plans:[],sheets:[]});p.set('kpi',{version:1,plants:[],vendors:[],rec:{}})};
const PL=['A공장','B공장','C공장','D공장'],CT=['용제','동박','필러'],MT=[['용제','m1'],['용제','m2'],['동박','m1'],['동박','m3'],['필러','m4']];X.PL=PL;X.MT=MT;
/* 처음 자료: 공장이 빈 줄, 같은 이름·다른 종류를 섞는다 */
X.base=(ver,R,o={})=>{const p=new X.PC(ver),MD=p.MD,d=X.empty(p,CT,PL),pk=l=>l[R(l.length)];let t=0;const n=5+R(5),S=['가나','다라','마바','사아'].slice(0,2+R(3));
 for(let i=0;i<n;i++){const m=pk(MT);if(MD.insert(d,{category:m[0],name:m[1],supplier:pk(S),plant:R(o.nb||4)?pk(PL.slice(0,3)):'',memo:'R'+t}))t++}
 MD.write(d);X.zero(p);p.all();
 for(let i=0;i<7;i++)X.rec(p,pk(p.get('mat').rows),'0',R);p.all();X.note(p);p.all();return p};
/* 기록 더하기 */
X.rec=(p,r,tag,R)=>{const id=tag+'_'+(u++),w=R(4),S=p.MD.same;if(!r.name||!r.supplier)return;const all=p.get('mat').rows;
 if(w===0||w===3){const s=p.get('rm'),m=s.materials.find(x=>S(x.name,r.name)&&S(x.category,r.category));if(m){const pl=R(5)?r.plant:'';s.issues.push({id:'i'+id,materialId:m.id,supplier:r.supplier,plant:pl,T:all.filter(x=>S(x.name,r.name)&&S(x.category,r.category)&&S(x.supplier,r.supplier)&&(!pl||S(x.plant,pl))).map(x=>x.memo).filter(Boolean),BL:pl?0:1});p.set('rm',s)}}
 if(w===1||w===3){const s=p.get('audit'),q=s.suppliers.find(x=>S(x.name,r.supplier));if(q){s.audits.push({id:'a'+id,supplierId:q.id,materials:[r.name],date:'2026-10-01',T:all.filter(x=>S(x.supplier,r.supplier)).map(x=>x.memo).filter(Boolean),TM:all.filter(x=>S(x.supplier,r.supplier)&&S(x.name,r.name)).map(x=>x.memo).filter(Boolean)});p.set('audit',s)}}
 if((w===2||w===3)&&r.plant){const s=p.get('kpi'),pl=s.plants.find(x=>S(x.name,r.plant)),v=pl&&s.vendors.find(x=>x.plant===pl.id&&S(x.name,r.supplier)),m='2026-'+['08','09','10','11'][R(4)];if(v){s.rec[m]=s.rec[m]||{};if(!s.rec[m][v.id]){s.rec[m][v.id]={rate:1,id:'k'+id,m:m,T:all.filter(x=>S(x.supplier,r.supplier)&&S(x.plant,r.plant)).map(x=>x.memo).filter(Boolean)};p.set('kpi',s)}}}
};
/* 메모·즐겨찾기·평가 기간 */
X.note=p=>{const s=p.MD.same,rows=p.get('mat').rows,rm=p.get('rm'),au=p.get('audit'),kp=p.get('kpi');let n=0;const N={rm:[],audit:[],kpi:[]};
 rm.materials.forEach(m=>{m.memo='메모M'+(n++)+'.';N.rm.push({v:m.memo,T:rows.filter(r=>s(r.name,m.name)&&s(r.category,m.category)).map(r=>r.memo)})});
 au.suppliers.forEach(m=>{m.memo='메모S'+(n++)+'.';if(n%2)m.fav=n;N.audit.push({v:m.memo,f:m.fav,T:rows.filter(r=>s(r.supplier,m.name)).map(r=>r.memo)})});
 kp.vendors.forEach(v=>{const pl=kp.plants.find(x=>x.id===v.plant);v.from='20'+String(10+(n++))+'-01';N.kpi.push({v:v.from,T:rows.filter(r=>s(r.supplier,v.name)&&s(r.plant,pl.name)).map(r=>r.memo)})});p.N=N;p.set('rm',rm);p.set('audit',au);p.set('kpi',kp)};
X.recs=p=>{const o={rm:{},audit:{},kpi:{}},r=p.get('rm'),a=p.get('audit'),k=p.get('kpi');
 r.issues.forEach(i=>{const m=r.materials.find(z=>z.id===i.materialId);o.rm[i.id]={T:i.T,k:m?[m.category,m.name,i.supplier===p.MD.NOSUP?'':i.supplier,i.plant]:null}});
 a.audits.forEach(i=>{const s=a.suppliers.find(z=>z.id===i.supplierId);o.audit[i.id]={T:i.T,TM:i.TM,k:s?[s.name,i.materials.join()]:null}});
 Object.keys(k.rec).forEach(m=>Object.keys(k.rec[m]).forEach(v=>{const x=k.vendors.find(z=>z.id===v),pl=x&&k.plants.find(z=>z.id===x.plant);o.kpi[k.rec[m][v].id]={T:k.rec[m][v].T,m,m0:k.rec[m][v].m,k:x&&pl?[x.name,pl.name]:null}}));return o};
X.ids=p=>{const r=X.recs(p);return{rm:Object.keys(r.rm).sort().join(),audit:Object.keys(r.audit).sort().join(),kpi:Object.keys(r.kpi).sort().join()}};
/* 어긋난 것 */
X.check=(p,ids)=>{const MD=p.MD,S=MD.same,out=[],d=p.get('mat'),rc=X.recs(p),by={};if(p.loops>8)out.push(['끝없이',p.loops]);d.rows.forEach(r=>{if(r.memo)(by[r.memo]=by[r.memo]||[]).push(r)});
 const keys={};d.rows.forEach(r=>{const k=MD.keyOf(r);if(keys[k])out.push(['같은 줄 둘',k]);keys[k]=1});const sh=r=>[r.category,r.name,r.supplier,r.plant].join('/');
 const rowsOf=T=>[].concat(...(T||[]).map(m=>by[m]||[]));
 for(const i in rc.rm){const x=rc.rm[i],k=x.k;if(!k){out.push(['이슈의 원자재가 없음',i]);continue}const near=r=>S(r.category,k[0])&&S(r.name,k[1])&&S(r.supplier,k[2]);if(!d.rows.some(r=>near(r)&&(!k[3]||S(r.plant,k[3]))))out.push(['이슈의 줄이 raw에 없음',i,k.join('/')]);const t=rowsOf(x.T);if(t.length&&!t.some(r=>near(r)&&(!k[3]||!r.plant||S(r.plant,k[3]))))out.push(['이슈가 다른 줄에'+(k[3]?'':'(공장 빈 이슈)'),i,k.join('/'),'줄은',t.map(sh).join()])}
 for(const i in rc.audit){const x=rc.audit[i],k=x.k;if(!k){out.push(['AUDIT의 업체가 없음',i]);continue}if(!d.rows.some(r=>S(r.supplier,k[0])&&S(r.name,k[1])))out.push(['AUDIT의 업체·원자재가 raw에 없음',i,k.join('/')]);const t=rowsOf(x.T);if(t.length&&!t.some(r=>S(r.supplier,k[0])))out.push(['AUDIT가 다른 업체에',i,k.join('/'),'줄은',t.map(r=>r.supplier).join()]);const n=rowsOf(x.TM).filter(r=>S(r.supplier,k[0]));if(n.length&&!n.some(r=>S(r.name,k[1])))out.push(['AUDIT 원자재명이 다름',i,k.join('/'),n.map(sh).join()])}
 for(const i in rc.kpi){const x=rc.kpi[i],k=x.k;if(!k){out.push(['KPI의 업체가 없음',i]);continue}if(x.m!==x.m0)out.push(['KPI 달이 바뀜',i]);if(!d.rows.some(r=>S(r.supplier,k[0])&&S(r.plant,k[1])))out.push(['KPI의 업체·공장이 raw에 없음',i,k.join('/')]);const t=rowsOf(x.T);if(t.length&&!t.some(r=>S(r.supplier,k[0])&&(S(r.plant,k[1])||!r.plant)))out.push(['KPI가 다른 업체·공장에',i,k.join('/'),'줄은',t.map(sh).join()])}
 if(/~[a-z0-9]{8}/.test(J([d.rows,d.lists,p.get('kpi').plants,p.get('kpi').vendors,p.get('rm').materials,p.get('audit').suppliers])))out.push(['임시 이름이 남음']);
 return out};
/* 메모·즐겨찾기·기간이 없어졌는지·남의 것이 되었는지 */
X.notes=(p,N)=>{const out=[],MD=p.MD,rows=p.get('mat').rows,rm=p.get('rm'),au=p.get('audit'),kp=p.get('kpi'),s=MD.same,t=l=>rows.filter(r=>r.memo&&l.includes(r.memo)),sh=r=>[r.category,r.name,r.supplier,r.plant].join('/');
 N.rm.forEach(e=>{const l=t(e.T),h=rm.materials.filter(m=>(m.memo||'').includes(e.v));if(l.length&&!h.length)out.push(['원자재 메모가 없어짐',e.v,l.map(sh).join()]);else if(l.length&&!h.some(m=>l.some(r=>s(m.name,r.name)&&s(m.category,r.category))))out.push(['원자재 메모가 남의 것에',e.v,h.map(m=>m.category+'/'+m.name).join(),'줄은',l.map(sh).join()])});
 N.audit.forEach(e=>{const l=t(e.T),h=au.suppliers.filter(m=>(m.memo||'').includes(e.v));if(l.length&&!h.length)out.push(['업체 메모가 없어짐',e.v,l.map(sh).join()]);else if(l.length&&!h.some(m=>l.some(r=>s(m.name,r.supplier))))out.push(['업체 메모가 남의 것에',e.v,h.map(m=>m.name).join(),'줄은',l.map(sh).join()])});
 N.kpi.forEach(e=>{const l=t(e.T),pn={};kp.plants.forEach(q=>pn[q.id]=q.name);const h=kp.vendors.filter(v=>v.from===e.v);if(l.length&&!h.length)out.push(['평가 기간이 없어짐',e.v,l.map(sh).join()]);else if(l.length&&!h.some(v=>l.some(r=>s(v.name,r.supplier)&&(s(pn[v.plant],r.plant)))))out.push(['평가 기간이 남의 것에',e.v,h.map(v=>v.name+'/'+pn[v.plant]).join(),'줄은',l.map(sh).join()])});return out};
/* 견줄 글: 보이는 것 모두(번호·보관함은 빼고) */
X.sig=p=>{const d=p.get('mat'),rm=p.get('rm'),au=p.get('audit'),kp=p.get('kpi'),pn={};kp.plants.forEach(q=>pn[q.id]=q.name);const L=l=>l.slice().sort();
 return{raw:L(d.rows.map(r=>[r.category,r.name,r.supplier,r.plant,r.memo,r.chk||'',r.nk||'',r.off||'',r.itemCode,r.code].join('/'))).join(' | '),rec:J(Object.fromEntries(Object.entries(X.recs(p)).map(([k,o])=>[k,Object.keys(o).sort().map(i=>i+':'+(o[i].k||[]).join('/'))]))),
  memo:L(rm.materials.map(m=>m.category+'/'+m.name+'='+(m.memo||''))).concat(L(au.suppliers.map(m=>m.name+'='+(m.memo||'')+(m.fav||'')))).join(' | '),per:L(kp.vendors.map(v=>v.name+'/'+pn[v.plant]+'='+(v.from||'')+'~'+(v.to||''))).join(' | '),lists:J([L(d.lists.categories),L(d.lists.plants)])}};
X.show=(p,t)=>{const m=p.get('mat'),s=X.sig(p);console.log('-- '+(t||'')+' n='+m.n+'\n   raw  '+s.raw+'\n   기록 '+s.rec+'\n   메모 '+s.memo+'\n   기간 '+s.per)};
/* 손으로 만든 자료: rows [종류,이름,업체,공장] */
X.mk=(ver,rows,o={})=>{const p=new X.PC(ver),d=X.empty(p,o.cats||CT,o.plants||PL);rows.forEach((r,i)=>p.MD.insert(d,Object.assign({category:r[0],name:r[1],supplier:r[2],plant:r[3],memo:'R'+i},r[4]||{})));p.MD.write(d);X.zero(p);p.all();return p};
X.issue=(p,cat,name,sup,plant,id)=>{const s=p.get('rm'),m=s.materials.find(x=>p.MD.same(x.name,name)&&p.MD.same(x.category,cat));s.issues.push({id:id||'i'+(++u),materialId:m.id,supplier:sup,plant});p.set('rm',s);p.all()};
X.audit=(p,sup,mats,id)=>{const s=p.get('audit'),q=s.suppliers.find(x=>p.MD.same(x.name,sup));s.audits.push({id:id||'a'+(++u),supplierId:q.id,materials:mats,date:'2026-10-01'});p.set('audit',s);p.all()};
X.kpi=(p,sup,plant,m,id)=>{const s=p.get('kpi'),pl=s.plants.find(x=>p.MD.same(x.name,plant)),v=s.vendors.find(x=>x.plant===pl.id&&p.MD.same(x.name,sup));s.rec[m]=s.rec[m]||{};s.rec[m][v.id]={rate:1,id:id||'k'+(++u),m};p.set('kpi',s);p.all()};
X.row=(p,m)=>p.get('mat').rows.find(r=>r.memo===m);
/* 화면에서 할 수 있는 일 하나 */
X.op=(p,R,tag,o,log)=>{const MD=p.MD,MAT=p.MAT,d=p.rd(),pk=l=>l[R(l.length)],nn=()=>tag+(++u),kinds=o.kinds||['sup','mat','cat','plant','row','row','row','row2','ins','ins','del','del','assign','name','imp','undo','rec'],t=pk(kinds),lag=o.lag;
 const done=(l,un)=>{if(un){log.push(l);p.un=un}else log.push(l+' (안 됨)')};const sh=r=>[r.category,r.name,r.supplier,r.plant||'(빈)'].join('/');
 const names={supplier:[...new Set(d.rows.map(r=>r.supplier).filter(Boolean))],plant:d.lists.plants.slice(),category:d.lists.categories.slice(),name:[...new Set(d.rows.map(r=>r.name).filter(Boolean))]};
 if(!d.rows.length)return;
 if(t==='undo'){if(p.un){log.push('되돌리기');p.undo(p.un);log[log.length-1]+='('+p.how+')';p.un=null}return}
 if(t==='rec'){const r=pk(d.rows);log.push('기록 '+sh(r));X.rec(p,r,tag,R);p.all();return}
 if(t==='ins'){const m=pk(MT),v={category:m[0],name:R(4)?m[1]:nn(),supplier:R(3)?pk(names.supplier):nn(),plant:R(4)?pk(names.plant):'',memo:'N'+nn()};done('넣기 '+sh(v),p.act((d,un)=>MAT.add(d,Object.assign({},v),un),lag));return}
 if(t==='del'){const l=R(3)?[pk(d.rows)]:(s=>d.rows.filter(r=>r.supplier===s))(pk(names.supplier));const w=MD.why(d,l.map(r=>r.id)),ok=l.filter(r=>!w[r.id]);if(!ok.length)return;done('지우기 '+ok.map(sh).join(' , '),p.act((d,un)=>MAT.del(d,ok.map(r=>r.id),un),lag));return}
 if(t==='row'||t==='row2'){const r=pk(d.rows),ks=t==='row'?[pk(['plant','plant','plant','name','supplier','category'])]:[pk(['plant','name']),pk(['supplier','category'])],to={};ks.forEach(k=>{to[k]=R(5)?pk(names[k]):nn()});if(!r.name&&to.name===undefined&&t==='row2')return;if(ks.every(k=>MD.same(to[k],r[k])))return;done('옮기기 '+sh(r)+' '+J(to),p.act((d,un)=>MAT.moveTo(d,MAT.byId(d,r.id),to,un),lag));return}
 if(t==='assign'){const r=pk(d.rows),k=MAT.k3(r),ids=d.rows.filter(x=>MAT.k3(x)===k).map(x=>x.id),pl=names.plant.filter(()=>R(2)),mode=pk(['add','set','fill']);if(!pl.length)return;done('공장 지정 '+sh(r)+' '+mode+' '+pl,p.act((d,un)=>MAT.assign(d,[[ids,pl.slice()]],mode,un),lag));return}
 if(t==='name'){const r=d.rows.find(x=>!x.name);if(!r)return;const m=pk(MT);done('이름 정하기 '+sh(r)+' '+m,p.act((d,un)=>MAT.setName(d,[r.id],{category:m[0],name:m[1]},un),lag));return}
 if(t==='imp'){const l=d.rows.filter(()=>!R(3));if(!l.length)return;let ch;const k=pk(['plant','plant','name','supplier']);if(R(2)){ch=l.map((r,i)=>[r.id,{[k]:l[(i+1)%l.length][k]||r[k]}])}else ch=l.map(r=>[r.id,{[k]:R(4)?pk(names[k]):nn()}]);let q;q=p.imp(ch);done('엑셀 '+ch.map(([i,c])=>sh(d.rows.find(r=>r.id===i))+'→'+J(c)).join(' ; '),q.go(lag));return}
 const key={sup:'supplier',plant:'plant',cat:'category'}[t];let a,b;if(t==='mat'){const r=pk(d.rows.filter(r=>r.name));if(!r)return;a={category:r.category,name:r.name};b=R(o.merge||3)?{category:R(3)?a.category:pk(names.category),name:nn()}:(m=>({category:m[0],name:m[1]}))(pk(MT))}else{a=pk(names[key]);b=R(o.merge||3)?nn():pk(names[key])}
 const eq=t==='mat'?MD.same(a.name,b.name)&&MD.same(a.category,b.category):MD.same(a,b);if(eq)return;const L=(t==='plant'||t==='cat')&&names[key].some(x=>MD.same(x,b));
 if(MAT.taken(d,t,b)||L){if(t==='sup'&&MD.clash(a,b).length)return;const un=p.act(d=>MD.rename(d,t,a,b),lag);done('합치기 '+t+' '+J(a)+'→'+J(b),un);p.un=null}
 else{const un=p.act((d,un)=>MAT.rename(d,t,a,b,un),lag);if(un&&(t==='cat'||t==='plant'))un.cfg=[t,a,b];done('이름 '+t+' '+J(a)+'→'+J(b),un)}};
