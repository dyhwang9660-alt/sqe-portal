/* 포털이 여는 화면 주소의 판 번호(?v=). 뒤로·앞으로·새로 고침·새 창·전체 백업 복원, 파일로 연 포털, 자동 업데이트 실행 파일 */
const {ctx,tab,start,frame,go,hash,ok,seed2,get,run,chromium}=require('./h.js'),fs=require('fs'),E=encodeURIComponent,P=__dirname+'/';
const root=process.env.ROOT==='old'?P+'../../base_repo/':P+'../../repo/';
run('판 번호',async b=>{
 let p=await start(b,'SQE_portal.html#/home',{seed:seed2,t:1800});const c=p.context();const V=await p.evaluate(()=>String(MD.V||2));console.log('   MD.V',await p.evaluate(()=>String(MD.V)),'→ v='+V);
 const F={mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'},pg=()=>c.reqs.filter(u=>/^pages\//.test(u)).map(u=>u.split('#')[0]);
 const pre=pg().slice(1);ok(Object.values(F).every(n=>pre.includes('pages/'+n+'.html?v='+V)),'미리 받는 주소에도 판 번호',pre);
 for(const [k,h] of [['mat','list'],['rm','dash'],['audit','materials'],['kpi','score']]){await go(p,'#/app/'+k+'/'+h,1300);const u=await p.evaluate(()=>[...document.querySelectorAll('iframe')].map(f=>f.getAttribute('src')));ok(u.includes('pages/'+F[k]+'.html?v='+V+'#/'+h),k+' 주소',u);const f=frame(p,k);ok(!!f&&(await f.evaluate(()=>location.hash)).startsWith('#/'+h)&&(await f.evaluate(()=>document.body.innerText.length))>200,k+' 화면이 열림')}
 ok(pg().slice(1).every(u=>u.endsWith('.html?v='+V)),'판 번호 없는 요청이 없음',pg());
 /* 글꼴·엑셀 도구의 주소는 그대로 */
 ok(!c.reqs.some(u=>/^pages\/assets/.test(u)),'글꼴·엑셀 도구 주소가 어긋나지 않음',c.reqs.filter(u=>/assets/.test(u)));
 /* 뒤로 · 앞으로 */
 const vis=()=>p.evaluate(()=>{const f=[...document.querySelectorAll('iframe')].filter(e=>e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden');return f.map(e=>e.getAttribute('src').replace(/#.*/,''))});
 await p.goBack();await p.waitForTimeout(700);ok(/audit/.test(await hash(p))&&(await vis()).join()==='pages/audit.html?v='+V,'뒤로 → AUDIT',[await hash(p),await vis()]);await p.goBack();await p.waitForTimeout(700);ok(/\/rm/.test(await hash(p)),'뒤로 → 이슈',await hash(p));await p.goForward();await p.waitForTimeout(700);ok(/audit/.test(await hash(p)),'앞으로 → AUDIT',await hash(p));
 /* 화면 안에서 옮긴 뒤 뒤로 */
 await frame(p,'audit').evaluate(()=>{location.hash='#/plan'});await p.waitForTimeout(500);await p.evaluate(()=>history.back());await p.waitForTimeout(600);ok(await frame(p,'audit').evaluate(()=>location.hash)!=='#/plan','화면 안에서 옮긴 뒤 뒤로');
 /* 새로 고침 */
 await go(p,'#/app/kpi/score',900);await p.reload();await p.waitForTimeout(1500);ok(await hash(p)==='#/app/kpi'&&(await vis()).join()==='pages/kpi.html?v='+V,'새로 고침 → KPI 그대로',[await hash(p),await vis()]);
 /* 새 창 */
 const q=await tab(c,'SQE_portal.html#/app/audit/supplier/'+E(await p.evaluate(()=>JSON.parse(localStorage['sqe-audit-v1']).suppliers[0].id)),1500);ok(/#\/supplier\//.test(await frame(q,'audit').evaluate(()=>location.hash)),'새 창에서 주소로 바로 열림');await q.close();
 /* 화면 파일만 따로 연 것 (예전 즐겨찾기) */
 const w=await tab(c,'pages/kpi.html#/data',1000);ok((await w.innerText('body')).length>200,'판 번호 없이 화면만 연 주소도 그대로');await w.close();
 /* 전체 백업 → 지우고 복원 */
 await go(p,'#/home',600);const keys=['mat','rm','audit','kpi'],was={};for(const k of keys)was[k]=await get(p,k);
 await p.click('#btnBk');await p.waitForTimeout(300);const dn=p.waitForEvent('download');await p.click('.modal [data-bk=take]');const j=JSON.parse(fs.readFileSync(await (await dn).path()));ok(j.sqe==='all'&&j.data.rm.issues.length===was.rm.issues.length,'전체 백업을 받음');await p.keyboard.press('Escape');await p.waitForTimeout(300);
 await go(p,'#/app/rm/issues',1200);await p.evaluate(()=>{const s=JSON.parse(localStorage['rm-issue-manager-v2']);s.issues=s.issues.slice(0,3);localStorage['rm-issue-manager-v2']=JSON.stringify(s);const a=JSON.parse(localStorage['sqe-audit-v1']);a.audits=[];localStorage['sqe-audit-v1']=JSON.stringify(a)});
 await go(p,'#/home',500);await p.click('#btnBk');await p.waitForTimeout(300);await p.setInputFiles('#bkFile',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(j))});await p.waitForTimeout(400);await Promise.all([p.waitForNavigation(),p.click('[data-bk=apply]')]);await p.waitForTimeout(1500);
 await go(p,'#/app/rm/issues',1300);ok(+(await frame(p,'rm').innerText('#list-cnt b'))===was.rm.issues.length,'복원한 뒤 이슈 '+was.rm.issues.length+'건');await go(p,'#/app/audit/audits?all=1',1200);const n={};for(const k of keys)n[k]=await get(p,k);
 ok(n.audit.audits.length===was.audit.audits.length&&n.mat.rows.length===was.mat.rows.length&&n.kpi.vendors.length===was.kpi.vendors.length,'복원한 뒤 AUDIT '+was.audit.audits.length+'건, raw data '+was.mat.rows.length+'줄, KPI '+was.kpi.vendors.length+'곳');
 ok((await p.evaluate(()=>[...document.querySelectorAll('iframe')].map(f=>f.getAttribute('src')))).every(u=>u.includes('.html?v='+V+'#/')),'복원한 뒤에 연 화면도 판 번호');
 /* 공통 코드에 판 번호가 들어오면 그 값을 쓴다 */
 ok(await p.evaluate(()=>{const o=MD.V;MD.V=7;const r=[pageURL('pages/kpi.html'),pageURL('pages/kpi.html','score?ym=2026-12')];if(o===undefined)delete MD.V;else MD.V=o;return r.join()==='pages/kpi.html?v=7,pages/kpi.html?v=7#/score?ym=2026-12'}),'MD.V가 바뀌면 주소도 바뀜');
 /* 내려받은 폴더를 파일로 열기 */
 const c2=await b.newContext({viewport:{width:1440,height:900}}),x=await c2.newPage();x.on('pageerror',e=>ok(false,'파일로 연 화면 오류 '+e.message));await x.goto('file://'+fs.realpathSync(root)+'/SQE_portal.html#/app/rm/dash');await x.waitForTimeout(1500);const xf=x.frames().find(f=>/rm_issue_v2\.html/.test(f.url()));ok(!!xf&&xf.url().includes('?v='+V+'#/dash')&&(await xf.innerText('body')).includes('이슈 등록'),'파일로 연 포털에서도 화면이 열림',[x.frames().map(f=>f.url()),xf&&(await xf.innerText('body')).slice(0,200)]);
 await x.evaluate(()=>{location.hash='#/app/kpi/data'});await x.waitForTimeout(1300);ok(/kpi\.html\?v=\d+#\/data/.test(x.frames().map(f=>f.url()).join()),'파일로 연 포털에서 KPI');await c2.close();
 /* 자동 업데이트 실행 파일: 주소는 전처럼 ?p=만. 화면은 늘 새로 받는다 */
 const c3=await b.newContext({viewport:{width:1440,height:900}}),rq=[];await c3.route('https://dyhwang9660-alt.github.io/**',r=>{const u=new URL(r.request().url());rq.push(u.pathname+u.search);const f=root+u.pathname.replace('/sqe-portal/','');return fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:/html$/.test(f)?'text/html; charset=utf-8':'application/octet-stream',headers:{'access-control-allow-origin':'*'}}):r.fulfill({status:404})});
 const y=await c3.newPage();y.on('pageerror',e=>ok(false,'실행 파일 오류 '+e.message));await y.goto('file://'+fs.realpathSync(root)+'/loader/SQE_portal.html');await y.waitForTimeout(2200);await y.evaluate(()=>{location.hash='#/app/rm/issues/month'});await y.waitForTimeout(2600);const src=await y.evaluate(()=>[...document.querySelectorAll('iframe')].map(f=>f.getAttribute('src'))),yf=y.frames().find(f=>/p=pages/.test(f.url()));
 ok(src.length===1&&/\/loader\/SQE_portal\.html\?p=pages%2Frm_issue_v2\.html&v=2#\/issues\/month$/.test(src[0]),'실행 파일의 주소에도 판 번호가 붙음',src);ok(!!yf&&(await yf.innerText('body')).includes('이슈 등록'),'실행 파일에서도 화면이 열림',y.frames().map(f=>f.url()));
 await y.reload();await y.waitForTimeout(3000);ok((await y.evaluate(()=>[...document.querySelectorAll('iframe')].map(f=>f.getAttribute('src')).join())).includes('p=pages%2Frm_issue_v2.html'),'실행 파일에서 새로 고침');await c3.close();
});
