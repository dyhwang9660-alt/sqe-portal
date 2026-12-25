/* 저장된 구성이 없는 자료(기본 이름)에서 엑셀이 고치기 전과 글자·순서까지 같다. 제조사가 없는 자료와 있는 자료 둘 다 */
const {ctx,tab,ok,seed1,seed2,data,sheets,oxv,run}=require('./h.js'),all=require('./xall.js');
run('기본 이름의 엑셀은 고치기 전과 같음',async b=>{const fs_=[];for(const [nm,seed] of [['s1',seed1],['s2',seed2],['d7',data('d7')]]){const R={};
 for(const root of ['old','new']){const c=await ctx(b,{root});const p=await tab(c,'pages/materials.html',500);await p.evaluate(()=>localStorage.clear());await p.evaluate(seed);await p.close();R[root]=await all(c,nm+root);await c.close()}
 let cells=0;const dif=[];for(const k of new Set([...Object.keys(R.old),...Object.keys(R.new)])){if(!R.old[k]||!R.new[k]){dif.push(k+' 한쪽만 받음');continue}const a=sheets(R.old[k]),z=sheets(R.new[k]);fs_.push(R.new[k]);if(Object.keys(a).join()!==Object.keys(z).join())dif.push([k,Object.keys(a),Object.keys(z)]);for(const s in a){cells+=a[s].flat().filter(Boolean).length;a[s].forEach((r,i)=>r.forEach((v,j)=>{const w=((z[s]||[])[i]||[])[j];if(v!==w)dif.push([k,s,i+1,j+1,v,w])}));if((z[s]||[]).length!==a[s].length)dif.push([k,s,'줄 수'])}}
 ok(!dif.length&&Object.keys(R.new).length>=8,nm+': 엑셀 '+Object.keys(R.new).length+'개('+Object.keys(R.new).join(',')+'), 칸 '+cells+'개가 모두 같음',dif.slice(0,8))}
 const x=oxv(fs_);ok(/문제 있는 파일 0/.test(x),'엑셀 규격 '+fs_.length+'개',x.slice(-900))});
