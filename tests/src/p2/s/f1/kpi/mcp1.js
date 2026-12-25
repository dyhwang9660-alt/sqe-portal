/* AI 연결 프로그램: 이 PC 안(127.0.0.1)에서만 켜고, 포털인 척 자료를 넘긴 뒤 도구를 불러 본다 */
const fs=require('fs'),path=require('path'),cp=require('child_process'),http=require('http');
const F='@WORK@/p2/s/f1/kpi/',snap=JSON.parse(fs.readFileSync('@WORK@/p2/s/aud/lA/snap.json','utf8'));
let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
function start(file,port){const D=F+'mcpd'+port;fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.writeFileSync(D+'/config.json',JSON.stringify({key:'testkey',port,lan:false}));
const c=cp.spawn('node',[file],{env:Object.assign({},process.env,{SQE_MCP_DATA:D})});
const req=(p,b)=>new Promise((y,z)=>{const s=JSON.stringify(b),r=http.request({host:'127.0.0.1',port,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(s)}},x=>{let t='';x.on('data',d=>t+=d);x.on('end',()=>y({code:x.statusCode,j:JSON.parse(t||'{}')}))});r.on('error',z);r.end(s)});
let id=0;return {c,D,portal:(a,b)=>req('/portal/testkey/'+a,Object.assign({client:'c1'},b)),call:async(name,args)=>{const r=await req('/mcp/testkey',{jsonrpc:'2.0',id:++id,method:'tools/call',params:{name,arguments:args||{}}});const t=r.j.result.content[0].text;return r.j.result.isError?{err:t}:JSON.parse(t)},rpc:(m,p)=>req('/mcp/testkey',{jsonrpc:'2.0',id:++id,method:m,params:p||{}}).then(r=>r.j.result)}}
const up=async s=>{for(let i=0;i<60;i++){try{await s.portal('hello',{});return}catch(e){await new Promise(r=>setTimeout(r,50))}}throw Error('안 켜짐')};
const rows=[];snap.issue.materials.forEach(m=>m.suppliers.forEach(s=>['A공장','B공장','C공장'].forEach((p,i)=>{const r={id:'r'+rows.length,category:m.category,name:m.name,supplier:s.name,plant:p,itemCode:i===2?'':s.code+'-'+p[0],memo:'비밀 메모',spec:'규격'};if(s.off||(s.name==='미르포장'&&p==='B공장'))r.off='2026-10-01';rows.push(r)})));
(async()=>{const a=start('@WORK@/p2/repo/mcp/sqe_mcp.js',18791),o=start(F+'orig_mcp.js',18792);try{await up(a);await up(o);
ok((await a.rpc('initialize',{protocolVersion:'2025-06-18'})).serverInfo.version==='1.3.0','버전 1.3.0');
for(const s of [a,o]){const r=await s.portal('push',{done:{rm:0,audit:0},rm:snap.issue,audit:snap.audit});ok(r.code===200,'예전 포털처럼 raw data 없이 보내도 받음')}
/* 도구 목록과 답이 예전과 같은지 (바꾼 것 말고) */
const strip=x=>JSON.stringify(x,(k,v)=>k==='description'||k==='title'?undefined:v);      /* 설명의 글은 일부러 바꿨다(공급사·제조사, 완료일) */
const word=(x,w)=>JSON.stringify(x).replace(/협력사 참석자/g,'제조사 참석자').replace(/"협력사(별 건수)?"/g,'"'+w+'$1"');
ok(strip(await a.rpc('tools/list'))===strip(await o.rpc('tools/list')),'도구 이름·입력 칸은 예전 그대로');
for(const [t,g] of [['portal_info',{}],['search_issues',{limit:200}],['search_audits',{limit:200}],['search_findings',{}],['search_plans',{}],['summarize',{what:'issues',group_by:'supplier'}],['summarize',{what:'audits',group_by:'category'}]]){const x=await a.call(t,g),y=await o.call(t,g);ok(!x.err&&JSON.stringify(x)===word(y,/issues/.test(t+g.what)?'공급사':'제조사'),t+' 답이 예전과 같음 (공급사·제조사라는 말 말고)')}
/* 이름 견주기 */
for(const q of ['(주)한빛케미칼','㈜한빛케미칼','주식회사 한빛케미칼','한빛 케미칼','한빛케미칼(주)']){const x=await a.call('search_suppliers',{query:q});ok(x['건수']===1&&x['목록'][0]['제조사']==='한빛케미칼',q+' → '+JSON.stringify((x['목록']||[]).map(y=>y['제조사'])));}
ok((await o.call('search_suppliers',{query:'(주)한빛케미칼'}))['건수']===0,'(견줌) 고치기 전에는 (주)를 붙이면 못 찾음');
{const i=(await a.call('search_issues',{supplier:'(주)한빛케미칼',limit:200}))['건수'],j=(await a.call('search_issues',{supplier:'한빛케미칼',limit:200}))['건수'];ok(i===j&&i>0,'이슈 찾기도 같은 업체로 '+i+'='+j)}
const all=(await a.call('search_suppliers',{limit:200}))['목록'];ok(!/CHEMICAL|chemical/i.test(JSON.stringify(all)),'업체를 찾은 답에 CHEMICAL 없음');ok(all.some(x=>x['공급사코드']==='V-100')&&!/업체 ?코드/.test(JSON.stringify(all)),'공급사코드로 적음');
ok(/종료/.test(all.find(x=>x['제조사']==='온새미테크')['거래 종료']||''),'온새미테크: '+all.find(x=>x['제조사']==='온새미테크')['거래 종료']);
ok(!all.find(x=>x['제조사']==='한빛케미칼')['거래 종료'],'거래 중인 업체에는 없음');
console.log('     가온글라스 원자재:',JSON.stringify(all.find(x=>x['제조사']==='가온글라스')['원자재']));ok(/2116 글라스클로스 \(.*거래 종료\)/.test(JSON.stringify(all.find(x=>x['제조사']==='가온글라스')['원자재'])),'끝난 원자재에만 거래 종료');
/* 품목코드: raw data를 못 받았을 때 */
const it=snap.issue.issues.find(i=>i.plant==='A공장'&&i.supplier==='한빛케미칼'),m=snap.issue.materials.find(x=>x.id===it.materialId);
let g=await a.call('get_issue',{no:it.no});ok(/공장마다 다를 수 있음/.test(g['품목코드']||''),'raw data가 없으면: '+g['품목코드']);
/* 받았을 때 */
await a.portal('push',{done:{rm:0,audit:0},mat:{rows,lists:{}}});g=await a.call('get_issue',{no:it.no});ok(g['품목코드']===m.suppliers.find(s=>s.name==='한빛케미칼').code+'-A','raw data를 받으면 그 공장 것: '+g['품목코드']);
const itC=snap.issue.issues.find(i=>i.plant==='C공장'&&i.supplier);if(itC){g=await a.call('get_issue',{no:itC.no});ok(!('품목코드' in g),'그 공장에 품목코드가 없으면 비움 (다른 공장 것을 적지 않음)')}
const f=JSON.parse(fs.readFileSync(a.D+'/portal.json','utf8'));ok(f.mat.rows.length===rows.length&&!/비밀 메모|규격/.test(JSON.stringify(f.mat)),'사본에는 필요한 칸만 (메모·규격은 두지 않음)');
/* 거래 종료 업체에 이슈 등록 */
const base={source:snap.issue.lists.sources[0],description:'시험',severity:'중',issueType:snap.issue.lists.issueTypes[0],owner:'김'};
let r=await a.call('create_issue',Object.assign({material:'DICY 경화제',supplier:'㈜온새미테크',plant:'A공장'},base));console.log('    ',JSON.stringify(r).slice(0,420));ok(/등록\. /.test(r['결과']||'')&&/거래가 모두 종료/.test(r['거래 종료']||'')&&r['등록 내용']['공급사']==='온새미테크','끝난 업체: 막지 않고 알림, 이름도 하나로');
r=await a.call('create_issue',Object.assign({material:'PET 이형필름',supplier:'미르포장',plant:'B공장'},base));ok(/B공장에서/.test(r['거래 종료']||''),'한 공장만 끝난 업체: '+r['거래 종료']);
r=await a.call('create_issue',Object.assign({material:'PET 이형필름',supplier:'미르포장',plant:'A공장'},base));ok(r['결과']&&!('거래 종료' in r),'거래 중인 공장에는 없음');
r=await a.call('create_issue',Object.assign({material:'PGMEA',supplier:'(주)한빛케미칼',plant:'A공장'},base));ok(r['등록 내용']['공급사']==='한빛케미칼','(주)를 붙여 보내도 새 업체가 되지 않음');
r=await a.call('create_issue',Object.assign({material:'PGMEA',supplier:'처음본업체',plant:'A공장',itemCode:'NEW-1'},base));ok(r.err&&/allow_new/.test(r.err),'모르는 이름은 지금처럼 확인을 먼저');
r=await a.call('create_issue',Object.assign({material:'PGMEA',supplier:'처음본업체',plant:'A공장',itemCode:'NEW-1',allow_new:true},base));const ops=JSON.parse(fs.readFileSync(a.D+'/portal.json','utf8')).ops;const pu=ops.find(x=>x.push&&x.push.suppliers);
ok(r['결과']&&JSON.stringify(pu.push)==='{"suppliers":{"name":"처음본업체","code":"NEW-1"}}'&&pu.coll==='materials','포털에 보내는 모양 그대로 '+JSON.stringify(pu.push));
r=await a.call('update_issue',{no:it.no,material:'DICY 경화제',supplier:'온새미테크'});ok(/종료/.test(r['거래 종료']||''),'고쳐서 끝난 업체가 되어도 알림');r=await a.call('update_issue',{no:it.no,owner:'박'});ok(r['결과']&&!('거래 종료' in r),'다른 칸만 고치면 알리지 않음');
/* 모양이 다른 mat 은 무시, 끊으면 사본 삭제 */
await a.portal('push',{done:{rm:0,audit:0},mat:{rows:'x'}});g=await a.call('get_issue',{no:it.no});ok(!g.err,'깨진 raw data는 무시');
await a.portal('bye',{});const z=JSON.parse(fs.readFileSync(a.D+'/portal.json','utf8'));ok(!z.mat&&!z.rm,'연결을 끊으면 raw data 사본도 지움');
ok(!fs.existsSync(a.D+'/error.log'),'오류 기록 없음');
}catch(e){bad++;console.log('ERR',e.stack)}a.c.kill();o.c.kill();console.log('--- '+n+'개 중 실패 '+bad);process.exit(bad?1:0)})();
