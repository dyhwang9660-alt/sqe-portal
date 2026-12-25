/* 4번: 켜 둔 예전 포털(file://)에서 반영 뒤 새 화면을 처음 열면 */
const K=require('./ff.js');const {t}=K;const FIX=process.argv.includes('fix')?require('./fix.js'):null;
K.run(async b=>{const cx=await K.fcx(b);const p=await K.ftab(cx,'site','#/home',2500,FIX);p.ver='new';await K.nav(p,'#/app/audit',3000);const f=K.ffr(p,'audit');
 console.log('parent.MD',await f.evaluate(()=>{try{return String(window.parent.MD)}catch(e){return e.name}}),'| 껍데기 판',await p.evaluate(()=>MD.V),'화면 판',await f.evaluate(()=>MD.V));
 for(let i=0;i<4;i++){const s=await K.shown(p);console.log(i+'번 누른 뒤',s.map(x=>x[1].slice(0,20)+' … '+x[1].slice(-60)).join(' ## ')||'없음');if(!s.length||/새로고침$/.test(s[0][1]))break;await s[0][0].evaluate(()=>document.querySelector('#md-halt button').click());await p.waitForTimeout(2700)}
 const s=await K.shown(p);t('새로고침 안내이거나 풀림',!s.length||/새로고침$/.test(s[0][1]));
 if(s.length&&/새로고침$/.test(s[0][1])){await s[0][0].evaluate(()=>document.querySelector('#md-halt button').click());await p.waitForTimeout(4000);console.log('새로고침 뒤 판',await p.evaluate(()=>MD.V),'창',(await K.shown(p)).length,p.url().slice(-40));t('새로고침하면 풀림',await p.evaluate(()=>MD.V)===2&&!(await K.shown(p)).length)}
});
