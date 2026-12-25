# 엑셀을 풀어 모든 조각(숨은 시트·정의된 이름·속성·공유 글)에서 업체 이름을 찾는다.  python3 -I leak.py 파일 허용,허용 전체,전체
import sys,zipfile,re,html
f,ok,al=sys.argv[1],set(filter(None,sys.argv[2].split('|'))),sys.argv[3].split('|')
z=zipfile.ZipFile(f);bad=set();seen=set();wb=''
for n in z.namelist():
    t=html.unescape(z.read(n).decode('utf-8','replace'))
    # 글이 쪼개져 있어도 찾게 태그를 뺀 것도 본다
    for x in (n,t,re.sub(r'<[^>]+>','',t)):
        for a in al:
            if a in x:
                seen.add(a)
                if a not in ok: bad.add((a,n))
    if n=='xl/workbook.xml': wb=t
sh=re.findall(r'<sheet [^>]*?name="([^"]*)"[^>]*?>',wb);hid=re.findall(r'<sheet [^>]*?state="(\w*[hH]idden)"',wb);dn=re.findall(r'<definedName[^>]*>([^<]*)<',wb)
print('시트',sh,'숨은 시트',hid,'정의된 이름',dn,'조각',len(z.namelist()))
print('있는 업체',sorted(seen));print('LEAK' if bad else 'CLEAN',sorted(bad))
