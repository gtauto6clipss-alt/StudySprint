const clock = document.querySelector('#clock');
const progress = document.querySelector('#progress');
const circumference = 2 * Math.PI * 116;
progress.style.strokeDasharray = circumference;
let totalSeconds = 25 * 60;
let remaining = totalSeconds;
let interval = null;
let running = false;
const startButton = document.querySelector('#start');
const status = document.querySelector('#status');

function renderTimer() {
  const mins = Math.floor(remaining / 60).toString().padStart(2, '0');
  const secs = (remaining % 60).toString().padStart(2, '0');
  clock.textContent = `${mins}:${secs}`;
  progress.style.strokeDashoffset = circumference * (1 - remaining / totalSeconds);
}
function stopTimer() {
  clearInterval(interval);
  interval = null;
  running = false;
  startButton.innerHTML = 'Start focusing <span aria-hidden="true">→</span>';
  status.textContent = 'READY WHEN YOU ARE';
  document.querySelector('#clock-caption').textContent = 'READY TO BEGIN';
}
startButton.addEventListener('click', () => {
  if (running) { stopTimer(); return; }
  running = true;
  startButton.innerHTML = 'Pause session <span aria-hidden="true">Ⅱ</span>';
  status.textContent = 'YOU’RE IN THE FLOW';
  document.querySelector('#clock-caption').textContent = 'ONE THING AT A TIME';
  interval = setInterval(() => {
    remaining -= 1;
    renderTimer();
    if (remaining <= 0) {
      stopTimer();
      remaining = 0;
      renderTimer();
      status.textContent = 'SESSION COMPLETE';
      document.querySelector('#clock-caption').textContent = 'WELL DONE';
    }
  }, 1000);
});
document.querySelector('#reset').addEventListener('click', () => { stopTimer(); remaining = totalSeconds; renderTimer(); });
document.querySelectorAll('.mode').forEach(button => button.addEventListener('click', () => {
  stopTimer();
  document.querySelectorAll('.mode').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  totalSeconds = Number(button.dataset.minutes) * 60;
  remaining = totalSeconds;
  document.querySelector('#mode-title').textContent = button.dataset.name;
  document.querySelector('#clock-caption').textContent = button.dataset.name === 'Focus time' ? 'READY TO BEGIN' : 'A MOMENT TO RESET';
  renderTimer();
}));

const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const list = document.querySelector('#task-list');
const empty = document.querySelector('#empty');
const count = document.querySelector('#task-count');
let tasks = JSON.parse(localStorage.getItem('studysprint-tasks') || '[]');
function saveTasks() {
  localStorage.setItem('studysprint-tasks', JSON.stringify(tasks));
  list.replaceChildren();
  tasks.forEach((task, index) => {
    const item = document.createElement('li');
    item.className = `task-item${task.done ? ' done' : ''}`;
    const check = document.createElement('input');
    check.type = 'checkbox'; check.checked = task.done; check.setAttribute('aria-label', `Mark ${task.text} complete`);
    check.addEventListener('change', () => { tasks[index].done = check.checked; saveTasks(); });
    const label = document.createElement('span'); label.textContent = task.text;
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', `Remove ${task.text}`);
    remove.addEventListener('click', () => { tasks.splice(index, 1); saveTasks(); });
    item.append(check, label, remove); list.append(item);
  });
  empty.hidden = tasks.length > 0;
  count.textContent = `${tasks.filter(task => task.done).length} DONE`;
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ text, done: false }); input.value = ''; saveTasks(); input.focus();
});
renderTimer(); saveTasks();
