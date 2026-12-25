/* 진짜 포털에서: 저장하지 못한 AUDIT 기록이 전체 백업에 들어가는지, raw data의 '맞추기' 뒤에도 남는지, 왼쪽 아래 글 */
const T=require('./lib.js'),{ok}=T,fs=require('fs');
(async()=>{const b=await T.K.chromium.launch();const W=+(process.argv[2]||1440);const p=await T.start(b,'SQE_portal.html#/app/audit/audits',{vp:{width:W,height:W<800?844:900},t:1900});let f=T.K.frame(p,'audit');const w=t=>p.waitForTimeout(t||400);
await T.fill(f,0);await f.locator('tr[data-audit="a0"]').click();await w(500);await f.selectOption('[data-fst="1"]','개선 중');await w();
let t=await T.toast(f);ok(/저장하지 못했어요/.test(t.t),'실패 알림',t.t);await p.screenshot({path:T.D+`p_${W}_fail.png`});
await f.locator('.drawer [data-act="close-drawer"]').first().click();await w(500);const side=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));ok(W<800||/저장하지 못한 기록이 있어요/.test(side),'포털 왼쪽 아래 글');await p.screenshot({path:T.D+`p_${W}_band.png`});
const an=await f.evaluate(()=>{renderT=null;return document.querySelectorAll('#notice .notice[data-mk="held"]').length});ok(an===1,'AUDIT 화면 위의 띠');
// 띠의 단추 → 전체 백업
const [dl]=await Promise.all([p.waitForEvent('download'),f.locator('#notice [data-act="backup-all"]').click()]);const o=JSON.parse(fs.readFileSync(await dl.path()));await w();
ok(o.sqe==='all'&&o.data.audit.audits.find(a=>a.id==='a0').findings[1].status==='개선 중','전체 백업 파일에 저장하지 못한 기록이 들어 있음',o.data.audit&&o.data.audit.audits.find(a=>a.id==='a0').findings[1].status);
console.log('  포털 알림',await p.evaluate(()=>document.getElementById('toast').textContent));
ok(JSON.parse(await f.evaluate(()=>localStorage.getItem('sqe-audit-v1'))).audits.find(a=>a.id==='a0').findings[1].status==='완료','저장된 것은 아직 그대로');
// raw data의 맞추기 (AUDIT 자료를 저장소에서 바로 고친다)
await f.evaluate(()=>{localStorage.removeItem('zz_fill')});await p.evaluate(()=>location.hash='#/app/mat/data');await w(1800);const m=T.K.frame(p,'mat');
await m.evaluate(()=>{const s=JSON.parse(localStorage.getItem('sqe-audit-v1'));s.suppliers[2].code='딴코드';s.audits[3].topic='저장소에서 고침';localStorage.setItem('sqe-audit-v1',JSON.stringify(s))});await w(900);
const s=await T.db(f);ok(s.audits.find(a=>a.id==='a0').findings[1].status==='개선 중'&&s.audits[3].topic==='저장소에서 고침','다른 화면이 AUDIT 자료를 고쳐도 들고 있던 것과 합쳐 저장됨',[s.audits.find(a=>a.id==='a0').findings[1].status,s.audits[3].topic]);
ok(!/저장하지 못한 기록이 있어요/.test(await p.evaluate(()=>document.body.innerText)),'왼쪽 아래 글이 돌아옴');
ok(!p.errs.length,'화면 오류 없음',p.errs);await b.close();T.end()})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
