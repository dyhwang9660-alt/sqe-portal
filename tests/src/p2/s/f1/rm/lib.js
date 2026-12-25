const K=require('../../aud/kit.js');exports.K=K;
exports.run=async(name,fn,o={})=>{const b=await K.chromium.launch();let n=0,bad=0;const errs=[];const ok=(c,m,x)=>{n++;if(!c){bad++;console.log('  X',m,x===undefined?'':JSON.stringify(x))}else if(process.env.V)console.log('  o',m)};
 const open=async(u,oo={})=>{const p=await K.start(b,u,Object.assign({t:900},oo));p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/error|warning/.test(m.type())&&!/404/.test(m.text())&&errs.push(m.text()));p.say=true;p.dlg=[];p.on('dialog',d=>{p.dlg.push(d.message());p.say?d.accept():d.dismiss()});
  p.it=id=>p.evaluate(id=>JSON.parse(localStorage.getItem('rm-issue-manager-v2')).issues.find(i=>i.id===id),id);p.raw=()=>K.DB(p,'mat');p.db=()=>K.DB(p,'rm');
  p.go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(350)};p.ck=async s=>{await p.locator(s).first().click();await p.waitForTimeout(250)};p.tx=s=>p.locator(s).first().innerText();p.toast=()=>p.evaluate(()=>document.querySelector('#toast').textContent);
  p.dl=async f=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:20000}),f()]);const o='out/'+(process.pid)+'_'+Math.random().toString(36).slice(2,6)+'_'+d.suggestedFilename();await d.saveAs(o);return {f:o,n:d.suggestedFilename()}};return p};
 try{await fn({b,open,ok})}catch(e){bad++;console.log('  !!',e.stack.split('\n').slice(0,6).join('\n'))}
 ok(!errs.length,'화면 오류 0',errs);console.log(name+': '+(n-bad)+'/'+n);if(bad)process.exitCode=1;await b.close()};
