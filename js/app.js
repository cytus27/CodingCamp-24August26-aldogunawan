/* =============================================
   LIFE DASHBOARD — app.js
   Vanilla JS · no frameworks
   ============================================= */

'use strict';

/* ─────────────────────────────────────────────
   STORAGE HELPERS
───────────────────────────────────────────── */
const Store = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
};

/* ─────────────────────────────────────────────
   CLOCK & GREETING
───────────────────────────────────────────── */
const clockEl     = document.getElementById('clock');
const dateEl      = document.getElementById('date-display');
const greetingMsg = document.getElementById('greeting-msg');
const greetingSub = document.getElementById('greeting-sub');
const greetingNameEl = document.getElementById('greeting-name');
const editNameLabel  = document.getElementById('edit-name-label');

function timeOfDay(h) {
  if (h < 5)  return { greeting: 'Sweet dreams', sub: 'Night owl' };
  if (h < 12) return { greeting: 'Good morning',  sub: 'Rise & shine ☀️' };
  if (h < 17) return { greeting: 'Good afternoon', sub: 'Keep the momentum 🌤️' };
  if (h < 21) return { greeting: 'Good evening',  sub: 'Almost done 🌆' };
  return           { greeting: 'Good night',    sub: 'Wind down 🌙' };
}

function updateClock() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  dateEl.textContent = now.toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const name = Store.get('userName', '');
  const { greeting, sub } = timeOfDay(now.getHours());

  greetingSub.textContent  = sub;
  greetingMsg.textContent  = name ? `${greeting}, ${name}.` : `${greeting}.`;
  greetingNameEl.textContent = name ? `👋 ${name}` : '';
  editNameLabel.textContent  = name ? 'Edit name' : 'Set name';
}

setInterval(updateClock, 1000);
updateClock();

/* ─────────────────────────────────────────────
   CUSTOM NAME  (Challenge)
───────────────────────────────────────────── */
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

nameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter')  saveNameBtn.click();
  if (e.key === 'Escape') cancelNameBtn.click();
});

/* ─────────────────────────────────────────────
   DARK / LIGHT MODE  (Challenge)
───────────────────────────────────────────── */
const themeToggle = document.getElementById('theme-toggle');
const themeIcon   = document.getElementById('theme-icon');
const html        = document.documentElement;

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  Store.set('theme', theme);
}

applyTheme(Store.get('theme', 'light'));

themeToggle.addEventListener('click', () => {
  applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

/* ─────────────────────────────────────────────
   FOCUS TIMER  (+ custom duration — Challenge)
───────────────────────────────────────────── */
const timerDisplay   = document.getElementById('timer-display');
const timerModeLabel = document.getElementById('timer-label');
const timerStartBtn  = document.getElementById('timer-start');
const timerStopBtn   = document.getElementById('timer-stop');
const timerResetBtn  = document.getElementById('timer-reset');
const customMinutes  = document.getElementById('custom-minutes');
const applyDuration  = document.getElementById('apply-duration-btn');
const ringProgress   = document.getElementById('ring-progress');

/* r=50 in the SVG viewBox → circumference = 2π×50 */
const CIRC = 2 * Math.PI * 50;
ringProgress.style.strokeDasharray  = CIRC;
ringProgress.style.strokeDashoffset = 0;

let duration  = Store.get('timerDuration', 25);
let total     = duration * 60;
let remaining = total;
let interval  = null;
let running   = false;

customMinutes.value = duration;

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;

function renderTimer() {
  timerDisplay.textContent             = fmt(remaining);
  ringProgress.style.strokeDashoffset = CIRC * (1 - remaining / total);
}

function setRunning(state) {
  running = state;
  timerStartBtn.disabled = state;
  timerStopBtn.disabled  = !state;
}

applyDuration.addEventListener('click', () => {
  if (running) return;
  const val = parseInt(customMinutes.value, 10);
  if (!val || val < 1 || val > 120) { customMinutes.value = duration; return; }
  duration = val;
  total = remaining = val * 60;
  Store.set('timerDuration', duration);
  timerModeLabel.textContent = `${duration}m session`;
  renderTimer();
});

timerStartBtn.addEventListener('click', () => {
  if (running) return;
  setRunning(true);
  timerModeLabel.textContent = 'Focus 🔥';

  interval = setInterval(() => {
    remaining--;
    renderTimer();
    if (remaining <= 0) {
      clearInterval(interval);
      setRunning(false);
      timerModeLabel.textContent = 'Done! 🎉';
      beep();
    }
  }, 1000);
});

timerStopBtn.addEventListener('click', () => {
  clearInterval(interval);
  setRunning(false);
  timerModeLabel.textContent = 'Paused';
});

timerResetBtn.addEventListener('click', () => {
  clearInterval(interval);
  setRunning(false);
  remaining = total;
  timerModeLabel.textContent = 'Ready';
  renderTimer();
});

function beep() {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    [880, 1100, 1320].forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(.35, t);
      gain.gain.exponentialRampToValueAtTime(.001, t + .35);
      osc.start(t);
      osc.stop(t + .35);
    });
  } catch { /* silently ignored */ }
}

renderTimer();

/* ─────────────────────────────────────────────
   TO-DO LIST
   Challenges: prevent duplicates · sort tasks
───────────────────────────────────────────── */
const todoForm    = document.getElementById('todo-form');
const todoInput   = document.getElementById('todo-input');
const todoList    = document.getElementById('todo-list');
const todoEmpty   = document.getElementById('todo-empty');
const dupMsg      = document.getElementById('todo-duplicate-msg');
const sortSelect  = document.getElementById('sort-select');

// Edit modal
const editModal     = document.getElementById('edit-modal');
const editInput     = document.getElementById('edit-task-input');
const modalSaveBtn  = document.getElementById('modal-save-btn');
const modalCancelBtn = document.getElementById('modal-cancel-btn');
const modalBackdrop  = editModal.querySelector('.modal__backdrop');

let tasks = Store.get('tasks', []);
let editId = null;

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const esc = (s) => s
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;').replace(/'/g,'&#039;');

function saveTasks() { Store.set('tasks', tasks); }

function sorted() {
  const mode = sortSelect.value;
  const c = [...tasks];
  if (mode === 'az')   c.sort((a,b) => a.text.localeCompare(b.text));
  if (mode === 'za')   c.sort((a,b) => b.text.localeCompare(a.text));
  if (mode === 'done') c.sort((a,b) => Number(a.done) - Number(b.done));
  return c;
}

function renderTasks() {
  todoList.innerHTML = '';
  const list = sorted();

  todoEmpty.style.display = list.length === 0 ? 'flex' : 'none';

  list.forEach((task) => {
    const li = document.createElement('li');
    li.className = `todo__item${task.done ? ' todo__item--done' : ''}`;
    li.dataset.id = task.id;

    li.innerHTML = `
      <input type="checkbox" class="todo__checkbox" ${task.done ? 'checked' : ''} aria-label="Mark done" />
      <span class="todo__item-text">${esc(task.text)}</span>
      <div class="todo__item-actions">
        <button class="action-btn" aria-label="Edit" title="Edit">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button class="action-btn action-btn--danger" aria-label="Delete" title="Delete">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/>
            <path d="M10,11v6"/><path d="M14,11v6"/>
            <path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6"/>
          </svg>
        </button>
      </div>
    `;

    li.querySelector('.todo__checkbox').addEventListener('change', () => {
      tasks = tasks.map(t => t.id === task.id ? { ...t, done: !t.done } : t);
      saveTasks(); renderTasks();
    });
    li.querySelector('.action-btn').addEventListener('click', () => openModal(task.id));
    li.querySelector('.action-btn--danger').addEventListener('click', () => {
      tasks = tasks.filter(t => t.id !== task.id);
      saveTasks(); renderTasks();
    });

    todoList.appendChild(li);
  });
}

/* Add task */
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  // Challenge: prevent duplicates (case-insensitive)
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

/* Sort */
sortSelect.addEventListener('change', renderTasks);

/* Edit modal */
function openModal(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editId = id;
  editInput.value = t.text;
  editModal.classList.remove('hidden');
  editInput.focus();
  editInput.select();
}

function closeModal() { editModal.classList.add('hidden'); editId = null; }

modalSaveBtn.addEventListener('click', () => {
  const text = editInput.value.trim();
  if (!text) return;

  // Prevent duplicate on edit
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
editInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter')  modalSaveBtn.click();
  if (e.key === 'Escape') closeModal();
});

renderTasks();

/* ─────────────────────────────────────────────
   QUICK LINKS
───────────────────────────────────────────── */
const addLinkBtn    = document.getElementById('add-link-btn');
const linkEditor    = document.getElementById('link-editor');
const linkNameInput = document.getElementById('link-name-input');
const linkUrlInput  = document.getElementById('link-url-input');
const saveLinkBtn   = document.getElementById('save-link-btn');
const cancelLinkBtn = document.getElementById('cancel-link-btn');
const linksContainer = document.getElementById('links-container');
const linksEmpty    = document.getElementById('links-empty');

let links = Store.get('links', []);
const saveLinks = () => Store.set('links', links);

function renderLinks() {
  linksContainer.innerHTML = '';
  linksEmpty.style.display = links.length === 0 ? 'flex' : 'none';

  links.forEach((link, i) => {
    const domain = (() => { try { return new URL(link.url).hostname; } catch { return ''; } })();
    const a = document.createElement('a');
    a.href   = link.url;
    a.target = '_blank';
    a.rel    = 'noopener noreferrer';
    a.className = 'link-chip';

    a.innerHTML = `
      <img src="https://www.google.com/s2/favicons?domain=${domain}&sz=16"
           width="14" height="14" alt="" style="border-radius:2px;flex-shrink:0"
           onerror="this.style.display='none'" />
      ${esc(link.name)}
      <button class="link-chip__delete" aria-label="Remove link" data-i="${i}">✕</button>
    `;

    a.querySelector('.link-chip__delete').addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      links.splice(i, 1);
      saveLinks(); renderLinks();
    });

    linksContainer.appendChild(a);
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

linkNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') linkUrlInput.focus(); });
linkUrlInput.addEventListener('keydown',  (e) => { if (e.key === 'Enter') saveLinkBtn.click();  });

renderLinks();
