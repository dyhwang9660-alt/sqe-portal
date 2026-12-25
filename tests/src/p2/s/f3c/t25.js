/* 25: 예전 판의 구성 편집에서 '제조사' 항목을 직접 만들어 둔 자료를 새 판에서 열면 새 칸은 '제조 회사'라 이름이 겹치지 않는다 */
const {ctx,tab,go,ok,seed1,pick,ce,cfgHeads,dl,sheets,oxv,get,run}=require('./h.js');
const PG={rm:['rm_issue_v2','#/config/list',['list','excel']],audit:['audit','#/config/list',['list','excel']],kpi:['kpi','#/config/list',['list','reply','excel']]};
const mk=()=>{const d=MD.read(),r=d.rows.find(r=>r.name==='PGMEA');MD.setMaker(d,r,'대핸정밀');MD.write(d);return r.supplier};
const n=(l,w)=>l.filter(x=>x===w).length;
run("'제조사' 항목을 만들어 둔 구성",async b=>{const files=[];
 for(const [nm,own] of [['직접 만든 제조사',['new','제조사']],['띄어 쓴 이름',['new','제조 사']],['만들지 않음',null],['공급사 이름을 제조사로 고침','ren']]){
  const c=await ctx(b,{root:'prev'});let p=await tab(c,'pages/materials.html',500);await p.evaluate(()=>localStorage.clear());await p.evaluate(seed1);await p.close();
  for(const k in PG){p=await tab(c,'pages/'+PG[k][0]+'.html'+PG[k][1],800);const key={rm:'supplier',audit:'supplierId',kpi:'name'}[k];
   if(own==='ren'){await ce(p,[['name',key,'제조사']])}else if(own)await ce(p,[own]);
   await p.waitForTimeout(150);if(k==='rm'&&own&&own!=='ren')await p.evaluate(()=>{const s=JSON.parse(localStorage['rm-issue-manager-v2']),f=s.fields.find(f=>f.custom);s.issues[0][f.key]='직접 적은 값';localStorage['rm-issue-manager-v2']=JSON.stringify(s)});await p.close()}
  c.ver=pick('now');p=await tab(c,'pages/materials.html#/list',900);const sup=await p.evaluate(mk);await p.close();
  for(const k in PG){for(const z of ['처음','다시']){p=await tab(c,'pages/'+PG[k][0]+'.html'+PG[k][1],900);const h=await cfgHeads(p,PG[k][2]);
    const base='제조사',o=own==='ren'?(k==='rm'?[1,1]:[1,0]):own?[own[1]==='제조사'?1:0,1]:[1,0];
    for(const t of PG[k][2]){if(t==='reply'&&own&&own!=='ren'){ok(n(h[t],'제조사')<=1&&n(h[t],'제조 회사')===1,nm+' '+k+' '+t+' '+z,h[t]);continue}
     ok(n(h[t],base)===o[0]&&n(h[t],'제조 회사')===o[1],nm+' '+k+' '+t+' '+z+': 제조사 '+o[0]+', 제조 회사 '+o[1],h[t])}
    if(z==='다시'&&own){/* 실제 목록과 엑셀 */
     const S={rm:['#/issues','[data-act="export"]','table.list','이슈 목록','[data-act="do-export"]'],audit:['#/audits?all=1','[data-act="xls-filter"]','#view table.list','AUDIT 이력',null],kpi:['#/score?ym=2026-12&f=all','[data-act="xls-month"]','#view table',null,null]}[k];
     await go(p,S[0],500);const th=await p.evaluate(s=>[...document.querySelector(s).querySelectorAll('thead th')].flatMap(e=>e.innerText.split(/\s*·\s*|\n/)).map(x=>x.replace(/[↑↓]/g,'').trim()).filter(Boolean),S[2]);
     ok(new Set(th.filter(x=>/제조/.test(x))).size===th.filter(x=>/제조/.test(x)).length,nm+' '+k+' 실제 목록의 머리글에 같은 이름이 없음',th);
     const f=await dl(p,S[1],'t25_'+k+(own==='ren'?'_ren':own[1]==='제조사'?'':'_sp'),S[4]);files.push(f);const sh=sheets(f);for(const s in sh){const r=sh[s][3].filter(Boolean);if(k==='rm'&&s==='요약')continue;ok(new Set(r).size===r.length||/등급평가표/.test(s)&&new Set(r.filter(x=>/제조/.test(x))).size===r.filter(x=>/제조/.test(x)).length,nm+' '+k+' 엑셀 '+s+' 머리글이 겹치지 않음',r)}
     if(k==='rm'&&own!=='ren'){const s=sh['이슈 목록'],i=s[3].indexOf(own[1]),j=s[3].indexOf('제조 회사');ok(s.some(r=>r[i]==='직접 적은 값')&&s.some(r=>r[j]==='대핸정밀'),'직접 적은 값은 만든 항목에, raw data의 제조사는 제조 회사에')}
    }
    await p.close()}}
  await c.close();
 }
 const x=oxv(files);ok(!/오류 [1-9]|error/i.test(x)&&x.trim(),'엑셀 규격',x.slice(-900));console.log(x.trim().split('\n').slice(-3).join('\n'));
});
