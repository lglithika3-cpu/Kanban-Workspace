const STORAGE_KEY = "kanbanWorkspaceTasks";

const defaultTasks = [];

const statuses = ["todo", "doing", "done"];
const statusNames = {
    todo: "To Do",
    doing: "In Progress",
    done: "Done"
};

let tasks = loadTasks();
let searchTerm = "";
let priorityFilter = "all";
let isImporting = false;
let importCursor = 0;

const sampleTaskPool = [
    { title: "Design the mobile dashboard", priority: "high" },
    { title: "Review homepage accessibility", priority: "medium" },
    { title: "Prepare sprint planning notes", priority: "medium" },
    { title: "Create user onboarding wireframes", priority: "high" },
    { title: "Update project documentation", priority: "low" },
    { title: "Test checkout flow", priority: "high" },
    { title: "Organize weekly team meeting", priority: "low" },
    { title: "Optimize image loading", priority: "medium" },
    { title: "Fix mobile navigation issue", priority: "high" },
    { title: "Write database migration plan", priority: "medium" },
    { title: "Review pull request feedback", priority: "medium" },
    { title: "Build email notification template", priority: "low" },
    { title: "Audit third-party dependencies", priority: "medium" },
    { title: "Set up analytics events", priority: "low" },
    { title: "Improve search suggestions", priority: "medium" },
    { title: "Create component usage guide", priority: "low" },
    { title: "Validate form error messages", priority: "high" },
    { title: "Plan customer interview session", priority: "medium" },
    { title: "Reduce API response time", priority: "high" },
    { title: "Publish release notes", priority: "low" },
    { title: "Clean unused CSS styles", priority: "low" },
    { title: "Add task keyboard shortcuts", priority: "medium" },
    { title: "Configure production environment", priority: "high" },
    { title: "Update landing page copy", priority: "medium" },
    { title: "Run cross-browser compatibility test", priority: "high" },
    { title: "Back up workspace settings", priority: "low" },
    { title: "Refine drag-and-drop feedback", priority: "medium" },
    { title: "Create reusable status badges", priority: "low" },
    { title: "Review monthly project progress", priority: "medium" },
    { title: "Prepare stakeholder presentation", priority: "high" },
    { title: "Complete welcome screen review", priority: "medium" },
    { title: "Finalize responsive card layout", priority: "medium" },
    { title: "Confirm task persistence behavior", priority: "high" },
    { title: "Complete keyboard navigation test", priority: "medium" },
    { title: "Finish project deployment checklist", priority: "high" }
];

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
const priorityFilterInput = document.getElementById("priorityFilter");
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

function generateTaskId() {
    const highestId = tasks.reduce((highest, task) => {
        const numericId = Number(task.id);
        return Number.isFinite(numericId) ? Math.max(highest, numericId) : highest;
    }, 0);

    return highestId + 1;
}

function priorityFromIndex(index) {
    if (index % 3 === 0) return "high";
    if (index % 3 === 2) return "low";
    return "medium";
}

function render() {
    Object.values(columns).forEach(column => column.replaceChildren());

    const taskCounts = {
        todo: 0,
        doing: 0,
        done: 0
    };

    const visibleTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchTerm) &&
        (priorityFilter === "all" || task.priority === priorityFilter)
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
            heading.textContent =
                searchTerm || priorityFilter !== "all"
                    ? "No matching tasks"
                    : "No tasks yet";

            const description = document.createElement("p");
            description.textContent = searchTerm || priorityFilter !== "all"
                ? "Try another search or priority filter."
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

    const previousTitle = task.title;
    task.title = trimmedTitle;

    if (!saveTasks()) {
        task.title = previousTitle;
        render();
        taskAnnouncements.textContent =
            "The task title could not be updated because the change was not saved.";
        return false;
    }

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
        id: generateTaskId(),
        title,
        priority: taskPriority.value,
        status: "todo"
    };

    tasks.push(newTask);

    if (!saveTasks()) {
        tasks.pop();
        render();
        taskAnnouncements.textContent =
            "The task could not be added because the change was not saved.";
        taskTitle.focus();
        return;
    }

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

priorityFilterInput.addEventListener("change", function() {
    priorityFilter = priorityFilterInput.value;
    render();
});

importTasksButton.addEventListener("click", async function() {
    if (isImporting) return;

    isImporting = true;
    importTasksButton.disabled = true;
    importTasksButton.textContent = "Preparing tasks...";
    importMessage.textContent = "Fetching and creating a fresh set of tasks.";
    importMessage.className = "import-message is-loading";

    let apiImported = false;
    let apiTasks = [];

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=100"
        );

        if (!response.ok) {
            throw new Error(`API returned status ${response.status}`);
        }

        const starterData = await response.json();
        apiImported = Array.isArray(starterData) && starterData.length > 0;

        if (apiImported) {
            apiTasks = starterData
                .filter(item =>
                    item &&
                    typeof item.title === "string" &&
                    item.title.trim() &&
                    typeof item.completed === "boolean"
                )
                .map((item, index) => ({
                    title: item.title.trim(),
                    priority: priorityFromIndex(index),
                    status: item.completed ? "done" : "todo"
                }));
        }
    } catch (error) {
        console.warn("Starter API unavailable; using the built-in task pool.", error);
    }

    const existingTitles = new Set(
        tasks.map(task => task.title.trim().toLowerCase())
    );
    const selectedTasks = [];
    const sourceTasks = apiImported ? apiTasks : sampleTaskPool;

    if (apiImported) {
        const incompleteTasks = sourceTasks
            .filter(task => task.status === "todo")
            .filter(task => !existingTitles.has(task.title.trim().toLowerCase()))
            .slice(0, 5);
        const completedTasks = sourceTasks
            .filter(task => task.status === "done")
            .filter(task => !existingTitles.has(task.title.trim().toLowerCase()))
            .slice(0, 1);

        selectedTasks.push(...incompleteTasks, ...completedTasks);
        selectedTasks.forEach(task => {
            existingTitles.add(task.title.trim().toLowerCase());
        });
    }

    for (let offset = 0;
        offset < sourceTasks.length && selectedTasks.length < 6;
        offset++) {
        const position = (importCursor + offset) % sourceTasks.length;
        const candidate = sourceTasks[position];
        const candidateTitle = candidate.title.trim().toLowerCase();

        if (!existingTitles.has(candidateTitle) &&
            !selectedTasks.some(task => task.title.trim().toLowerCase() === candidateTitle)) {
            selectedTasks.push({ ...candidate });
        }
    }

    let fallbackOffset = importCursor;

    while (selectedTasks.length < 6) {
        const baseTask = sampleTaskPool[fallbackOffset % sampleTaskPool.length];
        let suffix = 2;
        let uniqueTitle = `${baseTask.title} (Set ${suffix})`;

        while (existingTitles.has(uniqueTitle.toLowerCase()) ||
            selectedTasks.some(task => task.title.toLowerCase() === uniqueTitle.toLowerCase())) {
            suffix++;
            uniqueTitle = `${baseTask.title} (Set ${suffix})`;
        }

        selectedTasks.push({
            title: uniqueTitle,
            priority: baseTask.priority,
            status: selectedTasks.length === 5 ? "done" : "todo"
        });
        fallbackOffset++;
    }

    selectedTasks.forEach(task => {
        existingTitles.add(task.title.toLowerCase());
    });

    let nextId = generateTaskId();
    const importedTasks = selectedTasks.slice(0, 6).map(task => ({
        id: nextId++,
        title: task.title,
        priority: task.priority,
        status: task.status
    }));

    tasks.push(...importedTasks);

    if (!saveTasks()) {
        tasks.splice(tasks.length - importedTasks.length, importedTasks.length);
        render();
        importMessage.textContent =
            "Unable to save the imported tasks in this browser.";
        importMessage.className = "import-message is-error";
    } else {
        render();
        const importedCounts = {
            todo: importedTasks.filter(task => task.status === "todo").length,
            doing: importedTasks.filter(task => task.status === "doing").length,
            done: importedTasks.filter(task => task.status === "done").length
        };
        const countSummary = [
            importedCounts.todo ? `${importedCounts.todo} To Do` : "",
            importedCounts.doing ? `${importedCounts.doing} In Progress` : "",
            importedCounts.done ? `${importedCounts.done} Done` : ""
        ].filter(Boolean).join(", ");

        importMessage.textContent =
            apiImported
                ? `Imported ${importedTasks.length} API tasks: ${countSummary}.`
                : `Imported ${importedTasks.length} tasks from the built-in fallback: ${countSummary}.`;
        importMessage.className = "import-message is-success";
        taskAnnouncements.textContent =
            `Imported ${importedTasks.length} unique tasks: ${countSummary}.`;
    }

    importCursor = (importCursor + 6) % sampleTaskPool.length;
    isImporting = false;
    importTasksButton.disabled = false;
    importTasksButton.textContent = "Import 6 Tasks";
});

render();