// 주소·거르기 (약속1, fA-3, fA-15, fA-8, uA-18)
const {run}=require('./lib.js');const T=new Date().toLocaleDateString('sv');
run('n4 거르기',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues/f?cat='+encodeURIComponent('용제')+'&name='+encodeURIComponent('pgmea ')+'&sup='+encodeURIComponent('한빛케미칼')+'&plant='+encodeURIComponent('A공장')+'&st=_open');
 const db=await p.db(),mn=i=>db.materials.find(m=>m.id===i.materialId),open1=i=>i.status!=='완료',cnt=()=>p.locator('tr.r').count(),chips=()=>p.evaluate(()=>[...document.querySelectorAll('.fbar .fpill.on,.fbar .fsel.on')].map(e=>e.classList.contains('fsel')?e.querySelector('select').selectedOptions[0].text:e.innerText.trim())),stats=()=>p.evaluate(()=>[...document.querySelectorAll('.stats .stat')].map(e=>(e.classList.contains('on')?'*':'')+e.querySelector('b').textContent)),I=db.issues;
 const go=async o=>{await p.go('#/issues/f?'+Object.keys(o).map(k=>k+'='+encodeURIComponent(o[k])).join('&'))};
 let w=I.filter(i=>mn(i).name==='PGMEA'&&i.supplier==='한빛케미칼'&&i.plant==='A공장'&&open1(i)).length;ok(w>0&&await cnt()===w,'cat·name·sup·plant·st',[await cnt(),w]);console.log('  ',await chips(),await stats(),await p.evaluate(()=>location.hash));
 ok((await chips()).length===4,'걸린 조건이 다 보임(상태는 숫자 칸)',await chips());ok((await stats())[2]==='*'+w,'진행 중 칸이 켜지고 그 수',await stats());
 // 하나씩 지움
 for(const k of ['category','plant','supplier','materialId']){await p.ck('[data-act=clear-filter][data-k='+k+']')}ok(!(await chips()).length&&await cnt()===I.filter(open1).length,'하나씩 지워짐',await chips());
 await go({type:'이물',ym:'2026-12'});w=I.filter(i=>i.issueType==='이물'&&i.reportDate.startsWith('2026-12')).length;ok(await cnt()===w,'type·ym',[await cnt(),w]);let s=await stats();ok(s[0]==='*'+w&&s[1]===String(I.filter(i=>i.issueType==='이물').length),'이번 달 ym이면 신규 칸이 켜짐',s);ok((await chips()).some(c=>/2026년 12월 등록/.test(c)),'달 알약',await chips());
 await go({ym:'2026-10'});w=I.filter(i=>i.reportDate.startsWith('2026-10')).length;ok(await cnt()===w,'앞의 조건은 비움',[await cnt(),w]);s=await stats();ok(!s.some(x=>x[0]==='*'),'다른 달이면 켜진 칸 없음',s);
 await p.ck('.stat[data-s=done]');ok(await cnt()===+(await stats())[3].slice(1),'칸의 수만큼 보임',[await cnt(),await stats()]);
 await go({q:'김OO'});ok(await p.inputValue('.fbar input')==='김OO','q');
 await go({name:'없는 원자재'});ok(await cnt()===0&&(await chips())[0]==='없는 원자재','없는 이름도 알약으로',await chips());await p.ck('[data-act=clear-filter][data-k=name]');ok(await cnt()===26,'지우면 전체');
 // 같은 이름이 두 종류에
 await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));s.materials.push({id:'mx',category:'첨가제',name:'PGMEA',suppliers:[{name:'한빛케미칼',code:''}],memo:''});s.issues.push(Object.assign({},s.issues[0],{id:'ix',no:'RM-2026-900',materialId:'mx'}));localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(900);
 await go({name:'PGMEA'});let n=I.filter(i=>mn(i).name==='PGMEA').length;ok(await cnt()===n+1,'종류 없이 오면 같은 이름 모두',[await cnt(),n+1]);await go({cat:'첨가제',name:'PGMEA'});ok(await cnt()===1,'종류가 있으면 그것만',await cnt());
 // 조건 더
 await go({});ok(!(await p.locator('.fbar [data-filter=plant]').count()),'처음엔 접힘');await p.ck('[data-act=filt-toggle]');ok(await p.locator('.fbar [data-filter=report8d]').count()===1,'8D 거르기');const o8=await p.locator('.fbar [data-filter=report8d] option').allInnerTexts();ok(o8.join()==='8D,8D 미요청,8D 요청,8D 회신완료','8D 선택지',o8);
 await p.selectOption('.fbar [data-filter=report8d]','요청');await p.waitForTimeout(250);ok(await cnt()===I.filter(i=>i.report8d==='요청').length,'8D 요청',await cnt());await p.screenshot({path:'out/n4a.png'});
 await p.ck('[data-act=filt-toggle]');ok(await p.locator('.fbar [data-filter=plant]').count()===0&&await p.locator('.fbar [data-filter=report8d]').count()===1,'접어도 걸린 것은 보임');ok(await cnt()===I.filter(i=>i.report8d==='요청').length,'접어도 조건 유지');await p.screenshot({path:'out/n4b.png'});
 // 엑셀 이름
 await p.ck('.bar [data-act=export], [data-act=export]');await p.waitForTimeout(300);await p.screenshot({path:'out/n4c.png'});const ro=p.locator('#modal-root input[type=radio][value=filter],#modal-root input[value=filtered]');if(await ro.count())await ro.first().check();await p.evaluate(()=>{const c=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.__dn=this.download;return c.call(this)}});const d=await p.dl(()=>p.locator('[data-act=do-export]').click());d.n=await p.evaluate(()=>window.__dn);console.log('  ',d.n);ok(/필터_8D_요청/.test(d.n),'엑셀 이름에 8D',d.n);require('fs').renameSync(d.f,'out/flt.xlsx');
 // 현황판 신규
 await p.go('#/dash');await p.ck('.kpi[data-df=month]');await p.waitForTimeout(400);s=await stats();ok(s[0][0]==='*'&&await cnt()===+s[0].slice(1),'현황판 이번 달 신규 → 그 칸이 켜짐',s);
 // 숫자 칸은 다른 조건 안에서
 await p.selectOption('.fbar [data-filter=supplier]','한빛케미칼');await p.waitForTimeout(900);s=await stats();const sI=(await p.db()).issues.filter(i=>i.supplier==='한빛케미칼');ok(s[1]===String(sI.length)&&s[2]===String(sI.filter(open1).length),'협력사 안에서 셈',[s,sI.length,sI.filter(open1).length,sI.map(i=>i.id+i.status)]);
 await p.fill('.fbar input','이물');await p.waitForTimeout(350);s=await stats();ok(+s[1]<sI.length,'글자를 치면 숫자도',s);
 // 예전 주소
 await p.go('#/issues/sup-'+encodeURIComponent('나래레진'));ok(await cnt()===I.filter(i=>i.supplier==='나래레진').length,'예전 주소 sup-');await p.go('#/issues/cat-'+encodeURIComponent('용제'));ok(await cnt()===I.filter(i=>mn(i).category==='용제').length,'예전 주소 cat-');await p.go('#/issues/month');s=await stats();ok(s[0][0]==='*','예전 주소 month');await p.go('#/issues/st-완료');ok((await stats())[3][0]==='*','예전 주소 st-완료');await p.go('#/issues/q-d8');ok(await cnt()>0,'q-d8');await p.go('#/issues/new?cat='+encodeURIComponent('용제')+'&name=NMP');ok(await p.inputValue('#modal-root [data-f=_matName]')==='NMP','new?');
});
