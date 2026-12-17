# Kanban Workspace - Smart Task Management

A responsive Kanban task management workspace developed as part of the SkillMe Web Development Internship.

## Project Overview

The project uses a three-column Kanban board to organize work:

- To Do
- In Progress
- Done

The current Week 3 implementation supports task creation, editing, moving, deletion, persistence, sample-task importing, live search, priority filtering, and keyboard-friendly interactions.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6)
- CSS Grid and Flexbox
- DOM Manipulation
- Web Storage API
- Fetch API
- JSONPlaceholder API

## Features

### Week 1

- Professional responsive dashboard layout
- Three Kanban columns
- Summary cards
- Desktop, tablet, and mobile styles

### Week 2

- Add tasks with a title and priority
- Move tasks between columns
- Edit task titles
- Delete tasks with confirmation
- Dynamic task counts
- Accessible task controls supporting keyboard and mouse interaction

### Week 3

- Save tasks with `localStorage`
- Restore tasks automatically after a page refresh
- Safely handle missing or invalid stored data
- Import five professional sample tasks from JSONPlaceholder
- Use the API's `completed` value to place imported tasks in To Do or Done
- Show an Importing state while sample tasks load
- Show a friendly message when import or storage operations fail
- Filter visible tasks live by title
- Filter tasks by priority
- Clear the entire board with confirmation
- Maintain task counts and empty-column states
- Migrate older saved sample-task names to the latest professional names

## Project Structure

```text
Kanban-Workspace/
├── week 2/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── week 3/
    ├── index.html
    ├── style.css
    ├── script.js
    └── README.md
```

## How to Run the Project

1. Clone or download this repository.
2. Open the repository in Visual Studio Code.
3. Open the `week 3` folder.
4. Launch `index.html` using the Live Server extension.
5. Test the application in your browser.
6. Add a task title and select a priority.
7. Use Edit, Move, or Delete to manage the task.
8. Enter text in Search tasks to filter by title.
9. Select a priority to filter the board.
10. Use Import Sample Tasks to load five starter tasks.
11. Refresh the page to verify local task persistence.

## localStorage

The application stores tasks under the key:

```text
kanbanWorkspaceTasks
```

Changes are saved as a JSON string. A missing, malformed, or invalid saved value is handled safely and does not prevent the board from loading.

## API Import

The import function fetches five starter items from:

```text
https://jsonplaceholder.typicode.com/todos?_limit=5
```

Imported cards use the project's professional sample names and priorities. The API `completed` field determines their starting column:

- `completed: true` - Done
- `completed: false` - To Do

## Internship Details

- Organization: SkillMe
- Domain: Web Development
- Project: Kanban Workspace - Smart Task Management
- Week 1: Kanban Board Layout with HTML and CSS
- Week 2: Add, Move, and Delete Tasks with JavaScript
- Week 3: Persistence, API Import, Search, and Filtering

## Author

Lithika L G

SkillMe - 2026
