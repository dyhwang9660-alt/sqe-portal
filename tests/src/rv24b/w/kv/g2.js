/* 2번: 멈춘 동안 AI 것. node g2.js ver [fix] : 포털의 AI.give가 하는 것과 똑같이(1초마다 다시) 보낸다 */
const K=require('./k.js');const {t}=K;const ver=process.argv[2]||'new',FIX=process.argv.includes('fix');
const tf=FIX?(u,x)=>K.FIX1(x).replace('  function put(app, st, ops) {\n','  function put(app, st, ops) {\n    if (MD.halted()) return [];\n').replace('return { V: V, go: go,','return { V: V, go: go, halted: function () { return !!stop; },'):null;
/* 진짜 연결 프로그램 흉내: 포털의 AI 코드를 그대로 돌린다 */
const q=[];const srv=async p=>{await p.route('http://127.0.0.1:8790/**',async r=>{const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','content-type':'application/json'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:H});const act=r.request().url().split('/').pop(),J=o=>r.fulfill({status:200,headers:H,body:JSON.stringify(o)}).catch(()=>{});if(act==='hello')return J({sid:'S',acked:{rm:0,audit:0},version:1,log:[],urls:[]});if(act!=='wait')return J({});const bd=JSON.parse(r.request().postData()||'{}');for(let i=0;i<200;i++){const l=q.filter(o=>o.seq>((bd.after||{})[o.app]||0));if(l.length)return J({ops:l,log:[]});await new Promise(z=>setTimeout(z,50))}J({ops:[],log:[]})})};
K.run(async b=>{const cx=await K.cx(b,{ls:{'sqe-ai':JSON.stringify({url:'http://127.0.0.1:8790',key:'k',client:'c'})}});
 const p=await K.tab(cx,ver,'SQE_portal.html#/app/audit',1800,{tf,pre:srv});const o=await K.tab(cx,'site','SQE_portal.html#/app/audit',1500,{pre:srv});
 console.log('멈춤',(await K.halt(p)||{}).h);const v=await K.st(o,'AU');t('예전 탭에서 AU를 '+v,await K.gst(p,'AU')===v);await o.close();await p.waitForTimeout(400);
 const sup=(await K.db(p,'audit')).suppliers[0].id;q.push({seq:1,app:'audit',coll:'audits',id:'ai1',add:{id:'ai1',no:'AU-2026-900',supplierId:sup,date:'2026-12-20',type:'정기 AUDIT',materials:[],findings:[],result:'PASS',cf:{}},note:'등록'});
 await p.waitForTimeout(2500);const has=async()=>!!(await K.db(p,'audit')).audits.find(a=>a.id==='ai1');console.log('멈춘 동안 AI 것이 들어감',await has());t('AU 완료가 남음',await K.gst(p,'AU')===v,await K.gst(p,'AU'));
 if(await K.halt(p)){await K.press(p);await p.waitForTimeout(2500)}t('이어 간 뒤 AI 것이 있음',await has());t('이어 간 뒤 AU 완료가 남음',await K.gst(p,'AU')===v,await K.gst(p,'AU'));
});
