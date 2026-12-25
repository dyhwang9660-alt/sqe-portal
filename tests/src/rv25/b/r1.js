/* 줄 창: 공급사를 바꾸자 저절로 바뀐 제조사를 원래 제조사로 다시 적고 저장. node r1.js */
const U=require('./uu.js'),{K,X}=U;
K.go(async b=>{const P=X.mk('new',[['용제','m1','가나','A공장','사아',{memo:'R1'}],['용제','m1','다라','B공장','자차',{memo:'R2'}],['용제','m2','다라','B공장','',{memo:'R3'}]]);X.audit(P,'사아',['m1']);X.kpi(P,'사아','A공장','2026-10');
 const p=await U.open(b,P);console.log('처음',await p.rows(),X.recs(P));await p.row('R1');const v=()=>p.inputValue('#drawer-root [data-v="maker"]');console.log('연 때 제조사 칸:',await v());
 await p.put('supplier','다라');console.log('공급사를 다라로 고친 뒤 제조사 칸:',await v());await p.put('maker','사아');console.log('사아로 다시 적은 뒤 제조사 칸:',await v(),'| 칸 아래 글:',await p.evaluate(()=>document.querySelector('#drawer-root [data-h="maker"]').innerText));
 await p.screenshot({path:K.D+'/out/r1a.png'});await p.save();console.log('창:',await p.box());if(await p.box()){await p.okc()}console.log('알림:',await p.say());const R=await p.rows();console.log('결과',R,X.recs(await p.pc()));await p.screenshot({path:K.D+'/out/r1b.png'});
 K.ok(R.some(r=>/^m1\/다라\/A공장\/사아/.test(r)),'적은 제조사(사아)로 저장됨',R)});
