/* ================================================================
   TODO ITEM CARD — app.js  (Stage 1)

   Fixes in this version:
   - applyStatus() now fully drives ALL Done visuals in one place
   - initCheckbox / initStatusControl only read values, never set state
     directly — everything funnels through applyStatus()
   - updateTimeRemaining() always reads state.status fresh
   - initExpandCollapse() called last so DOM is fully set up first
   ================================================================ */

'use strict';

/* ── Task state ─────────────────────────────────────────────── */
const state = {
  title      : 'Redesign onboarding flow for mobile users',
  description: 'Update the mobile onboarding screens to improve conversion rate and reduce drop-off. Reduce friction in steps 2 and 3 by shortening form fields and removing unnecessary copy. Add clear progress indicators throughout the flow so users always know where they are and how many steps remain. Run an A/B test on the revised version against the current baseline and measure completion rate.',
  priority   : 'High',
  status     : 'In Progress',
  dueDate    : new Date('2026-04-30T18:00:00Z'),
};

let savedState    = null;
let timerInterval = null;

const COLLAPSE_THRESHOLD = 120;

/* ── DOM refs ───────────────────────────────────────────────── */
const card            = document.getElementById('todo-card');
const viewMode        = document.getElementById('view-mode');
const editMode        = document.getElementById('edit-mode');

const titleEl         = document.getElementById('todo-title');
const descriptionEl   = document.getElementById('todo-description');
const priorityBadge   = document.getElementById('todo-priority');
const statusBadge     = document.getElementById('todo-status');
const statusControl   = document.getElementById('status-control');
const checkbox        = document.getElementById('complete-toggle');
const timeRemainingEl = document.getElementById('time-remaining');
const dueDateEl       = document.getElementById('todo-due-date');
const overdueEl       = document.getElementById('overdue-indicator');

const collapsible     = document.getElementById('collapsible-section');
const expandToggle    = document.getElementById('expand-toggle');
const expandLabel     = expandToggle.querySelector('.expand-label');

const editBtn         = document.getElementById('edit-btn');
const deleteBtn       = document.getElementById('delete-btn');
const editForm        = document.getElementById('edit-form');
const cancelBtn       = document.getElementById('cancel-btn');

const editTitleInput      = document.getElementById('edit-title');
const editDescInput       = document.getElementById('edit-description');
const editPrioritySelect  = document.getElementById('edit-priority');
const editDueDateInput    = document.getElementById('edit-due-date');

/* ── Helpers ────────────────────────────────────────────────── */
function fmtDate(d) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function toLocalDT(d) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/* ── Time remaining ─────────────────────────────────────────── */
function calcTimeRemaining(due) {
  const diff = due - Date.now();
  const abs  = Math.abs(diff);
  const m    = Math.floor(abs / 60_000);
  const h    = Math.floor(abs / 3_600_000);
  const d    = Math.floor(abs / 86_400_000);

  if (abs < 60_000)  return { text: 'Due now!',                                cls: 'due-soon', overdue: false };
  if (diff < 0) {
    if (m < 60)      return { text: `Overdue by ${m} minute${m===1?'':'s'}`,   cls: 'overdue',  overdue: true  };
    if (h < 24)      return { text: `Overdue by ${h} hour${h===1?'':'s'}`,     cls: 'overdue',  overdue: true  };
    return                   { text: `Overdue by ${d} day${d===1?'':'s'}`,     cls: 'overdue',  overdue: true  };
  }
  if (m < 60)        return { text: `Due in ${m} minute${m===1?'':'s'}`,       cls: 'due-soon', overdue: false };
  if (h < 24)        return { text: `Due in ${h} hour${h===1?'':'s'}`,         cls: 'due-soon', overdue: false };
  if (d === 1)       return { text: 'Due tomorrow',                            cls: 'due-soon', overdue: false };
  return                     { text: `Due in ${d} days`,                       cls: 'on-track', overdue: false };
}

function updateTimeRemaining() {
  /* When Done: freeze at "Completed", hide overdue indicator */
  if (state.status === 'Done') {
    timeRemainingEl.textContent = 'Completed';
    timeRemainingEl.className   = 'meta-value meta-countdown completed';
    timeRemainingEl.setAttribute('datetime', state.dueDate.toISOString());
    overdueEl.hidden = true;
    card.classList.remove('is-overdue');
    return;
  }

  const { text, cls, overdue } = calcTimeRemaining(state.dueDate);
  timeRemainingEl.textContent  = text;
  timeRemainingEl.className    = `meta-value meta-countdown ${cls}`;
  timeRemainingEl.setAttribute('datetime', state.dueDate.toISOString());
  overdueEl.hidden             = !overdue;
  card.classList.toggle('is-overdue', overdue);
}

function startTimer() {
  clearInterval(timerInterval);
  updateTimeRemaining();
  timerInterval = setInterval(updateTimeRemaining, 30_000);
}

/* ── Priority ───────────────────────────────────────────────── */
function applyPriority(priority) {
  state.priority = priority;

  card.classList.remove('priority-high', 'priority-medium', 'priority-low');
  card.classList.add(`priority-${priority.toLowerCase()}`);

  priorityBadge.classList.remove('p-high', 'p-medium', 'p-low');
  priorityBadge.classList.add(`p-${priority.toLowerCase()}`);
  priorityBadge.textContent = priority;
  priorityBadge.setAttribute('aria-label', `Priority: ${priority}`);
}

/* ── Status — single source of truth for all Done visuals ───── */
function applyStatus(status) {
  state.status = status;

  /* 1. Status badge text + colour */
  statusBadge.textContent = status;
  statusBadge.setAttribute('aria-label', `Status: ${status}`);
  statusBadge.classList.remove('s-pending', 's-in-progress', 's-done');
  statusBadge.classList.add(
    status === 'Done'        ? 's-done'
    : status === 'In Progress' ? 's-in-progress'
    : 's-pending'
  );

  /* 2. Status dropdown */
  statusControl.value = status;

  /* 3. Checkbox (programmatic set — does NOT fire 'change' event) */
  checkbox.checked = (status === 'Done');

  /* 4. Card done state: strike-through title + muted colours */
  card.classList.toggle('is-done', status === 'Done');

  /* 5. Time remaining (stops + shows "Completed" when Done) */
  updateTimeRemaining();
}

/* ── Expand / collapse ──────────────────────────────────────── */
function initExpandCollapse() {
  const long = state.description.length > COLLAPSE_THRESHOLD;

  if (!long) {
    expandToggle.hidden = true;
    collapsible.classList.add('is-expanded');
    return;
  }

  collapsible.classList.add('is-collapsed');
  expandToggle.hidden = false;
  expandToggle.setAttribute('aria-expanded', 'false');
  expandLabel.textContent = 'Show more';

  expandToggle.addEventListener('click', () => {
    const expanded = expandToggle.getAttribute('aria-expanded') === 'true';
    if (expanded) {
      collapsible.classList.replace('is-expanded', 'is-collapsed');
      expandToggle.setAttribute('aria-expanded', 'false');
      expandLabel.textContent = 'Show more';
    } else {
      collapsible.classList.replace('is-collapsed', 'is-expanded');
      expandToggle.setAttribute('aria-expanded', 'true');
      expandLabel.textContent = 'Show less';
    }
  });
}

/* ── Edit mode ──────────────────────────────────────────────── */
function openEditMode() {
  savedState = { ...state, dueDate: new Date(state.dueDate) };

  editTitleInput.value     = state.title;
  editDescInput.value      = state.description;
  editPrioritySelect.value = state.priority;
  editDueDateInput.value   = toLocalDT(state.dueDate);

  viewMode.hidden = true;
  editMode.hidden = false;
  editTitleInput.focus();
}

function closeEditMode(save) {
  if (save) {
    const newTitle = editTitleInput.value.trim();
    const newDesc  = editDescInput.value.trim();
    const newPri   = editPrioritySelect.value;
    const newDate  = editDueDateInput.value ? new Date(editDueDateInput.value) : state.dueDate;

    if (newTitle) state.title = newTitle;
    if (newDesc)  state.description = newDesc;
    state.dueDate = newDate;

    /* Update visible card content */
    titleEl.textContent   = state.title;
    descriptionEl.textContent = state.description;
    dueDateEl.textContent = `Due ${fmtDate(state.dueDate)}`;
    dueDateEl.setAttribute('datetime', state.dueDate.toISOString());

    applyPriority(newPri);
    startTimer();

    /* Re-evaluate collapse */
    const long = state.description.length > COLLAPSE_THRESHOLD;
    expandToggle.hidden = !long;
    if (long) {
      collapsible.classList.remove('is-expanded');
      collapsible.classList.add('is-collapsed');
      expandToggle.setAttribute('aria-expanded', 'false');
      expandLabel.textContent = 'Show more';
    } else {
      collapsible.classList.remove('is-collapsed');
      collapsible.classList.add('is-expanded');
    }
  } else {
    /* Cancel — restore snapshot */
    if (savedState) {
      state.title       = savedState.title;
      state.description = savedState.description;
      state.priority    = savedState.priority;
      state.dueDate     = savedState.dueDate;
    }
  }

  editMode.hidden = true;
  viewMode.hidden = false;
  editBtn.focus();
}

/* ── Event listeners ────────────────────────────────────────── */
function initCheckbox() {
  checkbox.addEventListener('change', function () {
    applyStatus(this.checked ? 'Done' : 'Pending');
  });
}

function initStatusControl() {
  statusControl.addEventListener('change', function () {
    applyStatus(this.value);
  });
}

function initButtons() {
  editBtn.addEventListener('click', openEditMode);

  deleteBtn.addEventListener('click', () => {
    alert('Delete clicked');
  });

  editForm.addEventListener('submit', e => {
    e.preventDefault();
    closeEditMode(true);
  });

  cancelBtn.addEventListener('click', () => closeEditMode(false));
}

/* ── Boot ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  applyPriority(state.priority);   /* priority indicator + badge */
  applyStatus(state.status);       /* status badge + dropdown + checkbox + timer */
  startTimer();                    /* time remaining */
  initExpandCollapse();            /* collapse long description */
  initCheckbox();                  /* wire up checkbox AFTER applyStatus */
  initStatusControl();             /* wire up dropdown AFTER applyStatus */
  initButtons();                   /* edit / delete / save / cancel */
});