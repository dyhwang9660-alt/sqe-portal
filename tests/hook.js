/* run.py가 NODE_OPTIONS로 모든 시험에 끼우는 두 가지.
   1. 시험할 때의 '오늘'을 늘 같은 날로 둔다. 시험 자료의 날짜가 정해져 있어서, 진짜 오늘을 쓰면 몇 달 뒤에는 화면이 멀쩡해도 실패한다.
      SQE_SHIFT: 진짜 시각에 더할 밀리초. 시간은 그대로 흐른다.
   2. 화면에서 난 오류를 모두 모아 끝에 'FAIL 화면 오류'로 적는다. 시험이 스스로 보지 않아도 놓치지 않는다. */
const off = +process.env.SQE_SHIFT || 0;
function shift(off) {
  const D = Date, now = () => D.now() + off; let cur = now;      /* cur: 시험이 Date.now를 제 시계로 바꾸면 그것 */
  const X = new Proxy(D, {
    construct: (t, a, n) => Reflect.construct(t, a.length ? a : [now()], n === X ? t : n),
    apply: () => new D(now()).toString(),
    get: (t, k) => k === 'now' ? cur : Reflect.get(t, k),
    set: (t, k, v) => { if (k === 'now') cur = v; else t[k] = v; return true; }
  });
  D.prototype.constructor = X; globalThis.Date = X;
}
const M = require('module'), load = M._load, done = new WeakSet(), errs = [];
if (off) shift(off);
const page = '(' + shift + ')(' + off + ')';
function wrap(b) {
  const make = b.newContext;
  b.newContext = async function () {
    const c = await make.apply(this, arguments);
    if (off) await c.addInitScript(page);
    c.on('weberror', e => errs.push(String(e.error() && e.error().stack || e.error())));
    return c;
  };
  return b;
}
M._load = function (name) {
  const m = load.apply(this, arguments);
  if (/(^|\/)playwright(-core)?(\/index\.js)?$/.test(name) && m && m.chromium && !done.has(m.chromium)) {
    done.add(m.chromium); const go = m.chromium.launch;
    m.chromium.launch = async function () { return wrap(await go.apply(this, arguments)); };
  }
  return m;
};
process.on('exit', () => {
  if (!errs.length) return;
  require('fs').writeSync(1, errs.slice(0, 5).map(e => '\nFAIL 화면 오류 ' + e.split('\n').slice(0, 3).join(' < ')).join('') + '\n');
  process.exitCode = 1;
});
