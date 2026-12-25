import sys,json,openpyxl
o={}
w=openpyxl.load_workbook(sys.argv[1])
for s in w: o[s.title]=[['' if c is None else str(c) for c in r] for r in s.iter_rows(values_only=True)]
print(json.dumps(o,ensure_ascii=False))
