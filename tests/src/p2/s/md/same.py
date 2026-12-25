# 공통 코드가 모든 화면에서 글자까지 같은지
import glob,hashlib,sys
R='@WORK@/p2/repo/';bad=0
for n,k,fs in [('MO','var MO = (function () {',None),('MD','var MD = (function () {',None),('CE','var CE = ','pages')]:
    o={}
    for f in ([R+'SQE_portal.html'] if fs is None else [])+sorted(glob.glob(R+'pages/*.html')):
        h=open(f,encoding='utf-8').read();i=h.find(k)
        if i<0: print(n,'없음',f.split('/')[-1]);bad+=1;continue
        o.setdefault(hashlib.md5(h[i:h.index('</script>',i)].encode()).hexdigest()[:8],[]).append(f.split('/')[-1])
    print(n,'같음' if len(o)==1 else '다름 '+str(o));bad+=len(o)!=1
sys.exit(bad>0)
