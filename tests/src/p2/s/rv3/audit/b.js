/* 브라우저 공용: OLD=1이면 AUDIT만 HEAD 것 */
const {chromium}=require('@WORK@/p2/s/m/lib.js'),fs=require('fs'),cp=require('child_process'),seed=require('@WORK@/p2/s/aud/seed.js');
const old=process.env.FILE?fs.readFileSync(process.env.FILE):process.env.OLD&&cp.execSync('git -C @WORK@/p2/repo show HEAD:pages/audit.html',{maxBuffer:1<<26});
const KS=exports.KS={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
let n=0,bad=0;const ok=exports.ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' → '+JSON.stringify(x)))};
exports.run=async(name,fn)=>{const b=await chromium.launch(),t0=Date.now(),c=await b.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',acceptDownloads:true});c.errs=[];
 await c.route('http://z.test/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname);if(p==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});const f='@WORK@/p2/repo'+p;if(old&&p==='/pages/audit.html')return r.fulfill({body:old,contentType:'text/html; charset=utf-8'});if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
 const kill=setTimeout(()=>{console.log('시간 넘김');process.exit(2)},57000);
 try{await fn(c)}catch(e){ok(false,'멈춤',e.stack.split('\n').slice(0,6).join(' | '))}finally{clearTimeout(kill);await b.close();console.log(`-- ${name}${old?(process.env.FILE?' [사본]':' [HEAD]'):''} ${n-bad}/${n} (${Date.now()-t0}ms)`)}};
exports.tab=async(c,u,t=900)=>{const p=await c.newPage();p.setDefaultTimeout(6000);p.dlg=[];p.ans=[];p.on('dialog',d=>{const a=p.ans.length?p.ans.shift():true;p.dlg.push(d.message());(a?d.accept():d.dismiss()).catch(()=>{})});p.on('pageerror',e=>c.errs.push(e.message));await p.goto('http://z.test/'+u);await p.waitForTimeout(t);return p};
exports.seeded=async(c,fn,arg)=>{const p=await exports.tab(c,'blank',50);await p.evaluate(seed);if(fn)await p.evaluate(fn,arg);return p};
exports.fill=p=>p.evaluate(()=>{localStorage.removeItem('zz');let lo=0,hi=12<<20;while(hi-lo>1){const m=(lo+hi)>>1;try{localStorage.setItem('zz','x'.repeat(m));lo=m}catch(e){hi=m}}localStorage.setItem('zz','x'.repeat(lo));return lo});
exports.free=p=>p.evaluate(()=>localStorage.removeItem('zz'));
exports.get=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KS[k]);
exports.mem=a=>a.evaluate(()=>JSON.parse(JSON.stringify(AU.st)));
exports.go=async(a,h,t=300)=>{await a.evaluate(h=>{location.hash=h},h);await a.waitForTimeout(t)};
exports.fr=(p,k)=>p.frames().find(f=>f.url().includes({mat:'materials.html',rm:'rm_issue_v2',audit:'audit.html',kpi:'kpi.html'}[k]));
