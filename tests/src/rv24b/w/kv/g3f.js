/* 3번을 실행 파일(file://)에서: 창이 포털 하나뿐일 때 뒤 화면 글쇠가 막히는지 */
const K=require('./ff.js');const {t}=K;const FIX=process.argv.includes('fix')?require('./fix.js'):null;
K.run(async b=>{const cx=await K.fcx(b);const p=await K.ftab(cx,'new','#/app/audit',2500,FIX);const f=K.ffr(p,'audit');await f.evaluate(()=>[...document.querySelectorAll('[data-audit]')].find(x=>x.getAttribute('data-audit')==='AV').click());await p.waitForTimeout(400);await K.nav(p,'#/app/kpi',2000);
 const o=await K.ftab(cx,'site','#/app/audit',2500);await p.bringToFront();await p.goBack();await p.waitForTimeout(700);const w=await K.gst(p,'AV');for(let i=0;i<6;i++)await p.keyboard.press('Tab');const foc=await p.evaluate(()=>document.activeElement.tagName+(document.activeElement.closest('#md-halt')?'(멈춤 창)':''));console.log('초점',foc,'| 화면 안 창',!!(await K.halt(f)));for(let i=0;i<4;i++)await p.keyboard.press('ArrowDown');await p.waitForTimeout(600);t('뒤 화면 그대로',await K.gst(p,'AV')===w);
 await o.close()});
