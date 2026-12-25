/* 덧붙인 도구: AUDIT 화면에서 회사를 등록하는 것, KPI에 업체를 등록하는 것 */
const X=require('./mkh.js');module.exports=X;let q=0;
X.regA=(p,name,mats,o)=>{const s=p.get('audit');s.suppliers.push(Object.assign({id:'sREG'+name+(q++),name,code:'',chemical:true,contact:'',memo:'',materials:mats.map(m=>({category:m[0],name:m[1]}))},o||{}));p.set('audit',s);p.all()};
X.regK=(p,name,plant,o)=>{const k=p.get('kpi'),pl=k.plants.find(x=>x.name===plant);k.vendors.push(Object.assign({id:'vREG'+name+(q++),name,plant:pl.id,cats:[],from:'',to:''},o||{}));p.set('kpi',k);p.all()};
X.sm=(p,memo,v)=>p.act((d,un)=>p.MAT.setMk(d,d.rows.find(r=>r.memo===memo),v,un));
