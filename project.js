(function() {
    // ----- storage key -----
    const STORAGE_KEY = 'projectTasksData';

    // ----- load from localStorage -----
    function loadTasks() {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          return [];
        }
      }
      return [];
    }

    // ----- save to localStorage -----
    function saveTasks(tasks) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    // ----- state -----
    let tasks = loadTasks();

    // ----- DOM refs -----
    const form = document.getElementById('taskForm');
    const taskTitle = document.getElementById('taskTitle');
    const employeeName = document.getElementById('employeeName');
    const taskStatus = document.getElementById('taskStatus');
    const tbody = document.getElementById('taskTableBody');
    const totalTasksSpan = document.getElementById('totalTasks');
    const doneTasksSpan = document.getElementById('doneTasks');
    const pendingTasksSpan = document.getElementById('pendingTasks');
    const taskCountBadge = document.getElementById('taskCountBadge');
    const clearAllBtn = document.getElementById('clearAllBtn');

    // ----- helpers -----
    function generateId() {
      return Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
    }

    // ----- render table + stats -----
    function render() {
      // update stats
      const total = tasks.length;
      const done = tasks.filter(t => t.status === 'done').length;
      const pending = total - done;

      totalTasksSpan.textContent = total;
      doneTasksSpan.textContent = done;
      pendingTasksSpan.textContent = pending;
      taskCountBadge.textContent = total;

      // render table rows
      if (total === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-msg">📭 No tasks yet. Add one!</td></tr>`;
        return;
      }

      let html = '';
      tasks.forEach((task, index) => {
        const isDone = task.status === 'done';
        const rowClass = isDone ? 'task-done' : '';
        const statusBadgeClass = isDone ? 'badge done' : 'badge';
        const statusText = isDone ? '✅ Done' : '⏳ Pending';

        html += `
          <tr class="${rowClass}">
            <td><strong>${escapeHtml(task.title)}</strong></td>
            <td>${escapeHtml(task.employee)}</td>
            <td><span class="${statusBadgeClass}">${statusText}</span></td>
            <td>
              <div class="actions-cell">
                <button class="btn-sm done-btn" data-index="${index}" data-action="toggle">${isDone ? '↩ Undo' : '✓ Done'}</button>
                <button class="btn-sm delete-btn" data-index="${index}" data-action="delete">✕</button>
              </div>
            </td>
          </tr>
        `;
      });
      tbody.innerHTML = html;

      // attach event listeners to action buttons (event delegation on tbody)
      // we use direct binding because tbody is re-created each render
      tbody.querySelectorAll('button[data-action]').forEach(btn => {
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          const index = parseInt(this.getAttribute('data-index'), 10);
          const action = this.getAttribute('data-action');
          if (isNaN(index)) return;

          if (action === 'toggle') {
            toggleTaskStatus(index);
          } else if (action === 'delete') {
            deleteTask(index);
          }
        });
      });
    }

    // simple escape to prevent XSS (though content is safe)
    function escapeHtml(text) {
      if (!text) return '';
      const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };
      return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    // ----- CRUD operations -----
    function addTask(title, employee, status) {
      const newTask = {
        id: generateId(),
        title: title.trim(),
        employee: employee.trim(),
        status: status || 'pending',
        createdAt: new Date().toISOString()
      };
      tasks.push(newTask);
      saveTasks(tasks);
      render();
    }

    function toggleTaskStatus(index) {
      if (index < 0 || index >= tasks.length) return;
      const task = tasks[index];
      task.status = (task.status === 'done') ? 'pending' : 'done';
      saveTasks(tasks);
      render();
    }

    function deleteTask(index) {
      if (index < 0 || index >= tasks.length) return;
      if (confirm(`Delete task "${tasks[index].title}"?`)) {
        tasks.splice(index, 1);
        saveTasks(tasks);
        render();
      }
    }

    function clearAllTasks() {
      if (tasks.length === 0) return;
      if (confirm('Delete ALL tasks permanently?')) {
        tasks = [];
        saveTasks(tasks);
        render();
      }
    }

    // ----- form submit -----
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      const title = taskTitle.value.trim();
      const employee = employeeName.value.trim();
      const status = taskStatus.value;

      if (!title || !employee) {
        alert('Please enter both task title and employee name.');
        return;
      }

      addTask(title, employee, status);
      form.reset();
      // set default status to 'pending' after reset
      taskStatus.value = 'pending';
      // focus on title for fast addition
      taskTitle.focus();
    });

    // ----- clear all -----
    clearAllBtn.addEventListener('click', clearAllTasks);

    // ----- initial render -----
    render();

    // optional: if form reset, ensure status default
    form.addEventListener('reset', function() {
      taskStatus.value = 'pending';
    });

    // auto-focus on load
    taskTitle.focus();

  })();