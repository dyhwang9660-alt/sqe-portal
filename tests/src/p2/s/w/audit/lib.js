const {chromium}=require('playwright');const fs=require('fs');const M='@WORK@/p2/s/m/';
let bad=0,n=0;exports.ok=(c,m)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m)};exports.end=()=>console.log('--',n-bad+'/'+n,'errs',errs);let errs=0;exports.S={};exports.chromium=chromium;
exports.ctx=async(b,o={})=>{const cx=await b.newContext({viewport:o.vp||{width:1440,height:1000},acceptDownloads:true,reducedMotion:o.rm?'reduce':'no-preference',hasTouch:!!o.touch,isMobile:!!o.touch});
await cx.route('http://m.test/**',r=>{const u=new URL(r.request().url());let f='@WORK@/p2/repo'+decodeURIComponent(u.pathname);if((process.env.BASE||o.base)&&f.endsWith('.html'))f=M+'base_'+f.split('/').pop();if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:'<p>none',contentType:'text/html'});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
cx.page=async(url,seed)=>{const p=await cx.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>{errs++;console.log('ERR',e.message)});p.on('console',m=>{if(/warning|error/.test(m.type())&&!/404/.test(m.text())){errs++;console.log('CON',m.text())}});p.on('dialog',d=>{p.dlg=(p.dlg||[]).concat(d.message());p.say===false?d.dismiss():d.accept(p.say||'삭제')});
if(seed){await p.goto('http://m.test/blank.txt');await p.evaluate(s=>{Object.keys(s).forEach(k=>localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k])))},seed)}
if(url){await p.goto('http://m.test/'+url);await p.waitForTimeout(o.wait||700)}
p.st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sqe-audit-v1')));p.raw=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sqe-mat-v1')));p.go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(450)};
p.edit=(f,a)=>p.evaluate(([f,a])=>{const d=MD.read();const r=eval(f)(d,a);MD.write(d);return r===undefined?null:JSON.parse(JSON.stringify(r))},[f.toString(),a]);
return p};return cx};
// raw data 화면 흉내: MD만 있는 빈 화면 (다른 탭이라 storage 이벤트가 간다)
exports.mdPage=async cx=>{const p=await cx.page('');await p.goto('http://m.test/blank.txt');await p.addScriptTag({path:M+'../md/md.js'}).catch(()=>{});if(!await p.evaluate(()=>typeof MD!=='undefined'))await p.addScriptTag({content:fs.readFileSync(M+'../md/md.js','utf8').replace(/<\/?script[^>]*>/g,'')});return p};
exports.old=()=>fs.readFileSync(__dirname+'/old.json','utf8');
