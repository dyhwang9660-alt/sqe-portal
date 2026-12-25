const {start,run,DB,ok,toast,undo,rows,show,open,save,pl,F,yes,md,iss,kpi,mod,S}=require('./c.js');const {trip,P}=require('./a3.js');
const one=r=>/한빛.*(PGMEA|Thinner|NMP)|라온/.test(r);
run({
/* 한 줄을 복사해 위에 붙이고, 위 줄의 공장을 C로 */
async copyAbove(b){const p=await S(b);const x=await trip(p,"const i=T.findIndex(x=>x['공급사']==='한빛케미칼'&&x['원자재명']==='PGMEA');const c=Object.assign({},T[i],{'공장':'C공장'});const o=T.slice();o.splice(i,0,c);return o",{save:1});P(x,r=>/한빛.*PGMEA/.test(r));console.log('  이슈',await iss(p));ok(/i1 한빛케미칼\/PGMEA\/A공장/.test(await iss(p)),'A공장 이슈는 A공장에')},
async copyBelow(b){const p=await S(b);const x=await trip(p,"const i=T.findIndex(x=>x['공급사']==='한빛케미칼'&&x['원자재명']==='PGMEA');const c=Object.assign({},T[i],{'공장':'C공장'});const o=T.slice();o.splice(i+1,0,c);return o",{save:1});P(x,r=>/한빛.*PGMEA/.test(r));console.log('  이슈',await iss(p));ok(/i1 한빛케미칼\/PGMEA\/A공장/.test(await iss(p)),'A공장 이슈는 A공장에')},
/* 복사해 다른 업체로 (위) */
async copySupAbove(b){const p=await S(b);const x=await trip(p,"const i=T.findIndex(x=>x['공급사']==='한빛케미칼'&&x['원자재명']==='PGMEA');const c=Object.assign({},T[i],{'공급사':'신규업체','공급사코드':''});const o=T.slice();o.splice(i,0,c);return o",{save:1});P(x,r=>/PGMEA/.test(r));console.log('  이슈',await iss(p));ok(/i1 한빛케미칼/.test(await iss(p)),'이슈는 한빛케미칼에')},
/* 공장마다 다른 값으로 나뉜 줄을 하나로: B줄 지우고 A줄에 'A공장, B공장' */
async joinRows(b){const p=await S(b);const x=await trip(p,"return T.filter(x=>!(x['원자재명']==='Thinner EL-7'&&x['공장']==='B공장')).map(x=>x['원자재명']==='Thinner EL-7'&&x['공장']==='A공장'?Object.assign({},x,{'공장':'A공장, B공장'}):x)");P(x,r=>/Thinner/.test(r));ok(x.rows.filter(r=>/Thinner/.test(r)).length===3&&x.rows.filter(r=>/Thinner.*(A|B)공장/.test(r)).every(r=>/IC-103\|/.test(r)),'두 공장 값이 같아짐')},
/* 공장 앞의 것을 빼고 새 공장을 더함 */
async dropAdd(b){const p=await S(b);const x=await trip(p,"return T.map(x=>x['공급사']==='한빛케미칼'&&x['원자재명']==='PGMEA'?Object.assign({},x,{'공장':'B공장, C공장'}):x)",{save:1});P(x,r=>/한빛.*PGMEA/.test(r));console.log('  이슈',await iss(p))},
/* 공장 하나 빼고 업체 이름을 모두 바꿈 */
async dropRename(b){const p=await S(b);const x=await trip(p,"return T.map(x=>x['공급사']==='한빛케미칼'?Object.assign({},x,{'공급사':'한빛머티','제조사':'한빛머티'},x['원자재명']==='PGMEA'?{'공장':'A공장'}:{}):x)",{save:1});P(x,r=>/한빛/.test(r));console.log('  이슈',await iss(p),'\n  AUDIT',(await DB(p,'au')).suppliers.map(s=>s.id+s.name).join())},
/* 공장 칸을 지움 + 규격 고침 */
async clearPlant(b){const p=await S(b);const x=await trip(p,"return T.map(x=>x['공급사']==='한빛케미칼'&&x['원자재명']==='PGMEA'?Object.assign({},x,{'공장':'','규격':'새 규격'}):x)");P(x,r=>/한빛.*PGMEA/.test(r));ok(x.rows.filter(r=>/한빛.*PGMEA/.test(r)).every(r=>/새 규격/.test(r)),'규격이 두 공장에')},
/* 줄을 거꾸로 */
async rev(b){const p=await S(b);const x=await trip(p,"return T.slice().reverse()");ok(x.n.upd===0&&x.n.new===0&&x.n.bad===0,'줄 순서를 뒤집어도 같은 줄 '+JSON.stringify(x.n))},
/* 받은 뒤 한 공장이 지워짐, 그대로 넣기 */
async goneAfter(b){const p=await S(b);const x=await trip(p,"const d=MD.read();d.rows=d.rows.filter(r=>r.id!=='r10');return T");P(x,r=>/라온/.test(r))}
});
