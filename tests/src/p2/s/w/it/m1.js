/* 하위가 하나뿐인 메뉴, 평가 제외 업체 안내, 모두 제외일 때의 날짜 칸 */
const l=require('../../rvA/c.js'),{run,ok,S,mod}=l;
run({
async menu(b){const p=await S(b);await p.setViewportSize({width:1440,height:900});await p.goto('about:blank');await p.goto('http://m.test/SQE_portal.html#/app/mat/list');await p.waitForTimeout(1300);
 ok(await p.locator('[data-tog="mat"]').count()===0&&await p.locator('[data-tog]').count()===3,'raw data에는 펼침 단추가 없고 나머지 셋에는 있다');ok(!/^목록$/m.test(await p.innerText('#pnav')),'하위 "목록"이 없다');await p.screenshot({path:'../../k/m1.png'});
 await p.locator('[data-tog="kpi"]').click();await p.waitForTimeout(400);ok((await p.innerText('#pnav')).includes('월별 추이'),'다른 메뉴는 그대로 펼쳐진다');
 await p.click('#pnav a[title$="구성 편집"]');await p.waitForTimeout(900);ok(await p.frames().find(f=>f.url().includes('materials.html')).locator('.v-cfg').count()===1&&/on/.test(await p.locator('#pnav a[title$="구성 편집"]').getAttribute('class')),'구성 편집이 열리고 메뉴에 표시된다');await p.click('#pnav a[data-f="mat"]');await p.waitForTimeout(900);ok(await p.frames().find(f=>f.url().includes('materials.html')).locator('table.raw').count()===1,'이름을 누르면 목록 '+p.url().split('#')[1]);await p.close()},
async lost(b){const p=await S(b);await p.goto('http://m.test/pages/kpi.html#/score');await p.waitForTimeout(800);ok((await p.innerText('body')).includes('도담필러'),'공장 없는 업체를 알려 준다');
 await p.goto('http://m.test/pages/materials.html#/list');await p.waitForTimeout(500);await mod(p,"d.rows.forEach(r=>{if(r.supplier==='도담필러')r.nk=1})");await p.goto('http://m.test/pages/kpi.html#/score');await p.waitForTimeout(800);ok(!(await p.innerText('body')).includes('공장이 적히지 않아'),'평가 제외로 둔 업체는 안내에서 빠진다');await p.close()},
async all(b){const p=await S(b);await p.goto('about:blank');await p.goto('http://m.test/pages/materials.html#/list?sup='+encodeURIComponent('한빛케미칼')+'&eval=1');await p.waitForTimeout(800);await p.click('[data-en="*"]');ok(await p.locator('[data-em="from"][data-i="*"]').isDisabled()&&await p.locator('#evz').isDisabled(),'모두 끄면 모두 줄의 날짜도 막힌다');
 await p.click('[data-en="*"]');ok(await p.locator('[data-em="from"][data-i="*"]').isEnabled()&&await p.locator('[data-em="to"][data-i="1"]').isEnabled(),'다시 켜면 풀린다');await p.close()},
});
