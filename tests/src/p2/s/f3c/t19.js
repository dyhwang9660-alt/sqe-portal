/* 19: 이슈 엑셀 받기 창의 '요약' 설명이 받은 파일의 요약 시트와 같다. 범위를 바꾸거나 제조사 열을 꺼도 */
const {ctx,tab,go,ok,seed1,seed2,ce,sheets,run}=require('./h.js');const E=encodeURIComponent;let k=0;
run('엑셀 받기 창의 글',async b=>{
 for(const [nm,seed,ops] of [['제조사 있음',seed2,[]],['제조사 없음',seed1,[]],['엑셀에서 제조사 끔',seed2,[['tg','excel','_maker']]],['이름 바꿈',seed2,[['name','supplier','협력업체'],['name','_maker','생산처']]]]){
  const c=await ctx(b);let p=await tab(c,'pages/materials.html',500);await p.evaluate(()=>localStorage.clear());await p.evaluate(seed);await p.close();
  p=await tab(c,'pages/rm_issue_v2.html#/config/excel',900);if(ops.length)await ce(p,ops);await p.waitForTimeout(150);
  /* 전체 · 거른 것(제조사가 따로 있는 것 / 없는 것) · 다른 화면에서 */
  for(const [h,sc] of [['#/issues','all'],['#/issues/f?q='+E('PGMEA'),'filtered'],['#/issues/f?sup='+E('라온포일'),'filtered'],['#/issues/f?sup='+E('라온포일'),'all'],['#/materials','all'],['#/dash','all']]){
   await go(p,'#/config',200);await go(p,h,450);await p.locator('[data-act="export"]:visible').first().click();await p.waitForTimeout(250);const r=p.locator('input[name="scope"][value="'+sc+'"]');if(!await r.count()){ok(false,nm+' '+h+' 범위 없음 '+sc);await p.keyboard.press('Escape');continue}await r.check();await p.waitForTimeout(80);
   const t=await p.evaluate(()=>[document.querySelector('.optlist .check .muted').textContent,document.querySelector('#modal-root .mh p').textContent]);
   const w=p.waitForEvent('download',{timeout:15000});await p.click('[data-act="do-export"]');const f=__dirname+'/out/t19_'+(k++)+'.xlsx';await (await w).saveAs(f);await p.waitForTimeout(200);
   const S=sheets(f),want=S['요약'].map(r=>r[0]).filter(v=>/^\S.*별 현황$/.test(v)).map(v=>v.replace(/별 현황$/,'')),say=t[0].replace(/별 현황$/,'').split('·');
   ok(JSON.stringify(say)===JSON.stringify(want)&&t[1].includes('› '+want[4]+' 순'),nm+' '+decodeURIComponent(h)+' '+sc+': '+t[0],{창:say,파일:want,글:t[1]});
  }
  await c.close();
 }});
