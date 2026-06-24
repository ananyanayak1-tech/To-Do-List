// Task Manager - JavaScript
// All tasks are stored in localStorage for persistence

// DOM Elements
const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const taskCount = document.getElementById('taskCount');
const completedCount = document.getElementById('completedCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const clearCompletedSection = document.getElementById('clearCompletedSection');
const filterBtns = document.querySelectorAll('.filter-btn');

// State
let tasks = [];
let currentFilter = 'all';

// Initialize app
function init() {
    loadTasks();
    renderTasks();
    updateStats();
    setMinDate();
}

// Set minimum date to today for due date input
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    dueDateInput.setAttribute('min', today);
}

// Load tasks from localStorage
function loadTasks() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        try {
            tasks = JSON.parse(stored);
        } catch (e) {
            tasks = [];
        }
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Add new task
function addTask() {
    const text = taskInput.value.trim();
    
    if (!text) {
        taskInput.focus();
        taskInput.style.borderColor = '#fc8181';
        setTimeout(() => {
            taskInput.style.borderColor = '#e2e8f0';
        }, 1000);
        return;
    }

    const dueDate = dueDateInput.value || null;

    const task = {
        id: generateId(),
        text: text,
        completed: false,
        dueDate: dueDate,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(task); // Add to beginning of array
    saveTasks();
    renderTasks();
    updateStats();

    // Clear inputs
    taskInput.value = '';
    dueDateInput.value = '';
    taskInput.focus();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

// Clear all completed tasks
function clearCompleted() {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
    updateStats();
}

// Filter tasks
function filterTasks(filter) {
    currentFilter = filter;
    
    // Update active filter button
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    renderTasks();
}

// Get filtered tasks
function getFilteredTasks() {
    switch (currentFilter) {
        case 'pending':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        default:
            return tasks;
    }
}

// Check due date status
function getDueDateStatus(dueDate) {
    if (!dueDate) return { status: '', dateClass: '', display: '' };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    const display = due.toLocaleDateString('en-US', options);
    
    if (diffDays < 0) {
        return { status: 'overdue', dateClass: 'overdue-date', display: `Overdue: ${display}` };
    } else if (diffDays <= 2) {
        return { status: 'due-soon', dateClass: 'due-soon-date', display: `Due: ${display}` };
    } else {
        return { status: '', dateClass: '', display: `Due: ${display}` };
    }
}

// Render tasks
function renderTasks() {
    const filtered = getFilteredTasks();
    
    if (filtered.length === 0) {
        taskList.innerHTML = '';
        emptyState.style.display = 'block';
        
        if (currentFilter === 'pending') {
            emptyState.querySelector('p').textContent = 'No pending tasks. Great job!';
        } else if (currentFilter === 'completed') {
            emptyState.querySelector('p').textContent = 'No completed tasks yet.';
        } else {
            emptyState.querySelector('p').textContent = 'No tasks yet. Add your first task above!';
        }
    } else {
        emptyState.style.display = 'none';
        
        taskList.innerHTML = filtered.map(task => {
            const dueDateInfo = getDueDateStatus(task.dueDate);
            const statusClass = task.completed ? 'completed' : dueDateInfo.status;
            
            return `
                <li class="task-item ${statusClass}" data-id="${task.id}">
                    <input 
                        type="checkbox" 
                        class="task-checkbox" 
                        ${task.completed ? 'checked' : ''}
                        onchange="toggleTask('${task.id}')"
                        aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}"
                    >
                    <div class="task-content">
                        <span class="task-text">${escapeHtml(task.text)}</span>
                        ${task.dueDate ? `<div class="task-due-date ${dueDateInfo.dateClass}">${dueDateInfo.display}</div>` : ''}
                    </div>
                    <button 
                        class="delete-btn" 
                        onclick="deleteTask('${task.id}')"
                        aria-label="Delete task"
                        title="Delete task"
                    >×</button>
                </li>
            `;
        }).join('');
    }
    
    // Show/hide clear completed button
    const hasCompleted = tasks.some(t => t.completed);
    clearCompletedSection.style.display = hasCompleted ? 'block' : 'none';
}

// Update task statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    taskCount.textContent = `${total} task${total !== 1 ? 's' : ''} (${pending} pending)`;
    completedCount.textContent = `${completed} completed`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterTasks(btn.dataset.filter);
    });
});

clearCompletedBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to delete all completed tasks?')) {
        clearCompleted();
    }
});

// Initialize the app
init();