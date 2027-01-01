/**
 * Bora & Seine — Application Logic
 * Handles state persistence (localStorage + Firebase), time-of-day themes,
 * all 10 planner tabs, and the interactive Learn Corner (Korean / French).
 */

const STORAGE_KEY = 'hearth_and_hour_state_v1';
const TIME_SLOTS = [
  { key: 'early-morning', label: 'Early Morning', hours: '4:00 AM – 6:59 AM', emoji: '🌸' },
  { key: 'morning', label: 'Morning', hours: '7:00 AM – 11:59 AM', emoji: '☀️' },
  { key: 'afternoon', label: 'Afternoon', hours: '12:00 PM – 4:59 PM', emoji: '🌤️' },
  { key: 'evening', label: 'Evening', hours: '5:00 PM – 7:59 PM', emoji: '🌇' },
  { key: 'night', label: 'Night', hours: '8:00 PM – 3:59 AM', emoji: '🌙' },
];
const THEME_GREETINGS = {
  'early-morning': ['Soft Dawn, Ria ♡', 'Joeun saebyeogieyo, Ria ♡', 'Douce aube, Ria ♡'],
  morning: ['Good Morning, Ria ☀️', 'Joeun achimieyo, Ria ☀️', 'Bonjour, Ria ☀️'],
  afternoon: ['Good Afternoon, Ria 🌤️', 'Annyeonghaseyo, Ria 🌤️', 'Bon après-midi, Ria 🌤️'],
  evening: ['Golden Evening, Ria 🌇', 'Joeun jeonyeogieyo, Ria 🌇', 'Bonsoir, Ria 🌇'],
  night: ['Quiet Night, Ria 🌙', 'Jal jayo, Ria 🌙', 'Bonne nuit, Ria 🌙'],
};

const DEFAULT_STATE = {
  theme: null,
  autoSyncBackground: true,
  overlayOpacity: 25,
  sidebarCollapsed: false,
  todayMeta: { mood: 'Calm', energy: 4, intention: '', gratitude: '' },
  priorities: [
    { id: 'p1', text: 'Finish morning sanctuary plan', done: false },
    { id: 'p2', text: 'Review monthly wealth goals', done: false },
    { id: 'p3', text: 'Take a 20-minute garden walk', done: false },
  ],
  scratchpad: '',
  schedule: [
    { id: 's1', time: '08:00', title: 'Morning stretch & tea' },
    { id: 's2', time: '12:30', title: 'Lunch break with BT21 vibe' },
    { id: 's3', time: '21:30', title: 'Wind down & reading' },
  ],
  tasks: [
    { id: 't1', title: 'Map 5 BT21 backgrounds in Settings', project: 'Bora & Seine', priority: 'high', done: false },
    { id: 't2', title: 'Log grocery & coffee receipts', project: 'Wealth', priority: 'medium', done: false },
  ],
  habits: [
    { id: 'h1', name: 'Hydrate 2L water', log: {} },
    { id: 'h2', name: '15m movement', log: {} },
    { id: 'h3', name: 'Take Vitamins', log: {} },
    { id: 'h4', name: 'Read 10 Pages', log: {} },
  ],
  trackers: { hydrationGlasses: 0, hydrationGoal: 8, sleepLogs: [{ id: 'sl1', date: new Date().toISOString().slice(0, 10), hours: 7.5, quality: 'Restful' }] },
  gym: { vitals: { restingHr: 64, bloodPressure: '118/76', spo2: 98 }, weights: [{ id: 'w1', date: new Date().toISOString().slice(0, 10), kg: 64.5, note: 'Baseline' }], sessions: [{ id: 'g1', date: new Date().toISOString().slice(0, 10), exercise: 'Goblet Squat', sets: 3, reps: 12 }] },
  periodTracker: { year: new Date().getFullYear(), entries: {}, vitaminTakenByDate: {} },
  kitchen: { meals: [{ id: 'm1', slot: 'Breakfast', name: 'Masala oats & boiled eggs', done: false }], groceries: [{ id: 'gr1', name: 'Rolled oats', done: false }] },
  inventory: [{ id: 'inv1', name: 'Basmati Rice', category: 'Pantry', qty: 5, unit: 'kg', minQty: 2 }],
  wealth360: {
    accounts: [{ id: 'wa1', name: 'Primary Salary Account', type: 'Savings Bank', institution: 'HSBC Bank', balance: 0 }],
    creditCards: [{ id: 'wc1', name: 'Axis Neo Rupay', issuer: 'AXIS', limit: 136000, balance: 672.01, dueDate: '2027-01-11', status: 'Active' }],
    investments: [{ id: 'wi1', name: 'DSP Multi Asset Allocation Fund', assetClass: 'Mutual Fund', platform: 'FundsIndia', invested: 49998, currentValue: 49509.99 }],
    savings: [{ id: 'ws1', goal: 'Emergency Fund', target: 150000, saved: 100000 }],
    income: [{ id: 'win1', date: '2027-01-01', source: 'Monthly Salary', category: 'Salary', amount: 52597 }],
    bills: [{ id: 'wb1', name: 'Rent', category: 'Housing', amount: 10500, dueDate: '2027-01-01', status: 'Due' }],
    spends: [{ id: 'wsp1', date: '2027-01-01', desc: 'Morning coffee', category: 'Food', amount: 0, method: 'UPI' }],
  },
  calendar: { mode: 'week', anchorDate: new Date().toISOString().slice(0, 10), events: [] },
  books: [{ id: 'b1', title: 'Atomic Habits — James Clear', done: false }],
  journal: [{ id: 'j1', date: new Date().toLocaleDateString(), text: 'Started using Bora & Seine to keep routines calm and visual.' }],
  languages: { activeLang: null, xp: 0, completedLessons: {}, notes: { ko: '', fr: '' } },
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      languages: { ...structuredClone(DEFAULT_STATE.languages), ...(parsed.languages || {}), completedLessons: { ...(parsed.languages?.completedLessons || {}) }, notes: { ko: '', fr: '', ...(parsed.languages?.notes || {}) } },
      wealth360: { ...structuredClone(DEFAULT_STATE.wealth360), ...(parsed.wealth360 || {}) },
      trackers: { ...structuredClone(DEFAULT_STATE.trackers), ...(parsed.trackers || {}) },
      gym: { ...structuredClone(DEFAULT_STATE.gym), ...(parsed.gym || {}) },
      kitchen: { ...structuredClone(DEFAULT_STATE.kitchen), ...(parsed.kitchen || {}) },
      calendar: { ...structuredClone(DEFAULT_STATE.calendar), ...(parsed.calendar || {}) },
      periodTracker: { ...structuredClone(DEFAULT_STATE.periodTracker), ...(parsed.periodTracker || {}) },
    };
  } catch (_err) {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
let currentTaskFilter = 'all';
let activeWealthTab = 'overview';
let firebaseUser = null;

const toIsoDate = (d) => { const dt = d instanceof Date ? d : new Date(d); return Number.isNaN(dt.getTime()) ? new Date().toISOString().slice(0, 10) : `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`; };
const escapeHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const formatMoney = (n) => `${Number(n) < 0 ? '-' : ''}₹${Math.abs(Number(n) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => t.classList.add('hidden'), 2400);
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_e) {}
  if (window.__fb && firebaseUser) {
    const ref = window.__fb.doc(window.__fb.db, 'planner_snapshots', firebaseUser.uid);
    window.__fb.setDoc(ref, { state, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
  }
}

function detectTimeOfDay() {
  const h = new Date().getHours();
  if (h >= 4 && h < 7) return 'early-morning';
  if (h >= 7 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 20) return 'evening';
  return 'night';
}

function setTheme(theme, save = false) {
  document.body.setAttribute('data-theme', theme);
  document.getElementById('greeting-text').textContent = (THEME_GREETINGS[theme] || ['Welcome, Ria ♡'])[0];
  document.querySelectorAll('.theme-pill').forEach((b) => b.classList.toggle('accent-btn', b.dataset.themePill === theme));
  if (save) { state.theme = theme; state.autoSyncBackground = false; saveState(); }
}

function updateOverlayOpacity(val) {
  const n = Math.max(0, Math.min(65, Number(val) || 0));
  state.overlayOpacity = n;
  document.documentElement.style.setProperty('--overlay-opacity', (n / 100).toFixed(2));
  const lbl = document.getElementById('overlay-opacity-label');
  if (lbl) lbl.textContent = `${n}%`;
  saveState();
}

function switchView(view) {
  document.querySelectorAll('.view-section').forEach((s) => s.classList.add('hidden'));
  document.getElementById(`view-${view}`)?.classList.remove('hidden');
  document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  closeMobileMenu();
}

function toggleMobileMenu() { document.body.classList.toggle('mobile-menu-open'); document.getElementById('mobile-sidebar-backdrop')?.classList.toggle('hidden'); }
function closeMobileMenu() { document.body.classList.remove('mobile-menu-open'); document.getElementById('mobile-sidebar-backdrop')?.classList.add('hidden'); }
function toggleSidebar() { state.sidebarCollapsed = !document.body.classList.contains('sidebar-collapsed'); document.body.classList.toggle('sidebar-collapsed', state.sidebarCollapsed); saveState(); }
function toggleFocusMode() { document.body.classList.toggle('focus-mode'); }
function openSettingsDrawer() { document.getElementById('settings-backdrop')?.classList.remove('hidden'); document.getElementById('settings-drawer')?.classList.remove('translate-x-full'); }
function closeSettingsDrawer() { document.getElementById('settings-backdrop')?.classList.add('hidden'); document.getElementById('settings-drawer')?.classList.add('translate-x-full'); }
function closeFestivalWishModal() { document.getElementById('festival-wish-modal')?.classList.remove('is-open'); }
function resetAllLocalData() { localStorage.removeItem(STORAGE_KEY); state = structuredClone(DEFAULT_STATE); renderAll(); showToast('Planner reset to defaults'); }

/* FIREBASE */
function initFirebase() {
  const fb = window.__fb;
  if (!fb || !fb.auth) return;
  fb.onAuthStateChanged(fb.auth, (user) => {
    firebaseUser = user || null;
    document.getElementById('firebase-signed-out-ui')?.classList.toggle('hidden', Boolean(firebaseUser));
    document.getElementById('firebase-signed-in-ui')?.classList.toggle('hidden', !firebaseUser);
    document.getElementById('firebase-signed-in-ui')?.classList.toggle('flex', Boolean(firebaseUser));
    if (firebaseUser) {
      document.getElementById('firebase-user-email').textContent = firebaseUser.email || 'Signed in';
      document.getElementById('firebase-status-pill').textContent = 'Synced';
    }
  });
}
window.addEventListener('firebase-ready', initFirebase);
async function signInWithFirebaseGoogle() { try { await window.__fb.signInWithPopup(window.__fb.auth, new window.__fb.GoogleAuthProvider()); } catch (e) { showToast(e.message || 'Sign-in cancelled'); } }
async function signInWithFirebasePassword() { try { await window.__fb.signInWithEmailAndPassword(window.__fb.auth, document.getElementById('firebase-email-input').value, document.getElementById('firebase-password-input').value); } catch (e) { showToast(e.message); } }
async function signUpWithFirebasePassword() { try { await window.__fb.createUserWithEmailAndPassword(window.__fb.auth, document.getElementById('firebase-email-input').value, document.getElementById('firebase-password-input').value); } catch (e) { showToast(e.message); } }
async function signOutFirebase() { await window.__fb?.signOut(window.__fb.auth); showToast('Signed out'); }
function saveGSheetSettings() { state.gsheetUrl = document.getElementById('gsheet-url-input')?.value || ''; state.gsheetToken = document.getElementById('gsheet-token-input')?.value || ''; saveState(); }
async function syncWellnessDailyLog() { showToast('Configure Apps Script URL in Settings to sync'); }
async function syncToGoogleSheet() { showToast('Configure Apps Script URL in Settings to sync'); }
async function pullFromGoogleSheet() { showToast('Configure Apps Script URL in Settings to pull'); }

/* TIMER */
let timerSeconds = 25 * 60, timerInterval = null;
function toggleTimer() {
  const btn = document.getElementById('timer-toggle-btn');
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; btn.textContent = 'Start'; }
  else {
    btn.textContent = 'Pause';
    timerInterval = setInterval(() => {
      timerSeconds = Math.max(0, timerSeconds - 1);
      document.getElementById('timer-display').textContent = `${String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:${String(timerSeconds % 60).padStart(2, '0')}`;
      if (timerSeconds === 0) { clearInterval(timerInterval); timerInterval = null; btn.textContent = 'Start'; showToast('Focus session complete!'); }
    }, 1000);
  }
}
function resetTimer(m) { clearInterval(timerInterval); timerInterval = null; timerSeconds = m * 60; document.getElementById('timer-display').textContent = `${String(m).padStart(2, '0')}:00`; document.getElementById('timer-toggle-btn').textContent = 'Start'; }

/* TODAY */
const TODAY_MOODS = [{ key: 'Happy', emoji: '😊' }, { key: 'Calm', emoji: '🌿' }, { key: 'Focused', emoji: '✨' }, { key: 'Tired', emoji: '😴' }, { key: 'Stressed', emoji: '🌧️' }];
function setTodayMood(m) { state.todayMeta.mood = m; saveState(); renderTodayDashboard(); }
function setTodayEnergy(e) { state.todayMeta.energy = e; saveState(); renderTodayDashboard(); }
function updateTodayIntention(v) { state.todayMeta.intention = v; saveState(); }
function updateTodayGratitude(v) { state.todayMeta.gratitude = v; saveState(); }
function updateScratchpad(v) { state.scratchpad = v; saveState(); }
function togglePriority(id) { const p = state.priorities.find((x) => x.id === id); if (p) { p.done = !p.done; saveState(); renderPriorities(); renderTodayDashboard(); } }
function updatePriorityText(id, v) { const p = state.priorities.find((x) => x.id === id); if (p) { p.text = v; saveState(); } }
function addScheduleBlock(e) { e.preventDefault(); state.schedule.push({ id: `s_${Date.now()}`, time: document.getElementById('sched-time').value, title: document.getElementById('sched-title').value.trim() }); e.target.reset(); saveState(); renderSchedule(); }
function deleteScheduleBlock(id) { state.schedule = state.schedule.filter((x) => x.id !== id); saveState(); renderSchedule(); }

function renderTodayDashboard() {
  const todayIso = toIsoDate(new Date());
  const pDone = state.priorities.filter((p) => p.done).length;
  const hG = state.trackers.hydrationGlasses || 0, hGoal = state.trackers.hydrationGoal || 8;
  const activeTasks = state.tasks.filter((t) => !t.done).length;
  const vit = Boolean(state.periodTracker?.vitaminTakenByDate?.[todayIso]);
  const spends = (state.wealth360.spends || []).reduce((s, x) => s + (Number(x.amount) || 0), 0);
  document.getElementById('today-pulse-strip').innerHTML = [
    { label: 'Priorities', val: `${pDone} / ${state.priorities.length}`, sub: 'Today' },
    { label: 'Hydration', val: `${hG} / ${hGoal}`, sub: `${Math.min(100, Math.round((hG / hGoal) * 100))}%`, act: "switchView('habits')" },
    { label: 'Active Tasks', val: activeTasks, sub: 'Open', act: "switchView('tasks')" },
    { label: 'Vitamin', val: vit ? 'Taken ✓' : 'Pending', sub: vit ? 'Happy!' : 'Tap to log', act: "switchView('health')" },
    { label: 'Learn XP', val: `${state.languages?.xp || 0} XP`, sub: 'Seoul × Paris', act: "switchView('learn')" },
    { label: 'Spends', val: formatMoney(spends), sub: 'Wealth 360', act: "switchView('wealth')" },
  ].map((c) => `<button type="button" ${c.act ? `onclick="${c.act}"` : ''} class="glass rounded-2xl p-3.5 text-left"><p class="text-[10px] font-bold uppercase text-muted">${c.label}</p><p class="font-serif text-xl font-bold mt-0.5 truncate">${c.val}</p><p class="text-[11px] text-muted">${c.sub}</p></button>`).join('');

  document.getElementById('today-reminders-list').innerHTML = `
    <div class="p-3 rounded-2xl bg-black/5 text-xs">💧 Hydration: <strong>${hG}/${hGoal}</strong> glasses logged today.</div>
    <div class="p-3 rounded-2xl bg-black/5 text-xs">🇰🇷 / 🇫🇷 Don't forget a tiny 5-min session in <strong>Learn Corner</strong>!</div>`;
  document.getElementById('today-reminders-badge').textContent = '2 nudges';
  document.getElementById('today-mood-pills').innerHTML = TODAY_MOODS.map((m) => `<button type="button" onclick="setTodayMood('${m.key}')" class="px-2.5 py-1 rounded-xl text-xs font-semibold ${state.todayMeta.mood === m.key ? 'accent-btn' : 'border border-[var(--glass-border)]'}">${m.emoji} ${m.key}</button>`).join('');
  document.getElementById('today-energy-pills').innerHTML = [1, 2, 3, 4, 5].map((n) => `<button type="button" onclick="setTodayEnergy(${n})" class="w-8 h-8 rounded-xl text-xs font-bold ${state.todayMeta.energy >= n ? 'accent-btn' : 'border border-[var(--glass-border)]'}">${n}</button>`).join('');
  document.getElementById('today-intention-input').value = state.todayMeta.intention || '';
  document.getElementById('today-gratitude-input').value = state.todayMeta.gratitude || '';
  document.getElementById('scratchpad-input').value = state.scratchpad || '';
  const todayEvs = (state.calendar.events || []).filter((e) => e.date === todayIso);
  document.getElementById('today-calendar-preview').innerHTML = todayEvs.length ? todayEvs.map((e) => `<div class="p-2 rounded-xl bg-black/5 text-xs">${escapeHtml(e.title)}</div>`).join('') : '<p class="text-xs text-muted">No events scheduled today.</p>';
  const actT = state.tasks.filter((t) => !t.done).slice(0, 4);
  document.getElementById('today-tasks-preview').innerHTML = actT.length ? actT.map((t) => `<label class="flex items-center gap-2 p-2 rounded-xl bg-black/5 text-xs cursor-pointer"><input type="checkbox" onchange="toggleTask('${t.id}')" /><span>${escapeHtml(t.title)}</span></label>`).join('') : '<p class="text-xs text-muted">All caught up!</p>';
  document.getElementById('quick-habits-list').innerHTML = state.habits.map((h) => `<label class="flex items-center gap-2 p-2.5 rounded-2xl bg-black/5 text-sm cursor-pointer"><input type="checkbox" ${h.log?.[todayIso] ? 'checked' : ''} onchange="toggleHabitToday('${h.id}')" /><span class="${h.log?.[todayIso] ? 'line-through opacity-60' : ''}">${escapeHtml(h.name)}</span></label>`).join('');
}
function renderPriorities() {
  document.getElementById('priority-progress').textContent = `${state.priorities.filter((p) => p.done).length} / ${state.priorities.length} done`;
  document.getElementById('priorities-list').innerHTML = state.priorities.map((p) => `<div class="flex items-center gap-3 p-3 rounded-2xl bg-black/5 border border-[var(--glass-border)]"><input type="checkbox" ${p.done ? 'checked' : ''} onchange="togglePriority('${p.id}')" class="w-4 h-4 accent-purple-500" /><input type="text" value="${escapeHtml(p.text)}" oninput="updatePriorityText('${p.id}', this.value)" class="flex-1 bg-transparent border-0 text-sm ${p.done ? 'line-through opacity-60' : 'font-medium'}" /></div>`).join('');
}
function renderSchedule() {
  document.getElementById('schedule-list').innerHTML = state.schedule.slice().sort((a, b) => a.time.localeCompare(b.time)).map((s) => `<div class="flex items-center justify-between p-3 rounded-2xl bg-black/5 text-sm"><div class="flex items-center gap-3"><span class="text-xs font-bold px-2.5 py-1 rounded-lg accent-soft-bg">${escapeHtml(s.time)}</span><span>${escapeHtml(s.title)}</span></div><button type="button" onclick="deleteScheduleBlock('${s.id}')" class="text-xs text-muted hover:text-rose-500">✕</button></div>`).join('');
}

/* CALENDAR */
function setCalendarMode(m) { state.calendar.mode = m; saveState(); renderCalendar(); }
function shiftCalendarPeriod(d) { const dt = new Date(state.calendar.anchorDate); dt.setDate(dt.getDate() + (state.calendar.mode === 'month' ? d * 30 : d * 7)); state.calendar.anchorDate = toIsoDate(dt); saveState(); renderCalendar(); }
function jumpCalendarToday() { state.calendar.anchorDate = toIsoDate(new Date()); saveState(); renderCalendar(); }
function addCalendarEvent(e) { e.preventDefault(); state.calendar.events.push({ id: `c_${Date.now()}`, title: document.getElementById('cal-title').value.trim(), date: document.getElementById('cal-date').value, time: document.getElementById('cal-time').value, tag: document.getElementById('cal-tag').value }); e.target.reset(); saveState(); renderCalendar(); renderTodayDashboard(); }
function deleteCalendarEvent(id) { state.calendar.events = state.calendar.events.filter((x) => x.id !== id); saveState(); renderCalendar(); renderTodayDashboard(); }
function renderCalendar() {
  document.getElementById('cal-date').value = document.getElementById('cal-date').value || toIsoDate(new Date());
  document.getElementById('cal-period-label').textContent = state.calendar.anchorDate;
  document.querySelectorAll('.cal-mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.calMode === state.calendar.mode));
  const evs = state.calendar.events || [];
  document.getElementById('calendar-canvas').innerHTML = evs.length ? `<div class="space-y-2">${evs.map((e) => `<div class="flex items-center justify-between p-3 rounded-2xl bg-black/5 text-sm"><span><strong>${escapeHtml(e.date)}</strong> ${e.time ? `· ${escapeHtml(e.time)}` : ''} — ${escapeHtml(e.title)}</span><button type="button" onclick="deleteCalendarEvent('${e.id}')" class="text-xs text-muted hover:text-rose-500">✕</button></div>`).join('')}</div>` : '<p class="text-sm text-muted py-6 text-center">No calendar events yet.</p>';
}

/* TASKS */
function setTaskFilter(f) { currentTaskFilter = f; document.querySelectorAll('.task-filter').forEach((b) => b.classList.toggle('accent-btn', b.dataset.filter === f)); renderTasks(); }
function addTask(e) { e.preventDefault(); state.tasks.unshift({ id: `t_${Date.now()}`, title: document.getElementById('task-title').value.trim(), project: document.getElementById('task-project').value.trim() || 'General', priority: document.getElementById('task-priority').value, done: false }); e.target.reset(); saveState(); renderTasks(); renderTodayDashboard(); }
function toggleTask(id) { const t = state.tasks.find((x) => x.id === id); if (t) { t.done = !t.done; saveState(); renderTasks(); renderTodayDashboard(); } }
function deleteTask(id) { state.tasks = state.tasks.filter((x) => x.id !== id); saveState(); renderTasks(); renderTodayDashboard(); }
function renderTasks() {
  const list = state.tasks.filter((t) => currentTaskFilter === 'all' ? true : currentTaskFilter === 'active' ? !t.done : t.done);
  document.getElementById('tasks-list').innerHTML = list.length ? list.map((t) => `<div class="flex items-center justify-between p-3.5 rounded-2xl bg-black/5 text-sm"><label class="flex items-center gap-3 cursor-pointer"><input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleTask('${t.id}')" /><span class="${t.done ? 'line-through opacity-60' : 'font-semibold'}">${escapeHtml(t.title)}</span><span class="text-[11px] text-muted">${escapeHtml(t.project)}</span></label><button type="button" onclick="deleteTask('${t.id}')" class="text-xs text-muted hover:text-rose-500">✕</button></div>`).join('') : '<p class="text-sm text-muted py-4 text-center">No tasks match.</p>';
}

/* HABITS, HYDRATION, SLEEP */
function adjustHydration(d) { state.trackers.hydrationGlasses = Math.max(0, Math.min(20, (state.trackers.hydrationGlasses || 0) + d)); saveState(); renderHabits(); renderTodayDashboard(); }
function logSleep(e) { e.preventDefault(); state.trackers.sleepLogs.unshift({ id: `sl_${Date.now()}`, date: toIsoDate(new Date()), hours: Number(document.getElementById('sleep-hours').value), quality: document.getElementById('sleep-quality').value }); e.target.reset(); saveState(); renderHabits(); }
function addHabit(e) { e.preventDefault(); state.habits.push({ id: `h_${Date.now()}`, name: document.getElementById('habit-name').value.trim(), log: {} }); e.target.reset(); saveState(); renderHabits(); renderTodayDashboard(); }
function toggleHabitToday(id) { const h = state.habits.find((x) => x.id === id); const iso = toIsoDate(new Date()); if (h) { h.log = h.log || {}; h.log[iso] = !h.log[iso]; saveState(); renderHabits(); renderTodayDashboard(); } }
function deleteHabit(id) { state.habits = state.habits.filter((x) => x.id !== id); saveState(); renderHabits(); renderTodayDashboard(); }
function renderHabits() {
  const g = state.trackers.hydrationGlasses || 0, goal = state.trackers.hydrationGoal || 8;
  document.getElementById('hydration-summary').textContent = `${g} / ${goal} glasses today`;
  document.getElementById('hydration-bar').style.width = `${Math.min(100, Math.round((g / goal) * 100))}%`;
  document.getElementById('hydration-glasses').innerHTML = Array.from({ length: goal }, (_, i) => `<button type="button" onclick="state.trackers.hydrationGlasses=${i + 1}; saveState(); renderHabits(); renderTodayDashboard();" class="h-10 rounded-xl border border-[var(--glass-border)] ${i < g ? 'bg-sky-400/40' : 'bg-black/5'}">💧</button>`).join('');
  const logs = state.trackers.sleepLogs || [];
  if (logs.length) document.getElementById('sleep-summary').textContent = `Last logged: ${logs[0].hours} hrs · ${logs[0].quality}`;
  document.getElementById('sleep-history').innerHTML = logs.slice(0, 5).map((s) => `<div class="p-2 rounded-xl bg-black/5 text-xs">${escapeHtml(s.date)} · ${s.hours}h · ${escapeHtml(s.quality)}</div>`).join('');
  const todayIso = toIsoDate(new Date());
  document.getElementById('habit-matrix-grid').innerHTML = state.habits.map((h) => `<div class="flex items-center justify-between p-3 rounded-2xl bg-black/5"><label class="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" ${h.log?.[todayIso] ? 'checked' : ''} onchange="toggleHabitToday('${h.id}')" /><span class="font-semibold">${escapeHtml(h.name)}</span></label><button type="button" onclick="deleteHabit('${h.id}')" class="text-muted hover:text-rose-500">✕</button></div>`).join('');
}

/* GYM & HEALTH */
function addWeightEntry(e) { e.preventDefault(); state.gym.weights.unshift({ id: `w_${Date.now()}`, date: document.getElementById('weight-date').value, kg: Number(document.getElementById('weight-value').value), note: document.getElementById('weight-note').value.trim() }); e.target.reset(); saveState(); renderGym(); }
function addGymSession(e) { e.preventDefault(); state.gym.sessions.unshift({ id: `g_${Date.now()}`, date: toIsoDate(new Date()), exercise: document.getElementById('gym-exercise').value.trim(), sets: Number(document.getElementById('gym-sets').value), reps: Number(document.getElementById('gym-reps').value) }); e.target.reset(); saveState(); renderGym(); }
function renderGym() {
  document.getElementById('weight-date').value = document.getElementById('weight-date').value || toIsoDate(new Date());
  document.getElementById('weight-history').innerHTML = state.gym.weights.slice(0, 10).map((w) => `<div class="p-2 rounded-xl bg-black/5 text-xs"><strong>${escapeHtml(w.date)}</strong>: ${w.kg} kg ${w.note ? `· ${escapeHtml(w.note)}` : ''}</div>`).join('');
  document.getElementById('gym-summary-badge').textContent = `${state.gym.sessions.length} sessions`;
  document.getElementById('gym-sessions-list').innerHTML = state.gym.sessions.map((s) => `<div class="p-3 rounded-2xl bg-black/5 text-sm"><strong>${escapeHtml(s.exercise)}</strong> — ${s.sets} × ${s.reps} (${escapeHtml(s.date)})</div>`).join('');
}
function toggleVitaminTaken() { const iso = toIsoDate(new Date()); state.periodTracker.vitaminTakenByDate[iso] = !state.periodTracker.vitaminTakenByDate[iso]; saveState(); renderPeriodTracker(); renderTodayDashboard(); showToast(state.periodTracker.vitaminTakenByDate[iso] ? 'Yay! Vitamin taken ✓' : 'Vitamin undone'); }
function saveVitals() { state.gym.vitals = { restingHr: document.getElementById('vital-hr').value, bloodPressure: document.getElementById('vital-bp').value, spo2: document.getElementById('vital-spo2').value }; saveState(); showToast('Vitals saved'); }
function renderPeriodTracker() {
  const iso = toIsoDate(new Date());
  const taken = Boolean(state.periodTracker?.vitaminTakenByDate?.[iso]);
  document.getElementById('vitamin-toggle-btn').textContent = taken ? '✓ Vitamin Taken (Undo)' : 'Mark Vitamin Taken';
  document.getElementById('vital-hr').value = state.gym.vitals?.restingHr || '';
  document.getElementById('vital-bp').value = state.gym.vitals?.bloodPressure || '';
  document.getElementById('vital-spo2').value = state.gym.vitals?.spo2 || '';
  document.getElementById('period-tracker-summary').textContent = taken ? 'Daily vitamin logged for today ♡' : 'Remember to take your daily vitamin today.';
}

/* KITCHEN & INVENTORY */
function addMealPlan(e) { e.preventDefault(); state.kitchen.meals.push({ id: `m_${Date.now()}`, slot: document.getElementById('meal-slot').value, name: document.getElementById('meal-name').value.trim(), done: false }); e.target.reset(); saveState(); renderKitchen(); }
function addGroceryItem(e) { e.preventDefault(); state.kitchen.groceries.push({ id: `gr_${Date.now()}`, name: document.getElementById('grocery-name').value.trim(), done: false }); e.target.reset(); saveState(); renderKitchen(); }
function clearCheckedGroceries() { state.kitchen.groceries = state.kitchen.groceries.filter((x) => !x.done); saveState(); renderKitchen(); }
function renderKitchen() {
  document.getElementById('meals-list').innerHTML = state.kitchen.meals.map((m) => `<div class="p-3 rounded-2xl bg-black/5 text-sm"><strong>${escapeHtml(m.slot)}:</strong> ${escapeHtml(m.name)}</div>`).join('');
  document.getElementById('grocery-list').innerHTML = state.kitchen.groceries.map((g) => `<label class="flex items-center gap-2 p-2.5 rounded-2xl bg-black/5 text-sm"><input type="checkbox" ${g.done ? 'checked' : ''} onchange="g.done=!g.done; saveState();" /><span>${escapeHtml(g.name)}</span></label>`).join('');
}
function addInventoryItem(e) { e.preventDefault(); state.inventory.unshift({ id: `inv_${Date.now()}`, name: document.getElementById('inv-name').value.trim(), category: document.getElementById('inv-category').value, qty: Number(document.getElementById('inv-qty').value) || 0, unit: 'pcs' }); e.target.reset(); saveState(); renderInventory(); }
function renderInventory() {
  document.getElementById('inventory-total-badge').textContent = `${state.inventory.length} items`;
  document.getElementById('inventory-list').innerHTML = state.inventory.map((i) => `<div class="p-3 rounded-2xl bg-black/5 text-sm flex justify-between"><span><strong>${escapeHtml(i.name)}</strong> (${escapeHtml(i.category)})</span><span>${i.qty} ${escapeHtml(i.unit || 'pcs')}</span></div>`).join('');
}

/* WEALTH 360 */
function setWealthTab(tab) { activeWealthTab = tab; document.querySelectorAll('.wtab-btn').forEach((b) => b.classList.toggle('accent-btn', b.dataset.wtab === tab)); renderWealth(); }
function exportWealthToXlsx() {
  if (typeof XLSX === 'undefined') return showToast('SheetJS not loaded');
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(state.wealth360.spends || []), 'Spends');
  XLSX.writeFile(wb, 'Bora_and_Seine_Wealth_Dashboard.xlsx');
  showToast('Exported Bora_and_Seine_Wealth_Dashboard.xlsx');
}
function renderWealth() {
  const w = state.wealth360;
  const cash = (w.accounts || []).reduce((s, a) => s + (Number(a.balance) || 0), 0);
  const debt = (w.creditCards || []).reduce((s, c) => s + (Number(c.balance) || 0), 0);
  const inv = (w.investments || []).reduce((s, i) => s + (Number(i.currentValue) || 0), 0);
  const inc = (w.income || []).reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const sp = (w.spends || []).reduce((s, x) => s + (Number(x.amount) || 0), 0);
  document.getElementById('wealth-kpi-grid').innerHTML = [
    { l: 'Net Worth', v: formatMoney(cash + inv - debt) },
    { l: 'Liquid Cash', v: formatMoney(cash) },
    { l: 'Investments', v: formatMoney(inv) },
    { l: 'Income', v: formatMoney(inc) },
    { l: 'Spends', v: formatMoney(sp) },
  ].map((k) => `<div class="p-3 rounded-2xl bg-black/5 border border-[var(--glass-border)]"><p class="text-[10px] font-bold uppercase text-muted">${k.l}</p><p class="font-serif text-lg font-bold">${k.v}</p></div>`).join('');
  const items = activeWealthTab === 'overview' ? (w.accounts || []) : activeWealthTab === 'cards' ? (w.creditCards || []) : activeWealthTab === 'investments' ? (w.investments || []) : activeWealthTab === 'savings' ? (w.savings || []) : activeWealthTab === 'income' ? (w.income || []) : activeWealthTab === 'bills' ? (w.bills || []) : (w.spends || []);
  document.getElementById('wealth-tab-content').innerHTML = items.length ? `<div class="space-y-2">${items.map((x) => `<div class="p-3 rounded-2xl bg-black/5 text-xs flex justify-between"><span class="font-bold">${escapeHtml(x.name || x.goal || x.source || x.desc || 'Item')}</span><span>${formatMoney(x.balance ?? x.currentValue ?? x.saved ?? x.amount ?? 0)}</span></div>`).join('')}</div>` : '<p class="text-xs text-muted text-center py-4">No entries yet.</p>';
}

/* LIFE VAULT */
function addBook(e) { e.preventDefault(); state.books.unshift({ id: `b_${Date.now()}`, title: document.getElementById('book-title').value.trim(), done: false }); e.target.reset(); saveState(); renderVault(); }
function addJournalEntry(e) { e.preventDefault(); state.journal.unshift({ id: `j_${Date.now()}`, date: new Date().toLocaleDateString(), text: document.getElementById('journal-text').value.trim() }); e.target.reset(); saveState(); renderVault(); }
function renderVault() {
  document.getElementById('books-list').innerHTML = state.books.map((b) => `<label class="flex items-center gap-2 p-3 rounded-2xl bg-black/5 text-sm"><input type="checkbox" ${b.done ? 'checked' : ''} onchange="b.done=!b.done; saveState();" /><span>${escapeHtml(b.title)}</span></label>`).join('');
  document.getElementById('journal-list').innerHTML = state.journal.map((j) => `<div class="p-3 rounded-2xl bg-black/5 text-sm"><p class="text-[11px] text-muted">${escapeHtml(j.date)}</p><p>${escapeHtml(j.text)}</p></div>`).join('');
}

/* LEARN CORNER (KOREAN MORNING / FRENCH EVENING) */
const LEARN_DATA = {
  ko: {
    speechCode: 'ko-KR',
    teacherNote: 'Annyeong! Let’s build Hangul like tiny lantern blocks—sound by sound, zero rush.',
    lessons: [
      { id: 'ko_vowels', title: '1. Basic Vowels', tip: 'Every Korean syllable needs a vowel.', items: [{ char: 'ㅏ', rom: 'a', meaning: 'like "a" in father', ex: '아 (a)' }, { char: 'ㅓ', rom: 'eo', meaning: 'like "u" in sun', ex: '어 (eo)' }, { char: 'ㅗ', rom: 'o', meaning: 'like "o" in go', ex: '오 (o)' }, { char: 'ㅜ', rom: 'u', meaning: 'like "oo" in moon', ex: '우 (u)' }, { char: 'ㅣ', rom: 'i', meaning: 'like "ee" in see', ex: '이 (i)' }] },
      { id: 'ko_greetings', title: '2. Cozy Greetings', tip: 'Tap 🔊 to listen or 🐢 for slow speed.', items: [{ char: '안녕하세요', rom: 'annyeonghaseyo', meaning: 'Hello (polite)', ex: 'Daily greeting' }, { char: '감사합니다', rom: 'gamsahamnida', meaning: 'Thank you', ex: 'Polite gratitude' }, { char: '좋은 아침이에요', rom: 'joeun achimieyo', meaning: 'Good morning', ex: 'Morning ritual' }, { char: '보라해', rom: 'borahae', meaning: 'I purple you', ex: 'Bangtan comfort 💜' }, { char: '하루', rom: 'haru', meaning: 'A day', ex: 'Cozy word' }] },
    ],
  },
  fr: {
    speechCode: 'fr-FR',
    teacherNote: 'Bonsoir! French flows like water—soften the final letters and let each vowel sing.',
    lessons: [
      { id: 'fr_greetings', title: '1. Warm Greetings', tip: 'In Paris, always begin with Bonjour or Bonsoir!', items: [{ char: 'Bonjour', rom: 'bohn-zhoor', meaning: 'Hello / Good day', ex: 'Daytime greeting' }, { char: 'Bonsoir', rom: 'bohn-swahr', meaning: 'Good evening', ex: 'Evening greeting' }, { char: 'Bonne nuit', rom: 'buhn nwee', meaning: 'Good night', ex: 'Before sleep' }, { char: 'Merci', rom: 'mair-see', meaning: 'Thank you', ex: 'Polite thanks' }, { char: "S'il vous plaît", rom: 'seel voo pleh', meaning: 'Please (polite)', ex: 'At a café' }] },
      { id: 'fr_phrases', title: '2. Gentle Phrases', tip: 'Cozy phrases for your evening journal.', items: [{ char: 'Petit à petit', rom: 'puh-tee ah puh-tee', meaning: 'Little by little', ex: 'Daily motto' }, { char: "C'est la vie", rom: 'seh lah vee', meaning: "That's life", ex: 'Classic phrase' }, { char: 'À demain', rom: 'ah duh-mahn', meaning: 'See you tomorrow', ex: 'End of day' }, { char: 'Douce nuit', rom: 'doos nwee', meaning: 'Sweet night', ex: 'Cozy wish' }] },
    ],
  },
};
let activeLearnLessonIdx = 0, currentLearnQuiz = null;
const getActiveLearnLang = () => (state.languages?.activeLang === 'ko' || state.languages?.activeLang === 'fr') ? state.languages.activeLang : (new Date().getHours() < 17 ? 'ko' : 'fr');
function setLearnLanguage(lang) { state.languages.activeLang = lang; activeLearnLessonIdx = 0; currentLearnQuiz = null; saveState(); renderLearningCorner(); }
function selectLearnLesson(idx) { activeLearnLessonIdx = idx; renderLearningCorner(); }
function speakLearnText(text, langKey, rate = 0.95) { if (!('speechSynthesis' in window)) return showToast('Speech audio not supported'); window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = LEARN_DATA[langKey].speechCode; u.rate = rate; window.speechSynthesis.speak(u); }
function markLearnLessonDone(id) { if (!state.languages.completedLessons[id]) { state.languages.completedLessons[id] = true; state.languages.xp = (state.languages.xp || 0) + 20; showToast('Lesson complete! +20 XP ♡'); saveState(); renderLearningCorner(); renderTodayDashboard(); } }
function saveLearnNotes(v) { state.languages.notes[getActiveLearnLang()] = v; saveState(); }
function nextLearnQuiz() {
  const lang = getActiveLearnLang();
  const all = LEARN_DATA[lang].lessons.flatMap((l) => l.items);
  const target = all[Math.floor(Math.random() * all.length)];
  const opts = [target, ...all.filter((x) => x.meaning !== target.meaning).sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5);
  currentLearnQuiz = { lang, target, options: opts, answered: null };
  renderLearnQuiz();
}
function answerLearnQuiz(m) {
  if (!currentLearnQuiz || currentLearnQuiz.answered) return;
  currentLearnQuiz.answered = m;
  if (m === currentLearnQuiz.target.meaning) { state.languages.xp = (state.languages.xp || 0) + 10; saveState(); document.getElementById('learn-xp-badge').textContent = `${state.languages.xp} XP`; showToast('Spot on! +10 XP ✨'); renderTodayDashboard(); }
  else showToast(`Close! It means "${currentLearnQuiz.target.meaning}"`);
  renderLearnQuiz();
}
function renderLearnQuiz() {
  const lang = getActiveLearnLang();
  if (!currentLearnQuiz || currentLearnQuiz.lang !== lang) return nextLearnQuiz();
  const q = currentLearnQuiz;
  document.getElementById('learn-quiz-area').innerHTML = `<div class="p-3 rounded-2xl glass-strong text-center"><p class="text-[10px] uppercase text-muted font-bold">What does this mean?</p><p class="font-serif text-2xl font-bold">${escapeHtml(q.target.char)}</p><p class="text-[11px] text-muted">${escapeHtml(q.target.rom)}</p></div><div class="space-y-1.5">${q.options.map((o) => `<button type="button" onclick="answerLearnQuiz('${escapeHtml(o.meaning).replace(/'/g, "\\'")}')" class="w-full text-left px-3 py-2 rounded-xl border text-xs ${q.answered ? (o.meaning === q.target.meaning ? 'bg-emerald-500/20 border-emerald-500 font-bold' : o.meaning === q.answered ? 'bg-rose-500/20 border-rose-400' : 'border-[var(--glass-border)]') : 'border-[var(--glass-border)] hover:bg-black/5'}">${escapeHtml(o.meaning)}</button>`).join('')}</div>`;
}
function renderLearningCorner() {
  const lang = getActiveLearnLang(), data = LEARN_DATA[lang];
  document.getElementById('learn-time-badge').textContent = new Date().getHours() < 17 ? '☀️ Morning · Seoul Mode' : '🌙 Evening · Paris Mode';
  document.getElementById('learn-teacher-greeting').textContent = data.teacherNote;
  document.getElementById('learn-xp-badge').textContent = `${state.languages.xp || 0} XP`;
  document.getElementById('learn-tab-ko').classList.toggle('accent-btn', lang === 'ko');
  document.getElementById('learn-tab-fr').classList.toggle('accent-btn', lang === 'fr');
  const lesson = data.lessons[activeLearnLessonIdx] || data.lessons[0];
  const done = Boolean(state.languages.completedLessons[lesson.id]);
  document.getElementById('learn-lesson-pills').innerHTML = data.lessons.map((l, i) => `<button type="button" onclick="selectLearnLesson(${i})" class="px-3 py-1.5 rounded-xl text-xs font-semibold border ${i === activeLearnLessonIdx ? 'accent-btn border-transparent' : 'border-[var(--glass-border)]'}">${state.languages.completedLessons[l.id] ? '✓ ' : ''}${escapeHtml(l.title)}</button>`).join('');
  document.getElementById('learn-lesson-stage').innerHTML = `<div class="flex items-start justify-between gap-2"><div><h4 class="font-serif text-xl font-bold">${escapeHtml(lesson.title)}</h4><p class="text-xs text-muted">${escapeHtml(lesson.tip)}</p></div><button type="button" onclick="markLearnLessonDone('${lesson.id}')" class="${done ? 'accent-soft-bg' : 'accent-btn'} px-3 py-1.5 rounded-xl text-xs font-semibold">${done ? '✓ Mastered' : 'Complete (+20 XP)'}</button></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${lesson.items.map((it) => `<div class="p-3.5 rounded-2xl glass-strong border border-[var(--glass-border)] space-y-1.5"><div class="flex justify-between"><div><p class="font-serif text-2xl font-bold">${escapeHtml(it.char)}</p><p class="text-xs font-semibold" style="color:var(--accent)">${escapeHtml(it.rom)}</p></div><div class="flex gap-1"><button type="button" onclick="speakLearnText('${escapeHtml(it.char).replace(/'/g, "\\'")}', '${lang}', 0.95)" class="px-2 py-1 rounded-lg accent-soft-bg text-[10px]">🔊</button><button type="button" onclick="speakLearnText('${escapeHtml(it.char).replace(/'/g, "\\'")}', '${lang}', 0.6)" class="px-2 py-1 rounded-lg border border-[var(--glass-border)] text-[10px]">🐢</button></div></div><p class="text-xs font-medium">${escapeHtml(it.meaning)}</p><p class="text-[11px] text-muted">${escapeHtml(it.ex)}</p></div>`).join('')}</div>`;
  document.getElementById('learn-notes-input').value = state.languages.notes[lang] || '';
  renderLearnQuiz();
}

function buildStarsAndFireflies() {
  const layer = document.getElementById('sparkle-layer');
  if (!layer) return;
  layer.innerHTML = '';
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const sz = (Math.random() * 2.5 + 1.5).toFixed(1);
    s.style.cssText = `width:${sz}px;height:${sz}px;top:${(Math.random()*88).toFixed(1)}%;left:${(Math.random()*98).toFixed(1)}%;animation-delay:${(Math.random()*3.5).toFixed(2)}s;`;
    layer.appendChild(s);
  }
}

function renderAll() {
  document.body.classList.toggle('sidebar-collapsed', Boolean(state.sidebarCollapsed));
  updateOverlayOpacity(state.overlayOpacity ?? 25);
  renderTodayDashboard(); renderPriorities(); renderSchedule(); renderCalendar(); renderTasks();
  renderHabits(); renderGym(); renderPeriodTracker(); renderKitchen(); renderInventory(); renderWealth(); renderVault(); renderLearningCorner();
}

window.addEventListener('DOMContentLoaded', () => {
  buildStarsAndFireflies();
  document.getElementById('date-text').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  setTheme(state.autoSyncBackground !== false ? detectTimeOfDay() : (state.theme || detectTimeOfDay()), false);
  renderAll();
  initFirebase();
});