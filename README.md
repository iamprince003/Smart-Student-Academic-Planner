# Smart Academic Planner

A web app that helps students organise assignments, exams, projects and revision, and decide what to study next. Built with plain HTML, CSS and JavaScript.

## Features

- Add work with a title, subject, type, due date, hours needed and priority
- Suggests the next task to study (earliest due date, then highest priority)
- Estimates how many hours to study today
- Shows the number of pending items due on each of the next 7 days
- Tracks progress by hours completed
- Filters tasks by Pending, Done or All
- Marks overdue tasks
- Saves tasks in the browser using `localStorage`

## Project structure

```
planner/
├── index.html   # Page layout
├── style.css    # Styling
├── script.js    # App logic
└── README.md
```

## How to run

1. Download or clone the project.
2. Open `index.html` in any modern browser.

No installation or server is needed.

## How to use

1. Fill in the **Add work** form and click **Add to plan**.
2. Check the **Study next** box for today's suggestion.
3. Tick a task when you finish it, or click **Delete** to remove it.

## Limitations

- Tasks stay in one browser on one device.
- There is no login, sync or reminder notification.
- Existing tasks cannot be edited; delete and add them again.

## Future improvements Plan

- Edit tasks
- Deadline reminders
- Study timer
- Export and import of tasks
