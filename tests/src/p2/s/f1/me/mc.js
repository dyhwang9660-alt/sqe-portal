/* AI로 상태를 바꿀 때 완료일: 완료→진행 중이면 비고, 다시 완료하면 새 날짜 */
const fs=require('fs'),src=fs.readFileSync(__dirname+'/../kpi/mcp1.js','utf8');const head=src.slice(0,src.indexOf('const rows=[]'));
eval(head.replace("const fs=require('fs'),path","const path").replace(/const (F|ok|start|up)=/g,'var $1=').replace("let bad=0,n=0;","var bad=0,n=0;").replace(',snap=',';var snap=').replace('const path=','var path=')
+`;(async()=>{const a=start('@WORK@/p2/repo/mcp/sqe_mcp.js',18793);try{await up(a);const st=JSON.parse(JSON.stringify(snap.issue));const done=st.issues.find(i=>i.status==='완료'&&i.closeDate),open=st.issues.find(i=>i.status!=='완료');open.closeDate='2026-01-05';
await a.portal('push',{done:{rm:0,audit:0},rm:st,audit:snap.audit});const ops=async()=>JSON.parse(fs.readFileSync(a.D+'/portal.json','utf8')).ops||[];
const last=async()=>{await new Promise(r=>setTimeout(r,700));const l=(await ops()).filter(o=>o.coll==='issues');return l[l.length-1]&&l[l.length-1].set};
let r=await a.call('update_issue',{no:done.no,status:'진행중'});let s=await last();ok(s&&s.closeDate==='','되돌리면 완료일 비움 '+JSON.stringify(s)+' '+(r.err||''));
r=await a.call('add_issue_progress',{no:done.no,text:'다시 끝',status:'완료',date:'2026-12-20'});s=await last();ok(s&&s.closeDate==='2026-12-20','다시 완료하면 적은 날 '+JSON.stringify(s)+' '+(r.err||''));
r=await a.call('add_issue_progress',{no:done.no,text:'또 열림',status:'진행중'});s=await last();ok(s&&s.closeDate==='','이력으로 되돌려도 비움 '+JSON.stringify(s));
r=await a.call('update_issue',{no:open.no,status:'완료'});s=await last();ok(s&&s.closeDate&&s.closeDate!=='2026-01-05','옛 완료일이 다시 나오지 않음 '+JSON.stringify(s)+' '+(r.err||''));
r=await a.call('add_issue_progress',{no:open.no,text:'글만'});s=await last();ok(s&&!('closeDate' in s),'글만 더하면 그대로 '+JSON.stringify(s));
}catch(e){bad++;console.log('FAIL 시험 오류',e.stack)}a.c.kill();console.log(n+'개, 실패 '+bad)})()`);
