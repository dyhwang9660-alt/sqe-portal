// 포털 메뉴나 주소로 떠날 때(flow1): 수정 창과 진행 내용에 적던 것이 있어도 한 번만 묻고, 취소하면 둘 다 그대로 남는다. node w1.js 1|2 (둘로 나눔)
const L=require('./lib.js');
L.run('w1 '+(process.argv[2]||1),async({tab,ok,same})=>{const p=await tab('SQE_portal.html#/app/rm/issues',1500),f=p.f;let asks=[],ans=true;p.removeAllListeners('dialog');p.on('dialog',d=>{asks.push(d.message());(ans?d.accept():d.dismiss()).catch(()=>{})});
 const S=()=>f.evaluate(()=>({창:!!document.querySelector('#modal-root [data-f]'),창글:(document.querySelector('#modal-root [data-f="description"]')||{}).value||'',상세:window.__RM.ui.drawer||'',적던글:(document.querySelector('#cmp-text')||{}).value||'',주소:location.hash}));
 const reset=async()=>{ans=true;await p.evaluate(()=>{location.hash='#/app/rm/issues'});await p.waitForTimeout(350);await f.evaluate(()=>{const c=document.querySelector('#modal-root [data-act="form-close"]');if(c)c.click()});await p.waitForTimeout(80);if((await S()).상세)await f.evaluate(()=>document.querySelector('[data-act="drawer-close"],[data-act="close-drawer"]').click());await p.waitForTimeout(80);asks=[]};
 const to={데이터:'#/app/rm/data','같은 이슈':'#/app/rm/issues/i-i1','다른 이슈':'#/app/rm/issues/i-i4','새 이슈':'#/app/rm/issues/new','다른 앱':'#/app/audit'};
 for(const [form,typed] of process.argv[2]==='2'?[[0,1],[0,0],[2,1]]:[[1,1],[1,0]])for(const k in to)for(const a of [false,true]){
  if(k==='다른 앱'&&!a&&!form&&!typed)continue;await p.evaluate(()=>{location.hash='#/app/rm/issues'});await p.waitForTimeout(120);await reset();
  await p.evaluate(()=>{location.hash='#/app/rm/issues/i-i1'});await p.waitForTimeout(300);if(typed)await f.fill('#cmp-text','적는 중');if(form){await f.click('#drawer-root [data-act="edit-issue"]');await p.waitForTimeout(120);if(form===1)await f.fill('#modal-root [data-f="description"]','고친 글')}
  const b=await S(),nm=k+' 창'+['없음','고침','그대로'][form]+(typed?' 적는 중':'')+(a?' 확인':' 취소');ok(!!b.창===!!form&&b.상세==='i1',nm+' 준비',b);asks=[];ans=a;await p.evaluate(h=>{location.hash=h},to[k]);await p.waitForTimeout(k==='다른 앱'?500:350);const s=await S();
  const need=(form===1||typed&&k!=='같은 이슈')&&k!=='다른 앱';ok(asks.length<=1,nm+': 물음은 한 번',asks);if(k==='다른 앱'){ok(s.창===b.창&&s.창글===b.창글&&s.적던글===b.적던글||a,nm+': 적던 것이 남음',[b,s,asks]);continue}
  ok(asks.length===(need?1:0),nm+': 물음 수',[asks,need]);
  if(need&&!a){same([s.창,s.창글,s.상세,s.적던글],[b.창,b.창글,b.상세,b.적던글],nm+': 그대로 남음');ok(!/data|new|i-i4/.test(await p.evaluate(()=>location.hash)),nm+': 주소도 제자리',await p.evaluate(()=>location.hash))}
  else{if(k==='새 이슈')ok(s.창&&!s.창글,nm+': 새 창',s);else ok(!s.창,nm+': 창이 닫힘',s);if(k==='데이터')ok(!s.상세&&/data/.test(s.주소),nm+': 옮겨 감',s);if(k==='같은 이슈')ok(s.상세==='i1'&&s.적던글===b.적던글,nm+': 적던 글이 남음',s);if(k==='다른 이슈')ok(s.상세==='i4'&&!s.적던글,nm+': 그 이슈로',s)}}
},{len:420});
