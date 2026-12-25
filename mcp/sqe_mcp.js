'use strict';
/* 동욱용 포털 MCP 연결 프로그램 (Node.js 12 이상, 따로 설치할 것 없음)

   회사 AI  ──(MCP 주소)──▶  이 프로그램  ◀──▶  포털 화면(브라우저)

   - 원본 자료는 지금처럼 포털을 쓰는 브라우저에 있습니다. 이 프로그램은 그 사본을 옆의 sqe_mcp_data 폴더에 두고 AI의 조회에 답합니다.
   - AI가 등록·수정한 것은 '바꿀 내용'으로 적어 두었다가 포털이 열려 있을 때 넘겨 포털 자료에 넣습니다. 포털이 받아 갈 때까지 지우지 않습니다.
   - 주소 끝의 긴 글자를 아는 쪽만 접속할 수 있습니다. 포털 쪽 통로는 이 PC에서만 열립니다. 자료를 지우는 기능은 없습니다.

   실행: node sqe_mcp.js   (윈도우에서 한 번 실행하면 옆에 시작.cmd가 생기고, 다음부터는 그것을 더블클릭)
         --setup    처음 물어본 것(AI가 어디서 접속하는지)을 다시 정하기
         --newkey   주소를 새로 만들기 (예전 주소는 못 쓰게 됨)
         --port N   포트 바꾸기 (기본 8790)                                                                     */
const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const VERSION = '1.3.0';
const PORTAL_ORIGINS = ['https://dyhwang9660-alt.github.io', 'null', 'file://'];   // null·file:// 은 업데이트 파일로 연 포털
const DATA = process.env.SQE_MCP_DATA || path.join(__dirname, 'sqe_mcp_data');
const OLD_PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];    // initialize로 시작하는 방식
const NEW_PROTOCOLS = ['2026-07-28'];                                              // 요청마다 규격을 적어 보내는 방식
const MAX_BODY = 60 * 1024 * 1024;

// ---------------------------------------------------------------- 저장소
function readJSON(name, def) {
  try { return JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8')); } catch (e) { return def; }
}
function writeJSON(name, obj) {
  const p = path.join(DATA, name);
  fs.writeFileSync(p + '.tmp', JSON.stringify(obj));
  for (let i = 0; ; i++) {
    try { return fs.renameSync(p + '.tmp', p); } catch (e) {      // 윈도우에서 백신 등이 파일을 잠깐 잡고 있을 때
      if (i >= 19 || ['EPERM', 'EACCES', 'EBUSY'].indexOf(e.code) < 0) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
}
function logError(e) {
  try { fs.appendFileSync(path.join(DATA, 'error.log'), '[' + stamp() + '] ' + ((e && e.stack) || e) + '\n'); } catch (x) { /* 적을 수 없으면 그냥 둔다 */ }
}
const clone = v => JSON.parse(JSON.stringify(v));
const keyOf = x => (x.id != null ? x.id : x.name);
const find = (list, key) => (list || []).find(x => x && keyOf(x) === key) || null;

/* 바꿀 내용 하나를 자료에 넣는다. 포털의 SQEOps.put과 같은 규칙이고, 같은 것을 두 번 넣어도 한 번만 들어간다 */
function putOp(st, op) {
  const items = st[op.coll] = st[op.coll] || [];
  let x = find(items, op.id);
  if (op.add) { if (!x) items.push(clone(op.add)); return; }
  if (x && op.sub) {
    const subs = x[op.sub] = x[op.sub] || [];
    x = (op.subId && find(subs, op.subId)) || (subs[op.at] && subs[op.at].text === op.was ? subs[op.at] : null);
  }
  if (!x) return;
  for (const k of Object.keys(op.set || {})) {
    const p = k.split('.'), t = p[1] ? (x[p[0]] = x[p[0]] || {}) : x;
    t[p[1] || p[0]] = clone(op.set[k]);
  }
  for (const k of Object.keys(op.push || {})) {
    const arr = x[k] = x[k] || [];
    if (!find(arr, keyOf(op.push[k]))) arr.push(clone(op.push[k]));
  }
}

/* 포털 자료의 사본(snap) + 포털이 아직 받아 가지 않은 변경(ops) */
const S = { sid: '', client: null, seq: 0, ops: [], acked: { rm: 0, audit: 0 }, log: [], synced: '', snap: { rm: null, audit: null, mat: null }, seen: 0, waits: new Set(), pending: new Set() };

function load() {
  const d = readJSON('portal.json', {});
  Object.assign(S, { sid: d.sid || crypto.randomBytes(6).toString('hex'), client: d.client || null, seq: d.seq || 0, ops: d.ops || [], acked: d.acked || { rm: 0, audit: 0 }, log: d.log || [], synced: d.synced || '', snap: { rm: d.rm || null, audit: d.audit || null, mat: d.mat || null } });
}
function save() {
  try { writeJSON('portal.json', { sid: S.sid, client: S.client, seq: S.seq, ops: S.ops, acked: S.acked, log: S.log, synced: S.synced, rm: S.snap.rm, audit: S.snap.audit, mat: S.snap.mat }); }
  catch (e) { logError(e); }      // 못 적어도 메모리에는 있으니 계속하고, 다음 저장 때 다시 적는다
}
const live = () => S.waits.size > 0 || Date.now() - S.seen < 10000;      // 포털이 열려 있는지
/* 기다리고 있는 쪽(포털의 새 변경 기다림, AI의 반영 기다림)을 다시 살핀다 */
function wake() { Array.from(S.waits).concat(Array.from(S.pending)).forEach(f => f()); }

// ---- 포털 쪽
function hello(client, take) {
  if (S.client && S.client !== client && !take) return null;
  if (S.client !== client) { S.client = client; save(); wake(); }
  S.seen = Date.now();
  return { sid: S.sid, acked: S.acked, version: VERSION, log: S.log.slice(-30) };
}
/* raw data(원자재 목록)는 읽기만 한다. 품목코드와 거래 종료를 공장까지 맞춰 보는 데 쓰는 칸만 둔다. 지금 포털은 보내지 않는다. 그래서 어느 공급사가 어느 제조사의 것을 납품하는지는 모른다(NOMAKER) */
const MAT_KEEP = ['category', 'name', 'supplier', 'plant', 'itemCode', 'off'];
function push(b) {
  S.seen = Date.now();
  const done = b.done || {};
  for (const [app, coll] of [['rm', 'issues'], ['audit', 'audits']]) {
    if (Number.isInteger(done[app])) S.acked[app] = Math.max(S.acked[app], Math.min(done[app], S.seq));
    if (b[app] && Array.isArray(b[app][coll])) S.snap[app] = b[app];
  }
  if (b.mat && Array.isArray(b.mat.rows)) S.snap.mat = { rows: b.mat.rows.filter(isObj).map(r => { const o = {}; MAT_KEEP.forEach(k => { if (r[k]) o[k] = r[k]; }); return o; }) };
  S.ops = S.ops.filter(o => o.seq > S.acked[o.app]);
  S.ops.forEach(o => { if (S.snap[o.app] && b[o.app]) putOp(S.snap[o.app], o); });
  S.synced = stamp();
  save(); wake();
}
/* 포털에서 연결을 끊음: 사본을 지운다. 포털이 아직 못 받은 변경은 남겨 둔다 */
function bye() {
  Object.assign(S, { client: null, snap: { rm: null, audit: null, mat: null }, seen: 0, synced: '' });
  save(); wake();
}
/* 새 변경이 생길 때까지 기다렸다가 준다. 기다리는 동안 포털이 닫히면 바로 안다 */
function wait(client, after, res) {
  return new Promise(ok => {
    let timer = 0;
    const end = v => { clearTimeout(timer); S.waits.delete(look); res.removeListener('close', gone); ok(v); };
    const gone = () => { S.seen = 0; end(null); wake(); };
    const look = late => {
      if (S.client !== client) return end(null);
      const out = S.ops.filter(o => o.seq > (Number(after[o.app]) || 0));
      if (out.length || late === true) { S.seen = Date.now(); end({ ops: out, log: S.log.slice(-30) }); }
    };
    S.waits.add(look); res.on('close', gone); timer = setTimeout(look, 25000, true); look();
  });
}

// ---- AI 쪽
/* 변경을 적어 두고 사본에 바로 넣는다. 포털이 열려 있으면 받아 갈 때까지 잠깐 기다려 결과를 알려 준다 */
function commit(app, ops, title, detail) {
  ops.forEach((o, i) => {
    o.seq = ++S.seq; o.app = app;
    if (i === ops.length - 1) o.note = title;
    S.ops.push(o); putOp(S.snap[app], o);
  });
  const last = S.seq;
  S.log = S.log.concat([{ ts: stamp(), app: app, text: title, detail: detail || '' }]).slice(-300);
  save();
  return new Promise(ok => {
    let timer = 0;
    const look = late => {
      const done = S.acked[app] >= last;
      if (!done && live() && late !== true) return;
      clearTimeout(timer); S.pending.delete(look);
      ok(done ? '포털에 반영했습니다' : live() ? '저장했습니다. 포털에서 수정 창을 열어 둔 상태라면 닫은 뒤에 반영됩니다' : '저장했습니다. 포털이 열려 있지 않아 포털을 열 때 화면에 반영됩니다');
    };
    S.pending.add(look); timer = setTimeout(look, 4000, true); wake();
  });
}

// ---------------------------------------------------------------- 도우미
class Bad extends Error { }      // AI에게 돌려줄 안내 (무엇이 잘못됐고 어떻게 고치면 되는지)

const two = n => (n < 10 ? '0' : '') + n;
const dayOf = d => d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate());
const today = () => dayOf(new Date());
function stamp() { const d = new Date(); return dayOf(d) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); }
const uid = p => (p || 'ai') + crypto.randomBytes(6).toString('hex');
const str = v => (v == null ? '' : String(v));
const trim = v => str(v).trim();
const norm = v => str(v).replace(/\(주\)|㈜|주식회사|\s+/g, '').toLowerCase();      // 포털(MD.norm)과 같은 규칙. 고치면 함께 고친다
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);

function ymd(v, label) {
  const m = /^\s*(\d{4})\D+(\d{1,2})\D+(\d{1,2})\D*$/.exec(str(v)) || /^\s*(\d{4})(\d{2})(\d{2})\s*$/.exec(str(v));
  if (m) {
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) return dayOf(d);
  }
  throw new Bad((label || '날짜') + '은(는) 2026-01-31 같은 형식의 실제 날짜로 적어 주세요 (받은 값: ' + v + ')');
}
function ym(v, label) {
  const m = /^\s*(\d{4})\D*(\d{1,2})\D*$/.exec(str(v));
  if (!m || +m[2] < 1 || +m[2] > 12) throw new Bad((label || '월') + '은(는) 2026-01 같은 형식으로 적어 주세요 (받은 값: ' + v + ')');
  return m[1] + '-' + two(+m[2]);
}
/* 선택지에서 고른다. 띄어쓰기·대소문자·(주)는 봐준다 */
function pick(v, options, label) {
  const o = options.find(x => norm(x) === norm(v));
  if (o !== undefined) return o;
  throw new Bad(label + '에 "' + v + '"은(는) 없습니다. 고를 수 있는 값: ' + (options.join(', ') || '없음'));
}
/* 두 이름이 얼마나 비슷한지 (0~1, 순서대로 겹치는 글자 비율) */
function alike(a, b) {
  let row = new Array(b.length + 1).fill(0);
  for (const c of a) { const next = [0]; for (let j = 0; j < b.length; j++) next.push(c === b[j] ? row[j] + 1 : Math.max(row[j + 1], next[j])); row = next; }
  return a.length + b.length ? 2 * row[b.length] / (a.length + b.length) : 0;
}
function closeTo(name, names) {
  const n = norm(name), l = names.filter(Boolean), hit = l.filter(x => norm(x).indexOf(n) >= 0 || n.indexOf(norm(x)) >= 0);
  const rest = l.filter(x => hit.indexOf(x) < 0).map(x => [alike(n, norm(x)), x]).filter(x => x[0] >= .5).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  return hit.concat(rest).slice(0, 5);
}
const flag = v => (typeof v === 'boolean' ? v : ['true', '1', 'o', 'y', 'yes', '예', '네'].indexOf(norm(v)) >= 0);

function state(app) {
  if (S.snap[app]) return S.snap[app];
  throw new Bad('아직 포털 자료를 받지 못했습니다. 이 PC의 브라우저에서 동욱용 포털을 열고 왼쪽 메뉴의 AI 연결에서 연결해 주세요' +
    (app === 'rm' || !S.snap.rm ? '' : ' (AUDIT 관리 화면을 한 번 열면 AUDIT 자료도 넘어옵니다)'));
}
function nextNo(prefix, date, items) {
  const head = prefix + '-' + date.slice(0, 4) + '-', re = new RegExp('^' + head + '(\\d+)$');
  const top = items.reduce((n, x) => { const m = re.exec(str(x.no)); return Math.max(n, m ? +m[1] : 0); }, 0);
  return head + String(top + 1).padStart(3, '0');
}
function byNo(items, no, label) {
  const hit = items.find(x => norm(x.no) === norm(no) || x.id === no);
  if (hit) return hit;
  const tail = str(no).replace(/\D/g, '').slice(-3), near = items.filter(x => tail && str(x.no).endsWith(tail)).map(x => x.no).slice(0, 5);
  throw new Bad(label + ' "' + str(no) + '"을(를) 찾지 못했습니다.' + (near.length ? ' 비슷한 번호: ' + near.join(', ') : ''));
}
function wordsIn(q, parts) {
  const hay = norm(parts.map(str).join(' '));
  return str(q).split(/\s+/).every(w => hay.indexOf(norm(w)) >= 0);
}
const plain = o => Object.keys(o).map(k => o[k]).filter(v => ['string', 'number', 'boolean'].indexOf(typeof v) >= 0);
function clip(v, n) { v = str(v).replace(/\s+/g, ' ').trim(); n = n || 120; return v.length <= n ? v : v.slice(0, n) + '…'; }
function slim(d) {
  const out = {};
  Object.keys(d).forEach(k => { const v = d[k]; if (v == null || v === '' || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length)) return; out[k] = v; });
  return out;
}
/* 여러 기준으로 줄 세우기. keys는 줄마다 비교할 값들을 준다 */
function order(rows, keys, desc) {
  return rows.map(r => [keys(r), r]).sort((a, b) => { for (let i = 0; i < a[0].length; i++) if (a[0][i] !== b[0][i]) return (a[0][i] < b[0][i] ? -1 : 1) * (desc ? -1 : 1); return 0; }).map(x => x[1]);
}
function page(rows, a, render) {
  const n = Math.max(1, Math.min(Math.trunc(Number(a.limit)) || 30, 200)), off = Math.max(0, Math.trunc(Number(a.offset)) || 0);
  const out = { '건수': rows.length, '목록': rows.slice(off, off + n).map(render) };
  if (off + n < rows.length) out['더 있음'] = (rows.length - off - n) + '건 더 있습니다. offset=' + (off + n) + '로 이어서 볼 수 있습니다';
  return out;
}
function inRange(d, a) {
  const lo = a.date_from ? ymd(a.date_from, 'date_from') : '', hi = a.date_to ? ymd(a.date_to, 'date_to') : '';
  return !((lo && str(d) < lo) || (hi && (!d || str(d) > hi)));
}
const same = (v, want) => !want || norm(want) === norm(v);
const like = (v, want) => !want || norm(v).indexOf(norm(want)) >= 0;

/* 입력값을 항목 종류에 맞게 바꾼다 (포털 등록 창과 같은 형식) */
function fieldValue(f, v, options, numeric) {
  const label = f.label || f.key;
  if (f.type === 'check') return flag(v);
  if (!trim(v)) return f.type === 'number' && numeric ? null : '';
  if (f.type === 'date') return ymd(v, label);
  if (f.type === 'number') {
    const n = Number(str(v).replace(/,/g, ''));
    if (!isFinite(n)) throw new Bad(label + '은(는) 숫자로 적어 주세요 (받은 값: ' + v + ')');
    return numeric ? n : String(n);
  }
  return options ? pick(v, options, label) : trim(v);
}
const diff = (label, old, now) => label + ': ' + (clip(old, 40) || '(빈칸)') + ' → ' + (clip(now, 60) || '(빈칸)');
const askUser = '. 사용자에게 물어본 뒤 다시 보내 주세요';

// ---------------------------------------------------------------- 원자재 issue
const RM_BASE = [      // 포털을 연결하기 전에 AI가 도구 목록을 읽어 갈 때 쓰는 기본 항목
  { key: 'source', label: '구분', type: 'select', list: 'sources', required: 1 }, { key: 'reportDate', label: '등록일', type: 'date', required: 1 },
  { key: 'occurDate', label: '발생일', type: 'date' }, { key: 'plant', label: '공장', type: 'select', list: 'plants', required: 1 },
  { key: 'lotNo', label: 'Lot No.', type: 'text' }, { key: 'issueType', label: '이슈 유형', type: 'select', list: 'issueTypes' },
  { key: 'severity', label: '심각도', type: 'seg', options: ['상', '중', '하'] }, { key: 'qty', label: '불량·영향 수량', type: 'text' },
  { key: 'description', label: '이슈 내역', type: 'textarea', required: 1 }, { key: 'containment', label: '임시 조치', type: 'textarea' },
  { key: 'rootCause', label: '원인 분석', type: 'textarea' }, { key: 'countermeasure', label: '개선 대책', type: 'textarea' },
  { key: 'status', label: '진행 상태', type: 'status' }, { key: 'owner', label: '담당자', type: 'text' },
  { key: 'report8d', label: '개선보고서(8D)', type: 'select', options: ['미요청', '요청', '회신완료'] }, { key: 'closeDate', label: '완료일', type: 'date' },
  { key: 'recurrence', label: '재발 여부', type: 'check' }, { key: 'remark', label: '비고', type: 'textarea' }];
const STATUSES = ['진행중', '완료'];

const rmFields = st => ((st && st.fields) || RM_BASE).filter(f => f.type !== 'material' && f.type !== 'supplier');
function rmOptions(st, f) {
  if (f.type === 'status') return STATUSES;
  if (f.list) return ((st && st.lists) || {})[f.list] || [];
  return f.type === 'select' || f.type === 'seg' ? f.options || [] : null;
}
const onForm = (layout, key) => !layout || !layout.length || layout.some(l => l.t === 'f' && l.key === key);
const rmMat = (st, it) => find(st.materials, it.materialId) || {};
const rmStatus = it => (it.status === '완료' ? '완료' : '진행중');
/* 완료일은 완료한 이슈에만 있다. 예전 자료에 남은 진행 중인 이슈의 완료일은 지우지 않고 보여 주지만 않는다. 포털의 closedOn과 같은 규칙. 고치면 함께 고친다 */
const rmClosed = it => (rmStatus(it) === '완료' ? str(it.closeDate) : '');
function rmNoClose(vals, status) {      // 끝나지 않은 이슈에 완료일이 오면 저장하지 않고 돌려준다
  if (status === '완료') return;
  if (trim(vals.closeDate)) throw new Bad('진행 중인 이슈에는 완료일을 적을 수 없습니다. 완료로 함께 바꿔야 완료일을 적을 수 있습니다 (status: 완료)' + askUser);
  delete vals.closeDate;
}
/* 이슈의 supplier는 납품하는 회사(공급사), AUDIT의 suppliers는 만드는 회사(제조사)다. 공급사를 고르지 않은 이슈에는 포털이 NOSUP을 적어 둔다.
   저장된 값은 예전 그대로이고 보이는 글만 '공급사 미지정'이다. 받을 때는 예전 말('협력사 미지정')도 받는다 */
const NOSUP = '(협력사 미지정)';
const supText = v => (v === NOSUP ? '공급사 미지정' : v);
const supValue = v => (/^\(?(협력사|공급사)미지정\)?$/.test(norm(v)) ? NOSUP : trim(v));
const NOMAKER = '이슈에는 제조사(만드는 회사)가 적혀 있지 않습니다. 제조사를 물으면 짐작하지 말고, 여기서는 알 수 없으니 포털의 원자재 raw data에서 확인하라고 답하세요';
const rmHist = it => order(it.history || [], h => [str(h.date), h.ts || 0]);

function rmRow(st, it) {
  const m = rmMat(st, it), h = rmHist(it).filter(x => x.text).pop();
  return slim({ '번호': it.no, '등록일': it.reportDate, '상태': rmStatus(it), '구분': it.source, '원자재 종류': m.category, '원자재': m.name, '공급사': supText(it.supplier), '공장': it.plant, '이슈 유형': it.issueType, '심각도': it.severity,
    '담당자': it.owner, '8D': it.report8d, '완료일': rmClosed(it), '이슈 내역': clip(it.description), '최신 진행': h ? clip(h.date + ' ' + h.text) : '', '샘플': it.sample ? true : null });
}
function rmFilter(st, a) {
  return order((st.issues || []).filter(it => {
    const m = rmMat(st, it);
    if (a.query && !wordsIn(a.query, [m.category, m.name, supText(it.supplier)].concat(plain(Object.assign({}, it, { closeDate: rmClosed(it) })), (it.history || []).map(h => h.text)))) return false;
    return same(rmStatus(it), a.status) && same(m.category, a.category) && like(m.name, a.material) && (like(it.supplier, a.supplier) || like(supText(it.supplier), supText(supValue(a.supplier)))) &&
      ['source', 'plant', 'issueType', 'severity', 'report8d'].every(k => same(it[k], a[k])) && like(it.owner, a.owner) && inRange(it.reportDate, a);
  }), i => [str(i.reportDate), str(i.no)], true);
}

/* 이 원자재·공급사·공장의 raw data 줄. 포털의 MD.codeOf와 같은 규칙: 공장이 맞는 줄, 없으면 공장을 적지 않은 줄. 이슈에 공장이 없으면 모든 공장 */
function rawRows(m, sup, plant) {
  const key = r => [r.category, r.name, r.supplier].map(norm).join('|'), want = key({ category: m.category, name: m.name, supplier: sup === NOSUP ? '' : sup });
  const l = ((S.snap.mat || {}).rows || []).filter(r => key(r) === want);
  if (!norm(plant)) return l;
  const hit = l.filter(r => norm(r.plant) === norm(plant));
  return hit.length ? hit : l.filter(r => !r.plant);
}
const rmSup = (m, name) => (m.suppliers || []).find(x => norm(x.name) === norm(name)) || {};
function rmCode(m, it) {
  if (S.snap.mat) return rawRows(m, it.supplier, it.plant).map(r => trim(r.itemCode)).filter((v, i, l) => v && l.indexOf(v) === i).join(', ');
  const v = trim(rmSup(m, it.supplier).code);      // raw data를 받지 못했으면 공급사에 하나만 적힌 것밖에 모른다
  return v && v + ' (공장마다 다를 수 있음)';
}
/* 거래가 끝난 곳인지. 끝났으면 어디까지 끝났는지 적은 말 */
function rmEnded(m, it) {
  if (rmSup(m, it.supplier).off) return supText(it.supplier) + '은(는) 이 원자재의 거래가 모두 종료된 공급사입니다';
  const l = rawRows(m, it.supplier, it.plant);
  return l.length && l.every(r => r.off) ? supText(it.supplier) + '은(는) ' + (trim(it.plant) || '모든 공장') + '에서 이 원자재의 거래가 종료된 공급사입니다' : '';
}
const T = {};      // AI가 쓰는 도구들
T.search_issues = a => { const st = state('rm'); return page(rmFilter(st, a), a, it => rmRow(st, it)); };

T.get_issue = a => {
  const st = state('rm'), it = byNo(st.issues, a.no, '이슈'), m = rmMat(st, it), empty = [];
  const out = { '번호': it.no, '원자재 종류': m.category, '원자재': m.name, '공급사': supText(it.supplier), '거래 종료': rmEnded(m, it), '품목코드': rmCode(m, it) };
  rmFields(st).forEach(f => {
    const v = f.key === 'status' ? rmStatus(it) : f.key === 'closeDate' ? rmClosed(it) : f.type === 'check' ? (it[f.key] ? '예' : '아니요') : it[f.key];
    if (v == null || v === '') empty.push(f.label); else out[f.label] = v;
  });
  out['진행 이력'] = rmHist(it).reverse().map(h => slim({ '날짜': h.date, '내용': h.text, '상태 변경': h.status, '작성자': h.author }));
  out['비어 있는 항목'] = empty;
  return slim(out);
};

/* 원자재를 찾고, 없으면 allow_new일 때만 새로 넣는다 */
function rmMaterial(st, a, ops) {
  const name = trim(a.material), cats = (st.lists || {}).categories || [], mats = st.materials || [];
  const cat = a.category ? pick(a.category, cats.concat(mats.map(m => m.category).filter(c => cats.indexOf(c) < 0)), '원자재 종류') : '';
  const hit = mats.filter(m => norm(m.name) === norm(name) && (!cat || m.category === cat));
  if (hit.length > 1) throw new Bad('"' + name + '"이(가) 여러 종류에 있습니다. category를 함께 적어 주세요: ' + hit.map(m => m.category).join(', '));
  if (hit.length) return hit[0];
  if (!flag(a.allow_new)) {
    const near = closeTo(name, mats.map(m => m.name));
    throw new Bad('등록된 원자재에 "' + name + '"이(가) 없습니다.' + (near.length ? ' 비슷한 이름: ' + near.join(', ') + '.' : '') + ' 새 원자재가 맞으면 사용자에게 확인한 뒤 category와 allow_new=true를 함께 보내 주세요');
  }
  if (!cat) throw new Bad('새 원자재는 category(원자재 종류)가 필요합니다. 고를 수 있는 값: ' + cats.join(', '));
  const m = { id: uid('m'), category: cat, name: name, suppliers: [], memo: '', createdAt: stamp() };
  ops.push({ coll: 'materials', id: m.id, add: m });
  return m;
}
function rmSupplier(m, name, code, allowNew, ops) {
  name = supValue(name);
  const sups = m.suppliers || [], hit = sups.find(x => norm(x.name) === norm(name));
  if (hit) return hit.name;
  if (sups.length && !allowNew) throw new Bad('"' + m.name + '"의 공급사에 "' + supText(name) + '"이(가) 없습니다. 등록된 공급사: ' + sups.map(x => supText(x.name)).join(', ') + '. 새 공급사가 맞으면 사용자에게 확인한 뒤 allow_new=true로 보내 주세요');
  ops.push({ coll: 'materials', id: m.id, push: { suppliers: { name: name, code: trim(code) } } });
  return name;
}
function rmValues(st, a) {
  const out = {};
  rmFields(st).forEach(f => { if (has(a, f.key)) out[f.key] = fieldValue(f, a[f.key], rmOptions(st, f), false); });
  return out;
}

T.create_issue = async a => {
  const st = state('rm'), ops = [], fields = rmFields(st), vals = rmValues(st, a);
  let it = { id: uid(), no: '', status: '진행중', reportDate: today(), history: [] };
  fields.forEach(f => { if (!has(it, f.key)) it[f.key] = f.type === 'check' ? false : ''; });
  const f8 = fields.find(f => f.key === 'report8d');
  if (f8 && (rmOptions(st, f8) || []).indexOf('미요청') >= 0) it.report8d = '미요청';
  Object.keys(vals).forEach(k => { if (vals[k] !== '' || (k !== 'status' && k !== 'reportDate')) it[k] = vals[k]; });
  rmNoClose(vals, it.status);
  const miss = fields.filter(f => f.required && f.type !== 'check' && !(f.key === 'closeDate' && it.status !== '완료') && onForm(st.layout, f.key) && !trim(it[f.key])).map(f => f.label)
    .concat([['material', '원자재(material)'], ['supplier', '공급사(supplier)']].filter(x => !trim(a[x[0]])).map(x => x[1]));
  if (miss.length) throw new Bad('꼭 필요한 항목이 빠졌습니다: ' + miss.join(', ') + askUser);
  const m = rmMaterial(st, a, ops);
  it.supplier = rmSupplier(m, a.supplier, a.itemCode, flag(a.allow_new), ops);
  it.materialId = m.id;
  if (it.status === '완료' && !it.closeDate) it.closeDate = today();
  it.no = nextNo('RM', it.reportDate, st.issues);
  it.createdAt = it.updatedAt = stamp();
  ops.push({ coll: 'issues', id: it.id, add: it });
  const done = await commit('rm', ops, it.no + ' 등록', clip([m.name, supText(it.supplier), it.description].join(' · ')));
  const now = S.snap.rm || st; it = find(now.issues, it.id) || it;      // 포털이 번호를 다시 매겼을 수 있다
  const end = rmEnded(rmMat(now, it), it);      // 남은 재고에서 나온 이슈일 수 있어 막지 않고 알리기만 한다
  return slim({ '결과': it.no + ' 등록. ' + done, '거래 종료': end && end + '. 이슈는 그대로 등록했습니다. 공급사가 맞는지 사용자에게 알려 주세요', '등록 내용': rmRow(now, it) });
};

T.update_issue = async a => {
  const st = state('rm'), ops = [], it = byNo(st.issues, a.no, '이슈'), fields = rmFields(st), vals = rmValues(st, a), note = [], ch = {}, m0 = rmMat(st, it);
  const m = trim(a.material) ? rmMaterial(st, a, ops) : m0;
  if (m.id !== m0.id || trim(a.supplier)) vals.supplier = m.id ? rmSupplier(m, a.supplier || it.supplier, a.itemCode, flag(a.allow_new), ops) : supValue(a.supplier);
  if (m.id !== m0.id) { vals.materialId = m.id; note.push(diff('원자재', m0.name, m.name)); }
  rmNoClose(vals, has(vals, 'status') ? vals.status : rmStatus(it));
  fields.forEach(f => { if (f.required && has(vals, f.key) && !trim(vals[f.key])) throw new Bad(f.label + '은(는) 꼭 입력하는 항목이라 비울 수 없습니다'); });
  Object.keys(vals).forEach(k => { const old = k === 'status' ? rmStatus(it) : k === 'closeDate' ? rmClosed(it) : has(it, k) ? it[k] : vals[k] === false ? false : ''; if (vals[k] !== old) ch[k] = vals[k]; });
  if (!Object.keys(ch).length && !ops.length) throw new Bad('바뀌는 내용이 없습니다. 고칠 항목과 새 값을 보내 주세요');
  const name = {}; fields.forEach(f => { name[f.key] = f.label; });
  Object.keys(ch).forEach(k => { if (k !== 'materialId') note.push(k === 'supplier' ? diff('공급사', supText(it[k]), supText(ch[k])) : diff(name[k] || k, k === 'closeDate' ? rmClosed(it) : it[k], ch[k])); });
  const op = { coll: 'issues', id: it.id, set: ch };
  if (has(ch, 'status')) {
    if (ch.status !== '완료') ch.closeDate = '';      // 진행 중이면 완료일이 없다. 다시 완료하면 그날이 완료일
    else if (!ch.closeDate) ch.closeDate = trim(vals.closeDate) || today();
    op.push = { history: { id: uid(), date: today(), text: '', status: ch.status, author: 'AI', ts: Date.now() } };
  }
  ch.updatedAt = stamp();
  const done = await commit('rm', ops.concat([op]), it.no + ' 수정', note.join(' / ')), now = S.snap.rm || st, on = find(now.issues, it.id) || it;
  return slim({ '결과': it.no + ' 수정. ' + done, '거래 종료': ['supplier', 'materialId', 'plant'].some(k => has(ch, k)) ? rmEnded(rmMat(now, on), on) : '', '바뀐 내용': note });
};

T.add_issue_progress = async a => {
  const st = state('rm'), it = byNo(st.issues, a.no, '이슈'), text = trim(a.text);
  if (!text) throw new Bad('진행 내용(text)을 적어 주세요');
  const h = { id: uid(), date: a.date ? ymd(a.date) : today(), text: text, status: '', author: trim(a.author) || 'AI', ts: Date.now() }, ch = { updatedAt: stamp() };
  const to = a.status ? pick(a.status, STATUSES, '진행 상태') : '';
  if (to && to !== rmStatus(it)) {
    h.status = ch.status = to;
    ch.closeDate = to === '완료' ? h.date : '';
  }
  const done = await commit('rm', [{ coll: 'issues', id: it.id, set: ch, push: { history: h } }], it.no + ' 진행 이력 추가', clip(text) + (h.status ? ' / 상태: ' + h.status : ''));
  return { '결과': it.no + ' 진행 이력 추가. ' + done };
};

// ---------------------------------------------------------------- AUDIT
const AU_BASE = [
  { key: 'date', label: '시행일', type: 'date', required: 1 }, { key: 'endDate', label: '종료일', type: 'date' },
  { key: 'type', label: 'AUDIT 유형', type: 'list', list: 'types' }, { key: 'scope', label: '범위', type: 'list', list: 'scopes' },
  { key: 'purpose', label: '목적', type: 'list', list: 'purposes' }, { key: 'topic', label: 'AUDIT 주제', type: 'text' },
  { key: 'ours', label: '당사 참석자', type: 'text' }, { key: 'theirs', label: '제조사 참석자', type: 'text' }, { key: 'result', label: '판정', type: 'result' },
  { key: 'score', label: '점수', type: 'number' }, { key: 'full', label: '만점', type: 'number' }, { key: 'summary', label: '주요 내용', type: 'textarea' },
  { key: 'nextDate', label: '다음 AUDIT 예정일', type: 'date' }, { key: 'memo', label: '메모 · 보고서 파일 위치', type: 'text' }];

const cfgOf = st => (st && st.cfg) || {};
/* 제조사로 부르기 전에 저장한 구성(v4가 없다)의 예전 기본 이름은 새 이름으로 보인다. 포털의 AUDIT 화면과 같은 규칙 */
const auFields = st => (cfgOf(st).fields || AU_BASE).filter(f => ['supplier', 'mats', 'findings'].indexOf(f.type) < 0)
  .map(f => (f.key === 'theirs' && f.label === '협력사 참석자' && !cfgOf(st).v4 ? Object.assign({}, f, { label: '제조사 참석자' }) : f));
function auOptions(st, f) {
  const ls = (st && st.lists) || {};
  if (f.type === 'result') return ls.results || ['PASS', 'FAIL'];
  if (f.list === 'purposes') return (((st && st.lib) || {}).purposes || []).map(p => p.name);
  if (f.list) return ls[f.list] || [];
  return f.type === 'select' ? f.options || [] : null;
}
const isCf = k => k.indexOf('c_') === 0;
const auGet = (x, k) => (isCf(k) ? (x.cf || {})[k] : x[k]);
const auSup = (st, id) => find(st.suppliers, id) || {};
const supName = (st, x) => auSup(st, x.supplierId).name;
function auCats(st, x) {
  const ms = auSup(st, x.supplierId).materials || [], out = [];
  (x.materials || []).forEach(n => { const m = ms.find(y => y.name === n); if (m && m.category && out.indexOf(m.category) < 0) out.push(m.category); });
  return out.sort();
}
const undone = x => (x.findings || []).filter(f => f.status !== '완료');

function auRow(st, x) {
  return slim({ '번호': x.no, '시행일': x.date, '제조사': supName(st, x), '원자재': (x.materials || []).join(', '), '유형': x.type, '범위': x.scope, '목적': x.purpose, '판정': x.result || '판정 전',
    '점수': x.score === '' || x.score == null ? '' : x.score + '/' + (x.full || 100), '지적': (x.findings || []).length || null, '미완료 지적': undone(x).length || null, '주요 내용': clip(x.summary), '다음 예정일': x.nextDate, '샘플': x.sample ? true : null });
}
function auFilter(st, a) {
  return order((st.audits || []).filter(x => {
    const sup = supName(st, x), mats = (x.materials || []).join(' ');
    if (a.query && !wordsIn(a.query, [sup, mats].concat(plain(x), (x.findings || []).map(f => f.text)))) return false;
    return like(sup, a.supplier) && like(mats, a.material) && like(x.type, a.type) && same(x.result || '판정 전', a.result) && inRange(x.date, a) && (!flag(a.open_only) || undone(x).length > 0);
  }), i => [str(i.date), str(i.no)], true);
}
T.search_audits = a => { const st = state('audit'); return page(auFilter(st, a), a, x => auRow(st, x)); };

function findRow(st, x, i, f, own) {
  const due = str(f.due), late = f.status !== '완료' && /^\d{4}-\d\d-\d\d$/.test(due) ? Math.round((Date.parse(today()) - Date.parse(due)) / 864e5) : 0;
  return slim(Object.assign(own ? {} : { 'AUDIT 번호': x.no, '제조사': supName(st, x), '시행일': x.date },
    { '지적 번호': i + 1, '내용': f.text, '등급': f.grade, '개선 기한': due, '상태': f.status, '개선 내용': f.action, '기한 지남': late > 0 ? late + '일' : '' }));
}
T.get_audit = a => {
  const st = state('audit'), x = byNo(st.audits, a.no, 'AUDIT'), empty = [];
  const out = { '번호': x.no, '제조사': supName(st, x), '원자재': (x.materials || []).join(', '), '원자재 종류': auCats(st, x).join(', ') };
  auFields(st).forEach(f => {
    let v = auGet(x, f.key);
    if (f.type === 'check') v = v ? '예' : '아니요';
    if (f.key === 'result') v = v || '판정 전';
    if (v == null || v === '') empty.push(f.label); else out[f.label] = v;
  });
  out['지적사항'] = (x.findings || []).map((f, i) => findRow(st, x, i, f, true));
  out['비어 있는 항목'] = empty;
  return slim(out);
};

function auSupplier(st, name, allowNew, ops) {
  if (!trim(name)) throw new Bad('제조사(supplier)를 적어 주세요');
  const sups = st.suppliers || [], hit = sups.find(x => norm(name) === norm(x.name) || (x.code && norm(name) === norm(x.code)));
  if (hit) return hit;
  if (!allowNew) {
    const near = closeTo(name, sups.map(x => x.name));
    throw new Bad('AUDIT에 등록된 제조사에 "' + name + '"이(가) 없습니다.' + (near.length ? ' 비슷한 이름: ' + near.join(', ') + '.' : '') + ' AUDIT은 납품하는 공급사가 아니라 만드는 제조사로 적습니다. 새 제조사가 맞으면 사용자에게 확인한 뒤 allow_new=true로 보내 주세요');
  }
  const x = { id: uid('s'), name: trim(name), code: '', chemical: true, contact: '', memo: '', materials: [] };
  ops.push({ coll: 'suppliers', id: x.id, add: x });
  return x;
}
function auMaterials(st, sup, names, cat, allowNew, ops) {
  const have = sup.materials || [], out = [];
  (Array.isArray(names) ? names : str(names).split(',')).map(trim).filter(Boolean).forEach(n => {
    const m = have.find(x => norm(x.name) === norm(n)), name = m ? m.name : n;
    if (!m) {
      if (!allowNew) throw new Bad(sup.name + '에 등록된 원자재에 "' + n + '"이(가) 없습니다. 등록된 원자재: ' + (have.map(x => x.name).join(', ') || '없음') + '. 새 원자재가 맞으면 사용자에게 확인한 뒤 category와 allow_new=true를 함께 보내 주세요');
      ops.push({ coll: 'suppliers', id: sup.id, push: { materials: { category: pick(cat, (st.lists || {}).categories || [], '원자재 종류(category)'), name: n } } });
    }
    if (out.indexOf(name) < 0) out.push(name);
  });
  return out;
}
function auValues(st, a) {
  const out = {};
  auFields(st).forEach(f => { if (has(a, f.key)) out[f.key] = fieldValue(f, a[f.key], auOptions(st, f), true); });
  return out;
}
function finding(st, f, isNew) {
  const gr = (st.lists || {}).grades || [], fs2 = (st.lists || {}).fstatus || [], out = isNew ? { id: uid('f'), text: '', grade: gr[1] || gr[0] || '', due: '', status: fs2[0] || '', action: '' } : {};
  [['text', '내용'], ['grade', '지적 등급'], ['due', '개선 기한'], ['status', '지적 상태'], ['action', '개선 내용']].forEach(([k, label]) => {
    if (!has(f, k)) return;
    const v = trim(f[k]);
    out[k] = v && k === 'due' ? ymd(v, label) : v && (k === 'grade' || k === 'status') ? pick(v, k === 'grade' ? gr : fs2, label) : v;
  });
  if ((isNew || has(f, 'text')) && !out.text) throw new Bad('지적 내용(text)을 적어 주세요');
  return out;
}
function planState(st, p) {
  if (p.auditId && find(st.audits, p.auditId)) return '완료';
  if (p.status === '취소') return '취소';
  return (p.date ? (p.endDate || p.date) < today() : str(p.ym) < today().slice(0, 7)) ? '일정 지남' : '예정';
}

T.create_audit = async a => {
  const st = state('audit'), ops = [], allowNew = flag(a.allow_new), vals = auValues(st, a), ls = st.lists || {}, scopes = ls.scopes || [''];
  if (!vals.date) throw new Bad('시행일(date)이 필요합니다' + askUser);
  const sup = auSupplier(st, a.supplier, allowNew, ops), mats = auMaterials(st, sup, a.materials || [], a.category, allowNew, ops);
  let x = { id: uid('a'), supplierId: sup.id, materials: mats, type: (ls.types || [''])[0], scope: scopes.indexOf('QSA+QPA') >= 0 ? 'QSA+QPA' : scopes[0], purpose: '', date: '', endDate: '',
    ours: '', theirs: '', result: '', score: null, full: 100, summary: '', nextDate: '', memo: '', topic: '', cf: {} };
  Object.keys(vals).forEach(k => { (isCf(k) ? x.cf : x)[k] = vals[k]; });
  x.full = x.full || 100;
  x.findings = (Array.isArray(a.findings) ? a.findings : []).map(f => finding(st, isObj(f) ? f : { text: f }, true));
  const miss = (cfgOf(st).fields || []).filter(f => { const v = auGet(x, f.key); return f.required && f.key !== 'supplierId' && onForm(cfgOf(st).layout, f.key) && (v == null || v === '' || v === false || (Array.isArray(v) && !v.length)); }).map(f => f.label);
  if (miss.length) throw new Bad('꼭 필요한 항목이 빠졌습니다: ' + miss.join(', ') + askUser);
  x.no = nextNo('AU', x.date, st.audits);
  // 같은 달, 같은 제조사의 남은 일정이 하나면 이어서 완료로 (포털에서 등록할 때와 같음)
  const plans = (st.plans || []).filter(p => p.supplierId === sup.id && p.ym === x.date.slice(0, 7) && ['예정', '일정 지남'].indexOf(planState(st, p)) >= 0);
  let link = '';
  if (plans.length === 1) {
    x.planId = plans[0].id;
    ops.push({ coll: 'plans', id: plans[0].id, set: { auditId: x.id } });
    link = ' ' + (+x.date.slice(5, 7)) + '월 일정을 완료로 표시했습니다.';
  }
  ops.push({ coll: 'audits', id: x.id, add: x });
  const done = await commit('audit', ops, x.no + ' 등록', clip([sup.name, x.date, x.type].join(' · ')));
  const now = S.snap.audit || st; x = find(now.audits, x.id) || x;
  return { '결과': x.no + ' 등록. ' + done + '.' + link, '등록 내용': auRow(now, x) };
};

T.update_audit = async a => {
  const st = state('audit'), ops = [], allowNew = flag(a.allow_new), x = byNo(st.audits, a.no, 'AUDIT'), ch = {}, note = [], fields = auFields(st), vals = auValues(st, a);
  let sup = auSup(st, x.supplierId);
  if (trim(a.supplier)) {
    sup = auSupplier(st, a.supplier, allowNew, ops);
    if (sup.id !== x.supplierId) { ch.supplierId = sup.id; note.push(diff('제조사', supName(st, x), sup.name)); }
  }
  if (has(a, 'materials')) {
    const mats = auMaterials(st, sup, a.materials || [], a.category, allowNew, ops), old = x.materials || [];
    if (mats.join('\n') !== old.join('\n')) { ch.materials = mats; note.push(diff('원자재', old.join(', '), mats.join(', '))); }
  }
  Object.keys(vals).forEach(k => {
    const v = vals[k], old = auGet(x, k), f = fields.find(y => y.key === k);
    if (v === old || (old == null && (v === false || v === '' || v === null))) return;
    if ((k === 'date' || f.required) && (v === '' || v === null)) throw new Bad(f.label + '은(는) 꼭 입력하는 항목이라 비울 수 없습니다');
    ch[isCf(k) ? 'cf.' + k : k] = v;
    note.push(diff(f.label, old, v));
  });
  if (!Object.keys(ch).length && !ops.length) throw new Bad('바뀌는 내용이 없습니다. 고칠 항목과 새 값을 보내 주세요. 지적사항은 save_finding으로 고칩니다');
  const done = await commit('audit', ops.concat([{ coll: 'audits', id: x.id, set: ch }]), x.no + ' 수정', note.join(' / '));
  return { '결과': x.no + ' 수정. ' + done, '바뀐 내용': note };
};

T.save_finding = async a => {
  const st = state('audit'), x = byNo(st.audits, a.audit_no, 'AUDIT'), fl = x.findings || [], n = fl.length;
  if (!a.finding_no) {
    const f = finding(st, a, true), done = await commit('audit', [{ coll: 'audits', id: x.id, push: { findings: f } }], x.no + ' 지적사항 추가', clip(f.text));
    return { '결과': x.no + '에 지적 ' + (n + 1) + '번 추가. ' + done };
  }
  const i = Math.trunc(Number(a.finding_no)) - 1;
  if (!(i >= 0 && i < n)) throw new Bad(x.no + '에는 지적이 ' + n + '건 있습니다. finding_no는 1부터 시작합니다');
  const old = fl[i], all = finding(st, a, false), ch = {}, names = { text: '내용', grade: '등급', due: '개선 기한', status: '상태', action: '개선 내용' };
  Object.keys(all).forEach(k => { if (all[k] !== str(old[k])) ch[k] = all[k]; });
  if (!Object.keys(ch).length) throw new Bad('바뀌는 내용이 없습니다. text, grade, due, status, action 중 고칠 것을 보내 주세요');
  const note = Object.keys(ch).map(k => diff(names[k], old[k], ch[k])), head = x.no + ' 지적 ' + (i + 1) + '번 수정';
  const done = await commit('audit', [{ coll: 'audits', id: x.id, sub: 'findings', subId: old.id || null, at: i, was: old.text, set: ch }], head, note.join(' / '));
  return { '결과': head + '. ' + done, '바뀐 내용': note };
};

function findingRows(st, a) {
  const rows = [];
  auFilter(st, { supplier: a.supplier, date_from: a.date_from, date_to: a.date_to }).forEach(x => (x.findings || []).forEach((f, i) => {
    if (!wordsIn(a.query, [f.text, f.action, x.no]) || !same(f.grade, a.grade)) return;
    if (flag(a.open_only) && f.status === '완료') return;
    if (flag(a.overdue_only) && !(f.status !== '완료' && f.due && f.due < today())) return;
    rows.push([x, i, f]);
  }));
  return order(rows, r => [r[2].status === '완료' ? 1 : 0, str(r[2].due) || '9999']);
}
T.search_findings = a => { const st = state('audit'); return page(findingRows(st, Object.assign({ open_only: true }, a)), a, r => findRow(st, r[0], r[1], r[2])); };

function planRow(st, p) {
  const au = p.auditId ? find(st.audits, p.auditId) : null;
  return slim({ 'plan_id': p.id, '월': p.ym, '방문일': p.date || '미정', '종료일': p.endDate, '제조사': supName(st, p), '원자재': (p.materials || []).join(', '), '구분': p.kind, '주제': p.topic, '참석자': p.ours, '비고': p.memo,
    '상태': planState(st, p), 'AUDIT 번호': au && au.no, '샘플': p.sample ? true : null });
}
function planFilter(st, a) {
  const lo = a.month_from ? ym(a.month_from, 'month_from') : '', hi = a.month_to ? ym(a.month_to, 'month_to') : '';
  return order((st.plans || []).filter(p => !(lo && p.ym < lo) && !(hi && p.ym > hi) && like(supName(st, p), a.supplier) && same(planState(st, p), a.state)), p => [str(p.ym), p.date || '9999']);
}
T.search_plans = a => { const st = state('audit'); return page(planFilter(st, a), a, p => planRow(st, p)); };

T.save_plan = async a => {
  const st = state('audit'), ops = [], allowNew = flag(a.allow_new), old = a.plan_id ? find(st.plans, a.plan_id) : null, kinds = (st.lists || {}).planKinds || [];
  if (a.plan_id && !old) throw new Bad('그 plan_id의 일정이 없습니다. search_plans로 다시 찾아 주세요');
  const p = old ? clone(old) : { id: uid('p'), ym: '', date: '', endDate: '', supplierId: '', materials: [], kind: kinds[0] || '', topic: '', ours: '', memo: '', status: '예정', auditId: null };
  ['topic', 'ours', 'memo'].forEach(k => { if (has(a, k)) p[k] = trim(a[k]); });
  if (a.kind) p.kind = pick(a.kind, kinds, '일정 구분');
  if (a.month && ym(a.month) !== p.ym) Object.assign(p, { ym: ym(a.month), date: '', endDate: '' });
  if (has(a, 'date')) {
    p.date = a.date ? ymd(a.date, '방문일') : '';
    p.ym = p.date.slice(0, 7) || p.ym;
    if (!p.date || (p.endDate && p.endDate < p.date)) p.endDate = '';
  }
  if (has(a, 'end_date')) p.endDate = a.end_date ? ymd(a.end_date, '종료일') : '';
  if (!p.ym) throw new Bad('예정 월(month) 또는 방문일(date)이 필요합니다');
  if (p.endDate && (!p.date || p.endDate < p.date)) throw new Bad('종료일이 방문일보다 빠르거나 방문일이 없습니다');
  let sup = auSup(st, p.supplierId);
  if (trim(a.supplier) || !old) { sup = auSupplier(st, a.supplier, allowNew, ops); p.supplierId = sup.id; }
  if (has(a, 'materials')) p.materials = auMaterials(st, sup, a.materials || [], a.category, allowNew, ops);
  if (has(a, 'cancel')) {
    if (old && planState(st, old) === '완료') throw new Bad('이미 AUDIT 이력과 이어진 일정이라 취소할 수 없습니다');
    p.status = flag(a.cancel) ? '취소' : '예정';
  }
  const where = str(sup.name) + ' ' + (p.date || p.ym);
  let done;
  if (!old) {
    done = await commit('audit', ops.concat([{ coll: 'plans', id: p.id, add: p }]), 'AUDIT 일정 등록', where);
    return { '결과': 'AUDIT 일정 등록. ' + done, '일정': planRow(S.snap.audit || st, p) };
  }
  if (p.ym > old.ym && !p.from) p.from = old.ym;
  const ch = {}, names = { ym: '월', date: '방문일', endDate: '종료일', kind: '구분', topic: '주제', ours: '참석자', memo: '비고', status: '상태' };
  Object.keys(p).forEach(k => { if (JSON.stringify(p[k]) !== JSON.stringify(old[k])) ch[k] = p[k]; });
  if (!Object.keys(ch).length && !ops.length) throw new Bad('바뀌는 내용이 없습니다. 고칠 항목과 새 값을 보내 주세요');
  const note = [where].concat(Object.keys(ch).filter(k => names[k]).map(k => diff(names[k], old[k], ch[k])));
  done = await commit('audit', ops.concat([{ coll: 'plans', id: p.id, set: ch }]), 'AUDIT 일정 수정', note.join(' / '));
  return { '결과': 'AUDIT 일정 수정. ' + done, '일정': planRow(S.snap.audit || st, p) };
};

T.search_suppliers = a => {
  const st = state('audit'), audits = auFilter(st, {}), plans = planFilter(st, {});
  const rows = (st.suppliers || []).filter(x => { const ms = x.materials || []; return wordsIn(a.query, [x.name, x.code, x.contact, x.memo].concat(ms.map(m => m.name))) && (!a.category || ms.some(m => same(m.category, a.category))); });
  return page(order(rows, x => [str(x.name)]), a, x => {
    const al = audits.filter(y => y.supplierId === x.id), nx = plans.find(p => p.supplierId === x.id && planState(st, p) === '예정');
    return slim({ '제조사': x.name, '거래 종료': x.off ? '모든 원자재의 거래가 종료된 제조사입니다' : '', '공급사코드': x.code, '담당': x.contact, '메모': x.memo,
      '원자재': (x.materials || []).map(m => { const s = [m.category, m.off && !x.off ? '거래 종료' : ''].filter(Boolean).join(', '); return m.name + (s ? ' (' + s + ')' : ''); }), 'AUDIT 횟수': al.length,
      '최근 AUDIT': al[0] ? [al[0].no, al[0].date, al[0].result || '판정 전'].join(' ') : '', '다음 일정': nx ? nx.date || nx.ym : '', '샘플': x.sample ? true : null });
  });
};

// ---------------------------------------------------------------- 함께 쓰는 것
const GROUPS = {
  issues: { month: '월', status: '상태', category: '원자재 종류', material: '원자재', supplier: '공급사', source: '구분', plant: '공장', issueType: '이슈 유형', severity: '심각도', owner: '담당자', report8d: '8D' },
  audits: { month: '월', result: '판정', supplier: '제조사', type: '유형', scope: '범위', purpose: '목적', category: '원자재 종류' },
  findings: { grade: '등급', status: '상태', supplier: '제조사', month: '월' },
  plans: { month: '월', state: '상태', supplier: '제조사', kind: '구분' }
};
T.summarize = a => {
  const what = a.what, by = a.group_by, g = has(GROUPS, str(what)) ? GROUPS[what] : null, n = {};
  if (!g) throw new Bad('what은 issues, audits, findings, plans 중 하나로 보내 주세요');
  if (!has(g, str(by))) throw new Bad(what + '는 이렇게 묶을 수 있습니다: ' + Object.keys(g).map(k => k + '(' + g[k] + ')').join(', '));
  let rows, key;
  const st = state(what === 'issues' ? 'rm' : 'audit');
  if (what === 'issues') {
    rows = rmFilter(st, a);
    key = { month: i => str(i.reportDate).slice(0, 7), status: rmStatus, category: i => rmMat(st, i).category, material: i => rmMat(st, i).name, supplier: i => supText(i.supplier) }[by];
  } else if (what === 'audits') {
    rows = auFilter(st, a);
    key = { month: x => str(x.date).slice(0, 7), result: x => x.result || '판정 전', supplier: x => supName(st, x), category: x => auCats(st, x) }[by];
  } else if (what === 'findings') {
    rows = findingRows(st, a);
    key = { month: r => str(r[0].date).slice(0, 7), supplier: r => supName(st, r[0]) }[by] || (r => r[2][by]);
  } else {
    rows = planFilter(st, Object.assign({}, a, { month_from: str(a.date_from).slice(0, 7), month_to: str(a.date_to).slice(0, 7) }));
    key = { month: p => p.ym, state: p => planState(st, p), supplier: p => supName(st, p) }[by];
  }
  key = key || (x => x[by]);
  rows.forEach(r => { const k = key(r); (Array.isArray(k) ? k : [k]).forEach(v => { v = str(v) || '(빈칸)'; n[v] = (has(n, v) ? n[v] : 0) + 1; }); });
  const out = {};
  (by === 'month' ? Object.keys(n).sort() : Object.keys(n).sort((x, y) => n[y] - n[x])).forEach(k => { out[k] = n[k]; });
  return { '전체 건수': rows.length, [g[by] + '별 건수']: out };
};

T.portal_info = () => {
  const rm = S.snap.rm, au = S.snap.audit;
  if (!rm && !au) state('rm');
  const form = (st, fields, options, layout) => fields(st).map(f => slim({ '항목': f.key, '이름': f.label, '필수': f.required ? true : null, '등록 창에 없음': onForm(layout, f.key) ? null : true, '선택지': options(st, f) }));
  const out = { '오늘': today(), '포털': live() ? '열려 있음' : '닫혀 있음 (자료는 ' + (S.synced || '알 수 없음') + ' 기준)' };
  if (rm) out['원자재 issue'] = { '이슈': rm.issues.length, '진행중': rm.issues.filter(i => rmStatus(i) === '진행중').length, '원자재 종류': (rm.lists || {}).categories,
    '원자재': (rm.materials || []).slice(0, 300).map(m => [m.category, m.name, (m.suppliers || []).map(x => supText(x.name)).join(', ')].join(' | ')), '입력 항목': form(rm, rmFields, rmOptions, rm.layout) };
  if (au) {
    const ls = au.lists || {};
    out.AUDIT = { 'AUDIT': au.audits.length, '일정': (au.plans || []).length, '제조사': (au.suppliers || []).map(x => x.name), '원자재 종류': ls.categories, '지적 등급': ls.grades, '지적 상태': ls.fstatus, '일정 구분': ls.planKinds,
      '입력 항목': form(au, auFields, auOptions, cfgOf(au).layout) };
  }
  return out;
};

// ---------------------------------------------------------------- 도구 목록
const P = (desc, type, more) => Object.assign({ type: type || 'string', description: desc }, more);
function formProps(st, fields, options, layout, create) {
  const out = {};
  fields(st).forEach(f => {
    if (st && create && !onForm(layout, f.key)) return;
    const o = options(st, f);
    out[f.key] = P((f.label || f.key) + (create && f.required && f.key !== 'closeDate' ? ' (필수)' : '') + (o && o.length ? '. 선택지: ' + o.join(', ') : f.type === 'date' ? '. YYYY-MM-DD' : '') + (f.key === 'closeDate' ? '. 완료한 이슈에만 적습니다. 진행 중인 이슈에는 저장되지 않습니다' : ''), f.type === 'check' ? 'boolean' : f.type === 'number' ? 'number' : 'string');
  });
  return out;
}
function tools() {
  const rm = S.snap.rm, au = S.snap.audit, rl = rm && rm.layout, al = cfgOf(au).layout;
  const lim = { limit: P('한 번에 받을 건수 (기본 30, 최대 200)', 'integer'), offset: P('건너뛸 건수', 'integer') };
  const dates = { date_from: P('이 날짜부터. YYYY-MM-DD'), date_to: P('이 날짜까지. YYYY-MM-DD') };
  const allow = { allow_new: P('등록돼 있지 않은 이름을 새로 만들 때만 true. 먼저 사용자에게 확인하세요', 'boolean') };
  const fd = { text: P('지적 내용'), grade: P('등급'), due: P('개선 기한. YYYY-MM-DD'), status: P('상태 (예: 개선 중, 완료)'), action: P('개선 내용') };
  const mats = { materials: P('원자재 이름들 (그 제조사에 등록된 원자재)', 'array', { items: { type: 'string' } }) };
  const rmF = { status: P('진행중 또는 완료'), category: P('원자재 종류'), material: P('원자재 이름 일부'), supplier: P('공급사(납품하는 회사) 이름 일부. 제조사 이름으로는 찾을 수 없습니다'), source: P('구분 (예: VOC, 수입검사 불량)'), plant: P('공장'),
    issueType: P('이슈 유형'), severity: P('심각도: 상, 중, 하'), owner: P('담당자'), report8d: P('8D 상태: 미요청, 요청, 회신완료') };
  const auF = { supplier: P('제조사(만드는 회사) 이름 일부'), material: P('원자재 이름 일부'), type: P('AUDIT 유형 일부'), result: P('판정: PASS, FAIL, 판정 전 등') };
  const catNew = { category: P('원자재 종류. 새 원자재일 때 필요') }, openOnly = P('개선이 끝나지 않은 지적이 있는 것만', 'boolean');
  const t = (name, title, description, props, required, write) => ({ name: name, title: title, description: description, inputSchema: { type: 'object', properties: Object.assign.apply(null, [{}].concat(props)), required: required || [] },
    annotations: { title: title, readOnlyHint: !write, destructiveHint: false, idempotentHint: !write, openWorldHint: false } });
  return [
    t('portal_info', '포털 구성 보기', '입력 항목·필수 여부·선택지, 등록된 원자재와 공급사(이슈)·제조사(AUDIT) 이름, 전체 건수를 봅니다. 등록하기 전에 정확한 이름과 선택지를 확인할 때 쓰세요.', []),
    t('search_issues', '원자재 이슈 찾기', '원자재 품질 이슈를 조건으로 찾습니다. 최근 등록일 순입니다. ' + NOMAKER + '.', [{ query: P('찾을 말. 번호·내용·Lot·진행 이력까지 찾고, 띄어 쓰면 모두 들어 있는 것만 나옵니다') }, rmF, dates, lim]),
    t('get_issue', '원자재 이슈 자세히', '이슈 한 건의 모든 항목과 진행 이력을 봅니다. ' + NOMAKER + '.', [{ no: P('이슈 번호. 예: RM-2026-001') }], ['no']),
    t('create_issue', '원자재 이슈 등록', '새 이슈를 등록합니다. 번호는 자동으로 매깁니다. 모르는 값은 지어내지 말고 사용자에게 물어보세요.',
      [{ material: P('원자재 이름 (필수)'), category: P('원자재 종류. 같은 이름이 여러 종류에 있거나 새 원자재일 때 필요'), supplier: P('공급사(납품하는 회사) 이름 (필수)'), itemCode: P('품목코드 (새 공급사일 때)') }, formProps(rm, rmFields, rmOptions, rl, true), allow], ['material', 'supplier', 'description'], true),
    t('update_issue', '원자재 이슈 수정', '이슈의 항목을 고칩니다. 보낸 항목만 바뀝니다. 진행 상황을 덧붙일 때는 add_issue_progress를 쓰세요.',
      [{ no: P('이슈 번호'), material: P('바꿀 원자재 이름'), category: P('원자재 종류'), supplier: P('바꿀 공급사 이름') }, formProps(rm, rmFields, rmOptions, rl, false), allow], ['no'], true),
    t('add_issue_progress', '이슈 진행 이력 추가', '이슈에 진행 내용을 한 줄 더합니다. 상태도 함께 바꿀 수 있습니다.',
      [{ no: P('이슈 번호'), text: P('진행 내용'), date: P('날짜. 비우면 오늘'), status: P('바꿀 상태: 진행중 또는 완료'), author: P('작성자. 비우면 AI') }], ['no', 'text'], true),
    t('search_audits', 'AUDIT 이력 찾기', '제조사 AUDIT 이력을 조건으로 찾습니다. 최근 시행일 순입니다.', [{ query: P('찾을 말. 번호·내용·지적사항까지 찾습니다') }, auF, { open_only: openOnly }, dates, lim]),
    t('get_audit', 'AUDIT 자세히', 'AUDIT 한 건의 모든 항목과 지적사항을 봅니다.', [{ no: P('AUDIT 번호. 예: AU-2026-001') }], ['no']),
    t('create_audit', 'AUDIT 이력 등록', '다녀온 AUDIT을 등록합니다. 같은 달 그 제조사의 일정이 하나면 자동으로 완료 처리됩니다. 앞으로의 일정은 save_plan을 쓰세요. 모르는 값은 지어내지 말고 사용자에게 물어보세요.',
      [{ supplier: P('제조사(만드는 회사) 이름 (필수)') }, catNew, { findings: P('지적사항들', 'array', { items: { type: 'object', properties: fd, required: ['text'] } }) }, mats, formProps(au, auFields, auOptions, al, true), allow], ['supplier', 'date'], true),
    t('update_audit', 'AUDIT 이력 수정', 'AUDIT의 항목을 고칩니다. 보낸 항목만 바뀝니다. 지적사항은 save_finding으로 고칩니다.',
      [{ no: P('AUDIT 번호'), supplier: P('바꿀 제조사 이름') }, catNew, mats, formProps(au, auFields, auOptions, al, false), allow], ['no'], true),
    t('search_findings', '지적사항 찾기', 'AUDIT 지적사항을 개선 기한이 빠른 순으로 봅니다. 기본은 개선이 끝나지 않은 것만 나옵니다.',
      [{ query: P('찾을 말'), supplier: P('제조사 이름 일부'), grade: P('등급'), open_only: P('개선이 끝나지 않은 것만 (기본 true)', 'boolean'), overdue_only: P('개선 기한이 지난 것만', 'boolean') }, dates, lim]),
    t('save_finding', '지적사항 추가·수정', 'AUDIT에 지적사항을 더하거나 고칩니다. finding_no를 비우면 새로 더합니다.', [{ audit_no: P('AUDIT 번호'), finding_no: P('고칠 지적 번호 (get_audit에 나오는 번호)', 'integer') }, fd], ['audit_no'], true),
    t('search_plans', 'AUDIT 일정 찾기', 'AUDIT 일정을 봅니다.', [{ month_from: P('이 달부터. YYYY-MM'), month_to: P('이 달까지. YYYY-MM'), supplier: P('제조사 이름 일부'), state: P('예정, 일정 지남, 완료, 취소') }, lim]),
    t('save_plan', 'AUDIT 일정 등록·수정', 'AUDIT 일정을 새로 넣거나 고칩니다. plan_id를 비우면 새로 넣습니다.',
      [{ plan_id: P('고칠 일정 (search_plans에 나오는 값)'), supplier: P('제조사 이름 (새 일정이면 필수)'), month: P('예정 월. YYYY-MM. 방문일이 미정일 때'), date: P('방문일. YYYY-MM-DD'), end_date: P('종료일 (여러 날일 때)'), kind: P('구분 (예: 정기, 승인)'),
        topic: P('AUDIT 주제'), ours: P('당사 참석자'), memo: P('비고'), cancel: P('true면 취소로 표시, false면 취소를 풂', 'boolean') }, catNew, mats, allow], [], true),
    t('search_suppliers', '제조사 찾기', 'AUDIT을 하는 제조사(만드는 회사)와 담당·원자재·거래 종료 여부·AUDIT 횟수·최근 결과를 봅니다. 이슈의 공급사(납품하는 회사)는 portal_info의 원자재 목록에 있습니다. 어느 공급사가 이 제조사의 것을 납품하는지는 여기서 알 수 없습니다.', [{ query: P('제조사·원자재·담당자 이름 일부'), category: P('원자재 종류') }, lim]),
    t('summarize', '건수 집계', '이슈·AUDIT·지적사항·일정을 월, 회사, 상태 등으로 묶어 건수를 셉니다. 개수나 추이를 물으면 이걸 쓰세요.',
      [{ what: P('무엇을 셀지', 'string', { enum: Object.keys(GROUPS) }), group_by: P('무엇으로 묶을지. ' + Object.keys(GROUPS).map(k => k + ': ' + Object.keys(GROUPS[k]).join(', ')).join(' / ') + '. supplier는 issues에서는 공급사, 나머지에서는 제조사'), query: P('찾을 말') }, rmF, auF, { supplier: P('회사 이름 일부. issues는 공급사, 나머지는 제조사') }, { open_only: P('개선이 끝나지 않은 지적만', 'boolean') }, dates], ['what', 'group_by'])
  ];
}

// ---------------------------------------------------------------- MCP
class RpcError extends Error {
  constructor(code, msg, status, data) { super(msg); this.body = { code: code, message: msg }; if (data) this.body.data = data; this.status = status || 200; }
}
const INFO = { name: 'sqe-portal', title: '동욱용 포털', version: VERSION };
const GUIDE = '동욱용 포털의 원자재 품질 이슈와 제조사 AUDIT 자료를 조회·등록·수정합니다. 등록이나 수정을 하기 전에 바꿀 내용을 사용자에게 보여 주고 확인받으세요. ' +
  '모르는 값은 지어내지 말고 물어보세요. 삭제는 할 수 없으니 포털에서 직접 하도록 안내하세요. ' +
  '이슈의 공급사는 납품하는 회사, AUDIT의 제조사는 만드는 회사라 서로 다를 수 있습니다. 어느 공급사가 어느 제조사의 것을 납품하는지는 여기로 오지 않으니, 물으면 짐작하지 말고 모른다고 답한 뒤 포털의 원자재 raw data에서 확인하라고 안내하세요. "샘플" 표시가 있는 것은 연습용 가상 자료입니다.';

async function rpc(method, params, modern) {
  const extra = modern ? { resultType: 'complete' } : {}, fresh = modern ? { resultType: 'complete', ttlMs: 0, cacheScope: 'private' } : {};
  if (method === 'initialize') {
    const v = params.protocolVersion;
    return { protocolVersion: OLD_PROTOCOLS.indexOf(v) >= 0 ? v : OLD_PROTOCOLS[0], capabilities: { tools: {} }, serverInfo: INFO, instructions: GUIDE };
  }
  if (method === 'server/discover') return Object.assign({ supportedVersions: NEW_PROTOCOLS.concat(OLD_PROTOCOLS), capabilities: { tools: {} }, instructions: GUIDE, _meta: { 'io.modelcontextprotocol/serverInfo': INFO } }, extra, fresh);
  if (method === 'ping') return extra;
  if (method === 'tools/list') return Object.assign({ tools: tools() }, fresh);
  if (method === 'tools/call') {
    if (!has(T, str(params.name))) throw new RpcError(-32602, '없는 도구입니다: ' + params.name);
    const args = {}, given = isObj(params.arguments) ? params.arguments : {};
    Object.keys(given).forEach(k => { if (given[k] != null) args[k] = given[k]; });
    let text, bad = false;
    try { text = JSON.stringify(await T[params.name](args)); } catch (e) {
      bad = true;
      if (e instanceof Bad) text = e.message; else { logError(e); text = '처리하지 못했습니다 (' + e.message + ')'; }      // 자료 모양이 예상과 다를 때도 AI에게 이유를 알려 준다
    }
    return Object.assign({ content: [{ type: 'text', text: text }], isError: bad }, extra);
  }
  throw new RpcError(-32601, '지원하지 않는 요청입니다: ' + method, modern ? 404 : 200);
}
/* 요청 하나 → [HTTP 상태, 답]. 알림이면 답이 없다 */
async function handleRpc(msg, headers) {
  if (!isObj(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    if (isObj(msg) && (has(msg, 'result') || has(msg, 'error'))) return [202];
    return [400, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'JSON-RPC 요청이 아닙니다' } }];
  }
  if (!has(msg, 'id')) return [202];
  try {
    const params = msg.params == null ? {} : msg.params;
    if (!isObj(params)) throw new RpcError(-32602, 'params는 객체여야 합니다', 400);
    const v = isObj(params._meta) ? params._meta['io.modelcontextprotocol/protocolVersion'] : undefined, modern = v != null;
    if (modern) {
      const hv = headers['mcp-protocol-version'], hm = headers['mcp-method'];
      if ((hv && hv !== v) || (hm && hm !== msg.method)) throw new RpcError(-32020, '머리글과 요청 내용이 다릅니다', 400);
      if (NEW_PROTOCOLS.indexOf(v) < 0) throw new RpcError(-32022, 'Unsupported protocol version', 400, { supported: NEW_PROTOCOLS.concat(OLD_PROTOCOLS), requested: str(v) });
    }
    return [200, { jsonrpc: '2.0', id: msg.id, result: await rpc(msg.method, params, modern) }];
  } catch (e) {
    if (!(e instanceof RpcError)) throw e;
    return [e.status, { jsonrpc: '2.0', id: msg.id, error: e.body }];
  }
}

// ---------------------------------------------------------------- 웹 서버
let KEY = '', URLS = [];
const streams = new Map();      // 예전 접속 방식(SSE)으로 붙은 AI들

const hash = v => crypto.createHash('sha256').update(str(v)).digest();
const keyOk = given => crypto.timingSafeEqual(hash(given), hash(KEY));
/* 포털 통로는 포털 화면에서만. MCP 통로는 주소의 비밀 글자로 확인하므로 웹으로 쓰는 회사 AI도 받는다 */
const originOk = (req, origin) => req.url.indexOf('/portal/') !== 0 || PORTAL_ORIGINS.indexOf(origin) >= 0 || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

function reply(req, res, code, obj, more) {
  if (res.headersSent || res.destroyed) return;
  const data = obj == null ? '' : JSON.stringify(obj), h = Object.assign({ 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(data) }, more), origin = req.headers.origin;
  if (origin && originOk(req, origin)) { h['Access-Control-Allow-Origin'] = origin; h.Vary = 'Origin'; }
  if (data) h['Content-Type'] = 'application/json; charset=utf-8';
  if (code === 204) delete h['Content-Length'];
  res.writeHead(code, h);
  res.end(data);
}
function readBody(req) {
  return new Promise((ok, no) => {
    const l = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { l.length = 0; no(new RangeError('too big')); } else l.push(c); });
    req.on('end', () => ok(Buffer.concat(l).toString('utf8')));
    req.on('error', no); req.on('aborted', () => no(new Error('aborted')));
  });
}
/* 예전 접속 방식(HTTP+SSE)만 되는 AI용. 답을 이 통로로 보낸다 */
function openStream(req, res, key) {
  const sid = crypto.randomBytes(8).toString('hex'), h = { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store' };
  if (req.headers.origin) h['Access-Control-Allow-Origin'] = req.headers.origin;
  res.writeHead(200, h);
  res.write('event: endpoint\ndata: /sse/' + key + '/' + sid + '\n\n');
  const ping = setInterval(() => res.write(': ping\n\n'), 15000);
  streams.set(sid, res);
  res.on('close', () => { clearInterval(ping); streams.delete(sid); });
}
/* 포털 화면과 자료를 주고받는 통로. 이 PC에서 연 포털만 쓸 수 있다 */
async function portal(req, res, act, b) {
  if (['127.0.0.1', '::1', '::ffff:127.0.0.1'].indexOf(req.socket.remoteAddress) < 0 || !originOk(req, req.headers.origin || 'null')) return reply(req, res, 403, { error: '이 PC에서 연 포털만 연결할 수 있습니다' });
  const client = str(b.client), other = { error: 'other' };
  if (act === 'hello' && client) { const out = hello(client, !!b.take); return reply(req, res, out ? 200 : 409, out ? Object.assign(out, { urls: URLS }) : other); }
  if (['push', 'wait', 'bye'].indexOf(act) < 0 || client !== S.client) return reply(req, res, 409, other);
  if (act === 'push') { push(b); return reply(req, res, 200, {}); }
  if (act === 'bye') { bye(); return reply(req, res, 200, {}); }
  const out = await wait(client, isObj(b.after) ? b.after : {}, res);
  reply(req, res, out ? 200 : 409, out || other);
}
async function handle(req, res) {
  const p = req.url.split('?')[0], origin = str(req.headers.origin);
  if (req.method === 'OPTIONS') {
    if (!originOk(req, origin)) return reply(req, res, 403);
    return reply(req, res, 204, null, { 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] || 'content-type', 'Access-Control-Allow-Private-Network': 'true', 'Access-Control-Max-Age': '600' });
  }
  if (req.method !== 'POST') {
    const m = /^\/sse\/([^/]+)\/?$/.exec(p);
    if (m && req.method === 'GET') return keyOk(m[1]) ? openStream(req, res, m[1]) : reply(req, res, 401, { error: '주소가 맞지 않습니다' });
    if (p === '/') return reply(req, res, 200, { name: '동욱용 포털 MCP', version: VERSION });
    return p.indexOf('/mcp') === 0 ? reply(req, res, 405, { error: '이 주소는 MCP 연결에 등록해서 씁니다' }, { Allow: 'POST' }) : reply(req, res, 404, { error: '이 주소는 MCP 연결에 등록해서 씁니다' });
  }
  let raw, msg;
  try { raw = await readBody(req); } catch (e) { return e instanceof RangeError ? reply(req, res, 413, { error: '요청이 너무 큽니다' }, { Connection: 'close' }) : undefined; }
  const m = /^\/(mcp|portal|sse)(?:\/([^/]*))?(?:\/(\w+))?\/?$/.exec(p);
  if (!m) return reply(req, res, 404, { error: '없는 주소입니다' });
  const bearer = /^Bearer\s+(.+)$/i.exec(str(req.headers.authorization));
  if (!keyOk(m[2]) && !(m[1] === 'mcp' && bearer && keyOk(bearer[1].trim()))) return reply(req, res, 401, { error: '주소가 맞지 않습니다. 연결 프로그램 창에 나온 주소를 끝까지 넣어 주세요' });
  try { msg = JSON.parse(raw); } catch (e) { return reply(req, res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON을 읽지 못했습니다' } }); }
  if (m[1] === 'portal') return portal(req, res, m[3], isObj(msg) ? msg : {});
  if (m[1] === 'sse') {
    const to = streams.get(m[3]);
    if (!to) return reply(req, res, 404, { error: '끊어진 접속입니다. 다시 연결해 주세요' });
    reply(req, res, 202);
    const out = (await handleRpc(msg, req.headers))[1];
    if (out) to.write('event: message\ndata: ' + JSON.stringify(out) + '\n\n');
    return;
  }
  if (Array.isArray(msg)) {      // 2025-03-26 규격의 묶음 요청
    const outs = [];
    for (const x of msg) { const out = (await handleRpc(x, req.headers))[1]; if (out) outs.push(out); }
    return outs.length ? reply(req, res, 200, outs) : reply(req, res, 202);
  }
  const r = await handleRpc(msg, req.headers);
  reply(req, res, r[0], r[1]);
}

// ---------------------------------------------------------------- 시작
/* 이 PC의 회사망 주소. 실제로 보내지는 않고 어느 주소로 나가는지만 알아낸다 */
function lanIp() {
  return new Promise(ok => {
    const k = require('dgram').createSocket('udp4'), any = () => { const n = os.networkInterfaces(); for (const i of Object.keys(n)) for (const x of n[i]) if (!x.internal && (x.family === 'IPv4' || x.family === 4)) return x.address; return ''; };
    const end = v => { try { k.close(); } catch (e) { /* 이미 닫힘 */ } ok(v && v.indexOf('127.') !== 0 && v !== '0.0.0.0' ? v : any()); };
    k.on('error', () => end(''));
    k.connect(1, '10.255.255.255', e => { let a = ''; try { a = e ? '' : k.address().address; } catch (x) { /* 못 알아내면 다른 방법으로 */ } end(a); });
  });
}
function askWhere() {
  console.log('회사 AI가 어디에서 접속하나요?\n\n  1. 이 PC에 설치해서 쓰는 AI 프로그램\n  2. 웹으로 쓰는 회사 AI (사내 서버에서 이 PC로 접속)\n');
  return new Promise(ok => {
    const rl = require('readline').createInterface({ input: process.stdin, output: process.stdout }), q = '번호를 적고 Enter (모르면 1): ';
    let picked = false;
    const got = v => { v = v.trim() || '1'; if (v !== '1' && v !== '2') return rl.question(q, got); picked = true; rl.close(); console.log(''); ok(v === '2'); };
    rl.on('close', () => { if (!picked) process.exit(0); });
    rl.question(q, got);
  });
}
/* 윈도우: 다음부터 더블클릭으로 켤 수 있게 시작 파일을 만들어 둔다 */
function starter() {
  const p = path.join(__dirname, '시작.cmd');
  if (process.platform !== 'win32' || fs.existsSync(p)) return false;
  try { fs.writeFileSync(p, ['@echo off', 'cd /d "%~dp0"', 'node "' + path.basename(__filename) + '" %*', 'pause', ''].join('\r\n')); return true; } catch (e) { return false; }
}
async function main(argv) {
  fs.mkdirSync(DATA, { recursive: true });
  const cfg = readJSON('config.json', {}), first = !cfg.key;
  if (first || argv.indexOf('--newkey') >= 0) cfg.key = crypto.randomBytes(16).toString('hex');
  if (argv.indexOf('--port') >= 0) cfg.port = Math.trunc(Number(argv[argv.indexOf('--port') + 1]));
  if (!(cfg.port > 0 && cfg.port < 65536)) cfg.port = 8790;
  if (cfg.lan === undefined || argv.indexOf('--setup') >= 0) cfg.lan = await askWhere();
  writeJSON('config.json', cfg);
  load();
  KEY = cfg.key;
  const url = h => 'http://' + h + ':' + cfg.port + '/mcp/' + cfg.key, here = url('127.0.0.1');
  URLS = cfg.lan ? [await lanIp(), os.hostname()].filter(Boolean).map(url) : [here];
  const srv = http.createServer((req, res) => {
    handle(req, res).catch(e => { logError(e); reply(req, res, 500, { error: '연결 프로그램에서 오류가 났습니다 (sqe_mcp_data/error.log)' }); });
  });
  srv.keepAliveTimeout = 65000; srv.headersTimeout = 70000;
  srv.on('error', e => {
    console.log(cfg.port + '번 포트를 열지 못했습니다. 이미 켜져 있는 창이 있는지 확인해 주세요.\n다른 프로그램이 쓰는 포트라면  node ' + path.basename(__filename) + ' --port ' + (cfg.port + 1) + '  로 실행하세요.\n(' + e.message + ')');
    process.exit(1);
  });
  srv.listen(cfg.port, cfg.lan ? '0.0.0.0' : '127.0.0.1', () => {
    console.log('동욱용 포털 MCP가 켜졌습니다. 쓰는 동안 이 창을 닫지 마세요.\n');
    console.log('포털에 붙여 넣을 주소\n  ' + here + '\n');
    console.log('회사 AI에 등록할 주소' + (URLS.length > 1 ? ' (둘 중 하나만)' : '') + '\n  ' + URLS.join('\n  ') + '\n');
    if (cfg.lan) console.log('윈도우 방화벽이 물으면 "액세스 허용"을 누르세요. 회사 서버가 이 PC에 접속할 수 있어야 합니다.');
    console.log('이 주소를 아는 사람은 자료를 보고 고칠 수 있으니 다른 사람에게 알려 주지 마세요.');
    if (first && process.platform === 'win32' && require('child_process').spawnSync('clip', { input: here, shell: true, timeout: 5000 }).status === 0) console.log('포털에 붙여 넣을 주소를 복사해 두었습니다.');
    if (starter()) console.log('다음부터는 이 폴더의 시작.cmd를 더블클릭하면 켜집니다.');
  });
  process.on('SIGINT', () => { console.log('\n껐습니다.'); process.exit(0); });
}
process.on('uncaughtException', e => { logError(e); });
main(process.argv.slice(2)).catch(e => { console.log(e.stack); process.exit(1); });
