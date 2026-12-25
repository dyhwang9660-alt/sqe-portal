/* 예전 판 탭과 새 판 탭을 함께 열었을 때 */
const B=require('../data/bk.js'),X=require('../v_data/mkh.js');let ok=0,bad=0;const t=(n,c,e)=>{if(c)ok++;else{bad++;console.log('FAIL',n,e===undefined?'':JSON.stringify(e).slice(0,600))}};
const old=process.argv[2]||'site';
const halt=p=>p.evaluate(()=>{const s=document.getElementById('md-halt');return s?{h:s.querySelector('h2').textContent,t:s.innerText,b:s.querySelector('button').textContent,f:document.activeElement===s.querySelector('button'),an:document.getAnimations().some(a=>s.contains(a.effect.target)||a.effect.target===s)}:null});
const all=p=>p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});
(async()=>{const b=await B.chromium.launch();
 const mk=async(ver)=>{const cx=await b.newContext({viewport:{width:1440,height:1000}});const a=await B.tab(cx,ver,'pages/materials.html',400);
  const q=new X.PC('site'),d=X.empty(q,['용제'],['A공장','B공장']);q.MD.insert(d,{category:'용제',name:'x',supplier:'S1',plant:'A공장',memo:'R0'});q.MD.insert(d,{category:'용제',name:'y',supplier:'S2',plant:'B공장',memo:'R1'});q.MD.write(d);X.zero(q);q.all();X.issue(q,'용제','x','S1','A공장','I1');X.audit(q,'S1',['x'],'AU');X.kpi(q,'S1','A공장','2026-10','K1');
  await a.evaluate(o=>{localStorage.clear();Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]))},q.LS);return{cx,a}};
 const spot=async p=>X.spot(new X.PC('new',await all(p)));
 for(const where of ['SQE_portal.html#/app/rm/issues','SQE_portal.html#/home','pages/kpi.html','SQE_portal.html#/app/mat/list']){
  const {cx,a}=await mk(old);await a.goto('about:blank');await a.goto('http://m.test/'+where);await a.waitForTimeout(1300);
  await cx.addInitScript(()=>{new MutationObserver(()=>{const s=document.getElementById('md-halt');if(s&&!window.__an)window.__an=document.getAnimations().filter(a=>a.effect.target===s||s.contains(a.effect.target)).length}).observe(document,{childList:true,subtree:true})});const p=await B.tab(cx,'new','SQE_portal.html#/app/mat/list',1600);const an=await p.evaluate(()=>window.__an);let h=await halt(p);
  t(where+' 새 탭이 멈춤',h&&h.h==='예전 화면이 아직 열려 있어요',h);t(where+' 단추에 초점',h&&h.f);
  const f=B.frame(p,'mat');t(where+' 창은 포털에만',!(await halt(f)));
  let n=0;await p.exposeFunction('cnt'+0,()=>n++);await p.evaluate(()=>addEventListener('storage',()=>cnt0(),true));await a.evaluate(()=>{});await p.waitForTimeout(1500);t(where+' 번갈아 저장하지 않음',n<6,n);
  t(where+' 이슈 그대로',JSON.stringify((await spot(p))['rm:I1'])===JSON.stringify(['용제','x','S1','A공장']),await spot(p));
  t(where+' 여는 움직임',an);await p.click('#md-halt button');await p.waitForTimeout(300);t(where+' 확인하는 중',(await halt(p)).b==='확인하고 있어요');await p.waitForTimeout(2600);h=await halt(p);t(where+' 안 닫고 누르면 다시 알림',h&&/아직 닫지 않은/.test(h.t),h);
  await p.keyboard.press('Escape');await p.keyboard.press('Tab');t(where+' 다른 글쇠는 막음',(await halt(p)).f);
  await a.close();await p.click('#md-halt button');await p.waitForTimeout(2400);t(where+' 닫으면 이어 감',!(await halt(p)));
  const id=(await B.DB(p,'mat')).rows.find(r=>r.name==='x').id;await f.evaluate(i=>location.hash='#/list?row='+i,id);await p.waitForTimeout(600);
  await f.fill('#drawer-root [data-v="maker"]','M1');await p.keyboard.press('Tab');await f.click('#drawer-root [data-act="save-row"]');await p.waitForTimeout(1300);
  const s=await spot(p);t(where+' 제조사 적기',JSON.stringify(s)===JSON.stringify({'rm:I1':['용제','x','S1','A공장'],'audit:AU':['M1','x'],'kpi:K1':['M1','A공장']}),s);
  t(where+' version 2',(await B.DB(p,'mat')).version===2);await cx.close();}
 {/* 새 탭을 먼저 열어 두고 예전 탭이 나중에(캐시) */
  const {cx,a}=await mk('new');await a.goto('about:blank');await a.goto('http://m.test/SQE_portal.html#/app/mat/list');await a.waitForTimeout(1500);t('새 탭만은 안 멈춤',!(await halt(a)));
  const f=B.frame(a,'mat');const id=(await B.DB(a,'mat')).rows.find(r=>r.name==='x').id;await f.evaluate(i=>location.hash='#/list?row='+i,id);await a.waitForTimeout(600);await f.fill('#drawer-root [data-v="memo"]','쓰던 글');
  const o=await B.tab(cx,old,'SQE_portal.html#/app/audit',1500);t('예전 탭이 열리면 멈춤',!!(await halt(a)));await o.close();
  await a.click('#md-halt button');await a.waitForTimeout(2400);t('쓰던 글 그대로',await f.evaluate(()=>document.querySelector('#drawer-root [data-v="memo"]').value)==='쓰던 글');
  await f.click('#drawer-root [data-act="save-row"]');await a.waitForTimeout(1000);t('이어서 저장',(await B.DB(a,'mat')).rows.find(r=>r.name==='x').memo==='쓰던 글',(await B.DB(a,'mat')).rows);
  /* 새 탭 둘은 서로 멈추지 않는다 */
  const p2=await B.tab(cx,'new','SQE_portal.html#/app/kpi',1500);t('새 탭 둘',!(await halt(a))&&!(await halt(p2)));
  /* 더 새 판이 열리면 */
  await p2.evaluate(()=>{const d=JSON.parse(localStorage.getItem('sqe-mat-v1'));d.version=3;localStorage.setItem('sqe-mat-v1',JSON.stringify(d))});await a.waitForTimeout(900);let h=await halt(a);t('우리가 예전 판이면 새로고침 안내',h&&h.h==='포털이 새로 바뀌었어요'&&h.b==='새로고침',h);await cx.close();}
 {/* 예전 포털 껍데기 안의 새 화면 */
  const {cx,a}=await mk(old);await a.close();const p=await cx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));const fs=require('fs');let shells=0;
  await p.route('http://m.test/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname),v=u==='/SQE_portal.html'?(shells++,old):'new',f=__dirname+'/../'+v+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
  await p.goto('http://m.test/SQE_portal.html#/app/mat/list');await p.waitForTimeout(3000);const f=B.frame(p,'mat'),h=f&&await halt(f);console.log('껍데기 불러온 횟수',shells,h&&h.t);t('껍데기가 예전이면 알림',!!h,h);t('끝없이 새로고침하지 않음',shells<4,shells);await cx.close();}
 await b.close();console.log('통과',ok,'실패',bad);process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)});
