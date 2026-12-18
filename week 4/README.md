# TaskFlow - Kanban Workspace

A polished, responsive Kanban task board built as Week 4 of the SkillMe Web Development Internship.

## Live Demo

https://lglithika3-cpu.github.io/Kanban-Workspace/week%204/

## Features

- Three-column Kanban workflow: To Do, In Progress, and Done
- Add, edit, move, and delete tasks
- Native mouse drag-and-drop using the HTML Drag and Drop API
- Clear drop-zone highlighting while dragging
- Keyboard-friendly Move Back and Move Forward controls
- Task persistence with `localStorage`
- Live search and dynamic task counts
- Import six unique real-work tasks per click: five in To Do and one in Done
- Done-task completion progress bar
- Accessible labels, focus states, status announcements, and empty states
- Responsive layout for desktop, tablet, and phone screens
- Reduced-motion support

## Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/lglithika3-cpu/Kanban-Workspace.git
   cd Kanban-Workspace
   ```
2. Open `week 4/index.html` in a browser, or run it with VS Code Live Server.
3. Add tasks, drag cards between columns, or use the move buttons.
4. Refresh the page to confirm that saved changes persist.

## Week 4 Requirements Checklist

- Cards are draggable and store their task ID during drag operations
- Every column prevents default drag behavior and accepts drops
- Dropping a card updates its status and saves it to `localStorage`
- Target columns receive a visible highlight
- Mouse and keyboard movement are both supported
- The board stacks into a usable mobile layout
- The README includes the project features and live URL

## Project Structure

```text
week 4/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Web Storage API

## Author

Lithika L G

SkillMe Web Development Internship - 2026
