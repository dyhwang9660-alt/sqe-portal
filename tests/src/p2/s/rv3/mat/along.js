// 이름 바꾸기가 저장되지 않은 뒤, 그 업체의 업체코드·담당자·KPI 평가를 고쳐 저장하면 백업에 그 값이 있는지
const K=require('./k.js'),{ok}=K;K.run(async(b,v)=>{for(const [w,t] of [['code','sup'],['contact','sup'],['nk','sup'],['nk','plant'],['code','cfgplant'],['nk','cfgplant'],['code','mat']]){const A=await K.start(b,v,'pages/materials.html#/list');const d=await K.DB(A),L=d.rows.filter(r=>r.supplier==='한빛케미칼'),PL=d.rows.filter(r=>r.plant==='A공장');console.log('--',t,'이름 바꾸기를 못 한 뒤',w,'저장');
 await K.full(A,true);
 if(t==='sup')await K.imp(A,[['고유번호','원자재명','업체'],...L.map(r=>[r.id,r.name,'한빛머티리얼'])]);
 if(t==='mat')await K.imp(A,[['고유번호','원자재명','업체'],...L.filter(r=>r.name==='NMP').map(r=>[r.id,'NMP2',r.supplier])]);
 if(t==='plant')await K.imp(A,[['고유번호','원자재명','업체','공장'],...PL.map(r=>[r.id,r.name,r.supplier,'가공장'])]);
 if(t==='cfgplant'){await K.go(A,'#/config/etc');await K.put(A,'.ce-panel [data-live="op"][data-g="plants"][data-n="0"]','가공장');await A.waitForTimeout(100)}
 await K.close(A);await K.full(A,false);let k=await K.bk(A);const g=k=>k.rows.filter(r=>L.some(l=>l.id===r.id)).map(r=>r.supplier+'@'+r.plant+' '+(r[w]||'-'));console.log('  못 한 뒤 백업:',[...new Set(g(k))].join(', '));
 if(w==='nk'){await K.go(A,'#/list?sup='+encodeURIComponent('한빛케미칼')+'&eval=1');await A.waitForTimeout(150);await A.click('#modal-root [data-en="0"]');await A.click('#modal-root #ok');await A.waitForTimeout(150)}else await K.row(A,A,{id:'r3'},{[w]:'새값-9'});
 console.log('  알림',await K.toast(A));const s=await K.DB(A);const sv=[...new Set(g(s))];console.log('  저장된 것:',sv.join(', '));k=await K.bk(A);console.log('  백업     :',[...new Set(g(k))].join(', '),'| 띠',/저장하지 못한/.test(await K.band(A)));
 ok(s.rows.filter(r=>L.some(l=>l.id===r.id)).every(r=>(k.rows.find(x=>x.id===r.id)[w]||'')===(r[w]||'')),'저장된 '+w+'이 백업에도 있다');ok(!A.errs.length,'오류 '+A.errs);await A.context().close()}});
