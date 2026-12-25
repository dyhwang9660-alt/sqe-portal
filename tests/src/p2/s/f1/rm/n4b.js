// 현황판 '이번 달 신규'에서 온 뒤 공급사를 바꿔 가며 숫자 칸 넷이 자료를 직접 센 수와 같은지. 같은 이름의 원자재가 다른 종류에도 있는 자료
const {run}=require('./lib.js');let n=0,bad=0,fin=0;const say=console.log;console.log=(...a)=>{if(/^\s*(FAIL|ERR|CON|!!)/.test(a[0]))bad++;say(...a)};const ok=(c,m,x)=>{n++;if(!c)console.log('FAIL',m,x===undefined?'':JSON.stringify(x))};
run('n4b',async({open})=>{const p=await open('pages/rm_issue_v2.html#/issues');
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));s.materials.push({id:'mx',category:'첨가제',name:'PGMEA',suppliers:[{name:'한빛케미칼',code:''}],memo:''});s.issues.push(Object.assign({},s.issues[0],{id:'ix',no:'RM-2026-900',materialId:'mx'}));localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s))});await p.reload();await p.waitForTimeout(900);
const I=(await p.db()).issues,want=s=>{const l=I.filter(i=>!s||i.supplier===s);return [l.filter(i=>i.reportDate.startsWith('2026-12')),l,l.filter(i=>i.status!=='완료'),l.filter(i=>i.status==='완료')].map(l=>l.length)};
const same=async(s,m)=>{const w=want(s),g=await p.evaluate(()=>[[...document.querySelectorAll('.stats .stat b')].map(b=>b.textContent),[...document.querySelectorAll('.stats .stat.on')].map(e=>e.dataset.s),[...document.querySelectorAll('tr.r')].map(e=>e.dataset.id).sort()]);
 ok(g[0].join()===w.join(),m+' 숫자 칸 넷',[g[0],w]);ok(g[1].join()==='month',m+' 켜진 칸은 신규',g[1]);ok(g[2].join()===I.filter(i=>(!s||i.supplier===s)&&i.reportDate.startsWith('2026-12')).map(i=>i.id).sort().join(),m+' 목록은 이번 달 것',g[2])};
ok(I.length===27&&want('한빛케미칼').join()!==want('').join(),'자료',want(''));
await p.go('#/dash');await p.ck('.kpi[data-df=month]');await p.waitForTimeout(700);await same('','현황판에서');
for(const s of ['한빛케미칼','','한빛케미칼','나래레진']){await p.selectOption('.fbar [data-filter=supplier]',s);await p.waitForTimeout(900);await same(s,s||'모두')}
fin=1;
}).then(()=>{ok(fin,'끝까지 감');console.log(n+'개, 실패 '+bad);process.exit(bad?1:0)});
