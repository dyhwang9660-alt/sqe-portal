// 홈에서 누른 숫자 = 열린 목록 건수 (모든 업체·원자재의 모든 이슈 링크)
const {run,K}=require('./lib.js');const part=process.argv[2]||'sup';
run('c1 홈→이슈 '+part,async({open,ok})=>{const p=await open('SQE_portal.html#/home',{t:1800,vp:{width:1440,height:900}});
 const names=await p.evaluate(part=>{const s=new Set();JSON.parse(localStorage['rm-issue-manager-v2']);const d=JSON.parse(localStorage['sqe-mat-v1']);d.rows.forEach(r=>{const v=part==='sup'?r.supplier:r.name;if(v)s.add(v)});return [...s]},part);
 let seen={},n=0;const bad=[];
 for(const nm of names){await p.evaluate(h=>location.hash=h,'#/home?'+part+'='+encodeURIComponent(nm));await p.waitForTimeout(700);
  const L=await p.evaluate(()=>[...document.querySelectorAll('a[href*="#/app/rm/issues/f"]')].filter(a=>a.offsetParent).map(a=>{const b=a.querySelector('b'),t=a.innerText.replace(/\s+/g,' ');const m=/\d+/.exec(b&&/\d/.test(b.innerText)?b.innerText:t);return{h:a.getAttribute('href'),t:t.slice(0,60),n:m?+m[0]:null,c:a.className}}));
  for(const x of L){if(seen[x.h]!==undefined){if(x.n!==null&&seen[x.h]!==x.n)bad.push([nm,x.t,x.n,seen[x.h],decodeURIComponent(x.h)]);continue}
   // 같은 창에서 주소로 연다 (첫 번째만 진짜로 누른다)
   if(!n){await p.locator('a[href="'+x.h+'"]').first().click()}else await p.evaluate(h=>location.hash=h,x.h);
   await p.waitForTimeout(n?260:1500);const f=K.frame(p,'rm');const r=await f.evaluate(()=>[document.querySelector('#list-cnt b').textContent,[...document.querySelectorAll('.fsel.on select')].map(s=>s.options[s.selectedIndex].text).concat([...document.querySelectorAll('.fpill.on')].map(e=>e.innerText.trim())).join('|'),(document.querySelector('.stat.on')||{}).innerText]);
   n++;seen[x.h]=+r[0];if(x.n!==null&&+r[0]!==x.n)bad.push([nm,x.t,x.n,+r[0],decodeURIComponent(x.h),r[1]]);if(process.env.V)console.log(nm,'|',x.t,'|',x.n,'→',r.join(' / ').replace(/\n/g,' '),decodeURIComponent(x.h))}
 }
 ok(n>5&&!bad.length,'숫자가 모두 같음 '+n+'개',bad);console.log('  눌러 본 링크',n);
});
