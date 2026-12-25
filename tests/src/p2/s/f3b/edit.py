# edit.py in out '[[{"원자재명":"m1",...찾는값},{"제조사":"사아"}],...]' [추가줄 json]
import sys,json,openpyxl
f,o,js=sys.argv[1:4]
wb=openpyxl.load_workbook(f);ws=wb.worksheets[0]
hr=next(r for r in range(1,12) if '원자재명' in [c.value for c in ws[r]])
H={c.value:c.column for c in ws[hr] if c.value}
E=json.loads(js);n=0
for q,s in E['edit']:
    for r in range(hr+1,ws.max_row+1):
        if all(str(ws.cell(r,H[k]).value or '')==v for k,v in q.items()):
            for k,v in s.items(): ws.cell(r,H[k]).value=v or None
            n+=1
last=max([r for r in range(hr+1,ws.max_row+1) if ws.cell(r,H['원자재명']).value] or [hr])
for a in E.get('add',[]):
    last+=1
    for k,v in a.items(): ws.cell(last,H[k]).value=v
if E.get('drop'):
    ws.delete_cols(H[E['drop']])
wb.save(o);print('고친 줄',n,'머리글',[k for k in H if k!='고유번호'])
