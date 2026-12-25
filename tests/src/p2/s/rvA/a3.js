const {start,run,DB,ok,toast,undo,rows,show,open,save,pl,F,yes,md,iss,kpi,mod,S}=require('./c.js');
/* 페이지 안에서: 엑셀로 만들고 fn으로 고친 뒤 다시 읽어 견준다. 저장하지 않고 결과만 */
const trip=(p,fn,o)=>p.evaluate(async([fn,o])=>{await SQEAsset.excel();const d=MD.read();MAT.fixCfg(d);const wb=XL.list(d,d.rows.slice(),'전체'),ws=wb.worksheets[0],H={};ws.getRow(4).eachCell((c,i)=>H[c.value]=i);
 const T=[];for(let r=5;r<=ws.rowCount;r++){const x={};Object.keys(H).forEach(h=>x[h]=ws.getCell(r,H[h]).value);if(x['고유번호'])T.push(x)}
 const E=(new Function('T','H',fn||'return T'))(T,H)||T;
 const S={name:'t',ncol:Object.keys(H).length,rows:[{n:4,c:Object.keys(H)}].concat(E.map((x,i)=>({n:5+i,c:Object.keys(H).map(h=>x[h]==null?'':String(x[h]))})))};
 const cols=IMP.columns(S,0),opt=Object.assign({plant0:'',cat0:'',upd:true},IMP.suggest(S,0,cols)),col=IMP.collect(d,S,0,cols,opt),pn=IMP.plan(d,col,opt);
 const out={tab:T.map(x=>Object.values(x).join(' | ')),ed:E.map(x=>Object.values(x).join(' | ')),n:pn.n,ren:pn.ren.map(r=>r[0]+':'+JSON.stringify([r[1].supplier,r[1].name,r[1].plant])+'→'+JSON.stringify(r[2])),view:pn.view.map(g=>g.i.n+' '+g.i.k+' '+g.w.supplier+'/'+g.w.name+' ['+g.plants+'] '+JSON.stringify(g.i.ch)+' '+(g.i.why||'')+' '+g.note)};
 const c=MAT.clone(d),un=[];MAT.fixCfg(c);MAT.begin(c,un);out.r=IMP.apply(c,pn,opt,un);out.keep=un.keep;out.rows=c.rows.map(r=>[r.id,r.supplier,r.name,r.plant,r.itemCode,r.spec,r.memo,r.code,r.off||'',r.chk||''].join('|'));out.log=c.log.slice(d.log.length).map(l=>l.op+' '+JSON.stringify(l.from)+'→'+JSON.stringify(l.to||''));
 if(o&&o.save){const a=[];MAT.begin(d,a);IMP.apply(d,pn,opt,a);MD.write(d);MD.syncStored('rm');MD.syncStored('audit');MD.syncStored('kpi')}
 MAT.fixCfg(d);return out},[fn,o]);
const P=(x,f)=>{const E=x.ed.filter((e,i)=>x.tab.indexOf(e)<0||x.tab.length!==x.ed.length);console.log('  고친 엑셀 줄\n    '+E.join('\n    '));console.log('  미리 보기',JSON.stringify(x.n),x.ren.join(' ; '));console.log('    '+x.view.filter(v=>!/ same /.test(v)||/그대로/.test(v)).join('\n    '));console.log('  넣은 뒤',JSON.stringify(x.r),x.keep||'');console.log('    '+x.rows.filter(f||(()=>1)).join('\n    '))};
module.exports={trip,P};
if(require.main===module)run({
/* 이름에 쉼표가 든 공장 */
async comma(b){const p=await S(b);await mod(p,"d.lists.plants.push('평택1,2공장');d.rows.push(Object.assign({},d.rows[2],{id:'rz',plant:'평택1,2공장'}))");console.log('    ',await show(p,r=>r.name==='NMP'));const x=await trip(p);P(x,r=>/NMP/.test(r));ok(x.n.upd===0&&x.n.new===0,'고치지 않고 다시 넣으면 모두 같은 줄 '+JSON.stringify(x.n))},
/* 엑셀에서 공장 열을 뺀 구성 */
async noPlantCol(b){const p=await S(b);await mod(p,"d.cfg={v:2,columns:['supplier','code','name','category','plant','itemCode','spec','contact','memo','state'].map(k=>({key:k,excel:true}))};d.cfg.columns.find(c=>c.key==='plant').excel=false");let x=await trip(p,"T.forEach(x=>{if(x['공급사']==='한빛케미칼'&&x['원자재명']==='PGMEA')x['규격']='새 규격'});return T");P(x,r=>/한빛.*PGMEA/.test(r));ok(x.rows.filter(r=>/한빛.*PGMEA/.test(r)).every(r=>/새 규격/.test(r)),'규격은 두 공장에 모두');
x=await trip(p,"T.forEach(x=>{if(x['공급사']==='한빛케미칼')x['공급사']=x['제조사']='한빛머티'});return T");P(x,r=>/한빛/.test(r));ok(x.ren.length===1&&x.rows.filter(r=>/한빛케미칼/.test(r)).length===0,'업체 이름 바꾸기가 모든 줄에')},
/* 공장 있는 줄 + 공장 없는 줄 */
async blankMix(b){const p=await S(b);await mod(p,"d.rows.push(Object.assign({},d.rows[2],{id:'rb',plant:''}))");let x=await trip(p,"T.forEach(x=>{if(x['공급사']==='한빛케미칼'&&x['원자재명']==='NMP')x['규격']='새 규격'});return T");P(x,r=>/NMP/.test(r));ok(x.rows.filter(r=>/NMP/.test(r)).every(r=>/새 규격/.test(r)),'규격은 두 줄에 모두');
x=await trip(p,"T.forEach(x=>{if(x['공급사']==='한빛케미칼')x['공급사']=x['제조사']='한빛머티'});return T");P(x,r=>/한빛/.test(r));ok(x.ren.length===1&&x.rows.filter(r=>/한빛케미칼/.test(r)).length===0,'업체 이름 바꾸기가 모든 줄에')},
/* 업체 없는 원자재의 담당자·코드 */
async noSup(b){const p=await S(b);await mod(p,"['A공장','B공장'].forEach((q,i)=>d.rows.push({id:'rn'+i,supplier:'',name:'무명 원료',category:'용제',plant:q,itemCode:'',spec:'',memo:'',code:'C'+i,contact:'담당'+i,at:'2026-12-22'}))");const x=await trip(p);P(x,r=>/무명/.test(r));ok(x.n.upd===0,'고치지 않고 다시 넣으면 모두 같은 줄 '+JSON.stringify(x.n))}
});
