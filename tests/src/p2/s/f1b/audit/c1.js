/* 모양4·5·9·10·11 (폰 390, 360) */
const T=require('./lib.js'),{ok}=T,tag=T.old?'old':'new';
(async()=>{const b=await T.K.chromium.launch();const W=+(process.argv[2]||390);
const p=await T.start(b,'SQE_portal.html#/app/audit/audits',{vp:{width:W,height:844},t:1700,dpr:2,touch:true,after:()=>{const k='sqe-audit-v1',s=JSON.parse(localStorage.getItem(k));for(let i=0;i<130;i++)s.audits.push(Object.assign({},s.audits[0],{id:'y'+i,no:'AU-24-'+(100+i),date:'2024-05-01'}));localStorage.setItem(k,JSON.stringify(s));const r=JSON.parse(localStorage.getItem('sqe-mat-v1'));r.rows.push({id:'zz1',category:'이형필름·포장재',name:'아주긴이름의원자재로한칸에다들어가지않는것ABCDEFG-1234567890XYZ',supplier:'가온글라스',plant:'A공장',itemCode:'',spec:'',memo:'',code:'V-500',contact:'영업 1팀',at:'2026-12-01'});localStorage.setItem('sqe-mat-v1',JSON.stringify(r))}});
const f=T.frame(p),w=t=>p.waitForTimeout(t||400);const shot=n=>p.screenshot({path:T.D+`s_${W}_${tag}_${n}.png`});
// 숫자 칸
const st=await f.evaluate(()=>[...document.querySelectorAll('.stat')].map(e=>{const s=e.querySelector('span');return{t:s.textContent,cut:s.scrollWidth>s.clientWidth,out:s.offsetHeight>e.clientHeight,b:e.querySelector('b').textContent,h:s.offsetHeight}}));
ok(st.every(x=>!x.cut&&!x.out),'숫자 칸 이름이 잘리지 않음',st);await shot('stat');
// 등록 창
await f.locator('[data-act="new-audit"]').first().click();await w();await f.selectOption('#fSup','s5');await w();
const pills=()=>f.evaluate(()=>[...document.querySelectorAll('.modal .mchk label')].map(l=>{const c=l.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(l);const a=r.getBoundingClientRect();return{t:l.textContent.trim().slice(0,16),h:Math.round(c.height),in:a.top>=c.top&&a.bottom<=c.bottom&&a.left>=c.left&&a.right<=c.right+.5&&c.right<=l.parentNode.getBoundingClientRect().right+.5}}));
let o=await pills();ok(o.every(x=>x.in),'원자재 알약 안에 글이 들어감',o);
const nm=f.locator('#fNewMat');await nm.scrollIntoViewIfNeeded();await nm.fill('Thinner EL-7');await w();
const box=l=>l.evaluate(e=>{const c=getComputedStyle(e),x=document.createElement('canvas').getContext('2d');x.font=c.font;return{w:e.offsetWidth,inner:Math.round(e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)),text:Math.round(x.measureText(e.value).width),cols:getComputedStyle(e.parentNode).gridTemplateColumns}});
let n=await box(nm);ok(n.inner>=n.text,'새 원자재 이름이 다 보임',n);await shot('form');
// 창 안에서 넘치는 것 훑기
console.log('  넘침',await f.evaluate(()=>[...document.querySelectorAll('.modal label,.modal button,.modal .fld')].filter(e=>e.offsetHeight&&e.scrollHeight>e.clientHeight+2&&getComputedStyle(e).overflow==='visible').map(e=>e.className+':'+e.textContent.trim().slice(0,20)+' '+e.scrollHeight+'/'+e.clientHeight)));
// 모양9: 빈 칸 저장
await f.selectOption('#fSup','');await w(200);await f.locator('#fSave').click();await w(200);let t=await T.toast(f);ok(!/\(를\)|\(으\)/.test(t.t)&&/칸을 채워 주세요/.test(t.t),'필수 칸 알림',t.t);
p.on('dialog',d=>d.accept());await p.keyboard.press('Escape');await w();
// 일정 창
await f.evaluate(()=>location.hash='#/plan/list');await w(700);await f.locator('[data-act="pl-new"]').first().click();await w();await f.selectOption('#pSup','s5');await f.locator('#pNewMat').fill('Thinner EL-7');n=await box(f.locator('#pNewMat'));ok(n.inner>=n.text,'일정 창도 이름이 다 보임',n);o=await pills();ok(o.every(x=>x.in),'일정 창 알약',o);await f.locator('#pNewMat').scrollIntoViewIfNeeded();await shot('plan');await p.keyboard.press('Escape');await w();
// 연간 표: 옆으로 민 자리에서 왼쪽 틈
await f.evaluate(()=>location.hash='#/plan/year');await w(1500);
const gap=async()=>f.evaluate(()=>{const wrap=document.querySelector('.v-plan .tbl-wrap:has(.mx)'),r=wrap.getBoundingClientRect(),c=wrap.querySelector('tbody td:first-child').getBoundingClientRect();return{wl:r.left,cl:c.left,max:wrap.scrollWidth-wrap.clientWidth,sl:wrap.scrollLeft}});
console.log('  표',await gap());await f.evaluate(()=>{document.querySelector('.v-plan .tbl-wrap:has(.mx)').scrollLeft=384});await w(300);await f.evaluate(()=>{const e=document.querySelector('.v-plan .tbl-wrap:has(.mx)');e.scrollIntoView({block:'start'})});await w(300);await shot('year');
const g=await gap();const bx=await (await f.$('.v-plan .tbl-wrap:has(.mx)')).boundingBox();
// 틈(왼쪽 10px)에 바탕색이 아닌 점이 있는지 여러 자리에서 센다
let dirty=0;for(const x of [100,150,200,250,300,350,384,420,470]){await f.evaluate(x=>{document.querySelector('.v-plan .tbl-wrap:has(.mx)').scrollLeft=x},x);await w(60);const png=await p.screenshot({clip:{x:bx.x,y:bx.y,width:g.cl-g.wl,height:Math.min(700,844-bx.y)}});dirty+=await p.evaluate(async b64=>{const i=new Image();i.src='data:image/png;base64,'+b64;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data,bg=[d[0],d[1],d[2]];let n=0;for(let j=0;j<d.length;j+=4)if(Math.abs(d[j]-bg[0])+Math.abs(d[j+1]-bg[1])+Math.abs(d[j+2]-bg[2])>120)n++;return n},png.toString('base64'))}
ok(dirty===0,'왼쪽 틈에 비치는 글자 없음',dirty);
ok(!p.errs.length,'화면 오류 없음',p.errs);await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
