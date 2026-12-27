let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let sessions = JSON.parse(localStorage.getItem("sessions")) || [];

const taskList = document.getElementById("taskList");
const sessionList = document.getElementById("sessionList");

function saveData() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("sessions", JSON.stringify(sessions));
}

function createElement(tag, text, className = "") {
    let element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    return element;
}

function render() {
    let completed = tasks.filter(task => task.completed).length;

    document.getElementById("totalTasks").textContent = tasks.length;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = tasks.length - completed;
    document.getElementById("totalSessions").textContent = sessions.length;

    let filter = document.getElementById("taskFilter").value;
    taskList.innerHTML = "";

    tasks.forEach(function (task, index) {
        if (filter === "Pending" && task.completed) return;
        if (filter === "Completed" && !task.completed) return;

        let card = createElement("div", "", "item");
        let title = createElement("h3", task.name);

        if (task.completed) {
            title.classList.add("completed");
        }

        card.appendChild(title);
        card.appendChild(createElement("p", "Category: " + task.type));
        card.appendChild(createElement("p", "Deadline: " + task.date));
        card.appendChild(createElement("p", "Priority: " + task.priority));
        card.appendChild(createElement(
            "p",
            task.completed ? "Status: Completed" : "Status: Pending"
        ));

        let buttons = createElement("div", "", "item-buttons");

        let complete = createElement(
            "button",
            task.completed ? "Undo" : "Mark Complete",
            "complete-button"
        );

        complete.onclick = function () {
            tasks[index].completed = !tasks[index].completed;
            saveData();
            render();
        };

        let remove = createElement("button", "Delete", "delete-button");

        remove.onclick = function () {
            tasks.splice(index, 1);
            saveData();
            render();
        };

        buttons.append(complete, remove);
        card.appendChild(buttons);
        taskList.appendChild(card);
    });

    if (taskList.children.length === 0) {
        taskList.appendChild(createElement("p", "No tasks found.", "empty-message"));
    }

    sessionList.innerHTML = "";

    sessions.forEach(function (session, index) {
        let card = createElement("div", "", "item");

        card.appendChild(createElement("h3", session.subject));
        card.appendChild(createElement("p", "Date: " + session.date));
        card.appendChild(createElement("p", "Time: " + session.time));
        card.appendChild(createElement("p", "Duration: " + session.duration + " minutes"));

        let remove = createElement("button", "Delete", "delete-button");

        remove.onclick = function () {
            sessions.splice(index, 1);
            saveData();
            render();
        };

        card.appendChild(remove);
        sessionList.appendChild(card);
    });

    if (sessions.length === 0) {
        sessionList.appendChild(
            createElement("p", "No study sessions added yet.", "empty-message")
        );
    }

    let dashboardTasks = document.getElementById("dashboardTasks");
    dashboardTasks.innerHTML = "";

    let pending = tasks
        .filter(task => !task.completed)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 3);

    pending.forEach(function (task) {
        let card = createElement("div", "", "item");
        card.appendChild(createElement("h3", task.name));
        card.appendChild(createElement("p", task.type + " • Due: " + task.date));
        dashboardTasks.appendChild(card);
    });

    if (pending.length === 0) {
        dashboardTasks.appendChild(
            createElement("p", "No pending tasks yet.", "empty-message")
        );
    }

    let dashboardSession = document.getElementById("dashboardSession");
    dashboardSession.innerHTML = "";

    let upcoming = sessions
        .filter(session => new Date(session.date + "T" + session.time) >= new Date())
        .sort((a, b) =>
            (a.date + a.time).localeCompare(b.date + b.time)
        );

    if (upcoming.length > 0) {
        let session = upcoming[0];
        let card = createElement("div", "", "item");

        card.appendChild(createElement("h3", session.subject));
        card.appendChild(createElement("p", session.date + " at " + session.time));
        card.appendChild(createElement("p", "Duration: " + session.duration + " minutes"));

        dashboardSession.appendChild(card);
    } else {
        dashboardSession.appendChild(
            createElement("p", "No upcoming study sessions.", "empty-message")
        );
    }
}

document.querySelectorAll(".nav-button").forEach(function (button) {
    button.onclick = function () {
        document.querySelectorAll(".page").forEach(function (page) {
            page.hidden = true;
        });

        document.querySelectorAll(".nav-button").forEach(function (navButton) {
            navButton.classList.remove("active");
        });

        document.getElementById(button.dataset.page).hidden = false;
        button.classList.add("active");
    };
});

document.getElementById("taskForm").onsubmit = function (event) {
    event.preventDefault();

    let name = document.getElementById("taskName").value.trim();

    if (name === "") {
        alert("Please enter a task name.");
        return;
    }

    tasks.push({
        name: name,
        type: document.getElementById("taskType").value,
        date: document.getElementById("taskDate").value,
        priority: document.getElementById("taskPriority").value,
        completed: false
    });

    saveData();
    render();
    this.reset();
};

document.getElementById("sessionForm").onsubmit = function (event) {
    event.preventDefault();

    let subject = document.getElementById("subjectName").value.trim();

    if (subject === "") {
        alert("Please enter a subject.");
        return;
    }

    sessions.push({
        subject: subject,
        date: document.getElementById("sessionDate").value,
        time: document.getElementById("sessionTime").value,
        duration: document.getElementById("sessionDuration").value
    });

    saveData();
    render();
    this.reset();
};

document.getElementById("taskFilter").onchange = render;

render();