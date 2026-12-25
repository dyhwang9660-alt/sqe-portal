/* 9번: 실행 파일로 화면 넷을 연 새 포털 + 예전 탭 → 닫고 몇 번 눌러야 하나. 이어 간 뒤 자료가 맞나 */
const K=require('./ff.js');const {t}=K;const FIX=process.argv.includes('fix')?require('./fix.js'):null;
K.run(async b=>{const cx=await K.fcx(b);const p=await K.ftab(cx,'new','#/app/audit',2500,FIX);for(const h of ['#/app/rm/issues','#/app/kpi','#/app/mat/list'])await K.nav(p,h,2000);
 const o=await K.ftab(cx,'site','#/app/audit',2500);console.log('멈춤',(await K.shown(p)).length,'포털 창',!!(await K.halt(p)));const all=async()=>{let n=0;for(const f of p.frames())if(await f.evaluate(()=>!!document.getElementById('md-halt')))n++;return n};console.log('창 수(가린 것까지)',await all());await o.close();await p.bringToFront();
 let c=0;const press=async()=>{for(let i=0;i<5;i++){const s=await K.shown(p);if(!s.length)return;const f=s.find(x=>x[0]===p.mainFrame())||s[0];await f[0].evaluate(()=>document.querySelector('#md-halt button').click());c++;await p.waitForTimeout(2600)}};await press();
 for(const h of ['#/app/rm/issues','#/app/kpi','#/app/audit','#/app/mat/list']){await K.nav(p,h,800);await press()}console.log('누른 횟수',c);t('한 번이면 끝남',c===1);
 for(const k of ['mat','rm','audit','kpi'])t(k+' 다시 돎',!(await K.dead(K.ffr(p,k))))});
