const X=require('./h.js'),fs=require('fs'),cp=require('child_process'),D=__dirname+'/_xl';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D);
X.run(async(b,ok)=>{const files=[];for(const [n,seed] of [['s1',undefined],['s2',X.seed2]]){const p=await X.solo(b,'#/list',Object.assign({ctx:{acceptDownloads:true}},seed?{seed}:{}));
 const dl=async(name,act)=>{const w=p.waitForEvent('download',{timeout:20000});await act();const d=await w,f=D+'/'+n+'_'+name+'.xlsx';await d.saveAs(f);files.push(f);await X.t(p,300);return f};
 const pickx=async v=>{await p.click('[data-act="xls"]');await X.t(p,400);if(v==='all'&&n==='s2')await p.screenshot({path:'_e1.png'});await p.evaluate(v=>document.querySelector('.modal [name=xw][value="'+v+'"]').click(),v);await p.click('.modal #ok')};
 const f=await dl('all',()=>pickx('all'));await dl('form',()=>pickx('form'));
 if(n==='s2'){await p.evaluate(()=>{location.hash='#/list?maker='+encodeURIComponent('아토캠')});await X.t(p,600);await dl('flt',()=>pickx('now'))}
 /* 받은 것을 그대로 다시 등록하면 모두 같은 줄 */
 await p.evaluate(()=>{location.hash='#/import'});await X.t(p,500);const i=await p.$('.modal input[type=file],input[type=file]');await i.setInputFiles(f);await X.t(p,1500);const m=await X.modal(p);console.log(n,m.slice(0,420));ok(/새 줄 \/ 0/.test(m)&&/바뀌는 줄 \/ 0/.test(m)&&/문제 있는 줄 \/ 0/.test(m),n+' 받은 파일을 다시 넣으면 모두 같은 줄');
 ok(!p.errs.length,'오류 없음',p.errs);await p.close()}
 const v=cp.spawnSync('dotnet',[__dirname+'/../../oxv/bin/Release/net8.0/oxv.dll',...files]);console.log(v.stdout.toString()+v.stderr);ok(v.status===0,'규격 검사')});
