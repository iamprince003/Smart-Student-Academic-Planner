# Smart Student Academic Planner

A web-based planner that helps college students manage assignments, exams, deadlines and study time in one place. Built with plain HTML, CSS and JavaScript. Data is saved in the browser with LocalStorage, so no server or account is needed.

## Features
- Dashboard with total, completed, pending and overdue tasks, overall progress and upcoming deadlines
- Tasks: add, edit, delete, complete, set subject, deadline and priority, filter by status, priority and subject
- Subjects: add, rename, delete, and see progress for each
- Monthly calendar showing deadlines, with today highlighted
- Progress charts (completed vs pending, progress by subject)
- Study timer: 25 minute focus, 5 minute break, start, pause, reset

## Run it
1. Download or clone this folder.
2. Open `index.html` in your browser, or right-click it in VS Code and choose "Open with Live Server" if you have that extension.

## Project structure
| File | Purpose |
|------|---------|
| `index.html` | Page structure |
| `style.css` | Design (colours are variables at the top) |
| `script.js` | All behaviour and LocalStorage |

## Screenshots
Add your own screenshots to a `screenshots/` folder, then reference them here:

```
![Dashboard](screenshots/dashboard.png)
![Tasks](screenshots/tasks.png)
![Calendar](screenshots/calendar.png)
```

## Tech
HTML5, CSS3, vanilla JavaScript, LocalStorage. No frameworks or backend.

## Ideas for later
Task notes, dark/light toggle, export data as a file, exam countdowns.
