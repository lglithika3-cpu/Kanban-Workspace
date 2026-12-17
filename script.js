
const tasks = [
    {
        id: 1,
        title: "Design the Kanban dashboard",
        priority: "high",
        status: "todo"
    },
    {
        id: 2,
        title: "Create responsive website layout",
        priority: "medium",
        status: "todo"
    },
    {
        id: 3,
        title: "Develop task management functionality",
        priority: "high",
        status: "doing"
    },
    {
        id: 4,
        title: "Improve user interface styling",
        priority: "low",
        status: "doing"
    },
    {
        id: 5,
        title: "Complete initial project setup",
        priority: "medium",
        status: "done"
    }
];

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

currentDate.textContent = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
}).format(new Date());

function render() {
    Object.values(columns).forEach(column => {
        column.replaceChildren();
    });

    const taskCounts = {
        todo: 0,
        doing: 0,
        done: 0
    };

    tasks.forEach(task => {
        const column = columns[task.status];

        if (!column) return;

        taskCounts[task.status]++;

        const card = document.createElement("article");
        card.className = "task-card";

        const top = document.createElement("div");
        top.className = "task-card-top";

        const category = document.createElement("span");
        category.className = "task-category";
        category.textContent = "Workspace Task";

        const priority = document.createElement("span");
        priority.className = `priority priority-${task.priority}`;
        priority.textContent =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1);

        top.append(category, priority);

        const title = document.createElement("h5");
        title.className = "task-title";
        title.textContent = task.title;
        title.dataset.id = task.id;

        const hint = document.createElement("p");
        hint.className = "edit-hint";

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
            heading.textContent = "No tasks yet";

            const description = document.createElement("p");
            description.textContent = "Your tasks will appear here.";

            emptyState.append(icon, heading, description);
            columns[status].appendChild(emptyState);
        }
    });

    totalTasks.textContent = `${tasks.length} Total Tasks`;

    summaryCounts.total.textContent = tasks.length;
    summaryCounts.todo.textContent = taskCounts.todo;
    summaryCounts.doing.textContent = taskCounts.doing;
    summaryCounts.done.textContent = taskCounts.done;
}

function focusTaskAction(taskId) {
    const action = kanbanBoard.querySelector(`button[data-id="${taskId}"]`);

    if (action) {
        action.focus();
    }
}

function editTask(task) {
    const updatedTitle = prompt("Edit your task title:", task.title);

    if (updatedTitle === null) {
        return false;
    }

    const trimmedTitle = updatedTitle.trim();

    if (!trimmedTitle) {
        alert("Task title cannot be empty.");
        return false;
    }

    task.title = trimmedTitle;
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
        title: title,
        priority: taskPriority.value,
        status: "todo"
    };

    tasks.push(newTask);

    taskForm.reset();
    taskPriority.value = "medium";
    taskTitle.focus();

    render();
    taskAnnouncements.textContent = `Added task: ${newTask.title}. It is in To Do.`;
});

kanbanBoard.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button || !kanbanBoard.contains(button)) {
        return;
    }

    const taskId = Number(button.dataset.id);
    const action = button.dataset.action;

    const taskIndex = tasks.findIndex(task => task.id === taskId);

    if (taskIndex === -1) {
        return;
    }

    const task = tasks[taskIndex];
    const currentIndex = statuses.indexOf(task.status);

    if (action === "edit") {
        if (!editTask(task)) {
            return;
        }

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
        const confirmed = confirm(
            `Are you sure you want to delete "${task.title}"?`
        );

        if (!confirmed) {
            return;
        }

        tasks.splice(taskIndex, 1);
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

    render();
    focusTaskAction(taskId);
});

kanbanBoard.addEventListener("dblclick", function(event) {
    const titleElement = event.target.closest(".task-title");

    if (!titleElement || !kanbanBoard.contains(titleElement)) {
        return;
    }

    const taskId = Number(titleElement.dataset.id);
    const task = tasks.find(item => item.id === taskId);

    if (!task) {
        return;
    }

    if (!editTask(task)) {
        return;
    }

    render();
    focusTaskAction(taskId);
});

render();
