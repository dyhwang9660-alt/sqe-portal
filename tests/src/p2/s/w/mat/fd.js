// 접기 시험에서 함께 쓰는 자료: 한 업체에 원자재 30가지
const c=require('../../rvA/c.js');const T=s=>String(s).replace(/\s+/g,' ').trim();
const more=async p=>c.mod(p,`d.lists.categories.indexOf('동박(Copper Foil)');for(let i=1;i<=30;i++){const pl=i%3===0?['A공장','B공장']:i%3===1?['A공장']:['C공장'];pl.forEach((x,j)=>d.rows.push({id:'z'+i+'_'+j,category:d.lists.categories[i%2],name:'동박 '+i+'호',supplier:'한슬동박',code:'V-900',contact:'영업 3팀',plant:x,itemCode:'CF-'+(100+i),spec:i+'㎛',memo:'',chk:i===5?1:undefined}))}`);
const R=p=>p.$$eval('table.raw tbody tr[data-row]',l=>l.map(t=>({id:t.dataset.id,fd:t.classList.contains('fd'),t:t.innerText.replace(/\s+/g,' ').trim()})));
const row=(p,s)=>p.locator('table.raw tr[data-row]',{has:p.locator('td.sup b',{hasText:s})}).first();
module.exports={...c,T,more,R,row};
