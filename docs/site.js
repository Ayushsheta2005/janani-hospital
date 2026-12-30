// Open or closed now, always by India time.
const H = { 0: [[630, 750]] }; for (let d = 1; d < 7; d++) H[d] = [[600, 810], [990, 1170]];
const clock = m => `${(m / 60 | 0) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
function openText(now) {
  const i = new Date(now.getTime() + 330 * 60000), day = i.getUTCDay(), m = i.getUTCHours() * 60 + i.getUTCMinutes();
  const cur = H[day].find(w => m >= w[0] && m < w[1]); if (cur) return [true, F.open(clock(cur[1]))];
  const later = H[day].find(w => m < w[0]); if (later) return [false, F.today(clock(later[0]))];
  const n = (day + 1) % 7; return [false, F.next(S.days[n], clock(H[n][0][0]))];
}
const o = document.getElementById('open');
function tick() { const [on, text] = openText(new Date()); o.textContent = text; o.classList.toggle('on', on); o.hidden = false; }
tick(); setInterval(tick, 60000);

// Due date: first day of last period + 280 days. All dates are counted in whole days.
const DAY = 864e5, out = document.getElementById('dueOut'), inp = document.getElementById('lmp');
const today = () => { const i = new Date(Date.now() + 330 * 60000); return Date.UTC(i.getUTCFullYear(), i.getUTCMonth(), i.getUTCDate()); };
const show = (ms, y) => new Date(ms).toLocaleDateString(S.lang + '-IN', { timeZone: 'UTC', day: 'numeric', month: 'short', ...(y && { year: 'numeric' }), numberingSystem: 'latn' });
inp.max = new Date(today()).toISOString().slice(0, 10); inp.min = new Date(today() - 300 * DAY).toISOString().slice(0, 10);
document.getElementById('dueForm').addEventListener('submit', e => {
  e.preventDefault();
  const lmp = Date.parse(inp.value + 'T00:00:00Z'), gone = (today() - lmp) / DAY;
  out.replaceChildren();
  const add = (tag, text, cls) => { const x = document.createElement(tag); x.textContent = text; if (cls) x.className = cls; out.append(x); return x; };
  if (!(gone >= 0 && gone <= 300)) return add('p', S.due.bad, 'bad');
  add('p', S.due.due, 'k'); add('p', show(lmp + 280 * DAY, true), 'date');
  const dl = add('dl', '');
  for (const [k, v] of [[S.due.now, F.weeks(gone / 7 | 0, gone % 7)], [S.due.nt, [77, 97]], [S.due.an, [126, 154]], [S.due.gl, [168, 196]]]) {
    const r = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd');
    a.textContent = k; b.textContent = Array.isArray(v) ? `${show(lmp + v[0] * DAY)} – ${show(lmp + v[1] * DAY, true)}` : v;
    if (Array.isArray(v) && gone > v[1]) r.className = 'past';
    r.append(a, b); dl.append(r);
  }
  add('p', S.due.note, 'note');
});
