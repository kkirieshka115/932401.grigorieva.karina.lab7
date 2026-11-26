const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'maison_de_lys.db');
const db = new sqlite3.Database(dbPath);

function runQuery(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, changes: this.changes });
        });
    });
}

function getAll(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

function getOne(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

async function initDb() {
    await runQuery('PRAGMA foreign_keys = ON');

    await runQuery(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL
    )
  `);

    await runQuery(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      department_id INTEGER NOT NULL,
      salary REAL NOT NULL CHECK (salary >= 0),
      FOREIGN KEY (department_id) REFERENCES departments(id)
    )
  `);

    const depCount = await getOne('SELECT COUNT(*) as cnt FROM departments');
    if (depCount.cnt === 0) {
        await runQuery(`
      INSERT INTO departments (id, name, description) VALUES
      (1, 'Флористика и декор', 'Создание монобукетов из редких сортов лилий и арт-оформление пространств'),
      (2, 'Закупки и оранжерея', 'Работа с лучшими плантациями, контроль свежести и селекция сортов'),
      (3, 'Клиентский сервис и доставка', 'Персональный консьерж-сервис и бережная логистика по городу'),
      (4, 'Медиа-команда и SMM', 'Визуальная эстетика соцсетей, съёмка Reels, арт-дирекшн и работа с брендом')
    `);
    }

    const empCount = await getOne('SELECT COUNT(*) as cnt FROM employees');
    if (empCount.cnt === 0) {
        await runQuery(`
      INSERT INTO employees (full_name, department_id, salary) VALUES
      ('Воронцова Алина Сергеевна', 4, 165000),
      ('Белов Арсений Дмитриевич', 4, 140000),
      ('Крылова Валерия Андреевна', 4, 125000),
      ('Соловьёва Полина Игоревна', 1, 150000),
      ('Громов Никита Алексеевич', 1, 120000),
      ('Лебедева София Павловна', 2, 135000),
      ('Орлов Максим Викторович', 3, 110000)
    `);
    }
}

async function getEmployees(departmentId) {
    if (departmentId !== undefined && departmentId !== '') {
        return await getAll(
            'SELECT id, full_name, department_id, salary FROM employees WHERE department_id = ? ORDER BY salary DESC',
            [departmentId]
        );
    }
    return await getAll(
        'SELECT id, full_name, department_id, salary FROM employees ORDER BY salary DESC'
    );
}

async function getEmployeeById(id) {
    return await getOne(
        'SELECT id, full_name, department_id, salary FROM employees WHERE id = ?',
        [id]
    );
}

async function createEmployee(fullName, departmentId, salary) {
    const result = await runQuery(
        'INSERT INTO employees (full_name, department_id, salary) VALUES (?, ?, ?)',
        [fullName, departmentId, salary]
    );
    return await getEmployeeById(result.id);
}

async function updateEmployee(id, fullName, departmentId, salary) {
    const result = await runQuery(
        'UPDATE employees SET full_name = ?, department_id = ?, salary = ? WHERE id = ?',
        [fullName, departmentId, salary, id]
    );
    if (result.changes === 0) return null;
    return await getEmployeeById(id);
}

async function deleteEmployee(id) {
    const result = await runQuery('DELETE FROM employees WHERE id = ?', [id]);
    return result.changes > 0;
}

async function getDepartments() {
    return await getAll('SELECT id, name, description FROM departments ORDER BY id ASC');
}

module.exports = {
    initDb,
    getEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getDepartments
};