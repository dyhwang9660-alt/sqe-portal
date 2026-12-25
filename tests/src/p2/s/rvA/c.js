const l=require('../w/mat/l.js'),{start,run,DB,ok,toast,undo,uid}=l;const seed=require('../u/seed2.js');
const rows=async p=>(await DB(p,'md')).rows;
const show=async(p,f)=>(await rows(p)).filter(f).map(r=>[r.id,r.supplier,r.name,r.plant,r.itemCode,r.spec,r.memo,r.off||'',r.nk?'nk':'',r.chk||'',JSON.stringify(r.cf||'')].join('|')).join('\n     ');
const open=async(p,s,n)=>{const r=(await rows(p)).find(r=>r.supplier===s&&r.name===n);await p.locator('tr[data-id="'+await uid(p,r.id)+'"]').click();await p.waitForTimeout(450);return r};
const save=async p=>{await p.locator('[data-act="save-row"]').click();await p.waitForTimeout(450)};
const pl=(p,x)=>p.locator('[data-pc="row"] label',{hasText:x}).click();const F=(p,k)=>p.locator('#drawer-root [data-v="'+k+'"]');
const yes=async p=>{await p.locator('#ok').click();await p.waitForTimeout(500)};const md=async p=>await p.locator('.modal').count()?(await p.innerText('.modal')).replace(/\s+/g,' '):'(창 없음)';
const iss=async p=>{const rm=await DB(p,'rm');return rm.issues.map(i=>{const m=rm.materials.find(m=>m.id===i.materialId);return i.id+' '+i.supplier+'/'+(m?m.name:'??')+'/'+i.plant}).join(', ')};
const kpi=async p=>{const k=await DB(p,'kp');return k.vendors.map(v=>v.id+' '+v.name+'/'+(k.plants.find(x=>x.id===v.plant)||{}).name+(v.off?' off'+v.off:'')+(v.nk?' nk':'')+' ['+Object.keys(k.rec).filter(m=>k.rec[m][v.id])+']').join(', ')};
/* 자료 고친 뒤 다시 열기 */
const mod=async(p,fn,a)=>{await p.evaluate(([fn,a])=>{const k='sqe-mat-v1',d=JSON.parse(localStorage[k]);(new Function('d','a',fn))(d,a);localStorage[k]=JSON.stringify(d)},[fn,a||null]);await p.reload();await p.waitForTimeout(800)};
const S=b=>start(b,'#/list',{seed});
module.exports={...l,seed,rows,show,open,save,pl,F,yes,md,iss,kpi,mod,S};
