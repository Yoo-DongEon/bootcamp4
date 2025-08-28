// --- 상태 관리 ---
let currentDate = new Date();
let todos = {};

// --- DOM 요소 가져오기 ---
const dateDisplay = document.getElementById('current-date');
const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-todo-btn');
const todoList = document.getElementById('todo-list');
const prevDayBtn = document.getElementById('prev-day-btn');
const nextDayBtn = document.getElementById('next-day-btn');
const datePickerModal = document.getElementById('date-picker-modal');
const dateListContainer = document.getElementById('date-list-container');
const closeModalBtn = document.getElementById('close-modal-btn');
const goToTodayBtn = document.getElementById('go-to-today-btn');


// --- 핵심 기능 함수 ---

/**
 * 기능 1: 날짜를 화면에 표시하고 UI를 전체적으로 업데이트하는 함수
 */
function render() {
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    dateDisplay.textContent = currentDate.toLocaleDateString('ko-KR', options);

    const dateKey = formatDate(currentDate);
    const currentTodos = todos[dateKey] || [];

    todoList.innerHTML = ''; 

    currentTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        const span = document.createElement('span');
        span.textContent = todo.text;

        const completeBtn = document.createElement('button');
        completeBtn.className = 'complete-btn';
        completeBtn.textContent = '✔️';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️';
        
        li.appendChild(span);
        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);
        todoList.appendChild(li);
    });
    
    if (currentTodos.length >= 5) {
        todoInput.disabled = true;
        addBtn.disabled = true;
        todoInput.placeholder = "하루에 5개까지 추가할 수 있습니다.";
    } else {
        todoInput.disabled = false;
        addBtn.disabled = false;
        todoInput.placeholder = "새로운 일정을 입력하세요...";
    }
}

/**
 * FR1: 일정을 추가하는 함수
 */
function addTodo() {
    const text = todoInput.value.trim();
    if (text === '') {
        alert('내용을 입력해주세요.');
        return;
    }
    const dateKey = formatDate(currentDate);
    if (!todos[dateKey]) {
        todos[dateKey] = [];
    }
    if (todos[dateKey].length >= 5) {
        alert('일정은 하루에 5개까지만 추가할 수 있습니다.');
        return;
    }
    const newTodo = { id: Date.now(), text: text, completed: false };
    todos[dateKey].push(newTodo);
    todoInput.value = '';
    saveTodos();
    render();
}

/**
 * FR2: 일정을 삭제하는 함수
 */
function deleteTodo(id) {
    const dateKey = formatDate(currentDate);
    todos[dateKey] = todos[dateKey].filter(todo => todo.id !== id);
    saveTodos();
    render();
}

/**
 * 기능 3: 일정의 완료 상태를 변경하는 함수
 */
function toggleComplete(id) {
    const dateKey = formatDate(currentDate);
    const todo = todos[dateKey].find(todo => todo.id === id);
    if (todo) {
        todo.completed = !todo.completed;
    }
    saveTodos();
    render();
}

/**
 * 기능 4: 날짜를 변경하는 함수
 */
function changeDate(direction) {
    currentDate.setDate(currentDate.getDate() + direction);
    render();
}

/**
 * 기능 5: 날짜 선택 모달을 여는 함수 (수정됨)
 */
function openDatePicker() {
    dateListContainer.innerHTML = '';
    const today = new Date();
    const todayKey = formatDate(today);
    
    const optionsForTodayBtn = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
    goToTodayBtn.textContent = today.toLocaleDateString('ko-KR', optionsForTodayBtn) + ' (오늘)';

    for (let i = -365; i <= 365; i++) {
        const date = new Date(); // 매번 오늘 날짜를 기준으로 새로 계산
        date.setDate(today.getDate() + i);

        const dateItem = document.createElement('div');
        dateItem.className = 'date-item';
        
        const itemDateKey = formatDate(date);
        dateItem.dataset.date = itemDateKey;
        
        // 오늘 날짜인 경우, ID와 클래스를 부여
        if (itemDateKey === todayKey) {
            dateItem.id = 'today-in-list';
            dateItem.classList.add('today-highlight');
        }

        const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
        dateItem.textContent = date.toLocaleString('ko-KR', options);
        dateListContainer.appendChild(dateItem);
    }
    
    datePickerModal.classList.remove('hidden');

    // (추가) 오늘 날짜 요소로 스크롤 이동
    const todayElement = document.getElementById('today-in-list');
    if (todayElement) {
        todayElement.scrollIntoView({ block: 'center' }); // 오늘 날짜가 목록 중앙에 오도록 스크롤
    }
}

/**
 * 기능 6: 날짜 선택 모달을 닫는 함수
 */
function closeDatePicker() {
    datePickerModal.classList.add('hidden');
}

// --- 보조 함수 및 이벤트 리스너 ---

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function initializeApp() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
    
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    prevDayBtn.addEventListener('click', () => changeDate(-1));
    nextDayBtn.addEventListener('click', () => changeDate(1));

    todoList.addEventListener('click', (e) => {
        const li = e.target.closest('.todo-item');
        if (!li) return;
        const id = Number(li.dataset.id);
        if (e.target.classList.contains('delete-btn')) {
            deleteTodo(id);
        } else if (e.target.classList.contains('complete-btn')) {
            toggleComplete(id);
        }
    });

    dateDisplay.addEventListener('click', openDatePicker);
    closeModalBtn.addEventListener('click', closeDatePicker);
    datePickerModal.addEventListener('click', (e) => {
        if (e.target === datePickerModal) {
            closeDatePicker();
        }
    });

    dateListContainer.addEventListener('click', (e) => {
        const dateItem = e.target.closest('.date-item');
        if (dateItem) {
            const [year, month, day] = dateItem.dataset.date.split('-').map(Number);
            currentDate = new Date(year, month - 1, day);
            closeDatePicker();
            render();
        }
    });
    
    goToTodayBtn.addEventListener('click', () => {
        currentDate = new Date();
        closeDatePicker();
        render();
    });
    
    render();
}

// --- 앱 실행 ---
initializeApp();