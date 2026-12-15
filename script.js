/* Sprout — vanilla JS plant care app. All data persists in localStorage ("sprout.v1"). */
'use strict';
const KEY = 'sprout.v1', $ = (s, r = document) => r.querySelector(s);
const PUSH_DEVICE_KEY = 'sprout.device.key', PUSH_ENABLED_KEY = 'sprout.push.enabled';
const PUSH_PUBLIC_KEY = 'BLUOUKiagnMcFL8OIc7M6s4m0A5_qWoQAfdhTFxRzUajvFwmUS24X0gQ-QwT6SPcO6hgTfQmcF7CC0J1z-xJd1g';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------- Icons (Lucide-style strokes) ---------- */
const P = {
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.5 5-7"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  eye: '<path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12"/><circle cx="12" cy="12" r="3"/>',
  drop: '<path d="M12 22a7 7 0 0 0 7-7c0-4-7-13-7-13S5 11 5 15a7 7 0 0 0 7 7"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  grid: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>'
};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const FB = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><rect width="640" height="480" fill="#cfdccb"/><g transform="translate(260 160) scale(5)" fill="none" stroke="#3f5b47" stroke-width="1.2" stroke-linecap="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.5 5-7"/></g></svg>');
const img = (src, alt) => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.onerror=null;this.src=FB">`;
const UN = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=640&q=70`;
const CATIMG = { Indoor: UN('1485955900006-10f4d324d411'), Succulent: UN('1459411552884-841db9b3cc2a'), Herb: UN('1466781783364-36c955e42a7f'), Flowering: UN('1509423350716-97f9360b4e09'), Outdoor: UN('1416879595882-3373a0480b5b') };
const CATS = Object.keys(CATIMG), SUNS = ['Full sun', 'Bright indirect', 'Partial shade', 'Low light'];
const TYPES = { water: { l: 'Watering', i: 'drop', c: '#5b8fa3' }, fert: { l: 'Fertilizing', i: 'leaf', c: '#7a9a5b' }, prune: { l: 'Pruning', i: 'edit', c: '#d9a441' }, repot: { l: 'Repotting', i: 'box', c: '#8a6a4f' } };

/* ---------- Dates (all local, YYYY-MM-DD strings) ---------- */
const pad = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date()), add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const diff = (a, b) => Math.round((pd(a) - pd(b)) / 864e5), fmt = s => pd(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const rel = s => { const d = diff(s, today()); return d < 0 ? `${-d}d overdue` : d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `In ${d} days`; };
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && ymd(pd(s)) === s;

/* ---------- Store ---------- */
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } })() || { users: [], session: null, data: {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); queuePushSync(); } catch { toast('Storage is full. Try a smaller photo.'); } };
const U = () => S.users.find(u => u.id === S.session), D = () => S.data[S.session];
async function hash(p) { if (window.crypto?.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('sprout:' + p)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } return btoa('sprout:' + p); }

/* Creating a plant also creates its recurring watering/fertilizing tasks */
function plantTasks(p, offW = p.water, offF = p.fert) {
  const t = [{ id: uid(), plantId: p.id, type: 'water', every: p.water, next: add(today(), offW), history: [] }];
  if (p.fert > 0) t.push({ id: uid(), plantId: p.id, type: 'fert', every: p.fert, next: add(today(), offF), history: [] });
  return t;
}
function seedData() {
  const rows = [['Monstera', '1614594975525-e45190c55d0b', 'Indoor', 'Bright indirect', 7, 30, 'Wipe the leaves monthly to keep them glossy.'],
    ['Snake Plant', CATIMG.Indoor, 'Indoor', 'Low light', 14, 60, 'Let soil dry out fully between waterings.'],
    ['Aloe Vera', CATIMG.Succulent, 'Succulent', 'Full sun', 14, 90, 'Use gritty, fast-draining soil.'],
    ['Peace Lily', CATIMG.Flowering, 'Flowering', 'Partial shade', 5, 30, 'Droops when thirsty, recovers quickly.'],
    ['Basil', CATIMG.Herb, 'Herb', 'Full sun', 2, 14, 'Pinch flower buds to keep leaves coming.'],
    ['Areca Palm', CATIMG.Outdoor, 'Outdoor', 'Partial shade', 4, 30, 'Prefers humid air; mist in dry months.']];
  const plants = rows.map(r => ({ id: uid(), name: r[0], img: r[1].includes('http') ? r[1] : UN(r[1]), cat: r[2], sun: r[3], water: r[4], fert: r[5], notes: r[6], planted: add(today(), -120) }));
  let tasks = []; plants.forEach((p, i) => tasks.push(...plantTasks(p, i % 4 - 1, 3 + i * 3)));
  tasks.push({ id: uid(), plantId: plants[0].id, type: 'prune', every: 90, next: add(today(), 12), history: [] }, { id: uid(), plantId: plants[1].id, type: 'repot', every: 365, next: add(today(), 40), history: [] });
  return { plants, tasks, sent: [], settings: { notif: true, water: true, fert: true, prune: true, repot: true, time: '08:00' } };
}

/* ---------- UI helpers ---------- */
const app = $('#app'), dlg = $('#dlg'), ui = { q: '', cat: 'All', edit: null, cal: null, sel: null };
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; $('#toasts').append(t); setTimeout(() => t.remove(), 2800); }
const go = h => { location.hash = '#' + h; };
function modal(html) { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); }
function ask(msg, label, fn) { modal(`<h3>${esc(msg)}</h3><p class="mute" style="margin:.6rem 0 1.4rem">This can't be undone.</p><div class="row between"><button class="btn ghost" data-act="close">Cancel</button><button class="btn danger" data-act="confirm">${label}</button></div>`); ui.confirm = fn; }
const plantOf = id => D().plants.find(p => p.id === id);
const taskLabel = t => `${TYPES[t.type].l}`;
const empty = (i, t, p, b) => `<div class="empty"><div class="ib">${ic(i, 24)}</div><h3 style="color:var(--ink)">${t}</h3><p>${p}</p>${b || ''}</div>`;

/* ---------- Views ---------- */
function home() {
  const f = [['bell', 'Reminders that arrive on time', 'Browser notifications tell you what needs care each morning.'], ['cal', 'A calendar for every plant', 'See waterings, feedings, pruning and repotting laid out by month.'], ['drop', 'Schedules that reschedule themselves', 'Mark a task done and the next date is worked out for you.'], ['bulb', 'Tips that fit the season', 'Daily advice plus guidance matched to each plant you own.']];
  return `<header class="nav"><a class="brand" href="#home">${ic('leaf', 26)} Sprout</a><nav><a href="#features">Features</a><a href="#benefits">Benefits</a><a href="#login">Log in</a><a class="btn" href="#register">Get started</a></nav></header>
  <section class="hero"><div><h1>Every plant, watered on time.</h1><p>Sprout keeps a care schedule for each plant you own and nudges you when something is due. No more guessing when the fern last had a drink.</p><div class="row"><a class="btn" href="#register">Get started free</a><a class="btn ghost" href="#login">I have an account</a></div></div>
  <div style="position:relative"><div class="collage">${img(UN('1614594975525-e45190c55d0b'), 'Monstera leaves')}</div><div class="float"><div class="dot">${ic('drop')}</div><div><b>Monstera</b><div class="sm mute">Water today</div></div></div></div></section>
  <section class="band alt" id="features"><h2>Everything a plant shelf needs</h2><div class="feat">${f.map(x => `<div class="card"><div class="ib">${ic(x[0])}</div><h3>${x[1]}</h3><p>${x[2]}</p></div>`).join('')}</div></section>
  <section class="band" id="benefits"><h2>Why people keep their plants alive with Sprout</h2><div class="feat">${[['Less overwatering', 'Schedules follow each plant’s own rhythm, not a one-size rule.'], ['One place for everything', 'Photos, notes, light needs and tasks sit together.'], ['Works offline', 'Your data stays in your browser. No account server needed.']].map(x => `<div class="card"><h3>${x[0]}</h3><p class="mute" style="margin-top:.4rem">${x[1]}</p></div>`).join('')}</div></section>
  <section class="cta"><h2>Give your plants a routine</h2><p style="opacity:.85;margin-top:.6rem">Create an account and add your first plant in under a minute.</p><a class="btn" href="#register">Get started</a></section><footer class="pub">© ${new Date().getFullYear()} Sprout</footer>`;
}
function auth(mode) {
  const reg = mode === 'register';
  return `<div class="auth"><aside style="background-image:url('${UN('1485955900006-10f4d324d411')}')"><div>Small routines, thriving plants.</div></aside><main><form data-form="${mode}" novalidate>
  <a class="brand" href="#home" style="margin-bottom:1.5rem">${ic('leaf', 26)} Sprout</a><h2 style="margin-bottom:.4rem">${reg ? 'Create your account' : 'Welcome back'}</h2><p class="mute" style="margin-bottom:1.5rem">${reg ? 'Start tracking your plants.' : 'Log in to see what needs care today.'}</p>
  ${reg ? '<div class="field"><label for="name">Name</label><input id="name" name="name" autocomplete="name"><div class="err" data-e="name"></div></div>' : ''}
  <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email"><div class="err" data-e="email"></div></div>
  <div class="field"><label for="pw">Password</label><div class="pw"><input id="pw" name="pw" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}"><button type="button" data-act="pw" aria-label="Show password">${ic('eye')}</button></div><div class="err" data-e="pw"></div></div>
  <button class="btn" style="width:100%">${reg ? 'Create account' : 'Log in'}</button>
  <p class="sm mute" style="margin-top:1rem;text-align:center">${reg ? 'Already registered? <a href="#login">Log in</a>' : 'New here? <a href="#register">Create an account</a><br>Demo: demo@sprout.app / sprout1234'}</p></form></main></div>`;
}
const NAV = [['dashboard', 'grid', 'Dashboard'], ['plants', 'leaf', 'My plants'], ['schedules', 'list', 'Care schedules'], ['calendar', 'cal', 'Calendar'], ['notifications', 'bell', 'Notifications'], ['tips', 'bulb', 'Care tips'], ['profile', 'user', 'Profile']];
function shell(route, body) {
  return `<div class="shell"><div class="top"><a class="brand" href="#dashboard">${ic('leaf')} Sprout</a><button class="btn ghost icon" data-act="menu" aria-label="Menu">${ic('menu')}</button></div>
  <aside class="side"><a class="brand" href="#dashboard">${ic('leaf', 26)} Sprout</a>${NAV.map(n => `<a class="link ${n[0] === route || (route === 'add' && n[0] === 'plants') ? 'on' : ''}" href="#${n[0]}">${ic(n[1])}${n[2]}</a>`).join('')}<div class="sp"></div><a class="link" href="#" data-act="logout">${ic('out')}Log out</a></aside>
  <main class="main">${body}</main></div>`;
}
const taskRow = (t, showDone = true) => { const p = plantOf(t.plantId); if (!p) return ''; const late = diff(t.next, today()) < 0;
  return `<div class="task"><div class="ib">${ic(TYPES[t.type].i)}</div><div><b>${esc(p.name)}</b><div class="sm mute">${taskLabel(t)} · every ${t.every}d · ${fmt(t.next)}</div></div><span class="badge ${late ? 'late' : ''}">${rel(t.next)}</span>${showDone ? `<button class="btn sm icon" data-act="done" data-id="${t.id}" aria-label="Mark done">${ic('check')}</button>` : ''}</div>`; };
function dashboard() {
  const d = D(), t = today(), due = d.tasks.filter(x => x.next <= t).sort((a, b) => a.next.localeCompare(b.next)), up = d.tasks.filter(x => x.next > t && diff(x.next, t) <= 7).sort((a, b) => a.next.localeCompare(b.next));
  const h = new Date().getHours(), g = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  return shell('dashboard', `<div class="head"><div><h1 style="font-size:2.4rem">${g}, ${esc(U().name.split(' ')[0])}</h1><p class="mute">${due.length ? `${due.length} task${due.length > 1 ? 's' : ''} need attention today.` : 'Nothing due. Your plants are content.'}</p></div></div>
  <div class="stats">${[['Plants', d.plants.length], ['Due today', due.length], ['Overdue', due.filter(x => x.next < t).length], ['Next 7 days', up.length]].map(s => `<div class="card stat"><span class="mute sm">${s[0]}</span><b>${s[1]}</b></div>`).join('')}</div>
  <div class="cols"><div class="card"><h3 style="margin-bottom:.6rem">Today's tasks</h3>${due.length ? due.map(x => taskRow(x)).join('') : empty('check', 'All caught up', 'No watering or feeding due today.')}</div>
  <div style="display:grid;gap:1.2rem;align-content:start"><div class="card"><h3 style="margin-bottom:.6rem">Upcoming reminders</h3>${up.length ? up.map(x => taskRow(x, false)).join('') : '<p class="mute sm">Nothing scheduled this week.</p>'}</div>
  <div class="card"><h3 style="margin-bottom:.8rem">Quick actions</h3><div class="row"><a class="btn sm" href="#add">${ic('plus', 16)}Add plant</a><button class="btn ghost sm" data-act="taskform">${ic('plus', 16)}New task</button><a class="btn ghost sm" href="#calendar">Calendar</a><a class="btn ghost sm" href="#tips">Tips</a></div></div></div></div>`);
}
function plantCards() {
  const q = ui.q.toLowerCase(), l = D().plants.filter(p => (ui.cat === 'All' || p.cat === ui.cat) && (p.name + p.notes).toLowerCase().includes(q));
  if (!D().plants.length) return empty('leaf', 'No plants yet', 'Add your first plant to get a care schedule.', '<a class="btn" href="#add">Add a plant</a>');
  if (!l.length) return empty('search', 'No matches', 'Try another name or category.');
  return `<div class="plants">${l.map(p => { const nx = D().tasks.filter(t => t.plantId === p.id).sort((a, b) => a.next.localeCompare(b.next))[0];
    return `<article class="card pc">${img(p.img, p.name)}<div class="in"><div class="row between"><h3>${esc(p.name)}</h3><span class="badge">${p.cat}</span></div><p class="sm mute" style="margin:.3rem 0 .7rem">${p.sun} · water every ${p.water}d${p.fert ? `, feed every ${p.fert}d` : ''}</p>${nx ? `<p class="sm">Next: ${taskLabel(nx)} <b>${rel(nx.next).toLowerCase()}</b></p>` : ''}<div class="row" style="margin-top:.9rem"><button class="btn ghost sm" data-act="editplant" data-id="${p.id}">${ic('edit', 15)}Edit</button><button class="btn ghost sm" data-act="delplant" data-id="${p.id}">${ic('trash', 15)}Delete</button></div></div></article>`; }).join('')}</div>`;
}
function plants() {
  return shell('plants', `<div class="head"><h1 style="font-size:2.2rem">My plants</h1><a class="btn" href="#add">${ic('plus', 16)}Add plant</a></div>
  <div class="field"><input id="q" placeholder="Search plants" value="${esc(ui.q)}" aria-label="Search plants" data-live="q"></div>
  <div class="chips">${['All', ...CATS].map(c => `<button class="chip ${ui.cat === c ? 'on' : ''}" data-act="cat" data-id="${c}">${c}</button>`).join('')}</div><div id="grid">${plantCards()}</div>`);
}
function add_() {
  const e = ui.edit && plantOf(ui.edit), p = e || { name: '', cat: 'Indoor', sun: 'Bright indirect', water: 7, fert: 30, notes: '', planted: today(), img: '' };
  ui.img = p.img;
  return shell('add', `<div class="head"><h1 style="font-size:2.2rem">${e ? 'Edit plant' : 'Add a plant'}</h1></div><form class="card" data-form="plant" style="max-width:720px" novalidate>
  <div class="field"><label for="n">Name</label><input id="n" name="name" value="${esc(p.name)}"><div class="err" data-e="name"></div></div>
  <div class="grid2"><div class="field"><label for="c">Category</label><select id="c" name="cat">${CATS.map(c => `<option ${c === p.cat ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
  <div class="field"><label for="s">Sunlight</label><select id="s" name="sun">${SUNS.map(c => `<option ${c === p.sun ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
  <div class="field"><label for="w">Water every (days)</label><input id="w" name="water" type="number" value="${p.water}"><div class="err" data-e="water"></div></div>
  <div class="field"><label for="f">Fertilize every (days, 0 = never)</label><input id="f" name="fert" type="number" value="${p.fert}"><div class="err" data-e="fert"></div></div>
  <div class="field"><label for="d">Planting date</label><input id="d" name="planted" type="date" max="${today()}" value="${p.planted}"><div class="err" data-e="planted"></div></div>
  <div class="field"><label for="i">Photo (optional)</label><input id="i" type="file" accept="image/*" data-live="file"></div></div>
  <div class="field"><label for="no">Notes</label><textarea id="no" name="notes" rows="3">${esc(p.notes)}</textarea></div>
  <div class="row"><button class="btn">${e ? 'Save changes' : 'Add plant'}</button><a class="btn ghost" href="#plants">Cancel</a></div></form>`);
}
function schedules() {
  const l = [...D().tasks].sort((a, b) => a.next.localeCompare(b.next));
  return shell('schedules', `<div class="head"><h1 style="font-size:2.2rem">Care schedules</h1><button class="btn" data-act="taskform">${ic('plus', 16)}New task</button></div><div class="card">${l.length ? l.map(t => { const p = plantOf(t.plantId); return p ? `<div class="task"><div class="ib">${ic(TYPES[t.type].i)}</div><div><b>${esc(p.name)}</b><div class="sm mute">${taskLabel(t)} · every ${t.every}d · next ${fmt(t.next)}${t.history.length ? ` · last done ${fmt(t.history[t.history.length - 1])}` : ''}</div></div><span class="badge ${diff(t.next, today()) < 0 ? 'late' : ''}">${rel(t.next)}</span>
  <button class="btn sm icon" data-act="done" data-id="${t.id}" aria-label="Complete">${ic('check')}</button><button class="btn ghost sm icon" data-act="taskform" data-id="${t.id}" aria-label="Edit">${ic('edit')}</button><button class="btn ghost sm icon" data-act="deltask" data-id="${t.id}" aria-label="Delete">${ic('trash')}</button></div>` : ''; }).join('') : empty('list', 'No schedules', 'Add a plant or create a task to start.')}</div>`);
}
function eventsOn(s) { const out = []; D().tasks.forEach(t => { const p = plantOf(t.plantId); if (!p) return; if (t.history.includes(s)) out.push({ t, p, done: true }); else { const k = diff(s, t.next); if (k >= 0 && k % t.every === 0) out.push({ t, p, done: false }); } }); return out; }
function calendar() {
  const n = new Date(); ui.cal = ui.cal || { y: n.getFullYear(), m: n.getMonth() }; ui.sel = ui.sel || today();
  const { y, m } = ui.cal, first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay()), cells = [];
  for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); cells.push(d); }
  const sel = eventsOn(ui.sel);
  return shell('calendar', `<div class="head"><h1 style="font-size:2.2rem">${first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h1><div class="row"><button class="btn ghost icon" data-act="mo" data-id="-1" aria-label="Previous month">${ic('left')}</button><button class="btn ghost sm" data-act="mo" data-id="0">Today</button><button class="btn ghost icon" data-act="mo" data-id="1" aria-label="Next month">${ic('right')}</button></div></div>
  <div class="cal">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="dow">${d}</div>`).join('')}${cells.map(d => { const s = ymd(d), ev = eventsOn(s);
    return `<button class="day ${d.getMonth() !== m ? 'out' : ''} ${s === today() ? 'today' : ''} ${s === ui.sel ? 'sel' : ''}" data-act="day" data-id="${s}" aria-label="${s}, ${ev.length} tasks">${d.getDate()}<div class="dots">${ev.map(e => `<i class="${e.done ? 'done' : ''}" style="background:${TYPES[e.t.type].c}"></i>`).join('')}</div></button>`; }).join('')}</div>
  <div class="legend sm">${Object.values(TYPES).map(t => `<span style="--c:${t.c}">${t.l}</span>`).join('')}</div>
  <div class="card"><h3 style="margin-bottom:.5rem">${pd(ui.sel).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</h3>${sel.length ? sel.map(e => `<div class="task"><div class="ib">${ic(TYPES[e.t.type].i)}</div><div><b>${esc(e.p.name)}</b><div class="sm mute">${taskLabel(e.t)}${e.done ? ' · done' : ''}</div></div>${!e.done && ui.sel === e.t.next && ui.sel <= today() ? `<button class="btn sm" data-act="done" data-id="${e.t.id}">${ic('check', 15)}Complete</button>` : ''}</div>`).join('') : '<p class="mute">No care tasks on this day.</p>'}</div>`);
}
function notifications() {
  const s = D().settings, sup = 'Notification' in window, pm = sup ? Notification.permission : 'unsupported';
  const msg = { granted: 'Browser notifications are on.', denied: 'Notifications are blocked. Allow them in your browser’s site settings, then reload.', default: 'Allow notifications so Sprout can remind you when tasks are due.', unsupported: 'This browser does not support notifications.' }[pm];
  return shell('notifications', `<div class="head"><h1 style="font-size:2.2rem">Notifications</h1></div><div class="card" style="max-width:640px"><p>${msg}</p><div class="row" style="margin:.9rem 0 1.2rem">${pm === 'default' ? `<button class="btn" data-act="perm">Allow notifications</button>` : ''}${pm === 'granted' ? `<button class="btn ghost" data-act="testn">Send a local test</button><button class="btn" data-act="enablebg">${localStorage.getItem(PUSH_ENABLED_KEY) === '1' ? 'Refresh background setup' : 'Enable background reminders'}</button><button class="btn ghost" data-act="testpush">Send a background test</button><button class="btn ghost" data-act="checkbg">Check background setup</button>` : ''}</div>
  <p id="push-status" class="sm mute" role="status" aria-live="polite" style="margin:.4rem 0 1rem">The server subscription status will appear here after checking.</p>
  <div class="sw"><label for="p-notif">Send reminders</label><input id="p-notif" type="checkbox" data-pref="notif" ${s.notif ? 'checked' : ''}></div>
  ${Object.entries(TYPES).map(([k, v]) => `<div class="sw"><label for="p-${k}">${v.l} reminders</label><input id="p-${k}" type="checkbox" data-pref="${k}" ${s[k] !== false ? 'checked' : ''}></div>`).join('')}
  <div class="sw"><label for="p-time">Earliest reminder time</label><input id="p-time" type="time" data-pref="time" value="${s.time}" style="width:auto"></div><p class="sm mute" style="margin-top:.8rem">Background checks run about every 15 minutes. Keep Chrome allowed to run background apps on Windows. Notifications use your system notification sound; a website cannot force a custom continuous alarm tone after its tab closes.</p></div>`);
}
const TIPS = ['Water deeply but less often. Roots grow where the water goes.', 'Rotate pots a quarter turn weekly for even growth.', 'Check the top inch of soil with a finger before watering.', 'Use pots with drainage holes. Standing water rots roots.', 'Dust blocks light. Wipe broad leaves every few weeks.', 'Water with room-temperature water to avoid shocking roots.', 'Yellow lower leaves usually mean too much water.', 'Group plants together to raise humidity naturally.', 'Feed only during active growth, and never on dry soil.', 'Prune dead leaves promptly. The plant redirects energy.', 'Repot when roots circle the pot, going up just one size.', 'Morning is the best time to water outdoor plants.'];
const SEASON = m => m >= 2 && m <= 4 ? ['Summer', 'Water more often and move sun-lovers away from harsh afternoon glass.'] : m >= 5 && m <= 8 ? ['Monsoon', 'Hold back on watering when it’s humid and watch for fungus on leaves.'] : ['Winter', 'Growth slows. Water and feed less, and keep plants away from cold drafts.'];
const CATTIP = { Indoor: 'Keep away from direct afternoon sun and cold drafts.', Succulent: 'Soak thoroughly, then let the soil dry completely.', Herb: 'Harvest often from the top to encourage bushy growth.', Flowering: 'Remove spent blooms and feed regularly while flowering.', Outdoor: 'Mulch the soil to keep moisture steady.' };
function tips() {
  const dayN = Math.floor(Date.now() / 864e5), [sn, st] = SEASON(new Date().getMonth());
  return shell('tips', `<div class="head"><h1 style="font-size:2.2rem">Care tips</h1></div><div class="stats"><div class="card"><span class="badge">Tip of the day</span><p style="margin-top:.7rem;font-size:1.15rem;font-family:var(--serif)">${TIPS[dayN % TIPS.length]}</p></div><div class="card"><span class="badge">${sn} guidance</span><p style="margin-top:.7rem">${st}</p></div></div>
  <h2 style="margin:1.5rem 0 1rem">For your plants</h2>${D().plants.length ? `<div class="plants">${D().plants.map(p => `<div class="card"><h3>${esc(p.name)}</h3><p class="sm mute" style="margin:.3rem 0">${p.sun}</p><p>${CATTIP[p.cat]} Water about every ${p.water} days${p.fert ? ` and feed every ${p.fert}` : ''}.</p>${p.notes ? `<p class="sm mute" style="margin-top:.5rem">Your note: ${esc(p.notes)}</p>` : ''}</div>`).join('')}</div>` : empty('leaf', 'No plants yet', 'Add a plant to see tips made for it.', '<a class="btn" href="#add">Add a plant</a>')}`);
}
function profile() {
  const u = U();
  return shell('profile', `<div class="head"><h1 style="font-size:2.2rem">Profile &amp; settings</h1></div><div class="cols"><form class="card" data-form="profile" novalidate><h3 style="margin-bottom:1rem">Your details</h3>
  <div class="field"><label for="pn">Name</label><input id="pn" name="name" value="${esc(u.name)}"><div class="err" data-e="name"></div></div><div class="field"><label for="pe">Email</label><input id="pe" name="email" type="email" value="${esc(u.email)}"><div class="err" data-e="email"></div></div><button class="btn">Save changes</button></form>
  <div class="card"><h3 style="margin-bottom:.8rem">Account</h3><p class="mute sm" style="margin-bottom:1rem">${D().plants.length} plants · ${D().tasks.length} tasks</p><div class="row"><a class="btn ghost" href="#notifications">Notification settings</a><button class="btn ghost" data-act="reset">Reset sample data</button><button class="btn danger" data-act="logout">${ic('out', 16)}Log out</button></div></div></div>`);
}

/* ---------- Router ---------- */
let tok = 0;
function render(instant) {
  const r = (location.hash.slice(1) || 'home').split('?')[0], pub = ['home', 'login', 'register'];
  if (!U() && !pub.includes(r)) return go('login');
  if (U() && (r === 'login' || r === 'register')) return go('dashboard');
  const V = { home, login: () => auth('login'), register: () => auth('register'), dashboard, plants, add: add_, schedules, calendar, notifications, tips, profile };
  const v = V[r] || home, my = ++tok; document.body.classList.remove('nav-open');
  if (r !== 'add') ui.edit = null;
  const draw = () => { if (my === tok) { app.innerHTML = v(); window.scrollTo(0, 0); if (r === 'notifications' && 'Notification' in window && Notification.permission === 'granted') checkBackgroundStatus(false); } };
  if (instant || pub.includes(r)) { const y = scrollY; draw(); if (instant) scrollTo(0, y); } else { app.innerHTML = '<div class="load"><div class="spin" role="progressbar" aria-label="Loading"></div></div>'; setTimeout(draw, 220); }
}
window.addEventListener('hashchange', () => render());

/* ---------- Actions ---------- */
function complete(id) { const t = D().tasks.find(x => x.id === id); if (!t) return; t.history.push(today()); t.next = add(today(), t.every); save(); toast(`${taskLabel(t)} done. Next ${fmt(t.next)}.`); render(true); }
function taskForm(id) {
  const t = id && D().tasks.find(x => x.id === id), d = D(); if (!d.plants.length) return toast('Add a plant first.');
  modal(`<h3 style="margin-bottom:1rem">${t ? 'Edit task' : 'New task'}</h3><form data-form="task" novalidate><input type="hidden" name="id" value="${t ? t.id : ''}">
  <div class="field"><label for="tp">Plant</label><select id="tp" name="plant">${d.plants.map(p => `<option value="${p.id}" ${t && t.plantId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>
  <div class="field"><label for="tt">Task</label><select id="tt" name="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${t && t.type === k ? 'selected' : ''}>${v.l}</option>`).join('')}</select></div>
  <div class="grid2"><div class="field"><label for="te">Repeat every (days)</label><input id="te" name="every" type="number" value="${t ? t.every : 7}"><div class="err" data-e="every"></div></div>
  <div class="field"><label for="tn">Next due</label><input id="tn" name="next" type="date" value="${t ? t.next : today()}"><div class="err" data-e="next"></div></div></div>
  <div class="row between"><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn">${t ? 'Save task' : 'Create task'}</button></div></form>`);
}
const A = {
  close: () => dlg.close(), confirm: () => { dlg.close(); ui.confirm && ui.confirm(); },
  menu: () => document.body.classList.toggle('nav-open'),
  pw: (_, b) => { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; b.setAttribute('aria-label', i.type === 'password' ? 'Show password' : 'Hide password'); },
  logout: () => ask('Log out of Sprout?', 'Log out', () => { S.session = null; save(); go('home'); }),
  cat: id => { ui.cat = id; render(true); },
  done: id => complete(id), taskform: id => taskForm(id),
  deltask: id => ask('Delete this task?', 'Delete task', () => { D().tasks = D().tasks.filter(t => t.id !== id); save(); toast('Task deleted.'); render(true); }),
  editplant: id => { ui.edit = id; go('add'); },
  delplant: id => ask(`Delete ${plantOf(id).name}?`, 'Delete plant', () => { const d = D(); d.plants = d.plants.filter(p => p.id !== id); d.tasks = d.tasks.filter(t => t.plantId !== id); save(); toast('Plant deleted.'); render(true); }),
  mo: id => { const n = new Date(), c = ui.cal; if (id === '0') { ui.cal = { y: n.getFullYear(), m: n.getMonth() }; ui.sel = today(); } else { const d = new Date(c.y, c.m + +id, 1); ui.cal = { y: d.getFullYear(), m: d.getMonth() }; } render(true); },
  day: id => { ui.sel = id; render(true); },
  perm: async () => { let r; try { r = await Notification.requestPermission(); } catch { } if (r === 'granted') { toast('Notifications enabled.'); checkDue(); } else if (r === 'denied') toast('Notifications were blocked. Change this in your browser’s site settings.'); render(true); },
  testn: async () => toast(await notify('Sprout', 'Notifications are working.', 'sprout-test') ? 'Local test notification sent.' : 'Could not show a notification. Check your browser and system notification settings.'),
  enablebg: () => enableBackgroundPush(), testpush: () => sendBackgroundTest(), checkbg: () => checkBackgroundStatus(true),
  reset: () => ask('Replace your plants and tasks with the sample set?', 'Reset data', () => { S.data[S.session] = seedData(); save(); toast('Sample data restored.'); render(true); })
};
const setErr = (f, e) => { f.querySelectorAll('.err').forEach(x => x.textContent = e[x.dataset.e] || ''); return !Object.keys(e).length; };
const F = {
  async register(f) { const v = Object.fromEntries(new FormData(f)), e = {}, em = v.email.trim().toLowerCase();
    if (v.name.trim().length < 2) e.name = 'Enter your name.'; if (!/^\S+@\S+\.\S+$/.test(em)) e.email = 'Enter a valid email address.'; else if (S.users.some(u => u.email === em)) e.email = 'That email is already registered. Try logging in.';
    if (v.pw.length < 8) e.pw = 'Use at least 8 characters.'; if (!setErr(f, e)) return;
    const u = { id: uid(), name: v.name.trim(), email: em, pw: await hash(v.pw) }; S.users.push(u); S.data[u.id] = seedData(); S.session = u.id; save(); toast('Welcome to Sprout!'); go('dashboard'); setTimeout(checkDue, 500); },
  async login(f) { const v = Object.fromEntries(new FormData(f)), em = v.email.trim().toLowerCase(), e = {}; if (!em) e.email = 'Enter your email.'; if (!v.pw) e.pw = 'Enter your password.';
    if (!Object.keys(e).length) { const u = S.users.find(x => x.email === em); if (!u || u.pw !== await hash(v.pw)) e.pw = 'Email or password is incorrect.'; else { S.session = u.id; save(); go('dashboard'); return setTimeout(checkDue, 500); } } setErr(f, e); },
  plant(f) { const v = Object.fromEntries(new FormData(f)), e = {}, d = D(), w = +v.water, fe = +v.fert;
    if (v.name.trim().length < 2) e.name = 'Enter a plant name.'; if (!Number.isInteger(w) || w < 1 || w > 365) e.water = 'Enter 1 to 365 days.'; if (!Number.isInteger(fe) || fe < 0 || fe > 365) e.fert = 'Enter 0 to 365 days.';
    if (!validDate(v.planted) || v.planted > today()) e.planted = 'Pick a date that is today or earlier.'; if (!setErr(f, e)) return;
    const data = { name: v.name.trim(), cat: v.cat, sun: v.sun, water: w, fert: fe, notes: v.notes.trim(), planted: v.planted, img: ui.img || CATIMG[v.cat] };
    if (ui.edit) { const p = plantOf(ui.edit); Object.assign(p, data); const sync = (type, every) => { const t = d.tasks.find(x => x.plantId === p.id && x.type === type); if (every > 0 && !t) d.tasks.push({ id: uid(), plantId: p.id, type, every, next: add(today(), every), history: [] }); else if (t && every === 0) d.tasks = d.tasks.filter(x => x !== t); else if (t) { t.every = every; if (diff(t.next, today()) > every) t.next = add(today(), every); } }; sync('water', w); sync('fert', fe); toast('Plant updated.'); }
    else { const p = { id: uid(), ...data }; d.plants.push(p); d.tasks.push(...plantTasks(p)); toast(`${p.name} added with a care schedule.`); }
    save(); ui.edit = null; go('plants'); },
  task(f) { const v = Object.fromEntries(new FormData(f)), e = {}, n = +v.every; if (!Number.isInteger(n) || n < 1 || n > 365) e.every = 'Enter 1 to 365 days.'; if (!validDate(v.next)) e.next = 'Pick a valid date.'; if (!setErr(f, e)) return;
    const d = D(), t = v.id && d.tasks.find(x => x.id === v.id); if (t) Object.assign(t, { plantId: v.plant, type: v.type, every: n, next: v.next }); else d.tasks.push({ id: uid(), plantId: v.plant, type: v.type, every: n, next: v.next, history: [] });
    save(); dlg.close(); toast(t ? 'Task updated.' : 'Task created.'); render(true); },
  profile(f) { const v = Object.fromEntries(new FormData(f)), e = {}, em = v.email.trim().toLowerCase(); if (v.name.trim().length < 2) e.name = 'Enter your name.'; if (!/^\S+@\S+\.\S+$/.test(em)) e.email = 'Enter a valid email address.'; else if (S.users.some(u => u.email === em && u.id !== S.session)) e.email = 'That email belongs to another account.';
    if (!setErr(f, e)) return; Object.assign(U(), { name: v.name.trim(), email: em }); save(); toast('Profile saved.'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) { if (b.tagName === 'A') e.preventDefault(); A[b.dataset.act](b.dataset.id, b, e); } });
document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (f) { e.preventDefault(); F[f.dataset.form](f); } });
document.addEventListener('input', e => { const t = e.target;
  if (t.dataset.live === 'q') { ui.q = t.value; $('#grid').innerHTML = plantCards(); }
  if (t.dataset.pref) { D().settings[t.dataset.pref] = t.type === 'checkbox' ? t.checked : t.value; save(); } });
document.addEventListener('change', e => { const t = e.target; if (t.dataset.live !== 'file' || !t.files[0]) return; const fr = new FileReader();
  fr.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 640 / im.width); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ui.img = c.toDataURL('image/jpeg', .75); toast('Photo ready.'); }; im.onerror = () => toast('That file is not a valid image.'); im.src = fr.result; };
  fr.readAsDataURL(t.files[0]); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- Background Web Push reminders ---------- */
function base64UrlBytes(value) {
  const pad = '='.repeat((4 - value.length % 4) % 4);
  const raw = atob((value + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
function deviceToken() {
  let token = localStorage.getItem(PUSH_DEVICE_KEY);
  if (!token) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    let raw = '';
    bytes.forEach(b => raw += String.fromCharCode(b));
    token = btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    localStorage.setItem(PUSH_DEVICE_KEY, token);
  }
  return token;
}
async function pushApi(path, body) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + deviceToken() },
    body: JSON.stringify(body || {})
  });
  let data = {};
  try { data = await response.json(); } catch { }
  if (!response.ok) throw new Error(data.error || ('Server returned ' + response.status));
  return data;
}
function makePushSchedule() {
  const d = D();
  if (!d) return null;
  return {
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
    settings: { enabled: !!d.settings.notif, time: d.settings.time || '08:00' },
    tasks: d.tasks.map(t => {
      const p = plantOf(t.plantId);
      return p ? {
        id: String(t.id), plantName: String(p.name).slice(0, 100),
        type: String(t.type), next: String(t.next),
        enabled: d.settings[t.type] !== false
      } : null;
    }).filter(Boolean)
  };
}
async function syncPushData(showToast) {
  if (localStorage.getItem(PUSH_ENABLED_KEY) !== '1') return false;
  const payload = makePushSchedule();
  if (!payload) return false;
  try {
    await pushApi('/api/push/sync', payload);
    if (showToast) toast('Your plant schedules are synced for background reminders.');
    return true;
  } catch (err) {
    console.warn('Background reminder sync failed', err);
    if (showToast) toast('Could not sync reminders: ' + err.message);
    return false;
  }
}
let pushSyncTimer = null;
function queuePushSync() {
  if (typeof window === 'undefined' || localStorage.getItem(PUSH_ENABLED_KEY) !== '1') return;
  if (pushSyncTimer) clearTimeout(pushSyncTimer);
  pushSyncTimer = setTimeout(() => { syncPushData(false).then(ok => { if (!ok) toast('Background schedule could not sync. Your server reminder list may be out of date.'); }); }, 1200);
}
async function enableBackgroundPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    toast('This browser does not support background push notifications.');
    return;
  }
  try {
    let permission = Notification.permission;
    if (permission === 'default') permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      toast('Allow browser notifications first, then enable background reminders.');
      return;
    }
    await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlBytes(PUSH_PUBLIC_KEY)
      });
    }
    await pushApi('/api/push/subscribe', {
      subscription: subscription.toJSON(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
    });
    localStorage.setItem(PUSH_ENABLED_KEY, '1');
    const synced = await syncPushData(false);
    if (!synced) { localStorage.removeItem(PUSH_ENABLED_KEY); throw new Error('The device subscription saved, but your plant schedules did not sync. Please retry.'); }
    toast('Background reminders enabled on this browser.');
    render(true);
  } catch (err) {
    console.error('Could not enable background push', err);
    toast('Background setup failed: ' + err.message);
  }
}
async function checkBackgroundStatus(showToast = false) {
  const el = document.getElementById('push-status');
  if (el) el.textContent = 'Checking this browser’s subscription on the Sprout server…';
  try {
    const status = await pushApi('/api/push/status', {});
    let message;
    if (!status.serverReady) message = 'Server setup is incomplete: push or storage settings are missing.';
    else if (!status.registered) message = 'This browser is NOT registered on the server. Click “Enable background reminders” on this page.';
    else if (!status.remindersEnabled) message = 'This browser is registered, but “Send reminders” is turned off.';
    else if (status.taskCount === 0) message = 'Browser connected. No plant-care tasks have synced yet.';
    else message = 'Connected: ' + status.taskCount + ' plant-care tasks saved for ' + (status.timezone || 'this browser') + '.';
    if (el) el.textContent = message;
    if (showToast) toast(message);
    return status;
  } catch (error) {
    const message = 'Server check failed: ' + error.message;
    if (el) el.textContent = message;
    if (showToast) toast(message);
    return null;
  }
}

async function sendBackgroundTest() {
  try {
    if (localStorage.getItem(PUSH_ENABLED_KEY) !== '1') {
      toast('Enable background reminders first.');
      return;
    }
    await pushApi('/api/push/test', {});
    toast('Background test sent. Check Windows notifications.');
  } catch (err) {
    toast('Background test failed: ' + err.message);
  }
}

/* ---------- Due-task browser notifications (once per task per due date) ---------- */
/* Shows a notification via the service worker when one is active (required on Android Chrome),
   otherwise falls back to the Notification constructor. Resolves true on success. */
/* Returns an active service worker registration, registering/waiting for it if needed (null if unavailable). */
async function getReg() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    let reg = await navigator.serviceWorker.getRegistration();
    if (!reg) reg = await navigator.serviceWorker.register('sw.js');
    if (reg.active) return reg;
    return await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 5000))]);
  } catch { return null; }
}
async function notify(title, body, tag) {
  const o = { body, tag };
  try {
    const reg = await getReg();
    if (reg) { try { await reg.showNotification(title, o); return true; } catch (err) { console.warn('SW notification failed', err); } }
    new Notification(title, o);
    return true;
  } catch (err) { console.warn('Notification failed', err); return false; }
}
function checkDue() {
  if (localStorage.getItem(PUSH_ENABLED_KEY) === '1') return;
  if (!U() || !('Notification' in window) || Notification.permission !== 'granted') return; const d = D(), s = d.settings, n = new Date(); if (!s.notif || `${pad(n.getHours())}:${pad(n.getMinutes())}` < s.time) return;
  d.tasks.filter(t => t.next <= today() && s[t.type] !== false).forEach(t => { const k = t.id + t.next, p = plantOf(t.plantId); if (!p || d.sent.includes(k)) return; d.sent.push(k); notify(`${taskLabel(t)} due`, `${p.name} · ${rel(t.next)}`, k).then(ok => { if (!ok) { d.sent = d.sent.filter(x => x !== k); save(); } }); });
  d.sent = d.sent.slice(-200); save();
}

/* ---------- Boot: seed a demo account on first run ---------- */
(async () => { if (!S.users.some(u => u.email === 'demo@sprout.app')) { const u = { id: uid(), name: 'Demo Gardener', email: 'demo@sprout.app', pw: await hash('sprout1234') }; S.users.push(u); S.data[u.id] = seedData(); save(); }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDue(); });
  render(); checkDue(); setInterval(checkDue, 60000); })();
