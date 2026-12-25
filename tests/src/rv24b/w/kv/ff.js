/* 실행 파일(file://) 틀 */
const K=require('./g5.js'),fs=require('fs');module.exports=K;const BASE='https://dyhwang9660-alt.github.io/sqe-portal/',L='file://'+__dirname+'/pc/SQE_portal.html';
K.fcx=async b=>{const cx=await b.newContext({viewport:{width:1440,height:1000}}),p=await cx.newPage();await p.goto('file://'+__dirname+'/pc/blank.html');await p.evaluate(o=>{localStorage.clear();Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]))},K.seed());await p.close();return cx};
/* p.ver를 바꾸면 그때부터 그 판을 준다(사이트에 반영한 것처럼) */
K.ftab=async(cx,ver,hash,ms,tf)=>{const p=await cx.newPage();p.setDefaultTimeout(5000);p.ver=ver;p.on('pageerror',e=>console.log('  ERR',e.message.slice(0,200)));
 await p.route(BASE+'**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname).replace('/sqe-portal',''),x=K.rd(p.ver,u,tf);if(!x)return r.fulfill({status:404});r.fulfill({body:x,headers:{'Access-Control-Allow-Origin':'*','content-type':/html$/.test(u)?'text/html; charset=utf-8':'application/octet-stream'}})});
 await p.goto(L+hash);await p.waitForTimeout(ms||2200);return p};
K.ffr=(p,k)=>p.frames().find(f=>f!==p.mainFrame()&&f.url().includes({mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'}[k]+'.html'));
/* 보이는 멈춤 창을 화면(포털과 보이는 프레임)에서 찾아 누른다 */
K.shown=async p=>{const l=[];for(const f of p.frames()){let vis=true;if(f!==p.mainFrame()){const e=await f.frameElement().catch(()=>null);vis=e&&await e.evaluate(x=>!x.hidden)}const h=vis&&await f.evaluate(()=>{const s=document.getElementById('md-halt');return s?s.innerText.replace(/\n+/g,' / '):null}).catch(()=>null);if(h)l.push([f,h])}return l};
