/* 실제 화면에서 멈추는지: raw data 화면과 포털 일부 복원 */
const x=require('./bk.js'),fs=require('fs');const V=process.env.V||'new',K=process.env.K||'raw',LIM=+process.env.LIM||15000;
const sw=(a,b,t)=>[['sup',a,t],['sup',b,a],['sup',t,b]];
const m=(a,b)=>['mat',{category:'에폭시 수지',name:a},{category:'에폭시 수지',name:b}];
const T={raw:[sw('한빛케미칼','세진정밀','임시'),sw('나래레진','라온포일','임시')],
 portal:[[['mat',{category:'용제',name:'NMP'},{category:'용제',name:'임시'}],['mat',{category:'용제',name:'Thinner EL-7'},{category:'용제',name:'NMP'}],['mat',{category:'용제',name:'임시'},{category:'용제',name:'Thinner EL-7'}],['mat',{category:'용제',name:'PGMEA'},{category:'용제',name:'NMP'}]],[['sup','도담필러','도담소재'],['sup','미르포장','미르팩']]],
 portalcat:[[['cat','경화제','임시'],['cat','첨가제','경화제'],['cat','임시','첨가제'],['cat','용제','첨가제']],[['sup','도담필러','도담소재'],['sup','미르포장','미르팩']]],
 portal0:[sw('나래레진','라온포일','임시').concat([['plant','A공장','임시'],['plant','B공장','A공장'],['plant','임시','B공장'],['plant','C공장','A공장']]),[['sup','도담필러','도담소재']]],
 portalplant:[[['cat','용제','임시'],['cat','동박(Copper Foil)','용제'],['cat','임시','동박(Copper Foil)'],['cat','유리섬유(Glass Cloth)','용제']],[['sup','도담필러','도담소재']]]};
const lock=(p,ms,f)=>Promise.race([f().then(()=>true),new Promise(r=>setTimeout(()=>r(false),ms))]);
(async()=>{const b=await x.start.constructor&&await require('playwright').chromium.launch();const o=await x.other(b,V,T[K][1]);if(K!=='raw')o.data.kpi=null;const p=await x.start(b,V,'pages/materials.html#/list',{t:500});await x.ops(p,T[K][0]);
 const st=q=>q.evaluate(()=>{const o={};['sqe-mat-v1','rm-issue-manager-v2','sqe-audit-v1','sqe-kpi-v1'].forEach(k=>{const t=localStorage.getItem(k);o[k]=t});return o});const s0=await st(p);const cx=p.context();
 const F=__dirname+'/_hang.json';fs.writeFileSync(F,JSON.stringify(o));let t=Date.now(),ok;
 if(K==='raw'){await p.reload();await p.waitForTimeout(400);await p.setInputFiles('#restoreFile',F);await p.waitForSelector('#modal-root #ok');t=Date.now();p.evaluate(()=>setTimeout(()=>document.querySelector('#modal-root #ok').click(),50)).catch(()=>{});await new Promise(r=>setTimeout(r,300))}
 else{await p.goto('http://m.test/SQE_portal.html#/home');await p.waitForTimeout(900);await p.evaluate(()=>BACK.open());await p.setInputFiles('#bkFile',F);await p.waitForSelector('[data-bk="apply"]');t=Date.now();p.evaluate(()=>setTimeout(()=>document.querySelector('[data-bk="apply"]').click(),50)).catch(()=>{});await new Promise(r=>setTimeout(r,300))}
 ok=await lock(p,LIM,async()=>{for(;;){try{await p.evaluate(()=>1,null);return}catch(e){if(/closed|crash/i.test(e.message))throw e;await new Promise(r=>setTimeout(r,100))}}}).catch(e=>'죽음 '+e.message.slice(0,80));
 console.log(V,K,ok===true?'화면이 '+(Date.now()-t)+'ms 뒤에 대답함':ok===false?LIM/1000+'초가 지나도 화면이 멈춰 있음(대답 없음)':ok);
 const {execSync}=require('child_process');if(ok!==true)console.log('  메모리(MB)/CPU:',execSync("ps -eo rss,pcpu,args --sort=-rss | grep -- '--type=renderer' | grep -v grep | head -1 | awk '{print $1/1024, $2}'").toString().trim());
 if(ok!==true){const q=await cx.newPage().catch(()=>null);await Promise.race([p.close({runBeforeUnload:false}),new Promise(r=>setTimeout(r,5000))]);
  try{await q.goto('http://m.test/blank',{timeout:8000});const s1=await st(q);console.log('  탭을 닫은 뒤 저장된 자료:',Object.keys(s0).map(k=>k+(s0[k]===s1[k]?' 그대로':' 바뀜')+(k==='rm-issue-manager-v2'?'(백업 것과 '+(JSON.parse(s1[k]).md.n+'/'+JSON.parse(s1['sqe-mat-v1']).n)+')':'')).join(', '))}catch(e){console.log('  다른 탭도 응답 없음',e.message.slice(0,60))}}
 else console.log('  알림',K==='raw'?await x.toast(p):'');
 await Promise.race([b.close(),new Promise(r=>setTimeout(r,5000))]);process.exit()})();
