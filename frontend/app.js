const API_URL = 'http://localhost:5000/api/todos';

// DOM Elements
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const descriptionInput = document.getElementById('descriptionInput');
const dateInput = document.getElementById('dateInput');
const priorityInput = document.getElementById('priorityInput');
const searchInput = document.getElementById('searchInput');
const filterPriority = document.getElementById('filterPriority');
const filterDate = document.getElementById('filterDate');
const sortBy = document.getElementById('sortBy');
const sortOrder = document.getElementById('sortOrder');
const todoList = document.getElementById('todoList');
const filterBtn = document.getElementById('filterBtn');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');

let todos = [];

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  loadTodos();
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  todoForm.addEventListener('submit', handleAddTodo);
  filterBtn.addEventListener('click', handleFilter);
  clearFiltersBtn.addEventListener('click', handleClearFilters);
  searchInput.addEventListener('input', debounce(handleFilter, 300));
}

// Debounce function for search
function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

// Load todos from API
async function loadTodos() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    todos = data.todos || [];
    renderTodos(todos);
  } catch (error) {
    console.error('Error loading todos:', error);
    showNotification('Error loading todos: ' + error.message, 'error');
    todoList.innerHTML = '<p class="no-todos">Failed to load todos. Make sure the server is running.</p>';
  }
}

// Handle add todo
async function handleAddTodo(e) {
  e.preventDefault();

  if (!todoInput.value.trim() || !dateInput.value) {
    showNotification('Please fill in all required fields', 'error');
    return;
  }

  const newTodo = {
    todoname: todoInput.value.trim(),
    description: descriptionInput.value.trim(),
    date: dateInput.value,
    priority: priorityInput.value
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTodo)
    });

    if (!response.ok) throw new Error('Failed to create todo');

    showNotification('Todo created successfully', 'success');
    todoForm.reset();
    loadTodos();
  } catch (error) {
    console.error('Error creating todo:', error);
    showNotification('Error creating todo', 'error');
  }
}

// Handle filter
async function handleFilter() {
  const params = new URLSearchParams();

  if (searchInput.value.trim()) {
    params.append('search', searchInput.value.trim());
  }
  if (filterPriority.value) {
    params.append('priority', filterPriority.value);
  }
  if (filterDate.value) {
    params.append('date', filterDate.value);
  }
  if (sortBy.value) {
    params.append('sortBy', sortBy.value);
  }
  if (sortOrder.value) {
    params.append('order', sortOrder.value);
  }

  try {
    const url = params.toString() ? `${API_URL}?${params.toString()}` : API_URL;
    const response = await fetch(url);
    const data = await response.json();
    todos = data.todos || [];
    renderTodos(todos);
  } catch (error) {
    console.error('Error filtering todos:', error);
    showNotification('Error filtering todos', 'error');
  }
}

// Handle clear filters
function handleClearFilters() {
  searchInput.value = '';
  filterPriority.value = '';
  filterDate.value = '';
  sortBy.value = 'created_at';
  sortOrder.value = 'DESC';
  loadTodos();
}

// Render todos
function renderTodos(todosArray) {
  todoList.innerHTML = '';

  if (todosArray.length === 0) {
    todoList.innerHTML = '<p class="no-todos">No todos found. Create one to get started!</p>';
    return;
  }

  todosArray.forEach(todo => {
    const todoItem = createTodoElement(todo);
    todoList.appendChild(todoItem);
  });
}

// Create todo element
function createTodoElement(todo) {
  const div = document.createElement('div');
  div.className = 'todo-item';
  div.innerHTML = `
    <div class="todo-header">
      <h3>${escapeHtml(todo.todoname)}</h3>
      <span class="priority-badge priority-${todo.priority}">${todo.priority.toUpperCase()}</span>
    </div>
    <p class="todo-description">${escapeHtml(todo.description || 'No description')}</p>
    <div class="todo-footer">
      <span class="todo-date">📅 ${new Date(todo.date).toLocaleDateString()}</span>
      <div class="todo-actions">
        <button class="btn-edit" onclick="openEditModal(${todo.id}, '${escapeHtml(todo.todoname)}', '${escapeHtml(todo.description || '')}', '${todo.date}', '${todo.priority}')">Edit</button>
        <button class="btn-delete" onclick="handleDeleteTodo(${todo.id})">Delete</button>
      </div>
    </div>
  `;
  return div;
}

// Handle delete todo
async function handleDeleteTodo(id) {
  if (confirm('Are you sure you want to delete this todo?')) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete todo');

      showNotification('Todo deleted successfully', 'success');
      loadTodos();
    } catch (error) {
      console.error('Error deleting todo:', error);
      showNotification('Error deleting todo', 'error');
    }
  }
}

// Open edit modal
function openEditModal(id, todoname, description, date, priority) {
  const modal = document.getElementById('editModal');
  document.getElementById('editTodoId').value = id;
  document.getElementById('editTodoname').value = todoname;
  document.getElementById('editDescription').value = description;
  document.getElementById('editDate').value = date;
  document.getElementById('editPriority').value = priority;
  modal.style.display = 'block';
}

// Close modal
function closeModal() {
  const modal = document.getElementById('editModal');
  modal.style.display = 'none';
}

// Handle update todo
async function handleUpdateTodo() {
  const id = document.getElementById('editTodoId').value;
  const todoname = document.getElementById('editTodoname').value.trim();
  const description = document.getElementById('editDescription').value.trim();
  const date = document.getElementById('editDate').value;
  const priority = document.getElementById('editPriority').value;

  if (!todoname || !date) {
    showNotification('Please fill in all required fields', 'error');
    return;
  }

  const updatedTodo = { todoname, description, date, priority };

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedTodo)
    });

    if (!response.ok) throw new Error('Failed to update todo');

    showNotification('Todo updated successfully', 'success');
    closeModal();
    loadTodos();
  } catch (error) {
    console.error('Error updating todo:', error);
    showNotification('Error updating todo', 'error');
  }
}

// Show notification
function showNotification(message, type) {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Close modal when clicking outside
window.addEventListener('click', (e) => {
  const modal = document.getElementById('editModal');
  if (e.target === modal) {
    closeModal();
  }
});
