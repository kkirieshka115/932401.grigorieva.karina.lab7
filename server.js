const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function validateEmployee(body) {
    const { full_name, department_id, salary } = body;

    if (!full_name || typeof full_name !== 'string' || full_name.trim() === '') {
        return 'Укажите ФИО сотрудника (full_name).';
    }

    const depId = Number(department_id);
    if (!Number.isInteger(depId) || depId <= 0) {
        return 'Некорректный ID отдела (department_id).';
    }

    const sal = Number(salary);
    if (salary === undefined || salary === '' || isNaN(sal) || sal < 0) {
        return 'Зарплата (salary) не может быть меньше 0.';
    }

    return null;
}

app.get('/api/departments', async (req, res) => {
    try {
        const departments = await db.getDepartments();
        res.json(departments);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка сервера при получении отделов' });
    }
});

app.get('/api/employees', async (req, res) => {
    try {
        const { department_id } = req.query;

        if (department_id !== undefined && department_id !== '') {
            const depId = Number(department_id);
            if (!Number.isInteger(depId) || depId <= 0) {
                return res.status(400).json({
                    error: 'Некорректный параметр department_id. Требуется положительное целое число.'
                });
            }
            const employees = await db.getEmployees(depId);
            return res.json(employees);
        }

        const employees = await db.getEmployees();
        res.json(employees);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка базы данных при чтении сотрудников' });
    }
});

app.get('/api/employees/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Некорректный ID сотрудника' });
    }

    try {
        const employee = await db.getEmployeeById(id);
        if (!employee) {
            return res.status(404).json({ error: 'Сотрудник не найден' });
        }
        res.json(employee);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка базы данных' });
    }
});

app.post('/api/employees', async (req, res) => {
    const errorMsg = validateEmployee(req.body);
    if (errorMsg) {
        return res.status(400).json({ error: errorMsg });
    }

    try {
        const { full_name, department_id, salary } = req.body;
        const created = await db.createEmployee(
            full_name.trim(),
            Number(department_id),
            Number(salary)
        );
        res.status(201).json(created);
    } catch (err) {
        if (err.message && err.message.includes('FOREIGN KEY')) {
            return res.status(400).json({ error: 'Отдел с таким department_id не существует' });
        }
        res.status(500).json({ error: 'Ошибка при создании записи' });
    }
});

app.put('/api/employees/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Некорректный ID сотрудника' });
    }

    const errorMsg = validateEmployee(req.body);
    if (errorMsg) {
        return res.status(400).json({ error: errorMsg });
    }

    try {
        const { full_name, department_id, salary } = req.body;
        const updated = await db.updateEmployee(
            id,
            full_name.trim(),
            Number(department_id),
            Number(salary)
        );
        if (!updated) {
            return res.status(404).json({ error: 'Сотрудник не найден' });
        }
        res.json(updated);
    } catch (err) {
        if (err.message && err.message.includes('FOREIGN KEY')) {
            return res.status(400).json({ error: 'Отдел с таким department_id не существует' });
        }
        res.status(500).json({ error: 'Ошибка при обновлении записи' });
    }
});

app.delete('/api/employees/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Некорректный ID сотрудника' });
    }

    try {
        const deleted = await db.deleteEmployee(id);
        if (!deleted) {
            return res.status(404).json({ error: 'Сотрудник не найден' });
        }
        res.json({ message: 'Сотрудник удалён', id });
    } catch (err) {
        res.status(500).json({ error: 'Ошибка при удалении записи' });
    }
});

db.initDb()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Maison de Lys — сервер запущен: http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Ошибка инициализации SQLite:', err);
    });