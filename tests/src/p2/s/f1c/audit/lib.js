/* 브라우저 시험 도구. OLD=1 이면 AUDIT 화면만 고치기 전 것(before.html)으로 */
const k=require('../../rv2/safe_v/k.js'),{chromium}=require('@WORK@/p2/s/m/lib.js'),seed=require('@WORK@/p2/s/aud/seed.js'),fs=require('fs');
Object.assign(exports,k,{seed});
let n=0,bad=0;const ok=exports.ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' → '+JSON.stringify(x)))};
exports.run=async(name,fn)=>{const b=await chromium.launch(),t0=Date.now(),c=await b.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});c.errs=[];
 await c.route('http://v.test/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname);if(p==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});let f='@WORK@/p2/repo'+p;if(process.env.OLD&&p==='/pages/audit.html')f=__dirname+'/before.html';if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
 try{await fn(c)}catch(e){ok(false,name+' 멈춤',e.stack.split('\n').slice(0,5).join(' | '))}finally{await b.close();console.log(`-- ${name} ${n-bad}/${n} (${Date.now()-t0}ms)`);if(bad&&!process.env.OLD)process.exitCode=1}};
/* 탭을 연다. ans: 물음에 할 답(차례대로, 없으면 확인) */
exports.tab=async(c,u,t=900)=>{const p=await c.newPage();p.setDefaultTimeout(6000);p.dlg=[];p.ans=[];p.on('dialog',d=>{const a=p.ans.length?p.ans.shift():true;p.dlg.push(d.type()+':'+d.message()+(a?'':' → 취소'));(a?d.accept():d.dismiss()).catch(()=>{})});p.on('pageerror',e=>c.errs.push(e.message));await p.goto('http://v.test/'+u);await p.waitForTimeout(t);return p};
exports.seeded=async(c,fn,arg)=>{const p=await exports.tab(c,'blank',50);await p.evaluate(seed);if(fn)await p.evaluate(fn,arg);return p};
/* 화면에서 하는 일 */
exports.del=async(a,id)=>{await a.evaluate(()=>{location.hash='#/audits'});await a.waitForTimeout(250);await a.click('tr[data-audit="'+id+'"]');await a.waitForTimeout(250);await a.click('#drawer-root [data-act="del-audit"]');await a.waitForTimeout(150);await a.click('#cfOk');await a.waitForTimeout(250)};
exports.mem=a=>a.evaluate(()=>JSON.parse(JSON.stringify(AU.st)));
