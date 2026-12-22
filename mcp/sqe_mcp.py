# -*- coding: utf-8 -*-
"""동욱용 포털 MCP 연결 프로그램 (Python 3.8 이상, 따로 설치할 것 없음)

회사 AI  ──(MCP 주소)──▶  이 프로그램  ◀──▶  포털 화면(브라우저)

- 원본 자료는 지금처럼 포털을 쓰는 브라우저에 있습니다. 이 프로그램은 그 사본을 옆의 sqe_mcp_data 폴더에 두고 AI의 조회에 답합니다.
- AI가 등록·수정한 것은 '바꿀 내용'으로 적어 두었다가 포털이 열려 있을 때 넘겨 포털 자료에 넣습니다. 포털이 받아 갈 때까지 지우지 않습니다.
- 주소 끝의 긴 글자를 아는 쪽만 접속할 수 있습니다. 포털 쪽 통로는 이 PC에서만 열립니다. 자료를 지우는 기능은 없습니다.

실행: 더블클릭 또는  python sqe_mcp.py
      --setup    처음 물어본 것(AI가 어디서 접속하는지)을 다시 정하기
      --newkey   주소를 새로 만들기 (예전 주소는 못 쓰게 됨)
      --port N   포트 바꾸기 (기본 8790)
"""
import datetime
import difflib
import hmac
import json
import os
import queue
import re
import secrets
import select
import socket
import socketserver
import subprocess
import sys
import threading
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VERSION = '1.0.0'
PORTAL_ORIGINS = ('https://dyhwang9660-alt.github.io', 'null', 'file://')   # null·file:// 은 업데이트 파일로 연 포털
HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get('SQE_MCP_DATA') or os.path.join(HERE, 'sqe_mcp_data')
OLD_PROTOCOLS = ('2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05')     # initialize로 시작하는 방식
NEW_PROTOCOLS = ('2026-07-28',)                                              # 요청마다 규격을 적어 보내는 방식
MAX_BODY = 60 * 1024 * 1024


# ---------------------------------------------------------------- 저장소
def read_json(name, default):
    try:
        with open(os.path.join(DATA, name), encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def write_json(name, obj):
    path = os.path.join(DATA, name)
    with open(path + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False)
    for i in range(20):
        try:
            return os.replace(path + '.tmp', path)
        except PermissionError:      # 윈도우에서 백신 등이 파일을 잠깐 잡고 있을 때
            if i == 19:
                raise
            time.sleep(.05)


def find(items, key):
    for x in items:
        if (x.get('id') if x.get('id') is not None else x.get('name')) == key:
            return x
    return None


def put_op(st, op):
    """바꿀 내용 하나를 자료에 넣는다. 포털의 SQEOps.put과 같은 규칙이고, 같은 것을 두 번 넣어도 한 번만 들어간다."""
    items = st.setdefault(op['coll'], [])
    x = find(items, op['id'])
    if 'add' in op:
        if x is None:
            items.append(json.loads(json.dumps(op['add'])))
        return
    if x is None:
        return
    if op.get('sub'):
        subs = x.setdefault(op['sub'], [])
        y = find(subs, op['subId']) if op.get('subId') else None
        if y is None and isinstance(op.get('at'), int) and op['at'] < len(subs) and subs[op['at']].get('text') == op.get('was'):
            y = subs[op['at']]
        if y is None:
            return
        x = y
    for k, v in (op.get('set') or {}).items():
        t = x
        if '.' in k:
            a, k = k.split('.', 1)
            t = x[a] = x.get(a) or {}
        if v is None and op.get('unset'):
            t.pop(k, None)
        else:
            t[k] = v
    for k, v in (op.get('push') or {}).items():
        arr = x[k] = x.get(k) or []
        if find(arr, v.get('id') if v.get('id') is not None else v.get('name')) is None:
            arr.append(v)


class Store:
    """포털 자료의 사본(snap) + 포털이 아직 받아 가지 않은 변경(ops)"""

    def __init__(self):
        self.cv = threading.Condition(threading.RLock())
        d = read_json('portal.json', {})
        self.sid = d.get('sid') or secrets.token_hex(6)
        self.client = d.get('client')
        self.seq = d.get('seq', 0)
        self.ops = d.get('ops', [])
        self.acked = d.get('acked') or {'rm': 0, 'audit': 0}
        self.log = d.get('log', [])
        self.synced = d.get('synced', '')
        self.snap = {'rm': d.get('rm'), 'audit': d.get('audit')}
        self.seen = 0.0      # 포털이 마지막으로 말을 건 때

    def save(self):
        try:
            write_json('portal.json', {'sid': self.sid, 'client': self.client, 'seq': self.seq, 'ops': self.ops, 'acked': self.acked,
                                       'log': self.log, 'synced': self.synced, 'rm': self.snap['rm'], 'audit': self.snap['audit']})
        except OSError:      # 못 적어도 메모리에는 있으니 계속하고, 다음 저장 때 다시 적는다
            log_error()

    def live(self):
        return time.time() - self.seen < 10

    # ---- 포털 쪽
    def hello(self, client, take):
        with self.cv:
            if self.client and self.client != client and not take:
                return None
            if self.client != client:
                self.client = client
                self.save()
                self.cv.notify_all()
            self.seen = time.time()
            return {'sid': self.sid, 'acked': dict(self.acked), 'version': VERSION, 'log': self.log[-30:]}

    def push(self, body):
        with self.cv:
            self.seen = time.time()
            done = body.get('done') or {}
            for app, coll in (('rm', 'issues'), ('audit', 'audits')):
                n = done.get(app)
                if isinstance(n, int):
                    self.acked[app] = max(self.acked[app], min(n, self.seq))
                st = body.get(app)
                if isinstance(st, dict) and isinstance(st.get(coll), list):
                    self.snap[app] = st
            self.ops = [o for o in self.ops if o['seq'] > self.acked[o['app']]]
            for o in self.ops:
                if self.snap[o['app']] and isinstance(body.get(o['app']), dict):
                    put_op(self.snap[o['app']], o)
            self.synced = stamp()
            self.save()
            self.cv.notify_all()

    def bye(self):
        """포털에서 연결을 끊음: 사본을 지운다. 포털이 아직 못 받은 변경은 남겨 둔다"""
        with self.cv:
            self.client, self.snap, self.seen, self.synced = None, {'rm': None, 'audit': None}, 0.0, ''
            self.save()
            self.cv.notify_all()

    def wait(self, client, after, gone, secs=25):
        """새 변경이 생길 때까지 기다렸다가 준다. 기다리는 동안 포털이 닫혔는지도 본다"""
        end = time.time() + secs
        with self.cv:
            while True:
                if self.client != client:
                    return None
                if gone():
                    self.seen = 0.0
                    return None
                self.seen = time.time()
                out = [o for o in self.ops if o['seq'] > int(after.get(o['app']) or 0)]
                left = end - time.time()
                if out or left <= 0:
                    return {'ops': out, 'log': self.log[-30:]}
                self.cv.wait(min(left, 2))

    # ---- AI 쪽
    def commit(self, app, ops, title, detail=''):
        """변경을 적어 두고 사본에 바로 넣는다. 포털이 열려 있으면 받아 갈 때까지 잠깐 기다려 결과를 알려 준다."""
        with self.cv:
            for i, o in enumerate(ops):
                self.seq += 1
                o.update(seq=self.seq, app=app)
                if i == len(ops) - 1:
                    o['note'] = title
                self.ops.append(o)
                put_op(self.snap[app], o)
            last = self.seq
            self.log = (self.log + [{'ts': stamp(), 'app': app, 'text': title, 'detail': detail}])[-300:]
            self.save()
            self.cv.notify_all()
            end = time.time() + 4
            while self.live() and self.acked[app] < last and time.time() < end:
                self.cv.wait(end - time.time())
            if self.acked[app] >= last:
                return '포털에 반영했습니다'
            return '저장했습니다. 포털에서 수정 창을 열어 둔 상태라면 닫은 뒤에 반영됩니다' if self.live() else '저장했습니다. 포털이 열려 있지 않아 포털을 열 때 화면에 반영됩니다'


STORE = None


# ---------------------------------------------------------------- 도우미
class Bad(Exception):
    """AI에게 돌려줄 안내 (무엇이 잘못됐고 어떻게 고치면 되는지)"""


def stamp():
    return datetime.datetime.now().strftime('%Y-%m-%d %H:%M')


def today():
    return datetime.date.today().isoformat()


def uid(p='ai'):
    return p + secrets.token_hex(6)


def s(v):
    return '' if v is None else str(v)


def norm(v):
    return re.sub(r'\s+', '', s(v)).casefold()


def ymd(v, label='날짜'):
    m = re.match(r'^\s*(\d{4})\D+(\d{1,2})\D+(\d{1,2})\D*$', s(v)) or re.match(r'^\s*(\d{4})(\d{2})(\d{2})\s*$', s(v))
    try:
        return datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3))).isoformat()
    except (AttributeError, ValueError):
        raise Bad('%s은(는) 2026-01-31 같은 형식의 실제 날짜로 적어 주세요 (받은 값: %s)' % (label, v))


def ym(v, label='월'):
    m = re.match(r'^\s*(\d{4})\D*(\d{1,2})\D*$', s(v))
    if not m or not 1 <= int(m.group(2)) <= 12:
        raise Bad('%s은(는) 2026-01 같은 형식으로 적어 주세요 (받은 값: %s)' % (label, v))
    return '%s-%02d' % (m.group(1), int(m.group(2)))


def pick(v, options, label):
    """선택지에서 고른다. 띄어쓰기·대소문자는 봐준다"""
    for o in options:
        if norm(o) == norm(v):
            return o
    raise Bad('%s에 "%s"은(는) 없습니다. 고를 수 있는 값: %s' % (label, v, ', '.join(options) or '없음'))


def close(name, names):
    names = [n for n in names if n]
    hit = [n for n in names if norm(name) in norm(n) or norm(n) in norm(name)]
    return (hit + [n for n in difflib.get_close_matches(s(name), names, 5, .5) if n not in hit])[:5]


def flag(v):
    return v if isinstance(v, bool) else norm(v) in ('true', '1', 'o', 'y', 'yes', '예', '네')


def state(app):
    st = STORE.snap[app]
    if not st:
        raise Bad('아직 포털 자료를 받지 못했습니다. 이 PC의 브라우저에서 동욱용 포털을 열고 왼쪽 메뉴의 AI 연결에서 연결해 주세요'
                  + ('' if app == 'rm' or not STORE.snap['rm'] else ' (AUDIT 관리 화면을 한 번 열면 AUDIT 자료도 넘어옵니다)'))
    return st


def next_no(prefix, date, items):
    y, top = date[:4], 0
    for x in items:
        m = re.match(r'^%s-%s-(\d+)$' % (prefix, y), s(x.get('no')))
        top = max(top, int(m.group(1)) if m else 0)
    return '%s-%s-%03d' % (prefix, y, top + 1)


def by_no(items, no, label):
    want = norm(no)
    for x in items:
        if norm(x.get('no')) == want or x.get('id') == no:
            return x
    tail = re.sub(r'\D', '', s(no))[-3:]
    near = [x.get('no') for x in items if tail and s(x.get('no')).endswith(tail)][:5]
    raise Bad('%s "%s"을(를) 찾지 못했습니다.%s' % (label, no, ' 비슷한 번호: ' + ', '.join(near) if near else ''))


def words_in(q, *parts):
    hay = norm(' '.join(s(p) for p in parts))
    return all(norm(w) in hay for w in s(q).split())


def clip(v, n=120):
    v = re.sub(r'\s+', ' ', s(v)).strip()
    return v if len(v) <= n else v[:n] + '…'


def slim(d):
    return {k: v for k, v in d.items() if v not in ('', None, [], {})}


def page(rows, a, render, total_name='건수'):
    n, off = max(1, min(int(a.get('limit') or 30), 200)), max(0, int(a.get('offset') or 0))
    out = {total_name: len(rows), '목록': [render(r) for r in rows[off:off + n]]}
    if off + n < len(rows):
        out['더 있음'] = '%d건 더 있습니다. offset=%d로 이어서 볼 수 있습니다' % (len(rows) - off - n, off + n)
    return out


def in_range(d, a, k1='date_from', k2='date_to'):
    lo = ymd(a[k1], k1) if a.get(k1) else ''
    hi = ymd(a[k2], k2) if a.get(k2) else ''
    return not (lo and s(d) < lo or hi and (not d or s(d) > hi))


def same(v, want):
    return not want or norm(want) == norm(v)


def like(v, want):
    return not want or norm(want) in norm(v)


def field_value(f, v, options, numeric):
    """입력값을 항목 종류에 맞게 바꾼다 (포털 등록 창과 같은 형식)"""
    t, label = f.get('type'), f.get('label') or f['key']
    if t == 'check':
        return flag(v)
    if v is None or s(v).strip() == '':
        return None if t == 'number' and numeric else ''
    if t == 'date':
        return ymd(v, label)
    if t == 'number':
        try:
            n = float(s(v).replace(',', ''))
        except ValueError:
            raise Bad('%s은(는) 숫자로 적어 주세요 (받은 값: %s)' % (label, v))
        n = int(n) if n == int(n) else n
        return n if numeric else s(n)
    if options is not None:
        return pick(v, options, label)
    return s(v).strip()


def diff(label, old, new):
    return '%s: %s → %s' % (label, clip(old, 40) or '(빈칸)', clip(new, 60) or '(빈칸)')


# ---------------------------------------------------------------- 원자재 issue
RM_BASE = [   # 포털을 연결하기 전에 AI가 도구 목록을 읽어 갈 때 쓰는 기본 항목
    {'key': 'source', 'label': '구분', 'type': 'select', 'list': 'sources', 'required': 1}, {'key': 'reportDate', 'label': '등록일', 'type': 'date', 'required': 1},
    {'key': 'occurDate', 'label': '발생일', 'type': 'date'}, {'key': 'plant', 'label': '공장', 'type': 'select', 'list': 'plants', 'required': 1},
    {'key': 'lotNo', 'label': 'Lot No.', 'type': 'text'}, {'key': 'issueType', 'label': '이슈 유형', 'type': 'select', 'list': 'issueTypes'},
    {'key': 'severity', 'label': '심각도', 'type': 'seg', 'options': ['상', '중', '하']}, {'key': 'qty', 'label': '불량·영향 수량', 'type': 'text'},
    {'key': 'description', 'label': '이슈 내역', 'type': 'textarea', 'required': 1}, {'key': 'containment', 'label': '임시 조치', 'type': 'textarea'},
    {'key': 'rootCause', 'label': '원인 분석', 'type': 'textarea'}, {'key': 'countermeasure', 'label': '개선 대책', 'type': 'textarea'},
    {'key': 'status', 'label': '진행 상태', 'type': 'status'}, {'key': 'owner', 'label': '담당자', 'type': 'text'},
    {'key': 'report8d', 'label': '개선보고서(8D)', 'type': 'select', 'options': ['미요청', '요청', '회신완료']}, {'key': 'closeDate', 'label': '완료일', 'type': 'date'},
    {'key': 'recurrence', 'label': '재발 여부', 'type': 'check'}, {'key': 'remark', 'label': '비고', 'type': 'textarea'}]
STATUSES = ['진행중', '완료']


def rm_fields(st):
    return [f for f in (st.get('fields') if st else None) or RM_BASE if f.get('type') not in ('material', 'supplier')]


def rm_options(st, f):
    if f.get('type') == 'status':
        return STATUSES
    if f.get('list'):
        return ((st or {}).get('lists') or {}).get(f['list'], [])
    return f.get('options') or [] if f.get('type') in ('select', 'seg') else None


def on_form(layout, key):
    return not layout or any(l.get('t') == 'f' and l.get('key') == key for l in layout)


def rm_mat(st, it):
    return find(st.get('materials') or [], it.get('materialId')) or {}


def rm_status(it):
    return '완료' if it.get('status') == '완료' else '진행중'


def rm_hist(it):
    return sorted(it.get('history') or [], key=lambda h: (s(h.get('date')), h.get('ts') or 0))


def rm_row(st, it):
    m, h = rm_mat(st, it), [x for x in rm_hist(it) if x.get('text')]
    return slim({'번호': it.get('no'), '등록일': it.get('reportDate'), '상태': rm_status(it), '구분': it.get('source'), '원자재 종류': m.get('category'), '원자재': m.get('name'),
                 '협력사': it.get('supplier'), '공장': it.get('plant'), '이슈 유형': it.get('issueType'), '심각도': it.get('severity'), '담당자': it.get('owner'), '8D': it.get('report8d'),
                 '완료일': it.get('closeDate'), '이슈 내역': clip(it.get('description')), '최신 진행': clip('%s %s' % (h[-1].get('date'), h[-1]['text'])) if h else '', '샘플': bool(it.get('sample')) or None})


def rm_filter(st, a):
    out = []
    for it in st.get('issues') or []:
        m = rm_mat(st, it)
        if a.get('query') and not words_in(a['query'], m.get('category'), m.get('name'), *([v for v in it.values() if isinstance(v, (str, int, float))] + [h.get('text') for h in it.get('history') or []])):
            continue
        if not (same(rm_status(it), a.get('status')) and same(m.get('category'), a.get('category')) and like(m.get('name'), a.get('material')) and like(it.get('supplier'), a.get('supplier'))
                and all(same(it.get(k), a.get(k)) for k in ('source', 'plant', 'issueType', 'severity', 'report8d')) and like(it.get('owner'), a.get('owner')) and in_range(it.get('reportDate'), a)):
            continue
        out.append(it)
    return sorted(out, key=lambda i: (s(i.get('reportDate')), s(i.get('no'))), reverse=True)


def search_issues(a):
    st = state('rm')
    return page(rm_filter(st, a), a, lambda it: rm_row(st, it))


def get_issue(a):
    st = state('rm')
    it = by_no(st['issues'], a.get('no'), '이슈')
    m = rm_mat(st, it)
    code = next((x.get('code') for x in m.get('suppliers') or [] if x.get('name') == it.get('supplier')), '')
    out, empty = {'번호': it.get('no'), '원자재 종류': m.get('category'), '원자재': m.get('name'), '협력사': it.get('supplier'), '품목코드': code}, []
    for f in rm_fields(st):
        v = rm_status(it) if f['key'] == 'status' else it.get(f['key'])
        if f.get('type') == 'check':
            v = '예' if v else '아니요'
        if v in ('', None):
            empty.append(f['label'])
        else:
            out[f['label']] = v
    out['진행 이력'] = [slim({'날짜': h.get('date'), '내용': h.get('text'), '상태 변경': h.get('status'), '작성자': h.get('author')}) for h in reversed(rm_hist(it))]
    out['비어 있는 항목'] = empty
    return slim(out)


def rm_material(st, a, ops):
    """원자재·협력사를 찾고, 없으면 allow_new일 때만 새로 넣는다"""
    name, cat, new = s(a.get('material')).strip(), a.get('category'), flag(a.get('allow_new'))
    cats, mats = (st.get('lists') or {}).get('categories', []), st.get('materials') or []
    if cat:
        cat = pick(cat, cats + [m.get('category') for m in mats if m.get('category') not in cats], '원자재 종류')
    hit = [m for m in mats if norm(m.get('name')) == norm(name) and (not cat or m.get('category') == cat)]
    if len(hit) > 1:
        raise Bad('"%s"이(가) 여러 종류에 있습니다. category를 함께 적어 주세요: %s' % (name, ', '.join(m['category'] for m in hit)))
    if hit:
        return hit[0]
    if not new:
        near = close(name, [m.get('name') for m in mats])
        raise Bad('등록된 원자재에 "%s"이(가) 없습니다.%s 새 원자재가 맞으면 사용자에게 확인한 뒤 category와 allow_new=true를 함께 보내 주세요' % (name, ' 비슷한 이름: %s.' % ', '.join(near) if near else ''))
    if not cat:
        raise Bad('새 원자재는 category(원자재 종류)가 필요합니다. 고를 수 있는 값: ' + ', '.join(cats))
    m = {'id': uid('m'), 'category': cat, 'name': name, 'suppliers': [], 'memo': '', 'createdAt': stamp()}
    ops.append({'coll': 'materials', 'id': m['id'], 'add': m})
    return m


def rm_supplier(m, name, code, new, ops):
    name = s(name).strip()
    sups = m.get('suppliers') or []
    for x in sups:
        if norm(x.get('name')) == norm(name):
            return x['name']
    if sups and not new:
        raise Bad('"%s"의 협력사에 "%s"이(가) 없습니다. 등록된 협력사: %s. 새 협력사가 맞으면 사용자에게 확인한 뒤 allow_new=true로 보내 주세요' % (m['name'], name, ', '.join(x['name'] for x in sups)))
    ops.append({'coll': 'materials', 'id': m['id'], 'push': {'suppliers': {'name': name, 'code': s(code).strip()}}})
    return name


def rm_values(st, a):
    out = {}
    for f in rm_fields(st):
        if f['key'] in a:
            out[f['key']] = field_value(f, a[f['key']], rm_options(st, f), False)
    return out


def create_issue(a):
    st, ops = state('rm'), []
    vals = rm_values(st, a)
    it = {'id': uid(), 'no': '', 'status': '진행중', 'reportDate': today(), 'history': []}
    for f in rm_fields(st):
        it.setdefault(f['key'], False if f.get('type') == 'check' else '')
    if '미요청' in (next((rm_options(st, f) or [] for f in rm_fields(st) if f['key'] == 'report8d'), [])):
        it['report8d'] = '미요청'
    it.update({k: v for k, v in vals.items() if v != '' or k not in ('status', 'reportDate')})
    miss = [f['label'] for f in rm_fields(st) if f.get('required') and f.get('type') != 'check' and on_form(st.get('layout'), f['key']) and not s(it.get(f['key'])).strip()]
    miss += [t for k, t in (('material', '원자재(material)'), ('supplier', '협력사(supplier)')) if not s(a.get(k)).strip()]
    if miss:
        raise Bad('꼭 필요한 항목이 빠졌습니다: %s. 사용자에게 물어본 뒤 다시 보내 주세요' % ', '.join(miss))
    m = rm_material(st, a, ops)
    it['supplier'] = rm_supplier(m, a['supplier'], a.get('itemCode'), flag(a.get('allow_new')), ops)
    it['materialId'] = m['id']
    if it['status'] == '완료' and not it.get('closeDate'):
        it['closeDate'] = today()
    it['no'] = next_no('RM', it['reportDate'], st['issues'])
    it['createdAt'] = it['updatedAt'] = stamp()
    ops.append({'coll': 'issues', 'id': it['id'], 'add': it})
    done = STORE.commit('rm', ops, '%s 등록' % it['no'], clip('%s · %s · %s' % (m['name'], it['supplier'], it['description'])))
    it = find(state('rm')['issues'], it['id']) or it      # 포털이 번호를 다시 매겼을 수 있다
    return {'결과': '%s 등록. %s' % (it['no'], done), '등록 내용': rm_row(state('rm'), it)}


def update_issue(a):
    st, ops = state('rm'), []
    it = by_no(st['issues'], a.get('no'), '이슈')
    ch, note = rm_values(st, a), []
    m0 = m = rm_mat(st, it)
    if s(a.get('material')).strip():
        m = rm_material(st, a, ops)
    if m.get('id') != m0.get('id') or s(a.get('supplier')).strip():
        ch['supplier'] = rm_supplier(m, a.get('supplier') or it.get('supplier'), a.get('itemCode'), flag(a.get('allow_new')), ops) if m.get('id') else s(a.get('supplier')).strip()
    if m.get('id') != m0.get('id'):
        ch['materialId'] = m['id']
        note.append(diff('원자재', m0.get('name'), m.get('name')))
    for f in rm_fields(st):
        if f.get('required') and f['key'] in ch and not s(ch[f['key']]).strip():
            raise Bad('%s은(는) 꼭 입력하는 항목이라 비울 수 없습니다' % f['label'])
    ch = {k: v for k, v in ch.items() if v != (rm_status(it) if k == 'status' else it.get(k, False if v is False else ''))}
    if not ch and not ops:
        raise Bad('바뀌는 내용이 없습니다. 고칠 항목과 새 값을 보내 주세요')
    name = {f['key']: f['label'] for f in rm_fields(st)}
    note += [diff(name.get(k, '협력사'), it.get(k), v) for k, v in ch.items() if k != 'materialId']
    op = {'coll': 'issues', 'id': it['id'], 'set': ch}
    if 'status' in ch:
        if ch['status'] == '완료' and not ch.get('closeDate') and not it.get('closeDate'):
            ch['closeDate'] = today()
        op['push'] = {'history': {'id': uid(), 'date': today(), 'text': '', 'status': ch['status'], 'author': 'AI', 'ts': int(time.time() * 1000)}}
    ch['updatedAt'] = stamp()
    done = STORE.commit('rm', ops + [op], '%s 수정' % it['no'], ' / '.join(note))
    return {'결과': '%s 수정. %s' % (it['no'], done), '바뀐 내용': note}


def add_issue_progress(a):
    st = state('rm')
    it = by_no(st['issues'], a.get('no'), '이슈')
    text = s(a.get('text')).strip()
    if not text:
        raise Bad('진행 내용(text)을 적어 주세요')
    h = {'id': uid(), 'date': ymd(a['date'], '날짜') if a.get('date') else today(), 'text': text, 'status': '', 'author': s(a.get('author')).strip() or 'AI', 'ts': int(time.time() * 1000)}
    ch = {'updatedAt': stamp()}
    if a.get('status') and pick(a['status'], STATUSES, '진행 상태') != rm_status(it):
        h['status'] = ch['status'] = pick(a['status'], STATUSES, '진행 상태')
        if h['status'] == '완료' and not it.get('closeDate'):
            ch['closeDate'] = h['date']
    done = STORE.commit('rm', [{'coll': 'issues', 'id': it['id'], 'set': ch, 'push': {'history': h}}], '%s 진행 이력 추가' % it['no'], clip(text) + (' / 상태: ' + h['status'] if h['status'] else ''))
    return {'결과': '%s 진행 이력 추가. %s' % (it['no'], done)}


# ---------------------------------------------------------------- AUDIT
AU_BASE = [
    {'key': 'date', 'label': '시행일', 'type': 'date', 'required': 1}, {'key': 'endDate', 'label': '종료일', 'type': 'date'},
    {'key': 'type', 'label': 'AUDIT 유형', 'type': 'list', 'list': 'types'}, {'key': 'scope', 'label': '범위', 'type': 'list', 'list': 'scopes'},
    {'key': 'purpose', 'label': '목적', 'type': 'list', 'list': 'purposes'}, {'key': 'topic', 'label': 'AUDIT 주제', 'type': 'text'},
    {'key': 'ours', 'label': '당사 참석자', 'type': 'text'}, {'key': 'theirs', 'label': '협력사 참석자', 'type': 'text'}, {'key': 'result', 'label': '판정', 'type': 'result'},
    {'key': 'score', 'label': '점수', 'type': 'number'}, {'key': 'full', 'label': '만점', 'type': 'number'}, {'key': 'summary', 'label': '주요 내용', 'type': 'textarea'},
    {'key': 'nextDate', 'label': '다음 AUDIT 예정일', 'type': 'date'}, {'key': 'memo', 'label': '메모 · 보고서 파일 위치', 'type': 'text'}]


def au_fields(st):
    return [f for f in ((st or {}).get('cfg') or {}).get('fields') or AU_BASE if f.get('type') not in ('supplier', 'mats', 'findings')]


def au_options(st, f):
    st = st or {}
    if f.get('type') == 'result':
        return (st.get('lists') or {}).get('results', ['PASS', 'FAIL'])
    if f.get('list') == 'purposes':
        return [p.get('name') for p in (st.get('lib') or {}).get('purposes', [])]
    if f.get('list'):
        return (st.get('lists') or {}).get(f['list'], [])
    return f.get('options') or [] if f.get('type') == 'select' else None


def au_get(a, k):
    return (a.get('cf') or {}).get(k) if k.startswith('c_') else a.get(k)


def au_path(k):
    return 'cf.' + k if k.startswith('c_') else k


def au_sup(st, sid):
    return find(st.get('suppliers') or [], sid) or {}


def au_cats(st, x):
    mats = {m.get('name'): m.get('category') for m in au_sup(st, x.get('supplierId')).get('materials') or []}
    return sorted({mats[n] for n in x.get('materials') or [] if mats.get(n)})


def undone(a):
    return [f for f in a.get('findings') or [] if f.get('status') != '완료']


def au_row(st, a):
    return slim({'번호': a.get('no'), '시행일': a.get('date'), '협력사': au_sup(st, a.get('supplierId')).get('name'), '원자재': ', '.join(a.get('materials') or []), '유형': a.get('type'), '범위': a.get('scope'),
                 '목적': a.get('purpose'), '판정': a.get('result') or '판정 전', '점수': '%s/%s' % (a['score'], a.get('full') or 100) if a.get('score') not in ('', None) else '', '지적': len(a.get('findings') or []) or None,
                 '미완료 지적': len(undone(a)) or None, '주요 내용': clip(a.get('summary')), '다음 예정일': a.get('nextDate'), '샘플': bool(a.get('sample')) or None})


def au_filter(st, a):
    out = []
    for x in st.get('audits') or []:
        sup = au_sup(st, x.get('supplierId')).get('name')
        if a.get('query') and not words_in(a['query'], sup, ' '.join(x.get('materials') or []), *([v for v in x.values() if isinstance(v, (str, int, float))] + [f.get('text') for f in x.get('findings') or []])):
            continue
        if not (like(sup, a.get('supplier')) and like(' '.join(x.get('materials') or []), a.get('material')) and like(x.get('type'), a.get('type')) and same(x.get('result') or '판정 전', a.get('result')) and in_range(x.get('date'), a)):
            continue
        if flag(a.get('open_only', False)) and not undone(x):
            continue
        out.append(x)
    return sorted(out, key=lambda i: (s(i.get('date')), s(i.get('no'))), reverse=True)


def search_audits(a):
    st = state('audit')
    return page(au_filter(st, a), a, lambda x: au_row(st, x))


def find_row(st, a, i, f, own=False):
    due = s(f.get('due'))
    late = (datetime.date.today() - datetime.date.fromisoformat(due)).days if f.get('status') != '완료' and re.match(r'^\d{4}-\d\d-\d\d$', due) else 0
    out = {} if own else {'AUDIT 번호': a.get('no'), '협력사': au_sup(st, a.get('supplierId')).get('name'), '시행일': a.get('date')}
    out.update({'지적 번호': i + 1, '내용': f.get('text'), '등급': f.get('grade'), '개선 기한': due, '상태': f.get('status'), '개선 내용': f.get('action'), '기한 지남': '%d일' % late if late > 0 else ''})
    return slim(out)


def get_audit(a):
    st = state('audit')
    x = by_no(st['audits'], a.get('no'), 'AUDIT')
    out, empty = {'번호': x.get('no'), '협력사': au_sup(st, x.get('supplierId')).get('name'), '원자재': ', '.join(x.get('materials') or []), '원자재 종류': ', '.join(au_cats(st, x))}, []
    for f in au_fields(st):
        v = au_get(x, f['key'])
        if f.get('type') == 'check':
            v = '예' if v else '아니요'
        if f['key'] == 'result':
            v = v or '판정 전'
        if v in ('', None):
            empty.append(f['label'])
        else:
            out[f['label']] = v
    out['지적사항'] = [find_row(st, x, i, f, True) for i, f in enumerate(x.get('findings') or [])]
    out['비어 있는 항목'] = empty
    return slim(out)


def au_supplier(st, name, new, ops):
    sups = st.get('suppliers') or []
    for x in sups:
        if norm(name) in (norm(x.get('name')), norm(x.get('code')) or None):
            return x
    if not s(name).strip():
        raise Bad('협력사(supplier)를 적어 주세요')
    if not new:
        near = close(name, [x.get('name') for x in sups])
        raise Bad('등록된 협력사에 "%s"이(가) 없습니다.%s 새 협력사가 맞으면 사용자에게 확인한 뒤 allow_new=true로 보내 주세요' % (name, ' 비슷한 이름: %s.' % ', '.join(near) if near else ''))
    x = {'id': uid('s'), 'name': s(name).strip(), 'code': '', 'chemical': True, 'contact': '', 'memo': '', 'materials': []}
    ops.append({'coll': 'suppliers', 'id': x['id'], 'add': x})
    return x


def au_materials(st, sup, names, cat, new, ops):
    names, out, have = names if isinstance(names, list) else re.split(r'\s*,\s*', s(names)), [], sup.get('materials') or []
    for n in [s(x).strip() for x in names]:
        if not n:
            continue
        hit = next((m['name'] for m in have if norm(m.get('name')) == norm(n)), None)
        if not hit:
            if not new:
                raise Bad('%s에 등록된 원자재에 "%s"이(가) 없습니다. 등록된 원자재: %s. 새 원자재가 맞으면 사용자에게 확인한 뒤 category와 allow_new=true를 함께 보내 주세요' % (sup['name'], n, ', '.join(m['name'] for m in have) or '없음'))
            hit = n
            ops.append({'coll': 'suppliers', 'id': sup['id'], 'push': {'materials': {'category': pick(cat, st['lists'].get('categories', []), '원자재 종류(category)'), 'name': n}}})
        if hit not in out:
            out.append(hit)
    return out


def au_values(st, a):
    return {f['key']: field_value(f, a[f['key']], au_options(st, f), True) for f in au_fields(st) if f['key'] in a}


def finding(st, f, old=None):
    ls, out = st.get('lists') or {}, {}
    gr, fs = ls.get('grades', []), ls.get('fstatus', [])
    if old is None:
        out = {'id': uid('f'), 'text': '', 'grade': (gr + [''])[1 if len(gr) > 1 else 0], 'due': '', 'status': (fs + [''])[0], 'action': ''}
    for k, label in (('text', '내용'), ('grade', '지적 등급'), ('due', '개선 기한'), ('status', '지적 상태'), ('action', '개선 내용')):
        if k not in f:
            continue
        v = s(f[k]).strip()
        out[k] = ymd(v, label) if k == 'due' and v else pick(v, gr if k == 'grade' else fs, label) if k in ('grade', 'status') and v else v
    if (old is None or 'text' in f) and not out.get('text'):
        raise Bad('지적 내용(text)을 적어 주세요')
    return out


def plan_state(st, p):
    if p.get('auditId') and find(st.get('audits') or [], p['auditId']):
        return '완료'
    if p.get('status') == '취소':
        return '취소'
    t = today()
    return '일정 지남' if ((p.get('endDate') or p['date']) < t if p.get('date') else p['ym'] < t[:7]) else '예정'


def create_audit(a):
    st, ops, new = state('audit'), [], flag(a.get('allow_new'))
    vals = au_values(st, a)
    if not vals.get('date'):
        raise Bad('시행일(date)이 필요합니다. 사용자에게 물어본 뒤 다시 보내 주세요')
    sup = au_supplier(st, a.get('supplier'), new, ops)
    mats = au_materials(st, sup, a.get('materials') or [], a.get('category'), new, ops)
    ls = st.get('lists') or {}
    scopes = ls.get('scopes') or ['']
    x = {'id': uid('a'), 'supplierId': sup['id'], 'materials': mats, 'type': (ls.get('types') or [''])[0], 'scope': 'QSA+QPA' if 'QSA+QPA' in scopes else scopes[0], 'purpose': '', 'date': '', 'endDate': '',
         'ours': '', 'theirs': '', 'result': '', 'score': None, 'full': 100, 'summary': '', 'nextDate': '', 'memo': '', 'topic': '', 'cf': {}}
    for k, v in vals.items():
        (x['cf'] if k.startswith('c_') else x)[k] = v
    x['full'] = x.get('full') or 100
    x['findings'] = [finding(st, f) for f in a.get('findings') or []]
    miss = []
    for f in (st.get('cfg') or {}).get('fields') or []:
        if f.get('required') and on_form(st['cfg'].get('layout'), f['key']) and f['key'] != 'supplierId' and au_get(x, f['key']) in ('', None, False, []):
            miss.append(f['label'])
    if miss:
        raise Bad('꼭 필요한 항목이 빠졌습니다: %s. 사용자에게 물어본 뒤 다시 보내 주세요' % ', '.join(miss))
    x['no'] = next_no('AU', x['date'], st['audits'])
    # 같은 달, 같은 협력사의 남은 일정이 하나면 이어서 완료로 (포털에서 등록할 때와 같음)
    plans = [p for p in st.get('plans') or [] if p.get('supplierId') == sup['id'] and p.get('ym') == x['date'][:7] and plan_state(st, p) in ('예정', '일정 지남')]
    link = ''
    if len(plans) == 1:
        x['planId'] = plans[0]['id']
        ops.append({'coll': 'plans', 'id': plans[0]['id'], 'set': {'auditId': x['id']}})
        link = ' %d월 일정을 완료로 표시했습니다.' % int(x['date'][5:7])
    ops.append({'coll': 'audits', 'id': x['id'], 'add': x})
    done = STORE.commit('audit', ops, '%s 등록' % x['no'], clip('%s · %s · %s' % (sup['name'], x['date'], x['type'])))
    x = find(state('audit')['audits'], x['id']) or x
    return {'결과': '%s 등록. %s.%s' % (x['no'], done, link), '등록 내용': au_row(state('audit'), x)}


def update_audit(a):
    st, ops, new = state('audit'), [], flag(a.get('allow_new'))
    x = by_no(st['audits'], a.get('no'), 'AUDIT')
    ch, note, sup = {}, [], au_sup(st, x.get('supplierId'))
    if s(a.get('supplier')).strip():
        sup = au_supplier(st, a['supplier'], new, ops)
        if sup['id'] != x.get('supplierId'):
            ch['supplierId'] = sup['id']
            note.append(diff('협력사', au_sup(st, x.get('supplierId')).get('name'), sup['name']))
    if 'materials' in a:
        mats = au_materials(st, sup, a['materials'] or [], a.get('category'), new, ops)
        if mats != (x.get('materials') or []):
            ch['materials'] = mats
            note.append(diff('원자재', ', '.join(x.get('materials') or []), ', '.join(mats)))
    fs = {f['key']: f for f in au_fields(st)}
    for k, v in au_values(st, a).items():
        old = au_get(x, k)
        if v == (False if old is None and v is False else '' if old is None and v == '' else old):
            continue
        if (k == 'date' or fs[k].get('required')) and v in ('', None):
            raise Bad('%s은(는) 꼭 입력하는 항목이라 비울 수 없습니다' % fs[k]['label'])
        ch[au_path(k)] = v
        note.append(diff(fs[k]['label'], old, v))
    if not ch and not ops:
        raise Bad('바뀌는 내용이 없습니다. 고칠 항목과 새 값을 보내 주세요. 지적사항은 save_finding으로 고칩니다')
    done = STORE.commit('audit', ops + [{'coll': 'audits', 'id': x['id'], 'set': ch}], '%s 수정' % x['no'], ' / '.join(note))
    return {'결과': '%s 수정. %s' % (x['no'], done), '바뀐 내용': note}


def save_finding(a):
    st = state('audit')
    x = by_no(st['audits'], a.get('audit_no'), 'AUDIT')
    fl, n = x.get('findings') or [], a.get('finding_no')
    if n in (None, '', 0):
        f, n = finding(st, a), len(fl) + 1
        done = STORE.commit('audit', [{'coll': 'audits', 'id': x['id'], 'push': {'findings': f}}], '%s 지적사항 추가' % x['no'], clip(f['text']))
        return {'결과': '%s에 지적 %d번 추가. %s' % (x['no'], n, done)}
    i = int(n) - 1
    if not 0 <= i < len(fl):
        raise Bad('%s에는 지적이 %d건 있습니다. finding_no는 1부터 시작합니다' % (x['no'], len(fl)))
    old, ch = fl[i], finding(st, a, fl[i])
    ch = {k: v for k, v in ch.items() if v != s(old.get(k))}
    if not ch:
        raise Bad('바뀌는 내용이 없습니다. text, grade, due, status, action 중 고칠 것을 보내 주세요')
    names = {'text': '내용', 'grade': '등급', 'due': '개선 기한', 'status': '상태', 'action': '개선 내용'}
    note = [diff(names[k], old.get(k), v) for k, v in ch.items()]
    done = STORE.commit('audit', [{'coll': 'audits', 'id': x['id'], 'sub': 'findings', 'subId': old.get('id'), 'at': i, 'was': old.get('text'), 'set': ch}], '%s 지적 %d번 수정' % (x['no'], i + 1), ' / '.join(note))
    return {'결과': '%s 지적 %d번 수정. %s' % (x['no'], i + 1, done), '바뀐 내용': note}


def finding_rows(st, a):
    rows = []
    for x in au_filter(st, {'supplier': a.get('supplier'), 'date_from': a.get('date_from'), 'date_to': a.get('date_to')}):
        for i, f in enumerate(x.get('findings') or []):
            if not (words_in(a.get('query'), f.get('text'), f.get('action'), x.get('no')) and same(f.get('grade'), a.get('grade'))):
                continue
            if flag(a.get('open_only', False)) and f.get('status') == '완료' or flag(a.get('overdue_only', False)) and not (f.get('status') != '완료' and f.get('due') and f['due'] < today()):
                continue
            rows.append((x, i, f))
    return sorted(rows, key=lambda r: (r[2].get('status') == '완료', s(r[2].get('due')) or '9999'))


def search_findings(a):
    st = state('audit')
    return page(finding_rows(st, dict(a, open_only=a.get('open_only', True))), a, lambda r: find_row(st, *r))


def plan_row(st, p):
    au = find(st.get('audits') or [], p.get('auditId')) if p.get('auditId') else None
    return slim({'plan_id': p.get('id'), '월': p.get('ym'), '방문일': p.get('date') or '미정', '종료일': p.get('endDate'), '협력사': au_sup(st, p.get('supplierId')).get('name'), '원자재': ', '.join(p.get('materials') or []), '구분': p.get('kind'),
                 '주제': p.get('topic'), '참석자': p.get('ours'), '비고': p.get('memo'), '상태': plan_state(st, p), 'AUDIT 번호': (au or {}).get('no'), '샘플': bool(p.get('sample')) or None})


def plan_filter(st, a):
    lo, hi = (ym(a[k], k) if a.get(k) else '' for k in ('month_from', 'month_to'))
    out = [p for p in st.get('plans') or [] if not (lo and p['ym'] < lo or hi and p['ym'] > hi) and like(au_sup(st, p.get('supplierId')).get('name'), a.get('supplier')) and same(plan_state(st, p), a.get('state'))]
    return sorted(out, key=lambda p: (p['ym'], p.get('date') or '9999'))


def search_plans(a):
    st = state('audit')
    return page(plan_filter(st, a), a, lambda p: plan_row(st, p))


def save_plan(a):
    st, ops, new = state('audit'), [], flag(a.get('allow_new'))
    old = None
    if a.get('plan_id'):
        old = find(st.get('plans') or [], a['plan_id'])
        if not old:
            raise Bad('그 plan_id의 일정이 없습니다. search_plans로 다시 찾아 주세요')
    p = dict(old) if old else {'id': uid('p'), 'ym': '', 'date': '', 'endDate': '', 'supplierId': '', 'materials': [], 'kind': ((st.get('lists') or {}).get('planKinds') or [''])[0], 'topic': '', 'ours': '', 'memo': '', 'status': '예정', 'auditId': None}
    for k in ('topic', 'ours', 'memo'):
        if k in a:
            p[k] = s(a[k]).strip()
    if a.get('kind'):
        p['kind'] = pick(a['kind'], st['lists'].get('planKinds', []), '일정 구분')
    if a.get('month') and ym(a['month']) != p['ym']:
        p.update(ym=ym(a['month']), date='', endDate='')
    if 'date' in a:
        p['date'] = ymd(a['date'], '방문일') if a['date'] else ''
        p['ym'] = p['date'][:7] or p['ym']
        p['endDate'] = '' if not p['date'] or p.get('endDate') and p['endDate'] < p['date'] else p.get('endDate', '')
    if 'end_date' in a:
        p['endDate'] = ymd(a['end_date'], '종료일') if a['end_date'] else ''
    if not p['ym']:
        raise Bad('예정 월(month) 또는 방문일(date)이 필요합니다')
    if p.get('endDate') and (not p['date'] or p['endDate'] < p['date']):
        raise Bad('종료일이 방문일보다 빠르거나 방문일이 없습니다')
    if s(a.get('supplier')).strip() or not old:
        p['supplierId'] = au_supplier(st, a.get('supplier'), new, ops)['id']
    if 'materials' in a:
        sup = find([o['add'] for o in ops if 'add' in o] + (st.get('suppliers') or []), p['supplierId']) or {'id': '', 'name': '', 'materials': []}
        p['materials'] = au_materials(st, sup, a['materials'] or [], a.get('category'), new, ops)
    if 'cancel' in a:
        if old and plan_state(st, old) == '완료':
            raise Bad('이미 AUDIT 이력과 이어진 일정이라 취소할 수 없습니다')
        p['status'] = '취소' if flag(a['cancel']) else '예정'
    name = au_sup(st, p['supplierId']).get('name') or s(a.get('supplier')).strip()
    where = '%s %s' % (name, p['date'] or p['ym'])
    if not old:
        done = STORE.commit('audit', ops + [{'coll': 'plans', 'id': p['id'], 'add': p}], 'AUDIT 일정 등록', where)
        return {'결과': 'AUDIT 일정 등록. ' + done, '일정': plan_row(state('audit'), p)}
    if p['ym'] > old['ym'] and not p.get('from'):
        p['from'] = old['ym']
    ch = {k: v for k, v in p.items() if v != old.get(k)}
    if not ch and not ops:
        raise Bad('바뀌는 내용이 없습니다. 고칠 항목과 새 값을 보내 주세요')
    names = {'ym': '월', 'date': '방문일', 'endDate': '종료일', 'kind': '구분', 'topic': '주제', 'ours': '참석자', 'memo': '비고', 'status': '상태'}
    note = [diff(names[k], old.get(k), v) for k, v in ch.items() if k in names]
    done = STORE.commit('audit', ops + [{'coll': 'plans', 'id': p['id'], 'set': ch}], 'AUDIT 일정 수정', ' / '.join([where] + note))
    return {'결과': 'AUDIT 일정 수정. ' + done, '일정': plan_row(state('audit'), p)}


def search_suppliers(a):
    st, rows = state('audit'), []
    for x in st.get('suppliers') or []:
        ms = x.get('materials') or []
        if words_in(a.get('query'), x.get('name'), x.get('code'), x.get('contact'), x.get('memo'), ' '.join(s(m.get('name')) for m in ms)) and (not a.get('category') or any(same(m.get('category'), a['category']) for m in ms)):
            rows.append(x)

    def show(x):
        al = au_filter(st, {})
        al = [y for y in al if y.get('supplierId') == x['id']]
        nx = [p for p in plan_filter(st, {}) if p.get('supplierId') == x['id'] and plan_state(st, p) == '예정']
        return slim({'협력사': x.get('name'), '업체 코드': x.get('code'), '담당': x.get('contact'), '메모': x.get('memo'), '원자재': ['%s (%s)' % (m.get('name'), m.get('category')) if m.get('category') else m.get('name') for m in x.get('materials') or []],
                     'AUDIT 횟수': len(al), '최근 AUDIT': '%s %s %s' % (al[0].get('no'), al[0].get('date'), al[0].get('result') or '판정 전') if al else '', '다음 일정': (nx[0].get('date') or nx[0]['ym']) if nx else '', '샘플': bool(x.get('sample')) or None})
    return page(sorted(rows, key=lambda x: s(x.get('name'))), a, show)


# ---------------------------------------------------------------- 함께 쓰는 것
GROUPS = {
    'issues': {'month': '월', 'status': '상태', 'category': '원자재 종류', 'material': '원자재', 'supplier': '협력사', 'source': '구분', 'plant': '공장', 'issueType': '이슈 유형', 'severity': '심각도', 'owner': '담당자', 'report8d': '8D'},
    'audits': {'month': '월', 'result': '판정', 'supplier': '협력사', 'type': '유형', 'scope': '범위', 'purpose': '목적', 'category': '원자재 종류'},
    'findings': {'grade': '등급', 'status': '상태', 'supplier': '협력사', 'month': '월'},
    'plans': {'month': '월', 'state': '상태', 'supplier': '협력사', 'kind': '구분'}}


def summarize(a):
    what = a.get('what') if a.get('what') in GROUPS else None
    if not what:
        raise Bad('what은 issues, audits, findings, plans 중 하나로 보내 주세요')
    by = a.get('group_by')
    if by not in GROUPS[what]:
        raise Bad('%s는 이렇게 묶을 수 있습니다: %s' % (what, ', '.join('%s(%s)' % x for x in GROUPS[what].items())))
    if what == 'issues':
        st = state('rm')
        rows = rm_filter(st, a)
        key = {'month': lambda i: s(i.get('reportDate'))[:7], 'status': rm_status, 'category': lambda i: rm_mat(st, i).get('category'), 'material': lambda i: rm_mat(st, i).get('name')}.get(by, lambda i: i.get(by))
    else:
        st = state('audit')
        name = lambda x: au_sup(st, x.get('supplierId')).get('name')
        if what == 'audits':
            rows = au_filter(st, a)
            key = {'month': lambda x: s(x.get('date'))[:7], 'result': lambda x: x.get('result') or '판정 전', 'supplier': name, 'category': lambda x: au_cats(st, x)}.get(by, lambda x: x.get(by))
        elif what == 'findings':
            rows = finding_rows(st, a)
            key = {'month': lambda r: s(r[0].get('date'))[:7], 'supplier': lambda r: name(r[0])}.get(by, lambda r: r[2].get(by))
        else:
            rows = plan_filter(st, dict(a, month_from=s(a.get('date_from'))[:7], month_to=s(a.get('date_to'))[:7]))
            key = {'month': lambda p: p['ym'], 'state': lambda p: plan_state(st, p), 'supplier': name}.get(by, lambda p: p.get(by))
    n = {}
    for r in rows:
        ks = key(r)
        for k in ks if isinstance(ks, list) else [ks]:
            n[s(k) or '(빈칸)'] = n.get(s(k) or '(빈칸)', 0) + 1
    order = sorted(n.items()) if by == 'month' else sorted(n.items(), key=lambda x: -x[1])
    return {'전체 건수': len(rows), GROUPS[what][by] + '별 건수': dict(order)}


def portal_info(a):
    rm, au = STORE.snap['rm'], STORE.snap['audit']
    if not rm and not au:
        state('rm')

    def form(st, fields, options, layout):
        out = []
        for f in fields(st):
            o = options(st, f)
            out.append(slim({'항목': f['key'], '이름': f.get('label'), '필수': bool(f.get('required')) or None, '등록 창에 없음': None if on_form(layout, f['key']) else True, '선택지': o}))
        return out
    out = {'오늘': today(), '포털': '열려 있음' if STORE.live() else '닫혀 있음 (자료는 %s 기준)' % (STORE.synced or '알 수 없음')}
    if rm:
        out['원자재 issue'] = {'이슈': len(rm['issues']), '진행중': sum(rm_status(i) == '진행중' for i in rm['issues']), '원자재 종류': (rm.get('lists') or {}).get('categories'),
                             '원자재': ['%s | %s | %s' % (m.get('category'), m.get('name'), ', '.join(x.get('name', '') for x in m.get('suppliers') or [])) for m in (rm.get('materials') or [])[:300]], '입력 항목': form(rm, rm_fields, rm_options, rm.get('layout'))}
    if au:
        ls = au.get('lists') or {}
        out['AUDIT'] = {'AUDIT': len(au['audits']), '일정': len(au.get('plans') or []), '협력사': [x.get('name') for x in au.get('suppliers') or []], '원자재 종류': ls.get('categories'), '지적 등급': ls.get('grades'), '지적 상태': ls.get('fstatus'),
                        '일정 구분': ls.get('planKinds'), '입력 항목': form(au, au_fields, au_options, (au.get('cfg') or {}).get('layout'))}
    return out


# ---------------------------------------------------------------- 도구 목록
def P(desc, t='string', **kw):
    return dict({'type': t, 'description': desc}, **kw)


def form_props(st, fields, options, layout, create):
    out = {}
    for f in fields(st):
        if st and create and not on_form(layout, f['key']):
            continue
        o, t = options(st, f), f.get('type')
        d = f.get('label') or f['key']
        if create and f.get('required'):
            d += ' (필수)'
        if o:
            d += '. 선택지: ' + ', '.join(o)
        elif t == 'date':
            d += '. YYYY-MM-DD'
        out[f['key']] = P(d, 'boolean' if t == 'check' else 'number' if t == 'number' else 'string')
    return out


def tools():
    rm, au = STORE.snap['rm'], STORE.snap['audit']
    rl, al = (rm or {}).get('layout'), ((au or {}).get('cfg') or {}).get('layout')
    lim = {'limit': P('한 번에 받을 건수 (기본 30, 최대 200)', 'integer'), 'offset': P('건너뛸 건수', 'integer')}
    dates = {'date_from': P('이 날짜부터. YYYY-MM-DD'), 'date_to': P('이 날짜까지. YYYY-MM-DD')}
    new = {'allow_new': P('등록돼 있지 않은 이름을 새로 만들 때만 true. 먼저 사용자에게 확인하세요', 'boolean')}
    fd = {'text': P('지적 내용'), 'grade': P('등급'), 'due': P('개선 기한. YYYY-MM-DD'), 'status': P('상태 (예: 개선 중, 완료)'), 'action': P('개선 내용')}
    mats = {'materials': P('원자재 이름들 (그 협력사에 등록된 원자재)', 'array', items={'type': 'string'})}
    rm_f = {'status': P('진행중 또는 완료'), 'category': P('원자재 종류'), 'material': P('원자재 이름 일부'), 'supplier': P('협력사 이름 일부'), 'source': P('구분 (예: VOC, 수입검사 불량)'), 'plant': P('공장'),
            'issueType': P('이슈 유형'), 'severity': P('심각도: 상, 중, 하'), 'owner': P('담당자'), 'report8d': P('8D 상태: 미요청, 요청, 회신완료')}
    au_f = {'supplier': P('협력사 이름 일부'), 'material': P('원자재 이름 일부'), 'type': P('AUDIT 유형 일부'), 'result': P('판정: PASS, FAIL, 판정 전 등')}

    def T(fn, title, desc, props, req=(), write=False):
        return fn, {'name': fn.__name__, 'title': title, 'description': desc, 'inputSchema': {'type': 'object', 'properties': props, 'required': list(req)},
                    'annotations': {'title': title, 'readOnlyHint': not write, 'destructiveHint': False, 'idempotentHint': not write, 'openWorldHint': False}}
    return [
        T(portal_info, '포털 구성 보기', '입력 항목·필수 여부·선택지, 등록된 원자재와 협력사 이름, 전체 건수를 봅니다. 등록하기 전에 정확한 이름과 선택지를 확인할 때 쓰세요.', {}),
        T(search_issues, '원자재 이슈 찾기', '원자재 품질 이슈를 조건으로 찾습니다. 최근 등록일 순입니다.', dict({'query': P('찾을 말. 번호·내용·Lot·진행 이력까지 찾고, 띄어 쓰면 모두 들어 있는 것만 나옵니다')}, **dict(rm_f, **dict(dates, **lim)))),
        T(get_issue, '원자재 이슈 자세히', '이슈 한 건의 모든 항목과 진행 이력을 봅니다.', {'no': P('이슈 번호. 예: RM-2026-001')}, ['no']),
        T(create_issue, '원자재 이슈 등록', '새 이슈를 등록합니다. 번호는 자동으로 매깁니다. 모르는 값은 지어내지 말고 사용자에게 물어보세요.',
          dict({'material': P('원자재 이름 (필수)'), 'category': P('원자재 종류. 같은 이름이 여러 종류에 있거나 새 원자재일 때 필요'), 'supplier': P('협력사 이름 (필수)'), 'itemCode': P('품목코드 (새 협력사일 때)')},
               **dict(form_props(rm, rm_fields, rm_options, rl, True), **new)), ['material', 'supplier', 'description'], True),
        T(update_issue, '원자재 이슈 수정', '이슈의 항목을 고칩니다. 보낸 항목만 바뀝니다. 진행 상황을 덧붙일 때는 add_issue_progress를 쓰세요.',
          dict({'no': P('이슈 번호'), 'material': P('바꿀 원자재 이름'), 'category': P('원자재 종류'), 'supplier': P('바꿀 협력사 이름')}, **dict(form_props(rm, rm_fields, rm_options, rl, False), **new)), ['no'], True),
        T(add_issue_progress, '이슈 진행 이력 추가', '이슈에 진행 내용을 한 줄 더합니다. 상태도 함께 바꿀 수 있습니다.',
          {'no': P('이슈 번호'), 'text': P('진행 내용'), 'date': P('날짜. 비우면 오늘'), 'status': P('바꿀 상태: 진행중 또는 완료'), 'author': P('작성자. 비우면 AI')}, ['no', 'text'], True),
        T(search_audits, 'AUDIT 이력 찾기', '협력사 AUDIT 이력을 조건으로 찾습니다. 최근 시행일 순입니다.', dict({'query': P('찾을 말. 번호·내용·지적사항까지 찾습니다')}, **dict(au_f, open_only=P('개선이 끝나지 않은 지적이 있는 것만', 'boolean'), **dict(dates, **lim)))),
        T(get_audit, 'AUDIT 자세히', 'AUDIT 한 건의 모든 항목과 지적사항을 봅니다.', {'no': P('AUDIT 번호. 예: AU-2026-001')}, ['no']),
        T(create_audit, 'AUDIT 이력 등록', '다녀온 AUDIT을 등록합니다. 같은 달 그 협력사의 일정이 하나면 자동으로 완료 처리됩니다. 앞으로의 일정은 save_plan을 쓰세요. 모르는 값은 지어내지 말고 사용자에게 물어보세요.',
          dict({'supplier': P('협력사 이름 (필수)'), 'category': P('원자재 종류. 새 원자재일 때 필요'), 'findings': P('지적사항들', 'array', items={'type': 'object', 'properties': fd, 'required': ['text']})},
               **dict(mats, **dict(form_props(au, au_fields, au_options, al, True), **new))), ['supplier', 'date'], True),
        T(update_audit, 'AUDIT 이력 수정', 'AUDIT의 항목을 고칩니다. 보낸 항목만 바뀝니다. 지적사항은 save_finding으로 고칩니다.',
          dict({'no': P('AUDIT 번호'), 'supplier': P('바꿀 협력사 이름'), 'category': P('원자재 종류. 새 원자재일 때 필요')}, **dict(mats, **dict(form_props(au, au_fields, au_options, al, False), **new))), ['no'], True),
        T(search_findings, '지적사항 찾기', 'AUDIT 지적사항을 개선 기한이 빠른 순으로 봅니다. 기본은 개선이 끝나지 않은 것만 나옵니다.',
          dict({'query': P('찾을 말'), 'supplier': P('협력사 이름 일부'), 'grade': P('등급'), 'open_only': P('개선이 끝나지 않은 것만 (기본 true)', 'boolean'), 'overdue_only': P('개선 기한이 지난 것만', 'boolean')}, **dict(dates, **lim))),
        T(save_finding, '지적사항 추가·수정', 'AUDIT에 지적사항을 더하거나 고칩니다. finding_no를 비우면 새로 더합니다.', dict({'audit_no': P('AUDIT 번호'), 'finding_no': P('고칠 지적 번호 (get_audit에 나오는 번호)', 'integer')}, **fd), ['audit_no'], True),
        T(search_plans, 'AUDIT 일정 찾기', 'AUDIT 일정을 봅니다.', dict({'month_from': P('이 달부터. YYYY-MM'), 'month_to': P('이 달까지. YYYY-MM'), 'supplier': P('협력사 이름 일부'), 'state': P('예정, 일정 지남, 완료, 취소')}, **lim)),
        T(save_plan, 'AUDIT 일정 등록·수정', 'AUDIT 일정을 새로 넣거나 고칩니다. plan_id를 비우면 새로 넣습니다.',
          dict({'plan_id': P('고칠 일정 (search_plans에 나오는 값)'), 'supplier': P('협력사 이름 (새 일정이면 필수)'), 'month': P('예정 월. YYYY-MM. 방문일이 미정일 때'), 'date': P('방문일. YYYY-MM-DD'), 'end_date': P('종료일 (여러 날일 때)'),
                'kind': P('구분 (예: 정기, 승인)'), 'topic': P('AUDIT 주제'), 'ours': P('당사 참석자'), 'memo': P('비고'), 'cancel': P('true면 취소로 표시, false면 취소를 풂', 'boolean'), 'category': P('원자재 종류. 새 원자재일 때 필요')}, **dict(mats, **new)), (), True),
        T(search_suppliers, '협력사 찾기', '협력사와 담당·원자재·AUDIT 횟수·최근 결과를 봅니다.', dict({'query': P('협력사·원자재·담당자 이름 일부'), 'category': P('원자재 종류')}, **lim)),
        T(summarize, '건수 집계', '이슈·AUDIT·지적사항·일정을 월, 협력사, 상태 등으로 묶어 건수를 셉니다. 개수나 추이를 물으면 이걸 쓰세요.',
          dict({'what': P('무엇을 셀지', enum=list(GROUPS)), 'group_by': P('무엇으로 묶을지. ' + ' / '.join('%s: %s' % (k, ', '.join(v)) for k, v in GROUPS.items())), 'query': P('찾을 말')}, **dict(rm_f, **dict(au_f, open_only=P('개선이 끝나지 않은 지적만', 'boolean'), **dates))), ['what', 'group_by'])]


# ---------------------------------------------------------------- MCP
class RpcError(Exception):
    def __init__(self, code, msg, data=None, http=200):
        Exception.__init__(self, msg)
        self.body = {'code': code, 'message': msg}
        if data is not None:
            self.body['data'] = data
        self.http = http


INFO = {'name': 'sqe-portal', 'title': '동욱용 포털', 'version': VERSION}
GUIDE = ('동욱용 포털의 원자재 품질 이슈와 협력사 AUDIT 자료를 조회·등록·수정합니다. 등록이나 수정을 하기 전에 바꿀 내용을 사용자에게 보여 주고 확인받으세요. '
         '모르는 값은 지어내지 말고 물어보세요. 삭제는 할 수 없으니 포털에서 직접 하도록 안내하세요. "샘플" 표시가 있는 것은 연습용 가상 자료입니다.')


def rpc(method, params, modern):
    extra = {'resultType': 'complete'} if modern else {}
    fresh = {'ttlMs': 0, 'cacheScope': 'private'} if modern else {}
    if method == 'initialize':
        v = params.get('protocolVersion')
        return {'protocolVersion': v if v in OLD_PROTOCOLS else OLD_PROTOCOLS[0], 'capabilities': {'tools': {}}, 'serverInfo': INFO, 'instructions': GUIDE}
    if method == 'server/discover':
        return dict({'supportedVersions': list(NEW_PROTOCOLS + OLD_PROTOCOLS), 'capabilities': {'tools': {}}, 'instructions': GUIDE, '_meta': {'io.modelcontextprotocol/serverInfo': INFO}}, **dict(extra, **fresh))
    if method == 'ping':
        return extra
    if method == 'tools/list':
        with STORE.cv:
            return dict({'tools': [t[1] for t in tools()]}, **dict(extra, **fresh))
    if method == 'tools/call':
        fn = next((t[0] for t in tools() if t[1]['name'] == params.get('name')), None)
        if not fn:
            raise RpcError(-32602, '없는 도구입니다: %s' % params.get('name'))
        args, bad = params.get('arguments') or {}, False
        try:
            with STORE.cv:
                out = json.dumps(fn({k: v for k, v in args.items() if v is not None}), ensure_ascii=False)
        except Bad as e:
            out, bad = str(e), True
        except Exception as e:      # 자료 모양이 예상과 다를 때도 AI에게 이유를 알려 준다
            log_error()
            out, bad = '처리하지 못했습니다 (%s: %s)' % (type(e).__name__, e), True
        return dict({'content': [{'type': 'text', 'text': out}], 'isError': bad}, **extra)
    raise RpcError(-32601, '지원하지 않는 요청입니다: %s' % method, http=404 if modern else 200)


def handle_rpc(msg, headers):
    """요청 하나 → (HTTP 상태, 답). 알림이면 답이 없다"""
    if not isinstance(msg, dict) or msg.get('jsonrpc') != '2.0' or not isinstance(msg.get('method'), str):
        if isinstance(msg, dict) and ('result' in msg or 'error' in msg):
            return 202, None
        return 400, {'jsonrpc': '2.0', 'id': None, 'error': {'code': -32600, 'message': 'JSON-RPC 요청이 아닙니다'}}
    if 'id' not in msg:
        return 202, None
    try:
        params = msg.get('params') or {}
        if not isinstance(params, dict):
            raise RpcError(-32602, 'params는 객체여야 합니다', http=400)
        meta = params.get('_meta') if isinstance(params.get('_meta'), dict) else {}
        v = meta.get('io.modelcontextprotocol/protocolVersion')
        if v is not None:
            if headers.get('MCP-Protocol-Version', v) != v or headers.get('Mcp-Method', msg['method']) != msg['method']:
                raise RpcError(-32020, '머리글과 요청 내용이 다릅니다', http=400)
            if v not in NEW_PROTOCOLS:
                raise RpcError(-32022, 'Unsupported protocol version', {'supported': list(NEW_PROTOCOLS + OLD_PROTOCOLS), 'requested': s(v)}, 400)
        return 200, {'jsonrpc': '2.0', 'id': msg['id'], 'result': rpc(msg['method'], params, v is not None)}
    except RpcError as e:
        return e.http, {'jsonrpc': '2.0', 'id': msg['id'], 'error': e.body}


def log_error():
    try:
        with open(os.path.join(DATA, 'error.log'), 'a', encoding='utf-8') as f:
            f.write('[%s] %s\n' % (stamp(), traceback.format_exc()))
    except OSError:
        pass


# ---------------------------------------------------------------- 웹 서버
class Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    server_version = 'sqe-mcp'
    sys_version = ''
    timeout = 120
    disable_nagle_algorithm = True
    cfg = {}
    streams = {}      # 예전 접속 방식(SSE)으로 붙은 AI들

    def log_message(self, *a):      # 창에 찍지 않는다 (윈도우 창에서 글자를 고르는 동안 멈추는 것을 막기 위해)
        pass

    def reply(self, code, obj=None, extra=()):
        data = b'' if obj is None else json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        origin = self.headers.get('Origin')
        if origin and self.origin_ok(origin):
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Vary', 'Origin')
        for k, v in extra:
            self.send_header(k, v)
        if data:
            self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def is_portal(self):
        return self.path.startswith('/portal/')

    def origin_ok(self, origin):
        # 포털 통로는 포털 화면에서만. MCP 통로는 주소의 비밀 글자로 확인하므로 웹으로 쓰는 회사 AI도 받는다
        return not self.is_portal() or origin in PORTAL_ORIGINS or bool(re.match(r'^http://(localhost|127\.0\.0\.1)(:\d+)?$', origin))

    def key_ok(self, given):
        return hmac.compare_digest(s(given).encode('utf-8'), self.cfg['key'].encode('utf-8'))

    def body(self):
        if 'chunked' in s(self.headers.get('Transfer-Encoding')).lower():
            out, size = [], 0
            while True:
                n = int(self.rfile.readline(100).split(b';')[0].strip() or b'0', 16)
                size += n
                if size > MAX_BODY:
                    raise ValueError('too big')
                if not n:
                    while self.rfile.readline(1000).strip():
                        pass
                    return b''.join(out)
                out.append(self.rfile.read(n))
                self.rfile.readline(10)
        n = int(self.headers.get('Content-Length') or 0)
        if n > MAX_BODY:
            raise ValueError('too big')
        return self.rfile.read(n)

    def do_OPTIONS(self):
        if not self.origin_ok(s(self.headers.get('Origin'))):
            return self.reply(403)
        self.reply(204, None, [('Access-Control-Allow-Methods', 'POST, GET, OPTIONS'), ('Access-Control-Allow-Headers', self.headers.get('Access-Control-Request-Headers') or 'content-type'),
                               ('Access-Control-Allow-Private-Network', 'true'), ('Access-Control-Max-Age', '600')])

    def do_GET(self):
        path = self.path.split('?')[0]
        m = re.match(r'^/sse/([^/]+)/?$', path)
        if m and self.command == 'GET':
            return self.sse(m.group(1)) if self.key_ok(m.group(1)) else self.reply(401, {'error': '주소가 맞지 않습니다'})
        if path == '/':
            return self.reply(200, {'name': '동욱용 포털 MCP', 'version': VERSION})
        self.reply(405 if path.startswith('/mcp') else 404, {'error': '이 주소는 MCP 연결에 등록해서 씁니다'}, [('Allow', 'POST')] if path.startswith('/mcp') else [])

    do_DELETE = do_GET

    def sse(self, key):
        """예전 접속 방식(HTTP+SSE)만 되는 AI용. 답을 이 통로로 보낸다"""
        sid, q = secrets.token_hex(8), queue.Queue()
        self.streams[sid] = q
        self.close_connection = True
        try:
            self.send_response(200)
            self.send_header('Content-Type', 'text/event-stream; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Connection', 'close')
            if self.headers.get('Origin'):
                self.send_header('Access-Control-Allow-Origin', self.headers['Origin'])
            self.end_headers()
            self.wfile.write(('event: endpoint\ndata: /sse/%s/%s\n\n' % (key, sid)).encode('ascii'))
            while True:
                try:
                    text = 'event: message\ndata: %s\n\n' % json.dumps(q.get(timeout=15), ensure_ascii=False)
                except queue.Empty:
                    text = ': ping\n\n'
                self.wfile.write(text.encode('utf-8'))
        except OSError:
            pass
        finally:
            self.streams.pop(sid, None)

    def do_POST(self):
        try:
            raw = self.body()
        except (ValueError, OSError):
            self.close_connection = True
            return self.reply(413, {'error': '요청이 너무 큽니다'})
        m = re.match(r'^/(mcp|portal|sse)(?:/([^/?]*))?(?:/(\w+))?/?(?:\?.*)?$', self.path)
        if not m:
            return self.reply(404, {'error': '없는 주소입니다'})
        area, key, act = m.groups()
        bearer = re.match(r'^Bearer\s+(.+)$', s(self.headers.get('Authorization')), re.I)
        if not (self.key_ok(key) or area == 'mcp' and bearer and self.key_ok(bearer.group(1).strip())):
            return self.reply(401, {'error': '주소가 맞지 않습니다. 연결 프로그램 창에 나온 주소를 끝까지 넣어 주세요'})
        try:
            msg = json.loads(raw.decode('utf-8'))
        except ValueError:
            return self.reply(400, {'jsonrpc': '2.0', 'id': None, 'error': {'code': -32700, 'message': 'JSON을 읽지 못했습니다'}})
        try:
            if area == 'portal':
                return self.portal(act, msg if isinstance(msg, dict) else {})
            if area == 'sse':
                q = self.streams.get(act)
                if not q:
                    return self.reply(404, {'error': '끊어진 접속입니다. 다시 연결해 주세요'})
                self.reply(202)
                out = handle_rpc(msg, self.headers)[1]
                return q.put(out) if out else None
            if isinstance(msg, list):       # 2025-03-26 규격의 묶음 요청
                outs = [o for _, o in (handle_rpc(x, self.headers) for x in msg) if o]
                return self.reply(200, outs) if outs else self.reply(202)
            code, out = handle_rpc(msg, self.headers)
            self.reply(code, out)
        except (BrokenPipeError, ConnectionError):
            self.close_connection = True
        except Exception:
            log_error()
            self.reply(500, {'error': '연결 프로그램에서 오류가 났습니다 (sqe_mcp_data/error.log)'})

    def gone(self):
        """상대가 접속을 끊었는지"""
        try:
            return bool(select.select([self.connection], [], [], 0)[0]) and not self.connection.recv(1, socket.MSG_PEEK)
        except (OSError, ValueError):
            return True

    def portal(self, act, b):
        """포털 화면과 자료를 주고받는 통로. 이 PC에서 연 포털만 쓸 수 있다"""
        if self.client_address[0] not in ('127.0.0.1', '::1') or not self.origin_ok(self.headers.get('Origin') or 'null'):
            return self.reply(403, {'error': '이 PC에서 연 포털만 연결할 수 있습니다'})
        client = s(b.get('client'))
        if act == 'hello' and client:
            out = STORE.hello(client, bool(b.get('take')))
            if out:
                out['urls'] = self.cfg['urls']
            return self.reply(200 if out else 409, out or {'error': 'other'})
        if act not in ('push', 'wait', 'bye') or client != STORE.client:
            return self.reply(409, {'error': 'other'})
        if act != 'wait':
            STORE.push(b) if act == 'push' else STORE.bye()
            return self.reply(200, {})
        out = STORE.wait(client, b.get('after') or {}, self.gone)
        self.reply(200 if out else 409, out or {'error': 'other'})


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = os.name != 'nt'      # 윈도우에서는 같은 포트를 두 프로그램이 함께 열어 버리므로 끈다

    def server_bind(self):      # 기본 동작은 PC 이름을 DNS로 찾느라 회사망에서 몇 초씩 걸릴 수 있다
        socketserver.TCPServer.server_bind(self)
        self.server_name, self.server_port = self.server_address[:2]

    def handle_error(self, request, client_address):
        if not isinstance(sys.exc_info()[1], (ConnectionError, socket.timeout)):
            log_error()


# ---------------------------------------------------------------- 시작
def lan_ip():
    k = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        k.connect(('10.255.255.255', 1))      # 실제로 보내지는 않고, 회사망 쪽 주소만 알아낸다
        return k.getsockname()[0]
    except OSError:
        return ''
    finally:
        k.close()


def ask_where():
    print('회사 AI가 어디에서 접속하나요?\n')
    print('  1. 이 PC에 설치해서 쓰는 AI 프로그램')
    print('  2. 웹으로 쓰는 회사 AI (사내 서버에서 이 PC로 접속)\n')
    while True:
        v = input('번호를 적고 Enter (모르면 1): ').strip() or '1'
        if v in ('1', '2'):
            print()
            return v == '2'


def main(argv):
    global STORE
    os.makedirs(DATA, exist_ok=True)
    cfg = read_json('config.json', {})
    first = not cfg.get('key')
    if first or '--newkey' in argv:
        cfg['key'] = secrets.token_hex(16)
    if '--port' in argv:
        cfg['port'] = int(argv[argv.index('--port') + 1])
    cfg.setdefault('port', 8790)
    if 'lan' not in cfg or '--setup' in argv:
        cfg['lan'] = ask_where()
    write_json('config.json', cfg)
    STORE = Store()
    try:
        srv = Server(('0.0.0.0' if cfg['lan'] else '127.0.0.1', cfg['port']), Handler)
    except OSError as e:
        print('%d번 포트를 열지 못했습니다. 이미 켜져 있는 창이 있는지 확인해 주세요.\n다른 프로그램이 쓰는 포트라면  python sqe_mcp.py --port 8791  로 실행하세요.\n(%s)' % (cfg['port'], e))
        return 1
    url = 'http://%s:' + str(cfg['port']) + '/mcp/' + cfg['key']
    here = url % '127.0.0.1'
    ip = lan_ip() if cfg['lan'] else ''
    urls = [url % h for h in ([ip] if ip and not ip.startswith('127.') else []) + [socket.gethostname()]] if cfg['lan'] else [here]
    Handler.cfg = dict(cfg, urls=urls)
    print('동욱용 포털 MCP가 켜졌습니다. 쓰는 동안 이 창을 닫지 마세요.\n')
    print('포털에 붙여 넣을 주소\n  %s\n' % here)
    print('회사 AI에 등록할 주소%s\n  %s\n' % (' (둘 중 하나만)' if len(urls) > 1 else '', '\n  '.join(urls)))
    if cfg['lan']:
        print('윈도우 방화벽이 물으면 "액세스 허용"을 누르세요. 회사 서버가 이 PC에 접속할 수 있어야 합니다.')
    print('이 주소를 아는 사람은 자료를 보고 고칠 수 있으니 다른 사람에게 알려 주지 마세요.')
    if first and os.name == 'nt':
        try:
            subprocess.run('clip', input=here.encode('ascii'), shell=True, timeout=5)
            print('포털에 붙여 넣을 주소를 복사해 두었습니다.')
        except (OSError, subprocess.SubprocessError):
            pass
    sys.stdout.flush()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print('\n껐습니다.')
    return 0


if __name__ == '__main__':
    code = 1
    try:
        code = main(sys.argv[1:])
    except (EOFError, KeyboardInterrupt):
        pass
    except Exception:
        traceback.print_exc()
    if code and os.name == 'nt':
        input('\nEnter를 누르면 창이 닫힙니다.')      # 더블클릭으로 열었을 때 안내를 읽을 수 있게
    sys.exit(code)
