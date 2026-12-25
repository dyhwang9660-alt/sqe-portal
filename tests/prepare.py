#!/usr/bin/env python3
"""시험할 자리를 만든다. 저장소 밖의 폴더에 시험 코드, 지금 화면, 견줄 예전 판, 화면에서 꺼낸 코드를 펼친다.
run.py가 부른다. 따로 부를 때는: python3 tests/prepare.py <폴더>

예전 판과 꺼낸 코드는 저장소에 넣어 두지 않고 여기서 매번 새로 만든다. 사본을 두면 화면을 고쳐도 시험이 낡은 코드를 읽는다."""
import os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
MARK = '.sqe-tests'          # 이 표시가 있는 폴더만 비우고 다시 만든다
PARTS = ('SQE_portal.html', 'index.html', 'pages', 'assets', 'loader', 'mcp')

# 견주는 예전 판. 모두 main에 있는 커밋이다
V11 = '5bdc1b2'    # PR #11: 공통 코드 MD가 없던 때
V15 = 'e65240e'    # PR #15: raw data를 업체별로 접던 때. MD에 전체 백업이 없다
V16 = '871d7f1'    # PR #16: 공급사와 제조사를 나누기 바로 앞
V18 = '5293a9e'    # PR #18: 공급사와 제조사를 나눈 첫 판

# 시험 폴더의 자리 → 판 (None은 지금 저장소)
SITES = {
    'p2/repo': None, 'p2/base_repo': V18, 'p2/s/f3b/repo0': V18,
    'p2/s/f2/home/old': V16, 'p2/s/f2/kpi/v1': V16, 'p2/s/f3c/prev': V16, 'rv20/prev': V16,
    'rv23/site': V16, 'rv24b/site': V16, 'rv25/site': V16,
}
LINKS = ['p2/s/rv3/mat/new', 'p2/s/rv3/rm/now', 'p2/s/rv5/md/new', 'p2/s/rv5/ui/new', 'p2/s/v10/k/new',
         'p2/s/v10/r/new', 'p2/s/v12/r/new', 'rv23/new', 'rv24b/new', 'rv25/new']
FILES = {
    'p2/s/m/base_kpi.html': (V11, 'pages/kpi.html'), 'p2/s/m/base_rm_issue_v2.html': (V11, 'pages/rm_issue_v2.html'),
    'p2/s/m/base_audit.html': (V11, 'pages/audit.html'), 'p2/s/m/base_SQE_portal.html': (V11, 'SQE_portal.html'),
    'p2/s/f2/mat/v1.html': (V16, 'pages/materials.html'), 'p2/s/f2/rm/old_rm.html': (V16, 'pages/rm_issue_v2.html'),
    'p2/s/f1/kpi/orig_mcp.js': (V15, 'mcp/sqe_mcp.js'),
    'rv24b/w/kv/pc/SQE_portal.html': (None, 'loader/SQE_portal.html'),
}
# 화면에서 꺼낸 코드. 폴더 → {이름: 판}
CORES = {d: {'new': None, 'site': V16, 'prev': V15} for d in
         ('rv23/data/eq', 'rv23/v_data/eq', 'rv24a/w/eq', 'rv24a/w/vk/eq', 'rv24b/v_data/eq')}
MODS = {'p2/s/v14/r': {'V14': None, 'V16': V16, 'e65240e': V15}, 'p2/s/v14/a': {'V14': None, 'V16': V16, 'e65240e': V15},
        'p2/s/v12/r': {'V16': V16, 'e65240e': V15}, 'p2/s/rv5/md': {'NEW': None, 'e65240e': V15},
        'p2/s/f2/mat/g': {'V15': None, 'V14': None}}


def git(*a):
    return subprocess.run(('git', '-C', REPO) + a, capture_output=True)


def fetch(sha):
    """기록이 얕게 받아져 있으면 그 판만 더 받는다"""
    if git('cat-file', '-e', sha + '^{commit}').returncode == 0:
        return
    git('fetch', '--unshallow', 'origin')
    if git('cat-file', '-e', sha + '^{commit}').returncode:
        sys.exit('예전 판 ' + sha + '을 찾지 못했어요. git fetch --unshallow origin 을 해 본 뒤 다시 돌려 주세요')


def put(site, sha):
    os.makedirs(site, exist_ok=True)
    if sha is None:
        for x in PARTS:
            f = os.path.join(REPO, x)
            if os.path.isdir(f):
                shutil.copytree(f, os.path.join(site, x), ignore=shutil.ignore_patterns('sqe_mcp_data'))
            else:
                shutil.copy(f, site)
        return
    have = [x for x in PARTS if git('cat-file', '-e', sha + ':' + x).returncode == 0]
    tar = git('archive', sha, *have)
    if tar.returncode:
        sys.exit(tar.stderr.decode())
    subprocess.run(('tar', 'x', '-C', site), input=tar.stdout, check=True)


def show(sha, path):
    if sha is None:
        with open(os.path.join(REPO, path), encoding='utf-8') as f:
            return f.read()
    r = git('show', sha + ':' + path)
    if r.returncode:
        sys.exit(r.stderr.decode())
    return r.stdout.decode('utf-8')


END = '\n})();'
HELP = ("var MISS=[],INP=false;function unmiss(){}function D(){return MD.read()}function keep(d){return MD.write(d)}function portalSay(){}"
        "function syncAll(){for(var i=0,go=true;i<3&&go;i++){go=false;Object.keys(MD.APPS).forEach(function(a){if(MD.syncStored(a))go=true})}}\n")


def cut(t, name):
    a = t.find('var ' + name + ' = (function () {')
    if a < 0 or t.count('var ' + name + ' = (function () {') != 1:
        sys.exit('화면에서 ' + name + ' 코드를 꺼내지 못했어요. prepare.py의 cut을 화면에 맞춰 주세요')
    return t[a:t.index(END, a) + len(END)]


def rewind(t):
    """raw data 화면의 되돌리기. 예전 판에는 없다"""
    a = t.find("  /* KPI·AUDIT의 기록이 저마다 어느 업체·공장")
    if a < 0:
        return None
    return 'var RW=(function(){' + HELP + t[a:t.index('  function undo() {', a)] + '\nreturn {rewind:rewind,ties:ties,plain:plain}})();\n'


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def prepare(work, say=print):
    work = os.path.abspath(work)
    if os.path.exists(work):
        if os.listdir(work) and not os.path.exists(os.path.join(work, MARK)):
            sys.exit(work + ' 은 시험 폴더가 아니에요. 비어 있는 다른 폴더를 적어 주세요')
        shutil.rmtree(work)
    os.makedirs(work)
    write(os.path.join(work, MARK), '')
    for root, _, fs in os.walk(os.path.join(HERE, 'src')):
        for f in fs:
            src = os.path.join(root, f)
            dst = os.path.join(work, os.path.relpath(src, os.path.join(HERE, 'src')))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if re.search(r'\.(js|py|sh)$', f):
                with open(src, encoding='utf-8') as h:
                    write(dst, h.read().replace('@WORK@', work))
            else:
                shutil.copy(src, dst)
    for d in open(os.path.join(HERE, 'dirs.txt'), encoding='utf-8').read().split():
        os.makedirs(os.path.join(work, d), exist_ok=True)
    for v in (V11, V15, V16, V18):
        fetch(v)
    for d, v in SITES.items():
        put(os.path.join(work, d), v)
    for d in LINKS:
        os.makedirs(os.path.dirname(os.path.join(work, d)), exist_ok=True)
        os.symlink(os.path.join(work, 'p2/repo'), os.path.join(work, d))
    for f, (v, p) in FILES.items():
        write(os.path.join(work, f), show(v, p))
    page = {v: show(v, 'pages/materials.html') for v in (None, V15, V16)}
    md, mat, rw = ({v: g(t) for v, t in page.items()} for g in (lambda t: cut(t, 'MD'), lambda t: cut(t, 'MAT'), rewind))
    if rw[None] is None:
        sys.exit('화면에서 되돌리기 코드를 꺼내지 못했어요. prepare.py의 rewind를 화면에 맞춰 주세요')
    for d, vs in CORES.items():
        for n, v in vs.items():
            write(os.path.join(work, d, 'core_' + n + '.js'), '\n'.join((md[v], mat[v], cut(page[v], 'IMP'), rw[v] or 'var RW=null;\n')))
    for d, vs in MODS.items():
        for n, v in vs.items():
            write(os.path.join(work, d, 'md_' + n + '.js'), md[v] + '\n')
            write(os.path.join(work, d, 'MAT_' + n + '.js'), mat[v] + '\n' + (rw[v] or ''))
    write(os.path.join(work, 'p2/s/md/md.js'), md[None] + '\n')
    os.symlink(os.path.join(work, 'oxv'), os.path.join(work, 'p2/s/oxv'))
    if shutil.which('dotnet'):
        say('엑셀 규격 검사 도구를 만들어요')
        r = subprocess.run(('dotnet', 'build', '-c', 'Release', '-v', 'q', '--nologo', '--disable-build-servers'), cwd=os.path.join(work, 'oxv'), capture_output=True, text=True)
        if r.returncode:
            say('만들지 못했어요. 엑셀 규격 시험은 실패로 나와요\n' + (r.stdout + r.stderr)[-1500:])
    else:
        say('dotnet이 없어서 엑셀 규격 시험은 실패로 나와요. README의 준비를 봐 주세요')
    write(os.path.join(work, '.done'), '')      # 끝까지 만들었다는 표시. 없으면 --keep이어도 다시 만든다
    return work


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    print(prepare(sys.argv[1]))
