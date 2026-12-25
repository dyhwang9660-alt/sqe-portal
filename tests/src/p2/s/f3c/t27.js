/* 21·27: 구성에서 바꾼 공급사·제조사 이름이 엑셀의 모든 시트에 나온다. 시트 이름은 그대로 */
const {ctx,tab,ok,seed2,ce,sheets,oxv,run}=require('./h.js'),all=require('./xall.js');
const NM=['협력업체','생산처'];
run('바꾼 이름과 엑셀',async b=>{const c=await ctx(b),p=await tab(c,'pages/materials.html',500);await p.evaluate(()=>localStorage.clear());await p.evaluate(seed2);await p.close();
 for(const [u,ops] of [['rm_issue_v2',[['name','supplier',NM[0]],['name','_maker',NM[1]]]],['audit',[['name','supplierId',NM[1]],['name','theirs',NM[1]+' 참석자']]],['kpi',[['name','name',NM[1]],['name','sup',NM[0]]]]]){const q=await tab(c,'pages/'+u+'.html#/config/excel',900);await ce(q,ops);await q.waitForTimeout(200);await q.close()}
 const F=await all(c,'t27'),left={},names=new Set(),head={};let n=0;
 /* 사람이 적은 내용(이슈 내역 등)이 아니라 엑셀이 만들어 넣은 글: '공급사'·'제조사'로 시작하거나 끝나는 짧은 칸, 제목·부제 */
 for(const k in F){const S=sheets(F[k]);for(const s in S){names.add(s);S[s].forEach((r,i)=>r.forEach((v,j)=>{if(!v)return;n++;if(NM.some(x=>v.includes(x)))(head[k+'/'+s]=head[k+'/'+s]||[]).push(v.replace(/\n/g,' '));if(/공급사|제조사/.test(v)&&(v.length<24||i<3))(left[k+'/'+s]=left[k+'/'+s]||[]).push([i+1,j+1,v.replace(/\n/g,' ')])}))}}
 for(const k in head)console.log('   '+k+': '+[...new Set(head[k])].slice(0,7).join(' | ').slice(0,260));
 /* AUDIT의 '공급사'·'공급사코드'는 AUDIT 구성에 없는 항목이라 그대로다 (raw data 화면의 이름). 질문 글에 나오는 낱말은 항목 이름이 아니다 */
 for(const k in left)left[k]=left[k].filter(x=>!(/^au_/.test(k)&&/^공급사(코드)?$|^공급사(코드)? .* 출력일/.test(x[2]))&&!/^au_(sheet|blank|lib)\\/.test(k));
 const bad=Object.entries(left).filter(x=>x[1].length);
 ok(!bad.length,'엑셀 '+Object.keys(F).length+'개, 시트 '+names.size+'가지에 예전 이름이 남지 않음',bad.slice(0,14));
 const has=(k,s,w)=>ok((head[k+'/'+s]||[]).some(v=>v===w),k+' '+s+": '"+w+"'",head[k+'/'+s]);
 has('rm_all','요약',NM[0]+'별 현황');has('rm_all','요약',NM[1]+'별 현황');has('rm_all','진행 이력',NM[0]);has('rm_all','이슈 목록',NM[0]);has('rm_all','이슈 목록',NM[1]);
 has('au_all','지적사항',NM[1]);has('au_all','2026년 월별 현황',NM[1]);has('au_all','원자재별 제조사',NM[1]);has('au_all','AUDIT 이력',NM[1]);
 has('kpi_month','공장별 요약','평가 '+NM[1]);has('kpi_month','공장별 요약','감점 '+NM[1]);has('kpi_month','B등급 이하',NM[0]);
 const x=oxv(Object.values(F));ok(/문제 있는 파일 0/.test(x),'엑셀 규격 '+Object.keys(F).length+'개',x.slice(-600))});
