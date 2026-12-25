/* node 틀(core.js)에서 만든 자료를 브라우저의 raw data 화면에 넣고 눌러 본다. MDF=고친 MD가 든 파일이면 그 MD로 바꾼 화면을 띄운다 */
const K=require('./kk.js'),X=require('./core.js'),fs=require('fs');exports.K=K;exports.X=X;const V=exports.V=process.env.V||'new';
const cut=t=>{const a=t.indexOf('var MD = (function () {'),b=t.indexOf('\n})();',a);return [a,b+6]};
exports.open=async(b,P,o={})=>{const cx=await K.ctx(b,Object.assign({site:V},o));if(process.env.MDF&&V==='new'){const m=fs.readFileSync(process.env.MDF,'utf8'),[c,e]=cut(m),md=m.slice(c,e);await cx.route('http://m.test/pages/**',r=>{const f=__dirname+'/../../repo'+decodeURIComponent(new URL(r.request().url()).pathname);let t=fs.readFileSync(f,'utf8');const [i,j]=cut(t);r.fulfill({body:t.slice(0,i)+md+t.slice(j),contentType:'text/html'})})}
 const s=await cx.newPage();await s.goto('http://m.test/blank');await s.evaluate(o=>{localStorage.clear();Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]))},P.LS);await s.close();
 const p=await cx.tab(o.url||'pages/materials.html#/list',800);p.cx=cx;
 p.box=()=>p.evaluate(()=>{const e=document.querySelector('#modal-root .modal');return e?e.innerText.replace(/\s*\n+\s*/g,' / '):''});
 p.say=()=>p.evaluate(()=>{const t=document.querySelector('#toast');return t&&t.className.includes('show')?t.innerText.replace(/\n/g,' '):''});
 p.rows=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sqe-mat-v1')).rows.map(r=>[r.name,r.supplier,r.plant||'(빈)',r.maker||'-',r.itemCode||'',r.spec||'',r.memo||'',Object.values(r.cf||{}).join(),r.chk||''].join('/')));
 p.row=async memo=>{const id=await p.evaluate(m=>(JSON.parse(localStorage.getItem('sqe-mat-v1')).rows.find(r=>r.memo===m||r.chk===m)||{}).id,memo);await p.evaluate(i=>location.hash='#/list?row='+i,id);await p.waitForTimeout(500);return id};
 p.put=async(k,v)=>{await p.fill('#drawer-root [data-v="'+k+'"]',v);await p.keyboard.press('Tab');await p.waitForTimeout(150)};
 p.save=async()=>{await p.click('#drawer-root [data-act="save-row"]');await p.waitForTimeout(500)};p.okc=async()=>{await p.click('#modal-root #ok');await p.waitForTimeout(500)};
 p.pc=async()=>new X.PC(V,await p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o}));
 return p};
