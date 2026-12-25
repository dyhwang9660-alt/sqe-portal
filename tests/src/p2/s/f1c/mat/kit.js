// f1c/mat 공용: start(브라우저, 'new'|'old', 주소, {seed,vp}). new = 저장소, old = 고치기 전(HEAD)
const fs=require('fs'),S='@WORK@/p2/s',{chromium}=require(S+'/m/lib.js'),seed=require(S+'/aud/seed.js');
exports.VER=(process.env.VER||'new').split(',');exports.K={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
const ROOT=v=>v==='new'?'@WORK@/p2/repo':__dirname+'/'+v;let bad=0;
exports.ok=(c,t)=>{if(!c)bad++;console.log((c?'  ok ':'  실패 ')+t);return !!c};
exports.last=()=>'';
exports.run=async fn=>{const b=await chromium.launch();try{await fn(b)}catch(e){bad++;console.log('멈춤',exports.last(),e.stack.split('\n').slice(0,6).join('\n'))}await b.close();console.log(bad?'실패 '+bad:'모두 통과');process.exitCode=bad?1:0};
exports.start=async(b,ver,u,o={})=>{const root=ROOT(ver),cx=await b.newContext({viewport:o.vp||{width:1440,height:900},acceptDownloads:true,reducedMotion:o.rm?'reduce':'no-preference'}),p=await cx.newPage();p.setDefaultTimeout(8000);
if(process.env.LOG)p.on('console',m=>console.log('   | '+m.text()));p.errs=[];p.dlg=[];p.ans=[];p.on('pageerror',e=>p.errs.push(e.message+' @'+(e.stack||'').split('\n').slice(1,4).map(s=>s.replace(/.*m\.test\/(pages\/)?/,'')).join(' < ')));
p.on('dialog',async d=>{const a=p.ans.length?p.ans.shift():true;p.dlg.push(d.type()+':'+d.message()+' → '+(a?'확인':'취소'));if(a)await d.accept();else await d.dismiss()});
await cx.route('http://m.test/**',r=>{const f=root+decodeURIComponent(new URL(r.request().url()).pathname);if(/\/blank$/.test(f))return r.fulfill({body:'<title>b</title>',contentType:'text/html'});if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
await p.goto('http://m.test/blank');await p.evaluate(()=>localStorage.clear());if(o.cookie)await p.evaluate(()=>{window.__rec=1});await p.evaluate(o.seed||seed);if(o.pre)await p.evaluate(o.pre);await p.goto('http://m.test/'+u);await p.waitForTimeout(o.t||1500);return p};
exports.frame=(p,k)=>p.frames().find(f=>f.url().includes('/pages/'+{mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'}[k]+'.html'));
exports.nav=p=>p.evaluate(()=>[...document.querySelectorAll('#side a.on,#side [aria-current]')].map(a=>a.getAttribute('href')).filter((x,i,a)=>a.indexOf(x)===i).pop()||'');
exports.DB=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),exports.K[k]);
exports.fill=p=>p.evaluate(()=>{localStorage.removeItem('zz');let lo=0,hi=12<<20;while(hi-lo>1){const m=(lo+hi)>>1;try{localStorage.setItem('zz','x'.repeat(m));lo=m}catch(e){hi=m}}localStorage.setItem('zz','x'.repeat(lo));return lo});
exports.free=p=>p.evaluate(()=>localStorage.removeItem('zz'));
