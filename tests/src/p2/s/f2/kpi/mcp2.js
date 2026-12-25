/* AI 연결 프로그램: 공급사·제조사라는 말, '미지정' 받기, 제조사를 모른다는 안내, 예전 구성의 이름 */
const fs=require('fs'),cp=require('child_process'),http=require('http'),F=__dirname+'/',J=JSON.stringify;let bad=0,n=0;const ok=(c,t,v)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t+(v===undefined?'':' → '+(typeof v==='string'?v:J(v)).slice(0,700)))};
const port=18796,D=F+'mcpd';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.writeFileSync(D+'/config.json',J({key:'testkey',port,lan:false}));const c=cp.spawn('node',['@WORK@/p2/repo/mcp/sqe_mcp.js'],{env:Object.assign({},process.env,{SQE_MCP_DATA:D})});
const req=(p,b)=>new Promise((y,z)=>{const s=J(b),r=http.request({host:'127.0.0.1',port,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(s)}},x=>{let t='';x.on('data',d=>t+=d);x.on('end',()=>y({code:x.statusCode,j:JSON.parse(t||'{}')}))});r.on('error',z);r.end(s)});let id=0;
const rpc=async(m,p)=>(await req('/mcp/testkey',{jsonrpc:'2.0',id:++id,method:m,params:p||{}})).j.result,call=async(name,args)=>{const r=await rpc('tools/call',{name,arguments:args||{}});const t=r.content[0].text;return r.isError?{err:t}:JSON.parse(t)},portal=(a,b)=>req('/portal/testkey/'+a,Object.assign({client:'c1'},b));
const NO='(협력사 미지정)',st=JSON.parse(fs.readFileSync(F+'snap2.json','utf8'));
(async()=>{try{for(let i=0;i<60;i++){try{await portal('hello',{});break}catch(e){await new Promise(r=>setTimeout(r,50))}}
 const rm=st.rm,au=st.audit;rm.materials[0].suppliers.push({name:NO,code:''});rm.issues[0].materialId=rm.materials[0].id;rm.issues[0].supplier=NO;rm.issues[1].supplier=NO;rm.issues[1].materialId='';
 await portal('push',{done:{rm:0,audit:0},rm,audit:au});
 const init=await rpc('initialize',{protocolVersion:'2025-06-18'});ok(init.serverInfo.version==='1.3.0','버전 '+init.serverInfo.version);ok(/raw data에서 확인/.test(init.instructions)&&/짐작하지 말고 모른다고/.test(init.instructions),'안내문: 제조사와 공급사가 이어진 것은 모른다고 답함',init.instructions);
 const T=(await rpc('tools/list')).tools,t=n=>T.find(x=>x.name===n);ok(!/협력사|업체/.test(J(T)),'도구 설명에 협력사·업체라는 말이 없음',(J(T).match(/.{0,30}(협력사|업체).{0,20}/)||[])[0]);
 ok(/제조사\(만드는 회사\)가 적혀 있지 않습니다/.test(t('search_issues').description)&&/알 수 없/.test(t('get_issue').description),'이슈 도구: 제조사는 모른다',t('get_issue').description);ok(/공급사/.test(t('search_issues').inputSchema.properties.supplier.description)&&/제조사/.test(t('search_audits').inputSchema.properties.supplier.description)&&/issues는 공급사/.test(t('summarize').inputSchema.properties.supplier.description),'입력 칸 supplier의 설명',t('summarize').inputSchema.properties.supplier.description);
 for(const q of ['(협력사 미지정)','협력사 미지정','(공급사 미지정)','공급사 미지정','공급사미지정']){const x=await call('search_issues',{supplier:q});ok(x['건수']===2&&x['목록'].every(y=>y['공급사']==='공급사 미지정'),'공급사로 찾기 "'+q+'"',x['건수'])}
 let x=await call('search_issues',{query:'공급사 미지정'});ok(x['건수']===2,'찾을 말로도',x['건수']);x=await call('get_issue',{no:rm.issues[0].no});ok(x['공급사']==='공급사 미지정'&&!J(x).includes('협력사 미지정'),'자세히',x['공급사']);
 x=await call('summarize',{what:'issues',group_by:'supplier'});ok(x['공급사별 건수']['공급사 미지정']===2&&!J(x).includes('협력사'),'건수 집계',x);x=await call('summarize',{what:'audits',group_by:'supplier'});ok(!!x['제조사별 건수'],'AUDIT 집계',x);
 x=await call('portal_info');ok(!J(x).includes('협력사 미지정')&&Array.isArray(x.AUDIT['제조사'])&&J(x).includes('공급사 미지정'),'구성 보기',x.AUDIT['제조사']);
 /* 받을 때: 저장값은 예전 그대로 */
 const ops=()=>JSON.parse(fs.readFileSync(D+'/portal.json','utf8')).ops,base={source:rm.lists.sources[0],plant:'A공장',description:'시험',severity:'중',issueType:rm.lists.issueTypes[0],owner:'김'};
 for(const q of ['공급사 미지정','(협력사 미지정)']){x=await call('create_issue',Object.assign({material:rm.materials[0].name,supplier:q},base));const o=ops().filter(o=>o.coll==='issues'&&o.add).pop();ok(o&&o.add.supplier===NO&&x['등록 내용']['공급사']==='공급사 미지정','등록 "'+q+'" → 저장값은 '+(o&&o.add.supplier),x.err||x['결과'])}
 x=await call('update_issue',{no:rm.issues[0].no,supplier:rm.materials[0].suppliers[0].name});ok(/^공급사: 공급사 미지정 → /.test(x['바뀐 내용'][0]),'고칠 때의 글',x['바뀐 내용']);x=await call('update_issue',{no:rm.issues[0].no,supplier:'공급사 미지정'});ok(ops().pop().set.supplier===NO,'미지정으로 고쳐도 저장값은 예전 그대로',x['바뀐 내용']);
 x=await call('create_issue',Object.assign({material:rm.materials[0].name,supplier:'모르는곳'},base));ok(/의 공급사에 "모르는곳"/.test(x.err),'모르는 공급사',x.err);
 /* AUDIT */
 x=await call('create_audit',{supplier:'온새미테크없음',date:'2026-12-24'});ok(/만드는 제조사로 적습니다/.test(x.err),'모르는 제조사',x.err);x=await call('search_suppliers',{query:'아토캠'});ok(x['목록'].length===1&&x['목록'][0]['제조사']==='아토캠','제조사 찾기',x['목록']);
 x=await call('search_audits',{supplier:'한빛'});ok(x['목록'][0]['제조사']==='한빛케미칼'&&!('협력사' in x['목록'][0]),'AUDIT 찾기',x['목록'][0]);
 /* 예전 구성의 기본 이름 */
 const f=v4=>{const a=JSON.parse(J(au));a.cfg={fields:[{key:'date',label:'시행일',type:'date'},{key:'theirs',label:'협력사 참석자',type:'text'}],layout:[]};if(v4)a.cfg.v4=1;return a};
 for(const [v,w] of [[0,'제조사 참석자'],[1,'협력사 참석자']]){await portal('push',{done:{rm:0,audit:0},audit:f(v)});x=await call('get_audit',{no:au.audits[0].no});ok(w in x,'AUDIT 구성의 이름 '+(v?'(새 판에서 일부러 지은 것은 그대로)':'(예전 기본 이름)'),Object.keys(x))}
 ok(!fs.existsSync(D+'/error.log'),'오류 기록 없음');
}catch(e){bad++;console.log('FAIL',e.stack)}c.kill();console.log('--- '+n+'개 중 실패 '+bad);process.exit(bad?1:0)})();
