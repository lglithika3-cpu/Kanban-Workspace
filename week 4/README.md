# TaskFlow - Kanban Workspace

TaskFlow is a responsive Kanban task-management application created for Week 4 of the SkillMe Web Development Internship.

## Live Project

- GitHub repository: https://github.com/lglithika3-cpu/Kanban-Workspace
- Expected GitHub Pages URL: https://lglithika3-cpu.github.io/Kanban-Workspace/week%204/

Enable GitHub Pages from **Repository Settings > Pages**, using the `main` branch and `/ (root)` folder.

## Week 4 Features

- Drag tasks between To Do, In Progress, and Done columns
- Highlight the destination column while dragging
- Persist task positions and changes with `localStorage`
- Move tasks with keyboard-friendly move buttons
- Add, edit, and delete tasks
- Search tasks by title
- Filter tasks by priority
- Import six starter tasks from JSONPlaceholder
- Use a built-in task pool if the API is unavailable
- Display task counts and overall completion progress
- Use a responsive three-column, stacked-mobile layout
- Provide visible focus states and live status announcements
- Use Nunito Sans for consistent professional typography

## Screenshots

The project should be documented with desktop and mobile screenshots or a short demo GIF:

```text
week 4/
├── screenshot-desktop.png
└── screenshot-mobile.png
```

## Project Structure

```text
week 4/
├── index.html
├── style.css
├── script.js
├── README.md
├── screenshot-desktop.png
└── screenshot-mobile.png
```

## Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/lglithika3-cpu/Kanban-Workspace.git
   ```
2. Open the repository in VS Code.
3. Open `week 4/index.html`.
4. Run the page using the **Live Server** extension.
5. Add tasks, drag cards between columns, or use the move buttons.
6. Refresh the browser to confirm task persistence.

## Starter Task Import

The Import 6 Tasks button requests starter data from:

```text
https://jsonplaceholder.typicode.com/todos?_limit=100
```

When the API is available, imported cards use the API task titles and `completed` status. Priorities are assigned by the application. If the API is unavailable, the application uses a built-in pool of realistic professional tasks. Importing avoids duplicate titles and reports the actual imported status counts.

## Persistence

Tasks are stored in browser `localStorage` under:

```text
kanbanWorkspaceTasks
```

Invalid or missing stored data is handled safely.

## Responsive and Accessible Layout

- Desktop: three-column Kanban board
- Tablet: three columns with compact spacing
- Mobile: columns stack vertically below 700px
- Small mobile: profile text is hidden below 700px to prevent horizontal overflow
- All controls support keyboard focus
- Dragging has a visible target highlight
- Status changes are announced for assistive technology
- Reduced-motion preferences are respected

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage API
- Fetch API
- JSONPlaceholder
- Nunito Sans

## Week 4 Submission Checklist

- [x] HTML Drag and Drop API implemented
- [x] Drop targets prevent default behavior
- [x] Dragged task status is saved
- [x] Drag target highlighting is visible
- [x] Move buttons remain available for keyboard users
- [x] Responsive layout tested at mobile, tablet, and desktop widths
- [x] README setup instructions included
- [ ] Screenshots or demo GIF added
- [ ] GitHub Pages deployment verified
- [ ] LinkedIn demo post submitted

## Author

Lithika L G

SkillMe Web Development Internship - 2026
