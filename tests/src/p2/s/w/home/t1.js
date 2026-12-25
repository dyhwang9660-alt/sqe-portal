// 찾기 칸과 주소
const L=require('./lib.js'),ok=L.ok;(async()=>{const b=await L.chromium.launch();const cx=await L.ctx(b);const p=await cx.open('SQE_portal.html',L.seed({sample:1}));await L.raw(p);await p.reload();await p.waitForTimeout(600);
const list=()=>p.$$eval('#flist .fo',a=>a.map(e=>e.querySelector('b').textContent));const type=async s=>{await p.fill('#fq','');await p.click('#fq');await p.keyboard.insertText(s);await p.waitForTimeout(60);return list()};
const h=()=>p.evaluate(()=>location.hash),T=()=>p.$eval('#dname',e=>e.textContent).catch(()=>null);
for(const [q,want] of [['다온','다온케미칼'],['ㄷㅇㅋ','다온케미칼'],['(주)다온 케미칼','다온케미칼'],['가상렞','가상레진'],['가상ㄹ','가상레진'],['가사','가상레진'],['pgm','PGMEA'],['P G','PGMEA'],['V1001','다온케미칼'],['e-1','저점도 수지'],['P-200','PGMEA'],['ㅅㅈ','수지 '],['a&b','A&B'],['<r&d','R&D'],['샘플케','샘플케미칼'],['샘플 블','샘플 블랙'],['마루','마루테크'],['업체 없는','업체 없는 경화제'],['이름만','이름만사']]){const l=await type(q);ok(l.some(x=>x.includes(want)),q+' → '+l.join(' / '))}
ok((await type('없는이름')).length===0&&await p.isVisible('.fe'),'없는 이름 안내');ok(!(await type('미지정')).length,'(협력사 미지정)은 후보에 없음');
await type('가상');ok(await p.getAttribute('#fq','aria-activedescendant')==='fo0','첫 후보가 골라져 있음');await type('IPA');let a=await p.getAttribute('#fq','aria-expanded');ok(a==='true','aria-expanded');
await type('레진');await type('ㅅ');const n=(await list()).length;await p.keyboard.press('ArrowDown');ok(await p.getAttribute('#fq','aria-activedescendant')==='fo1','아래');await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowUp');ok(await p.getAttribute('#fq','aria-activedescendant')==='fo'+(n-1),'위로 한 바퀴');
ok(await p.evaluate(()=>document.querySelectorAll('.fo.on').length)===1,'고른 표시 하나');
await p.keyboard.press('Escape');ok(!await p.isVisible('#flist')&&await p.getAttribute('#fq','aria-expanded')==='false','Esc로 닫힘');await p.keyboard.press('ArrowDown');ok(await p.isVisible('#flist'),'아래로 다시 열림');
await type('다온');await p.keyboard.press('Enter');await p.waitForTimeout(400);ok(await h()==='#/home?sup='+encodeURIComponent('다온케미칼')&&await T()==='다온케미칼','Enter → '+await h());ok(await p.evaluate(()=>document.activeElement.id)==='dname','제목으로 옮겨 감');ok(/다온케미칼 · 동욱용/.test(await p.title()),'창 제목');
await p.click('.tb .nm a:text-is("IPA")');await p.waitForTimeout(400);ok(await T()==='IPA'&&await p.inputValue('#fq')==='IPA','업체 → 원자재');await p.click('.cmp a:text-is("바른켐")');await p.waitForTimeout(400);ok(await T()==='바른켐','원자재 → 업체');
await p.goBack();await p.waitForTimeout(300);ok(await T()==='IPA'&&await p.inputValue('#fq')==='IPA','뒤로');await p.reload();await p.waitForTimeout(700);ok(await T()==='IPA','새로 고침');
await p.click('#fq');await p.waitForTimeout(80);ok((await list()).join()==='바른켐,다온케미칼','최근 본 것 '+await list());await p.click('.fo >> nth=1');await p.waitForTimeout(300);ok(await T()==='다온케미칼','눌러서 고름');
await p.click('#fx');await p.waitForTimeout(400);ok(await h()==='#/home'&&await p.isVisible('.stats')&&await p.isVisible('#flist'),'지우면 원래 홈');await p.keyboard.press('Escape');
await p.goBack();await p.waitForTimeout(300);ok(await T()==='다온케미칼','지운 뒤 뒤로');
await p.click('#fq');await p.keyboard.press('Backspace');await p.waitForTimeout(300);ok(await h()==='#/home','글을 다 지워도 원래 홈');await p.keyboard.press('Escape');
for(const x of [L.N]){const l=await type('A&B');await p.keyboard.press('Enter');await p.waitForTimeout(300);ok(await T()===x,'특수문자 업체 '+await h());await p.click('.tb .nm a');await p.waitForTimeout(300);ok(await T()===L.MN,'특수문자 원자재 '+await h());await p.reload();await p.waitForTimeout(600);ok(await T()===L.MN,'새로 고침 뒤에도')
ok(await p.evaluate(()=>[...document.querySelectorAll('#view a')].every(a=>{try{decodeURIComponent(a.getAttribute('href'));return true}catch(e){return false}})),'주소가 모두 풀림')}
await p.evaluate(()=>location.hash='#/home?sup='+encodeURIComponent('없는 회사'));await p.waitForTimeout(300);ok(/없는 회사/.test(await p.textContent('.blank')),'못 찾은 이름 안내');await p.screenshot({path:'lost.png'});
await p.evaluate(()=>location.hash='#/home?sup=%E0%A4%A');await p.waitForTimeout(300);ok(await p.isVisible('.stats'),'깨진 주소는 홈');
await p.evaluate(()=>location.hash='#/home?zz=1');await p.waitForTimeout(300);ok(await h()==='#/home','모르는 주소는 홈');
// 이름 바꾸면 따라감
await p.evaluate(()=>location.hash='#/home?sup='+encodeURIComponent('다온케미칼'));await p.waitForTimeout(300);
const q=await cx.open('SQE_portal.html#/home');await q.evaluate(()=>{const d=MD.read();MD.rename(d,'sup','다온케미칼','다온소재');MD.write(d)});await q.bringToFront();await p.waitForTimeout(800);await p.bringToFront();await p.waitForTimeout(500);ok(await T()==='다온소재'&&/%EC%86%8C%EC%9E%AC/.test(await h()),'다른 탭에서 이름 바꿈 → '+await T()+' '+await p.$$eval('.tile b',a=>a.map(e=>e.textContent)));
await p.fill('#fq','');await p.click('#fq');await p.keyboard.insertText('다');await p.screenshot({path:'find.png'});await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.click('.dh a:has-text("이슈 등록")');await p.waitForTimeout(1500);const f=p.frames().find(f=>/rm_issue/.test(f.url()));
const vals=()=>f.evaluate(()=>[...document.querySelectorAll('#modal-root select,#modal-root input')].slice(0,6).map(e=>e.value));console.log('업체에서 이슈 등록',await vals());await p.screenshot({path:'new.png'});
await f.click('#modal-root button:has-text("취소")');await p.evaluate(()=>location.hash='#/home?mat='+encodeURIComponent('저점도 수지'));await p.waitForTimeout(400);await p.click('.dh a:has-text("이슈 등록")');await p.waitForTimeout(900);console.log('원자재에서 이슈 등록',await vals());
console.log('실패',L.bad());await b.close()})()
