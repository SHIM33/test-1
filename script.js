class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentDate = new Date();
        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
        
        this.initializeElements();
        this.bindEvents();
        this.renderTasks();
        this.renderCalendar();
        this.setDefaultDate();
    }

    initializeElements() {
        // 폼 요소들
        this.taskForm = document.getElementById('taskForm');
        this.taskInput = document.getElementById('taskInput');
        this.taskDate = document.getElementById('taskDate');
        
        // 뷰 전환 요소들
        this.toggleBtns = document.querySelectorAll('.toggle-btn');
        this.listView = document.getElementById('listView');
        this.calendarView = document.getElementById('calendarView');
        
        // 리스트 뷰 요소들
        this.taskList = document.getElementById('taskList');
        
        // 달력 뷰 요소들
        this.calendarDays = document.getElementById('calendarDays');
        this.currentMonthElement = document.getElementById('currentMonth');
        this.prevMonthBtn = document.getElementById('prevMonth');
        this.nextMonthBtn = document.getElementById('nextMonth');
    }

    bindEvents() {
        // 폼 제출 이벤트
        this.taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // 뷰 전환 이벤트
        this.toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchView(btn.dataset.view);
            });
        });

        // 달력 네비게이션 이벤트
        this.prevMonthBtn.addEventListener('click', () => {
            this.changeMonth(-1);
        });

        this.nextMonthBtn.addEventListener('click', () => {
            this.changeMonth(1);
        });
    }

    setDefaultDate() {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        this.taskDate.value = `${year}-${month}-${day}`;
    }

    addTask() {
        const text = this.taskInput.value.trim();
        const date = this.taskDate.value;
        
        if (!text || !date) return;

        const task = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.renderCalendar();
        
        // 폼 초기화
        this.taskInput.value = '';
        this.setDefaultDate();
        this.taskInput.focus();
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.saveTasks();
        this.renderTasks();
        this.renderCalendar();
    }

    toggleTask(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.renderCalendar();
        }
    }

    editTask(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (!task) return;

        const newText = prompt('할 일을 수정하세요:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            this.saveTasks();
            this.renderTasks();
            this.renderCalendar();
        }
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    switchView(viewType) {
        // 버튼 상태 변경
        this.toggleBtns.forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');

        // 뷰 변경
        if (viewType === 'list') {
            this.listView.classList.add('active');
            this.calendarView.classList.remove('active');
        } else {
            this.listView.classList.remove('active');
            this.calendarView.classList.add('active');
            this.renderCalendar();
        }
    }

    renderTasks() {
        this.taskList.innerHTML = '';
        
        // 날짜별로 정렬
        const sortedTasks = [...this.tasks].sort((a, b) => {
            if (a.date === b.date) {
                return new Date(a.createdAt) - new Date(b.createdAt);
            }
            return a.date.localeCompare(b.date);
        });

        sortedTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.taskList.appendChild(taskElement);
        });
    }

    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskDiv.dataset.taskId = task.id;

        const date = new Date(task.date);
        const formattedDate = `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;

        taskDiv.innerHTML = `
            <div class="task-content">
                <div class="task-text">${task.text}</div>
                <div class="task-date">${formattedDate}</div>
            </div>
            <div class="task-actions">
                <button class="task-btn complete-btn" onclick="todoApp.toggleTask(${task.id})">
                    ${task.completed ? '취소' : '완료'}
                </button>
                <button class="task-btn edit-btn" onclick="todoApp.editTask(${task.id})">
                    수정
                </button>
                <button class="task-btn delete-btn" onclick="todoApp.deleteTask(${task.id})">
                    삭제
                </button>
            </div>
        `;

        return taskDiv;
    }

    changeMonth(delta) {
        this.currentMonth += delta;
        
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        } else if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        
        this.renderCalendar();
    }

    renderCalendar() {
        this.currentMonthElement.textContent = `${this.currentYear}년 ${this.currentMonth + 1}월`;
        
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        this.calendarDays.innerHTML = '';
        
        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            
            const dayElement = this.createCalendarDay(currentDate);
            this.calendarDays.appendChild(dayElement);
        }
    }

    createCalendarDay(date) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';
        
        const isCurrentMonth = date.getMonth() === this.currentMonth;
        const isToday = this.isToday(date);
        
        if (!isCurrentMonth) {
            dayDiv.classList.add('other-month');
        }
        
        if (isToday) {
            dayDiv.classList.add('today');
        }
        
        const dayNumber = document.createElement('div');
        dayNumber.className = 'day-number';
        dayNumber.textContent = date.getDate();
        
        const dayTasks = document.createElement('div');
        dayTasks.className = 'day-tasks';
        
        // 해당 날짜의 할일들 가져오기
        const dateString = this.formatDate(date);
        const tasksForDay = this.tasks.filter(task => task.date === dateString);
        
        tasksForDay.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.className = 'day-task';
            taskElement.textContent = task.text;
            taskElement.title = task.text;
            dayTasks.appendChild(taskElement);
        });
        
        dayDiv.appendChild(dayNumber);
        dayDiv.appendChild(dayTasks);
        
        return dayDiv;
    }

    isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }

    formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}

// 앱 초기화
const todoApp = new TodoApp(); 