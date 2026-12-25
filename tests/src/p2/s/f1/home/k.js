// 공용: 점검 자료로 포털 열기
const K=require('../../aud/kit.js');let bad=0;exports.K=K;exports.ok=(c,m)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',m)};exports.bad=()=>bad;exports.D=__dirname+'/';
exports.run=async(fn,o)=>{const b=await K.chromium.launch();try{await fn(b)}catch(e){bad++;console.log('FAIL 멈춤',e.message.split('\n').slice(0,4).join(' | '))}await b.close();console.log('실패',bad)};
exports.go=async(p,h,w=500)=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(w)};
exports.anims=p=>p.evaluate(()=>document.getAnimations().filter(a=>a.constructor.name==='Animation').map(a=>{const t=a.effect.target;return (t.id?'#'+t.id:(t.className&&t.className.baseVal===undefined?t.className:t.tagName)||t.tagName)+(a.effect.pseudoElement||'')}));
