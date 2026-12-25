/* 연결5: AI 연결에서 진행 중인 이슈의 완료일. 이 PC 안(127.0.0.1)에서만 켠다 */
const fs=require('fs'),cp=require('child_process'),http=require('http');const S='@WORK@/p2/s',V=process.env.VER||'new',FILE=V==='old'?__dirname+'/old/mcp/sqe_mcp.js':'@WORK@/p2/repo/mcp/sqe_mcp.js';
const snap=()=>JSON.parse(fs.readFileSync(S+'/aud/lA/snap.json','utf8'));let bad=0,n=0;const ok=(c,t,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t+(x===undefined?'':' → '+(typeof x==='string'?x:JSON.stringify(x)).slice(0,420)))};
const port=V==='old'?18971:18970,Dd=__dirname+'/mcpd'+port;fs.rmSync(Dd,{recursive:true,force:true});fs.mkdirSync(Dd,{recursive:true});fs.writeFileSync(Dd+'/config.json',JSON.stringify({key:'testkey',port,lan:false}));
const c=cp.spawn('node',[FILE],{env:Object.assign({},process.env,{SQE_MCP_DATA:Dd})});
const req=(p,b)=>new Promise((y,z)=>{const s=JSON.stringify(b),r=http.request({host:'127.0.0.1',port,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(s)}},x=>{let t='';x.on('data',d=>t+=d);x.on('end',()=>y({code:x.statusCode,j:JSON.parse(t||'{}')}))});r.on('error',z);r.end(s)});
let id=0;const portal=(a,b)=>req('/portal/testkey/'+a,Object.assign({client:'c1'},b)),call=async(name,args)=>{const r=await req('/mcp/testkey',{jsonrpc:'2.0',id:++id,method:'tools/call',params:{name,arguments:args||{}}});const t=r.j.result.content[0].text;return r.j.result.isError?{err:t}:JSON.parse(t)};
const nops=()=>{try{return JSON.parse(fs.readFileSync(Dd+'/portal.json','utf8')).ops.length}catch(e){return 0}},stored=no=>JSON.parse(fs.readFileSync(Dd+'/portal.json','utf8')).rm.issues.find(i=>i.no===no);
(async()=>{try{for(let i=0;i<60;i++){try{await portal('hello',{});break}catch(e){await new Promise(r=>setTimeout(r,50))}}
 const d=snap().issue;const open=d.issues.filter(i=>i.status!=='완료'),fin=d.issues.filter(i=>i.status==='완료');open[1].closeDate='2026-10-07';/* 예전에 되돌려 남은 완료일 */await portal('push',{done:{rm:0,audit:0},rm:d});const A=open[0].no,B=open[1].no,C=fin[0].no;
 let r=await call('get_issue',{no:B});ok(!('완료일' in r)&&(r['비어 있는 항목']||[]).includes('완료일'),'진행 중인 이슈의 남은 완료일은 보이지 않음 (get_issue)',[r['진행 상태'],r['완료일']]);
 r=(await call('search_issues',{query:B}))['목록'][0];ok(r&&!('완료일' in r),'search_issues도',r&&r['완료일']);r=await call('search_issues',{query:'2026-10-07'});ok(!r['목록'].some(x=>x['번호']===B),'보이지 않는 완료일로는 찾아지지 않음',r['건수']);
 r=await call('get_issue',{no:C});ok(r['완료일']===fin[0].closeDate,'완료한 이슈의 완료일은 그대로',r['완료일']);
 let k=nops();r=await call('update_issue',{no:A,closeDate:'2026-12-23'});ok(r.err&&/완료로 함께 바꿔/.test(r.err)&&nops()===k,'진행 중인 이슈에 완료일만 → 저장하지 않고 알림',r);
 k=nops();r=await call('update_issue',{no:C,status:'진행중',closeDate:'2026-12-23'});ok(r.err&&nops()===k,'진행중으로 바꾸면서 완료일 → 저장하지 않음',r);
 r=await call('update_issue',{no:B,closeDate:''});ok(r.err&&/바뀌는 내용이 없/.test(r.err)&&stored(B).closeDate==='2026-10-07','빈 완료일을 비우라고 하면 바뀌는 것 없음 (남은 값은 지우지 않음)',r);
 r=await call('update_issue',{no:A,owner:'박OO',closeDate:''});ok(!r.err&&!/완료일/.test(JSON.stringify(r['바뀐 내용'])),'다른 칸과 함께 빈 완료일이 와도 그 칸만',r);
 r=await call('update_issue',{no:B,owner:'최OO'});ok(!r.err&&stored(B).closeDate==='2026-10-07','다른 칸만 고치면 남은 값은 그대로');
 r=await call('update_issue',{no:B,status:'완료',closeDate:'2026-12-20'});ok(!r.err&&stored(B).closeDate==='2026-12-20'&&/완료일: \(빈칸\) → 2026-12-20/.test(JSON.stringify(r['바뀐 내용'])),'완료로 함께 바꾸면 적힘',r);r=await call('get_issue',{no:B});ok(r['완료일']==='2026-12-20','다시 보면 완료일이 있음');
 r=await call('update_issue',{no:B,closeDate:'2026-12-21'});ok(!r.err&&stored(B).closeDate==='2026-12-21','완료한 이슈는 완료일만 고칠 수 있음',r);
 r=await call('update_issue',{no:B,status:'진행중'});ok(!r.err&&!stored(B).closeDate,'진행중으로 되돌리면 완료일이 비워짐');
 r=await call('add_issue_progress',{no:B,text:'끝',status:'완료',date:'2026-12-22'});ok(!r.err&&(await call('get_issue',{no:B}))['완료일']==='2026-12-22','진행 이력으로 완료');
 const m=d.materials.find(x=>x.suppliers.length),base={material:m.name,category:m.category,supplier:m.suppliers[0].name,source:d.lists.sources[0],description:'시험',severity:'중',issueType:d.lists.issueTypes[0],owner:'김',plant:'A공장'};
 k=nops();r=await call('create_issue',Object.assign({closeDate:'2026-12-23'},base));ok(r.err&&/완료로 함께/.test(r.err)&&nops()===k,'새 이슈에 완료일만 → 등록하지 않고 알림',r);
 r=await call('create_issue',Object.assign({status:'완료',closeDate:'2026-12-23'},base));ok(!r.err&&r['등록 내용']['완료일']==='2026-12-23','완료로 함께 보내면 등록',r);r=await call('create_issue',base);ok(!r.err&&!('완료일' in r['등록 내용']),'완료일 없이 등록');
 /* 구성 편집에서 완료일을 필수로 해 두었을 때 */
 const e=snap().issue;e.fields=[['source','구분','select',1],['reportDate','등록일','date',1],['plant','공장','select',1],['description','이슈 내역','textarea',1],['status','진행 상태','status'],['owner','담당자','text'],['closeDate','완료일','date',1]].map(x=>Object.assign({key:x[0],label:x[1],type:x[2],required:x[3]},x[0]==='source'?{list:'sources'}:x[0]==='plant'?{list:'plants'}:{}));const g=e.issues.filter(i=>i.status!=='완료')[0];await portal('push',{done:{rm:999,audit:0},rm:e});r=await call('create_issue',base);ok(!r.err,'완료일이 필수여도 진행 중인 이슈는 등록됨',r);
 r=await call('create_issue',Object.assign({status:'완료'},base));console.log('     필수 + 완료 + 완료일 없음:',JSON.stringify(r).slice(0,200));r=await call('update_issue',{no:g.no,owner:'정OO',closeDate:''});ok(!r.err,'필수여도 진행 중이면 빈 완료일을 탓하지 않음',r);
 const t=(await req('/mcp/testkey',{jsonrpc:'2.0',id:++id,method:'tools/list',params:{}})).j.result.tools;for(const x of ['create_issue','update_issue'])ok(/완료한 이슈에만/.test(t.find(y=>y.name===x).inputSchema.properties.closeDate.description),x+' 칸 설명',t.find(y=>y.name===x).inputSchema.properties.closeDate.description);
 ok(!fs.existsSync(Dd+'/error.log'),'오류 기록 없음');
}catch(e){bad++;console.log('ERR',e.stack)}c.kill();console.log('--- '+n+'개 중 실패 '+bad);process.exit(bad?1:0)})();
