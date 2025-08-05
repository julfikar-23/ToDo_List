const todoForm = document.querySelector(".todo-form");
const todoInput = document.getElementById("inputTodo");
const todoLists = document.getElementById("lists");
const messageElement = document.getElementById("message");
const taskCountElement = document.getElementById("taskCount");

const showMessage = (text, status) => {
  messageElement.textContent = text;
  messageElement.classList.add(`bg-${status}`);
  setTimeout(() => {
    messageElement.textContent = "";
    messageElement.classList.remove(`bg-${status}`);
  }, 1000);
};

const getTodosFromLocalStorage = () => {
  return localStorage.getItem("myTodos")
    ? JSON.parse(localStorage.getItem("myTodos"))
    : [];
};

const updateTaskCount = () => {
  const todos = getTodosFromLocalStorage();
  const total = todos.length;
  const completed = todos.filter(todo => todo.isCompleted).length;
  const pending = total - completed;

  document.getElementById("taskTotal").textContent = total;
  document.getElementById("taskCompleted").textContent = completed;
  document.getElementById("taskPending").textContent = pending;
};


const createTodo = (todoId, todoValue, isCompleted = false) => {
  const todoElement = document.createElement("li");
  todoElement.id = todoId;
  todoElement.classList.add("li-style");
  if (isCompleted) todoElement.classList.add("completed");
  todoElement.setAttribute("draggable", true);
  todoElement.innerHTML = `
    <span onclick="toggleComplete('${todoId}')">${todoValue}</span>
    <span>
      <button class="btn" onclick="editTodo('${todoId}')"><i class="fa fa-edit"></i></button>
      <button class="btn deleteButton"><i class="fa fa-trash"></i></button>
    </span>`;
  
  todoElement.querySelector(".deleteButton").addEventListener("click", () => deleteTodo(todoId));

  todoElement.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", todoId);
  });

  todoLists.appendChild(todoElement);
};

const addTodo = (e) => {
  e.preventDefault();
  const todoValue = todoInput.value;
  const todoId = Date.now().toString();
  createTodo(todoId, todoValue);
  showMessage("ToDo is added", "success");

  const todos = getTodosFromLocalStorage();
  todos.push({ todoId, todoValue, isCompleted: false });
  localStorage.setItem("myTodos", JSON.stringify(todos));

  updateTaskCount();
  todoInput.value = "";
};

const deleteTodo = (todoId) => {
  const selectedTodo = document.getElementById(todoId);
  todoLists.removeChild(selectedTodo);
  showMessage("ToDo is deleted", "danger");

  let todos = getTodosFromLocalStorage();
  todos = todos.filter((todo) => todo.todoId !== todoId);
  localStorage.setItem("myTodos", JSON.stringify(todos));

  updateTaskCount();
};

const toggleComplete = (todoId) => {
  const todos = getTodosFromLocalStorage();
  todos.forEach((todo) => {
    if (todo.todoId === todoId) {
      todo.isCompleted = !todo.isCompleted;
    }
  });
  localStorage.setItem("myTodos", JSON.stringify(todos));
  loadTodos();
};

const editTodo = (todoId) => {
  const todos = getTodosFromLocalStorage();
  const todoToEdit = todos.find((todo) => todo.todoId === todoId);
  const newTodoValue = prompt("Edit your todo", todoToEdit.todoValue);
  if (newTodoValue) {
    todoToEdit.todoValue = newTodoValue;
    localStorage.setItem("myTodos", JSON.stringify(todos));
    loadTodos();
  }
};

const loadTodos = () => {
  const todos = getTodosFromLocalStorage();
  todoLists.innerHTML = "";
  todos.forEach((todo) => {
    createTodo(todo.todoId, todo.todoValue, todo.isCompleted);
  });
  updateTaskCount();
};

const filterTodos = (filter) => {
  const todos = getTodosFromLocalStorage();
  let filtered = todos;
  if (filter === "completed") filtered = todos.filter(t => t.isCompleted);
  if (filter === "pending") filtered = todos.filter(t => !t.isCompleted);
  todoLists.innerHTML = "";
  filtered.forEach((todo) => createTodo(todo.todoId, todo.todoValue, todo.isCompleted));
};

const toggleTheme = () => {
  document.body.classList.toggle("light-theme");
  localStorage.setItem("theme", document.body.classList.contains("light-theme") ? "light" : "dark");
};

if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light-theme");
}

todoForm.addEventListener("submit", addTodo);
window.addEventListener("DOMContentLoaded", loadTodos);

todoLists.addEventListener("dragover", (e) => e.preventDefault());
todoLists.addEventListener("drop", (e) => {
  e.preventDefault();
  const draggedId = e.dataTransfer.getData("text/plain");
  const draggedEl = document.getElementById(draggedId);
  todoLists.appendChild(draggedEl);
});
