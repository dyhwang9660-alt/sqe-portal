/* 두 탭·raw data 화면에서 하는 일들. 화면 코드가 자료를 고치는 방법 그대로 (T: {MD,AU,AUPlan}, o: 할 일) */
const same=(T,a,b)=>T.MD.same(a,b);
const by=(l,id)=>l.find(x=>x.id===id);
exports.by=by;
const A=exports.A={
 newAudit(T,o){const st=T.AU.st,a={id:o.id,supplierId:'',materials:[],type:'정기 AUDIT',scope:'QSA',purpose:'',date:o.date,endDate:'',ours:'',theirs:'',result:'PASS',score:80,full:100,summary:'요약 '+o.id,findings:(o.fd||[]).map(i=>({id:i,text:'지적 '+i,grade:'경미',due:'',status:'개선 중',action:''})),nextDate:'',memo:'',topic:'',cf:{}};
  pick(T,a,o);a.no=T.AU.nextNo('AU',a.date,st.audits);st.audits.push(a);
  if(o.sheet){const s=by(st.sheets,o.sheet);if(s){a.sheetId=s.id;s.auditId=a.id}}
  if(o.plan){const p=by(st.plans,o.plan);if(p&&!(p.auditId&&T.AU.audit(p.auditId))){a.planId=p.id;p.auditId=a.id}}return 1},
 delAudit(T,o){const st=T.AU.st;if(!T.AU.audit(o.id))return 0;st.audits=st.audits.filter(x=>x.id!==o.id);[st.sheets,st.plans].forEach(l=>l.forEach(x=>{if(x.auditId===o.id)x.auditId=null}));return 1},
 editAudit(T,o){const a=T.AU.audit(o.id);if(!a)return 0;a[o.f]=o.v;return 1},
 matAudit(T,o){const a=T.AU.audit(o.id);if(!a)return 0;const s=T.AU.sup(a.supplierId);a.materials=a.materials.slice();if(!s)return 0;const n=o.mat;a.materials.push((T.AU.matLike(s,n)||{name:n}).name);a.materials=a.materials.filter((x,i)=>a.materials.indexOf(x)===i);if(!T.AU.matLike(s,n))s.materials.push({category:o.cat||'',name:n});return 1},
 fst(T,o){const a=T.AU.audit(o.id),f=a&&a.findings.find(x=>x.text===o.fd);if(!f)return 0;f.status=o.v;return 1},
 newPlan(T,o){const p={id:o.id,ym:o.ym,date:'',endDate:'',supplierId:'',materials:[],kind:'정기',topic:'일정 '+o.id,ours:'',memo:'',status:'예정',auditId:null};pick(T,p,o);T.AU.st.plans.push(p);return 1},
 delPlan(T,o){const st=T.AU.st,p=by(st.plans,o.id);if(!p)return 0;st.plans=st.plans.filter(x=>x!==p);const a=p.auditId&&T.AU.audit(p.auditId);if(a)delete a.planId;return 1},
 editPlan(T,o){const p=by(T.AU.st.plans,o.id);if(!p)return 0;p[o.f]=o.v;return 1},
 newSheet(T,o){const st=T.AU.st,s={id:o.id,no:T.AU.nextNo('CK',o.date,st.sheets),supplierId:'',materials:[],kind:'QSA',purposeId:'regular',purpose:'정기 점검',date:o.date,ours:'',theirs:'',auditId:null,items:st.lib.items.slice(0,4).map(i=>({itemId:i.id,kind:i.kind,sec:i.sec,title:i.title,point:i.point,questions:((i.q.common)||[]).map(q=>({text:q,answer:''})),score:null,note:''}))};pick(T,s,o);st.sheets.push(s);return 1},
 delSheet(T,o){const st=T.AU.st;if(!by(st.sheets,o.id))return 0;st.sheets=st.sheets.filter(x=>x.id!==o.id);return 1},
 answer(T,o){const s=by(T.AU.st.sheets,o.id),i=s&&s.items[o.i];if(!i)return 0;if(o.q==null)i.note=o.v;else{if(!i.questions[o.q])return 0;i.questions[o.q].answer=o.v}return 1},
 libEdit(T,o){const i=by(T.AU.st.lib.items,o.id);if(!i)return 0;if(o.k){i.q[o.k]=(i.q[o.k]||[]).concat(o.v)}else i[o.f]=o.v;return 1},
 libDel(T,o){const l=T.AU.st.lib,i=by(l.items,o.id);if(!i)return 0;l.items.splice(l.items.indexOf(i),1);return 1},
 libAdd(T,o){const l=T.AU.st.lib;l.items.push({id:o.id,kind:'QSA',sec:'추가',title:o.id,point:'',q:{common:['질문 '+o.id]}});return 1},
 libMove(T,o){const l=T.AU.st.lib.items,i=l.findIndex(x=>x.id===o.id);if(i<1)return 0;l.splice(i-1,0,l.splice(i,1)[0]);return 1},
 purAdd(T,o){T.AU.st.lib.purposes.push({id:o.id,name:'목적 '+o.id});return 1},
 purDel(T,o){const l=T.AU.st.lib,p=by(l.purposes,o.id);if(!p)return 0;l.purposes.splice(l.purposes.indexOf(p),1);l.items.forEach(i=>delete i.q[o.id]);return 1},
 supMemo(T,o){const s=T.AU.supLike(o.sup);if(!s)return 0;s.memo=o.v;return 1},
 fav(T,o){const s=T.AU.supLike(o.sup);if(!s)return 0;if(s.fav)delete s.fav;else s.fav=true;return 1},
 cfgAdd(T,o){const c=T.AU.st.cfg;c.fields.push({key:o.id,label:o.id,type:'text',custom:1});c.layout.push({t:'f',key:o.id,w:2});c.columns.push({key:o.id,screen:false,excel:true});return 1},
 cfgLabel(T,o){const f=T.AU.st.cfg.fields.find(x=>x.key===o.id);if(!f)return 0;f.label=o.v;return 1}
};
function pick(T,x,o){const st=T.AU.st;let s=T.AU.supLike(o.sup);if(!s)st.suppliers.push(s={id:T.AU.uid('s'),name:o.sup,code:'',chemical:true,contact:'',memo:'',materials:[]});x.supplierId=s.id;
 (o.mats||[]).forEach(n=>{const m=T.AU.matLike(s,n);x.materials.push(m?m.name:n);if(!m)s.materials.push({category:o.cat||'',name:n})});x.materials=x.materials.filter((n,i)=>x.materials.indexOf(n)===i)}
/* raw data 화면: 줄은 [종류, 원자재, 업체, 공장] 이름으로 찾는다 */
const row=(T,d,k)=>d.rows.find(r=>T.MD.keyOf(r)===k);
const R=exports.R={
 ren(T,o){const d=T.MD.read();if(!d.rows.some(r=>o.t==='sup'?same(T,r.supplier,o.to):o.t==='mat'?same(T,r.name,o.to.name):same(T,r.category,o.to)))(T.rens=T.rens||[]).push(o);T.MD.rename(d,o.t,o.from,o.to);return T.MD.write(d)},
 del(T,o){const d=T.MD.read(),r=row(T,d,o.k);if(!r)return 0;(T.dels=T.dels||[]).push([JSON.parse(JSON.stringify(r))]);T.MD.remove(d,[r.id]);return T.MD.write(d)},
 delSup(T,o){const d=T.MD.read(),g=d.rows.filter(r=>same(T,r.supplier,o.sup)),l=g.map(r=>r.id);if(!l.length)return 0;(T.dels=T.dels||[]).push(JSON.parse(JSON.stringify(g)));T.MD.remove(d,l);return T.MD.write(d)},
 undoDel(T,o){const g=(T.dels||[]).pop();if(!g)return 0;const d=T.MD.read();g.forEach(x=>{const r=T.MD.insert(d,x);if(r){r.id=x.id;r.at=x.at;if(x.chk)r.chk=x.chk}});return T.MD.write(d)},
 undoRen(T,o){const g=(T.rens||[]).pop();if(!g)return 0;const d=T.MD.read();T.MD.rename(d,g.t,g.to,g.from);d.log[d.log.length-1].u=1;return T.MD.write(d)},
 ins(T,o){const d=T.MD.read();if(!T.MD.insert(d,o.v))return 0;return T.MD.write(d)},
 move(T,o){const d=T.MD.read(),r=row(T,d,o.k);if(!r||!T.MD.move(d,r,o.to))return 0;return T.MD.write(d)},
 set(T,o){const d=T.MD.read(),r=row(T,d,o.k);if(!r)return 0;T.MD.set(d,r,o.f,o.v);return T.MD.write(d)}
};
