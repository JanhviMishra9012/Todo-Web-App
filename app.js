const addTodoBtn = document.getElementById("addTodoBtn");
const inputTag = document.getElementById("todoInput");
const todoListUl = document.getElementById("todoList");
const remaining = document.getElementById("remaining-count");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const emptyState = document.getElementById("emptyState");
const progressBar = document.getElementById("progressBar");
const toast = document.getElementById("toast");

let currentFilter = "all";
let todos = [];
let todosString = localStorage.getItem("todos");
if (todosString) todos = JSON.parse(todosString);

// Set date in header
const dateEl = document.getElementById("header-date");
dateEl.textContent = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

// Toast notification (replaces alert/confirm)
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

// Update stats row + progress bar + remaining count
function updateStats() {
  const total = todos.length;
  const done = todos.filter(t => t.isCompleted).length;
  const left = total - done;
  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-remaining").textContent = left;
  document.getElementById("stat-done").textContent = done;
  remaining.textContent = left;
  progressBar.style.width = total > 0 ? `${(done / total) * 100}%` : "0%";
}

// Return todos based on active filter
function getFiltered() {
  if (currentFilter === "active") return todos.filter(t => !t.isCompleted);
  if (currentFilter === "completed") return todos.filter(t => t.isCompleted);
  return todos;
}

// Render todo list
const populateTodos = () => {
  const filtered = getFiltered();
  todoListUl.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.add("visible");
  } else {
    emptyState.classList.remove("visible");
    filtered.forEach(todo => {
      const li = document.createElement("li");
      li.id = todo.id;
      li.className = `todo-item ${todo.isCompleted ? "completed" : ""}`;
      li.innerHTML = `
        <input type="checkbox" class="todo-checkbox" id="cb-${todo.id}" ${todo.isCompleted ? "checked" : ""}>
        <label class="checkbox-label" for="cb-${todo.id}">
          <svg class="checkmark" viewBox="0 0 12 12" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="1.5,6 4.5,9 10.5,3"/>
          </svg>
        </label>
        <div class="priority-dot"></div>
        <span class="todo-text">${todo.title}</span>
        <button class="delete-btn" aria-label="Delete task">
          <svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
          </svg>
        </button>
      `;
      todoListUl.appendChild(li);

      // Checkbox toggle
      const cb = li.querySelector(".todo-checkbox");
      cb.addEventListener("change", () => {
        todos = todos.map(t => t.id === todo.id ? { ...t, isCompleted: cb.checked } : t);
        localStorage.setItem("todos", JSON.stringify(todos));
        updateStats();
        populateTodos();
        if (cb.checked) showToast("✓ Task completed!");
      });

      // Delete with slide-out animation
      li.querySelector(".delete-btn").addEventListener("click", () => {
        li.style.opacity = "0";
        li.style.transform = "translateX(20px)";
        li.style.transition = "all 0.2s ease";
        setTimeout(() => {
          todos = todos.filter(t => t.id !== todo.id);
          localStorage.setItem("todos", JSON.stringify(todos));
          updateStats();
          populateTodos();
          showToast("Task removed");
        }, 200);
      });
    });
  }

  updateStats();
};

// Add task
addTodoBtn.addEventListener("click", () => {
  const text = inputTag.value.trim();
  if (text.length < 4) {
    showToast("⚠ Task must be at least 4 characters");
    inputTag.style.borderColor = "rgba(248,113,113,0.5)";
    setTimeout(() => inputTag.style.borderColor = "", 1500);
    return;
  }
  todos.push({ id: "todo-" + Date.now(), title: text, isCompleted: false });
  inputTag.value = "";
  localStorage.setItem("todos", JSON.stringify(todos));
  populateTodos();
  showToast("Task added!");
});

// Enter key support
inputTag.addEventListener("keydown", e => {
  if (e.key === "Enter") addTodoBtn.click();
});

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    populateTodos();
  });
});

// Clear completed
clearCompletedBtn.addEventListener("click", () => {
  const count = todos.filter(t => t.isCompleted).length;
  if (count === 0) { showToast("No completed tasks to clear"); return; }
  todos = todos.filter(t => !t.isCompleted);
  localStorage.setItem("todos", JSON.stringify(todos));
  populateTodos();
  showToast(`Cleared ${count} completed task${count > 1 ? "s" : ""}`);
});

// Initial render
populateTodos();