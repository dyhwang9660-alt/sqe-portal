/* 종 수는 거래 중인 것만 (이름이 빈 줄도 한 종) */
/* 9: AUDIT 제조사 화면의 첫 표는 만드는 원자재. 모두 직접 만들고 직접 납품할 때만 '납품 원자재' */
const {start,go,ok,seed2,data,run}=require('./h.js');
run('AUDIT 제조사 화면의 원자재 표',async b=>{
 for(const [nm,seed] of [['seed2',seed2],['d7',data('d7')]]){
  const a=await start(b,'pages/audit.html#/materials',{seed,t:900});
  const l=await a.evaluate(()=>{const R=MD.read().rows;return AU.st.suppliers.map(s=>{const made=R.filter(r=>MD.same(MD.mk(r),s.name)),sold=R.filter(r=>MD.same(r.supplier,s.name)&&!MD.same(MD.mk(r),s.name)),k=l=>new Set(l.filter(r=>!r.off).map(r=>MD.norm(r.category)+'|'+MD.norm(r.name))).size;return{id:s.id,name:s.name,made:k(made),sold:k(sold),hm:made.length>0,hs:sold.length>0,mix:sold.length>0||made.some(r=>!MD.same(r.supplier,s.name)),sup:R.some(r=>MD.same(r.supplier,s.name))}})});
  const seen=[];for(const s of l){await go(a,'#/supplier/'+s.id,200);const h=await a.$$eval('#view .sec-h',l=>l.map(e=>e.innerText.replace(/\s+/g,' ').trim()).filter(t=>/원자재/.test(t))),md=await a.$$eval('#view .sec-h [data-md]',l=>l.map(e=>decodeURIComponent(e.dataset.md)));
   const want=(s.hm?[(s.mix?'만드는 원자재':'납품 원자재')+' '+s.made+'종']:[]).concat(s.hs?['공급하는 원자재 '+s.sold+'종']:[]);
   seen.push(s.name+': '+h.map(x=>(/(만드는|납품|공급하는) 원자재 \d+종/.exec(x)||[x])[0]).join(', '));
   ok(want.every(w=>h.some(x=>x.startsWith(w)))&&h.length===want.length&&(!s.hm||md[0]==='list?'+(s.mix?'maker=':'sup=')+s.name),nm+' '+s.name+' → '+want.join(', '),[h,md]);
  }
  /* 메모 창의 안내 글 */
  for(const s of [l.find(x=>x.mix&&!x.sup),l.find(x=>x.sup)].filter(Boolean)){await go(a,'#/supplier/'+s.id,200);const e=a.locator('#barActs [data-edit-sup]');if(!await e.count())continue;await e.click();await a.waitForTimeout(250);const t=await a.innerText('#modal-root .sup-src .hint');ok(t===(s.sup?'이름·코드·담당자·원자재 목록은 raw data에서 고쳐요':'이름·원자재 목록은 raw data에서 고쳐요'),nm+' '+s.name+' 안내 글: '+t);await a.keyboard.press('Escape');await a.waitForTimeout(150)}
  console.log('   '+seen.join(' / '));await a.context().close();
 }
});
