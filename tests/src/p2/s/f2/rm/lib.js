/* 시험 도구. run('이름', 자료(1|2), async(t)=>…, {vp, url, file}) */
const fs=require('fs');const {chromium}=require('../../m/lib.js');const R='@WORK@/p2/repo';
const SEED={1:require('../../aud/seed.js'),2:require('../../aud/seed2.js')};
exports.K={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
exports.run=async(name,sd,fn,o={})=>{const b=await chromium.launch(),t0=Date.now();let n=0,bad=0;const errs=[];
 const ok=(c,m,x)=>{n++;if(!c){bad++;console.log('  X',m,x===undefined?'':JSON.stringify(x).slice(0,700))}else if(process.env.VB)console.log('  o',m);return !!c};
 const same=(a,b2,m)=>ok(JSON.stringify(a)===JSON.stringify(b2),m,[a,b2]);
 try{const cx=await b.newContext({viewport:o.vp||{width:1440,height:900},acceptDownloads:true,reducedMotion:o.mo?'no-preference':'reduce'});
  await cx.route('http://m.test/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname);if(p==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});const f=o.file&&/rm_issue_v2/.test(p)?o.file:R+p;if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
  const open=async(u,t=700)=>{const p=await cx.newPage();p.setDefaultTimeout(6000);p.dlg=[];p.ans=true;p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>/error/.test(m.type())&&!/404/.test(m.text())&&errs.push(m.text()));p.on('dialog',d=>{p.dlg.push(d.message());(p.ans?d.accept():d.dismiss()).catch(()=>{})});await p.goto('http://m.test/'+u);await p.waitForTimeout(t);return p};
  const m=await open('pages/materials.html',500);await m.evaluate(()=>localStorage.clear());await m.evaluate(SEED[sd]);if(o.prep)await m.evaluate(o.prep,o.arg);
  await m.goto('http://m.test/blank');const h=fs.readFileSync(R+'/pages/rm_issue_v2.html','utf8'),a=h.indexOf('var MD = (function () {'),z=h.indexOf('</script>',a);await m.evaluate(c=>{(0,eval)(c)},h.slice(a,z));
  const get=k=>m.evaluate(k=>JSON.parse(localStorage.getItem(k)),exports.K[k]||k);
  const rm=(h='#/issues',t)=>open('pages/rm_issue_v2.html'+h,t);
  const go=async(p,h,t=250)=>{await p.evaluate(h=>{history.replaceState(null,'','#/blank');location.hash=h},h);await p.waitForTimeout(t)};
  await fn({b,cx,m,get,rm,open,go,ok,same,errs})}catch(e){bad++;console.log('  !!',e.stack.split('\n').slice(0,6).join('\n'))}
 ok(!errs.length,'화면 오류 0',errs.slice(0,5));console.log(name+': '+(n-bad)+'/'+n+'  '+Math.round((Date.now()-t0)/100)/10+'초');if(bad)process.exitCode=1;await b.close()};
exports.xl=async(p,act)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:15000}),act()]);const f=__dirname+'/out/'+(exports.pre||'')+d.suggestedFilename();await d.saveAs(f);return f};
exports.read=async f=>{const X=require(R+'/assets/'+fs.readdirSync(R+'/assets').find(x=>/^exceljs/.test(x)));const w=new X.Workbook();await w.xlsx.load(fs.readFileSync(f));const o={};w.eachSheet(s=>{const l=[];s.eachRow({includeEmpty:true},(r,i)=>{const c=[];r.eachCell({includeEmpty:true},(x,j)=>{c[j-1]=x.isMerged&&x.master!==x?null:x.value instanceof Date?x.value.toISOString().slice(0,10):x.value});l[i-1]=c});o[s.name]=l});return o};
