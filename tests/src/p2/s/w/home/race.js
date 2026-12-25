// 포털 탭 둘. A만 이슈 화면을 연 채 새 원자재·업체로 이슈를 등록 → B(열린 이슈 화면 없음)가 옛 자료로 덮지 않는지
const L=require('./lib.js'),ok=L.ok;const RM='rm-issue-manager-v2';(async()=>{const b=await L.chromium.launch();const cx=await L.ctx(b);
const A=await cx.open('SQE_portal.html#/app/rm',L.seed());await A.waitForTimeout(1200);const B=await cx.open('SQE_portal.html#/home');const C=await cx.open('SQE_portal.html#/app/kpi');await C.waitForTimeout(800);
await A.bringToFront();const f=A.frames().find(f=>/rm_issue/.test(f.url()));const n0=await A.evaluate(k=>JSON.parse(localStorage.getItem(k)).issues.length,RM);
// B·C가 가려지지 않은 것처럼(창 두 개를 나란히 둔 경우) document.hidden을 거짓으로
for(const p of [B,C])console.log('hidden?',await p.evaluate(()=>document.hidden));
const add=async(i)=>{await A.evaluate(()=>location.hash='#/app/rm/issues/new');await A.waitForTimeout(700);const m=f.locator('#modal-root');
const sel=m.locator('select');await sel.nth(0).selectOption('용제');await m.locator('input').nth(0).fill('새용제'+i);await m.locator('input').nth(1).fill('새가상사'+i);await sel.nth(1).selectOption({index:1});await sel.nth(2).selectOption({index:1});await m.locator('textarea').nth(0).fill('두 탭 시험 '+i);await m.locator('button:has-text("등록")').last().click();await A.waitForTimeout(900)};
for(let i=1;i<=3;i++){await add(i);const s=await A.evaluate(k=>JSON.parse(localStorage.getItem(k)),RM);ok(s.issues.length===n0+i&&s.issues.some(x=>x.description==='두 탭 시험 '+i),i+'번째 새 이슈 남음 ('+s.issues.length+'건)');}
const d=await A.evaluate(()=>MD.read().rows.filter(r=>/새가상사/.test(r.supplier)).map(r=>r.supplier+'/'+r.name+'/'+r.plant+'/'+r.chk));ok(d.length===3,'raw data에 추가 '+d.join(' '));
await B.fill('#fq','새가상사2');ok(await B.isVisible('.fo'),'다른 탭의 홈 찾기에도 나옴');await B.keyboard.press('Enter');await B.waitForTimeout(500);ok(await B.textContent('[data-mk=open] b')==='1','다른 탭 대시보드 진행 중 1건');
ok(await A.evaluate(()=>JSON.parse(localStorage.getItem('sqe-kpi-v1')).vendors.filter(v=>/새가상사/.test(v.name)).length)===3,'KPI 평가 업체로 내려감');
// 멈추는지: 1초 동안 쓰기 0
for(const p of [A,B,C])await p.evaluate(()=>{window.__s=0;addEventListener('storage',()=>window.__s++)});await A.waitForTimeout(1500);console.log('가만히 둔 동안 storage 소식',await Promise.all([A,B,C].map(p=>p.evaluate(()=>window.__s))));
console.log('실패',L.bad());await b.close()})()
