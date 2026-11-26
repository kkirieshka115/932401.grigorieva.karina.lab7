const isHomePage = document.body.classList.contains('page-home');
const isDepartmentPage = document.body.classList.contains('page-department');

if (isHomePage) {
    async function renderDepartmentsMenu() {
        const list = document.getElementById('departmentsList');
        const res = await fetch('/api/departments');
        const departments = await res.json();

        const depHtml = departments.map(dep => `
      <a href="/department.html?department_id=${dep.id}" class="dep-btn">
        <div class="dep-btn-left">
          <span class="dep-num">0${dep.id}</span>
          <div>
            <div class="dep-name">${dep.name}</div>
            <div class="dep-hint">${dep.description}</div>
          </div>
        </div>
        <span class="dep-arrow">Открыть отдел &rarr;</span>
      </a>
    `).join('');

        const allBtnHtml = `
      <a href="/department.html" class="dep-btn">
        <div class="dep-btn-left">
          <span class="dep-num">05</span>
          <div>
            <div class="dep-name">Вся команда студии</div>
            <div class="dep-hint">Общий список сотрудников по всем направлениям</div>
          </div>
        </div>
        <span class="dep-arrow">Открыть всё &rarr;</span>
      </a>
    `;

        list.innerHTML = depHtml + allBtnHtml;
    }

    renderDepartmentsMenu();
}

if (isDepartmentPage) {
    const params = new URLSearchParams(window.location.search);
    const currentDepId = params.get('department_id') || '';

    const depMeta = document.getElementById('depMeta');
    const depTitle = document.getElementById('depTitle');
    const depDesc = document.getElementById('depDesc');
    const rawApiLink = document.getElementById('rawApiLink');

    const alertBox = document.getElementById('alertBox');
    const formHeading = document.getElementById('formHeading');
    const employeeForm = document.getElementById('employeeForm');
    const editIdInput = document.getElementById('editIdInput');
    const fullNameInput = document.getElementById('fullNameInput');
    const departmentSelect = document.getElementById('departmentSelect');
    const salaryInput = document.getElementById('salaryInput');
    const submitBtn = document.getElementById('submitBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const employeesList = document.getElementById('employeesList');
    const empCounter = document.getElementById('empCounter');

    let departmentsMap = {};

    function showAlert(text, type = 'error') {
        alertBox.textContent = text;
        alertBox.className = `alert ${type}`;
        setTimeout(() => {
            alertBox.classList.add('hidden');
        }, 4500);
    }

    async function initDepartmentPage() {
        const depRes = await fetch('/api/departments');
        const departments = await depRes.json();

        departmentSelect.innerHTML = '';
        departments.forEach(d => {
            departmentsMap[d.id] = d;
            const opt = document.createElement('option');
            opt.value = d.id;
            opt.textContent = d.name;
            departmentSelect.appendChild(opt);
        });

        if (currentDepId !== '') {
            const depObj = departmentsMap[Number(currentDepId)];
            depMeta.textContent = 'Направление студии';
            depTitle.textContent = depObj ? depObj.name : 'Отдел';
            depDesc.textContent = depObj ? depObj.description : '';
            departmentSelect.value = currentDepId;
            rawApiLink.href = `/api/employees?department_id=${encodeURIComponent(currentDepId)}`;
        } else {
            depMeta.textContent = 'Все подразделения';
            depTitle.textContent = 'Вся команда Maison de Lys';
            depDesc.textContent = 'Полный состав специалистов цветочного дома по всем направлениям';
            rawApiLink.href = '/api/employees';
        }

        await loadEmployees();
    }

    async function loadEmployees() {
        const apiUrl = currentDepId !== ''
            ? `/api/employees?department_id=${encodeURIComponent(currentDepId)}`
            : '/api/employees';

        const res = await fetch(apiUrl);
        const data = await res.json();

        if (!res.ok) {
            showAlert(data.error, 'error');
            return;
        }

        empCounter.textContent = `${data.length} чел.`;

        if (data.length === 0) {
            employeesList.innerHTML = `<div class="empty-state">В этом отделе пока нет сотрудников. Добавьте первого через форму выше.</div>`;
            return;
        }

        employeesList.innerHTML = data.map((emp, index) => {
            const depName = departmentsMap[emp.department_id]
                ? departmentsMap[emp.department_id].name
                : 'Отдел не указан';
            const num = String(index + 1).padStart(2, '0');

            return `
        <div class="emp-row">
          <div class="emp-id">${num}</div>
          <div class="emp-name">${emp.full_name}</div>
          <div class="emp-dep-tag">${depName}</div>
          <div class="emp-salary">${Number(emp.salary).toLocaleString('ru-RU')} ₽</div>
          <div class="row-btns">
            <button class="btn-row" onclick="editEmployee(${emp.id})">Изменить</button>
            <button class="btn-row del" onclick="deleteEmployee(${emp.id})">Удалить</button>
          </div>
        </div>
      `;
        }).join('');
    }

    employeeForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const payload = {
            full_name: fullNameInput.value,
            department_id: Number(departmentSelect.value),
            salary: Number(salaryInput.value)
        };

        const editId = editIdInput.value;
        const isEdit = editId !== '';
        const url = isEdit ? `/api/employees/${editId}` : '/api/employees';
        const method = isEdit ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok) {
            showAlert(data.error, 'error');
            return;
        }

        showAlert(
            isEdit ? `Данные сотрудника «${data.full_name}» обновлены` : `Сотрудник «${data.full_name}» добавлен`,
            'success'
        );
        resetForm();
        loadEmployees();
    });

    window.editEmployee = async function (id) {
        const res = await fetch(`/api/employees/${id}`);
        if (!res.ok) return;
        const emp = await res.json();

        editIdInput.value = emp.id;
        fullNameInput.value = emp.full_name;
        departmentSelect.value = emp.department_id;
        salaryInput.value = emp.salary;

        formHeading.textContent = `Редактирование карточки сотрудника`;
        submitBtn.textContent = 'Сохранить';
        cancelBtn.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    function resetForm() {
        editIdInput.value = '';
        fullNameInput.value = '';
        salaryInput.value = '';
        if (currentDepId !== '') {
            departmentSelect.value = currentDepId;
        }
        formHeading.textContent = 'Добавить сотрудника';
        submitBtn.textContent = 'Добавить';
        cancelBtn.classList.add('hidden');
    }

    cancelBtn.addEventListener('click', resetForm);

    window.deleteEmployee = async function (id) {
        const res = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (!res.ok) {
            showAlert(data.error, 'error');
            return;
        }

        showAlert('Сотрудник удалён из списка', 'success');
        if (editIdInput.value === String(id)) resetForm();
        loadEmployees();
    };

    initDepartmentPage();
}