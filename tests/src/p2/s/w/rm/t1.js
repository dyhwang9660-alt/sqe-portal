// 예전 자료를 열어 이슈·원자재·이력이 그대로인지, 이전 판과 화면 글자가 같은지
// 일부러 바꾼 글(2026-12-24)만 새 말로 고쳐 견준다: 날짜 모양, '진행 중', '엑셀 받기', '~로 바꾸기', '조건 더' 자리
const norm=t=>t.replace(/\(협력사 미지정\)/g,'공급사 미지정').replace(/협력사(?! 자진통보)/g,'공급사').replace(/(?:(\d{4})\.)?(\d\d)\.(\d\d) \([일월화수목금토]\)/g,(m,y,a,b)=>(y||'2026')+'.'+a+'.'+b).replace(/완료\(으\)로 변경/g,'완료로 바꾸기').replace(/진행중\(으\)로 변경/g,'진행 중으로 바꾸기').replace(/완료\(으\)로 바꿈/g,'완료로 바꿈').replace(/진행중\(으\)로 바꿈/g,'진행 중으로 바꿈')
 .replace(/엑셀 이슈 등록/g,'엑셀 받기 이슈 등록').replace(/(이번 달 신규 \d+ 전체 \d+ )진행중/g,'$1진행 중').replace('진행중·완료로','진행 중·완료로').replace('등록일 조건 더','조건 더 등록일').replace('이슈를 등록하면 원자재가 자동으로 만들어져요. 미리 등록해 둘 수도 있어요.','원자재 raw data에 등록하거나 이슈를 등록하면 여기에 모여요.');
/* 화면 글은 낱말로 견준다. 그 뒤로 일부러 더하거나 뺀 말만 적어 둔다: 백업 안내, 납품 표와 제조사 열, 원자재 목록의 상태 분포, 구성의 묶음 이름, 줄어든 셈(열 13개, 거른 목록의 전체 10건) */
const NEW=new Set('백업을 받은 적이 없어요. 자료도 받기 납품 raw data에서 고치기 공급사 공장 품목코드 A공장, A공장 B공장 C공장 - 메모 적기 제조사 공급사와 같음 Z 현황원자재 6종'.split(' ')),OLD=new Set('파일을 저장하지 않았어요. 데이터도 파일 상태 분포 기본 정보 내용과 기타 발생'.split(' ')),ONE={'#/issues/q-d8':'10','#/config/excel':'13'};
const words=t=>t.replace(/\b26\.(?=\d\d\.\d\d)/g,'').split(' ');
const L=require('./lib.js');(async()=>{const b=await L.chromium.launch();const cx=await L.ctx(b),bx=await L.ctx(b,{base:1});
const S={'rm-issue-manager-v2':L.S.rm()},before=JSON.parse(JSON.stringify(L.S.rm()));
const n=await cx.page('pages/rm_issue_v2.html#/issues',S),o=await bx.page('pages/rm_issue_v2.html#/issues',S);
let s=await n.st(),os=await o.st();const nb=await o.evaluate(()=>1);
L.ok(JSON.stringify(s.issues)===JSON.stringify(before.issues)||(()=>{for(const i of before.issues){const j=s.issues.find(x=>x.id===i.id);if(JSON.stringify(i)!==JSON.stringify(j))console.log(JSON.stringify(i).slice(0,300),'\n',JSON.stringify(j).slice(0,300))}return false})(),'이슈 '+before.issues.length+'건 그대로');
for(const m of before.materials){const x=s.materials.find(y=>y.id===m.id);L.ok(x&&x.name===m.name&&x.category===m.category&&(x.memo||'')===(m.memo||'')&&m.suppliers.every(q=>x.suppliers.some(w=>w.name===q.name&&(w.code||'')===(q.code||'')))&&x.suppliers.length===m.suppliers.length,'원자재 '+m.name)}
L.ok(s.materials.length===before.materials.length,'원자재 수 '+s.materials.length);L.ok(!!s.md&&s.md.id,'md 저장됨 '+JSON.stringify(s.md));const raw=await n.raw();console.log('raw 줄',raw.rows.length,raw.rows.map(r=>[r.category,r.name,r.supplier,r.plant,r.itemCode,r.chk].join('|')).join('\n   '));
const txt=async p=>p.evaluate(()=>document.querySelector('.app').innerText.replace(/\s+/g,' ').trim());
for(const h of ['#/issues','#/materials','#/dashboard','#/material/m0','#/material/m1','#/issues/q-d8','#/issues/st-완료','#/config/list','#/config/excel','#/config/dash']){await n.go(h);await o.go(h);const A=words(await txt(n)),C=words(norm(await txt(o))),x=A.filter(w=>!C.includes(w)&&!NEW.has(w)),y=C.filter(w=>!A.includes(w)&&!OLD.has(w)&&ONE[h]!==w);L.ok(A.length>40&&!x.length&&!y.length,'글자 같음 '+h+(x.length||y.length?' 새: '+x.join(' ')+' 옛: '+y.join(' '):''))}
for(const p of [n,o]){await p.go('#/issues/all');await p.evaluate(()=>{const g=document.querySelector('[data-act="gtoggle"][data-g="done"],[data-g="done"]');if(g)g.click()});await p.waitForTimeout(500)}for(const id of before.issues.map(i=>i.id)){const d=[];for(const p of [n,o]){await p.evaluate(id=>document.querySelector('tr[data-id="'+id+'"]').click(),id);await p.waitForTimeout(120);d.push(await p.evaluate(()=>document.querySelector('.drawer').innerText));await p.keyboard.press('Escape');await p.waitForTimeout(220)}if(d[0].replace(/\s+/g,' ')!==norm(d[1].replace(/\s+/g,' ')))L.ok(false,'이슈 창 '+id+'\n'+d.join('\n'))}L.ok(true,'이슈 창 글자 비교 끝');
// 다시 열어도 그대로
await n.reload();await n.waitForTimeout(500);const s2=await n.st();L.ok(JSON.stringify(s2)===JSON.stringify(s),'다시 열어도 자료 그대로');L.ok(JSON.stringify(await n.raw())===JSON.stringify(raw),'raw도 그대로');
await b.close();L.end()})();
