
const STORAGE_KEY = "kanbanWorkspaceTasks";

const columns = {
    todo: document.getElementById("todoList"),
    doing: document.getElementById("doingList"),
    done: document.getElementById("doneList")
};

const statusOrder = ["todo", "doing", "done"];
const statusNames = {
    todo: "To Do",
    doing: "In Progress",
    done: "Done"
};
const professionalSampleTasks = [
    {
        title: "Design and Develop a Responsive Admin Dashboard",
        priority: "high"
    },
    {
        title: "Implement Secure User Authentication",
        priority: "high"
    },
    {
        title: "Integrate RESTful APIs for Data Management",
        priority: "medium"
    },
    {
        title: "Optimize Application Performance",
        priority: "medium"
    },
    {
        title: "Conduct Functional Testing and Quality Assurance",
        priority: "low"
    }
];
const legacySampleTaskIndexes = new Map([
    ["delectus aut autem", 0],
    ["quis ut nam facilis et officia qui", 1],
    ["fugiat veniam minus", 2],
    ["laboriosam mollitia et enim quasi adipisci quia provident illum", 3],
    ["et porro tempora", 4],
    ["Design and Develop Responsive Admin Dashboard", 0],
    ["Implement Secure User Authentication System", 1],
    ["Integrate RESTful APIs for Dynamic Data Management", 2],
    ["Optimize Database Queries and Application Performance", 3]
]);
let sampleTaskMigrationRequired = false;

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const importButton = document.getElementById("importButton");
const importButtonLabel = importButton.querySelector(".button-label");
const clearBoardButton = document.getElementById("clearBoardButton");
const statusMessage = document.getElementById("statusMessage");

const tasks = loadTasks();

if (sampleTaskMigrationRequired) {
    saveTasks();
}

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(task =>
            task &&
            (typeof task.id === "string" || typeof task.id === "number") &&
            String(task.id).trim() !== "" &&
            typeof task.title === "string" &&
            task.title.trim() !== "" &&
            ["low", "medium", "high"].includes(task.priority) &&
            statusOrder.includes(task.status)
        ).map(task => {
            const sampleIndex = legacySampleTaskIndexes.get(task.title);

            if (sampleIndex === undefined) {
                return task;
            }

            sampleTaskMigrationRequired = true;

            return {
                ...task,
                title: professionalSampleTasks[sampleIndex].title,
                priority: professionalSampleTasks[sampleIndex].priority
            };
        });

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
        showMessage("Unable to save changes. Check your browser storage.", true);
        return false;
    }
}

function showMessage(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("error", isError);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function updateDate() {
    const now = new Date();
    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1
    );

    window.setTimeout(updateDate, nextMidnight.getTime() - now.getTime());
}

function renderTasks() {
    Object.values(columns).forEach(column => {
        column.innerHTML = "";
    });

    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedPriority = priorityFilter.value;

    const visibleTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchTerm);

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        return matchesSearch && matchesPriority;
    });

    statusOrder.forEach(status => {
        const columnTasks = visibleTasks.filter(
            task => task.status === status
        );

        columnTasks.forEach(task => {
            columns[status].appendChild(createTaskCard(task));
        });

        if (columnTasks.length === 0) {
            const emptyMessage = document.createElement("div");
            const emptyIcon = document.createElement("span");
            const emptyText = document.createElement("p");

            emptyMessage.className = "empty-state";
            emptyIcon.className = "empty-icon";
            emptyIcon.textContent = "◇";
            emptyIcon.setAttribute("aria-hidden", "true");

            emptyText.textContent =
                searchTerm || selectedPriority !== "all"
                    ? "No matching tasks found."
                    : "No tasks here yet.";

            emptyMessage.append(emptyIcon, emptyText);
            columns[status].appendChild(emptyMessage);
        }
    });

    updateCounts();
}

function createTaskCard(task) {
    const card = document.createElement("article");

    card.className = "task-card";
    card.dataset.id = task.id;

    const priorityNames = {
        low: "Low",
        medium: "Medium",
        high: "High"
    };

    const title = escapeHTML(task.title);
    const priority = priorityNames[task.priority];

    card.innerHTML = `
        <h4 class="task-title">${title}</h4>

        <div class="task-meta">
            <span class="priority-badge priority-${task.priority}">
                ${priority}
            </span>

            <span class="task-date">
                ${escapeHTML(task.dueDate || "No due date")}
            </span>
        </div>

        <div class="task-actions">

            <button
                type="button"
                class="action-button edit-button"
                data-action="edit">
                Edit
            </button>

            ${task.status !== "todo" ? `
                <button
                    type="button"
                    class="action-button move-button"
                    data-action="back">
                    ← Back
                </button>
            ` : ""}

            ${task.status !== "done" ? `
                <button
                    type="button"
                    class="action-button move-button"
                    data-action="forward">
                    Next →
                </button>
            ` : ""}

            <button
                type="button"
                class="action-button delete-button"
                data-action="delete">
                Delete
            </button>

        </div>
    `;

    card.querySelector('[data-action="edit"]').setAttribute(
        "aria-label",
        `Edit ${task.title}`
    );
    card.querySelector('[data-action="delete"]').setAttribute(
        "aria-label",
        `Delete ${task.title}`
    );

    const statusIndex = statusOrder.indexOf(task.status);
    const backButton = card.querySelector('[data-action="back"]');
    const forwardButton = card.querySelector('[data-action="forward"]');

    if (backButton) {
        backButton.setAttribute(
            "aria-label",
            `Move ${task.title} to ${statusNames[statusOrder[statusIndex - 1]]}`
        );
    }

    if (forwardButton) {
        forwardButton.setAttribute(
            "aria-label",
            `Move ${task.title} to ${statusNames[statusOrder[statusIndex + 1]]}`
        );
    }

    return card;
}

function focusTaskAction(taskId) {
    const card = Array.from(
        document.querySelectorAll("#kanbanBoard .task-card")
    ).find(item => item.dataset.id === String(taskId));
    const action = card && card.querySelector("button");

    if (action) {
        action.focus();
    } else {
        searchInput.focus();
    }
}

function updateCounts() {
    const todo = tasks.filter(task => task.status === "todo").length;

    const doing = tasks.filter(task => task.status === "doing").length;

    const done = tasks.filter(task => task.status === "done").length;

    document.getElementById("todoCount").textContent = todo;
    document.getElementById("doingCount").textContent = doing;
    document.getElementById("doneCount").textContent = done;

    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("todoColumnCount").textContent = todo;
    document.getElementById("doingColumnCount").textContent = doing;
    document.getElementById("doneColumnCount").textContent = done;
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const priority = taskPriority.value;

    if (!title) {
        showMessage("Please enter a task title.", true);
        taskTitle.focus();
        return;
    }

    const task = {
        id: generateId(),
        title: title,
        priority: priority,
        status: "todo",
        dueDate: new Date().toLocaleDateString("en-IN")
    };

    tasks.push(task);

    if (!saveTasks()) {
        tasks.pop();
        renderTasks();
        return;
    }

    renderTasks();

    taskForm.reset();
    taskPriority.value = "medium";
    taskTitle.focus();

    showMessage(`Added "${task.title}" to ${statusNames.todo}.`);
});

document.getElementById("kanbanBoard").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const card = button.closest(".task-card");

    if (!card) {
        return;
    }

    const task = tasks.find(
        item => String(item.id) === card.dataset.id
    );

    if (!task) {
        return;
    }

    const action = button.dataset.action;

    if (action === "delete") {
        if (!confirm(`Are you sure you want to delete "${task.title}"?`)) {
            return;
        }

        const index = tasks.indexOf(task);

        tasks.splice(index, 1);

        if (!saveTasks()) {
            tasks.splice(index, 0, task);
            renderTasks();
            focusTaskAction(task.id);
            return;
        }

        renderTasks();

        showMessage(`Deleted "${task.title}".`);
        const nextTask = tasks[Math.min(index, tasks.length - 1)];

        if (nextTask) {
            focusTaskAction(nextTask.id);
        } else {
            clearBoardButton.focus();
        }
    }

    if (action === "edit") {
        const updatedTitle = prompt("Edit task title:", task.title);

        if (updatedTitle === null) {
            return;
        }

        if (!updatedTitle.trim()) {
            showMessage("Task title cannot be empty.", true);
            return;
        }

        const previousTitle = task.title;

        task.title = updatedTitle.trim();

        if (!saveTasks()) {
            task.title = previousTitle;
            renderTasks();
            focusTaskAction(task.id);
            return;
        }

        renderTasks();

        showMessage(`Updated task: "${task.title}".`);
        focusTaskAction(task.id);
    }

    if (action === "forward" || action === "back") {
        const currentIndex = statusOrder.indexOf(task.status);

        const nextIndex = action === "forward"
            ? currentIndex + 1
            : currentIndex - 1;

        if (nextIndex >= 0 && nextIndex < statusOrder.length) {
            const previousStatus = task.status;

            task.status = statusOrder[nextIndex];

            if (!saveTasks()) {
                task.status = previousStatus;
                renderTasks();
                focusTaskAction(task.id);
                return;
            }

            renderTasks();

            showMessage(
                `"${task.title}" moved to ${statusNames[task.status]}.`
            );
            focusTaskAction(task.id);
        }
    }
});

searchInput.addEventListener("input", () => {
    renderTasks();
});

priorityFilter.addEventListener("change", () => {
    renderTasks();
});

async function importSampleTasks() {
    importButton.disabled = true;
    importButtonLabel.textContent = "Importing...";

    showMessage("Importing sample tasks...");

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch sample tasks.");
        }

        const apiTasks = await response.json();

        if (
            !Array.isArray(apiTasks) ||
            apiTasks.length !== 5 ||
            apiTasks.some(item =>
                !item ||
                typeof item.title !== "string" ||
                !item.title.trim() ||
                typeof item.completed !== "boolean"
            )
        ) {
            throw new Error("Invalid sample task data received.");
        }

        const importedTasks = apiTasks.map((item, index) => ({
            id: generateId(),
            title: professionalSampleTasks[index].title,
            priority: professionalSampleTasks[index].priority,
            status: item.completed ? "done" : "todo",
            dueDate: new Date().toLocaleDateString("en-IN")
        }));

        tasks.push(...importedTasks);

        if (!saveTasks()) {
            tasks.splice(tasks.length - importedTasks.length, importedTasks.length);
            renderTasks();
            return;
        }

        renderTasks();

        showMessage("Successfully imported 5 professional sample tasks.");

    } catch (error) {
        console.error("Import error:", error);

        showMessage(
            "Unable to import tasks. Please check your internet connection and try again.",
            true
        );

    } finally {
        importButton.disabled = false;
        importButtonLabel.textContent = "Import Sample Tasks";
    }
}

importButton.addEventListener("click", importSampleTasks);

clearBoardButton.addEventListener("click", () => {
    if (tasks.length === 0) {
        showMessage("Your board is already empty.");
        return;
    }

    if (!confirm("Are you sure you want to clear all tasks?")) {
        return;
    }

    const previousTasks = [...tasks];

    tasks.splice(0, tasks.length);

    if (!saveTasks()) {
        tasks.push(...previousTasks);
        renderTasks();
        return;
    }

    renderTasks();

    showMessage("All tasks cleared successfully.");
});

updateDate();
renderTasks();
