/* 연결1: 조건을 걸어 두고 엑셀 받기 */
const K=require('./k.js'),{ok}=K,fs=require('fs'),cp=require('child_process');const files=[];
K.go(async cx=>{await cx.seed(K.seedx);
 const p=await cx.open('host?%23/score',1300);let f=p.K();const all=[...new Set((await p.DB('kpi')).vendors.map(v=>v.name))];console.log('     업체',all.length,all.join('|'));
 const H=async h=>{await f.evaluate(h=>location.hash=h,h);await p.waitForTimeout(500)};
 const rows=()=>f.evaluate(()=>[...new Set([...document.querySelectorAll('#view tr[data-row] .nm button')].map(e=>e.textContent))]);
 const leak=(n,l)=>{const o=cp.execFileSync('python3',['-I',K.D+'/leak.py',n,l.join('|'),all.join('|')]).toString();return o};
 const dl=async(sel,pick,n)=>{const w=p.waitForEvent('download',{timeout:12000}).catch(()=>0);await f.click(sel);await p.waitForTimeout(350);const m=await f.evaluate(()=>{const m=document.querySelector('#modal-root .modal');return m?m.innerText.replace(/\s+/g,' '):''});if(m){if(pick)await f.click('#modal-root input[value='+pick+']');await f.click('#ok')}const d=await w;if(!d)return {m,name:''};const g=K.D+'/x_'+n+'.xlsx';await d.saveAs(g);files.push(g);return {m,name:d.suggestedFilename(),g}};
 const X='[data-act=xls-month]';
 /* 조건이 없으면 바로 */
 await H('#/score?ym=2026-12&f=all');let r=await dl(X,'','all');ok(!r.m&&r.name==='협력사KPI_2026-12_전체.xlsx','조건이 없으면 묻지 않고 바로',r);const allN=fs.statSync(r.g).size;
 /* 홈에서 온 원자재 조건 */
 await H('#/score?ym=2026-12&f=all&mat=PGMEA');let l=await rows();console.log('     화면:',l.join(' '));r=await dl(X,'','pgmea');console.log('     창:',r.m,'|',r.name);let o=leak(r.g,l);
 console.log(o.trim().split('\n').map(x=>'       '+x).join('\n'));ok(/거른 제조사만/.test(r.m)&&/이 달 전체/.test(r.m),'고르게 함');ok(/PGMEA/.test(r.name),'파일 이름에 조건',r.name);
 ok(r.g&&(/CLEAN/.test(o)||(o.match(/LEAK (.*)/)||[])[1].match(/'([^']+)'/g).filter((x,i)=>i%2===0).every(n=>n.includes('끝난소재'))),'다른 업체 이름이 없음 (지난 달 추이의 끝난 PGMEA 업체는 괜찮음)');
 await H('#/score?ym=2026-12&f=b&mat=PGMEA');r=await dl(X,'all','pgmea_all');ok(r.name==='협력사KPI_2026-12_전체.xlsx'&&Math.abs(fs.statSync(r.g).size-allN)<200,'이 달 전체를 고르면 예전 그대로',[r.name,fs.statSync(r.g).size,allN]);
 /* 종류 조건 */
 await H('#/score?ym=2026-12&f=all');const cat=async v=>{await f.selectOption('#fcat',v);await p.waitForTimeout(350)};await cat('동박(Copper Foil)');l=await rows();console.log('     화면:',l.join(' '));r=await dl(X,'','dongbak');console.log('     창:',r.m,'|',r.name);o=leak(r.g,l);console.log(o.trim().split('\n').map(x=>'       '+x).join('\n'));ok(/CLEAN/.test(o)&&l.length===1,'동박: 라온포일만');
 /* 공장까지 */
 await f.evaluate(()=>[...document.querySelectorAll('#pp button')].find(b=>b.textContent==='A공장').click());await p.waitForTimeout(300);r=await dl(X,'','dongbak_a');ok(/A공장/.test(r.name)&&/동박/.test(r.name),'공장 조건과 함께',r.name);
 await f.evaluate(()=>document.querySelector('#pp button').click());await p.waitForTimeout(200);
 /* 월별 추이 */
 await H('#/trend');await cat('용제');await f.evaluate(()=>document.querySelector('[data-f="trend:all"]').click());await p.waitForTimeout(300);l=await rows();console.log('     추이 화면:',l.join(' '));r=await dl(X,'','trend_solv');console.log('     창:',r.m,'|',r.name);o=leak(r.g,l);console.log(o.trim().split('\n').map(x=>'       '+x).join('\n'));ok(/CLEAN/.test(o),'월별 추이: 용제 업체만');
},{});
process.on('exit',()=>{const o=cp.spawnSync('dotnet',[K.S+'/oxv/bin/Release/net8.0/oxv.dll',...files]);console.log(o.stdout.toString()+o.stderr.toString());if(o.status)process.exitCode=1});
