/* 시험 도구: OLD=1 이면 고치기 전 화면(before.html)으로 */
const K=require('../../aud/kit.js'),fs=require('fs');
exports.K=K;exports.D=__dirname+'/';
let n=0,bad=0;exports.ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m+(x===undefined?'':' → '+JSON.stringify(x)))};
exports.end=()=>{console.log(`-- ${n-bad}/${n}`);if(bad&&!process.env.OLD)process.exitCode=1};
exports.old=!!process.env.OLD;
const HOST='<!DOCTYPE html><meta charset="utf-8"><body style="margin:0"><iframe id="f" src="pages/audit.html#/audits" style="border:0;width:100vw;height:100vh"></iframe><script>window.log=[];addEventListener("message",function(e){log.push(e.data)})</script>';
exports.start=async(b,u,o={})=>{
  const cx0=b.newContext.bind(b);
  b.newContext=async c=>{const cx=await cx0(Object.assign({},c,o.dpr?{deviceScaleFactor:o.dpr}:{}));const np=cx.newPage.bind(cx);cx.newPage=async()=>{const p=await np();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p._r=async()=>{};return p};return cx};
  const page=await K.L.open(b,'none.html',o);b.newContext=cx0;
  await page.context().route('http://m.test/**',r=>{let f='@WORK@/p2/repo'+decodeURIComponent(new URL(r.request().url()).pathname);if(process.env.OLD&&f.endsWith('/audit.html'))f=__dirname+'/before.html';if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:'text/html; charset=utf-8'})});
  await page.route('http://m.test/host.html*',r=>r.fulfill({body:HOST,contentType:'text/html; charset=utf-8'}));
  if(process.env.OLD)await page.route('http://m.test/pages/audit.html*',r=>r.fulfill({body:fs.readFileSync(__dirname+'/before.html'),contentType:'text/html; charset=utf-8'}));
  await page.goto('http://m.test/pages/none');await page.evaluate(()=>localStorage.clear());if(o.seed!==0)await page.evaluate(o.seed||K.seed);if(o.after)await page.evaluate(o.after,o.arg);
  await page.goto('about:blank');await page.goto('http://m.test/'+u);await page.waitForTimeout(o.t||1200);return page};
exports.frame=p=>p.frames().find(f=>/\/pages\/audit\.html/.test(f.url()))||p.mainFrame();
/* 저장 공간을 가득 채운다. left: 남길 글자 수 */
exports.fill=(f,left)=>f.evaluate(left=>{let s=1<<20,t=localStorage.getItem('zz_fill')||'';while(s>=1){try{localStorage.setItem('zz_fill',t+'x'.repeat(s));t+='x'.repeat(s)}catch(e){s=s>>1}}localStorage.setItem('zz_fill',t.slice(0,t.length-(left||0)));return t.length},left||0);
exports.free=f=>f.evaluate(()=>localStorage.removeItem('zz_fill'));
exports.db=f=>f.evaluate(()=>JSON.parse(localStorage.getItem('sqe-audit-v1')));
exports.toast=f=>f.evaluate(()=>{const t=document.getElementById('toast'),c=document.querySelector('.ce-toast');return{t:t.classList.contains('show')?t.textContent:'',err:t.classList.contains('error'),ce:c&&!c.hidden?c.textContent:'',saved:document.querySelector('#saved span').textContent,cls:document.getElementById('saved').className}});
exports.log=p=>p.evaluate(()=>window.log);
