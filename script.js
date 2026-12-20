let tasks = JSON.parse(localStorage.getItem("planner_tasks")) || [];
let subjects = JSON.parse(localStorage.getItem("planner_subjects")) || [];

function saveData() {
  localStorage.setItem("planner_tasks", JSON.stringify(tasks));
  localStorage.setItem("planner_subjects", JSON.stringify(subjects));
}

const $ = (id) => document.getElementById(id);

function toDateString(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + m + "-" + d;
}
const todayString = toDateString(new Date());

function subjectName(id) {
  const found = subjects.find((s) => s.id === id);
  return found ? found.name : "No subject";
}

function clean(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showPage(pageId) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  $(pageId).classList.add("active");
  document.querySelector('[data-page="' + pageId + '"]').classList.add("active");
  $("pageTitle").textContent = document.querySelector('[data-page="' + pageId + '"]').textContent;
  $("sidebar").classList.remove("open");
  renderAll();
}
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => showPage(btn.dataset.page));
});
$("menuBtn").addEventListener("click", () => $("sidebar").classList.toggle("open"));

function percentDone(list) {
  if (list.length === 0) return 0;
  const done = list.filter((t) => t.done).length;
  return Math.round((done / list.length) * 100); 
}

function renderDashboard() {
  $("todayDate").textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  const done = tasks.filter((t) => t.done).length;
  const overdue = tasks.filter((t) => !t.done && t.deadline < todayString).length;
  $("statTotal").textContent = tasks.length;
  $("statDone").textContent = done;
  $("statPending").textContent = tasks.length - done;
  $("statOverdue").textContent = overdue;

  const percent = percentDone(tasks);
  $("dashBar").style.width = percent + "%";
  $("dashPercent").textContent = percent + "% complete";

  const upcoming = tasks
    .filter((t) => !t.done && t.deadline >= todayString)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 5);
  $("upcomingList").innerHTML = upcoming.length
    ? upcoming.map((t) =>
        `<li><div class="task-info"><div class="task-title">${clean(t.title)}</div>
        <div class="task-meta">${clean(subjectName(t.subjectId))} · ${t.deadline}</div></div>
        <span class="tag ${t.priority}">${t.priority}</span></li>`).join("")
    : '<li class="muted">Nothing due soon. Add a task to get started.</li>';
}

let editingTaskId = null; 

function fillSubjectDropdowns() {
  const options = subjects.map((s) => `<option value="${s.id}">${clean(s.name)}</option>`).join("");
  $("taskSubject").innerHTML = options;
  const current = $("filterSubject").value || "all";
  $("filterSubject").innerHTML = '<option value="all">All subjects</option>' + options;
  $("filterSubject").value = subjects.some((s) => s.id === current) ? current : "all";
}

function renderTasks() {
  fillSubjectDropdowns();
  const status = $("filterStatus").value;
  const priority = $("filterPriority").value;
  const subject = $("filterSubject").value;
  const shown = tasks
    .filter((t) => status === "all" || (status === "done" ? t.done : !t.done))
    .filter((t) => priority === "all" || t.priority === priority)
    .filter((t) => subject === "all" || t.subjectId === subject)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  if (shown.length === 0) {
    $("taskList").innerHTML = '<div class="empty">' +
      (tasks.length === 0 ? "No tasks yet. Add your first assignment." : "No tasks match these filters.") + "</div>";
    return;
  }
  $("taskList").innerHTML = shown.map((t) => {
    const late = !t.done && t.deadline < todayString;
    return `<li class="${t.done ? "done" : ""}">
      <input type="checkbox" ${t.done ? "checked" : ""} data-toggle="${t.id}" aria-label="Mark complete">
      <div class="task-info">
        <div class="task-title">${clean(t.title)}</div>
        <div class="task-meta ${late ? "late" : ""}">${clean(subjectName(t.subjectId))} · Due ${t.deadline}${late ? " (overdue)" : ""}</div>
      </div>
      <span class="tag ${t.priority}">${t.priority}</span>
      <button class="btn small" data-edit="${t.id}">Edit</button>
      <button class="btn small danger" data-delete="${t.id}">Delete</button>
    </li>`;
  }).join("");
}

$("taskList").addEventListener("click", (e) => {
  const toggleId = e.target.dataset.toggle;
  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;
  if (toggleId) {
    const task = tasks.find((t) => t.id === toggleId);
    task.done = !task.done;
    saveData(); renderAll();
  }
  if (editId) openTaskDialog(editId);
  if (deleteId && confirm("Delete this task?")) {
    tasks = tasks.filter((t) => t.id !== deleteId);
    saveData(); renderAll();
  }
});
["filterStatus", "filterPriority", "filterSubject"].forEach((id) => $(id).addEventListener("change", renderTasks));

function openTaskDialog(taskId) {
  $("taskError").textContent = "";
  fillSubjectDropdowns();
  editingTaskId = taskId || null;
  if (editingTaskId) {
    const t = tasks.find((x) => x.id === taskId);
    $("dialogTitle").textContent = "Edit task";
    $("taskTitle").value = t.title;
    $("taskSubject").value = t.subjectId;
    $("taskDeadline").value = t.deadline;
    $("taskPriority").value = t.priority;
  } else {
    $("dialogTitle").textContent = "Add task";
    $("taskForm").reset();
  }
  $("taskDialog").showModal();
}
$("addTaskBtn").addEventListener("click", () => {
  if (subjects.length === 0) {
    alert("Add a subject first, then you can create tasks for it.");
    showPage("subjects");
    return;
  }
  openTaskDialog();
});
$("taskCancel").addEventListener("click", () => $("taskDialog").close());

$("taskForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = $("taskTitle").value.trim();
  const deadline = $("taskDeadline").value;
  if (!title) { $("taskError").textContent = "Enter a task title."; return; }
  if (!deadline) { $("taskError").textContent = "Pick a deadline."; return; }

  if (editingTaskId) {
    const t = tasks.find((x) => x.id === editingTaskId);
    t.title = title; t.subjectId = $("taskSubject").value;
    t.deadline = deadline; t.priority = $("taskPriority").value;
  } else {
    tasks.push({
      id: "t" + Date.now(), 
      title: title, subjectId: $("taskSubject").value,
      deadline: deadline, priority: $("taskPriority").value, done: false,
    });
  }
  saveData();
  $("taskDialog").close();
  renderAll();
});

let editingSubjectId = null;

function renderSubjects() {
  if (subjects.length === 0) {
    $("subjectList").innerHTML = '<div class="empty">No subjects yet. Add one above, like "Mathematics".</div>';
    return;
  }
  $("subjectList").innerHTML = subjects.map((s) => {
    const own = tasks.filter((t) => t.subjectId === s.id);
    const percent = percentDone(own);
    return `<div class="card"><h3>${clean(s.name)}</h3>
      <div class="bar"><div class="bar-fill" style="width:${percent}%"></div></div>
      <p class="muted">${own.filter((t) => t.done).length} of ${own.length} tasks done (${percent}%)</p>
      <div class="card-actions">
        <button class="btn small" data-edit="${s.id}">Edit</button>
        <button class="btn small danger" data-delete="${s.id}">Delete</button>
      </div></div>`;
  }).join("");
}

$("subjectForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("subjectName").value.trim();
  if (!name) { $("subjectError").textContent = "Enter a subject name."; return; }
  if (subjects.some((s) => s.name.toLowerCase() === name.toLowerCase() && s.id !== editingSubjectId)) {
    $("subjectError").textContent = "That subject already exists."; return;
  }
  $("subjectError").textContent = "";
  if (editingSubjectId) {
    subjects.find((s) => s.id === editingSubjectId).name = name;
  } else {
    subjects.push({ id: "s" + Date.now(), name: name });
  }
  stopEditingSubject();
  saveData(); renderAll();
});

function stopEditingSubject() {
  editingSubjectId = null;
  $("subjectName").value = "";
  $("subjectSubmit").textContent = "Add subject";
  $("subjectCancel").hidden = true;
}
$("subjectCancel").addEventListener("click", stopEditingSubject);

$("subjectList").addEventListener("click", (e) => {
  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;
  if (editId) {
    editingSubjectId = editId;
    $("subjectName").value = subjectName(editId);
    $("subjectSubmit").textContent = "Save subject";
    $("subjectCancel").hidden = false;
    $("subjectName").focus();
  }
  if (deleteId) {
    const count = tasks.filter((t) => t.subjectId === deleteId).length;
    if (confirm("Delete this subject" + (count ? " and its " + count + " task(s)?" : "?"))) {
      subjects = subjects.filter((s) => s.id !== deleteId);
      tasks = tasks.filter((t) => t.subjectId !== deleteId); 
      saveData(); renderAll();
    }
  }
});

let viewDate = new Date();
let selectedDay = todayString;

function renderCalendar() {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth(); // 0 = January
  $("monthLabel").textContent = viewDate.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let html = '<span class="cal-cell blank"></span>'.repeat(firstWeekday);
  for (let day = 1; day <= daysInMonth; day++) {
    const dateString = toDateString(new Date(year, month, day));
    const due = tasks.filter((t) => t.deadline === dateString);
    const classes = "cal-cell" + (dateString === todayString ? " today" : "") + (dateString === selectedDay ? " selected" : "");
    html += `<button class="${classes}" data-day="${dateString}"><span>${day}</span>
      <span class="cal-dot">${due.length ? due.length + " due" : ""}</span></button>`;
  }
  $("calGrid").innerHTML = html;

  const dayTasks = tasks.filter((t) => t.deadline === selectedDay);
  $("dayTitle").textContent = "Due on " + selectedDay;
  $("dayTasks").innerHTML = dayTasks.length
    ? dayTasks.map((t) => `<li class="${t.done ? "done" : ""}"><div class="task-info"><div class="task-title">${clean(t.title)}</div>
        <div class="task-meta">${clean(subjectName(t.subjectId))}</div></div><span class="tag ${t.priority}">${t.priority}</span></li>`).join("")
    : '<li class="muted">No deadlines on this day.</li>';
}
$("calGrid").addEventListener("click", (e) => {
  const cell = e.target.closest("[data-day]");
  if (cell) { selectedDay = cell.dataset.day; renderCalendar(); }
});
$("prevMonth").addEventListener("click", () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1); renderCalendar(); });
$("nextMonth").addEventListener("click", () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1); renderCalendar(); });

function renderProgress() {
  const percent = percentDone(tasks);
  $("donut").style.background = tasks.length
    ? `conic-gradient(var(--purple) 0% ${percent}%, var(--line) ${percent}% 100%)` : "var(--line)";
  $("donutText").textContent = percent + "%";
  const done = tasks.filter((t) => t.done).length;
  $("donutLegend").textContent = tasks.length
    ? done + " completed, " + (tasks.length - done) + " pending" : "No tasks yet.";

  $("subjectBars").innerHTML = subjects.length
    ? subjects.map((s) => {
        const p = percentDone(tasks.filter((t) => t.subjectId === s.id));
        return `<div class="subject-row"><div><span>${clean(s.name)}</span><span>${p}%</span></div>
          <div class="bar"><div class="bar-fill" style="width:${p}%"></div></div></div>`;
      }).join("")
    : '<p class="muted">Add subjects to see progress for each one.</p>';
}

const STUDY_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
let timerMode = "study";
let secondsLeft = STUDY_SECONDS;
let timerId = null; 

function drawClock() {
  const m = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const s = String(secondsLeft % 60).padStart(2, "0");
  $("clock").textContent = m + ":" + s;
  document.title = timerId ? m + ":" + s + " · Planner" : "Smart Student Academic Planner";
}
function startTimer() {
  if (timerId) return; 
  $("timerMsg").textContent = timerMode === "study" ? "Focus time. You've got this." : "Break time. Step away from the screen.";
  timerId = setInterval(() => {
    secondsLeft--;
    drawClock();
    if (secondsLeft <= 0) {
      pauseTimer();
      $("timerMsg").textContent = timerMode === "study" ? "Session complete. Take a 5 minute break." : "Break over. Ready for another session?";
      alert(timerMode === "study" ? "Study session finished!" : "Break finished!");
    }
  }, 1000);
}
function pauseTimer() {
  clearInterval(timerId); timerId = null; drawClock();
  if (secondsLeft > 0) $("timerMsg").textContent = "Paused.";
}
function resetTimer() {
  pauseTimer();
  secondsLeft = timerMode === "study" ? STUDY_SECONDS : BREAK_SECONDS;
  $("timerMsg").textContent = "Ready when you are.";
  drawClock();
}
function setMode(mode) {
  timerMode = mode;
  $("modeStudy").classList.toggle("primary", mode === "study");
  $("modeBreak").classList.toggle("primary", mode === "break");
  resetTimer();
}
$("startBtn").addEventListener("click", startTimer);
$("pauseBtn").addEventListener("click", pauseTimer);
$("resetBtn").addEventListener("click", resetTimer);
$("modeStudy").addEventListener("click", () => setMode("study"));
$("modeBreak").addEventListener("click", () => setMode("break"));

// ---------- 9. START ----------
function renderAll() {
  renderDashboard(); renderTasks(); renderSubjects(); renderCalendar(); renderProgress();
}
renderAll();
drawClock();
