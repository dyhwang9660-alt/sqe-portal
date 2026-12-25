/* 진짜 포털(브라우저) ↔ AI 연결 프로그램(127.0.0.1). 사이트 주소는 이 PC의 파일로 대신 답하고 밖으로는 나가지 않는다.
   node z3.js        지금 포털 그대로 / node z3.js mat   포털이 raw data도 보내게 고친 사본 */
const fs=require('fs'),cp=require('child_process'),http=require('http');const {chromium,seed}=require('@WORK@/p2/s/aud/kit.js');
const MAT=process.argv[2]==='mat',R='@WORK@/p2/repo',O='https://dyhwang9660-alt.github.io',D=__dirname+'/mcpe2e',port=18795;let bad=0,n=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',t)};
fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D);fs.writeFileSync(D+'/config.json',JSON.stringify({key:'testkey',port,lan:false}));
const c=cp.spawn('node',[R+'/mcp/sqe_mcp.js'],{env:{...process.env,SQE_MCP_DATA:D}});let id=0;
const req=(p,b)=>new Promise((y,z)=>{const s=JSON.stringify(b),r=http.request({host:'127.0.0.1',port,path:p,method:'POST',headers:{'Content-Type':'application/json','Content-Length':Buffer.byteLength(s)}},x=>{let t='';x.on('data',d=>t+=d);x.on('end',()=>y(JSON.parse(t||'{}')))});r.on('error',z);r.end(s)});
const call=async(name,a)=>{const r=await req('/mcp/testkey',{jsonrpc:'2.0',id:++id,method:'tools/call',params:{name,arguments:a||{}}});const t=r.result.content[0].text;return r.result.isError?{err:t}:JSON.parse(t)};
(async()=>{const b=await chromium.launch();const cx=await b.newContext({viewport:{width:1440,height:900}});const out=[];
await cx.route(u=>!u.href.startsWith('http://127.0.0.1:'+port),r=>{const u=r.request().url();if(!u.startsWith(O)){out.push(u);return r.abort()}let f=R+decodeURIComponent(new URL(u).pathname);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});let s=fs.readFileSync(f);
 if(MAT&&f.endsWith('SQE_portal.html')){s=s.toString();const a="    if (!Object.keys(now).length) return Promise.resolve();\n    var me = run;";if(s.split(a).length!==2)throw Error('자리 없음');s=s.replace(a,"    var mat = lsGet(MD.KEY); if (mat && sent.mat !== mat) { now.mat = mat; b += ',\"mat\":' + mat; }\n"+a)}
 r.fulfill({body:s,contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
await cx.grantPermissions(['local-network-access'],{origin:O}).catch(()=>{});
const p=await cx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(O+'/SQE_portal.html');await p.waitForTimeout(700);await p.evaluate(()=>localStorage.clear());await p.evaluate(seed);await p.evaluate(o=>localStorage['sqe-ai']=JSON.stringify(o),{url:'http://127.0.0.1:'+port,key:'testkey',client:'c1'});
await p.evaluate(()=>{const d=JSON.parse(localStorage['sqe-mat-v1']);d.rows.forEach(r=>{if(r.supplier==='온새미테크')r.off='2026-12-20'});localStorage['sqe-mat-v1']=JSON.stringify(d)});
await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>location.hash='#/ai');await p.waitForTimeout(700);ok(/연결됨/.test(await p.textContent('#view')),'포털이 이 PC의 프로그램에 연결됨');
const J=k=>p.evaluate(k=>JSON.parse(localStorage[k]),k),mat=await J('sqe-mat-v1'),rm=await J('rm-issue-manager-v2');ok(fs.existsSync(D+'/portal.json')&&(!!JSON.parse(fs.readFileSync(D+'/portal.json')).mat)===MAT,'사본에 raw data '+(MAT?'있음':'없음 (지금 포털은 보내지 않음)'));
/* 품목코드: 이슈 여럿을 raw data와 견준다 */
const N=s=>String(s||'').replace(/\(주\)|㈜|주식회사|\s+/g,'').toLowerCase();let good=0,diff=[],end=0;
for(const it of rm.issues.slice(0,40)){const m=rm.materials.find(x=>x.id===it.materialId);let l=mat.rows.filter(r=>N(r.category)===N(m.category)&&N(r.name)===N(m.name)&&N(r.supplier)===N(it.supplier));if(it.plant){const h=l.filter(r=>N(r.plant)===N(it.plant));l=h.length?h:l.filter(r=>!r.plant)}const want=[...new Set(l.map(r=>r.itemCode).filter(Boolean))].join(', '),g=await call('get_issue',{no:it.no});const got=g['품목코드']||'';if(got===want)good++;else diff.push(it.no+' '+want+' ≠ '+got);if(g['거래 종료'])end++}
console.log('    품목코드가 raw data와 같은 이슈',good,'/ 다른 것',diff.length,diff.slice(0,3),'거래 종료 표시',end);if(MAT)ok(!diff.length,'그 공장의 raw data 품목코드와 모두 같음');else ok(diff.every(x=>/공장마다 다를 수 있음|≠ $/.test(x)),'raw data를 못 받으면 공장마다 다를 수 있다고 적음');
/* 끝난 업체를 찾기·등록 */
const s=await call('search_suppliers',{query:'(주)온새미테크'});ok(/거래가 종료/.test(JSON.stringify(s)),'업체 찾기: '+JSON.stringify((s['목록']||[])[0]).slice(0,170));ok(!/CHEMICAL/i.test(JSON.stringify(s)),'CHEMICAL 없음');
const m=rm.materials.find(x=>x.suppliers.some(y=>y.name==='온새미테크'));const opt={material:m.name,supplier:'㈜온새미테크',plant:'C공장',description:'AI가 넣은 시험 이슈',source:rm.lists.sources[0],severity:'중',issueType:rm.lists.issueTypes[0],owner:'김'};const r=await call('create_issue',opt);console.log('    ',JSON.stringify(r).slice(0,420));
await p.waitForTimeout(1500);const rm2=await J('rm-issue-manager-v2'),nw=rm2.issues.filter(x=>!rm.issues.some(y=>y.id===x.id));ok(nw.length===1&&nw[0].supplier==='온새미테크'&&/거래/.test(r['거래 종료']||''),'포털 자료에 들어감: '+(nw[0]&&[nw[0].no,nw[0].supplier,nw[0].plant].join(' '))+' · 막지 않고 알림');
const sups=x=>x.materials.find(y=>y.id===m.id).suppliers.map(z=>z.name).join();ok(sups(rm2)===sups(rm),'협력사가 둘로 늘지 않음 '+sups(rm2));
/* raw data만 바뀌어도 사본이 따라오는지 */
if(MAT){await p.evaluate(()=>location.hash='#/app/mat/list');await p.waitForTimeout(1500);const f=p.frames().find(x=>/materials/.test(x.url()));await f.evaluate(()=>{const d=JSON.parse(localStorage['sqe-mat-v1']);d.rows.forEach(r=>{if(r.supplier==='한빛케미칼')r.itemCode='NEW-9'});localStorage['sqe-mat-v1']=JSON.stringify(d)});await p.waitForTimeout(1500);const k=JSON.parse(fs.readFileSync(D+'/portal.json'));ok(k.mat.rows.some(x=>x.itemCode==='NEW-9'),'raw data를 고치면 사본도 바뀜')}
/* 끊으면 지움 */
await p.evaluate(()=>location.hash='#/ai');await p.waitForTimeout(500);await p.click('[data-ai="off"]');await p.waitForTimeout(700);const k=JSON.parse(fs.readFileSync(D+'/portal.json'));ok(!k.rm&&!k.audit&&!k.mat,'연결을 끊으면 사본을 모두 지움');
ok(!errs.length,'화면 오류 '+errs);console.log('    막은 바깥 주소',[...new Set(out)].slice(0,5));await b.close()})().catch(e=>{bad++;console.log('ERR',e)}).then(()=>{c.kill();console.log('--- '+n+'개 중 실패 '+bad);process.exit()});
