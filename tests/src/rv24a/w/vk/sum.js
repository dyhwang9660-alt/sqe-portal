/* 열두 가지의 바른 값만 짧게 본다 */
const X=require('./lib.js'),v=process.argv[2];const has=(p,id,co,pl)=>{const s=X.spot(p)[id];return !!s&&s[0]===co&&(!pl||s[1]===pl)},rows=p=>X.st(p).raw,out=[];const ok=(n,c)=>out.push(n+(c?' 맞음':' 틀림'));
{const p=X.mm([['용제','x','S2','A공장','M5'],['동박','z','S9','B공장']],v);X.audit(p,'M5',['x'],'a');X.kpi(p,'M5','A공장','2026-10','k');X.auditNew(p,'M1','용제','x');const r0=rows(p),un=p.act((d,un)=>p.MAT.asMk(d,d.rows.find(r=>r.chk&&r.supplier==='M1'),'S2',un));X.touch(p,'R1');p.undo(un);ok('1기록',has(p,'audit:a','M5')&&has(p,'kpi:k','M5'));ok('1줄',rows(p)===r0)}
{const p=X.mm([['용제','x','S1','A공장']],v);X.auditNew(p,'M2','용제','x','a');X.mk1(p,'R0','M2');X.mk1(p,'R0','M3');ok('2',has(p,'audit:a','M2'))}
{const p=X.mm([['용제','x','S1','A공장','M1'],['동박','z','S2','A공장','M3']],v);X.auditNew(p,'M1','동박','z','a');X.mk1(p,'R0','M3');ok('3',has(p,'audit:a','M1'))}
{const p=X.mm([['용제','x','S1','B공장']],v);X.auditNew(p,'M1','용제','x');X.kpiNew(p,'M1','A공장',[],{from:'2026-03'});X.mk1(p,'R0','M1');ok('4',/M1~A공장~2026-03/.test(X.st(p).kp))}
for(const f of ['2026-03','']){const p=X.mm([['용제','x','S1','A공장'],['동박','z','S9','B공장']],v);X.kpiNew(p,'M2','A공장',[],{from:f});const un=X.mk1(p,'R0','M2');X.touch(p,'R1');p.undo(un);ok('5되돌리기'+f,X.st(p).kp.includes('M2~A공장~'+f));X.mk1(p,'R0','M2');X.mk1(p,'R0','M3');ok('5이어'+f,X.st(p).kp.includes('M2~A공장~'+f))}
{const p=X.mm([['용제','x','S1','A공장'],['동박','z','S9','A공장','M2']],v);X.setK(p,'M2','A공장',{from:'2026-03'});X.mk1(p,'R0','M1');X.mk1(p,'R0','M2');ok('6',/M2~A공장~2026-03/.test(X.st(p).kp))}
{const p=X.mm([['용제','x','S1','A공장']],v);X.kpi(p,'S1','A공장','2026-10','k');X.mk1(p,'R0','M2');p.act((d,un)=>p.MAT.moveTo(d,d.rows[0],{plant:'C공장'},un));X.mk1(p,'R0','M3');ok('7',has(p,'kpi:k','M3','C공장'))}
{const p=X.mm([['용제','x','S1','A공장'],['용제','x','S1','B공장']],v);X.kpi(p,'S1','A공장','2026-10','kA');X.kpi(p,'S1','B공장','2026-10','kB');X.mk1(p,'R0','M2');p.act((d,un)=>p.MAT.moveTo(d,d.rows.find(r=>r.memo==='R0'),{supplier:'S5'},un));X.mk1(p,'R1','');ok('8',has(p,'kpi:kA','M2')&&has(p,'kpi:kB','S1'))}
for(const oth of [0,1]){const p=X.mm([['용제','x','S1','A공장'],['동박','z','S2','A공장','M2'],['용제','x','S3','B공장','M2']],v);X.kpi(p,'S1','A공장','2026-10','k');X.audit(p,'S1',['x'],'a');X.mk1(p,'R0','M2');const un=X.mk1(p,'R0','M3');if(oth)X.touch(p,'R1');p.undo(un);X.mk1(p,'R0','');ok('10'+(oth?'하나씩':'통째'),has(p,'kpi:k','S1')&&has(p,'audit:a','S1'))}
/* 11: 이어 고칠 때 가운데 회사가 다른 것을 만들어 합쳐진 KPI */
{const p=X.mm([['용제','x','S1','A공장'],['동박','z','S9','A공장','M3']],v);X.kpi(p,'S1','A공장','2026-10','k');X.kpi(p,'M3','A공장','2026-09','k3');X.mk1(p,'R0','M2');X.mk1(p,'R0','M3');X.mk1(p,'R0','');ok('덧:M2→M3(이미 기록 있음)→비움',has(p,'kpi:k','S1')&&has(p,'kpi:k3','M3'))}
/* FIND 2·5·6 그대로인지 */
{const p=X.mm([['용제','x','S1','A공장','M1'],['용제','y','S1','A공장','M1'],['동박','z','S2','A공장','M3']],v);X.audit(p,'M1',['x','y'],'a');X.mk1(p,'R0','M3');X.mk1(p,'R1','M3');ok('F5',has(p,'audit:a','M3')&&!/\*/.test(rows(p)))}
{const p=X.mm([['용제','x','S2','B공장','M2'],['용제','y','S2','A공장','M2']],v);X.audit(p,'M2',['x','y'],'a');const un=X.mk1(p,'R0','M3');X.touch(p,'R1');p.undo(un);ok('F6가',!/\*/.test(rows(p)))}
{const p=X.mm([['용제','x','S1','A공장'],['동박','z','S2','A공장','M2'],['용제','x','S3','A공장','M2']],v);X.kpi(p,'S1','A공장','2026-10','k');X.audit(p,'S1',['x'],'a');X.mk1(p,'R0','M2');X.mk1(p,'R0','');ok('F2',has(p,'kpi:k','S1')&&has(p,'audit:a','S1'))}
console.log(v.padEnd(5),out.filter(x=>/틀림/.test(x)).join(' | ')||'모두 맞음 '+out.length);
