# 작성 양식을 채운다: fillf.py 원본 결과 [nokey] [norow3]  - 현상·상세 내용·대응·직접 만든 항목 칸에 'OO/시트/줄'을 적는다
import openpyxl,sys
wb=openpyxl.load_workbook(sys.argv[1]);op=sys.argv[3:]
for ws in wb.worksheets:
    H=[c.value for c in ws[4]]
    for r in range(5,ws.max_row+1):
        for i,h in enumerate(H):
            if h in('No','원자재 종류','업체','공급사','구분','발생 내용','관리번호') and not (h=='공급사' and 'cust' in op and H.index('공급사')!=i): continue
            if h=='제조사' and H.index('제조사')==i and '업체' not in H: continue
            ws.cell(r,i+1).value='%s/%s/%d'%(h,ws.title,r)
        if 'nokey' in op: ws.cell(r,H.index('관리번호')+1).value=None
    if 'norow3' in op:
        for c in ws[3]: c.value=None
wb.save(sys.argv[2])
