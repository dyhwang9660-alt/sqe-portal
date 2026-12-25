// 독립 검토에서 나온 접기 지적: node t20.js [묶음…]
const { S, more, R, row, T, rows, DB, mod } = require('./fd.js'); const { chromium } = require('playwright');
const W = (p, n) => p.waitForTimeout(n || 450), all = async p => { await p.click('[data-act="fold-all"]'); await W(p); };
const line = async (p, s) => ((await R(p)).find(x => x.t.includes(s)) || { t: '(없음)' }).t;
let n = 0, bad = 0; const k = (v, t) => { n++; if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', t); };
const J = {
  async blank(b) {
    const p = await S(b); await mod(p, "d.rows.push({id:'q1',category:'',name:'',supplier:'라온포일',code:'',contact:'',plant:'C공장',itemCode:'',spec:'',memo:''});d.rows.push({id:'q2',category:'용제',name:'NMP',supplier:'',code:'',contact:'',plant:'B공장',itemCode:'',spec:'',memo:''})"); await all(p);
    let t = await line(p, '라온포일'); k(/18㎛ 동박 원자재명 없음 1/.test(t) && /종류 없음 1/.test(t), '이름 없는 줄 수가 보인다: ' + t); t = await line(p, '세진정밀'); k(/PGMEA 원자재명 없음 1 ?확인 필요 1/.test(t), '확인 필요와 함께: ' + t);
    await p.click('[data-g="mat"]'); await W(p); await all(p); t = await line(p, 'NMP'); k(/공급사 없음 1/.test(t), '원자재별: ' + t); await p.close();
  },
  async sort(b) {
    const p = await S(b); await more(p); await p.evaluate(() => { const k = 'rm-issue-manager-v2', d = JSON.parse(localStorage[k]), i0 = d.issues.find(i => !i.sample); for (let i = 1; i <= 6; i++) { const m = { id: 'mz' + i, category: MD.read().lists.categories[i % 2], name: '동박 ' + i + '호' }; d.materials.push(Object.assign({}, d.materials[0], m)); d.issues.push(Object.assign({}, i0, { id: 'iz' + i, no: 900 + i, materialId: m.id, supplier: '한슬동박', plant: i % 3 === 2 ? 'C공장' : 'A공장' })); } localStorage[k] = JSON.stringify(d); });
    await p.reload(); await W(p, 800); const see = () => p.$$eval('table.raw tr[data-row]', l => l.filter(t => t.querySelector('td.sup b')).map(t => t.querySelector('td.sup b').innerText));
    const sum = async () => p.$$eval('table.raw tr[data-row]', l => l.map(t => { const c = [...t.querySelectorAll('td')].find(c => /진행|^\d+$/.test(c.innerText.trim()) && c.querySelector('.nb b') && !c.querySelector('.gr')); return c ? +c.querySelector('.nb b').innerText : 0; }));
    await p.locator('th button', { hasText: '이슈' }).click(); await W(p); await p.locator('th button', { hasText: '이슈' }).click(); await W(p); const open = await see(); await all(p); const shut = await see(), v = await sum();
    k(v[0] === 6 && v.every((x, i) => !i || v[i - 1] >= x), '접은 줄은 이슈 많은 차례 ' + v); k(open.join() === shut.join(), '접어도 업체 차례가 그대로 ' + shut); await p.locator('th button', { hasText: '이슈' }).click(); await W(p); await p.locator('th button', { hasText: '이슈' }).click(); await W(p);
    const u = await sum(); const z = u.filter(Boolean); k(z.every((x, i) => !i || z[i - 1] <= x) && u.slice(0, z.length).every(Boolean), '적은 차례, 없는 것은 뒤로 ' + u); await p.close();
  },
  async second(b) {
    const p = await S(b); await more(p); for (const [g, c] of [['sup', [['code', 'supplier'], ['name', 'category'], ['plant']]], ['mat', [['supplier', 'name'], ['plant'], ['issue']]], ['mat', [['category', 'name'], ['supplier'], ['plant']]]]) {
      await p.evaluate(c => { const d = MD.read(); d.cfg.scr = c; const r = d.rows.find(r => r.name === 'NMP'); if (!d.rows.some(r => r.id === 'mm1')) d.rows.push(Object.assign({}, r, { id: 'mm1', supplier: '다른업체', code: 'M1', plant: 'B공장' })); MD.write(d); localStorage.removeItem('sqe-mat-fold'); }, c); await p.reload(); await W(p, 700); await p.click('[data-g="' + g + '"]'); await W(p);
      const a = (await R(p)).length, f = await p.locator('.fo').count(); await all(p); const h = (await R(p)).filter(x => x.fd).length, o = await p.locator('.fd .fo').count(); k(f > 0 && h > 0 && h === o, g + ' ' + JSON.stringify(c[0]) + ' 접기 단추 ' + f + ', 접은 줄 ' + h + ' = 단추 ' + o);
      await p.locator('.fd .fo').first().focus(); k(await p.evaluate(() => /종|곳/.test(document.activeElement.getAttribute('aria-label')) && !/undefined/.test(document.activeElement.getAttribute('aria-label'))), '읽어 주는 이름 ' + await p.evaluate(() => document.activeElement.getAttribute('aria-label'))); await p.keyboard.press('Enter'); await W(p); k((await R(p)).filter(x => x.fd).length === h - 1, '키보드로 하나만 펼치기'); if (g === 'sup') await p.screenshot({ path: '../../k/g1.png' }); k(a > h, '줄 수 ' + a);
    } await p.close();
  },
  async end(b) { const p = await S(b); await all(p); const t = await line(p, '가온글라스'); k(/거래 종료 1/.test(t), '일부만 거래 종료: ' + t); await p.close(); },
  async twice(b) {
    for (const w of [390, 1000, 1440]) {
      const p = await S(b); await more(p); await p.evaluate(() => { const d = MD.read(); for (let i = 0; i < 25; i++) d.rows.push({ id: 'h' + i, category: '용제', name: '뒤품목 ' + i, supplier: '히트업체 ' + (i % 25), code: '', contact: '', plant: 'A공장', itemCode: '', spec: '', memo: '' }); MD.write(d); }); await p.setViewportSize({ width: w, height: 800 }); await p.reload(); await W(p, 800);
      await p.evaluate(() => { const m = document.querySelector('.main'), t = document.querySelector('tr[data-id="z20_0"]'); m.scrollTop += t.getBoundingClientRect().top - 330; }); await W(p, 500); const q = await p.locator('#now b').boundingBox(); await p.mouse.click(q.x + 5, q.y + 8); await W(p, 650);
      const z = await p.evaluate(() => { const n = document.querySelector('#now'), t = [...document.querySelectorAll('tr.fd')].find(t => /한슬동박/.test(t.innerText)); return [t && Math.round(t.getBoundingClientRect().top - document.querySelector('.main').getBoundingClientRect().top - parseFloat(getComputedStyle(n).top)), n.classList.contains('on')]; });
      k(z[0] !== null && Math.abs(z[0]) <= 2 && !z[1], w + '폭: 접은 줄이 이름 자리에 온다 ' + z); await p.mouse.click(q.x + 5, q.y + 8); await W(p, 650); k(!(await R(p)).some(x => x.fd && /한빛케미칼/.test(x.t)), w + '폭: 한 번 더 눌러도 앞 업체는 접히지 않는다'); await p.close();
    }
  },
  async shift(b) {
    const p = await S(b); await more(p); const pick = async f => { await p.locator('tr[data-id="z6_0"] .ck').click(); if (f) { await row(p, '한슬동박').locator('.fo').click(); await W(p); } await row(p, '가온글라스').locator('.ck').click({ modifiers: ['Shift'] }); await W(p, 300); const t = parseInt(T(await p.innerText('#bulk'))); await p.click('[data-b="x"]'); await W(p, 300); return t; };
    const a = await pick(false), c = await pick(true); k(a > 5 && c >= a, 'Shift로 이어 고르기: 펼친 채 ' + a + '줄, 접은 뒤 ' + c + '줄(업체 전체)'); await p.close();
  },
  async store(b) {
    const p = await S(b); await more(p); await row(p, '한빛케미칼').locator('.fo').click(); await W(p); await p.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'sqe-mat-fold') throw new Error('가득 참'); return o.call(this, k, v); }; });
    await row(p, '한슬동박').locator('.fo').click(); await W(p); k((await R(p)).filter(x => x.fd).length === 2, '저장하지 못해도 접힌다'); await row(p, '한슬동박').locator('.fo').click(); await W(p); k((await R(p)).filter(x => x.fd).length === 1, '다시 펼치기'); await p.close();
    const q = await S(b); await more(q); const fs = require('fs'), z = await q.context().newPage(); await z.route('http://m.test/**', r => { const f = '@WORK@/p2/repo' + decodeURIComponent(new URL(r.request().url()).pathname); fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: 'text/html; charset=utf-8' }) : r.fulfill({ status: 404 }); }); await z.goto('http://m.test/pages/materials.html'); await W(z, 700);
    await z.click('[data-act="fold-all"]'); await W(q, 900); k((await R(q)).filter(x => x.fd).length >= 5, '다른 탭에서 모두 접으면 이 탭도 따라간다'); await z.close(); await q.close();
  }
};
(async () => { const b = await chromium.launch(), w = process.argv.slice(2); for (const x of w.length ? w : Object.keys(J)) { console.log('-- ' + x); try { await J[x](b); } catch (e) { k(false, x + ' ' + e.message.replace(/\s+/g, ' ').slice(0, 400)); } } console.log(n + '개, 실패 ' + bad); await b.close(); })();
