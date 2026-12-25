// 공용. ROOT=old면 고치기 전 판(pc/base_repo), 아니면 지금 판(pc/repo)
const {chromium}=require(process.env.PW||'playwright');const fs=require('fs');const D=__dirname+'/';exports.D=D;const S='@WORK@/p2/s/',R={old:S+'../base_repo/',new:S+'../repo/',prev:D+'prev/'};
let bad=0,n=0;exports.ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(c||x===undefined?'':' → '+JSON.stringify(x).slice(0,1200)));return !!c};
exports.seed1=require(S+'aud/seed.js');exports.seed2=require(S+'aud/seed2.js');exports.old=process.env.ROOT==='old';
exports.K={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
exports.data=f=>'(()=>{localStorage.clear();const o='+fs.readFileSync(D+'data/'+f+'.json','utf8')+';for(const k in o)localStorage.setItem(k,o[k])})()';
exports.ctx=async(b,o={})=>{const c=await b.newContext({viewport:o.vp||{width:1440,height:900},acceptDownloads:true,reducedMotion:o.rm===false?'no-preference':'reduce'});c.reqs=[];c.ver=o.root||process.env.ROOT||'new';
 await c.route('http://m.test/**',r=>{const u=r.request().url();c.reqs.push(u.replace('http://m.test/',''));const p=decodeURIComponent(new URL(u).pathname);if(p==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});const f=R[c.ver]+p.slice(1);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
 return c};
exports.tab=async(c,u,t=900)=>{const p=await c.newPage();p.setDefaultTimeout(7000);p.dlg=[];p.on('dialog',d=>{p.dlg.push(d.message());d.accept().catch(()=>{})});p.on('pageerror',e=>exports.ok(false,'화면 오류 '+e.message));p.on('console',m=>{if(/warning|error/.test(m.type())&&!/404/.test(m.text()))exports.ok(false,'콘솔 '+m.text())});await p.goto('http://m.test/'+u);await p.waitForTimeout(t);return p};
/* 자료를 넣고 연 화면. seed: 함수나 글, patch: 그 뒤에 할 일(함수) */
exports.start=async(b,u,o={})=>{const c=await exports.ctx(b,o),p=await exports.tab(c,'pages/materials.html',500);await p.evaluate(()=>localStorage.clear());if(o.seed!==0)await p.evaluate(o.seed||exports.seed1);if(o.patch)await p.evaluate(o.patch,o.arg);await p.goto('http://m.test/blank');await p.goto('http://m.test/'+u);await p.waitForTimeout(o.t||900);return p};
exports.frame=(p,k)=>p.frames().find(f=>f.url().includes('/pages/'+{mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'}[k]+'.html'));
exports.go=async(p,h,w=600)=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(w)};
exports.hash=p=>p.evaluate(()=>decodeURIComponent(location.hash));exports.get=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),exports.K[k]);
exports.run=async(name,fn)=>{const b=await chromium.launch(),t0=Date.now();try{await fn(b)}catch(e){exports.ok(false,'멈춤 '+e.stack.split('\n').slice(0,6).join(' | '))}await b.close();console.log(`-- ${name} ${n-bad}/${n} (${Date.now()-t0}ms) 실패 ${bad}`);process.exit(bad?1:0)};
/* 엑셀을 받아 { 시트: [[칸…]…] } 로 */
exports.dl=async(p,sel,f,pick)=>{const w=p.waitForEvent('download',{timeout:20000}).catch(()=>0);await p.locator(sel).first().click();if(pick){await p.waitForTimeout(400);for(const s of [].concat(pick))if(await p.locator(s).count())await p.locator(s).first().click()}const d=await w;if(!d)throw Error('엑셀을 못 받음 '+f);const g=D+'out/'+f+'.xlsx';await d.saveAs(g);return g};
exports.sheets=f=>JSON.parse(require('child_process').execFileSync('python3',['-I',D+'xl.py',f],{maxBuffer:1e9}));
exports.oxv=fs_=>{const o=require('child_process').spawnSync('dotnet',['@WORK@/oxv/bin/Release/net8.0/oxv.dll',...fs_]);return o.stdout.toString()+o.stderr.toString()};

exports.pick=v=>v==='now'?(process.env.ROOT||'new'):v;
/* 구성 편집을 화면에서 눌러 고친다. ['tab',탭] ['new',이름] ['name',항목,이름] ['tg',탭,항목] ['reset'] */
exports.ce=async(p,ops)=>{const back=async()=>{const e=p.locator('.ce-panel [data-ce="all"]');if(await e.count())await e.first().click()};for(const o of ops){
 if(o[0]==='tab'){await exports.go(p,'#/config/'+o[1],250);continue}
 if(o[0]==='reset'){await p.locator('[data-ce="reset"]').first().click();await p.waitForTimeout(80);continue}
 await back();if(o[0]==='tg'){await p.locator('.ce-panel [data-ce="tg:'+o[1]+':'+o[2]+'"]').first().click();await p.waitForTimeout(80);continue}
 await p.locator(o[0]==='new'?'[data-ce="new"]':'.ce-panel [data-ce="sel:'+o[1]+'"]').first().click();await p.waitForTimeout(60);await p.locator('#ce-nm').fill(o[0]==='new'?o[1]:o[2]);await p.keyboard.press('Tab');await p.waitForTimeout(80)}};
exports.cfgHeads=async(p,tabs)=>{const o={};for(const t of tabs){await exports.go(p,'#/config/'+t,250);o[t]=await p.evaluate(t=>t==='excel'?[...document.querySelectorAll('.ce-xl tr.hd th')].slice(1).map(e=>e.innerText.trim().replace(/\s+/g,' ')):[...document.querySelectorAll('.ce-ls thead th')].flatMap(e=>e.innerText.trim().split(/\s*·\s*|\n/)).map(s=>s.trim()).filter(Boolean),t)}return o};
