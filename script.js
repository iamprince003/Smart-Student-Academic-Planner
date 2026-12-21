let tasks = [];
let filter = "pending";

try {
  tasks = JSON.parse(localStorage.getItem("tasks")) || [];
} catch (error) {
  tasks = [];
}

function get(id) {
  return document.getElementById(id);
}

function save() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (error) {
    console.log("Could not save");
  }
}

function formatDate(date) {
  let month = String(date.getMonth() + 1).padStart(2, "0");
  let day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function daysLeft(due) {
  let today = formatDate(new Date());
  return (new Date(due) - new Date(today)) / (1000 * 60 * 60 * 24);
}

function dueText(due) {
  let days = daysLeft(due);
  if (days < 0) return "Overdue";
  if (days == 0) return "Due today";
  if (days == 1) return "Due tomorrow";
  return "Due in " + days + " days";
}

function showTasks() {
  tasks.sort(function (a, b) {
    return a.due.localeCompare(b.due) || b.priority - a.priority;
  });

  let list = get("list");
  list.innerHTML = "";
  let next = null;
  let doneCount = 0;
  let totalHours = 0;
  let doneHours = 0;

  for (let i = 0; i < tasks.length; i++) {
    let task = tasks[i];
    totalHours += task.hours;

    if (task.done) {
      doneCount++;
      doneHours += task.hours;
    } else if (next == null) {
      next = task;
    }

    if (filter == "pending" && task.done) continue;
    if (filter == "done" && !task.done) continue;
    addToList(task, i);
  }

  if (list.innerHTML == "") list.textContent = "No items here.";

  if (next) {
    let days = Math.max(daysLeft(next.due), 1);
    let hours = Math.ceil((next.hours / days) * 2) / 2;
    get("focusTitle").textContent = "Study next: " + next.title;
    get("focusInfo").textContent =
      next.subject + ". " + dueText(next.due) + ". Study about " + hours + " hour(s) today.";
  } else {
    get("focusTitle").textContent = "Nothing pending";
    get("focusInfo").textContent = "Add an assignment or exam to begin.";
  }

  get("progress").value = totalHours ? (doneHours / totalHours) * 100 : 0;
  get("stats").textContent =
    doneCount + " of " + tasks.length + " done, " + (totalHours - doneHours) + " hour(s) left";

  showWeek();
}

function addToList(task, index) {
  let li = document.createElement("li");
  if (task.done) li.className = "done";
  else if (daysLeft(task.due) < 0) li.className = "overdue";

  li.innerHTML =
    '<input type="checkbox"><div><strong></strong><small></small></div><button>Delete</button>';

  li.querySelector("strong").textContent = task.title;
  let status = task.done ? "Completed" : dueText(task.due);
  li.querySelector("small").textContent =
    task.subject + ", " + task.type + ", " + task.hours + "h. " + status;

  let checkbox = li.querySelector("input");
  checkbox.checked = task.done;
  checkbox.onchange = function () {
    task.done = checkbox.checked;
    save();
    showTasks();
  };

  li.querySelector("button").onclick = function () {
    tasks.splice(index, 1);
    save();
    showTasks();
  };

  get("list").appendChild(li);
}

function showWeek() {
  get("week").innerHTML = "";

  for (let i = 0; i < 7; i++) {
    let date = new Date();
    date.setDate(date.getDate() + i);

    let count = 0;
    for (let task of tasks) {
      if (!task.done && task.due == formatDate(date)) count++;
    }

    let li = document.createElement("li");
    let day = date.toLocaleDateString("en-IN", { weekday: "short" });
    li.innerHTML = day + "<strong>" + count + "</strong>";
    if (count > 0) li.className = "busy";
    get("week").appendChild(li);
  }
}

get("taskForm").onsubmit = function (event) {
  event.preventDefault();

  tasks.push({
    title: get("title").value,
    subject: get("subject").value,
    type: get("type").value,
    due: get("due").value,
    hours: Number(get("hours").value),
    priority: Number(get("priority").value),
    done: false
  });

  save();
  get("taskForm").reset();
  showTasks();
};

let buttons = document.querySelectorAll(".filters button");
for (let button of buttons) {
  button.onclick = function () {
    for (let other of buttons) other.className = "";
    button.className = "active";
    filter = button.dataset.filter;
    showTasks();
  };
}

get("today").textContent = new Date().toDateString();
get("due").min = formatDate(new Date());
showTasks();
