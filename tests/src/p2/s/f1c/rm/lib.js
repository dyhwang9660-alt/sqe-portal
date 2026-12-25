// 이슈 화면 두 탭 + raw data 탭 하나를 한 저장소로 쓴다. 화면의 진짜 단추를 누르되 기다리는 시간은 짧게
const fs=require('fs'),path=require('path');const {chromium}=require('@WORK@/p2/s/m/lib.js');const R='@WORK@/p2/repo',V=process.env.VER;
const SET=require('@WORK@/p2/s/rv2/safe_v/set.json');exports.SET=SET;exports.K={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
const src=()=>fs.readFileSync(V||R+'/pages/rm_issue_v2.html','utf8');
exports.run=async(name,fn,o={})=>{const b=await chromium.launch(),t0=Date.now();let n=0,bad=0;const errs=[];
 const ok=(c,m,x)=>{n++;if(!c){bad++;console.log('  X',m,x===undefined?'':JSON.stringify(x).slice(0,o.len||900))}else if(process.env.VB)console.log('  o',m);return !!c};
 const same=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m,[a,b]);
 try{const cx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true,reducedMotion:'reduce'});
  await cx.route('http://m.test/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname);if(p==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});const f=V&&/rm_issue_v2/.test(p)?V:R+p;if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({body:/rm_issue_v2/.test(p)?fs.readFileSync(f,'utf8').replace(/function merge\(base, mine[^)]*\) \{/,x=>x+' window.__m = (window.__m || 0) + 1;'):fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
  const raw=await cx.newPage();raw.on('pageerror',e=>errs.push('raw '+e.message));await raw.goto('http://m.test/blank');await raw.evaluate(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])},o.set||SET);
  const h=src(),a=h.indexOf('var MD = (function () {'),z=h.indexOf('</script>',a);await raw.evaluate(c=>{(0,eval)(c)},h.slice(a,z));
  await raw.evaluate(()=>{for(let i=0;i<3;i++)Object.keys(MD.APPS).forEach(a=>MD.syncStored(a))});
  const get=k=>raw.evaluate(k=>JSON.parse(localStorage.getItem(k)),exports.K[k]);
  const tab=async(u='pages/rm_issue_v2.html#/issues',t=700)=>{const p=await cx.newPage();p.setDefaultTimeout(6000);p.dlg=[];p.ans=true;p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>/error/.test(m.type())&&!/404/.test(m.text())&&errs.push(m.text()));p.on('dialog',d=>{p.dlg.push(d.message());(p.ans?d.accept():d.dismiss()).catch(()=>{})});await p.goto('http://m.test/'+u);await p.waitForTimeout(t);
   const f=/^pages/.test(u)?p.mainFrame():p.frames().find(f=>f.url().includes('rm_issue_v2'));p.f=f;if(f)await f.evaluate(PAGE);return p};
  await fn({b,cx,raw,get,tab,ok,same,errs})}catch(e){bad++;console.log('  !!',e.stack.split('\n').slice(0,7).join('\n'))}
 ok(!errs.length,'화면 오류 0',errs.slice(0,5));console.log(name+': '+(n-bad)+'/'+n+'  '+Math.round((Date.now()-t0)/100)/10+'초');if(bad)process.exitCode=1;await b.close()};
/* 화면 안에서 쓰는 도구. __block: 0 저장됨, 1 이슈 자료만 막힘, 2 늘어나는 저장은 모두 막힘 */
function PAGE(){if(window.T)return;const KEY='rm-issue-manager-v2',set=Storage.prototype.setItem;window.__block=0;window.__w=[];window.__held=0;window.__freed=-1e9;
 Storage.prototype.setItem=function(k,v){if(window.__block===1&&k===KEY||window.__block===2&&String(v).length>(this.getItem(k)||'').length){if(k===KEY)window.__held=1;throw new DOMException('full','QuotaExceededError')}window.__w.push(k);if(k===KEY&&window.__held){window.__held=0;window.__freed=performance.now()}return set.call(this,k,v)};
 const $=s=>document.querySelector(s),put=(s,v)=>{const e=$(s);if(!e)throw new Error('없음 '+s);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},ck=s=>{const e=$(s);if(!e)throw new Error('없음 '+s);e.click()};
 window.confirm0=window.confirm;const st=()=>window.__RM.state();
 const quiet=f=>{const c=window.confirm;window.confirm=()=>true;try{return f()}finally{window.confirm=c}};
 const go=h=>{history.replaceState(null,'',h);window.dispatchEvent(new HashChangeEvent('hashchange'))};
 const op=id=>{if(window.__RM.ui.drawer!==id)go('#/issues/i-'+id);return window.__RM.ui.drawer===id};
 window.T={put,ck,go,st:()=>JSON.parse(JSON.stringify(st())),issues:()=>JSON.parse(JSON.stringify(st().issues)),toast:()=>$('#toast').textContent,
  reg:(q,desc,code,o={})=>quiet(()=>{go('#/issues/new?'+Object.entries(q).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&'));put('#modal-root [data-f="source"]','VOC');put('#modal-root [data-f="description"]',desc);if(o.name)put('#modal-root [data-f="_matName"]',o.name);if(code)put('#modal-root [data-f="_code"]',code);if(o.date)put('#modal-root [data-f="reportDate"]',o.date);ck('#modal-root .sev button');ck('#modal-root [data-act="form-save"]');const e=$('#form-err');if(e)return {err:e.textContent};const i=st().issues.find(i=>i.description===desc);return i?{id:i.id,no:i.no}:{err:'이슈 없음'}}),
  del:id=>quiet(()=>{if(!op(id))return false;ck('[data-act="delete-issue"]');return !st().issues.some(i=>i.id===id)}),
  rec:(id,text,s,date)=>quiet(()=>{if(!op(id))return null;put('#cmp-text',text);if(date)put('#cmp-date',date);if(s)put('#cmp-status',s);if(s&&$('#cmp-status').value!==s)put('#cmp-status','');ck('[data-act="hist-add"]');const i=st().issues.find(i=>i.id===id),h=i&&i.history.find(h=>h.text===text);return h?h.id:null}),
  hdel:(id,h)=>quiet(()=>{if(!op(id))return false;const e=$('[data-act="hist-del"][data-hid="'+h+'"]');if(!e)return false;e.click();const i=st().issues.find(i=>i.id===id);return !!i&&!i.history.some(x=>x.id===h)}),
  hedit:(id,h,text,s)=>quiet(()=>{if(!op(id))return false;const e=$('[data-act="hist-edit"][data-hid="'+h+'"]');if(!e)return false;e.click();put('[data-he="text"]',text);if(s!==undefined)put('[data-he="status"]',s);const b=$('[data-act="hist-save"]');if(!b)return false;b.click();const i=st().issues.find(i=>i.id===id),x=i&&i.history.find(x=>x.id===h);return !!x&&x.text===text}),
  fld:(id,k,v)=>quiet(()=>{if(!op(id))return false;const e=$('[data-act="fedit"][data-k="'+k+'"]');if(!e)return false;e.click();const n=$('[data-fin="'+k+'"]');if(!n)return false;n.value=v;n.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));const i=st().issues.find(i=>i.id===id);return !!i&&i[k]===v}),
  edit:(id,q)=>quiet(()=>{if(!op(id))return false;ck('[data-act="edit-issue"]');for(const k in q){const e=$('#modal-root [data-f="'+k+'"]');if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===q[k])){ck('#modal-root [data-act="form-close"]');return 'skip'}}for(const k in q)put('#modal-root [data-f="'+k+'"]',q[k]);ck('#modal-root [data-act="form-save"]');const e=$('#form-err');if(e)return {err:e.textContent};return !!st().issues.find(i=>i.id===id)}),
  late:()=>Math.max(0,1150-(performance.now()-window.__freed)),
  poke:()=>window.dispatchEvent(new StorageEvent('storage',{key:KEY}))}}
exports.PAGE=PAGE;
