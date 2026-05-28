const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');
const filterSelect = document.getElementById('filter-status');
const spinner = document.getElementById('spinner');
const errorMessage = document.getElementById('error-message');
const darkModeToggle = document.getElementById('dark-mode-toggle');

const STORAGE_KEY = 'minhas_tarefas';
const DARK_MODE_KEY = 'dark_mode_preference';

let tasks = [];

function loadDarkModePreference() {
    const savedPreference = localStorage.getItem(DARK_MODE_KEY);
    
    if (savedPreference === 'dark') {
        document.body.classList.add('dark');
        updateToggleIcon('dark');
    } else if (savedPreference === 'light') {
        document.body.classList.remove('dark');
        updateToggleIcon('light');
    } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
            document.body.classList.add('dark');
            updateToggleIcon('dark');
        } else {
            document.body.classList.remove('dark');
            updateToggleIcon('light');
        }
    }
}

function updateToggleIcon(theme) {
    const iconSpan = darkModeToggle.querySelector('.toggle-icon');
    if (theme === 'dark') {
        iconSpan.textContent = '☀️';
    } else {
        iconSpan.textContent = '🌙';
    }
}

function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark');
    
    if (isDark) {
        localStorage.setItem(DARK_MODE_KEY, 'dark');
        updateToggleIcon('dark');
    } else {
        localStorage.setItem(DARK_MODE_KEY, 'light');
        updateToggleIcon('light');
    }
}

function loadFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY);
    
    if (stored === null) {
        tasks = [];
        return [];
    }
    
    try {
        const parsed = JSON.parse(stored);
        tasks = Array.isArray(parsed) ? parsed : [];
        return tasks;
    } catch (e) {
        tasks = [];
        return [];
    }
}

function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
    taskList.innerHTML = '';
    
    tasks.forEach((task, index) => {
        const taskElement = createTaskElement(task, index);
        taskList.appendChild(taskElement);
    });
    
    applyFilter();
}

function createTaskElement(task, index) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.setAttribute('data-status', task.completed ? 'concluida' : 'pendente');
    li.setAttribute('data-index', index);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = task.completed;

    const taskInfo = document.createElement('div');
    taskInfo.className = 'task-info';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    titleSpan.textContent = task.title;

    const taskMeta = document.createElement('div');
    taskMeta.className = 'task-meta';

    const dateSpan = document.createElement('span');
    const createdDate = task.createdAt || new Date().toLocaleDateString('pt-BR');
    dateSpan.innerHTML = `📅 Criada em: ${createdDate}`;

    const badgeSpan = document.createElement('span');
    badgeSpan.className = `status-badge ${task.completed ? 'concluida' : 'pendente'}`;
    badgeSpan.textContent = task.completed ? '✔️ Concluída' : '⏳ Pendente';

    taskMeta.appendChild(dateSpan);
    taskMeta.appendChild(badgeSpan);

    taskInfo.appendChild(titleSpan);
    taskInfo.appendChild(taskMeta);

    li.appendChild(checkbox);
    li.appendChild(taskInfo);

    checkbox.addEventListener('change', function() {
        tasks[index].completed = this.checked;
        saveToStorage();
        
        li.setAttribute('data-status', tasks[index].completed ? 'concluida' : 'pendente');
        badgeSpan.className = `status-badge ${tasks[index].completed ? 'concluida' : 'pendente'}`;
        badgeSpan.textContent = tasks[index].completed ? '✔️ Concluída' : '⏳ Pendente';
        
        applyFilter();
    });

    return li;
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    taskInput.classList.add('input-error');
    
    setTimeout(() => {
        errorMessage.classList.remove('show');
        taskInput.classList.remove('input-error');
    }, 3000);
}

function hideError() {
    errorMessage.classList.remove('show');
    taskInput.classList.remove('input-error');
}

function showSpinner() {
    spinner.classList.add('active');
    addBtn.disabled = true;
    taskInput.disabled = true;
}

function hideSpinner() {
    spinner.classList.remove('active');
    addBtn.disabled = false;
    taskInput.disabled = false;
    taskInput.focus();
}

function validateInput(taskTitle) {
    if (!taskTitle || taskTitle.trim() === '') {
        showError('❌ Por favor, digite uma tarefa!');
        return false;
    }
    
    if (taskTitle.length > 100) {
        showError('📝 A tarefa deve ter no máximo 100 caracteres!');
        return false;
    }
    
    if (taskTitle.length < 3) {
        showError('✏️ A tarefa deve ter pelo menos 3 caracteres!');
        return false;
    }
    
    hideError();
    return true;
}

function addTask() {
    const taskTitle = taskInput.value;
    
    if (!validateInput(taskTitle)) {
        return;
    }
    
    showSpinner();
    
    setTimeout(() => {
        const today = new Date();
        const formattedDate = `${today.getDate().toString().padStart(2, '0')}/${(today.getMonth() + 1).toString().padStart(2, '0')}`;
        
        const newTask = {
            id: Date.now(),
            title: taskTitle.trim(),
            completed: false,
            createdAt: formattedDate
        };
        
        tasks.push(newTask);
        saveToStorage();
        
        renderTasks();
        
        taskInput.value = '';
        hideSpinner();
        
        const filterValue = filterSelect.value;
        if (filterValue === 'concluidas') {
            filterSelect.value = 'todas';
        }
        applyFilter();
        
        const lastTask = taskList.lastElementChild;
        if (lastTask) {
            lastTask.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 500);
}

function applyFilter() {
    const filterValue = filterSelect.value;
    const taskElements = document.querySelectorAll('.task-item');
    
    taskElements.forEach(element => {
        const status = element.getAttribute('data-status');
        
        if (filterValue === 'todas') {
            element.classList.remove('hidden');
        } else if (filterValue === 'pendentes' && status === 'pendente') {
            element.classList.remove('hidden');
        } else if (filterValue === 'concluidas' && status === 'concluida') {
            element.classList.remove('hidden');
        } else {
            element.classList.add('hidden');
        }
    });
}

function initializeDefaultTasks() {
    if (tasks.length === 0) {
        const defaultTasks = [
            {
                id: 1,
                title: '🔹 Revisar layout do header e footer',
                completed: false,
                createdAt: new Date().toLocaleDateString('pt-BR')
            },
            {
                id: 2,
                title: '✅ Estruturar HTML semântico',
                completed: true,
                createdAt: new Date().toLocaleDateString('pt-BR')
            }
        ];
        
        tasks = defaultTasks;
        saveToStorage();
    }
}

loadFromStorage();
initializeDefaultTasks();
renderTasks();
loadDarkModePreference();

darkModeToggle.addEventListener('click', toggleDarkMode);
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && !addBtn.disabled) {
        addTask();
    }
});
filterSelect.addEventListener('change', applyFilter);

taskInput.addEventListener('input', function() {
    if (this.value.trim() !== '') {
        hideError();
    }
});