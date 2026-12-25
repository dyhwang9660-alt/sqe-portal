/* 시험할 때의 '오늘'을 늘 같은 날로 둔다. 시험 자료의 날짜가 정해져 있어서, 진짜 오늘을 쓰면 몇 달 뒤에는 화면이 멀쩡해도 실패한다.
   run.py가 NODE_OPTIONS로 모든 시험에 끼운다. SQE_SHIFT: 진짜 시각에 더할 밀리초. 시간은 그대로 흐른다 */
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
if (off) {
  shift(off);
  const M = require('module'), load = M._load, done = new WeakSet();
  const page = '(' + shift + ')(' + off + ')';
  const wrap = b => {
    const make = b.newContext;
    b.newContext = async function () { const c = await make.apply(this, arguments); await c.addInitScript(page); return c; };
    return b;
  };
  M._load = function (name) {
    const m = load.apply(this, arguments);
    if (/(^|\/)playwright(-core)?(\/index\.js)?$/.test(name) && m && m.chromium && !done.has(m.chromium)) {
      done.add(m.chromium); const go = m.chromium.launch;
      m.chromium.launch = async function () { return wrap(await go.apply(this, arguments)); };
    }
    return m;
  };
}
