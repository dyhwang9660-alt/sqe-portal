/* #1: 합치기. 공급원 쪽 회사(자차)의 기록도 있을 때, 되돌리는 법(제조사를 다시 비움)이 듣는지, 창에 직접 적은 제조사 */
const U=require('./uu.js'),{K,X}=U;const J=JSON.stringify;const only=process.argv[2];
const T=async(b,t,l,rec,edit,pick,want,after)=>{if(only&&!t.includes(only))return;const P=X.mk('new',l);rec(P);const p=await U.open(b,P);const Q=J(X.recs(P));console.log('\n## '+t+'\n 처음 '+(await p.rows()).join(' | ')+' '+Q);await p.row('R1');for(const [k,v] of edit)await p.put(k,v);
 console.log(' 줄 창의 제조사 칸 ['+await p.inputValue('#drawer-root [data-v="maker"]')+'] 안내 '+J(await p.evaluate(()=>[...document.querySelectorAll('#drawer-root [data-h]')].map(e=>e.innerText).filter(Boolean))));await p.save();const bx=await p.box();console.log(' 창 '+bx);if(bx){if(pick)await p.click('#modal-root input[value='+pick+']');await p.okc()}for(let i=0;i<3&&await p.box();i++){console.log(' 다음 창 '+await p.box());await p.okc()}
 const R=await p.rows();const rc=X.recs(await p.pc());console.log(' 알림 '+await p.say()+'\n 결과 '+R.join(' | ')+' '+J(rc));K.ok(want(R,rc),t);
 if(after)await after(p);K.ok(!p.cx.errs.length,'오류 없음',p.cx.errs);await p.cx.close()};
K.go(async b=>{
 const A=[['용제','m3','다라','C공장','자차',{memo:'R1'}],['용제','m2','다라','B공장','',{memo:'R2'}]],ra=P=>{X.audit(P,'다라',['m2']);X.kpi(P,'다라','B공장','2026-09');X.audit(P,'자차',['m3']);X.kpi(P,'자차','C공장','2026-09')};
 const keep=(R,r)=>/^m2\/다라\/B공장\/-/.test(R.find(x=>/R2/.test(x)))&&Object.values(r.audit)[0]==='다라/m2'&&Object.values(r.kpi)[0]==='다라/B공장/09';
 const fixback=async p=>{await p.row('R1');if(!await p.inputValue('#drawer-root [data-v="maker"]'))return console.log('  이미 빈칸');await p.put('maker','');await p.save();for(let i=0;i<3&&await p.box();i++){console.log('  다시 비움 창 '+await p.box());await p.okc()}console.log('  다시 비움 뒤 '+(await p.rows()).join(' | ')+' '+J(X.recs(await p.pc()))+' '+await p.say())};
 await T(b,'합치기, 자차 기록도 있음',A,ra,[['name','m2']],'merge',keep,fixback);
 await T(b,'이 줄만, 자차 기록도 있음',A,ra,[['name','m2']],'one',keep);
 await T(b,'회사 합치기, 자차 기록도 있음',[['용제','m2','다라','C공장','자차',{memo:'R1'}],['용제','m2','마바','B공장','',{memo:'R2'}]],P=>{X.audit(P,'마바',['m2']);X.kpi(P,'마바','B공장','2026-09');X.audit(P,'자차',['m2']);X.kpi(P,'자차','C공장','2026-09')},[['supplier','마바']],'merge',(R,r)=>/^m2\/마바\/B공장\/-/.test(R.find(x=>/R2/.test(x)))&&Object.values(r.audit)[0]==='마바/m2');
 await T(b,'직접 적은 제조사로 합치기',A,ra,[['name','m2'],['maker','하하']],'merge',(R,r)=>R.every(x=>/하하/.test(x)));
 await T(b,'받는 쪽에 적혀 있음(고친 줄은 빈칸)',[['용제','m3','다라','C공장','',{memo:'R1'}],['용제','m2','다라','B공장','사아',{memo:'R2'}]],P=>{X.audit(P,'다라',['m3']);X.audit(P,'사아',['m2'])},[['name','m2']],'merge',R=>R.every(x=>/사아/.test(x)));
});
