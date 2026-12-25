/* 엑셀로 등록: 제조사 열 */
const X=require('./h.js'),J=JSON.stringify;X.run(async(b,ok)=>{
 let p=await X.solo(b,'#/list',{seed:X.seed2,vp:{width:1440,height:900}}),s0=await X.snap(p),d,m,t;
 const rows=async(ids)=>{const x=await X.db(p,'mat');return ids.map(i=>{const r=x.rows.find(r=>r.id===i);return r?r.supplier+'/'+(r.maker||'-')+'/'+r.plant:'없음'})};
 const back=async n=>{await X.undo(p);const e=X.diff(s0,await X.snap(p));ok(!e.length,n+' 되돌리기 정확',e)};
 const paste=async a=>{await p.evaluate(()=>{location.hash='#/import'});await X.t(p,500);await p.evaluate(t=>{const d=new DataTransfer();d.setData('text/plain',t);document.querySelector('#imText').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))},a.map(r=>r.join('\t')).join('\n'));await X.t(p,600);return X.modal(p)};
 const put=async()=>{await p.click('[data-act="im-go"]');await X.t(p,700);m=await X.modal(p);if(m&&!/넣은|결과/.test(m)){console.log('물음:',m);await p.click('.modal #ok');await X.t(p,700)}t=await X.toast(p);console.log('알림:',t)};
 /* 1 새 머리글로 */
 for(const h of ['제조사','제조업체','메이커','Maker','생산업체']){m=await paste([['공급사','원자재명','원자재 종류','공장',h],['새상사','신규수지','에폭시 수지','A공장','아토캠'],['라온포일','18㎛ 동박','동박(Copper Foil)','A공장','라온포일']]);ok(/제조사 아토캠/.test(m),h+' 열을 제조사로 읽음',m.slice(0,900));if(h==='제조사'){console.log(m.slice(0,900));await p.screenshot({path:'_f4a.png'})}}
 await put();d=(await X.db(p,'mat')).rows;ok(d.some(r=>r.supplier==='새상사'&&r.maker==='아토캠'),'새 줄에 제조사');ok(J(await rows(['r12']))===J(['라온포일/-/A공장']),'공급사와 같으면 빈칸');await back('등록');
 /* 2 있던 것과 다르면 바뀌는 것 */
 m=await paste([['공급사','원자재명','공장','제조사'],['라온포일','18㎛ 동박','A공장','동박제조'],['나래레진','페놀 경화제','B공장',''],['도담필러','구형 실리카 SF-10','A공장','아토캠'],['한빛케미칼','레벨링제 LV-200','B공장','']]);console.log(m.slice(0,1100));await p.screenshot({path:'_f4b.png'});await put();console.log(await rows(['r12','r13','r14','r11','r17','r7']));ok(J(await rows(['r12','r13']))===J(['라온포일/동박제조/A공장','라온포일/동박제조/B공장']),'같은 원자재·공급사는 함께');await back('바뀌는 줄');
 /* 3 옛 머리글, 제조사 열 없음 */
 for(const h of ['업체','업체명','협력사']){m=await paste([[h,'업체코드','원자재명','공장','품목코드'],['나래레진','V-200','페놀 경화제','B공장','IC-999'],['온새미테크','','DICY 경화제','C공장','IC-998']]);ok(/공급사/.test(m)&&!/원자재명이나 공급사 열을 골라/.test(m),h+'을 공급사로 읽음')}
 console.log(m.slice(0,500));await put();ok(J(await rows(['r11','r25']))===J(['나래레진/아토캠/B공장','온새미테크/아토캠/C공장']),'제조사 열이 없으면 그대로');await back('옛 파일');
 /* 4 한 파일 안에서 갈림 */
 m=await paste([['공급사','원자재명','공장','제조사'],['라온포일','18㎛ 동박','A공장','동박제조'],['라온포일','18㎛ 동박','B공장','다른제조']]);console.log(m.slice(0,900));ok(/제조사가/.test(m),'갈리면 알림');await p.screenshot({path:'_f4c.png'});await put();console.log(await rows(['r12','r13']));await back('갈림');
 /* 5 제조사 열만 */
 m=await paste([['제조사','원자재명','공장'],['라온포일','18㎛ 동박','A공장'],['신규화학','새동박','A공장']]);console.log(m.slice(0,500));
 ok(!p.errs.length,'화면 오류 없음',p.errs);
});
