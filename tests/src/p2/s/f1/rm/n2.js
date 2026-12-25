// 상태: 목록 칸, 창, 예전 자료, AI
const {run}=require('./lib.js');const T=new Date().toLocaleDateString('sv');
run('n2 상태(목록·창·AI)',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues');let x;
 const row=id=>'tr.r[data-id="'+id+'"]';
 const pop=async(id,v)=>{await p.ck(row(id)+' [data-act=pop][data-k=status], '+row(id)+' [data-k=status]');await p.ck('.cpop [data-act=pop-set][data-v="'+v+'"]')};
 await pop('i7','완료');x=await p.it('i7');ok(x.status==='완료'&&x.closeDate===T,'목록 칸에서 완료',x);
 await pop('i7','진행중');x=await p.it('i7');ok(x.status==='진행중'&&!x.closeDate,'목록 칸에서 진행 중',x);
 await pop('i0','진행중');x=await p.it('i0');ok(!x.closeDate,'완료였던 것',x);await pop('i0','완료');x=await p.it('i0');ok(x.closeDate==='2026-12-23','원래 완료일로',x.closeDate);
 // 창
 const f='#modal-root ',seg=v=>p.ck(f+'[data-act=seg][data-v="'+v+'"], '+f+'.segp [data-v="'+v+'"]'),cd=()=>p.locator(f+'[data-f=closeDate]').evaluate(e=>[e.value,e.disabled]);
 const edit=async id=>{await p.go('#/issues/i-'+id);await p.ck('[data-act=edit-issue]')},sv=()=>p.ck(f+'[data-act=form-save]');
 await edit('i3');ok((await cd())[1]===false,'완료면 완료일 칸 켜짐');await seg('진행중');let c=await cd();ok(c[0]===''&&c[1],'창에서 진행 중 → 완료일 칸 비고 꺼짐',c);await seg('완료');c=await cd();x=await p.it('i3');ok(c[0]===x.closeDate&&!c[1],'다시 완료 → 원래 날짜',c);
 const h=x.history.length;await sv();const y=await p.it('i3');ok(y.closeDate===x.closeDate&&y.history.length===h&&!y.reopen,'제자리로 돌린 저장은 그대로',y);
 await edit('i3');await seg('진행중');await sv();x=await p.it('i3');ok(x.status==='진행중'&&!x.closeDate&&x.history.length===h+1,'창에서 진행 중으로 저장',x);
 await edit('i3');await seg('완료');c=await cd();ok(c[0]===y.closeDate,'같은 날 창에서 다시 완료 → 원래 날짜',c);await p.fill(f+'[data-f=closeDate]','2026-12-15');await sv();x=await p.it('i3');ok(x.closeDate==='2026-12-15','창에서 적은 완료일',x.closeDate);
 // 예전 자료: 진행 중인데 완료일이 남은 것
 await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));const i=s.issues.find(i=>i.id==='i10');i.status='진행중';i.closeDate='2026-10-05';localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(900);
 await p.go('#/issues/i-i10');ok(!/2026\.10\.05/.test(await p.tx('.drawer')),'상세에는 안 보임');x=await p.it('i10');ok(x.closeDate==='2026-10-05','저장된 값은 그대로',x.closeDate);
 await p.ck('[data-act=edit-issue]');ok((await cd())[0]==='','창에도 빈칸');await sv();x=await p.it('i10');ok(x.closeDate==='2026-10-05','다른 것만 저장해도 지우지 않음',x.closeDate);
 await p.ck('[data-act=st-menu]');await p.ck('#stmenu [data-v="완료"]');x=await p.it('i10');ok(x.closeDate===T,'새로 완료하면 그날',x.closeDate);
 // AI
 const ai=async(ops)=>{await p.evaluate(ops=>{let s=+localStorage.getItem('sqe-ai:rm')||0;ops=ops.map(o=>Object.assign({app:'rm',seq:++s},o));window.dispatchEvent(new MessageEvent('message',{data:{sqe:'ops',ops,on:true},source:window.parent,origin:location.origin}))},ops);await p.waitForTimeout(500)};
 console.log('  portal',await p.evaluate(()=>window.parent===window));
 await p.go('#/issues');await p.keyboard.press('Escape');
 await ai([{coll:'issues',id:'i10',set:{status:'진행중'},push:{history:{id:'ai1',date:T,text:'재발',status:'진행중',author:'AI'}}}]);x=await p.it('i10');ok(x.status==='진행중'&&!x.closeDate&&x.history.some(h=>h.id==='ai1'),'AI가 진행 중으로 → 완료일 비움',x);
 await ai([{coll:'issues',id:'i13',set:{status:'완료',closeDate:'2026-12-11'}}]);x=await p.it('i13');ok(x.closeDate==='2026-12-11','AI가 적은 완료일',x);
});
