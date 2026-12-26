// 저장하지 못한 변경(MISS) 무작위 시험. fz.js 시작씨앗 [몇 개] [한 번에 몇 걸음]   VER=old 로 고치기 전과 견준다
// 엑셀 등록·줄 고치기·공장/종류 지정·거래 종료·줄 지우기·구성 편집·되돌리기·버리기를 섞고, 저장이 되거나 안 되게 한다.
// S = 저장된 것, M = 백업에 있어야 할 것(모든 변경을 한 차례대로 한 것. 칸마다 마지막 것이 이긴다). 걸음마다 둘 다 견준다
const K=require('./kit.js'),{ok}=K,S0=+process.argv[2]||1,N=+process.argv[3]||4,L=+process.argv[4]||14,REC=!!process.env.REC;
const C=['용제','첨가제','경화제','동박(Copper Foil)'],P=['A공장','B공장','C공장','D공장'],FL=['memo','spec','itemCode','contact','category'];
const HEAD={memo:'비고',spec:'규격',itemCode:'품목코드',code:'업체코드',contact:'담당자·연락처',plant:'공장',supplier:'업체',nk:'KPI 평가 제외'};
const cl=o=>JSON.parse(JSON.stringify(o));
const pre=()=>{const C=['용제','첨가제','경화제'],P=['A공장','B공장','C공장'];localStorage.clear();localStorage.setItem('sqe-mat-v1',JSON.stringify({version:1,id:'m1',n:0,log:[],lists:{categories:['용제','첨가제','경화제','동박(Copper Foil)'],plants:['A공장','B공장','C공장','D공장']},rows:[...Array(9)].map((_,i)=>({id:'r'+i,category:C[i%3],name:'원자재'+i,supplier:'업체'+(i>>1),plant:P[(i*2)%3],itemCode:'',spec:'s'+i,memo:'',code:'C'+(i>>1),contact:'',at:'2026-01-01'}))}));
 if(window.__rec||localStorage.__r||document.cookie.includes('rec=1')){const m=JSON.parse(localStorage.getItem('sqe-mat-v1')).rows.slice(0,5);localStorage.setItem('rm-issue-manager-v2',JSON.stringify({version:2,lists:{categories:['용제','첨가제','경화제','동박(Copper Foil)'],plants:['A공장','B공장','C공장','D공장']},materials:m.map((r,i)=>({id:'m'+i,category:r.category,name:r.name,memo:'',suppliers:[{name:r.supplier,code:''}]})),issues:m.map((r,i)=>({id:'i'+i,materialId:'m'+i,title:r.name,supplier:r.supplier,plant:r.plant,date:'2026-05-01',status:'open'}))}));}
 window.__set=Storage.prototype.setItem;};
const init=()=>{const s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__full)throw new DOMException('꽉 참','QuotaExceededError');return s.call(this,k,v)};const c=URL.createObjectURL;URL.createObjectURL=b=>{window.__bk=b.text();return c.call(URL,b)};HTMLAnchorElement.prototype.click=function(){if(!this.download)HTMLElement.prototype.click.call(this)}};
K.run(async b=>{for(const ver of K.VER)for(let sd=S0;sd<S0+N;sd++){
 let q=sd*7919+13;const rnd=n=>{q=(q*1103515245+12345)&0x7fffffff;return (q>>8)%n},pick=a=>a[rnd(a.length)],some=(a,n)=>{a=a.slice();const o=[];while(o.length<n&&a.length)o.push(a.splice(rnd(a.length),1)[0]);return o};
 const p=await K.start(b,ver,'pages/materials.html#/list',{cookie:REC,seed:pre,rm:1,t:500});await p.evaluate(init);
 const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sqe-mat-v1')));
 if(REC)await p.evaluate(()=>{for(let i=0;i<3;i++)Object.keys(MD.APPS).forEach(a=>MD.syncStored(a));});
 const bk=async()=>{const t=await p.evaluate(()=>{const e=document.createElement('button');e.dataset.act='backup';document.body.appendChild(e);e.click();e.remove();return window.__bk});return JSON.parse(t)};
 const view=(d,cfg)=>({rows:Object.fromEntries(d.rows.map(r=>[r.name,Object.fromEntries(['category','supplier','plant','itemCode','spec','memo','code','contact'].map(k=>[k,r[k]||'']).concat([['off',!!r.off],['nk',!!r.nk],['cx',(r.cf||{}).c_x||'']]))])),lb:Object.fromEntries((d.cfg||{fields:[]}).fields.map(f=>[f.key,f.label])),xl:Object.fromEntries(((d.cfg||{}).columns||[]).map(c=>[c.key,!!c.excel])),ls:Object.fromEntries([].concat(...((d.cfg||{}).scr||[])).map(k=>[k,true])),fm:Object.fromEntries(((d.cfg||{}).layout||[]).filter(x=>x.t!=='sec').map(x=>[x.key,true])),pl:Object.fromEntries(d.lists.plants.map(x=>[x,true]))});
 // 처음 자료를 화면이 고쳐 쓴 모양으로 저장해 둔다 (구성이 없는 자료 그대로 시작하는 씨앗도 둔다)
 if(sd%2)await p.evaluate(()=>{const e=document.createElement('button');e.dataset.act='backup';document.body.appendChild(e);e.click();e.remove()});
 let full=false,d0=await bk(),S=view(d0),M=cl(S),M0=cl(S),steps=[],nn=0,fails=0,lastOrd=null,log=[],prev=null,bad0=0,keepUnd=null,again=null,n0=0,nm={},pend=false,cid={};
 const grp=(X,s,k,v,pl)=>{for(const n in X.rows)if(X.rows[n].supplier===s&&(k!=='nk'||X.rows[n].plant===pl))X.rows[n][k]=v};
 const live=X=>Object.keys(X.rows).filter(n=>!X.rows[n].del);
 const setc=(X,n,k,v)=>{const r=X.rows[n];if(!r||r.del&&(X!==M||full))return;
  // 저장된 것은 그 업체(·공장)의 값이다. 못 한 변경으로 다른 업체에 가 있는 줄에는 그쪽 값이 남는다 (그쪽에 다른 줄이 없으면 새 값)
  if(X===M&&!full&&(k==='code'||k==='contact'||k==='nk')){const z=S.rows[n],in1=o=>o.supplier===z.supplier&&(k!=='nk'||o.plant===z.plant);if(live(X).some(m=>S.rows[m]&&in1(S.rows[m])&&in1(X.rows[m])))grp(X,z.supplier,k,v,z.plant);
   live(X).forEach(m=>{const y=X.rows[m];if(S.rows[m]&&in1(S.rows[m])&&!in1(y)&&!live(X).some(q=>q!==m&&X.rows[q].supplier===y.supplier&&(k!=='nk'||X.rows[q].plant===y.plant)))y[k]=v});return}if(r.del)return;
  if(k==='code'||k==='contact')grp(X,r.supplier,k,v);else if(k==='nk')grp(X,r.supplier,k,v,r.plant);
  else if((k==='supplier'||k==='plant')&&r[k]===v&&(X!==M||full))return;
  else if(k==='supplier'){const o=live(X).filter(m=>m!==n&&X.rows[m].supplier===v&&!(X===M&&!full&&came(m,1)))[0];r.supplier=v;if(o){r.code=X.rows[o].code;r.contact=X.rows[o].contact}else if(X===M&&!full){r.code=S.rows[n].code;r.contact=S.rows[n].contact}mate(X,n,1)}else if(k==='plant'){r.plant=v;X.pl[v]=true;mate(X,n)}else r[k]=v};
 let now=[];const came=(m,sup)=>now.some(y=>y[0]===m&&(y[1]==='supplier'||y[1]==='+'||!sup&&y[1]==='plant'));      /* 이번 저장으로 함께 옮겨 온 줄 */
 const mate=(X,n,far)=>{const r=X.rows[n],o=live(X).filter(m=>m!==n&&X.rows[m].supplier===r.supplier&&X.rows[m].plant===r.plant&&!(X===M&&!full&&came(m)))[0];if(o)r.nk=X.rows[o].nk;else if(X===M&&!full)r.nk=S.rows[n].nk;else if(far)r.nk=false};
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(60)};
 const clear=async()=>{for(let i=0;i<4;i++){const z=await p.evaluate(()=>{const m=document.querySelector('#modal-root .modal');if(m){const e=m.querySelector('#drop')||m.querySelector('[data-act="close"]');e.click();return 1}const d=document.querySelector('#drawer-root .drawer [data-act="close-dr"]');if(d&&document.querySelector('#drawer-root.dr-in')){d.click();return 1}return 0});if(!z)break;await p.waitForTimeout(40)}};
 const put=(s,v)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e)throw new Error('없음 '+s);e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[s,v]);
 const clk=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('없음 '+s);e.click()},s);
 const ids=async ns=>{const d=await st();return ns.map(n=>d.rows.find(r=>r.name===n).id)};
 const sel=async ns=>{await go('#/list');await p.evaluate(()=>{const e=document.querySelector('.bulk [data-b="x"]');if(e)e.click()});for(const i of await ids(ns))await clk('[data-ck="'+i+'"]')};
 K.last=()=>'씨앗 '+sd+'\n  '+log.join('\n  ')+'\n';const PL=()=>Object.keys(S.pl);let step=0;const V=()=>'v'+sd+'-'+(++nn);
 for(step=0;step<L;step++){
  full=rnd(100)<50;const l=live(S),f=[];let op,txt,und=null;const kind=again&&!full&&rnd(3)===0?'again':pick(['imp','imp','imp','row','row','bulk','cat','off','del','cfg','cfg','cfg','undo','drop','code']);
  await p.evaluate(f=>{window.__full=f},full);const S1=cl(S);
  // f: 이번에 바꾸는 것들 [이름, 칸, 값]
  if(kind==='imp'){const ks=some(['memo','spec','itemCode','plant','supplier','code','contact','nk'],1+rnd(2));if(ks.includes('supplier')){['code','contact','nk','plant'].forEach(k=>{if(ks.includes(k))ks.splice(ks.indexOf(k),1)})}
   const up=some(l,Math.min(l.length,1+rnd(4))),T=[['고유번호',S.lb.category,S.lb.name,S.lb.supplier].concat(ks.map(k=>S.lb[k]||HEAD[k]))],I=await ids(up);if(ks.includes('supplier'))T[0].splice(3,1);const mix={};
   const f0=[];up.forEach((n,i)=>{const r=S.rows[n],v=ks.map(k=>k==='plant'?pick(PL().filter(x=>x!==r.plant).concat(rnd(6)?[]:['새공장'+sd+step])):k==='supplier'?pick(Object.values(S.rows).map(x=>x.supplier).filter(x=>x!==r.supplier).concat(f.some(x=>x[2]==='업체X')?[]:'업체X')):k==='code'||k==='contact'?(mix[k+r.supplier]=mix[k+r.supplier]||V()):k==='nk'?(r.nk?'평가':'제외'):V());
    T.push([I[i],r.category,n].concat(ks.includes('supplier')?[]:[r.supplier],v));ks.forEach((k,j)=>f.push([n,k,k==='nk'?v[j]==='제외':v[j]]))});
   for(let i=rnd(3);i>0;i--){const n='새'+sd+'-'+step+'-'+i,s=pick(['업체1','업체2','신규업체'+sd]);const v=ks.map(k=>k==='plant'?pick(PL()):k==='supplier'?s:k==='code'||k==='contact'?(mix[k+s]=mix[k+s]||V()):k==='nk'?'':V());T.push(['','용제',n].concat(ks.includes('supplier')?[]:[s],v));f.push([n,'+',{category:'용제',supplier:s},ks.map((k,j)=>[k,v[j]]).filter(x=>x[0]!=='supplier'&&x[0]!=='nk')])}
   /* nk·plant를 함께 넣으면 옮긴 뒤의 공장에 적힌다: 차례를 plant 먼저로 */ f.sort((a,b)=>(a[1]==='plant'?0:a[1]==='+'?2:1)-(b[1]==='plant'?0:b[1]==='+'?2:1));
   if(full)up.slice().reverse().forEach(n=>{const r=S.rows[n];f.unshift([n,'category',r.category]);if(!ks.includes('supplier'))f.unshift([n,'supplier',r.supplier])});
   txt='엑셀 '+f.map(x=>x[0]+'.'+x[1]+'='+(x[1]==='+'?JSON.stringify(x[3])+x[2].supplier:x[2])).join(' ');
   await go('#/list');await clk('[data-act="import"]');await p.waitForTimeout(60);await p.evaluate(t=>{const e=document.querySelector('#imText'),d=new DataTransfer();d.setData('text/plain',t);e.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))},T.map(r=>r.join('\t')).join('\n'));await p.waitForTimeout(80);
   const badn=await p.evaluate(()=>{const b=[...document.querySelectorAll('#modal-root [data-ip="bad"] b')][0];return b&&b.textContent});if(badn!=='0'){txt+=' (못 넣는 줄 '+badn+': 건너뜀 '+await p.evaluate(()=>[...document.querySelectorAll('#modal-root .kd.bad')].map(e=>e.closest('tr').innerText.replace(/\s+/g,' ')).join('/'))+')';f.length=0;await clear();console.log(txt);continue}
   await clk('[data-act="im-go"]');await p.waitForTimeout(110);await p.evaluate(()=>{const m=document.querySelector('#modal-root #ok');if(m)m.click()});await p.waitForTimeout(60);
   if(full)again={T,f:f.slice()};
  }else if(kind==='again'){const l1=live(S);if(again.f.some(x=>x[1]!=='+'&&!l1.includes(x[0]))||again.f.some(x=>x[1]==='+'&&l1.includes(x[0]))){again=null;continue}
   txt='다시 엑셀 '+again.f.map(x=>x[0]+'.'+x[1]+'='+(x[1]==='+'?JSON.stringify(x[3])+x[2].supplier:x[2])).join(' ');again.f.forEach(x=>f.push(x));
   await go('#/list');await clk('[data-act="import"]');await p.waitForTimeout(60);await p.evaluate(t=>{const e=document.querySelector('#imText'),d=new DataTransfer();d.setData('text/plain',t);e.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))},again.T.map(r=>r.join('\t')).join('\n'));await p.waitForTimeout(80);
   const badn=await p.evaluate(()=>{const b=[...document.querySelectorAll('#modal-root [data-ip="bad"] b')][0];return b&&b.textContent});if(badn!=='0'){f.length=0;await clear();again=null;continue}
   await clk('[data-act="im-go"]');await p.waitForTimeout(110);await p.evaluate(()=>{const m=document.querySelector('#modal-root #ok');if(m)m.click()});await p.waitForTimeout(60);again=null;
  }else if(kind==='row'||kind==='code'){const n=pick(l),ks=kind==='code'?['code']:some(FL.slice(0,4),1+rnd(2));if(ks.some(k=>!S.fm[k]))continue;txt='줄 '+n+' '+ks;await go('#/list?row='+(await ids([n]))[0]);await p.waitForTimeout(80);
   for(const k of ks){const v=V();await put('#drawer-root [data-v="'+k+'"]',v);f.push([n,k,v]);txt+='='+v}await clk('#drawer-root [data-act="save-row"]');await p.waitForTimeout(80);
   if(full){f.length=0;txt+=' (닫으면 버려짐)'}      /* 줄 창에서 못 한 것은 저장하지 않고 닫으면 버린다 */
  }else if(kind==='bulk'){const ns=some(l,Math.min(l.length,1+rnd(3)));const pl=pick(PL());txt='공장 '+ns+'→'+pl;await sel(ns);await clk('[data-b="plant"]');await p.waitForTimeout(60);await p.evaluate(pl=>{const m=document.querySelector('#modal-root .modal'),r=m.querySelector('[value="set"]');if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}m.querySelectorAll('.pls [data-pc]').forEach(b=>b.querySelectorAll('input[type=checkbox]').forEach(c=>{if(c.checked!==(c.value===pl))c.click()}));m.querySelector('#ok').click()},pl);await p.waitForTimeout(90);await p.evaluate(()=>{const m=document.querySelector('#modal-root #ok');if(m)m.click()});await p.waitForTimeout(60);ns.forEach(n=>f.push([n,'plant',pl]));
  }else if(kind==='cat'){const ns=some(l,Math.min(l.length,1+rnd(3))),c=pick((await st()).lists.categories);txt='종류 '+ns+'→'+c;await sel(ns);await clk('[data-b="cat"]');await p.waitForTimeout(60);await p.evaluate(c=>{if(![...document.querySelectorAll('#modal-root [name=cc]')].some(x=>x.value===c))throw new Error('종류 없음 '+c+' : '+localStorage.getItem('sqe-mat-v1').match(/"lists".*?\]/)[0]);const m=document.querySelector('#modal-root .modal'),r=[...m.querySelectorAll('[name=cc]')].find(x=>x.value===c);r.checked=true;r.dispatchEvent(new Event('input',{bubbles:true}));m.querySelector('#ok').click()},c);await p.waitForTimeout(60);ns.forEach(n=>f.push([n,'category',c]));
  }else if(kind==='off'){const ns=some(l.filter(n=>!S.rows[n].off),1+rnd(3));if(!ns.length)continue;txt='거래 종료 '+ns;await sel(ns);await clk('[data-b="off"]');await p.waitForTimeout(60);ns.forEach(n=>f.push([n,'off',true]));
  }else if(kind==='del'){if(l.length<5)continue;const ns=some(l.filter(n=>!REC||!/^원자재[0-4]$/.test(n)),1+rnd(2));if(!ns.length)continue;txt='삭제 '+ns;await sel(ns);await clk('[data-b="del"]');await p.waitForTimeout(60);await clk('#modal-root #ok');await p.waitForTimeout(60);ns.forEach(n=>f.push([n,'-']));
  }else if(kind==='undo'){if(!keepUnd||full)continue;txt='되돌리기';const z=await p.evaluate(()=>{const e=document.querySelector('#toast.show [data-act="undo"]');if(!e)return 0;e.click();return 1});if(!z)continue;await p.waitForTimeout(60);und=keepUnd;
  }else if(kind==='drop'){if(rnd(3)||!await p.$('[data-act="miss-drop"]'))continue;txt='버리기';await clk('[data-act="miss-drop"]');await p.waitForTimeout(40);M=cl(S);M0=cl(S);steps=[];lastOrd=null;nm={};
  }else if(kind==='cfg'){const w=pick(['label','xl','ls','fm','pl','mv','lab2'].concat(process.env.REN?['rp','rp','rp','rc','rc']:[])),k=pick(['memo','spec','itemCode','contact','code']);
   if(w==='rp'||w==='rc'){const d=await st(),id=w==='rp'?'plants':'categories',L0=d.lists[id],i=rnd(L0.length),a=L0[i],v=(w==='rp'?'새공장':'새종류')+sd+'-'+step;txt='구성 이름 바꾸기 '+a+'→'+v;await go('#/config/etc');await put('.ce-panel [data-live="op"][data-g="'+id+'"][data-n="'+i+'"]',v);f.push(['*','ren',w==='rp'?'plant':'category',[a,v]])}
   else if(w==='pl'){const v='추가공장'+sd+'-'+step;txt='구성 공장 추가 '+v;await go('#/config/etc');await p.evaluate(v=>{const e=document.querySelector('[data-new="plants"]');e.value=v;document.querySelector('[data-ce="opadd:plants"]').click()},v);f.push(['*','pl',v,true])}
   else{const tb={label:'list',lab2:'excel',xl:'excel',ls:'list',fm:'form',mv:'excel'}[w];await go('#/config/'+tb);await p.evaluate(()=>{const e=document.querySelector('.ce-panel [data-ce="all"]');if(e)e.click()});
    if(w==='xl'||w==='ls'||w==='fm'){const v=!S[w][k];txt='구성 '+w+' '+k+'='+v;await clk('.ce-panel [data-ce="tg:'+{xl:'excel',ls:'list',fm:'form'}[w]+':'+k+'"]');f.push(['*',w,k,v])}
    else if(w==='mv'){const z=S.xl[k];if(!z)continue;txt='구성 차례 '+k;await clk('.ce-panel [data-ce="sel:'+k+'"]');const y=await p.evaluate(()=>{const e=[...document.querySelectorAll('.ce-panel [data-ce^="mv:"]')].filter(e=>!e.disabled)[0];if(!e)return 0;e.click();return 1});if(!y)continue;f.push(['*','ord',full?'x':'y'])}
    else{const v='이름'+sd+'-'+step;txt='구성 이름 '+k+'='+v;await clk('.ce-panel [data-ce="sel:'+k+'"]');await put('#ce-nm',v);f.push(['*','lb',k,v])}}
   await p.waitForTimeout(60)}
  await clear();log.push((full?'✕ ':'○ ')+txt);
  if(full&&f.length&&f.every(x=>!'+-'.includes(x[1])&&S.rows[x[0]]&&S.rows[x[0]][x[1]]===x[2])){f.length=0;log[log.length-1]+=' (바뀐 것 없음)'}
  /* 업체의 줄이 모두 새 이름으로 간 엑셀은 이름을 통째로 바꾼 것: 못 넣은 줄도 새 이름을 따른다 */
  const D1=await st(),ren=und?[]:full?[...new Set(f.filter(x=>x[1]==='supplier'&&kind==='imp').map(x=>x[2]))].flatMap(v=>{if(live(S).some(m=>S.rows[m].supplier===v))return[];const g=f.filter(x=>x[1]==='supplier'&&x[2]===v).map(x=>x[0]),a=[...new Set(g.map(n=>S.rows[n].supplier))].find(a=>live(S).every(m=>S.rows[m].supplier!==a||g.includes(m)));return a?[{from:a,to:v}]:[]}):D1.log.filter(o=>o.n>n0&&o.op==='sup');n0=D1.n;now=f;
  /* run: 이번 일을 X에 한다. skip(n)이면 그 줄은 지우지 않는다 */
  const run=(X,skip)=>{let bare=[];ren.forEach(o=>{for(const m in X.rows)if(X.rows[m].supplier===o.from)X.rows[m].supplier=o.to});
   if(und){const {a,z}=und;for(const n in X.rows)if(a.rows[n]&&z.rows[n])for(const k in z.rows[n])if(a.rows[n][k]!==z.rows[n][k])X.rows[n][k]=a.rows[n][k];for(const n in z.rows)if(!a.rows[n])delete X.rows[n];for(const v in z.pl)if(!a.pl[v]&&!Object.values(X.rows).some(r=>r.plant===v))delete X.pl[v];return}
   /* 엑셀에서 목록에 없던 공급사로 옮긴 줄은 예전 공급사의 코드·담당자를 들고 가지 않는다(2026-12-25). 이름을 통째로 바꾼 것(ren)은 이미 새 이름이라 걸리지 않는다 */
   if((kind==='imp'||kind==='again')&&(X!==M||full)){bare=f.filter(x=>x[1]==='supplier'&&X.rows[x[0]]&&X.rows[x[0]].supplier!==x[2]&&!live(X).some(m=>X.rows[m].supplier===x[2])).map(x=>x[0])}
   for(const x of f){const [n,k,v,w]=x;if(k==='supplier'&&ren.some(o=>o.to===v&&o.from===S1.rows[n].supplier))continue;
    if(n==='*'){if(k==='pl')X.pl[v]=true;else if(k==='ord')lastOrd=v;else if(k==='ren'){const [a,b]=w,t=X===M&&nm[v+a]||a;if(v==='plant'){delete X.pl[a];delete X.pl[t];X.pl[b]=true}for(const m in X.rows)if(X.rows[m][v]===a||X.rows[m][v]===t)X.rows[m][v]=b;if(X===M&&full){for(const q in nm)if(nm[q]===t&&q.startsWith(v))nm[q]=b;nm[v+a]=b}if(X===M&&!skip)again=null}else if(k==='lb')X.lb[v]=w;else if(w)X[k][v]=true;else if(k==='xl')X.xl[v]=false;else delete X[k][v];continue}
    if(k==='+'){const o=live(X).filter(m=>m!==n&&X.rows[m].supplier===v.supplier)[0],had=X.rows[n];X.rows[n]={category:v.category,supplier:v.supplier,plant:'',itemCode:'',spec:'',memo:'',code:o?X.rows[o].code:X===M&&!full?S.rows[n].code:'',contact:o?X.rows[o].contact:X===M&&!full?S.rows[n].contact:'',off:false,nk:false,cx:''};const z=w.find(y=>y[0]==='plant');if(z)setc(X,n,'plant',z[1]);else mate(X,n);w.forEach(y=>y[0]!=='plant'&&setc(X,n,y[0],y[1]));continue}
    if(k==='-'){if(full){if(!(skip&&skip(n))&&X.rows[n])X.rows[n].del=true}else delete X.rows[n];continue}
    if(X===M&&!full&&S1.rows[n]&&S1.rows[n][k]===S.rows[n][k])continue;      /* 바뀐 것이 없는 저장 */
    if(X===M&&!full&&!X.rows[n]){throw new Error('모형에 없는 줄 '+n)}
    if(X===M&&!full&&X.rows[n].del&&!['code','contact','nk'].includes(k)){X.rows[n]=cl(S.rows[n]);const r=X.rows[n],ed=q=>f.some(y=>y[0]===n&&y[1]===q),o=live(X).filter(m=>m!==n&&X.rows[m].supplier===r.supplier)[0],nk=r.nk;if(o){if(!ed('code'))r.code=X.rows[o].code;if(!ed('contact'))r.contact=X.rows[o].contact}mate(X,n);if(ed('nk'))r.nk=nk;if(r.plant)X.pl[r.plant]=true}      /* 지우려다 못 한 줄을 새로 고쳐 저장하면 그 줄은 산다 */
    setc(X,n,k,v)}
   bare.forEach(n=>{setc(X,n,'code','');setc(X,n,'contact','')})};
  if(!full)run(S);
  /* 지우지 못한 줄을 그 뒤에 골라서 고쳤으면(고쳐진 것이 있으면) 나중에 한 일이 이긴다(2026-12-26): 그 줄을 지우지 않은 것으로 하고 처음부터 다시 셈한다 */
  steps.push({run,f,full,S:cl(S),hit:new Set(full?f.filter(x=>x[0]!=='*'&&!'+-'.includes(x[1])&&S1.rows[x[0]]&&S1.rows[x[0]][x[1]]!==x[2]).map(x=>x[0]):[])});
  if([...steps[steps.length-1].hit].some(n=>M.rows[n]&&M.rows[n].del)){const was=[S,full,now];nm={};M=cl(M0);steps.forEach((s,i)=>{S=s.S;full=s.full;now=s.f;s.run(M,n=>steps.some((t,j)=>j>i&&t.hit.has(n)))});[S,full,now]=was}else run(M);
  if(f.some(x=>x[1]==='lb'))again=null;
  keepUnd=!full&&f.length&&f[0][0]!=='*'&&f.every(x=>x[1]!=='-')?{a:S1,z:cl(S)}:und?null:null;
  // 견주기
  const s=view(await st()),d=await bk(),m=view(d),want=cl(M);for(const n in want.rows)if(want.rows[n].del)delete want.rows[n];
  const dif=(a,b,t)=>{const o=[];for(const g of ['rows','lb','xl','ls','fm','pl'])for(const k of new Set(Object.keys(a[g]).concat(Object.keys(b[g]))))if(g==='rows'){if(!a.rows[k]||!b.rows[k])o.push(t+' 줄 '+k+(a.rows[k]?' 없음':' 남음'));else for(const c in a.rows[k])if(a.rows[k][c]!==b.rows[k][c])o.push(t+' '+k+'.'+c+' 있어야 '+a.rows[k][c]+' / 지금 '+b.rows[k][c])}else if(!!a[g][k]!==!!b[g][k]||g==='lb'&&a[g][k]!==b[g][k])o.push(t+' '+g+'.'+k+' 있어야 '+a[g][k]+' / 지금 '+b[g][k]);return o};
  const cs=(await st()).cfg,ord=x=>x?x.columns.map(c=>c.key).join():'';
  const e=dif(S,s,'저장').concat(dif(want,m,'백업'));if(lastOrd==='y'&&ord(cs)!==ord(d.cfg))e.push('백업 차례가 저장한 것과 다름');if(lastOrd==='x'&&ord(cs)===ord(d.cfg))e.push('백업에 못 한 차례가 없음');
  const band=await p.evaluate(()=>/저장하지 못한 변경/.test(document.querySelector('#notice').innerText)||location.hash.startsWith('#/data')),need=dif(s,want,'').length>0||lastOrd==='x';if(need&&!band)e.push('띠가 없음');if(!need&&band&&step===L-1)log.push('(다를 것이 없는데 띠가 남음)');
  const uniq=Object.values(d.rows.reduce((o,r)=>{const k=[r.category,r.name,r.supplier,r.plant].join('|');o[k]=(o[k]||0)+1;return o},{})).some(x=>x>1);if(uniq)e.push('똑같은 줄이 둘');if(d.rows.length!==Object.keys(m.rows).length)e.push('이름이 같은 줄이 둘 '+d.rows.length);
  if(e.length){bad0++;console.log('  '+log.join('\n  '));console.log('   >> '+e.join('\n   >> '));break}
  if(kind==='drop'&&band){console.log('버리기 뒤에도 띠');bad0++}
 }
 if(REC&&!bad0){await p.evaluate(()=>{window.__full=false});const W=await bk(),r=await p.evaluate(W=>{if(!MD.restore(W))return ['복원 못 함'];for(let i=0;i<3;i++)Object.keys(MD.APPS).forEach(a=>MD.syncStored(a));
   const o=[],rm=JSON.parse(localStorage.getItem('rm-issue-manager-v2')),d=JSON.parse(localStorage.getItem('sqe-mat-v1')),z=s=>s||'(업체 미지정)';
   rm.issues.forEach(i=>{const m=rm.materials.find(m=>m.id===i.materialId),w=W.rows.find(r=>r.name===i.title);if(!m)o.push('이슈의 원자재 없음 '+i.title);else if(w&&(m.name!==w.name||m.category!==w.category||i.supplier!==w.supplier||i.plant!==w.plant))o.push('이슈 '+i.title+': '+[m.category,i.supplier,i.plant]+' / 줄은 '+[w.category,w.supplier,w.plant])});
   if(d.rows.length!==W.rows.length)o.push('줄 수 '+W.rows.length+' → '+d.rows.length+' '+d.rows.filter(r=>!W.rows.some(w=>w.id===r.id)).map(r=>[r.name,r.supplier,r.plant,r.chk]));return o},W);if(r.length){bad0++;console.log('  '+log.join('\n  ')+'\n   >> 복원 뒤 '+r.join('\n   >> '))}}
 ok(!bad0&&!p.errs.length,ver+' 씨앗 '+sd+' '+log.length+'걸음 '+p.errs.join(' / '));if(process.env.SHOW)console.log(log.join('\n'));await p.context().close()}
});
