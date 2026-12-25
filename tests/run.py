#!/usr/bin/env python3
"""포털 시험을 돌린다.

  python3 tests/run.py                 모두 (네 갈래로 40분쯤)
  python3 tests/run.py 원자재 KPI       그 화면을 읽는 시험만. 홈 원자재 이슈 AUDIT KPI AI연결 엑셀 공통코드
  python3 tests/run.py f2/rm w/mat/t8  폴더나 파일 이름이 들어맞는 시험만
  python3 tests/run.py --list 이슈      돌리지 않고 무엇이 있는지만

  -j 4            동시에 몇 갈래
  --work 폴더     시험할 자리 (기본: 임시 폴더의 sqe-portal-tests)
  --keep          시험할 자리를 다시 만들지 않는다 (화면을 고쳤으면 쓰지 않는다)
  --today 날짜    시험할 때의 '오늘'. 기본은 시험 자료에 맞춘 날. now면 진짜 오늘

실패가 하나라도 있으면 1로 끝난다. 시험마다의 글은 <시험할 자리>/log 에 남는다."""
import argparse, datetime, fcntl, json, os, re, signal, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
TAGS = ('홈', '원자재', '이슈', 'AUDIT', 'KPI', 'AI연결', '엑셀', '공통코드')
LIMIT = 600      # 한 묶음에 줄 수 있는 초
TODAY = '2026-12-25'      # 시험 자료에 맞춘 '오늘'. hook.js가 화면과 시험에 이 날짜를 준다


def load():
    out = []
    for l in open(os.path.join(HERE, 'list.txt'), encoding='utf-8'):
        if l.strip() and l[0] != '#':
            s, tags, d, c, want = l.rstrip('\n').split('|', 4)
            out.append({'sec': int(s), 'tags': tags.split(','), 'dir': d, 'cmd': c, 'want': want})
    return out


def judge(code, text, want):
    """합격이면 빈 글, 아니면 까닭. 끝난 값만 보면 틀린 것을 적고도 0으로 끝나는 시험을 놓친다"""
    text = text.rstrip()
    last = text.split('\n')[-1] if text else ''
    if code == 124:
        return '너무 오래 걸림'
    if code:
        return '끝난 값 %d: %s' % (code, last[:160])
    if not last:
        return '적은 글이 없음'
    m = re.search(r'^\s*((FAIL|ERR|EXC|CON|NG|XX|X|틀림)\b|!!).*', text, re.M)
    if m:
        return m[0].strip()[:200]
    m = re.search(r'실패 [1-9]\d*|errs [1-9]\d*', last)
    if m:
        return last[:200]
    if want == '셈':      # 무작위 시험의 셈. 점이나 '판'으로 시작하는 이름은 알려 주는 수, 나머지는 어긋난 수
        m = re.search(r'\{.*\}', last)
        bad = [k for k in json.loads(m[0]) if not re.match(r'\.|판', k)] if m else ['셈이 없음']
        return ', '.join(bad) + ': ' + last[:160] if bad else ''
    if want == '별':      # 어긋난 것만 '* '로 적는 무작위 시험
        m = re.search(r'^\s+\* .*', text, re.M)
        return m[0].strip()[:200] if m else '' if last == '0개, 실패 0' and len(text.split('\n')) > 1 else last[:200]
    if want:
        return '' if re.search(want, text, re.M) else '바른 끝줄이 아님: ' + last[:200]
    if re.search(r'(?<!\d)0(번|개)( 확인)?( 중|,) 실패 0|통과 0 실패 0|(?<![\d/.\-])0/0(?![\d/])', last):
        return '아무것도 보지 않음'
    n = re.findall(r'(?<![\d/.\-])(\d+)/(\d+)(?![\d/])', last)
    if n:
        if any(a != b for a, b in n):
            return last[:200]
        if any(int(b) for _, b in n):
            return ''
    if re.search(r'실패 0(?!\d)|문제 있는 파일 0|errs 0|모두 (통과|맞음)|\{\}', last):
        return ''
    return '합격이라는 말이 없음: ' + last[:200]


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('what', nargs='*')
    a.add_argument('-j', type=int, default=4)
    a.add_argument('--work', default=os.path.join(tempfile.gettempdir(), 'sqe-portal-tests'))
    a.add_argument('--keep', action='store_true')
    a.add_argument('--list', action='store_true')
    a.add_argument('--today', default=TODAY)
    o = a.parse_args()
    tests = load()

    def fits(t, w):      # 화면 이름(kpi처럼 적어도 된다)이거나, 폴더/명령·폴더/파일에 들어 있는 글자
        return w.upper() in map(str.upper, t['tags']) or w in t['dir'] + '/' + t['cmd'] or w in t['dir'] + '/' + re.sub(r'^.*?(\S+\.(js|py|sh))', r'\1', t['cmd'])
    no = [w for w in o.what if not any(fits(t, w) for t in tests)]
    if no:
        sys.exit(', '.join(no) + ' 에 맞는 시험이 없어요. 화면 이름은 ' + ' '.join(TAGS) + ' 이에요')
    if o.what:
        tests = [t for t in tests if any(fits(t, w) for w in o.what)]
    if o.list:
        for t in tests:
            print('%4d초  %-28s %s : %s' % (t['sec'], ','.join(t['tags']), t['dir'], t['cmd']))
        print(len(tests), '묶음')
        return 0
    work = os.path.abspath(o.work)
    os.makedirs(os.path.dirname(work), exist_ok=True)
    lock = open(work + '.lock', 'w')
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        sys.exit('다른 시험이 ' + work + ' 을 쓰고 있어요. 끝난 뒤에 돌리거나 --work 로 다른 폴더를 적어 주세요')
    if not (o.keep and os.path.exists(os.path.join(work, '.done'))):
        import prepare
        prepare.prepare(work)
    log = os.path.join(work, 'log')
    os.makedirs(log, exist_ok=True)
    env = dict(os.environ, LC_ALL='C.UTF-8', TZ='UTC', NODE_OPTIONS='--require ' + json.dumps(os.path.join(HERE, 'hook.js'), ensure_ascii=False))
    if o.today != 'now':
        day = datetime.datetime.fromisoformat(o.today + 'T01:00:00+00:00')
        env['SQE_SHIFT'] = str(int((day.timestamp() - time.time()) * 1000))
    res, t0, live = [], time.time(), set()

    def end(pid):
        live.discard(pid)
        try:
            os.killpg(pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
    print('%d묶음을 %d갈래로 돌려요. 자리: %s' % (len(tests), o.j, work), flush=True)

    def one(it):
        i, t = it
        s = time.time()
        f = os.path.join(log, '%03d.txt' % i)
        with open(f, 'wb') as h:
            p = subprocess.Popen(['bash', '-c', t['cmd']], cwd=os.path.join(work, t['dir']), env=env, stdout=h, stderr=subprocess.STDOUT, start_new_session=True)
            live.add(p.pid)
            try:
                code = p.wait(LIMIT)
            except subprocess.TimeoutExpired:
                code = 124
            finally:
                end(p.pid)      # 시험이 띄운 것까지 함께. 남으면 다음 시험이 그것과 이야기한다
                p.wait()
        text = open(f, encoding='utf-8', errors='replace').read()
        why = judge(code, text, t['want'])
        res.append(why)
        if why:
            print('실패 %03d %s : %s\n      %s' % (i, t['dir'], t['cmd'], why), flush=True)
        if len(res) % 50 == 0:
            print('  … %d/%d (%d초)' % (len(res), len(tests), time.time() - t0), flush=True)

    for s in (signal.SIGTERM, signal.SIGHUP):      # 밖에서 멈추거나 터미널을 닫아도 띄운 시험을 남기지 않는다. nohup이면 그대로 돈다
        if signal.getsignal(s) != signal.SIG_IGN:
            signal.signal(s, signal.default_int_handler)
    p = ThreadPoolExecutor(o.j)
    try:
        list(p.map(one, enumerate(tests, 1)))
    except KeyboardInterrupt:
        p.shutdown(wait=False, cancel_futures=True)
        for x in list(live):
            end(x)
        sys.exit('멈췄어요')
    bad = sum(map(bool, res))
    print('통과 %d · 실패 %d (%d초)' % (len(res) - bad, bad, time.time() - t0))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
