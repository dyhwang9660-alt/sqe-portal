// 검토용 공용. V=now(지금 저장소의 사본) | old(이슈 화면만 HEAD). 한 브라우저 안의 탭들이 같은 저장소를 쓴다
const {chromium}=require('@WORK@/p2/s/m/lib.js'),fs=require('fs'),path=require('path');const V=process.env.V||'now',ROOT=path.join(__dirname,V),REPO='@WORK@/p2/repo';
const K={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};exports.K=K;exports.V=V;exports.SET=require('../../rv2/safe_v/set.json');
exports.run=async(name,fn)=>{const b=await chromium.launch(),t0=Date.now(),errs=[];let n=0,bad=0;const ok=(c,m,x)=>{n++;if(!c)bad++;console.log((c?'  o ':'  X ')+m+(x===undefined||c&&!process.env.VB?'':'  '+JSON.stringify(x).slice(0,900)));return !!c};
 console.log('=== '+name+' ['+V+']');
 try{const c=await b.newContext({viewport:{width:1440,height:1000},acceptDownloads:true,reducedMotion:'reduce'});
 await c.route('http://z.test/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname);if(p==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});let f=path.join(ROOT,p);if(!fs.existsSync(f))f=path.join(REPO,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
 const p=await c.newPage();await p.goto('http://z.test/blank');
 const api={c,p,ok,errs,
  load:o=>p.evaluate(o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]))},o),
  get:k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K[k]),
  tab:async(u='pages/rm_issue_v2.html#/issues',t=900)=>{const q=await c.newPage();q.setDefaultTimeout(6000);q.dlg=[];q.yes=true;q.on('dialog',d=>{q.dlg.push(d.message());(q.yes?d.accept():d.dismiss()).catch(()=>{})});q.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));await q.goto('http://z.test/'+u);await q.waitForTimeout(t);return q},
  // 저장 공간을 진짜로 가득 채운다 / 비운다
  fill:()=>p.evaluate(()=>{localStorage.removeItem('zz');let lo=0,hi=12<<20;while(hi-lo>1){const m=(lo+hi)>>1;try{localStorage.setItem('zz','x'.repeat(m));lo=m}catch(e){hi=m}}localStorage.setItem('zz','x'.repeat(lo));return lo}),
  free:()=>p.evaluate(()=>localStorage.removeItem('zz'))};
 await fn(api)}catch(e){bad++;console.log('  !! '+e.stack.split('\n').slice(0,6).join('\n'))}
 if(errs.length){bad++;console.log('  X 화면 오류',errs.slice(0,5))}await b.close();console.log('-- '+(n-bad)+'/'+n+' '+(Date.now()-t0)+'ms');if(bad)process.exitCode=1};
const put=exports.put=(f,s,v)=>f.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e)throw new Error('없음 '+s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[s,v]);
exports.toast=p=>p.evaluate(()=>{const t=document.querySelector('#toast');return t&&/show/.test(t.className)?t.textContent:''});
exports.fr=(p,k)=>p.frames().find(f=>f.url().includes({mat:'materials.html',rm:'rm_issue_v2',audit:'audit.html',kpi:'kpi.html'}[k]));
exports.reg=async(a,q,desc,code,date)=>{await a.evaluate(h=>{location.hash=h},'#/issues/new?'+Object.entries(q).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&'));await a.waitForTimeout(350);
 await put(a,'#modal-root [data-f="source"]','VOC');await put(a,'#modal-root [data-f="description"]',desc);if(date)await put(a,'#modal-root [data-f="reportDate"]',date);if(code)await put(a,'#modal-root [data-f="_code"]',code);await a.click('#modal-root .sev button');await a.click('#modal-root [data-act="form-save"]');await a.waitForTimeout(200);
 return a.evaluate(d=>{const e=document.querySelector('#form-err'),i=__RM.state().issues.find(i=>i.description===d);return e?{err:e.textContent}:{id:i&&i.id,no:i&&i.no}},desc)};
exports.open=async(a,id)=>{await a.evaluate(h=>{location.hash=h},'#/issues/i-'+id);await a.waitForTimeout(300)};
exports.rec=async(a,text,status,date)=>{await put(a,'#cmp-text',text);if(date)await put(a,'#cmp-date',date);if(status)await put(a,'#cmp-status',status);await a.click('[data-act="hist-add"]');await a.waitForTimeout(200)};
exports.del=async(a,id)=>{await exports.open(a,id);await a.click('[data-act="more-menu"]');await a.waitForTimeout(120);await a.click('[data-act="delete-issue"]');await a.waitForTimeout(250)};
exports.row=async(m,x,find,k,v)=>{if(k==='plant'){await m.evaluate(([a,b])=>{const d=MD.read();MD.rename(d,'plant',a,b);MD.write(d)},[(await x.get('mat')).rows.find(find).plant,v]);await m.waitForTimeout(400);return '(MD로 공장 이름 바꾸기)'}const r=(await x.get('mat')).rows.find(find);if(!r)throw new Error('줄 없음');await m.evaluate(i=>{location.hash='#/list?row='+i},r.id);await m.waitForTimeout(500);await put(m,'#drawer-root [data-v="'+k+'"]',v);await m.waitForTimeout(100);await m.click('#drawer-root [data-act="save-row"]');await m.waitForTimeout(400);
 const t=await m.evaluate(()=>{const o=document.querySelector('#modal-root');if(!o||!o.querySelector('#ok'))return '';const r=o.querySelector('input[type=radio][value="all"]');if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}const x=o.innerText.replace(/\s+/g,' ').slice(0,200);o.querySelector('#ok').click();return x});await m.waitForTimeout(400);return t};
exports.nm=(d,i)=>[i.no,(d.materials.find(m=>m.id===i.materialId)||{name:'(원자재 없음)'}).name,i.supplier,i.plant].join('/');
exports.dup=d=>{const n=d.issues.map(i=>i.no);return n.filter((x,i)=>n.indexOf(x)!==i)};
