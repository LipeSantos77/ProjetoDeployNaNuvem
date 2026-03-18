const API_URL = "/tasks";
const form = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const taskList = document.getElementById("taskList");
const feedback = document.getElementById("feedback");

let editingTaskId = null;
let editingValue = "";
let editingDate = "";
let editingTime = "";
let deleteConfirmId = null;

function showMessage(message, isError = false) {
  feedback.textContent = message;
  feedback.className = isError ? "feedback error" : "feedback success";
  setTimeout(() => {
    feedback.textContent = "";
    feedback.className = "feedback";
  }, 2500);
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    let errorMessage = "Erro ao processar a requisição.";
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch (_) {}
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function splitDueAt(dueAt) {
  if (!dueAt) return { date: "", time: "" };
  const normalized = dueAt.length === 16 ? `${dueAt}:00` : dueAt;
  const local = new Date(normalized);
  if (Number.isNaN(local.getTime())) {
    const [date = "", time = ""] = dueAt.split("T");
    return { date, time: time.slice(0, 5) };
  }
  return {
    date: local.toISOString().slice(0, 10),
    time: `${String(local.getHours()).padStart(2, "0")}:${String(local.getMinutes()).padStart(2, "0")}`
  };
}

function buildDueAt(date, time) {
  if (!date) return null;
  return `${date}T${time || "00:00"}`;
}

function formatDueAt(dueAt) {
  if (!dueAt) return "Sem data definida";
  const normalized = dueAt.length === 16 ? `${dueAt}:00` : dueAt;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return dueAt.replace("T", " às ");
  }
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short"
  }).format(date);
}

function isOverdue(task) {
  return !!task.dueAt && !task.completed && new Date(task.dueAt).getTime() < Date.now();
}

function startEditTask(task) {
  editingTaskId = task.id;
  editingValue = task.title;
  const schedule = splitDueAt(task.dueAt);
  editingDate = schedule.date;
  editingTime = schedule.time;
  deleteConfirmId = null;
  renderTasks(window.currentTasks || []);

  requestAnimationFrame(() => {
    const input = document.querySelector(`[data-edit-input-id="${task.id}"]`);
    if (input) {
      input.focus();
      input.select();
    }
  });
}

function cancelEditTask() {
  editingTaskId = null;
  editingValue = "";
  editingDate = "";
  editingTime = "";
  renderTasks(window.currentTasks || []);
}

function askDeleteTask(id) {
  editingTaskId = null;
  deleteConfirmId = id;
  renderTasks(window.currentTasks || []);
}

function cancelDeleteTask() {
  deleteConfirmId = null;
  renderTasks(window.currentTasks || []);
}

async function saveTaskEdit(id) {
  const title = editingValue.trim();

  if (!title) {
    showMessage("O título não pode ficar vazio.", true);
    return;
  }

  try {
    await fetchJson(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        dueAt: buildDueAt(editingDate, editingTime)
      })
    });

    editingTaskId = null;
    editingValue = "";
    editingDate = "";
    editingTime = "";
    showMessage("Tarefa atualizada com sucesso.");
    fetchTasks();
  } catch (error) {
    showMessage(error.message, true);
  }
}

function createActionButton(text, className, onClick, type = "button") {
  const button = document.createElement("button");
  button.type = type;
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function createMeta(task) {
  const meta = document.createElement("div");
  meta.className = "task-meta";

  const schedule = document.createElement("span");
  schedule.className = `task-date ${isOverdue(task) ? "overdue" : ""}`;
  schedule.textContent = task.dueAt ? `⏰ ${formatDueAt(task.dueAt)}` : "⏰ Sem prazo";

  meta.appendChild(schedule);
  return meta;
}

function createTaskItem(task) {
  const li = document.createElement("li");
  li.className = "task-item";
  if (task.completed) li.classList.add("completed");
  if (isOverdue(task)) li.classList.add("overdue-card");

  if (editingTaskId === task.id) {
    li.classList.add("editing");

    const editContainer = document.createElement("div");
    editContainer.className = "edit-container";

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.maxLength = 255;
    editInput.value = editingValue;
    editInput.className = "edit-input";
    editInput.setAttribute("data-edit-input-id", task.id);
    editInput.addEventListener("input", (event) => {
      editingValue = event.target.value;
    });
    editInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        saveTaskEdit(task.id);
      }
      if (event.key === "Escape") {
        cancelEditTask();
      }
    });

    const scheduleRow = document.createElement("div");
    scheduleRow.className = "schedule-row edit-schedule-row";

    const dateGroup = document.createElement("div");
    dateGroup.className = "field-group";
    const dateLabel = document.createElement("label");
    dateLabel.textContent = "Data";
    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.className = "edit-date-input";
    dateInput.value = editingDate;
    dateInput.addEventListener("input", (event) => {
      editingDate = event.target.value;
    });
    dateGroup.appendChild(dateLabel);
    dateGroup.appendChild(dateInput);

    const timeGroup = document.createElement("div");
    timeGroup.className = "field-group";
    const timeLabel = document.createElement("label");
    timeLabel.textContent = "Hora";
    const timeInput = document.createElement("input");
    timeInput.type = "time";
    timeInput.className = "edit-time-input";
    timeInput.value = editingTime;
    timeInput.addEventListener("input", (event) => {
      editingTime = event.target.value;
    });
    timeGroup.appendChild(timeLabel);
    timeGroup.appendChild(timeInput);

    scheduleRow.appendChild(dateGroup);
    scheduleRow.appendChild(timeGroup);

    const hint = document.createElement("small");
    hint.className = "edit-hint";
    hint.textContent = "Enter salva • Esc cancela";

    editContainer.appendChild(editInput);
    editContainer.appendChild(scheduleRow);
    editContainer.appendChild(hint);

    const actions = document.createElement("div");
    actions.className = "actions";
    actions.appendChild(createActionButton("Salvar", "save-btn", () => saveTaskEdit(task.id)));
    actions.appendChild(createActionButton("Cancelar", "cancel-btn", cancelEditTask));

    li.appendChild(editContainer);
    li.appendChild(actions);
    return li;
  }

  if (deleteConfirmId === task.id) {
    li.classList.add("delete-confirm");

    const info = document.createElement("div");
    info.className = "delete-confirm-text";
    info.innerHTML = `<strong>Excluir tarefa?</strong><span>Essa ação não pode ser desfeita.</span>`;

    const actions = document.createElement("div");
    actions.className = "actions";
    actions.appendChild(createActionButton("Confirmar", "danger-btn", () => confirmDeleteTask(task.id)));
    actions.appendChild(createActionButton("Cancelar", "cancel-btn", cancelDeleteTask));

    li.appendChild(info);
    li.appendChild(actions);
    return li;
  }

  const content = document.createElement("div");
  content.className = "task-content";

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;
  title.title = "Clique para marcar/desmarcar";
  title.addEventListener("click", () => toggleTask(task.id));

  content.appendChild(title);
  content.appendChild(createMeta(task));

  const actions = document.createElement("div");
  actions.className = "actions";
  actions.appendChild(createActionButton("Editar", "edit-btn", () => startEditTask(task)));
  actions.appendChild(createActionButton("Excluir", "delete-btn", () => askDeleteTask(task.id)));

  li.appendChild(content);
  li.appendChild(actions);
  return li;
}

function renderTasks(tasks) {
  window.currentTasks = tasks;
  taskList.innerHTML = "";

  if (!tasks.length) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Nenhuma tarefa cadastrada ainda.";
    taskList.appendChild(empty);
    return;
  }

  tasks.forEach(task => taskList.appendChild(createTaskItem(task)));
}

async function fetchTasks() {
  try {
    const data = await fetchJson(API_URL);
    renderTasks(data);
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function createTask() {
  const title = taskInput.value.trim();
  if (!title) {
    showMessage("Digite uma tarefa antes de salvar.", true);
    return;
  }

  try {
    await fetchJson(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        dueAt: buildDueAt(taskDate.value, taskTime.value)
      })
    });

    taskInput.value = "";
    taskDate.value = "";
    taskTime.value = "";
    showMessage("Tarefa criada com sucesso.");
    fetchTasks();
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function toggleTask(id) {
  try {
    await fetchJson(`${API_URL}/${id}/toggle`, {
      method: "PATCH"
    });
    fetchTasks();
  } catch (error) {
    showMessage(error.message, true);
  }
}

async function confirmDeleteTask(id) {
  try {
    await fetchJson(`${API_URL}/${id}`, {
      method: "DELETE"
    });

    showMessage("Tarefa excluída com sucesso.");
    if (editingTaskId === id) cancelEditTask();
    deleteConfirmId = null;
    fetchTasks();
  } catch (error) {
    showMessage(error.message, true);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await createTask();
});

fetchTasks();
