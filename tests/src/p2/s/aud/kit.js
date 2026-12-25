/* 점검용 공용 도구. const {start,L,seed}=require('<이 파일>'); start(browser,'pages/materials.html#/list',{vp:{width,height}, seed:0}) → 자료가 들어간 화면
   포털 안의 화면은 start(b,'SQE_portal.html#/app/mat/list') 뒤 frame(p,'mat') (mat·rm·audit·kpi) */
const L=require('../m/lib.js'),seed=require('./seed.js');
exports.L=L;exports.seed=seed;exports.chromium=L.chromium;
exports.start=async(b,u,o={})=>{const p=await L.open(b,'pages/materials.html',o);await p.evaluate(()=>localStorage.clear());if(o.seed!==0)await p.evaluate(o.seed||seed);await p.goto('about:blank');await p.goto('http://m.test/'+u);await p.waitForTimeout(o.t||1500);return p};
exports.frame=(p,k)=>p.frames().find(f=>f.url().includes('/pages/'+{mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'}[k]+'.html'));
exports.DB=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),{mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'}[k]||k);
