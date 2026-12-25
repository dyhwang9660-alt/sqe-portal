/* 10: 홈의 회사·원자재 화면에서 '확인 필요 n줄'을 누르면 열리는 raw data 목록이 그 건수와 같다 */
const {start,frame,hash,ok,seed1,seed2,data,run,old}=require('./h.js');const E=encodeURIComponent;
/* 종류가 다른 같은 이름의 원자재, 두 역할이 섞인 회사, 공급사가 빈 줄 */
const mix=()=>{const r=(id,s,m,c,n,p,k)=>Object.assign({id,supplier:s,category:c,name:n,plant:p},m?{maker:m}:{},k?{chk:k}:{});localStorage.clear();localStorage['sqe-mat-v1']=JSON.stringify({version:1,id:'t10',n:0,log:[],lists:{categories:['용제','수지'],plants:['A공장','B공장']},rows:[
 r('1','가나','','용제','IPA','A공장','rm'),r('2','가나','','용제','IPA','B공장','rm'),r('3','다라','','수지','IPA','A공장','rm'),r('4','다라','','수지','IPA','B공장'),
 r('5','나래','','용제','톨루엔','A공장','rm'),r('6','나래','아토','용제','자일렌','A공장','audit'),r('7','도담','나래','수지','에폭시','A공장','kpi'),r('8','온새','나래','수지','페놀','A공장','kpi'),r('9','','나래','수지','아민','A공장','audit'),
 r('10','사아','자차','용제','아세톤','A공장','rm'),r('11','타파','사아','용제','헥산','A공장','rm'),r('12','하하','사아','용제','메탄올','B공장','rm'),
 r('13','(주)무 진','','용제','NMP','A공장','rm'),r('14','무진','','용제','NMP','B공장','rm'),r('15','A&B <소재>','','용제','X & Y "1"','A공장','rm')]})};
const seedChk=n=>`(()=>{const d=JSON.parse(localStorage['sqe-mat-v1']);let x=${n}*7919+13;const f=k=>(x=(x*16807)%2147483647)%k;d.rows.forEach(r=>{if(f(3)===0)r.chk=['rm','audit','kpi'][f(3)]});localStorage['sqe-mat-v1']=JSON.stringify(d)})()`;
run('확인 필요 건수',async b=>{
 let total=0,plain=0;
 for(const [nm,seed,patch] of [['섞은 자료',mix],['d7',data('d7')],['seed',seed1,seedChk(1)],['seed2',seed2,seedChk(2)],['seed2b',seed2,seedChk(5)]]){
  const p=await start(b,'SQE_portal.html#/home',{seed,patch,t:700}),m=await start(b,'pages/materials.html#/list',{seed,patch,t:700});
  const rows=(await p.evaluate(()=>MD.read().rows)),co=[...new Set(rows.flatMap(r=>[r.supplier,r.maker]).filter(Boolean))],mt=[...new Set(rows.map(r=>r.name).filter(Boolean))];
  const bad=[];let k=0;
  for(const [t,l] of [['sup',co],['mat',mt]])for(const n of l){
   await p.evaluate(h=>{location.hash=h},'#/home?'+t+'='+E(n));await p.waitForTimeout(60);
   const tg=await p.evaluate(()=>[...document.querySelectorAll('#view .kind .tag')].filter(e=>/확인 필요/.test(e.textContent)).map(e=>({t:e.textContent,h:e.getAttribute('href'),n:+/확인 필요 (\d+)줄/.exec(e.textContent)[1]})));
   const want=await p.evaluate(([t,n])=>{const s={};MD.read().rows.forEach(r=>{if(r.chk&&(t==='mat'?MD.same(r.name,n):MD.same(r.supplier,n)||MD.same(MD.mk(r),n)))s[[r.category,r.name,r.supplier].map(MD.norm).join('|')]=1});return Object.keys(s).length},[t,n]);
   if(tg.reduce((a,x)=>a+x.n,0)!==want)bad.push([n,'더한 수',want,tg]);
   for(const x of tg){if(!x.h){plain++;continue}k++;await m.evaluate(h=>{location.hash=h},x.h.replace('#/app/mat',''));await m.waitForTimeout(60);const u=await m.evaluate(()=>[...document.querySelectorAll('table.raw tbody tr[data-row]')].length);if(u!==x.n)bad.push([n,x.t,x.h,u])}
  }
  total+=k;ok(!bad.length,nm+': 회사 '+co.length+'곳·원자재 '+mt.length+'종의 확인 필요 '+k+'곳이 열린 목록의 줄 수와 같음',bad.slice(0,6));await p.context().close();await m.context().close();
 }
 ok(total>20,'눌러 본 곳 '+total+'곳, 누를 수 없는 글 '+plain+'곳');
 /* 포털에서 실제로 눌러 보기 */
 const p=await start(b,'SQE_portal.html#/home?sup='+E('마바제조'),{seed:data('d7'),t:900});await p.click('#view .kind a.tag');await p.waitForTimeout(1300);const f=frame(p,'mat');ok((await f.locator('table.raw tbody tr[data-row]').count())===1&&(await f.innerText('table.raw tbody')).includes('자차통상')&&!(await f.innerText('table.raw tbody')).includes('새제조소'),'마바제조 → 1줄, 새제조소 줄은 없음',await f.evaluate(()=>location.hash));
 const q=await start(b,'SQE_portal.html#/home?sup='+E('나래'),{seed:mix,t:900,rm:false});console.log('   나래:',await q.evaluate(()=>[...document.querySelectorAll('#view .kind .tag')].map(e=>e.textContent+(e.getAttribute('href')?' → '+decodeURIComponent(e.getAttribute('href')):'')).join(' / ')));await q.screenshot({path:__dirname+'/out/t10_nare.png',clip:{x:0,y:0,width:1440,height:330}});
 await q.evaluate(h=>{location.hash=h},'#/home?sup='+E('사아'));await q.waitForTimeout(700);console.log('   사아:',await q.evaluate(()=>[...document.querySelectorAll('#view .kind .tag')].map(e=>e.textContent+' → '+decodeURIComponent(e.getAttribute('href'))).join(' / ')));
});
