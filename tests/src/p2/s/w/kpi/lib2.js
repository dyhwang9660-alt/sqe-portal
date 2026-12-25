/* 여러 창을 한 브라우저 안에서 여는 도구: open(b, url, opt) → page, 같은 cx로 다른 창 */
const L=require('../../m/lib.js');const fs=require('fs');
exports.L=L;exports.ok=(c,m)=>{exports.n=(exports.n||0)+1;if(!c)exports.bad=(exports.bad||0)+1;console.log(c?'ok  ':'FAIL',m)};
exports.end=()=>console.log('--- '+(exports.n||0)+'개 중 실패 '+(exports.bad||0));
exports.cx=async(b,o={})=>{const cx=await b.newContext({viewport:o.vp||{width:1440,height:1000},acceptDownloads:true,reducedMotion:o.rm?'reduce':'no-preference',hasTouch:!!o.touch,isMobile:!!o.touch});
await cx.route('http://m.test/**',r=>{let f='@WORK@/p2/repo'+decodeURIComponent(new URL(r.request().url()).pathname);if(o.base&&f.endsWith('.html'))f=__dirname+'/../../m/base_'+f.split('/').pop();if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:f.endsWith('blank.html')?200:404,body:'<p>빈 화면</p>',contentType:'text/html'});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
cx.go=async(url,w)=>{const p=await cx.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>{exports.bad=(exports.bad||0)+1;console.log('ERR',e.message.split('\n')[0],(e.stack||'').split('\n')[1])});p.on('console',m=>/warning|error/.test(m.type())&&!/404/.test(m.text())&&console.log('CON',m.text()));await p.goto('http://m.test/'+url);await p.waitForTimeout(w||700);return p};return cx};
exports.go=async(p,h)=>{await p.evaluate(h=>{if(location.hash===h)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h},h);await p.waitForTimeout(380)};
exports.db=(p,k)=>p.evaluate(k=>JSON.parse(localStorage[k]||'null'),k||'sqe-kpi-v1');exports.raw=p=>exports.db(p,'sqe-mat-v1');
exports.set=(p,o)=>p.evaluate(o=>{localStorage.clear();Object.keys(o).forEach(k=>localStorage[k]=JSON.stringify(o[k]))},o);
