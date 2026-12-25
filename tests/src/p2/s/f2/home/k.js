// 공용. ROOT=old면 1차 판(5e03c65), 아니면 지금 판. SEED=2면 제조사가 적힌 자료
const {chromium}=require(process.env.PW||'playwright');const fs=require('fs');const D=__dirname+'/';exports.D=D;
const S='@WORK@/p2/s/',R={old:D+'old/',new:S+'../repo/'};let bad=0;
exports.ok=(c,m)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',m)};exports.bad=()=>bad;exports.errs=[];
exports.seed1=require(S+'aud/seed.js');exports.seed2=require(S+'aud/seed2.js');
exports.start=async(b,u,o={})=>{const cx=await b.newContext({viewport:o.vp||{width:1440,height:900},acceptDownloads:true,reducedMotion:o.rm?'reduce':'no-preference',hasTouch:!!o.touch,isMobile:!!o.touch});const p=await cx.newPage();p.setDefaultTimeout(o.to||9000);
p.on('pageerror',e=>{bad++;console.log('ERR',e.message)});p.on('console',m=>{if(/warning|error/.test(m.type())&&!/404/.test(m.text())){bad++;console.log('CON',m.text())}});
const root=R[o.root||process.env.ROOT||'new'];
await cx.route('http://m.test/**',r=>{const f=root+decodeURIComponent(new URL(r.request().url()).pathname).slice(1);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
await p.goto('http://m.test/pages/materials.html');await p.waitForTimeout(400);await p.evaluate(()=>localStorage.clear());const sd=o.seed===undefined?(process.env.SEED==='2'?exports.seed2:exports.seed1):o.seed;if(sd)await p.evaluate(sd);
await p.goto('about:blank');await p.goto('http://m.test/'+u);await p.waitForTimeout(o.t||900);return p};
exports.frame=(p,k)=>p.frames().find(f=>f.url().includes('/pages/'+{mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'}[k]+'.html'));
exports.go=async(p,h,w=450)=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(w)};
exports.anims=p=>p.evaluate(()=>document.getAnimations().filter(a=>a.constructor.name==='Animation').map(a=>{const t=a.effect.target;return (t.getAttribute('data-mk')||t.id||(typeof t.className==='string'?t.className:'')||t.tagName)+(a.effect.pseudoElement||'')}));
exports.run=async fn=>{const b=await chromium.launch();try{await fn(b)}catch(e){bad++;console.log('FAIL 멈춤',e.stack.split('\n').slice(0,5).join(' | '))}await b.close();console.log('실패',bad);process.exit(bad?1:0)};

/* 제조사를 마구 넣는다 */
exports.fuzz=FZ=>{const NOS='(협력사 미지정)';return `(()=>{let x=${FZ}*7919+13;const rnd=n=>(x=(x*16807)%2147483647)%n,g=k=>JSON.parse(localStorage[k]),p=(k,v)=>localStorage[k]=JSON.stringify(v),m=g('sqe-mat-v1'),r=g('rm-issue-manager-v2');
 const co=[...new Set(m.rows.map(r=>r.supplier).filter(Boolean)),'새제조','아토캠'],mk={};
 m.rows.forEach(w=>{const k=w.category+'|'+w.name+'|'+w.supplier;if(!w.name||!w.supplier)return;if(!(k in mk)){const c=co[rnd(co.length)];mk[k]=rnd(2)&&c!==w.supplier?c:''}w.maker=mk[k];if(!mk[k])delete w.maker;if(rnd(9)===0)w.off='2026-11-01'});if(${FZ}>=100)m.rows.forEach(w=>{if(w.name&&rnd(6)===0){w.supplier='';if(rnd(2))w.maker=co[rnd(co.length)];else delete w.maker}});
 r.issues.forEach(i=>{if(rnd(7)===0)i.supplier='${NOS}';else if(rnd(9)===0)i.supplier=co[rnd(co.length)]});p('sqe-mat-v1',m);p('rm-issue-manager-v2',r)})()`;};
