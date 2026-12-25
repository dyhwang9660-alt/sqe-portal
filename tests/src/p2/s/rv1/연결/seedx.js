/* 꼬인 자료: seed.js 위에 특수 글자·같은 이름 다른 종류·업체 미지정·거래 종료·평가 제외·업체 15곳 */
const base=require('../../aud/seed.js').toString();
module.exports=`(()=>{(${base})();
const G=k=>JSON.parse(localStorage.getItem(k)),S=(k,o)=>localStorage.setItem(k,JSON.stringify(o));
const M=G('sqe-mat-v1'),I=G('rm-issue-manager-v2'),A=G('sqe-audit-v1'),K=G('sqe-kpi-v1');let n=100;
const row=(s,m,c,p,x)=>{const r=Object.assign({id:'x'+(++n),supplier:s,code:'',contact:'',name:m,category:c,plant:p,itemCode:'XC-'+n,spec:'',memo:'',at:'2026-11-05'},x||{});M.rows.push(r);return r};
/* 같은 이름, 다른 종류 */
row('세진정밀','PGMEA','첨가제','B공장');row('도담필러','PGMEA','첨가제','B공장');
/* 특수 글자 */
row('A&B 100% (주)','C#+수지 <EL>','에폭시 수지','A공장');row('A&B 100% (주)','C#+수지 <EL>','에폭시 수지','C공장',{off:'2026-11-30'});
/* 거래 종료된 업체 (이슈·AUDIT·KPI 기록 있음) */
row('끝난소재','PGMEA','용제','A공장',{off:'2026-09-30'});row('끝난소재','NMP','용제','A공장',{off:'2026-09-30'});
for(let i=1;i<=7;i++)row('추가업체'+i,'추가재료'+i,'무기 필러',['A공장','B공장'][i%2]);
/* 공장 없음 */
row('공장없음상사','빈공장재','첨가제','');
S('sqe-mat-v1',M);
let mi=500,ii=500;const mat=(c,nm,sups)=>{let m=I.materials.find(m=>m.name===nm&&m.category===c);if(!m)I.materials.push(m={id:'mx'+(++mi),category:c,name:nm,suppliers:[],memo:''});sups.forEach(s=>{if(!m.suppliers.some(x=>x.name===s))m.suppliers.push({name:s,code:''})});return m};
const iss=(c,nm,s,p,d,st,ty,x)=>{const m=mat(c,nm,s?[s]:[]);I.issues.push(Object.assign({id:'z'+(++ii),no:'RM-2026-'+ii,materialId:m.id,supplier:s,plant:p,reportDate:d,occurDate:d,source:'VOC',issueType:ty||'이물',severity:'중',status:st,description:'이슈 '+ii+' 내용',containment:'',rootCause:'',countermeasure:'',qty:'',owner:'김OO',report8d:'미요청',closeDate:st==='완료'?d:'',lotNo:'LX'+ii,history:[]},x||{}))};
iss('첨가제','PGMEA','세진정밀','B공장','2026-12-02','진행중','이물');iss('첨가제','PGMEA','세진정밀','B공장','2026-11-02','완료','기타');iss('첨가제','PGMEA','도담필러','B공장','2025-11-02','완료','기타');
iss('에폭시 수지','C#+수지 <EL>','A&B 100% (주)','A공장','2026-12-05','진행중','함량 미달');iss('에폭시 수지','C#+수지 <EL>','A&B 100% (주)','C공장','2026-10-05','완료','함량 미달');
iss('용제','PGMEA','끝난소재','A공장','2026-08-05','진행중','이물');iss('용제','NMP','끝난소재','A공장','2026-08-06','완료','포장 파손');
iss('용제','PGMEA','(협력사 미지정)','A공장','2026-12-06','진행중','이물');iss('용제','PGMEA','(협력사 미지정)','','2026-12-07','완료','');
for(let i=1;i<=7;i++){iss('무기 필러','추가재료'+i,'추가업체'+i,['A공장','B공장'][i%2],'2026-12-0'+i,i%2?'진행중':'완료','이물')}
S('rm-issue-manager-v2',I);
const sp=(id,nm,ms)=>A.suppliers.push({id,name:nm,code:'',chemical:false,contact:'',memo:'',materials:ms.map(([c,m])=>({category:c,name:m}))});
sp('sx1','A&B 100% (주)',[['에폭시 수지','C#+수지 <EL>']]);sp('sx2','끝난소재',[['용제','PGMEA'],['용제','NMP']]);
const f=(t,s)=>({id:'fx'+(++ii),text:t,grade:'중대',due:'2026-12-01',status:s,action:''});
A.audits.push({id:'ax1',no:'AU-26-21',supplierId:'sx1',date:'2026-08-01',type:'정기 AUDIT',scope:'QSA',result:'FAIL',score:40,full:100,materials:['C#+수지 <EL>'],findings:[f('특수 지적 & 하나','개선 중')],ours:'',theirs:'',topic:'',summary:''},
{id:'ax2',no:'AU-26-22',supplierId:'sx2',date:'2026-04-01',type:'정기 AUDIT',scope:'QSA',result:'FAIL',score:41,full:100,materials:['PGMEA'],findings:[f('끝난곳 지적','개선 중'),f('끝난곳 지적2','완료')],ours:'',theirs:'',topic:'',summary:''},
{id:'ax3',no:'AU-26-23',supplierId:'s1',date:'2026-12-20',type:'정기 AUDIT',scope:'QSA',result:'',score:'',full:100,materials:['페놀 경화제'],findings:[],ours:'',theirs:'',topic:'',summary:''});
S('sqe-audit-v1',A);
const kv=(id,nm,p,c,x)=>{K.vendors.push(Object.assign({id,plant:p,name:nm,cats:[c],from:'',to:''},x||{}));};
kv('kx1','A&B 100% (주)','p0','에폭시 수지');kv('kx2','끝난소재','p0','용제',{to:'2026-09'});
['2026-08','2026-09','2026-11','2026-12'].forEach((m,j)=>{K.rec[m]['kx1']={rate:9};if(j<2)K.rec[m]['kx2']={rate:12,claim:[3,30]}});
S('sqe-kpi-v1',K)})()`;
