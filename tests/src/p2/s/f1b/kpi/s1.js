/* 자료1·2: 저장 공간이 찼을 때. 알림, 띠, 포털에 하는 말, 지금 자료 넘기기, 복원 되돌리기 */
const K=require('./k.js'),{ok}=K,fs=require('fs');K.go(async cx=>{
 await cx.seed();const p=await cx.open('host?%23/score');let f=p.K();await K.toasts(f);
 const L=()=>p.evaluate(()=>L.filter(m=>m.sqe==='unsaved')),band=()=>f.evaluate(()=>document.querySelector('#notice').innerText.replace(/\s+/g,' '));
 const dump=async()=>{await p.evaluate(()=>{L.length=0;say({sqe:'dump',id:'q7'})});await p.waitForTimeout(250);return (await p.evaluate(()=>L.filter(m=>m.sqe==='dump')))[0]};
 ok(!(await L()).length,'열었을 때는 아무 말 없음',await L());console.log('     띠(처음):',await band());
 await f.evaluate(()=>document.querySelector('[data-f="score:all"]').click());await p.waitForTimeout(200);
 await K.fill(p);const k0=await p.evaluate(()=>localStorage.getItem('sqe-kpi-v1')),m0=await p.evaluate(()=>localStorage.getItem('sqe-mat-v1'));
 const why=f.locator('tr[data-row] [data-k=why]').first();await why.click();await why.pressSequentially('꽉찼을때적은이유가 여기 있어요 '.repeat(8));await p.waitForTimeout(700);
 ok((await p.evaluate(()=>localStorage.getItem('sqe-kpi-v1')))===k0,'(전제) 저장되지 않음');
 let l=await L();ok(l.length===1&&l[0].on===true,'저장에 실패하면 포털에 unsaved on:true 한 번',l);
 ok(/저장하지 못/.test(await band()),'위에 띠',await band());console.log('     알림:',await K.said(f));
 await why.pressSequentially('더');await p.waitForTimeout(700);ok((await L()).length===1,'같은 상태에서는 다시 말하지 않음');
 let d=await dump();ok(d&&d.id==='q7'&&/꽉찼을때적은이유/.test(d.text),'dump 답에 방금 적은 글',d&&d.text.length);
 if(d){const o=JSON.parse(d.text),s=JSON.parse(k0);delete s.sv;ok(Object.keys(o).sort().join()===Object.keys(s).sort().join()&&o.vendors.length===s.vendors.length&&typeof d.text==='string','저장하던 것과 같은 모양',Object.keys(o).join())}
 await p.screenshot({path:K.D+'/s1_band.png'});
 /* 자리를 비우면 */
 await K.free(p);await p.evaluate(()=>L.length=0);await why.pressSequentially('끝');await p.waitForTimeout(700);l=await L();ok(l.length===1&&l[0].on===false,'다시 저장되면 on:false',l);ok(!/저장하지 못/.test(await band()),'띠가 사라짐',await band());
 ok(/꽉찼을때적은이유/.test(await p.evaluate(()=>localStorage.getItem('sqe-kpi-v1'))),'적은 글이 저장됨');
 d=await dump();ok(d&&d.text===await p.evaluate(()=>localStorage.getItem('sqe-kpi-v1').replace(/,"sv":\{[^{}]*\}\}$/,'}')),'저장된 뒤의 dump는 저장된 글과 같음');
},{});
