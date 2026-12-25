/* 화면 없이 저장·데이터 코드(MD·AU_LIB·AU·AUCFG·AUPlan)만 여러 '탭'으로 띄운다. 저장 공간은 하나를 함께 쓴다.
   const N=require('./node.js'); const w=N.world(); const t=w.tab(); t.AU.load() ... w.full=true 면 AUDIT 탭의 AUDIT은 늘, raw data는 커질 때 저장이 실패 (RAWOK=1 이면 raw data는 저장된다) */
const fs=require('fs'),vm=require('vm');
const FILE=process.env.OLD?__dirname+'/before.html':'@WORK@/p2/repo/pages/audit.html',src=fs.readFileSync(FILE,'utf8');
const B=src.split(/<script>/).slice(1).map(s=>s.split('</script>')[0]),pick=k=>B.find(b=>b.includes(k));
const code=[pick('var MD = (function'),pick('var AU_LIB = (function'),pick('var AU = (function')].join('\n')+'\n;({MD,AU,AUCFG,AUPlan,AU_LIB})';
const script=new vm.Script(code,{filename:'audit.js'});
exports.world=()=>{const LS={},w={LS,blocked:0};
 w.tab=o=>{o=o||{};const ls={getItem:k=>k in LS?LS[k]:null,removeItem:k=>{delete LS[k]},
   setItem:(k,v)=>{v=String(v);if(o.full&&o.full()&&(k==='sqe-audit-v1'||!process.env.RAWOK&&v.length>(k in LS?LS[k].length:0))){w.blocked++;throw new Error('QuotaExceeded')}if(LS[k]!==v){LS[k]=v;w.wrote&&w.wrote(o.name,k)}}};
  const win={localStorage:ls,console,setTimeout,clearTimeout};win.window=win;win.parent=win;return script.runInNewContext(win)};
 w.get=k=>JSON.parse(LS[k]);return w};
exports.rng=s=>{let x=s*104729+7;const R=n=>{x=(Math.imul(x,1103515245)+12345)&0x7fffffff;return(x>>8)%n};R.pick=a=>a[R(a.length)];return R};
