/* 두 탭 무작위 시험 (화면 없이). A: 저장하지 못한 것을 든 탭, B: 다른 창, R: raw data 화면. 같은 일을 한 탭에서 차례로 한 것(I)과 견준다
   node fz.js [처음 번호] [몇 번]    LATE=1 소식이 늦게 가는 경우도    V=1 자세히    OLD=1 고치기 전 */
const N=require('./node.js'),{A:OA,R:OR,by}=require('./ops.js');
const S0=+process.argv[2]||1,CNT=+process.argv[3]||300,J=JSON.stringify,LATE=+process.env.LATE||0;
const sums={};let badRuns=0,blends=0,okruns=0;
for(let s=S0;s<S0+CNT;s++){
 const r=N.rng(s),w=N.world(),w2=N.world();let full=false,out=[],log=[],skew=false;const add=(k,m)=>{if((LATE||skew)&&/협력사가 다름|업체 목록|원자재가 다름/.test(k))return;out.push([k,m])};
 try{
 const a=w.tab({name:'A',full:()=>full}),b=w.tab({name:'B'}),raw=w.tab({name:'R'}),I=w2.tab({name:'I'});
 /* 자료 */
 const seed=I;seed.AU.load();if(!process.env.SAMPLE)seed.AU.clearSamples();
 const doI=(o,t)=>{const f=(t==='R'?OR:OA)[o.op];const ok=f(I,o);if(t==='R')I.AU.pull();else I.AU.save();return ok};
 let id=0;const nid=p=>p+(++id);
 [['가람','M1','용제','A'],['가람','M2','용제','A'],['나루','M1','용제','B'],['나루','M3','수지','B'],['다온','M4','안료','A'],['라임','M5','첨가제','C']].forEach(v=>doI({op:'ins',v:{supplier:v[0],name:v[1],category:v[2],plant:v[3]}},'R'));
 for(let i=0;i<6;i++)doI({op:'newAudit',id:nid('a'),sup:r.pick(['가람','나루','다온']),mats:[r.pick(['M1','M2','M3','M4'])],cat:'용제',date:'2026-0'+(1+r(9))+'-10',fd:[nid('f'),nid('f')]});
 for(let i=0;i<4;i++)doI({op:'newPlan',id:nid('p'),sup:r.pick(['가람','나루','다온','라임']),mats:[],ym:'2026-1'+r(3)});
 for(let i=0;i<2;i++)doI({op:'newSheet',id:nid('k'),sup:r.pick(['가람','나루']),mats:['M1'],date:'2026-05-0'+(1+r(9))});
 doI({op:'newAudit',id:nid('a'),sup:'가람',mats:['M1'],date:'2026-08-01',fd:[],plan:'p13',sheet:null});
 if(process.env.OLDDATA){const d=w2.get(I.AU.KEY);delete d.lib.v;d.lib.items=d.lib.items.filter(i=>+i.id.slice(1)<25);delete d.cfg.v3;delete d.cfg.v2;delete d.resV;d.lists.results=['PASS','FAIL'];w2.LS[I.AU.KEY]=J(d);I.AU.load()}Object.assign(w.LS,w2.LS);a.AU.load();b.AU.load();
 /* 소식 */
 let q=[];let aPend=false;
 w.wrote=(who,k)=>{['A','B'].forEach(t=>{if(t!==who)q.push([t,k])})};
 const flush=only=>{let g=0,held=[];while(q.length&&g++<60){let l=q;q=[];if(only){held.push(...l.filter(x=>x[0]!==only));l=l.filter(x=>x[0]===only)}const seen={};/* AUDIT 자료 소식 먼저, raw data 소식은 뒤에 */l.sort((x,y)=>(x[1]===a.MD.KEY)-(y[1]===a.MD.KEY)).forEach(([t,k])=>{if(seen[t+k])return;seen[t+k]=1;const T=t==='A'?a:b;if(t==='A'&&!a.AU.saveOk()&&k===a.AU.KEY)blends++;const c=T.AU.pull();if(c==='lost')add('통째로 사라짐','')})}if(g>=60)add('소식이 끝없이 돎',J(q.slice(0,4)));q=held.concat(q)};
 /* 겹친 곳: A가 들고 있는 동안 A가 만진 것을 B도 만지면(소식이 늦으면 그 반대도) 견주지 않는다 */
 let mine=new Set(),theirs=new Set(),skip=new Set(),keep=new Set(),delA=new Set(),delB=new Set();
 const touch=(who,keys)=>{const other=who==='A'?theirs:mine,me=who==='A'?mine:theirs;keys.forEach(k=>{if(other.has(k))skip.add(k);me.add(k)})};
 const view=T=>T.AU.st;
 const supn=T=>r.pick(T.AU.st.suppliers).name;
 const genA=T=>{const st=view(T),au=st.audits.length&&r.pick(st.audits),pl=st.plans.length&&r.pick(st.plans),sh=st.sheets.length&&r.pick(st.sheets),n=r(26),nn=nid('x');
  const sup=()=>r(5)?supn(T):r.pick(['새봄','하늘','㈜ 새봄']),mats=()=>[r.pick(['M1','M2','M3','M4','M5','M9'])];
  if(n<5)return{op:'newAudit',id:nn,sup:sup(),mats:mats(),cat:'용제',date:'2026-0'+(1+r(9))+'-1'+r(9),fd:[nid('f')],plan:r(2)&&pl?pl.id:null,sheet:r(3)===0&&sh?sh.id:null};
  if(n<8&&au)return{op:'delAudit',id:au.id};
  if(n<11&&au)return{op:'editAudit',id:au.id,f:r.pick(['summary','topic','score','ours']),v:nn};
  if(n===11&&au)return{op:'matAudit',id:au.id,mat:r.pick(['M1','M6','M7']),cat:'수지'};
  if(n===12&&au&&au.findings.length)return{op:'fst',id:au.id,fd:r.pick(au.findings).text,v:r.pick(['완료','개선 중'])};
  if(n===13)return{op:'newPlan',id:nn,sup:sup(),mats:[],ym:'2027-0'+(1+r(9))};
  if(n===14&&pl)return{op:'delPlan',id:pl.id};if(n===15&&pl)return{op:'editPlan',id:pl.id,f:r.pick(['topic','memo','ym']),v:'2027-0'+(1+r(9))};
  if(n===16)return{op:'newSheet',id:nn,sup:sup(),mats:mats(),date:'2026-06-0'+(1+r(9))};if(n===17&&sh)return{op:'delSheet',id:sh.id};
  if(n===18&&sh)return{op:'answer',id:sh.id,i:r(4),q:r(2)?r(2):null,v:nn};
  const it=r.pick(st.lib.items);if(n===19)return r(2)?{op:'libEdit',id:it.id,f:r.pick(['title','point']),v:nn}:{op:'libEdit',id:it.id,k:r.pick(st.lib.purposes.concat({id:'common'})).id,v:nn};
  if(n===20)return{op:'libDel',id:it.id};if(n===21)return r(2)?{op:'libAdd',id:nn}:{op:'libMove',id:it.id};
  if(n===22)return r(2)?{op:'purAdd',id:nn}:{op:'purDel',id:r.pick(st.lib.purposes).id};
  if(n===23)return{op:'supMemo',sup:supn(T),v:nn};if(n===24)return{op:'fav',sup:supn(T)};
  return r(2)?{op:'cfgAdd',id:'c_'+nn}:{op:'cfgLabel',id:'topic',v:nn}};
 const genR=()=>{const d=raw.MD.read(),n=r(process.env.UNDO?16:12);if(n>13)return{op:'undoRen'};if(n>11)return{op:'undoDel'};if(!d.rows.length)return null;const x=r.pick(d.rows),y=r.pick(d.rows),k=raw.MD.keyOf(x);
  if(n<3)return{op:'ren',t:'sup',from:x.supplier,to:r(3)?r.pick(['마루','바다','가람상사','새봄']):y.supplier};
  if(n<5)return{op:'ren',t:'mat',from:{category:x.category,name:x.name},to:r(3)?{category:x.category,name:r.pick(['M6','M7','M8'])}:{category:y.category,name:y.name}};
  if(n===5)return{op:'ren',t:'cat',from:x.category,to:r.pick(['솔벤트','수지'])};
  if(n<8)return{op:'del',k};if(n===8)return{op:'delSup',sup:x.supplier};
  if(n===9)return{op:'ins',v:{supplier:r.pick(['새봄','사랑',x.supplier]),name:r.pick(['M1','M7','M9']),category:'용제',plant:r.pick(['A','B'])}};
  if(n===10)return{op:'move',k,to:r(2)?{name:r.pick(['M1','M8']),category:x.category}:{supplier:y.supplier}};
  return{op:'set',k,f:r.pick(['contact','code']),v:nid('v')}};
 const keysOf=(o,T)=>{const st=T.AU.st;switch(o.op){
  case'newAudit':return['a:'+o.id].concat(o.plan?['p:'+o.plan+'.auditId']:[],o.sheet?['k:'+o.sheet+'.auditId']:[]);
  case'editAudit':return['a:'+o.id+'.'+o.f];case'matAudit':return['a:'+o.id+'.materials'];case'fst':return['a:'+o.id+'.f'+o.fd];
  case'delPlan':{const p=by(st.plans,o.id);return[]}case'editPlan':return['p:'+o.id+'.'+o.f];case'answer':return['k:'+o.id+'.'+o.i+'.'+(o.q==null?'n':o.q)];
  case'libEdit':return['l:'+o.id+'.'+(o.f||o.k)];case'libMove':return['order'];case'supMemo':case'fav':return['s.'+o.op];case'cfgLabel':return['c.topic'];case'libAdd':return['order'];default:return[]}};
 const act=(who)=>{const T=who==='A'?a:b,o=who==='R'?genR():genA(T);if(!o)return;
  if(who==='R'){const n=raw.MD.read().rows.length;const had=(raw[o.op==='undoRen'?'rens':'dels']||[]).slice(-1)[0];if(!OR[o.op](raw,o))return;if(o.op.startsWith('undo')){o.what=had;/* 저장하지 못한 업체는 raw data에 없어, 되돌릴 수 있는지가 한 탭으로 한 것과 다를 수 있다 */const w0=(I[o.op==='undoRen'?'rens':'dels']||[]).slice(-1)[0];if(J(w0)!==J(had))skew=true}log.push('R '+J(o));doI(o,'R');return}
  const ent={delAudit:'a',delPlan:'p',delSheet:'k',libDel:'l',purDel:'u'}[o.op],pend=!a.AU.saveOk();
  const ks=keysOf(o,T);if(!OA[o.op](T,o))return;const ok=T.AU.save();log.push(who+(who==='A'?(ok?'(저장)':'(실패)'):'')+' '+J(o));
  if(ent){(who==='A'?delA:delB).add(ent+':'+o.id);const oth=who==='A'?theirs:mine;[...oth].forEach(k=>{if(k.startsWith(ent+':'+o.id+'.')||k===ent+':'+o.id)keep.add(ent+':'+o.id)});if(o.op==='delAudit')touch(who,[...T.AU.st.plans.map(p=>'').filter(Boolean)])}
  else{const oth=who==='A'?delB:delA;ks.forEach(k=>{const e=k.split('.')[0];if(oth.has(e))keep.add(e)})}
  if(o.op==='purDel'){ks.push(...T.AU.st.lib.items.map(i=>'l:'+i.id+'.'+o.id));const oth=who==='A'?delB:delA;oth.forEach(e=>e[0]==='l'&&keep.add(e))}if(o.op==='libDel')(who==='A'?theirs:mine).forEach(k=>k.startsWith('l:'+o.id+'.')&&keep.add('l:'+o.id));touch(who,ks);doI(o);if(who==='A'&&ok||a.AU.saveOk()&&!q.length&&!LATE){mine.clear();theirs.clear();delA.clear();delB.clear()}};
 const steps=6+r(18);full=true;
 for(let i=0;i<steps;i++){const n=r(10);act(n<4?'A':n<7?'B':'R');if(!LATE||r(3)===0)flush();else if(LATE===2){flush('B');if(q.length)full=true}if(r(16)===0&&!q.length)full=!full}
 flush();full=false;/* 자리가 생기면 다시 저장된다 */OR.set(raw,{k:raw.MD.keyOf(raw.MD.read().rows[0]||{}),f:'memo',v:'끝'});w.wrote('R',raw.MD.KEY);flush();if(!a.AU.saveOk())a.AU.save();flush();
 /* 견주기 */
 const D=w.get(a.AU.KEY),E=I.AU.st,M=w.get(a.MD.KEY),sup=(d,id)=>{const x=by(d.suppliers,id);return x?a.MD.norm(x.name):'없음('+id+')'};
 if(J(a.AU.st)!==J(b.AU.st))add('두 탭의 자료가 다름','');
 const dup=l=>l.filter((x,i)=>l.indexOf(x)!==i);
 if(dup(D.audits.map(x=>x.no)).length)add('AUDIT 번호 겹침',dup(D.audits.map(x=>x.no)));if(dup(D.sheets.map(x=>x.no)).length)add('체크시트 번호 겹침',dup(D.sheets.map(x=>x.no)));
 if(dup(D.suppliers.map(x=>a.MD.norm(x.name))).length)add('같은 업체가 둘',dup(D.suppliers.map(x=>x.name)));
 ['audits','plans','sheets','suppliers'].forEach(k=>{if(dup(D[k].map(x=>x.id)).length)add('같은 id가 둘 '+k,dup(D[k].map(x=>x.id)))});
 [['a','audits',['summary','topic','score','ours']],['p','plans',['topic','memo','ym']],['k','sheets',[]]].forEach(([p,k,fs])=>{
  const X=E[k],Y=D[k];
  Y.forEach(y=>{if(!by(X,y.id)&&!keep.has(p+':'+y.id))add('지운 것이 되살아남 '+k,y.id);if(sup(D,y.supplierId).startsWith('없음'))add('협력사가 없어짐 '+k,y.id)});
  X.forEach(x=>{const y=by(Y,x.id),e=p+':'+x.id;if(!y){add('사라짐 '+k,x.id);return}
   if(sup(E,x.supplierId)!==sup(D,y.supplierId))add('협력사가 다름 '+k,[x.id,sup(E,x.supplierId),sup(D,y.supplierId)]);
   if(!keep.has(e)&&J(x.materials.slice().sort())!==J(y.materials.slice().sort()))add('원자재가 다름 '+k,[x.id,x.materials,y.materials]);
   fs.forEach(f=>{if(!skip.has(e+'.'+f)&&!keep.has(e)&&J(x[f])!==J(y[f]))add('고친 것이 다름 '+k+'.'+f,[x.id,x[f],y[f]])});
   if(k==='audits')x.findings.forEach(f=>{const g=y.findings.filter(g=>g.text===f.text);if(g.length!==1)add('지적사항 수',[x.id,f.text,g.length]);else if(!skip.has(e+'.f'+f.text)&&g[0].status!==f.status)add('지적 상태가 다름',[x.id,f.text])});
   if(k!=='audits'&&!skip.has(e+'.auditId')&&(x.auditId||null)!==(y.auditId||null)&&!keep.has('a:'+x.auditId)&&!keep.has('a:'+y.auditId))add('이음이 다름 '+k,[x.id,x.auditId,y.auditId]);
   if(k!=='audits'&&y.auditId&&!by(D.audits,y.auditId))add('없는 이력에 이어짐 '+k,[y.id,y.auditId]);
   if(k==='sheets')x.items.forEach((i,n)=>{const g=y.items[n];if(!skip.has(e+'.'+n+'.n')&&i.note!==g.note)add('체크시트 메모가 다름',[x.id,n]);i.questions.forEach((q,m)=>{if(!skip.has(e+'.'+n+'.'+m)&&q.answer!==g.questions[m].answer)add('체크시트 답이 다름',[x.id,n,m])})})})});
 const L=D.lib.items,LE=E.lib.items;LE.forEach(x=>{const y=by(L,x.id);if(!y){if(!keep.has('l:'+x.id))add('질문 항목이 사라짐',x.id);return}['title','point'].forEach(f=>{if(!skip.has('l:'+x.id+'.'+f)&&x[f]!==y[f])add('질문 글이 다름',[x.id,x[f],y[f]])});
  Object.keys(x.q).forEach(k=>{if(!keep.has('l:'+x.id)&&J(x.q[k].slice().sort())!==J((y.q[k]||[]).slice().sort())&&E.lib.purposes.concat({id:'common'}).some(p=>p.id===k))add('질문이 다름',[x.id,k,(x.q[k]||[]).length,(y.q[k]||[]).length])})});
 L.forEach(y=>{if(!by(LE,y.id)&&!keep.has('l:'+y.id))add('지운 질문 항목이 되살아남',y.id)});
 if(!skip.has('order')&&!keep.size&&J(L.map(x=>x.id))!==J(LE.map(x=>x.id)))add('질문 순서가 다름','');
 const pu=d=>d.lib.purposes.map(x=>x.id).sort().join();if(pu(D)!==pu(E))add('목적이 다름',[pu(E),pu(D)]);
 const cf=d=>d.cfg.fields.map(f=>f.key).sort().join();if(cf(D)!==cf(E))add('구성 항목이 다름',[cf(E).slice(-40),cf(D).slice(-40)]);
 const sm=d=>d.suppliers.map(x=>a.MD.norm(x.name)+(skip.has('s.supMemo')?'':':'+(x.memo||''))+(skip.has('s.fav')?'':x.fav?'*':'')).sort().join(' ');if(sm(D)!==sm(E))add('업체 목록·메모가 다름',[sm(E),sm(D)]);
 /* raw data: 이력에 쓰는 업체·원자재는 모두 있고, 쓰지 않는데 새로 올라온 줄은 A가 저장하지 못한 채 지운 것(다른 창에는 아직 있던 것)뿐이어야 한다 */
 const nk=a.MD.norm,has=(m,x,y)=>m.rows.some(z=>nk(z.supplier)===nk(x)&&(!y||nk(z.name)===nk(y))),IM=w2.get(a.MD.KEY),used={};
 D.suppliers.forEach(x=>{if(x.sample||x.materials.some(m=>m.sample))return;if(!has(M,x.name))add('raw data에 업체가 없음',x.name);x.materials.forEach(m=>{if(!has(M,x.name,m.name))add('raw data에 원자재가 없음',[x.name,m.name])})});
 [D.audits,D.plans,D.sheets].forEach(l=>l.forEach(x=>{const u=by(D.suppliers,x.supplierId);if(u){used[nk(u.name)]=1;x.materials.forEach(m=>used[nk(u.name)+'|'+nk(m)]=1)}}));
 const delMine=log.some(l=>/^A\(실패\) .*"(del|matAudit)/.test(l));
 if(!delMine)M.rows.forEach(x=>{if(!has(IM,x.supplier,x.name)&&!used[nk(x.supplier)+(x.name?'|'+nk(x.name):'')])add('raw data에 쓰지 않는 새 줄',[x.supplier,x.name,x.chk])});
 }catch(e){add('오류',e.stack.split('\n').slice(0,4).join(' | '))}
 if(out.length){badRuns++;const k0=[...new Set(out.map(x=>x[0]))];k0.forEach(k=>{(sums[k]=sums[k]||[]).push(s)});if(process.env.V&&(process.env.V==='1'||k0.some(k=>k.includes(process.env.V)))){console.log('#'+s);log.forEach(l=>console.log('   '+l));out.forEach(o=>console.log('   ✗ '+o[0]+' '+J(o[1])))}}else okruns++;
}
Object.keys(sums).sort((x,y)=>sums[y].length-sums[x].length).forEach(k=>console.log('  * '+k+' ×'+sums[k].length+'  '+sums[k].slice(0,6).join(',')));
console.log(`-- 나쁜 판 ${badRuns}/${CNT}, 합친 횟수 ${blends}`);if(badRuns)process.exitCode=1;
