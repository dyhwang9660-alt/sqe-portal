// 홈 첫 화면의 이슈 링크, 포털 전체 백업 파일을 이슈 화면에서 복원, 메뉴 옮겨 다니기
const {run,K}=require('./lib.js');const fs=require('fs');
run('c2 포털',async({open,ok})=>{const p=await open('SQE_portal.html#/home',{t:1800,vp:{width:1440,height:900}});
 const L=await p.evaluate(()=>[...document.querySelectorAll('a[href*="#/app/rm"]')].filter(a=>a.offsetParent).map(a=>[a.getAttribute('href'),a.innerText.replace(/\s+/g,' ').slice(0,70)]));
 for(const x of L){await p.evaluate(h=>location.hash=h,x[0]);await p.waitForTimeout(L[0]===x?1300:350);const f=K.frame(p,'rm');console.log('  ',decodeURIComponent(x[0]),'|',x[1],'→',await f.evaluate(()=>[(document.querySelector('#list-cnt b')||{}).textContent,(document.querySelector('.stat.on')||{innerText:''}).innerText.replace(/\n/g,' '),document.querySelector('.drawer')?'이슈창 '+document.querySelector('.dr-top .no').innerText:'',document.querySelector('.modal')?'창':''].join(' / ')))}
 // 전체 백업
 await p.evaluate(()=>location.hash='#/app/rm/issues/all');await p.waitForTimeout(500);let f=K.frame(p,'rm');await p.keyboard.press('Escape');
 const db0=JSON.stringify(await K.DB(p,'rm')),mat0=JSON.stringify(await K.DB(p,'mat'));
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:8000}),f.locator('.notice [data-act=backup-all]').click()]);console.log('   받은 파일',d.suggestedFilename());await d.saveAs('out/all.json');const J=JSON.parse(fs.readFileSync('out/all.json','utf8'));
 ok(J.sqe==='all'&&J.data.rm.issues.length===26&&J.data.mat&&J.data.audit&&J.data.kpi,'포털 백업 파일',[J.sqe,Object.keys(J.data)]);ok(JSON.stringify(J.data.rm)===db0,'rm은 저장된 자료 그대로');
 // 이슈를 바꾸고 나서 복원
 await f.evaluate(()=>location.hash='#/issues/i-i1');await p.waitForTimeout(500);await f.locator('[data-act=st-menu]').first().click();await p.waitForTimeout(150);await f.locator('[data-act=st-set][data-v="완료"]').click();await p.waitForTimeout(300);
 ok((await K.DB(p,'rm')).issues.find(i=>i.id==='i1').status==='완료','바꿈');await p.keyboard.press('Escape');await p.waitForTimeout(300);
 await f.evaluate(()=>location.hash='#/data');await p.waitForTimeout(400);console.log('  ',(await f.locator('.data').innerText()).replace(/\n+/g,' | ').slice(0,600));p.dlg.length=0;
 await f.locator('#restore-file').setInputFiles('out/all.json');await p.waitForTimeout(900);console.log('   묻는 말',p.dlg);const a=await K.DB(p,'rm'),df=[];J.data.rm.issues.forEach(o=>{const n=a.issues.find(i=>i.id===o.id)||{};new Set([...Object.keys(o),...Object.keys(n)]).forEach(k=>{if(JSON.stringify(o[k])!==JSON.stringify(n[k]))df.push([o.id,k,JSON.stringify(o[k]),JSON.stringify(n[k])])})});ok(a.issues.find(i=>i.id==='i1').status===J.data.rm.issues.find(i=>i.id==='i1').status&&a.issues.length===26&&!df.filter(x=>x[1]!=='status'&&x[1]!=='statusPrev').length,'이슈가 백업대로 (예전 상태 이름만 새 이름으로)',df);console.log('   다른 칸',[...new Set(df.map(x=>x.slice(1).join(':')))]);
 ok(JSON.stringify((await K.DB(p,'mat')).rows)===JSON.stringify(JSON.parse(mat0).rows),'raw data 줄은 그대로');ok(!await f.locator('.notice').count(),'띠 없음');console.log('   알림',await f.evaluate(()=>document.querySelector('#toast').textContent));
 console.log('   왼쪽 아래',await p.evaluate(()=>{const e=[...document.querySelectorAll('aside,nav,.side')].map(x=>x.innerText).join(' ');return e.replace(/\s+/g,' ').slice(-120)}));
});
