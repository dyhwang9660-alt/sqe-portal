/* 브라우저: 탭마다 다른 판을 줄 수 있다 */
const {chromium}=require('@WORK@/p2/s/m/lib.js'),fs=require('fs');exports.chromium=chromium;exports.seed=require('@WORK@/p2/s/aud/seed.js');
const RV='@WORK@/rv24b/';
exports.tab=async(cx,ver,url,t)=>{const p=await cx.newPage();p.setDefaultTimeout(6000);p.ver=ver;p.on('pageerror',e=>console.log('ERR('+p.ver+')',e.message));
 await p.route('http://m.test/**',r=>{const f=RV+p.ver+decodeURIComponent(new URL(r.request().url()).pathname);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
 await p.goto('http://m.test/'+url);await p.waitForTimeout(t||1200);return p};
exports.frame=(p,k)=>p.frames().find(f=>f.url().includes('/pages/'+{mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'}[k]+'.html'));
const K={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};exports.K=K;
exports.DB=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K[k]);
exports.toast=async f=>f.evaluate(()=>(document.querySelector('#toast')||{}).textContent);
