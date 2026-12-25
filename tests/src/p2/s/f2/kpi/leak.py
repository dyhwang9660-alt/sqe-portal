# 엑셀의 모든 조각(시트·숨은 칸·정의된 이름·문서 정보)에서 이름을 찾는다: leak.py 파일 '이름|이름'
import zipfile,sys,html
z=zipfile.ZipFile(sys.argv[1]);out={}
for n in z.namelist():
    t=html.unescape(z.read(n).decode('utf-8','ignore'))
    for w in sys.argv[2].split('|'):
        if w and w in t: out.setdefault(w,[]).append(n)
for k,v in out.items(): print(k,v)
