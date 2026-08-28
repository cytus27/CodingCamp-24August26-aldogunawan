/* =============================================
   LIFE DASHBOARD — app.js  v3
   ============================================= */

'use strict';

/* ── STORAGE ── */
const Store = {
  get(k, fallback = null) {
    try { const v = localStorage.getItem(k); return v !== null ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};

/* ── CLOCK & GREETING ── */
const clockEl    = document.getElementById('clock');
const dateEl     = document.getElementById('date-display');
const greetMsg   = document.getElementById('greeting-msg');
const greetSub   = document.getElementById('greeting-sub');
const greetName  = document.getElementById('greeting-name');
const editLabel  = document.getElementById('edit-name-label');

const statTotal  = document.getElementById('stat-total');
const statDone   = document.getElementById('stat-done');
const statPct    = document.getElementById('stat-pct');

function tod(h) {
  if (h < 5)  return { g: 'Sweet dreams.',   s: 'Night owl 🦉' };
  if (h < 12) return { g: 'Good morning.',   s: 'Rise & shine ☀️' };
  if (h < 17) return { g: 'Good afternoon.', s: 'Keep the momentum 🌤️' };
  if (h < 21) return { g: 'Good evening.',   s: 'Almost done 🌆' };
  return           { g: 'Good night.',    s: 'Time to wind down 🌙' };
}

function updateClock() {
  const now = new Date();
  const p   = n => String(n).padStart(2, '0');
  clockEl.textContent = `${p(now.getHours())}:${p(now.getMinutes())}:${p(now.getSeconds())}`;
  dateEl.textContent  = now.toLocaleDateString(undefined, { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  const name   = Store.get('userName', '');
  const { g, s } = tod(now.getHours());
  greetSub.textContent  = s;
  greetMsg.textContent  = name ? `${g.slice(0, -1)}, ${name}.` : g;
  greetName.textContent = name ? `👋 ${name}` : '';
  editLabel.textContent = name ? 'Edit name' : 'Set your name';
}

setInterval(updateClock, 1000);
updateClock();

/* ── HERO STATS (live task summary) ── */
function updateStats() {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;
  const pct   = total === 0 ? 0 : Math.round((done / total) * 100);
  statTotal.textContent = total;
  statDone.textContent  = done;
  statPct.textContent   = pct + '%';
}

/* ── NAME ── */
const editNameBtn   = document.getElementById('edit-name-btn');
const nameEditor    = document.getElementById('name-editor');
const nameInput     = document.getElementById('name-input');
const saveNameBtn   = document.getElementById('save-name-btn');
const cancelNameBtn = document.getElementById('cancel-name-btn');

editNameBtn.addEventListener('click', () => {
  nameInput.value = Store.get('userName', '');
  nameEditor.classList.remove('hidden');
  nameInput.focus();
});
saveNameBtn.addEventListener('click', () => {
  Store.set('userName', nameInput.value.trim());
  nameEditor.classList.add('hidden');
  updateClock();
});
cancelNameBtn.addEventListener('click', () => nameEditor.classList.add('hidden'));
nameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter')  saveNameBtn.click();
  if (e.key === 'Escape') cancelNameBtn.click();
});

/* ── THEME ── */
const themeToggle = document.getElementById('theme-toggle');
const themeIcon   = document.getElementById('theme-icon');
const html        = document.documentElement;

function applyTheme(t) {
  html.setAttribute('data-theme', t);
  themeIcon.textContent = t === 'dark' ? '☀️' : '🌙';
  Store.set('theme', t);
}
applyTheme(Store.get('theme', 'light'));
themeToggle.addEventListener('click', () => applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

/* ── TIMER ── */
const timerDisplay = document.getElementById('timer-display');
const timerStatus  = document.getElementById('timer-label');
const timerHint    = document.getElementById('timer-hint');
const startBtn     = document.getElementById('timer-start');
const stopBtn      = document.getElementById('timer-stop');
const resetBtn     = document.getElementById('timer-reset');
const custMin      = document.getElementById('custom-minutes');
const applyBtn     = document.getElementById('apply-duration-btn');
const ring         = document.getElementById('ring-progress');

/* r=68 in viewBox 160, circumference = 2*PI*68 */
const CIRC = 2 * Math.PI * 68;
ring.style.strokeDasharray  = CIRC;
ring.style.strokeDashoffset = 0;

let duration  = Store.get('timerDuration', 25);
let total     = duration * 60;
let remaining = total;
let interval  = null;
let running   = false;
custMin.value = duration;

const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

function renderTimer() {
  timerDisplay.textContent            = fmt(remaining);
  ring.style.strokeDashoffset         = CIRC * (1 - remaining / total);
}

function setRunning(state) {
  running = state;
  startBtn.disabled = state;
  stopBtn.disabled  = !state;
}

applyBtn.addEventListener('click', () => {
  if (running) return;
  const v = parseInt(custMin.value, 10);
  if (!v || v < 1 || v > 120) { custMin.value = duration; return; }
  duration = v; total = remaining = v * 60;
  Store.set('timerDuration', duration);
  timerStatus.textContent = `${duration}m session`;
  timerHint.textContent   = 'Ready — press play to begin';
  renderTimer();
});

startBtn.addEventListener('click', () => {
  if (running) return;
  setRunning(true);
  timerStatus.textContent = 'Focus 🔥';
  timerHint.textContent   = "You're in the zone!";
  interval = setInterval(() => {
    remaining--;
    renderTimer();
    if (remaining <= 0) {
      clearInterval(interval);
      setRunning(false);
      timerStatus.textContent = 'Done! 🎉';
      timerHint.textContent   = 'Great work — take a break!';
      beep();
    }
  }, 1000);
});

stopBtn.addEventListener('click', () => {
  clearInterval(interval);
  setRunning(false);
  timerStatus.textContent = 'Paused';
  timerHint.textContent   = 'Press play to continue';
});

resetBtn.addEventListener('click', () => {
  clearInterval(interval);
  setRunning(false);
  remaining = total;
  timerStatus.textContent = 'Ready';
  timerHint.textContent   = 'Press play to start your session';
  renderTimer();
});

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1100, 1320].forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(.35, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + .35);
      osc.start(t); osc.stop(t + .35);
    });
  } catch {}
}

renderTimer();

/* ── TODO ── */
const todoForm   = document.getElementById('todo-form');
const todoInput  = document.getElementById('todo-input');
const todoList   = document.getElementById('todo-list');
const todoEmpty  = document.getElementById('todo-empty');
const dupMsg     = document.getElementById('todo-duplicate-msg');
const sortSel    = document.getElementById('sort-select');
const progFill   = document.getElementById('todo-progress-fill');
const progLabel  = document.getElementById('todo-progress-label');

const editModal      = document.getElementById('edit-modal');
const editInput      = document.getElementById('edit-task-input');
const modalSaveBtn   = document.getElementById('modal-save-btn');
const modalCancelBtn = document.getElementById('modal-cancel-btn');
const modalBackdrop  = editModal.querySelector('.modal__backdrop');

// Delete confirm modal
const deleteModal      = document.getElementById('delete-modal');
const deleteBackdrop   = document.getElementById('delete-backdrop');
const deletePreview    = document.getElementById('delete-task-preview');
const deleteCancelBtn  = document.getElementById('delete-cancel-btn');
const deleteConfirmBtn = document.getElementById('delete-confirm-btn');
let pendingDeleteId    = null;

let tasks = Store.get('tasks', []);
let editId = null;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');

function saveTasks() { Store.set('tasks', tasks); }

function sortedTasks() {
  const m = sortSel.value, c = [...tasks];
  if (m === 'az')   c.sort((a,b) => a.text.localeCompare(b.text));
  if (m === 'za')   c.sort((a,b) => b.text.localeCompare(a.text));
  if (m === 'done') c.sort((a,b) => Number(a.done) - Number(b.done));
  return c;
}

function updateProgress() {
  const total = tasks.length;
  const done  = tasks.filter(t => t.done).length;
  const pct   = total === 0 ? 0 : Math.round((done / total) * 100);
  progFill.style.width     = pct + '%';
  progLabel.textContent    = `${done} / ${total} done`;
  updateStats();
}

function renderTasks() {
  todoList.innerHTML = '';
  const list = sortedTasks();
  todoEmpty.style.display = list.length === 0 ? 'flex' : 'none';

  list.forEach(task => {
    const li = document.createElement('li');
    li.className = `todo__item${task.done ? ' todo__item--done' : ''}`;
    li.dataset.id = task.id;
    li.innerHTML = `
      <input type="checkbox" class="todo__checkbox" ${task.done ? 'checked' : ''} aria-label="Mark done" />
      <span class="todo__item-text">${esc(task.text)}</span>
      <div class="todo__item-actions">
        <button class="action-btn" aria-label="Edit" title="Edit">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
        </button>
        <button class="action-btn action-btn--danger" aria-label="Delete" title="Delete">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6"/></svg>
        </button>
      </div>`;

    li.querySelector('.todo__checkbox').addEventListener('change', () => {
      tasks = tasks.map(t => t.id === task.id ? { ...t, done: !t.done } : t);
      saveTasks(); renderTasks(); updateProgress();
    });
    li.querySelector('.action-btn').addEventListener('click', () => openModal(task.id));
    li.querySelector('.action-btn--danger').addEventListener('click', () => {
      openDeleteModal(task.id);
    });

    todoList.appendChild(li);
  });

  updateProgress();
}

todoForm.addEventListener('submit', e => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  if (tasks.some(t => t.text.toLowerCase() === text.toLowerCase())) {
    dupMsg.classList.remove('hidden');
    todoInput.focus();
    setTimeout(() => dupMsg.classList.add('hidden'), 2800);
    return;
  }

  dupMsg.classList.add('hidden');
  tasks.push({ id: uid(), text, done: false });
  saveTasks(); renderTasks();
  todoInput.value = '';
  todoInput.focus();
});

/* ── DELETE CONFIRM MODAL ── */
function openDeleteModal(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  pendingDeleteId = id;
  // Show task text preview (truncated at 48 chars)
  deletePreview.textContent = task.text.length > 48
    ? task.text.slice(0, 48) + '...'
    : task.text;
  deleteModal.classList.remove('hidden');
  deleteConfirmBtn.focus();
}

function closeDeleteModal() {
  deleteModal.classList.add('hidden');
  pendingDeleteId = null;
}

deleteConfirmBtn.addEventListener('click', () => {
  if (!pendingDeleteId) return;
  tasks = tasks.filter(t => t.id !== pendingDeleteId);
  saveTasks(); renderTasks(); updateProgress();
  closeDeleteModal();
});

deleteCancelBtn.addEventListener('click', closeDeleteModal);
deleteBackdrop.addEventListener('click', closeDeleteModal);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !deleteModal.classList.contains('hidden')) {
    closeDeleteModal();
  }
});

/* ── SORT DROPDOWN wiring ── */
const sortDropdown = document.getElementById('sort-dropdown');
const sortTrigger  = document.getElementById('sort-trigger');
const sortMenu     = document.getElementById('sort-menu');
const sortLabelEl  = document.getElementById('sort-label');
const sortItems    = sortMenu.querySelectorAll('.sort-dropdown__item');

const SORT_LABELS = { none: 'Default', az: 'A \u2192 Z', za: 'Z \u2192 A', done: 'Done last' };

function openSortMenu() {
  sortDropdown.classList.add('sort-dropdown--open');
  sortTrigger.setAttribute('aria-expanded', 'true');
}

function closeSortMenu() {
  sortDropdown.classList.remove('sort-dropdown--open');
  sortTrigger.setAttribute('aria-expanded', 'false');
}

function applySort(value) {
  // Update hidden select (sort logic reads from it)
  sortSel.value = value;

  // Update trigger label
  sortLabelEl.textContent = SORT_LABELS[value] || 'Default';

  // Update active item
  sortItems.forEach(item => {
    const active = item.dataset.sort === value;
    item.classList.toggle('sort-dropdown__item--active', active);
    item.setAttribute('aria-selected', active);
  });

  Store.set('sortMode', value);
  closeSortMenu();
  renderTasks();
}

// Toggle open/close
sortTrigger.addEventListener('click', e => {
  e.stopPropagation();
  sortDropdown.classList.contains('sort-dropdown--open') ? closeSortMenu() : openSortMenu();
});

// Click on item
sortItems.forEach(item => {
  item.addEventListener('click', () => applySort(item.dataset.sort));
});

// Close when clicking outside
document.addEventListener('click', e => {
  if (!sortDropdown.contains(e.target)) closeSortMenu();
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSortMenu();
});

// Restore saved sort on load
applySort(Store.get('sortMode', 'none'));

function openModal(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editId = id;
  editInput.value = t.text;
  editModal.classList.remove('hidden');
  editInput.focus(); editInput.select();
}

function closeModal() { editModal.classList.add('hidden'); editId = null; }

modalSaveBtn.addEventListener('click', () => {
  const text = editInput.value.trim();
  if (!text) return;
  if (tasks.some(t => t.id !== editId && t.text.toLowerCase() === text.toLowerCase())) {
    editInput.style.borderColor = 'var(--red)';
    setTimeout(() => (editInput.style.borderColor = ''), 1600);
    return;
  }
  tasks = tasks.map(t => t.id === editId ? { ...t, text } : t);
  saveTasks(); renderTasks(); closeModal();
});

modalCancelBtn.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', closeModal);
editInput.addEventListener('keydown', e => {
  if (e.key === 'Enter')  modalSaveBtn.click();
  if (e.key === 'Escape') closeModal();
});

renderTasks();

/* ── QUICK LINKS ── */
const addLinkBtn    = document.getElementById('add-link-btn');
const linkEditor    = document.getElementById('link-editor');
const linkNameInput = document.getElementById('link-name-input');
const linkUrlInput  = document.getElementById('link-url-input');
const saveLinkBtn   = document.getElementById('save-link-btn');
const cancelLinkBtn = document.getElementById('cancel-link-btn');
const linksGrid     = document.getElementById('links-container');
const linksEmpty    = document.getElementById('links-empty');

let links = Store.get('links', []);
const saveLinks = () => Store.set('links', links);

function renderLinks() {
  linksGrid.innerHTML = '';
  linksEmpty.style.display = links.length === 0 ? 'flex' : 'none';

  links.forEach((link, i) => {
    const domain = (() => { try { return new URL(link.url).hostname; } catch { return ''; } })();
    const a = document.createElement('a');
    a.href = link.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.className = 'link-chip';
    a.innerHTML = `
      <img src="https://www.google.com/s2/favicons?domain=${domain}&sz=16"
           width="14" height="14" alt="" style="border-radius:2px;flex-shrink:0"
           onerror="this.style.display='none'" />
      ${esc(link.name)}
      <button class="link-chip__del" aria-label="Remove" data-i="${i}">&#10005;</button>`;

    a.querySelector('.link-chip__del').addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      links.splice(i, 1);
      saveLinks(); renderLinks();
    });
    linksGrid.appendChild(a);
  });
}

addLinkBtn.addEventListener('click', () => {
  const open = !linkEditor.classList.contains('hidden');
  linkEditor.classList.toggle('hidden');
  if (!open) { linkNameInput.value = ''; linkUrlInput.value = ''; linkNameInput.focus(); }
});

cancelLinkBtn.addEventListener('click', () => linkEditor.classList.add('hidden'));

saveLinkBtn.addEventListener('click', () => {
  const name = linkNameInput.value.trim();
  let   url  = linkUrlInput.value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  links.push({ name, url });
  saveLinks(); renderLinks();
  linkEditor.classList.add('hidden');
});

linkNameInput.addEventListener('keydown', e => { if (e.key === 'Enter') linkUrlInput.focus(); });
linkUrlInput.addEventListener('keydown',  e => { if (e.key === 'Enter') saveLinkBtn.click(); });

renderLinks();



