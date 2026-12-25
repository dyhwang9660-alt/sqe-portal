// 이슈 화면 새 시험의 공통 부분. 여러 탭을 한 저장소로 열고 확인을 센다
const fs=require('fs'),path=require('path'),S='@WORK@/p2/s';const K=require('./rv/k.js');exports.K=K;
exports.T=new Date().toISOString().slice(0,10);
exports.run=async(name,fn,o={})=>{const {chromium}=require(S+'/m/lib.js');const b=await chromium.launch();let n=0,bad=0;const errs=[];
 const ok=(c,m,x)=>{n++;if(!c){bad++;console.log('  X',m,x===undefined?'':JSON.stringify(x))}else if(process.env.V)console.log('  o',m)};
 const same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m,[a,b]);
 try{const cx=await K.ctx(b,o);await cx.seed();if(o.prep){const q=await cx.newPage();await q.goto('http://m.test/blank');await q.evaluate(o.prep);await q.close()}
  cx.tab=async(u,t)=>{const p=await cx.open(u,t);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/error|warning/.test(m.type())&&!/404/.test(m.text())&&errs.push(m.text()));
   const f=/^pages/.test(u)?p.mainFrame():K.frame(p,'rm');p.f=f;if(f){await K.toasts(f);f.t=()=>f.evaluate(()=>{const t=window.__t.slice();window.__t.length=0;return t})}
   p.w=ms=>p.waitForTimeout(ms);p.db=()=>K.DB(p,'rm');p.it=async id=>(await p.db()).issues.find(i=>i.id===id);p.mem=id=>f.evaluate(id=>{const i=window.__RM.state().issues.find(x=>x.id===id);return i?JSON.parse(JSON.stringify(i)):null},id);
   p.go=async h=>{await f.evaluate(h=>{location.hash=h},h);await p.w(350)};p.ck=async(s,t)=>{await f.click(s,{timeout:t||4000});await p.w(180)};
   p.hist=async(act,id)=>{await f.evaluate(([a,i])=>document.querySelector('[data-act="'+a+'"][data-hid="'+i+'"]').click(),[act,id]);await p.w(180)};
   p.at=()=>f.evaluate(()=>window.__RM.ui.drawer);return p};
  cx.asked=()=>{const d=cx.dlg.slice();cx.dlg.length=0;return d};
  await fn({cx,ok,same,b})}catch(e){bad++;console.log('  !!',e.stack.split('\n').slice(0,6).join('\n'))}
 ok(!errs.length,'화면 오류 0',errs);console.log(name+': '+(n-bad)+'/'+n);if(bad)process.exitCode=1;await b.close()};
exports.sh=i=>i?[i.status,i.closeDate||'',i.history.map(h=>h.date+'|'+(h.status||'')+'|'+(h.text||''))]:null;
