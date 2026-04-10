document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed');

    // App State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all'; // 'all', 'active', 'completed'

    // Initialize App
    function init() {
        renderTodos();
        updateStats();
        setupEventListeners();
    }

    // Save to LocalStorage
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateStats();
    }

    // Event Listeners
    function setupEventListeners() {
        todoForm.addEventListener('submit', handleAddTodo);
        todoList.addEventListener('click', handleTodoAction);
        todoList.addEventListener('change', handleTodoToggle);
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTodos();
            });
        });

        clearCompletedBtn.addEventListener('click', clearCompleted);
    }

    // Add New Todo
    function handleAddTodo(e) {
        e.preventDefault();
        const text = todoInput.value.trim();
        
        if (!text) return;

        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        todos.unshift(newTodo);
        saveTodos();
        
        // Reset input
        todoInput.value = '';
        
        // Return to 'all' or 'active' filter if in 'completed' to see the new task
        if (currentFilter === 'completed') {
            document.querySelector('[data-filter="all"]').click();
        } else {
            renderTodos();
        }
    }

    // Handle Delete or Other Actions
    function handleTodoAction(e) {
        if (e.target.closest('.delete-btn')) {
            const button = e.target.closest('.delete-btn');
            const id = button.dataset.id;
            const li = button.closest('li');
            
            // Add animation class before removal
            li.classList.add('fadeOut');
            
            li.addEventListener('animationend', () => {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodos();
            });
        }
    }

    // Handle Checkbox Toggle
    function handleTodoToggle(e) {
        if (e.target.classList.contains('checkbox')) {
            const id = e.target.dataset.id;
            todos = todos.map(todo => {
                if (todo.id === id) {
                    return { ...todo, completed: e.target.checked };
                }
                return todo;
            });
            saveTodos();
            
            // Update UI class without full re-render for smooth experience
            const li = e.target.closest('li');
            if (e.target.checked) {
                li.classList.add('completed');
            } else {
                li.classList.remove('completed');
            }
            
            // Re-render if filtering is active to remove from current view
            if (currentFilter !== 'all') {
                setTimeout(renderTodos, 300);
            }
        }
    }

    // Clear Completed
    function clearCompleted() {
        const completedItems = todoList.querySelectorAll('.completed');
        completedItems.forEach(item => item.classList.add('fadeOut'));
        
        setTimeout(() => {
            todos = todos.filter(todo => !todo.completed);
            saveTodos();
            renderTodos();
        }, 300);
    }

    // Get Filtered Todos
    function getFilteredTodos() {
        switch (currentFilter) {
            case 'active':
                return todos.filter(todo => !todo.completed);
            case 'completed':
                return todos.filter(todo => todo.completed);
            default:
                return todos;
        }
    }

    // Render Todos to DOM
    function renderTodos() {
        const filteredTodos = getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            let message = "No tasks found.";
            let icon = "fa-clipboard-list";
            
            if (currentFilter === 'all' && todos.length === 0) {
                message = "You're all caught up! Enjoy your day.";
                icon = "fa-face-smile-wink";
            } else if (currentFilter === 'active') {
                message = "No active tasks.";
            } else if (currentFilter === 'completed') {
                message = "No completed tasks yet.";
            }
            
            todoList.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid ${icon}"></i>
                    <p>${message}</p>
                </div>
            `;
            return;
        }

        todoList.innerHTML = filteredTodos.map((todo, index) => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}" style="animation-delay: ${index * 0.05}s">
                <input type="checkbox" class="checkbox" data-id="${todo.id}" ${todo.completed ? 'checked' : ''} aria-label="Mark task as completed">
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" data-id="${todo.id}" aria-label="Delete task">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </li>
        `).join('');
    }

    // Update Stats and UI elements
    function updateStats() {
        const activeCount = todos.filter(todo => !todo.completed).length;
        const hasCompleted = todos.some(todo => todo.completed);
        
        taskCount.textContent = activeCount;
        
        if (hasCompleted) {
            clearCompletedBtn.classList.remove('hidden');
        } else {
            clearCompletedBtn.classList.add('hidden');
        }
    }

    // Utility: XSS Protection
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    }

    // Start App
    init();
});
