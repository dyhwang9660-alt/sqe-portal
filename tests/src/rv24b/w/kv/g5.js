/* 5·6·8·10번. node g5.js 5,6,8,10 [fix] */
const K=require('./g3.js');const {t}=K;const which=(process.argv[2]||'5,6,8,10').split(','),FIX=process.argv.includes('fix');
const F=x=>{x=K.KEYFIX(K.FIX1(x));const r=(a,b)=>{if(!x.includes(a))throw Error('못 찾음 '+a.slice(0,60));x=x.replace(a,b)};
 r("if (stop === k) { again = true; return; } stop = k;","if (k === 'old' && other(false)) k = 'shell'; if (stop === k) { again = true; return; } stop = k;");      /* 5 */
 r("(k ? w.MD.V >= V : !w.MD.V)","(k ? w.MD.V === V : !w.MD.V)");      /* 8 */
 r("if (!stop) return; stop = ''; held = {};","if (!stop) return; stop = ''; held = {}; asked = 0; again = false;");      /* 10 */
 return x};K.F=F;
if(require.main!==module){module.exports=K;return}
const isNew=v=>v==='new';const tf=FIX?(u,x,v)=>isNew(v)?F(x):x:null;
const up=x=>x.replace("var KEY = 'sqe-mat-v1', V = 2,","var KEY = 'sqe-mat-v1', V = 3,");
K.run(async b=>{for(const k of which){console.log('== '+k);const cx=await K.cx(b);
 if(k==='5'){const p=await K.tab(cx,{shell:'site',page:'new'},'SQE_portal.html#/app/rm/issues',1800,{tf}),f=K.fr(p,'rm');console.log('처음',(await K.halt(f)||{}).b);const n=await K.tab(cx,'new','SQE_portal.html#/home',1800,{tf});console.log('새 탭',(await K.halt(n)||{}).b,'| 첫 탭',(await K.halt(f)||{}).b);t('첫 탭은 새로고침 안내',(await K.halt(f)||{}).b==='새로고침');await n.close();await p.bringToFront();await p.waitForTimeout(1500);
  for(let i=0;i<3;i++){const h=await K.halt(f);if(!h||h.b!=='모두 닫았어요')break;await f.click('#md-halt button');await p.waitForTimeout(2600);console.log('누름',i+1,((await K.halt(f))||{}).t)}t('풀리거나 새로고침 안내',!(await K.halt(f))||(await K.halt(f)).b==='새로고침')}
 if(k==='6'){for(const h of ['#/home','#/app/mat/list','#/app/rm/issues','#/app/audit','#/app/kpi']){const p=await K.tab(cx,{shell:'new',page:'site'},'SQE_portal.html'+h,2200,{tf});let x=await K.halt(p);const a=x&&x.h;for(let i=0;i<2&&x;i++){await K.press(p);x=await K.halt(p)}console.log(h,'|',a,'| 두 번 누른 뒤',x&&x.t);t(h+' 탭 하나로 풀림',!x);await p.close()}}
 if(k==='8'){const p=await K.tab(cx,'new','SQE_portal.html#/app/audit',2200,{tf:(u,x)=>{x=FIX?F(x):x;return /SQE_portal/.test(u)?up(x):x}}),f=K.fr(p,'audit');console.log('판',await p.evaluate(()=>MD.V),await f.evaluate(()=>MD.V));const s=[await K.halt(p),await K.halt(f)];console.log('포털',(s[0]||{}).h,'| 화면',(s[1]||{}).h);t('어딘가에서 알림',s[0]||s[1]);console.log('화면의 MD.sync가 멈춤',await K.dead(f))}
 if(k==='10'){const p=await K.tab(cx,'new','SQE_portal.html#/home',1500,{tf});let o=await K.tab(cx,'site','SQE_portal.html#/home',1500);console.log('첫',(await K.halt(p)).t.slice(80));await o.close();await K.press(p);t('이어 감',!(await K.halt(p)));o=await K.tab(cx,'site','SQE_portal.html#/home',1500);const h=await K.halt(p);console.log('둘째',h&&h.t.slice(80));t('둘째도 첫 글',h&&!/아직 닫지 않은/.test(h.t))}
 await cx.close()}});
