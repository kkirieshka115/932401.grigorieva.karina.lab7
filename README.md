<img width="1920" height="986" alt="Maison de Lys — Команда и отделы, группа Вкладки окна  — Яндекс Браузер 30 11 2026 12_12_44" src="https://github.com/user-attachments/assets/0083b1ed-5141-47e1-8943-925a0945228a" />
<img width="1920" height="992" alt="Maison de Lys — Команда и отделы, группа Вкладки окна  — Яндекс Браузер 30 11 2026 12_13_50" src="https://github.com/user-attachments/assets/811e1113-fd1d-4964-8718-c4bbdf742216" />
<img width="1920" height="992" alt="Команда отдела — Maison de Lys, группа Вкладки окна  — Яндекс Браузер 30 11 2026 12_14_30" src="https://github.com/user-attachments/assets/31995417-48d2-43f3-b7a3-d1f791311193" />

# Лабораторная работа №7. Реляционная база данных (SQLite) и CRUD в Express

**Выполнила:** Григорьева Карина, группа 932401  
**Вариант 15:** «Сотрудники и отделы» (**Maison de Lys**)

## О проекте
Веб-приложение для управления отделами и сотрудниками цветочного дома с хранением данных в реляционной БД SQLite и полным циклом CRUD-операций (создание, чтение, обновление, удаление).

**Стек технологий:** Node.js, Express, SQLite 3 (`sqlite3`), HTML5, CSS3, JavaScript (Fetch API).

## Структура проекта и назначение файлов
* `db.js` — модуль работы с базой данных SQLite: включает проверку внешних ключей (`PRAGMA foreign_keys = ON`), создаёт таблицы `departments` и `employees`, заполняет начальные данные и реализует функции CRUD (`getEmployees`, `createEmployee`, `updateEmployee`, `deleteEmployee` и др.).
* `server.js` — главный серверный файл (Express, порт `3000`). Раздаёт статику из `public/`, связывает REST API маршруты (`/api/employees`, `/api/departments`) с функциями из `db.js` и выполняет серверную валидацию (например, запрещает `salary < 0`).
* `maison_de_lys.db` — файл реляционной базы данных SQLite, в котором физически хранятся таблицы и записи на диске.
* `package.json` — паспорт проекта: метаданные и список зависимостей (`express`, `sqlite3`).
* `package-lock.json` — фиксирует точные версии установленных пакетов для воспроизводимой установки через `npm install`.
* `.gitignore` — исключает служебные директории (`node_modules/`, `.vs/`) при загрузке проекта на GitHub.
* `public/index.html` — главная страница студии *Maison de Lys* с навигацией и выбором отделов.
* `public/department.html` — страница управления штатом отдела (или всей студии): форма добавления/редактирования сотрудника, список команды и ссылка на `API JSON`.
* `public/app.js` — клиентский JavaScript: отправляет `GET`, `POST`, `PUT`, `DELETE` запросы через `fetch`, сопоставляет `department_id` с названиями отделов для отображения пользователю и выводит уведомления.
* `public/style.css` — стили оформления интерфейса, шрифты, кнопки и адаптивная вёрстка.
* `public/lilies.jpg` — фоновое изображение лилий для главной страницы.

## База данных и API-маршруты
В таблице `employees` хранится только внешний ключ `department_id` (`FOREIGN KEY (department_id) REFERENCES departments(id)`) без дублирования названия отдела (соблюдена 3-я нормальная форма).

* `GET /api/departments` — список всех отделов из справочника `departments`.
* `GET /api/employees` — все сотрудники, отсортированные по убыванию зарплаты (`ORDER BY salary DESC`).
* `GET /api/employees?department_id=1` — фильтрация сотрудников по выбранному отделу.
* `GET /api/employees/:id` — получение одного сотрудника по ID (`404 Not Found`, если не найден).
* `POST /api/employees` — добавление нового сотрудника (`201 Created`; `400 Bad Request`, если `salary < 0`).
* `PUT /api/employees/:id` — обновление данных сотрудника.
* `DELETE /api/employees/:id` — удаление сотрудника из базы данных.

## Сценарий проверки
Создание сотрудника в отдел `1`, попытка передать несуществующий `department_id: 999` и отрицательную зарплату, обновление и удаление записи:

```text
POST /api/employees {"full_name":"Романова Ева Александровна","department_id":1,"salary":135000}
  -> 201 {"id":9,"full_name":"Романова Ева Александровна","department_id":1,"salary":135000}

POST /api/employees {"full_name":"Тест Внешнего Ключа","department_id":999,"salary":90000}
  -> 400 {"error":"Указанный отдел (department_id) не существует."}

POST /api/employees {"full_name":"Иванов Иван","department_id":1,"salary":-5000}
  -> 400 {"error":"Зарплата (salary) не может быть меньше 0."}

PUT /api/employees/9 {"full_name":"Романова Ева Александровна","department_id":1,"salary":145000}
  -> 200 {"id":9,"full_name":"Романова Ева Александровна","department_id":1,"salary":145000}

DELETE /api/employees/9 -> 200 {"message":"Сотрудник успешно удалён","id":9}
DELETE /api/employees/9 -> 404 {"error":"Сотрудник не найден"}
```

Пример ответа `GET /api/employees?department_id=1` (сортировка по убыванию зарплаты, без дублирования названия отдела):

```json
[
  {
    "id": 4,
    "full_name": "Соловьёва Полина Игоревна",
    "department_id": 1,
    "salary": 150000
  },
  {
    "id": 5,
    "full_name": "Громов Никита Алексеевич",
    "department_id": 1,
    "salary": 120000
  }
]
```

## Запуск проекта
1. Установить зависимости: `npm install`
2. Запустить сервер: `node server.js`
3. Открыть в браузере: `http://localhost:3000`
