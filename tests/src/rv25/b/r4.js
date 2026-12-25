/* 줄 창에서 합치기: 제조사가 화면에 보인 것과 같은지. node r4.js */
const U=require('./uu.js'),{K,X}=U;const J=JSON.stringify;
const T=async(b,t,l,rec,edit,pick,want)=>{const P=X.mk('new',l);rec(P);const p=await U.open(b,P);const Q=J(X.recs(P));console.log('\n## '+t+'\n 처음 '+(await p.rows()).join(' | ')+' '+Q);await p.row('R1');for(const [k,v] of edit)await p.put(k,v);
 console.log(' 줄 창의 제조사 칸 ['+await p.inputValue('#drawer-root [data-v="maker"]')+']');await p.save();const bx=await p.box();console.log(' 창 '+bx);if(bx){if(pick)await p.click('#modal-root input[value='+pick+']');await p.screenshot({path:K.D+'/out/r4.png'});await p.okc()}for(let i=0;i<3&&await p.box();i++){console.log(' 다음 창 '+await p.box());await p.okc()}
 const R=await p.rows();console.log(' 알림 '+await p.say()+'\n 결과 '+R.join(' | ')+' '+J(X.recs(await p.pc())));K.ok(want(R),t);K.ok(!p.cx.errs.length,'오류 없음',p.cx.errs);await p.cx.close()};
K.go(async b=>{
 const A=[['용제','m3','다라','C공장','자차',{memo:'R1'}],['용제','m2','다라','B공장','',{memo:'R2'}]],ra=P=>{X.audit(P,'다라',['m2']);X.kpi(P,'다라','B공장','2026-09')};
 await T(b,'원자재 합치기, 갈 곳은 공급사가 직접 만듦',A,ra,[['name','m2']],'merge',R=>R.some(r=>/^m2\/다라\/B공장\/-/.test(r)));
 await T(b,'같은 상황 이 줄만 옮기기',A,ra,[['name','m2']],'one',R=>R.some(r=>/^m2\/다라\/B공장\/-/.test(r)));
 await T(b,'원자재 합치기, 둘 다 제조사 있음(고친 줄이 앞)',[A[0],['용제','m2','다라','B공장','사아',{memo:'R2'}]],P=>{X.audit(P,'사아',['m2']);X.kpi(P,'사아','B공장','2026-09')},[['name','m2']],'merge',R=>R.some(r=>/^m2\/다라\/B공장\/사아/.test(r)));
 await T(b,'원자재 합치기, 둘 다 제조사 있음(고친 줄이 뒤)',[['용제','m2','다라','B공장','사아',{memo:'R2'}],A[0]],P=>{X.audit(P,'사아',['m2']);X.kpi(P,'사아','B공장','2026-09')},[['name','m2']],'merge',R=>R.some(r=>/^m2\/다라\/B공장\/사아/.test(r)));
 await T(b,'회사 합치기, 갈 곳은 공급사가 직접 만듦',[['용제','m2','다라','C공장','자차',{memo:'R1'}],['용제','m2','마바','B공장','',{memo:'R2'}]],P=>{X.audit(P,'마바',['m2']);X.kpi(P,'마바','B공장','2026-09')},[['supplier','마바']],'merge',R=>R.some(r=>/^m2\/마바\/B공장\/-/.test(r)));
});
