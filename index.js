let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let editId = null;

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
    const taskInput = document.getElementById("taskInput");
    const text = taskInput.value.trim();

    if (text === "") return;

    if (editId !== null) {
        const task = tasks.find(t => t.id === editId);
        task.text = text;
        task.category = document.getElementById("categoryInput").value;
        task.priority = document.getElementById("priorityInput").value;
        task.date = document.getElementById("dateInput").value;
        task.time = document.getElementById("timeInput").value;
        editId = null;
    } else {
        tasks.push({
            id: Date.now(),
            text: text,
            category: document.getElementById("categoryInput").value,
            priority: document.getElementById("priorityInput").value,
            date: document.getElementById("dateInput").value,
            time: document.getElementById("timeInput").value,
            completed: false
        });
    }

    taskInput.value = "";
    saveTasks();
    renderTasks();
}

function renderTasks() {
    const taskList = document.getElementById("taskList");
    const searchText = document.getElementById("searchInput").value.toLowerCase();

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        if (currentFilter === "completed") return task.completed;
        if (currentFilter === "pending") return !task.completed;
        return true;
    });

    filteredTasks = filteredTasks.filter(task =>
        task.text.toLowerCase().includes(searchText)
    );

    filteredTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = `task ${task.priority}`;

        const content = document.createElement("p");
        content.innerText = `${task.text} | ${task.category} | ${task.date} ${task.time}`;

        if (task.completed) {
            content.classList.add("completed");
        }

        if (isOverdue(task)) {
            content.classList.add("overdue");
        }

        const statusDropdown = document.createElement("select");
        statusDropdown.innerHTML = `
            <option ${!task.completed ? "selected" : ""}>Pending</option>
            <option ${task.completed ? "selected" : ""}>Completed</option>
        `;

        statusDropdown.onchange = function () {
            task.completed = this.value === "Completed";
            saveTasks();
            renderTasks();
        };

        const editButton = document.createElement("button");
        editButton.innerText = "Edit";
        editButton.onclick = function () {
            document.getElementById("taskInput").value = task.text;
            document.getElementById("categoryInput").value = task.category;
            document.getElementById("priorityInput").value = task.priority;
            document.getElementById("dateInput").value = task.date;
            document.getElementById("timeInput").value = task.time;
            editId = task.id;
        };

        const deleteButton = document.createElement("button");
        deleteButton.innerText = "Delete";
        deleteButton.onclick = function () {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        };

        item.appendChild(content);
        item.appendChild(statusDropdown);
        item.appendChild(editButton);
        item.appendChild(deleteButton);

        taskList.appendChild(item);
    });

    updateDashboard();
}

function isOverdue(task) {
    if (!task.date || task.completed) return false;

    const now = new Date();
    const dueDate = new Date(`${task.date}T${task.time || "23:59"}`);

    return dueDate < now;
}

function setFilter(filter) {
    currentFilter = filter;
    renderTasks();
}

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("totalCount").innerText = total;
    document.getElementById("completedCount").innerText = completed;
    document.getElementById("pendingCount").innerText = pending;
    document.getElementById("progressCount").innerText = progress + "%";
}

function toggleTheme() {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
}

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

renderTasks();