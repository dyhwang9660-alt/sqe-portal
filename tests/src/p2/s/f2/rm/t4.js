/* 엑셀: 전체 · 거른 것 · 이슈 보고서 · 이력 보고서 */
const {run,xl,read}=require('./lib.js'),L=require('./lib.js');const W=+process.argv[2]||2;L.pre='d'+W+'_';
run('t4 자료'+W,W,async({rm,go,ok,same,get})=>{const p=await rm();const iss=await p.evaluate(()=>{const s=__RM.state();return s.issues.map(i=>({no:i.no,s:i.supplier,k:RM.makerName(s,i),m:RM.makerAt(RM.materialOf(s,i),i.supplier).maker,mn:RM.materialOf(s,i).name,h:i.history.length}))});
 const exp=async()=>{await p.click('[data-act="export"]');await p.waitForTimeout(150);return xl(p,()=>p.click('[data-act="do-export"]'))};
 const cut=(l,t)=>{const i=l.findIndex(r=>r&&r[0]===t||r&&String(r[0]).startsWith(t));if(i<0)return null;const o=[];for(let j=i+2;l[j]&&l[j][0]!=='합계';j++)o.push([l[j][0],l[j][4]]);return {h:l[i+1][0],r:o}};
 let f=await exp(),x=await read(f);same(Object.keys(x),['요약','이슈 목록','진행 이력'],'시트');
 const L0=x['이슈 목록'],H=L0[3],a=H.indexOf('공급사'),k=H.indexOf('제조사');ok(a>0&&k===a+1&&H[k+1]==='품목코드'&&!H.includes('협력사'),'목록 머리',H);
 ok(iss.every(i=>L0.some(r=>r&&r[0]===i.no&&r[a]===i.s&&r[k]===i.k)),'목록의 제조사 칸 = 만드는 회사');
 const h=x['진행 이력'];same(h[3],['원자재 종류','원자재명','공급사','제조사','No.','구분','일자','진행 내용','상태 변경','작성자','현재 상태'],'이력 머리');ok(h.slice(4).every(r=>iss.some(i=>i.no===r[4]&&i.s===r[2]&&i.k===r[3]))&&h.slice(4).every(r=>/^\d{4}-/.test(r[6])),'이력 줄',h[4]);
 const s=x['요약'],sup=cut(s,'공급사별 현황'),mk=cut(s,'제조사별 현황');const cnt=key=>{const o={};iss.forEach(i=>o[i[key]]=(o[i[key]]||0)+1);return o};
 ok(sup.h==='공급사'&&sup.r.every(r=>cnt('s')[r[0]]===r[1])&&sup.r.length===Object.keys(cnt('s')).length,'공급사별 표',sup);if(W===2)ok(mk&&mk.h==='제조사'&&mk.r.every(r=>cnt('k')[r[0]]===r[1])&&mk.r.length===Object.keys(cnt('k')).length,'제조사별 표',mk);else ok(!mk,'제조사별 표 없음');
 const word=o=>JSON.stringify(o).replace(/협력사에 통보/g,'');ok(!/협력사|업체/.test(word(x)),'낱말',word(x).match(/.{10}(협력사|업체).{10}/));
 // 거른 것: 상관없는 회사 이름이 없어야 한다
 if(W===2){await go(p,'#/issues/f?maker='+encodeURIComponent('아토캠'));f=await exp();ok(/_필터_제조사_아토캠\.xlsx$/.test(f),'파일 이름',f);x=await read(f);const on=iss.filter(i=>i.k==='아토캠');ok(/필터 제조사 아토캠/.test(x['요약'][1][0]),'설명',x['요약'][1][0]);const all=[...new Set(iss.flatMap(i=>[i.s,i.k]))].filter(n=>!on.some(i=>i.s===n||i.k===n));const raw=JSON.stringify(x);ok(all.length>2&&all.every(n=>!raw.includes(n)),'다른 회사 없음',all.filter(n=>raw.includes(n)));ok(x['이슈 목록'].length===4+on.length,'건수')}
 // 이슈 보고서
 const it=iss.find(i=>W===2?i.s==='세진정밀':i.s==='세진정밀');const id=await p.evaluate(n=>__RM.state().issues.find(i=>i.no===n).id,it.no);await go(p,'#/issues/i-'+id,400);f=await xl(p,()=>p.click('[data-act="issue-report"]'));x=Object.values(await read(f))[0];const row=x[3];same([row[4],row[5],row[6],row[7]],['공급사','세진정밀','제조사',it.k],'이슈 보고서 첫 줄');ok(!/협력사|업체/.test(word(x)),'이슈 보고서 낱말');
 await p.click('[data-act="drawer-close"]');
 // 이력 보고서
 const mid=await p.evaluate(()=>__RM.state().materials.find(m=>m.name==='PGMEA').id);await go(p,'#/material/'+mid,400);f=await xl(p,()=>p.click('[data-act="material-report"]'));x=Object.values(await read(f))[0];ok(x[4][0]==='공급사'&&x[4][1]===(W===2?'한빛케미칼 (IC-101), 세진정밀 (IC-101S, 제조사 한빛케미칼)':'한빛케미칼 (IC-101), 세진정밀 (IC-101S)'),'이력 보고서 공급사',x[4]);ok(x.some(r=>r&&/^세진정밀   IC-101S/.test(r[0])&&/제조사 한빛케미칼/.test(r[0])===(W===2)),'묶음 머리글',x.map(r=>r&&r[0]).filter(r=>/세진/.test(r)));
 // 엑셀에서 제조사를 끄면 요약·이력에도 없다
 if(W===2){await go(p,'#/config/excel',400);await p.click('[data-ce="tg:excel:_maker"]');await p.waitForTimeout(200);await go(p,'#/issues/all',300);L.pre='d2off_';f=await exp();x=await read(f);ok(!/제조사/.test(JSON.stringify(x)),'끄면 어디에도 없음',JSON.stringify(x).match(/.{60}제조사.{30}/));same(x['진행 이력'][3],['원자재 종류','원자재명','공급사','No.','구분','일자','진행 내용','상태 변경','작성자','현재 상태'],'이력 머리 예전대로')}
});
