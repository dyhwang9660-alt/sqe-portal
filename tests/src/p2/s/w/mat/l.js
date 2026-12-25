const L=require('../../m/lib.js'),{seed}=require('./seed.js');const K={rm:'rm-issue-manager-v2',au:'sqe-audit-v1',kp:'sqe-kpi-v1',md:'sqe-mat-v1'};
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c)bad++;console.log(c?'ok  ':'FAIL',m)};
const DB=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K[k]||k);
/* 세 화면 자료가 있는 상태에서 단독으로 연다 */
/* MDV2=1: 취합 쪽이 나중에 넣을 새 MD로 바꿔 끼운 화면으로 시험한다 */
const fs=require('fs'),open0=L.open;const v2=async p=>{if(!process.env.MDV2)return;const m=fs.readFileSync('@WORK@/p2/s/md/md.js','utf8').trim();await p.route('http://m.test/**/*.html*',r=>{const f='@WORK@/p2/repo'+decodeURIComponent(new URL(r.request().url()).pathname);if(!fs.existsSync(f))return r.fulfill({status:404});let h=fs.readFileSync(f,'utf8');const i=h.indexOf('var MD = (function () {'),a=h.lastIndexOf('<script>',i)+8,z=h.indexOf('</script>',i);h=h.slice(0,a)+'\n'+m+'\n'+h.slice(z);r.fulfill({body:h,contentType:'text/html; charset=utf-8'})})};
L.open=async(b,u,o)=>{const p=await open0(b,u,o);await v2(p);return p};
const start=async(b,h='#/list',o={})=>{const p=await L.open(b,'pages/materials.html#/list',o);await p.evaluate(()=>localStorage.clear());if(o.seed!==0)await p.evaluate(o.seed||seed);await p.goto('about:blank');await p.goto('http://m.test/pages/materials.html'+h);await p.waitForTimeout(o.t||900);return p};
const go=async(p,h,w=600)=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(w)};
const toast=p=>p.locator('#toast').innerText();
const undo=async p=>{await p.locator('#toast [data-act="undo"]').click();await p.waitForTimeout(250)};
const run=async J=>{const b=await L.chromium.launch();const part=process.argv.slice(2);for(const k of Object.keys(J))if(!part.length||part.includes(k)){console.log('--',k);await J[k](b).catch(e=>ok(false,k+' '+e.message.split('\n').slice(0,4).join(' ')))}console.log(n+'개, 실패 '+bad);await b.close()};
/* 큰 자료 */
const big=(N)=>{localStorage.clear();const P=['A공장','B공장','C공장'],C=['에폭시 수지','용제','동박','경화제','무기 필러'],rows=[];for(let i=0;i<N;i++)rows.push({id:'r'+i,category:C[i%5],name:'원자재 '+(i%240),supplier:'업체'+(i%97),plant:i%11?P[i%3]:'',code:'V'+(i%97),itemCode:'IC-'+i,spec:i%4?'규격 '+i:'',contact:'담당 '+(i%97),memo:'',chk:i%50?'':'rm'});const s={};localStorage.setItem('sqe-mat-v1',JSON.stringify({version:1,id:'big',n:0,log:[],rows:rows.filter(r=>{const k=[r.category,r.name,r.supplier,r.plant].join();return s[k]?0:s[k]=1}),lists:{categories:C,plants:P}}))};
/* 그 줄이 들어 있는 화면 줄의 번호 */
const uid=(p,id)=>p.evaluate(id=>{const d=MD.read();MAT.fixCfg(d);return MAT.unit(d,MAT.byId(d,id)).id},id);const TODAY=new Date().toISOString().slice(0,10);
module.exports={uid,TODAY,L,seed,K,ok,DB,start,go,toast,undo,run,big};
