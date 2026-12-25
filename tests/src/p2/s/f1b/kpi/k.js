/* 시험 도구. VER=old 이면 고치기 전 판(old/)으로. host: KPI 화면을 품은 가짜 포털(주고받은 말을 적는다) */
const fs=require('fs'),path=require('path'),S='@WORK@/p2/s';
const {chromium}=require(S+'/m/lib.js'),seed=require(S+'/aud/seed.js'),seedx=require(S+'/rv1/연결/seedx.js');
const REPO='@WORK@/p2/repo',OLD=__dirname+'/old',KEY={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'},FILE={mat:'materials',rm:'rm_issue_v2',audit:'audit',kpi:'kpi'};
exports.D=__dirname;exports.KEY=KEY;exports.seed=seed;exports.seedx=seedx;exports.S=S;const VER=exports.VER=process.env.VER||'new';
const HOST='<!DOCTYPE html><meta charset=utf-8><title>h</title><body style="margin:0"><iframe id=f src="/pages/kpi.html__H__" style="border:0;width:100%;height:100vh"></iframe><script>window.L=[];addEventListener("message",e=>{if(e.data&&e.data.sqe)L.push(e.data)});window.say=m=>document.getElementById("f").contentWindow.postMessage(m,"*")</script>';
let n=0,bad=0;exports.ok=(c,t,x)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t+(x===undefined?'':' → '+(typeof x==='string'?x:JSON.stringify(x))))};
exports.go=async(f,o={})=>{const b=await chromium.launch();try{const cx=await b.newContext({viewport:o.vp||{width:1440,height:900},acceptDownloads:true,reducedMotion:o.motion?'no-preference':'reduce',hasTouch:!!o.touch,isMobile:!!o.touch});cx.dlg=[];cx.err=[];
await cx.route('http://m.test/**',r=>{const u=new URL(r.request().url()),q=decodeURIComponent(u.pathname);if(q==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});if(q==='/host')return r.fulfill({body:HOST.replace('__H__',decodeURIComponent(u.search.slice(1))),contentType:'text/html; charset=utf-8'});
let g=VER==='old'?OLD+q:REPO+q;if(!fs.existsSync(g)||fs.statSync(g).isDirectory())g=REPO+q;if(!fs.existsSync(g)||fs.statSync(g).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(g),contentType:g.endsWith('.html')?'text/html; charset=utf-8':g.endsWith('.js')?'text/javascript':'application/octet-stream'})});
cx.seed=async(fn=seed,fix)=>{const p=await cx.newPage();await p.goto('http://m.test/blank');await p.evaluate(fn);if(fix)await p.evaluate(fix);await p.close()};
cx.open=async(u,t=1000)=>{const p=await cx.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>{cx.err.push(e.message);console.log('  ERR',e.message)});p.on('dialog',async d=>{cx.dlg.push(d.type()+': '+d.message());await d.accept()});await p.goto('http://m.test/'+u);await p.waitForTimeout(t);p.K=()=>p.frames().find(x=>x.url().includes('/pages/kpi.html'));p.F=k=>p.frames().find(x=>x.url().includes('/pages/'+FILE[k]+'.html'));p.DB=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY[k]||k);return p};
await f(cx,b);exports.ok(!cx.err.length,'화면 오류 없음',cx.err)}catch(e){bad++;console.log('FAIL',e.stack.split('\n').slice(0,7).join('\n'))}await b.close();console.log('--- '+n+'개 중 실패 '+bad);process.exitCode=bad?1:0};
/* 저장 공간을 left 글자만 남기고 채운다 */
exports.fill=(p,left=0)=>p.evaluate(left=>{let lo=0,hi=6e6;localStorage.removeItem('zz_fill');while(lo<hi){const m=(lo+hi+1)>>1;try{localStorage.setItem('zz_fill','x'.repeat(m));lo=m}catch(e){hi=m-1}}localStorage.setItem('zz_fill','x'.repeat(Math.max(0,lo-left)));return lo},left);
exports.free=p=>p.evaluate(()=>{localStorage.removeItem('zz_fill');localStorage.removeItem('zz_top')});
exports.toasts=f=>f.evaluate(()=>{window.__t=[];const e=document.querySelector('#toast');new MutationObserver(()=>{const t=e.textContent;if(t&&window.__t[window.__t.length-1]!==t)window.__t.push(t)}).observe(e,{childList:true,characterData:true,subtree:true})});
exports.said=async f=>f.evaluate(()=>{const t=window.__t;window.__t=[];return t});
/* 이미 거의 찬 곳의 남은 자리를 마저 채운다 (빠르다) */
exports.top=p=>p.evaluate(()=>{let lo=0,hi=60000;while(lo<hi){const m=(lo+hi+1)>>1;try{localStorage.setItem('zz_top','x'.repeat(m));lo=m}catch(e){hi=m-1}}localStorage.setItem('zz_top','x'.repeat(lo));return lo});
