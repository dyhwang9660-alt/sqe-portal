const {run}=require('./lib.js');const fs=require('fs');
run('x1 엑셀',async({open,ok})=>{const p=await open('pages/rm_issue_v2.html#/issues');
 // 협력사 15곳으로
 await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('rm-issue-manager-v2'));for(let i=0;i<7;i++){const x=JSON.parse(JSON.stringify(s.issues[i]));x.id='z'+i;x.no='RM-2026-2'+String(i).padStart(2,'0');x.supplier='작은업체'+i;x.history[0].id='zh'+i;x.status=i%2?'완료':'진행중';x.closeDate='2026-11-0'+(i+1);s.issues.push(x)}localStorage.setItem('rm-issue-manager-v2',JSON.stringify(s));const m=JSON.parse(localStorage.getItem('sqe-mat-v1'));m.rows.find(r=>r.id==='r2').itemCode='IC-101B';m.n++;localStorage.setItem('sqe-mat-v1',JSON.stringify(m))});await p.reload();await p.waitForTimeout(900);
 const dl=async(n,f)=>{const d=await p.dl(f);fs.renameSync(d.f,'out/x_'+n+'.xlsx')};
 await p.ck('[data-act=export]');await dl('all',()=>p.locator('[data-act=do-export]').click());await p.waitForTimeout(300);
 await p.go('#/issues/i-i0');await dl('issue',()=>p.locator('.drawer [data-act^=issue-x], .drawer [data-act*=report], .drawer button:has-text("이슈 보고서")').first().click());await p.keyboard.press('Escape');
 const mt=(await p.db()).materials.find(m=>m.name==='PGMEA').id;await p.go('#/material/'+mt);await p.screenshot({path:'out/x_mat.png'});await dl('mat',()=>p.locator('button:has-text("보고서"),[data-act*=report]').first().click());
 fs.writeFileSync('out/db.json',JSON.stringify(await p.db()));
});
