/* 제조사가 없는 자료에서 1차 판(5e03c65)과 지금 판 견주기: 화면 글 · 줄 차례 · 수 · 엑셀 · 등록한 뒤의 네 자료 */
const fs=require('fs');const {run,xl,read}=require('./lib.js'),L=require('./lib.js');const O={};
const W=t=>t.replace(/협력사 자진통보/g,'\0').replace(/협력사/g,'공급사').replace(/업체코드/g,'공급사코드').replace(/이 업체의/g,'이 회사의').replace(/제조사, Lot/g,'Lot').replace(/\0/g,'협력사 자진통보');
const NOW='2026-12-25 12:00';
const go1=async(tag,file)=>{L.pre='cmp_'+tag+'_';await run('t5 '+tag,1,async({cx,rm,go,ok,get,m})=>{const o=O[tag]={};const p=await rm();
 const snap=async k=>{o[k]=await p.evaluate(()=>{const c=document.body.cloneNode(true);c.querySelectorAll('.mkr,#hint-mk,#dl-makers,script,style,a[download]').forEach(e=>e.remove());return c.innerHTML.replace(/><(?=\/?(tr|td|th|div|p|button|li|h\d|span|label|option|a)\b)/g,'>\n<')})};
 for(const [k,h] of [['목록','#/issues'],['원자재별','#/materials'],['현황판','#/dash'],['자료','#/data'],['거른 목록','#/issues/f?sup='+encodeURIComponent('한빛케미칼')],['거른 목록2','#/issues/f?plant='+encodeURIComponent('A공장')+'&st=open'],['등록','#/issues/new']]){await go(p,h,300);await snap(k)}
 await p.click('#modal-root [data-act="form-close"]');
 for(const n of ['PGMEA','페놀 경화제']){const id=await p.evaluate(n=>__RM.state().materials.find(m=>m.name===n).id,n);await go(p,'#/material/'+id,300);await snap('원자재 '+n)}
 for(const s of ['세진정밀','라온포일']){const id=await p.evaluate(s=>__RM.state().issues.find(i=>i.supplier===s).id,s);await go(p,'#/issues/i-'+id,300);await snap('상세 '+s);await p.click('[data-act="edit-issue"]');await p.waitForTimeout(150);await snap('수정 '+s);await p.click('#modal-root [data-act="form-close"]');await p.waitForTimeout(100);if(s==='세진정밀')o.x3=await read(await xl(p,()=>p.click('[data-act="issue-report"]')));await p.click('[data-act="drawer-close"]')}
 for(const key of ['materialName','supplier','severity']){await go(p,'#/issues/all',250);await p.click('.thb[data-key="'+key+'"]');await p.waitForTimeout(100);o['차례 '+key]=await p.evaluate(()=>[...document.querySelectorAll('#tbl tr.r')].map(r=>r.dataset.id).join('\n'))}
 await go(p,'#/issues/all',250);await p.click('[data-act="export"]');await p.waitForTimeout(150);o.x1=await read(await xl(p,()=>p.click('[data-act="do-export"]')));
 const mid=await p.evaluate(()=>__RM.state().materials.find(m=>m.name==='PGMEA').id);await go(p,'#/material/'+mid,300);o.x2=await read(await xl(p,()=>p.click('[data-act="material-report"]')));
 // 이슈를 등록하고 고친 뒤의 자료
 const F=(k,v)=>p.fill('#modal-root [data-f="'+k+'"]',v),reg=async(c,n,s,d,code)=>{await go(p,'#/issues/new');await p.selectOption('#modal-root [data-f="_cat"]',c);await F('_matName',n);await F('supplier',s);if(code)await F('_code',code);await p.selectOption('#modal-root [data-f="source"]','VOC');await p.selectOption('#modal-root [data-f="plant"]','A공장');await F('description',d);await p.click('#modal-root [data-act="form-save"]');await p.waitForTimeout(250);o['알림 '+d]=await p.evaluate(()=>document.querySelector('#toast').textContent)};
 await reg('용제','PGMEA','한빛케미칼','하나');await reg('용제','PGMEA','새상사','둘','NW-1');await reg('경화제','새 경화제','한빛케미칼','셋');await p.waitForTimeout(200);
 for(const k of ['mat','rm','audit','kpi'])o['자료 '+k]=await get(k);
},{file})};
(async()=>{await go1('old',__dirname+'/old_rm.html');await go1('new',null);const A=O.old,B=O.new;let bad=0;
 const X=(k,c,x)=>{if(!c){bad++;console.log('  다름',k,x||'')}};
 for(const k of Object.keys(A)){const a=A[k],b=B[k];
  if(typeof a==='string'){const l=W(a).split('\n'),n=b.split('\n').map(x=>W(x));if(l.join('\n')===n.join('\n'))continue;const d=[];for(let i=0,j=0;i<l.length||j<n.length;){if(l[i]===n[j]){i++;j++;continue}d.push([(l[i]||'').slice(0,200),(n[j]||'').slice(0,200)]);i++;j++;if(d.length>3)break}X(k,false,JSON.stringify(d,null,1));continue}
  if(k[0]==='x'){for(const s in a){const la=a[s].map(r=>r&&r.map(v=>typeof v==='string'?W(v):v)),lb=b[s]&&b[s].map(r=>r&&r.map(v=>typeof v==='string'?W(v):v));
    const hi=lb.findIndex(r=>r&&r.includes('제조사'));if(hi>=0&&k==='x1'){const c=lb[hi].indexOf('제조사');for(let i=hi;i<lb.length;i++)if(lb[i])lb[i].splice(c,1)}
    if(k==='x3'){const fl=l=>{const o=[];for(let i=3;i<l.length&&l[i]&&l[i][0]&&!/^\d\. /.test(l[i][0]);i++)for(let j=0;j<8;j+=2)if(l[i][j])o.push([l[i][j],l[i][j+1]]);return o};const pa=fl(la),pb=fl(lb).filter(x=>x[0]!=='제조사');X(k+' '+s,JSON.stringify(pa)===JSON.stringify(pb),JSON.stringify([pa,pb]).slice(0,600));continue}
    const t=l=>JSON.stringify(l.map(r=>{if(!r)return r;r=r.map(v=>v===undefined?null:v);while(r.length&&r[r.length-1]===null)r.pop();return r}));if(t(la)!==t(lb)){const i=la.findIndex((r,i)=>t([r])!==t([lb[i]]));X(k+' '+s,false,JSON.stringify([la[i],lb[i]]))}}continue}
  // 저장된 자료: 새로 만든 id와 시각은 빼고
  const clean=o=>JSON.stringify(o,(kk,v)=>['id','at','updatedAt','createdAt','ts','materialId','md','n','p','log','uiVer','savedAt','version'].includes(kk)?undefined:kk==='maker'&&!v?undefined:v);
  let ca=clean(a),cb=clean(b);if(k==='자료 rm'){const f=o=>({i:o.issues,m:o.materials,l:o.lists,lay:o.layout,d:o.dash,f:o.fields&&o.fields.map(f=>({...f,label:W(f.label)})),c:(o.columns||[]).filter(c=>c.key!=='_maker'),s:o.scr});ca=clean(f(a));cb=clean(f(b))}
  if(ca!==cb){let i=0;while(ca[i]===cb[i])i++;X(k,false,ca.slice(i-80,i+120)+'\n     '+cb.slice(i-80,i+120))}}
 console.log(bad?'다른 곳 '+bad:'같음 '+Object.keys(A).length+'가지');if(bad)process.exitCode=1})();
