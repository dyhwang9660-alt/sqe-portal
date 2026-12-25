/* 지적 3 (1)·6 가)·23: node에서 화면 코드만으로. node n1.js [V=old 이면 고치기 전 판] */
const X=require('./core.js'),V=process.env.V||'new',J=JSON.stringify;
const sh=p=>p.rd().rows.map(r=>[r.name,r.supplier,r.plant||'(빈)',r.maker||'-',r.itemCode||'',r.spec||'',r.memo||'',J(r.cf||{}),r.chk||''].join('/')).join(' | ');
/* 3 (1): 합쳐진 뒤 하나씩 되돌리면 받는 줄의 직접 만든 항목도 원래대로 */
{const p=X.mk(V,[['용제','x','S2','A공장','M1',{memo:'R0',itemCode:'IC-S2'}],['용제','x','M1','A공장','',{memo:'R1',itemCode:'IC-M1',spec:'99%'}]]);const d=p.rd();d.cfg.fields.push({key:'c_t',label:'보관 온도',type:'text',custom:true});d.rows[1].cf={c_t:'5도'};p.MD.write(d);p.all();const a=sh(p);
 const un=p.act((d,un)=>{const r=d.rows[1];p.MAT.asMk(d,r,'S2',un)});const b=sh(p);p.undo(un,true);const c=sh(p),srt=s=>s.split(' | ').sort().join(' | ');
 X.ok(/^x\/S2\/A공장\/M1\/IC-S2/.test(b)&&!/ \| /.test(b),'3: 하나로 합쳐짐',b);X.ok(srt(c)===srt(a),'3: 하나씩 되돌리면 두 줄이 원래 값',c)}
/* 6 가): 다른 창에서 자료가 바뀐 뒤 되돌림 */
{const p=X.mk(V,[['용제','x','S2','B공장','M2'],['용제','y','S2','A공장','M2']]);X.audit(p,'M2',['x','y']);p.all();const un=p.act((d,un)=>{p.MAT.setMk(d,d.rows[0],'M3',un)});const b=sh(p);{const d=p.rd();d.rows.find(r=>r.name==='y').spec='99%';p.MD.write(d);p.all()}p.undo(un,true);const c=sh(p);X.ok(p.rd().rows.length===2&&/x\/S2\/B공장\/M2/.test(c),'6 가: 되돌린 뒤 확인 필요 줄이 남지 않음',b+'  →  '+c);X.ok(J(X.recs(p).audit).includes('M2/'),'6 가: AUDIT은 M2로 돌아옴',J(X.recs(p).audit))}
/* 23: 예전 판이 maker를 걷어 낸 구성 */
{const p=X.mk(V,[['용제','x','S1','A공장','M1']]);const d=p.rd(),keep=J(d.cfg.scr);const strip=c=>{c.fields=c.fields.filter(f=>f.key!=='maker');['layout','columns'].forEach(k=>{if(Array.isArray(c[k]))c[k]=c[k].filter(x=>x.key!=='maker')});if(Array.isArray(c.scr))c.scr=c.scr.map(x=>Array.isArray(x)?x.filter(k=>k!=='maker'):x).filter(x=>!Array.isArray(x)||x.length)};
 strip(d.cfg);const v=d.cfg.v;p.LS[p.MD.KEY]=J(d);const e=JSON.parse(J(d));p.MAT.fixCfg?p.MAT.fixCfg(e):0;const c=e.cfg,has=(l)=>J(l||'').includes('"maker"');X.ok(v===4&&c.fields.some(f=>f.key==='maker')&&has(c.scr)&&has(c.layout),'23: 예전 판이 저장한 구성(v'+v+')에 제조사 칸이 돌아옴',J(c.scr)+' '+J(c.layout.map(x=>x.key||x.id)));X.ok(J(c.scr)===keep,'23: 차례는 처음과 같음',keep);
 /* 숨긴 것은 숨은 채 */
 const h=JSON.parse(J(p.rd()));const f=JSON.parse(J(e));f.cfg.scr=f.cfg.scr.map(x=>Array.isArray(x)?x.filter(k=>k!=='maker'):x).filter(x=>!Array.isArray(x)||x.length);f.cfg.layout=f.cfg.layout.filter(x=>x.key!=='maker');p.MAT.fixCfg&&p.MAT.fixCfg(f);X.ok(!has(f.cfg.scr)&&!has(f.cfg.layout),'23: 구성에서 숨긴 제조사는 숨은 채',J(f.cfg.scr))}
X.end();
