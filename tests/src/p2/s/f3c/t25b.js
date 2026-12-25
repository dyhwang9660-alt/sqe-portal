/* 25 이어서: '제조 회사'와 직접 만든 '제조사' 열이 함께 있는 KPI 작성 양식을 다시 읽기. 관리번호와 숨긴 열 이름표를 지워도 */
const {ctx,tab,go,ok,seed1,pick,ce,dl,sheets,run}=require('./h.js'),cp=require('child_process');
run('제조 회사 양식 읽기',async b=>{const c=await ctx(b,{root:'prev'});let p=await tab(c,'pages/materials.html',500);await p.evaluate(()=>localStorage.clear());await p.evaluate(seed1);await p.close();
 p=await tab(c,'pages/kpi.html#/config/reply',800);await ce(p,[['new','제조사']]);await p.waitForTimeout(150);await p.close();c.ver=pick('now');
 for(const [t,o] of [['그대로',[]],['관리번호를 지움',['key']],['관리번호와 이름표를 지움',['key','row3']]]){p=await tab(c,'pages/kpi.html#/reply?ym=2026-12&f=all',900);const f=await dl(p,'[data-act="xls-form"]','t25b','#modal-root .primary'),H=Object.values(sheets(f))[0][3];
  cp.execFileSync('python3',['-I','-c',`import openpyxl,sys
wb=openpyxl.load_workbook(sys.argv[1]);op=sys.argv[3:]
for ws in wb:
  H=[c.value for c in ws[4]];i=len(H)-1-H[::-1].index('제조사')
  for r in range(5,ws.max_row+1):
    ws.cell(r,i+1).value='직접/%d'%r;ws.cell(r,H.index('현상')+1).value='현상/%s'%ws.cell(r,3).value
    if 'key' in op: ws.cell(r,H.index('관리번호')+1).value=None
  if 'row3' in op:
    for c in ws[3]: c.value=None
wb.save(sys.argv[2])`,f,__dirname+'/out/t25b_f.xlsx',...o]);
  await p.setInputFiles('#formFile',__dirname+'/out/t25b_f.xlsx');await p.waitForSelector('#modal-root .modal');await p.waitForTimeout(200);await p.click('#ok').catch(()=>{});await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{const k=KPI.st.cfg.fields.find(f=>f.custom&&f.label==='제조사').key;return KPI.items('2026-12').map(i=>[i.x.v.name,i.d.p,KPI.val(i.d,k)])});
  ok(r.length>0&&r.every(x=>x[1]==='현상/'+x[0]&&/^직접\//.test(x[2])),t+': '+r.length+'건이 제 회사와 제 칸에 들어감',[H,r.slice(0,3)]);console.log('   머리글',H.filter(Boolean).join(' | '));await p.close()}
});
