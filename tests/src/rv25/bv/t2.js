/* #2 의 다른 모양: 저절로 적힌 제조사를 지웠을 때, 원자재명을 고쳤을 때, 저절로 적힌 그대로일 때, 여러 줄 */
const U=require('./uu.js'),{K,X}=U;const J=JSON.stringify;
const T=async(b,t,l,rec,edit,pick,want)=>{const P=X.mk('new',l);rec(P);const p=await U.open(b,P);await p.row('R1');for(const [k,v] of edit)await p.put(k,v);const sh=await p.inputValue('#drawer-root [data-v="maker"]');await p.save();const bx=[];for(let i=0;i<4&&await p.box();i++){bx.push(await p.box());if(!i&&pick){const e=await p.$('#modal-root input[value='+pick+']');if(e)await e.click()}await p.okc()}
 const R=await p.rows();K.ok(want(R),t,'칸 ['+sh+'] 창 '+bx.length+' 알림 '+await p.say()+' ⇒ '+R.join(' | ')+' '+J(X.recs(await p.pc())));if(process.env.BX)console.log(bx.join('\n'));
 const u=await p.$('#toast.show [data-act="undo"]');if(u){await u.click();await p.waitForTimeout(400);K.ok((await p.rows()).join()===X.PC&&0||(await p.rows()).length===l.length,'  되돌리기',(await p.rows()).join(' | '))}K.ok(!p.cx.errs.length,'  오류 없음');await p.cx.close()};
K.go(async b=>{
 await T(b,'저절로 적힌 제조사를 지움',[['용제','m1','가나','A공장','',{memo:'R1'}],['용제','m1','다라','B공장','자차',{memo:'R2'}]],P=>X.audit(P,'가나',['m1']),[['supplier','다라'],['maker','']],'one',R=>R.some(r=>/^m1\/다라\/A공장\/-/.test(r)));
 await T(b,'원자재명을 고쳐 저절로 적힌 것을 원래대로',[['용제','m1','다라','A공장','사아',{memo:'R1'}],['용제','m2','다라','B공장','자차',{memo:'R2'}]],P=>X.audit(P,'사아',['m1']),[['name','m2'],['maker','사아']],'one',R=>R.some(r=>/^m2\/다라\/A공장\/사아/.test(r)));
 await T(b,'저절로 적힌 그대로',[['용제','m1','가나','A공장','사아',{memo:'R1'}],['용제','m1','다라','B공장','자차',{memo:'R2'}]],P=>0,[['supplier','다라']],'one',R=>R.every(r=>/자차/.test(r)));
 await T(b,'원래대로 적고 합치기',[['용제','m1','가나','A공장','사아',{memo:'R1'}],['용제','m1','다라','B공장','자차',{memo:'R2'}]],P=>{X.audit(P,'사아',['m1']);X.kpi(P,'사아','A공장','2026-10')},[['supplier','다라'],['maker','사아']],'merge',R=>R.every(r=>/사아/.test(r)));
 await T(b,'공급사를 갔다가 되돌리면 저장할 것 없음',[['용제','m1','가나','A공장','사아',{memo:'R1',spec:'x'}],['용제','m1','다라','B공장','자차',{memo:'R2'}]],P=>0,[['supplier','다라'],['supplier','가나'],['spec','y']],'one',R=>/m1\/가나\/A공장\/사아\/\/y/.test(R[0]));
});
