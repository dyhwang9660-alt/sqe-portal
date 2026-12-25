/* [MD 몫] loop3을 브라우저에서: 줄 창에서 공장을 고친 뒤 KPI 화면을 여러 번 열면 '확인 필요' 줄이 늘어나는지. node bloop.js (MDF=고친 MD) */
const U=require('./uu.js'),{K,X,V}=U;
K.go(async b=>{const P=X.mk(V,[['용제','m1','가나','C공장','사아',{memo:'R1'}],['용제','m2','가나','C공장','자차',{memo:'R2'}],['용제','m3','가나','B공장','사아'],['용제','m4','가나','B공장','자차']]);['사아','자차'].forEach(s=>['B공장','C공장'].forEach(q=>X.kpi(P,s,q,'2026-08')));P.all();
 const p=await U.open(b,P),n=[(await p.rows()).length],w=[];for(const m of ['R1','R2']){await p.row(m);for(const q of ['C공장','B공장'])await p.evaluate(q=>[...document.querySelectorAll('#drawer-root [data-pc="row"] label')].find(l=>l.innerText.trim()===q).click(),q);await p.save();w.push(await p.box());if(await p.box())await p.okc();await p.waitForTimeout(400);n.push((await p.rows()).length)}
 for(let i=0;i<4;i++){const q=await p.cx.tab('pages/kpi.html#/score',900);await q.close();n.push((await p.rows()).length)}
 K.ok(n[6]===n[3],'KPI 화면을 네 번 열어도 줄 수가 그대로',n.join()+' '+w.join(' / ').slice(0,400));await p.evaluate(()=>location.hash='#/list');await p.waitForTimeout(500);await p.screenshot({path:'out/bloop.png'});await p.cx.close()});
