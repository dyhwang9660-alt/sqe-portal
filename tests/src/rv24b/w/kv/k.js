/* 확인하는 사람의 틀: 가장 작은 자료(raw 두 줄, 이슈 2, AUDIT 2, KPI 1) */
const B=require('../../data/bk.js'),X=require('../../v_data/mkh.js'),fs=require('fs'),RV='@WORK@/rv24b/';
const K=exports;K.B=B;K.X=X;let ok=0,bad=0;K.t=(n,c,e)=>{c?ok++:bad++;console.log(c?' ok  ':' FAIL',n,c||e===undefined?'':JSON.stringify(e).slice(0,500))};
K.seed=()=>{const q=new X.PC('site'),d=X.empty(q,['용제'],['A공장','B공장']);q.MD.insert(d,{category:'용제',name:'x',supplier:'S1',plant:'A공장',memo:'R0'});q.MD.insert(d,{category:'용제',name:'y',supplier:'S2',plant:'B공장',memo:'R1'});q.MD.write(d);X.zero(q);q.all();X.issue(q,'용제','x','S1','A공장','I1');X.issue(q,'용제','y','S2','B공장','I2');X.audit(q,'S1',['x'],'AU');X.audit(q,'S2',['y'],'AV');X.kpi(q,'S1','A공장','2026-10','K1');const a=q.get('audit');a.audits.forEach((x,i)=>Object.assign(x,{no:'AU-2026-00'+(i+1),type:'정기 AUDIT',result:'조건부',cf:{},findings:[{id:'f'+i,text:'지적'+i,status:'개선 중',due:'',done:''}]}));q.set('audit',a);return q.LS};
K.dir=(v,u)=>{const x=typeof v==='string'?v:/SQE_portal/.test(u)?v.shell:v.page;return x==='new'&&process.env.NEW?process.env.NEW:x};
K.run=f=>(async()=>{const b=await B.chromium.launch(K.launch||{});try{await f(b)}catch(e){bad++;console.log(' FAIL 멈춤',(e.stack||e.message).slice(0,900))}await b.close();console.log('통과',ok,'실패',bad);process.exit(bad||!ok?1:0)})();
K.cx=async(b,o={})=>{const cx=await b.newContext({viewport:{width:1440,height:1000}}),p=await cx.newPage();await p.route('http://m.test/**',r=>r.fulfill({body:'<html></html>',contentType:'text/html'}));await p.goto('http://m.test/x.html');await p.evaluate(o=>{localStorage.clear();Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]))},Object.assign({},K.seed(),o.ls||{}));await p.close();return cx};
K.rd=(ver,u,tf)=>{const v=K.dir(ver,u),f=(v[0]==='/'?v:RV+v)+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory())return null;let x=fs.readFileSync(f);if(tf&&f.endsWith('.html'))x=tf(u,x.toString('utf8'),v);return x};
K.tab=async(cx,ver,url,ms,o={})=>{const p=await cx.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>console.log('  ERR',JSON.stringify(ver),e.message.slice(0,200)));p.loads=[];
 await p.route('http://m.test/**',r=>{const U=new URL(r.request().url()),u=decodeURIComponent(U.pathname);p.loads.push(U.pathname+U.search);const x=K.rd(p.pick?p.pick(U):ver,u,o.tf);if(!x)return r.fulfill({status:404});r.fulfill({body:x,contentType:/html$/.test(u)?'text/html; charset=utf-8':'application/octet-stream'})});
 if(o.init)await p.addInitScript(o.init);if(o.pre)await o.pre(p);
 await p.goto('http://m.test/'+url);await p.waitForTimeout(ms||1500);return p};
K.halt=p=>p.evaluate(()=>{const s=document.getElementById('md-halt');return s?{h:s.querySelector('h2').textContent,t:s.innerText.replace(/\n+/g,' / '),b:s.querySelector('button').textContent,f:document.activeElement===s.querySelector('button')}:null});
K.fr=B.frame;K.db=B.DB;K.nav=async(p,h,ms)=>{await p.evaluate(x=>{location.hash=x},h);await p.waitForTimeout(ms||1100)};
K.press=async p=>{await p.click('#md-halt button');await p.waitForTimeout(2500)};
K.all=p=>p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});
K.spot=async p=>X.spot(new X.PC('new',await K.all(p)));
/* 이 화면의 MD가 멈춰 있는지: 저장된 자료를 고쳐 보지 않고, MD.sync가 false로 바로 끝나는지 본다(새 이름을 가진 사본을 넣고 raw data가 바뀌는지) */
K.dead=f=>f.evaluate(()=>{const s=MD.sync.toString().includes('stop'),k=MD.KEY,w=localStorage.getItem(k);const st=JSON.parse(localStorage.getItem(MD.APPS.rm));delete st.md;const r=MD.sync('rm',st);const dead=!st.md;localStorage.setItem(k,w);return dead});

/* 화면에서 지적사항 상태를 바꾼다 */
K.st=async(p,id,v)=>{const f=K.fr(p,'audit');await f.evaluate(i=>[...document.querySelectorAll('[data-audit]')].find(x=>x.getAttribute('data-audit')===i).click(),id);await p.waitForTimeout(500);const r=await f.evaluate(v=>{const s=document.querySelector('#drawer-root [data-fst="0"]'),l=[...s.options].map(x=>x.value);v=v||l[l.length-1];s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));return v},v);await p.waitForTimeout(1000);return r};
K.gst=async(p,id)=>(await K.db(p,'audit')).audits.find(a=>a.id===id).findings[0].status;
/* raw data 화면에서 제조사 적기 */
K.maker=async(p,name,m)=>{const f=K.fr(p,'mat'),id=(await K.db(p,'mat')).rows.find(r=>r.name===name).id;await f.evaluate(i=>location.hash='#/list?row='+i,id);await p.waitForTimeout(600);await f.fill('#drawer-root [data-v="maker"]',m);await p.keyboard.press('Tab');await f.click('#drawer-root [data-act="save-row"]');await p.waitForTimeout(1500);return B.toast(f)};
K.FIX1=x=>x.replace("for (i = 0; i < window.frames.length; i++) try { if (window.frames[i].MD) window.frames[i].MD.go(); } catch (e) { }","for (i = 0; i < window.length; i++) try { if (window[i].MD) window[i].MD.go(); } catch (e) { }");
