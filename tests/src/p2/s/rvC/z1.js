/* 두 탭 시험에서 나온 두 가지를 하나만 골라 다시: node rvC/z1.js [xl|win]  TAB=1이면 kpi.html·audit.html을 따로 띄움 */
const fs=require('fs');let s=fs.readFileSync(__dirname+(process.argv[2]==='xl'?'/yx.js':'/yf.js'),'utf8');const LOGD=1;
const n0=+process.argv[4]||(process.argv[2]==='xl'?7:18),sd=process.argv[3]||(process.argv[2]==='xl'?'s1100':'s2300');
s=s.replace("while(Date.now()-t0<48000){n++;","n="+(n0-1)+";while(n<"+n0+"){n++;");
if(!process.env.TAB)s=s.replace("if(mode==='T'){for(const u of","if(0){for(const u of");
if(process.env.SLOW)s=s.replace("const quick=R(3)===0;","R(3);const quick=false;");
s=s.replace("const u=await p.locator('#toast [data-act=\"undo\"]').count()","if(process.env.LOG){const m=await W.evaluate(()=>({log:MD.read().log.slice(-30),bin:(JSON.parse(localStorage['sqe-kpi-v1']).md||{}).bin,ab:(JSON.parse(localStorage['sqe-audit-v1']).md||{}).bin}));fs.writeFileSync(__dirname+'/o/L_'+process.env.LOG+'_1.json',JSON.stringify(m))}const u=await p.locator('#toast [data-act=\"undo\"]').count()");
if(process.env.LOG)s=s.replace("const tt=await p.innerText('#toast')","fs.writeFileSync(__dirname+'/o/L_'+process.env.LOG+'_2.json',JSON.stringify({log:await W.evaluate(()=>MD.read().log.slice(-30))}));const tt=await p.innerText('#toast')");
process.argv=[process.argv[0],process.argv[1],'T',sd];
const M=require('module'),m=new M(__dirname+'/z1x.js',module);m.filename=__dirname+'/z1x.js';m.paths=module.paths;m._compile(s,m.filename);
