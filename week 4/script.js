const STORAGE_KEY = "kanbanWorkspaceTasks";

const defaultTasks = [];

let tasks = loadTasks();
let searchTerm = "";
let isImporting = false;

const statuses = ["todo", "doing", "done"];
const statusNames = {
    todo: "To Do",
    doing: "In Progress",
    done: "Done"
};

const columns = {
    todo: document.getElementById("todoList"),
    doing: document.getElementById("doingList"),
    done: document.getElementById("doneList")
};

const counts = {
    todo: document.getElementById("todoCount"),
    doing: document.getElementById("doingCount"),
    done: document.getElementById("doneCount")
};

const summaryCounts = {
    total: document.getElementById("summaryTotalCount"),
    todo: document.getElementById("summaryTodoCount"),
    doing: document.getElementById("summaryDoingCount"),
    done: document.getElementById("summaryDoneCount")
};

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const kanbanBoard = document.getElementById("kanbanBoard");
const totalTasks = document.getElementById("totalTasks");
const currentDate = document.getElementById("currentDate");
const taskAnnouncements = document.getElementById("taskAnnouncements");
const taskSearch = document.getElementById("taskSearch");
const importTasksButton = document.getElementById("importTasksButton");
const importMessage = document.getElementById("importMessage");

currentDate.textContent = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
}).format(new Date());

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (savedTasks === null) {
            return [...defaultTasks];
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(task =>
            task &&
            Number.isFinite(Number(task.id)) &&
            typeof task.title === "string" &&
            ["low", "medium", "high"].includes(task.priority) &&
            statuses.includes(task.status)
        );
    } catch (error) {
        console.error("Unable to load saved tasks:", error);
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return true;
    } catch (error) {
        console.error("Unable to save tasks:", error);
        taskAnnouncements.textContent =
            "Your changes could not be saved in this browser.";
        return false;
    }
}

function render() {
    Object.values(columns).forEach(column => column.replaceChildren());

    const taskCounts = {
        todo: 0,
        doing: 0,
        done: 0
    };

    const visibleTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchTerm)
    );

    visibleTasks.forEach(task => {
        const column = columns[task.status];

        if (!column) return;

        taskCounts[task.status]++;

        const card = document.createElement("article");
        card.className = "task-card";
        card.draggable = true;
        card.dataset.id = String(task.id);
        card.setAttribute("aria-roledescription", "draggable task card");

        const top = document.createElement("div");
        top.className = "task-card-top";

        const category = document.createElement("span");
        category.className = "task-category";
        category.textContent = "Workspace Task";

        const priority = document.createElement("span");
        priority.className = `priority priority-${task.priority}`;
        priority.textContent =
            task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

        top.append(category, priority);

        const title = document.createElement("h5");
        title.className = "task-title";
        title.textContent = task.title;
        title.dataset.id = task.id;
        title.title = "Double-click to edit this task";

        const hint = document.createElement("p");
        hint.className = "edit-hint";
        hint.textContent = "Double-click title to edit";

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const currentIndex = statuses.indexOf(task.status);

        if (currentIndex > 0) {
            const moveLeft = document.createElement("button");
            moveLeft.type = "button";
            moveLeft.className = "action-button move-button";
            moveLeft.textContent = "Move Back";
            moveLeft.setAttribute(
                "aria-label",
                `Move ${task.title} to ${statusNames[statuses[currentIndex - 1]]}`
            );
            moveLeft.dataset.action = "move-left";
            moveLeft.dataset.id = task.id;
            actions.appendChild(moveLeft);
        }

        if (currentIndex < statuses.length - 1) {
            const moveRight = document.createElement("button");
            moveRight.type = "button";
            moveRight.className = "action-button move-button";
            moveRight.textContent = "Move Forward";
            moveRight.setAttribute(
                "aria-label",
                `Move ${task.title} to ${statusNames[statuses[currentIndex + 1]]}`
            );
            moveRight.dataset.action = "move-right";
            moveRight.dataset.id = task.id;
            actions.appendChild(moveRight);
        }

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "action-button delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;

        actions.appendChild(deleteButton);
        card.append(top, title, hint, actions);
        column.appendChild(card);
    });

    statuses.forEach(status => {
        counts[status].textContent = taskCounts[status];
        counts[status].setAttribute(
            "aria-label",
            `${taskCounts[status]} ${taskCounts[status] === 1 ? "task" : "tasks"}`
        );

        if (taskCounts[status] === 0) {
            const emptyState = document.createElement("div");
            emptyState.className = "empty-state";

            const icon = document.createElement("span");
            icon.className = "empty-icon";
            icon.textContent = "◇";
            icon.setAttribute("aria-hidden", "true");

            const heading = document.createElement("strong");
            heading.textContent = searchTerm ? "No matching tasks" : "No tasks yet";

            const description = document.createElement("p");
            description.textContent = searchTerm
                ? "Try another search term."
                : "Your tasks will appear here.";

            emptyState.append(icon, heading, description);
            columns[status].appendChild(emptyState);
        }
    });

    totalTasks.textContent = `${tasks.length} Total Tasks`;
    summaryCounts.total.textContent = tasks.length;
    summaryCounts.todo.textContent = tasks.filter(task => task.status === "todo").length;
    summaryCounts.doing.textContent = tasks.filter(task => task.status === "doing").length;
    summaryCounts.done.textContent = tasks.filter(task => task.status === "done").length;

    const doneCount = tasks.filter(task => task.status === "done").length;
    const progress = tasks.length === 0
        ? 0
        : Math.round((doneCount / tasks.length) * 100);
    const progressValue = document.getElementById("progressValue");
    const progressFill = document.getElementById("progressFill");
    const progressTrack = progressFill.closest("[role='progressbar']");

    progressValue.textContent = `${progress}%`;
    progressFill.style.width = `${progress}%`;
    progressTrack.setAttribute("aria-valuenow", String(progress));
    progressTrack.setAttribute(
        "aria-valuetext",
        `${progress}% complete, ${doneCount} of ${tasks.length} tasks done`
    );
}

function focusTaskAction(taskId) {
    const action = kanbanBoard.querySelector(`button[data-id="${taskId}"]`);

    if (action) action.focus();
}

function editTask(task) {
    const updatedTitle = prompt("Edit your task title:", task.title);

    if (updatedTitle === null) return false;

    const trimmedTitle = updatedTitle.trim();

    if (!trimmedTitle) {
        alert("Task title cannot be empty.");
        return false;
    }

    task.title = trimmedTitle;
    saveTasks();
    taskAnnouncements.textContent = `Updated task: ${trimmedTitle}.`;
    return true;
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a valid task title.");
        taskTitle.focus();
        return;
    }

    const newTask = {
        id: Date.now(),
        title,
        priority: taskPriority.value,
        status: "todo"
    };

    tasks.push(newTask);
    saveTasks();

    taskForm.reset();
    taskPriority.value = "medium";
    taskTitle.focus();

    render();
    taskAnnouncements.textContent = `Added task: ${newTask.title}. It is in To Do.`;
});

kanbanBoard.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button || !kanbanBoard.contains(button)) return;

    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;
    const taskIndex = tasks.findIndex(task => task.id === taskId);

    if (taskIndex === -1) return;

    const task = tasks[taskIndex];
    const currentIndex = statuses.indexOf(task.status);

    if (action === "edit") {
        if (!editTask(task)) return;

        render();
        focusTaskAction(taskId);
        return;
    }

    if (action === "move-left" && currentIndex > 0) {
        task.status = statuses[currentIndex - 1];
        taskAnnouncements.textContent =
            `${task.title} moved to ${statusNames[task.status]}.`;
    } else if (action === "move-right" && currentIndex < statuses.length - 1) {
        task.status = statuses[currentIndex + 1];
        taskAnnouncements.textContent =
            `${task.title} moved to ${statusNames[task.status]}.`;
    } else if (action === "delete") {
        const confirmed = confirm(`Are you sure you want to delete "${task.title}"?`);

        if (!confirmed) return;

        tasks.splice(taskIndex, 1);
        saveTasks();

        const nextTask = tasks[Math.min(taskIndex, tasks.length - 1)];
        taskAnnouncements.textContent = `Deleted task: ${task.title}.`;
        render();

        if (nextTask) {
            focusTaskAction(nextTask.id);
        } else {
            columns[task.status].closest(".kanban-column").querySelector("h4").focus();
        }
        return;
    } else {
        return;
    }

    if (!saveTasks()) {
        task.status = statuses[currentIndex];
        render();
        return;
    }
    render();
    focusTaskAction(taskId);
});

kanbanBoard.addEventListener("dblclick", function(event) {
    const titleElement = event.target.closest(".task-title");

    if (!titleElement || !kanbanBoard.contains(titleElement)) return;

    const taskId = Number(titleElement.dataset.id);
    const task = tasks.find(item => item.id === taskId);

    if (!task || !editTask(task)) return;

    render();
    focusTaskAction(taskId);
});

let draggedTaskId = null;

function clearDropHighlights() {
    document.querySelectorAll(".kanban-column.drag-over").forEach(column => {
        column.classList.remove("drag-over");
    });
}

kanbanBoard.addEventListener("dragstart", function(event) {
    const card = event.target.closest(".task-card");

    if (!card || !kanbanBoard.contains(card)) return;

    draggedTaskId = card.dataset.id;
    card.classList.add("is-dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", draggedTaskId);
});

kanbanBoard.addEventListener("dragover", function(event) {
    const column = event.target.closest(".kanban-column[data-status]");

    if (!column || !draggedTaskId) return;

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    clearDropHighlights();
    column.classList.add("drag-over");
});

kanbanBoard.addEventListener("dragleave", function(event) {
    const column = event.target.closest(".kanban-column[data-status]");

    if (!column) return;

    if (!column.contains(event.relatedTarget)) {
        column.classList.remove("drag-over");
    }
});

kanbanBoard.addEventListener("drop", function(event) {
    const column = event.target.closest(".kanban-column[data-status]");

    if (!column) return;

    event.preventDefault();
    const taskId = event.dataTransfer.getData("text/plain") || draggedTaskId;
    const targetStatus = column.dataset.status;
    const task = tasks.find(item => String(item.id) === String(taskId));

    clearDropHighlights();

    if (!task || !statuses.includes(targetStatus)) return;

    if (task.status === targetStatus) {
        taskAnnouncements.textContent = `${task.title} is already in ${statusNames[targetStatus]}.`;
        return;
    }

    const previousStatus = task.status;
    task.status = targetStatus;

    if (!saveTasks()) {
        task.status = previousStatus;
        render();
        taskAnnouncements.textContent = "The task could not be moved because the change was not saved.";
        return;
    }

    render();
    taskAnnouncements.textContent = `${task.title} moved to ${statusNames[targetStatus]}.`;
});

kanbanBoard.addEventListener("dragend", function(event) {
    const card = event.target.closest(".task-card");

    if (card) card.classList.remove("is-dragging");

    draggedTaskId = null;
    clearDropHighlights();
});

taskSearch.addEventListener("input", function() {
    searchTerm = taskSearch.value.trim().toLowerCase();
    render();
});

importTasksButton.addEventListener("click", async function() {
    if (isImporting) return;

    isImporting = true;
    importTasksButton.disabled = true;
    importTasksButton.textContent = "Importing...";
    importMessage.textContent = "Please wait while sample tasks are being imported.";
    importMessage.className = "import-message is-loading";

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }

        const sampleTasks = await response.json();

        if (!Array.isArray(sampleTasks) || sampleTasks.length === 0) {
            throw new Error("The API did not return any tasks.");
        }

        const importedTasks = sampleTasks.map((item, index) => ({
            id: Date.now() + index,
            title: item.title,
            priority: "medium",
            status: item.completed ? "done" : "todo"
        }));

        tasks.push(...importedTasks);
        if (!saveTasks()) {
            tasks.splice(tasks.length - importedTasks.length, importedTasks.length);
            render();
            throw new Error("Imported tasks could not be saved in browser storage.");
        }
        render();

        importMessage.textContent =
            `Successfully imported ${importedTasks.length} sample tasks.`;
        importMessage.className = "import-message is-success";
        taskAnnouncements.textContent =
            `${importedTasks.length} sample tasks imported successfully.`;
    } catch (error) {
        console.error("Task import failed:", error);
        importMessage.textContent =
            "Unable to import sample tasks. Check your internet connection and try again.";
        importMessage.className = "import-message is-error";
    } finally {
        isImporting = false;
        importTasksButton.disabled = false;
        importTasksButton.textContent = "↓ Import Sample Tasks";
    }
});

render();