// 대시보드의 표와 월별 칸이 카드 밖으로 넘치지 않는지, 창 너비마다
const {start,run,go,ok,bad,seed1,seed2}=require('./k.js');let n=0;const t=(c,m)=>{n++;if(!c)ok(c,m)};
/* 이름이 길고 공장이 많고 이슈가 세 자리인 자료. 표가 가장 넓어진다. 원료: 공급사가 직접 만듦, 제조: 만드는 회사가 따로 */
const wide=()=>{const S=(k,o)=>localStorage.setItem(k,JSON.stringify(o)),P=['A공장','구미 제2사업장','천안 반도체소재공장','D공장'],R=[],mats=[],iss=[];
 [['원료',0],['제조',1]].forEach(([n,m],mi)=>{const nm=n+' 모음',sup=[['한빛케미칼',P,'가나다라마바사아자차카타파하',12],['스페셜티머티리얼즈코리아 상사',P.slice(1),'누리켐',3],['두리상사',P.slice(0,1),'가나다라마바사',120],['새로운곳',P.slice(2,3),'',0]];
  mats.push({id:'mt'+mi,category:'용제',name:nm,memo:'',suppliers:sup.map(s=>({name:s[0],code:''}))});
  sup.forEach(s=>{s[1].forEach(pl=>{const r={id:'r'+(R.length+1),supplier:s[0],code:'',contact:'',name:nm,category:'용제',plant:pl,itemCode:'IC-101',spec:'99.9% EL급',memo:'',at:'2026-11-02'};if(m&&s[2])r.maker=s[2];R.push(r)});
   for(let j=0;j<s[3];j++){const k=iss.length+1;iss.push({id:'i'+k,no:'RM-2026-'+(100+k),materialId:'mt'+mi,supplier:s[0],plant:s[1][j%s[1].length],reportDate:'2026-12-0'+(1+j%9),occurDate:'2026-12-01',source:'VOC',issueType:'이물',severity:'상',status:j%2?'완료':'접수',description:'이물',closeDate:j%2?'2026-12-20':'',lotNo:'L'+k,history:[]})}})});
 S('sqe-mat-v1',{version:MD.V,id:'t1',n:0,log:[],rows:R,lists:{categories:['용제'],plants:P}});
 S('rm-issue-manager-v2',{version:2,uiVer:4,lists:{sources:['VOC'],plants:P,categories:[],issueTypes:['이물'],statuses:['접수','진행중','효과확인','완료']},materials:mats,issues:iss});
 const mk=[...new Set(R.map(r=>r.maker||r.supplier))];
 S('sqe-audit-v1',{version:1,resV:1,suppliers:mk.map((n,i)=>({id:'s'+i,name:n,code:'',contact:'',memo:'',materials:mats.map(m=>({category:'용제',name:m.name}))})),audits:mk.map((n,i)=>({id:'a'+i,no:'AU-26-0'+i,supplierId:'s'+i,date:'2026-11-20',type:'정기 AUDIT',scope:'QSA',result:['CONDITIONAL PASS','PASS','FAIL'][i%3],score:[68.5,92,54][i%3],full:100,materials:[],findings:[{id:'f'+i,text:'기록 누락',grade:'중대',due:'2026-12-20',status:'개선 중',action:''}]})),plans:[],sheets:[]});
 const V=[],rec={};R.forEach(r=>{const n=r.maker||r.supplier;if(!V.some(v=>v.name===n&&v.plant==='p'+P.indexOf(r.plant)))V.push({id:'v'+V.length,plant:'p'+P.indexOf(r.plant),name:n,cats:['용제'],from:'',to:''})});['2026-11','2026-12'].forEach(m=>{rec[m]={};V.forEach((v,i)=>{if(m==='2026-12'&&i%4===3)return;rec[m][v.id]={rate:[0,1.3,2.5,6][i%4]}})});
 S('sqe-kpi-v1',{version:1,own:true,plants:P.map((p,i)=>({id:'p'+i,name:p})),vendors:V,rec})};
const SETS=[[1,seed1,[981,1024,1080,1100,1101,1161,1280],['?mat=PGMEA','?mat=브롬화 에폭시','?mat=Thinner EL-7','?sup=한빛케미칼','?sup=나래레진','?sup=도담필러']],[2,seed2,[981,1024,1080,1100,1101,1161,1280],['?mat=PGMEA','?mat=브롬화 에폭시','?mat=Thinner EL-7','?sup=한빛케미칼','?sup=나래레진','?sup=아토캠','?sup=도담필러']],
 ['긴 이름',wide,[900,980,981,1024,1025,1100,1160,1220,1260,1261,1440],['?mat=원료 모음','?mat=제조 모음','?sup=한빛케미칼']]];
run(async b=>{for(const [nm,sd,ws,hs] of SETS)for(const w of ws){const p=await start(b,'SQE_portal.html#/home',{seed:sd,rm:true,vp:{width:w,height:844},t:500});for(const h of hs){await go(p,'#/home'+h.replace(/=(.*)/,(_,x)=>'='+encodeURIComponent(x)),170);
const at=nm+' '+w+' '+h+' ',o=await p.evaluate(()=>[...document.querySelectorAll('#view .tb,#view .hm')].filter(e=>e.offsetParent).map(e=>{const q=e.parentElement;return e.classList.contains('hm')?[e.className,e.scrollWidth-e.clientWidth,e.innerText]:[e.className,Math.round(e.getBoundingClientRect().right-q.getBoundingClientRect().right+parseFloat(getComputedStyle(q).paddingRight)),'']}));t(o.length,at+'볼 표가 있음');
o.forEach(x=>t(x[1]<=1,at+x[0].trim()+' '+x[1]+'px 넘침 '+x[2]));
/* 비교 표: 건수·점수가 두 줄로 쪼개지지 않고, 옆 칸의 글과 겹치지 않는다. 'A공장'처럼 짧은 공장 이름은 한 줄에 */
if(/mat=/.test(h)){const c=await p.evaluate(()=>{const e=document.querySelector('#view .tb.cmp');if(!e)return null;const lines=(x,a,z)=>{const r=document.createRange();a===undefined?r.selectNodeContents(x):(r.setStart(x,a),r.setEnd(x,z));return [...r.getClientRects()].filter(q=>q.width>0)},many=l=>new Set(l.map(q=>Math.round(q.top))).size>1,cut=[],lap=[];
 e.querySelectorAll('.ib-c b,.nu,.ks b,.au b').forEach(x=>{if(many(lines(x)))cut.push(x.innerText)});
 if(getComputedStyle(e).display==='table')e.querySelectorAll('tbody tr:not(.gp)').forEach(tr=>{const l=[...tr.children].map(td=>{const tw=document.createTreeWalker(td,4),o=[];let x;while(x=tw.nextNode())if(x.data.trim()&&x.parentElement.offsetWidth>1)o.push(...lines(x));return o}).filter(l=>l.length);for(let i=1;i<l.length;i++)if(Math.max(...l[i-1].map(q=>q.right))>Math.min(...l[i].map(q=>q.left))+.5)lap.push(tr.innerText.replace(/\s+/g,' ').slice(0,40)+' '+i);
  const td=tr.children[1],tw=document.createTreeWalker(td,4);let x;while(x=tw.nextNode())for(const m of x.data.matchAll(/[A-Z]공장/g))if(many(lines(x,m.index,m.index+3)))cut.push(m[0])});
 return {n:e.querySelectorAll('tbody tr').length,cut,lap}});t(!!c&&c.n>0,at+'비교 표가 있음');if(c){t(!c.cut.length,at+'쪼개진 글 '+c.cut);t(!c.lap.length,at+'겹친 글 '+c.lap)}}
}await p.close()}await b.close();console.log(n+'개, 실패 '+bad());process.exit(bad()?1:0)});
