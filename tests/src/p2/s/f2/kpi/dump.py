import openpyxl,sys,json
wb=openpyxl.load_workbook(sys.argv[1]);o=[]
for ws in wb.worksheets:
    o.append({'name':ws.title,'state':ws.sheet_state,'rows':[[('' if c.value is None else c.value if isinstance(c.value,(int,float)) else str(c.value)) for c in r] for r in ws.iter_rows()],'merge':sorted(str(m) for m in ws.merged_cells.ranges),'w':{k:round(v.width,2) for k,v in ws.column_dimensions.items()},'hidden':[k for k,v in ws.column_dimensions.items() if v.hidden]})
print(json.dumps(o,ensure_ascii=False))
