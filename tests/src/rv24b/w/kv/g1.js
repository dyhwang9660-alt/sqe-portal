/* 1번: node g1.js [new|/path] [fix] [one] */
const K=require('./k.js');const {t}=K;const ver=process.argv[2]||'new',FIX=process.argv.includes('fix');const tf=FIX?(u,x)=>K.FIX1(x):null;
K.run(async b=>{const cx=await K.cx(b);const p=await K.tab(cx,ver,'SQE_portal.html#/app/audit',1500,{tf});await K.nav(p,'#/app/mat/list');
 const o=await K.tab(cx,'site','SQE_portal.html#/home',1500);console.log('멈춤',(await K.halt(p)||{}).h);await o.close();if(await K.halt(p))await K.press(p);t('창 닫힘',!(await K.halt(p)));
 if(ver!=='../rv20/new')for(const k of ['audit','mat'])t(k+' 화면의 MD가 다시 돎',!(await K.dead(K.fr(p,k))));
 console.log('알림',await K.maker(p,'x','M1'));t('AUDIT과 KPI가 M1로',JSON.stringify(await K.spot(p)).includes('"audit:AU":["M1"'),await K.spot(p));
 const n=await K.tab(cx,ver,'SQE_portal.html#/app/audit',1500,{tf});const v=await K.st(n,'AU');t('다른 탭에서 AU를 '+v,await K.gst(p,'AU')===v);
 await K.nav(p,'#/app/audit');const v2=await K.st(p,'AV');t('이 탭에서 AV를 '+v2,await K.gst(p,'AV')===v2);t('AU가 그대로 남음',await K.gst(p,'AU')===v,await K.gst(p,'AU'));
});
