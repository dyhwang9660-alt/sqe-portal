/* 세 화면에서 받을 수 있는 엑셀을 모두 받는다 → { 이름: 파일 } */
const {tab,go,dl}=require('./h.js');
module.exports=async(c,tag)=>{const o={},g=async(p,n,sel,pick)=>{const f=await dl(p,sel,tag+'_'+n,pick);if(f)o[n]=f;else console.log('   못 받음',n);await p.waitForTimeout(200)};
 let p=await tab(c,'pages/rm_issue_v2.html#/issues',900);await g(p,'rm_all','[data-act="export"]','[data-act="do-export"]');
 const ids=await p.evaluate(()=>{const s=JSON.parse(localStorage['rm-issue-manager-v2']),d=MD.read(),n=s.materials.find(m=>s.issues.some(i=>i.materialId===m.id&&MD.makerOf(d.rows,m,i.supplier)!==i.supplier))||s.materials[0];return{m:n.id,i:s.issues.find(i=>i.materialId===n.id).id}}).catch(()=>p.evaluate(()=>{const s=JSON.parse(localStorage['rm-issue-manager-v2']),i=s.issues.find(i=>{const m=s.materials.find(m=>m.id===i.materialId);return m&&/PGMEA|DICY/.test(m.name)})||s.issues[0];return{m:i.materialId,i:i.id}}));
 await go(p,'#/issues/i-'+encodeURIComponent(ids.i),500);await g(p,'rm_issue','[data-act="issue-report"]');await p.keyboard.press('Escape');await p.waitForTimeout(300);
 await go(p,'#/material/'+encodeURIComponent(ids.m),500);if(!await p.locator('[data-act="material-report"]').count()){await go(p,'#/materials/m-'+encodeURIComponent(ids.m),500)}if(await p.locator('[data-act="material-report"]').count())await g(p,'rm_mat','[data-act="material-report"]');else console.log('   원자재 화면을 열지 못함',await p.evaluate(()=>location.hash));await p.close();
 p=await tab(c,'pages/audit.html#/data',900);await g(p,'au_all','[data-act="xls-all"]');await g(p,'au_plan','[data-act="pl-xls"]');
 await go(p,'#/plan/year?y=2026',500);await g(p,'au_year','[data-act="pl-xls"]');
 const s=await p.evaluate(()=>(AU.supLike('아토캠')||AU.st.suppliers[0]).id);await go(p,'#/supplier/'+s,400);await g(p,'au_sup','[data-act="xls-sup"]');
 /* 체크시트는 화면에서 하나 만들어 받는다 */
 await go(p,'#/sheets',400);await p.locator('[data-act="new-sheet"]').first().click();await p.waitForTimeout(400);const sl=p.locator('#modal-root .qp-form select').first();await sl.selectOption(s);await p.fill('#kDate','2026-12-20').catch(()=>{});await p.click('#kMake');await p.waitForTimeout(700);
 await g(p,'au_sheet','[data-act="xls-sheet"]');await g(p,'au_blank','[data-act="xls-sheet-blank"]');
 await go(p,'#/library',400);await g(p,'au_lib','[data-act="xls-lib"]','#kMake');await p.close();
 p=await tab(c,'pages/kpi.html#/score?ym=2026-12&f=all',900);await g(p,'kpi_month','[data-act="xls-month"]','#modal-root .primary');await go(p,'#/reply?ym=2026-12&f=all',500);await g(p,'kpi_form','[data-act="xls-form"]','#modal-root .primary');
 await go(p,'#/score?ym=2020-01&f=all',500);if(await p.locator('[data-act="xls-month"]:visible').count())await g(p,'kpi_empty','[data-act="xls-month"]','#modal-root .primary');await p.close();return o};
