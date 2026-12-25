/* 예전 구성 → 새 차례, 한 칸에 붙인 구성, 미리보기와 실제 목록이 같은지 */
const {L,run,ok,DB,start,go}=require('./l.js'),seed=require('../../u/seed2.js');const D=__dirname+'/../../u/v_';
const O=[['plant'],['name','category'],['supplier','code'],['itemCode','spec'],['contact'],['memo'],['issue'],['audit'],['grade']],C=['plant','category','name','supplier','code','itemCode','spec','contact','memo','state'];
const F=[{key:'c_x',label:'국산화',type:'text',custom:1}];const cols=l=>l.map(k=>({key:k,on:1})),lay=l=>[{t:'sec',id:'s-main',label:'기본'}].concat(l.map(k=>({t:'f',key:k,w:2})));
const CASES={
 base:[{scr:O,columns:cols(C),layout:lay(['category','name','supplier','code','plant'])},'supplier+code name+category plant itemCode+spec contact memo issue audit grade','supplier code name category plant','supplier code name category plant'],
 hideCode:[{scr:O.map(c=>c.filter(k=>k!=='code'))},'supplier name+category plant itemCode+spec contact memo issue audit grade'],
 hideKind:[{scr:O.map(c=>c.filter(k=>k!=='category'))},'supplier+code name plant itemCode+spec contact memo issue audit grade'],
 hideSpec:[{scr:O.map(c=>c.filter(k=>k!=='spec'))},'supplier+code name+category plant itemCode contact memo issue audit grade'],
 hideMemo:[{scr:O.filter(c=>c[0]!=='memo')},'supplier+code name+category plant itemCode+spec contact issue audit grade'],
 custom:[{fields:F,scr:[['plant'],['name','category'],['supplier','code'],['itemCode','spec'],['c_x'],['contact'],['memo']],columns:cols(['plant','category','name','supplier','code','itemCode','c_x','spec']),layout:lay(['category','name','c_x','supplier','code','plant'])},'supplier+code name+category plant itemCode+spec c_x contact memo','supplier code name category plant itemCode c_x spec','supplier code c_x name category plant'],
 customIn:[{fields:F,scr:[['plant'],['name','category'],['supplier','code'],['contact','c_x']]},'supplier+code name+category plant contact+c_x'],
 addState:[{scr:[['plant'],['state'],['name','category'],['supplier','code'],['contact']]},'supplier+code state name+category plant contact'],
 mine:[{scr:[['name'],['plant'],['supplier']],columns:cols(['name','plant','supplier'])},'name plant supplier','name plant supplier']
};
const cfgOf=p=>p.evaluate(()=>{const c=MD.read().cfg,d=MD.read();MAT.fixCfg(d);const x=d.cfg;return{scr:x.scr.map(c=>c.join('+')).join(' '),col:x.columns.map(c=>c.key).join(' '),lay:x.layout.filter(l=>l.t!=='sec').map(l=>l.key).join(' ')}});
const put=(p,c)=>p.evaluate(c=>{const k='sqe-mat-v1',d=JSON.parse(localStorage[k]);d.cfg=c;localStorage[k]=JSON.stringify(d)},c);
/* 2차: 제조사(maker)가 공급사 바로 뒤 칸으로 들어간다 */const MK=s=>s&&s.replace(/(^| )(supplier(\+code)?)(?= |$)/,'$1$2 maker');for(const n of Object.keys(CASES))if(n!=='mine')CASES[n]=CASES[n].map((x,i)=>i?MK(x):x);
run({
async old(b){const p=await start(b,'#/list',{seed});for(const [n,x] of Object.entries(CASES)){await put(p,x[0]);await p.reload();await p.waitForTimeout(350);const c=await cfgOf(p);ok(c.scr===x[1]||c.scr.startsWith(x[1]),n+' 목록: '+c.scr);if(x[2])ok(c.col.startsWith(x[2]),n+' 엑셀: '+c.col);if(x[3])ok(c.lay.startsWith(x[3]),n+' 창: '+c.lay);
const th=(await p.$$eval('table.raw th button',l=>l.map(e=>e.dataset.by).join(' ')));ok(th.split(' ')[0]===x[1].split(/[ +]/)[0],n+' 화면 첫 칸 '+th.split(' ')[0]);await go(p,'#/config',300);await go(p,'#/list',300);ok((await cfgOf(p)).scr===c.scr,n+' 다시 열어도 그대로')}},
/* 업체와 원자재명을 한 칸에 */
async join(b){for(const [n,scr] of Object.entries({supname:[['supplier','name'],['plant'],['itemCode','spec']],namesup:[['name','supplier'],['plant'],['itemCode']],plantsup:[['supplier','plant'],['name','category'],['itemCode']]})){const p=await start(b,'#/list',{seed,vp:{width:1440,height:900}});await put(p,{v:2,scr});await p.reload();await p.waitForTimeout(600);await p.screenshot({path:D+'j_'+n+'.png'});
const real=await p.$$eval('tr[data-row]',l=>l.slice(0,8).map(r=>[...r.cells].slice(1).map(c=>c.innerText.replace(/\s+/g,' ').trim()).join('|')));await go(p,'#/config',400);await p.locator('.v-cfg .tabs a',{hasText:'목록'}).first().click();await p.waitForTimeout(400);const pre=await p.$$eval('.v-cfg table tbody tr',l=>l.slice(0,8).map(r=>[...r.cells].filter((c,i)=>!/^제조사/.test(c.closest('table').tHead.rows[0].cells[i].innerText.trim())/* 제조사를 적은 줄이 없으면 목록에는 안 나온다 */).map(c=>c.innerText.replace(/\s+/g,' ').trim()).join('|')));ok(JSON.stringify(real)===JSON.stringify(pre.map(x=>x.replace(/^\|/,''))),n+' 미리보기 = 실제 목록');if(JSON.stringify(real)!==JSON.stringify(pre))console.log('   실제',real.slice(0,3),'\n   미리',pre.slice(0,3));
if(n==='supname'){const t=await p.evaluate(()=>{location.hash='#/list'});await p.waitForTimeout(500);const r=await p.locator('tr[data-row]',{hasText:'2116'}).locator('td').nth(1);ok(await r.locator('.s2.m .tg').count()===1,'거래 종료는 원자재명 옆');const s=await p.$$eval('.s2.m b',l=>[...new Set(l.map(e=>getComputedStyle(e).fontSize))]);ok(s.length===1,'원자재명 크기가 같음 '+s)}}}
});
