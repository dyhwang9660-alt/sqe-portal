// VER=old 이면 고치기 전 포털(before.html)로 연다. o.fake: {rm:'<html…>'} 그 화면 대신 줄 글
const PW=require(require.resolve('playwright',{paths:['@WORK@/p2/s/m']})),fs=require('fs');
const S='@WORK@/p2/s',R='@WORK@/p2/repo',seed=require(S+'/aud/seed.js');
const FILE={mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'},KEY={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
const VER=process.env.VER||'new';exports.VER=VER;exports.KEY=KEY;exports.D=__dirname+'/';exports.seed=seed;let bad=0;
exports.ok=(c,m)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',m);return c};
exports.start=async(b,u,o={})=>{const cx=await b.newContext({viewport:o.vp||{width:1440,height:900},acceptDownloads:true,reducedMotion:o.rm?'reduce':'no-preference',hasTouch:!!o.touch,isMobile:!!o.touch,locale:'ko-KR'});cx.fake=o.fake||{};
const p=await cx.newPage();p.setDefaultTimeout(5000);p.errs=[];p.dlg=[];p.on('pageerror',e=>{p.errs.push(e.message);console.log('ERR',e.message.slice(0,200))});p.on('console',m=>/warning|error/.test(m.type())&&!/404/.test(m.text())&&console.log('CON',m.text().slice(0,200)));p.on('dialog',d=>{p.dlg.push(d.type());d.accept()});
await cx.route('http://m.test/**',r=>{let u=decodeURIComponent(new URL(r.request().url()).pathname);if(u==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});const k=Object.keys(cx.fake).find(k=>u==='/pages/'+FILE[k]+'.html');if(k)return r.fulfill({body:cx.fake[k],contentType:'text/html; charset=utf-8'});let f=R+u;if(VER==='old'&&u==='/SQE_portal.html')f=__dirname+'/before.html';if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
await p.goto('http://m.test/blank');await p.evaluate(()=>localStorage.clear());if(o.seed!==0)await p.evaluate(o.seed||seed);if(o.after)await p.evaluate(o.after,o.arg);await p.goto('http://m.test/'+u);await p.waitForTimeout(o.t||1200);return p};
exports.frame=(p,k)=>p.frames().find(f=>f.url().includes('/pages/'+FILE[k]+'.html'));
exports.DB=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY[k]||k);
exports.go=async(p,h,t=600)=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(t)};
exports.fill=(p,left=0)=>p.evaluate(left=>{let lo=0,hi=6e6;localStorage.removeItem('zz_fill');while(lo<hi){const m=(lo+hi+1)>>1;try{localStorage.setItem('zz_fill','x'.repeat(m));lo=m}catch(e){hi=m-1}}localStorage.setItem('zz_fill','x'.repeat(Math.max(0,lo-left)));return lo},left);
exports.run=async fn=>{const t=Date.now(),b=await PW.chromium.launch();try{await fn(b)}catch(e){bad++;console.log('FAIL 멈춤',e.stack.split('\n').slice(0,5).join(' | '))}await b.close();console.log('실패',bad,Math.round((Date.now()-t)/1000)+'초');process.exitCode=bad?1:0};
