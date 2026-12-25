// 검증용 공용. V=new(저장소) old(HEAD~1) main(origin/main). 한 context 안의 모든 탭이 같은 판을 쓴다
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R='@WORK@/p2/repo',V=process.env.V||'new';
const K={mat:'sqe-mat-v1',rm:'rm-issue-manager-v2',audit:'sqe-audit-v1',kpi:'sqe-kpi-v1'};
exports.V=V;exports.K=K;
exports.run=async(name,fn)=>{const b=await chromium.launch(),t0=Date.now();const c=await b.newContext({viewport:{width:1440,height:1000},acceptDownloads:true,reducedMotion:'reduce'});
 await c.route('http://v.test/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname);if(p==='/blank')return r.fulfill({body:'<title>b</title>',contentType:'text/html'});let f=R+p;if(V!=='new'&&/\.html$/.test(p))f=path.join(__dirname,V,path.basename(p));if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'})});
 console.log('=== '+name+' ['+V+']');try{await fn(c)}catch(e){console.log('FAIL',e.stack.split('\n').slice(0,5).join('\n'))}finally{await b.close();console.log('-- '+(Date.now()-t0)+'ms')}};
exports.tab=async(c,u,t=900)=>{const p=await c.newPage();p.setDefaultTimeout(6000);p.dlg=[];p.on('dialog',d=>{p.dlg.push(d.message());d.accept().catch(()=>{})});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://v.test/'+u);await p.waitForTimeout(t);return p};
exports.fr=(p,k)=>p.frames().find(f=>f.url().includes({mat:'materials.html',rm:'rm_issue_v2',audit:'audit.html',kpi:'kpi.html'}[k]));
exports.load=(p,o)=>p.evaluate(o=>{localStorage.clear();for(const k in o)localStorage.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]))},o);
exports.fill=p=>p.evaluate(()=>{localStorage.removeItem('zz');let lo=0,hi=12<<20;while(hi-lo>1){const m=(lo+hi)>>1;try{localStorage.setItem('zz','x'.repeat(m));lo=m}catch(e){hi=m}}localStorage.setItem('zz','x'.repeat(lo));return lo});
exports.free=p=>p.evaluate(()=>localStorage.removeItem('zz'));
exports.get=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K[k]);
exports.toast=p=>p.evaluate(()=>{const t=document.querySelector('.toast.show')||document.querySelector('.toast')||document.querySelector('#toast');return t?t.textContent:''});
exports.put=(f,s,v)=>f.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e)throw new Error('없음 '+s);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[s,v]);
// 이슈 새로 등록 (등록 창을 채우고 저장을 누른다)
exports.issue=async(a,q,desc,code)=>{await a.evaluate(h=>{location.hash=h},'#/issues/new?'+Object.entries(q).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&'));await a.waitForTimeout(400);
 await exports.put(a,'#modal-root [data-f="source"]','VOC');await exports.put(a,'#modal-root [data-f="description"]',desc);if(code)await exports.put(a,'#modal-root [data-f="_code"]',code);await a.click('#modal-root .sev button');await a.click('#modal-root [data-act="form-save"]');await a.waitForTimeout(300);
 return (await a.evaluate(()=>{const e=document.querySelector('#form-err');return e?'창 열림:'+e.textContent:'창 닫힘'}))};
exports.openIss=async(a,id)=>{await a.evaluate(h=>{location.hash=h},'#/issues/i-'+id);await a.waitForTimeout(350)};
exports.rec=async(a,text,status,date)=>{await exports.put(a,'#cmp-text',text);if(date)await exports.put(a,'#cmp-date',date);if(status)await exports.put(a,'#cmp-status',status);await a.click('[data-act="hist-add"]');await a.waitForTimeout(250)};
// raw data 줄 창에서 한 칸을 고치고 저장. 이름을 바꾸면 뜨는 창에서 '모두'를 고르고 계속
exports.row=async(m,p,find,k,v)=>{const r=(await exports.get(p,'mat')).rows.find(find);await m.evaluate(i=>{location.hash='#/list?row='+i},r.id);await m.waitForTimeout(500);await exports.put(m,'#drawer-root [data-v="'+k+'"]',v);await m.waitForTimeout(100);await m.click('#drawer-root [data-act="save-row"]');await m.waitForTimeout(400);
 const t=await m.evaluate(()=>{const o=document.querySelector('#modal-root');if(!o||!o.querySelector('#ok'))return '';const r=o.querySelector('input[type=radio][value="all"]');if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}const x=o.innerText.replace(/\s+/g,' ').slice(0,160);o.querySelector('#ok').click();return x});await m.waitForTimeout(400);return t};
