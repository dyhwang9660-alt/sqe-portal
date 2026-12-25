/* 내 시험 도구. 한 맥락(저장 공간 하나)에 여러 창. OLD=1이면 AUDIT 화면만 옛 판(v1.html) */
const {chromium}=require('../../m/lib.js'),fs=require('fs');const R=__dirname+'/../../../repo';
exports.seed=require('../../aud/seed.js');exports.seed2=require('../../aud/seed2.js');exports.K={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
let n=0,bad=0;const ok=exports.ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined||c&&!process.env.VB?'':' → '+JSON.stringify(x).slice(0,1500)));return !!c};
exports.run=async(name,fn,o={})=>{const b=await chromium.launch(),t0=Date.now(),c=await b.newContext({viewport:o.vp||{width:1440,height:900},reducedMotion:o.mo?'no-preference':'reduce',acceptDownloads:true});c.errs=[];const old=o.old||process.env.OLD;
 await c.route('http://q.test/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname);if(p==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});let f=R+p;if(old&&p==='/pages/audit.html')f=__dirname+'/'+(old===true||old==='1'?'v1.html':old);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
 try{await fn(c)}catch(e){ok(false,'멈춤 '+e.stack.split('\n').slice(0,5).join(' | '))}finally{ok(!c.errs.length,'화면 오류 없음',c.errs);await b.close();console.log(`-- ${name} ${n-bad}/${n} (${Date.now()-t0}ms)`);if(bad)process.exitCode=1}};
exports.tab=async(c,u,t=900)=>{const p=await c.newPage();p.setDefaultTimeout(6000);p.dlg=[];p.ans=[];p.on('dialog',d=>{const a=p.ans.length?p.ans.shift():true;p.dlg.push(d.message());(a?d.accept():d.dismiss()).catch(()=>{})});p.on('pageerror',e=>c.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&c.errs.push('콘솔 '+m.text()));await p.goto('http://q.test/'+u);await p.waitForTimeout(t);return p};
/* seed2는 MD가 있는 화면에서 돈다 */
exports.seeded=async(c,which)=>{const p=await exports.tab(c,'pages/materials.html',400);await p.evaluate(()=>localStorage.clear());await p.evaluate(which||exports.seed);await p.goto('http://q.test/blank');return p};
exports.get=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),exports.K[k]);
exports.go=async(a,h,t=350)=>{await a.evaluate(h=>{location.hash=h},h);await a.waitForTimeout(t)};
exports.fr=(p,k)=>p.frames().find(f=>f.url().includes({mat:'materials.html',rm:'rm_issue_v2',audit:'audit.html',kpi:'kpi.html'}[k]));
exports.fill=p=>p.evaluate(()=>{localStorage.removeItem('zz');let lo=0,hi=12<<20;while(hi-lo>1){const m=(lo+hi)>>1;try{localStorage.setItem('zz','x'.repeat(m));lo=m}catch(e){hi=m}}localStorage.setItem('zz','x'.repeat(lo));return lo});
exports.free=p=>p.evaluate(()=>localStorage.removeItem('zz'));
exports.toast=a=>a.evaluate(()=>{const t=document.querySelector('#toast');return /show/.test(t.className)?t.textContent:''});
