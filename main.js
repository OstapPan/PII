const TableBody = document.getElementById("Students");
const addBtn = document.getElementById("Addbth");
const addWindow = document.getElementById("Addwindow");
const warningWindow = document.getElementById("Warningwindow")
const editWindow = document.getElementById("Editwindow");
const overlay = document.getElementById("overlay");
const closeBtnAdd = document.getElementById("closeBtnAdd");
const closeBthEdit = document.getElementById("closeBtnEdit");
const closeBthWarning = document.getElementById("closeBtnWarning");
const StartDel = document.getElementById("StartDelete");
const CloseAdd = document.getElementById("CloseAdd");
const CloseWarning = document.getElementById("CloseWarning");
const CloseEdit = document.getElementById("CloseEdit");

const WarningText = document.getElementById("WarningText");
const AddForm = document.getElementById("AddForm");
const ItemDeleting = document.getElementById("WarningForm");
const ItemEditing = document.getElementById("EditForm");

let currentPage = 1;
const rowsPerPage = 5;
let allStudents = []; // Глобальний масив для зберігання даних із сервера

let rowToDeleteId = null;
let rowToEditId = null;

const API_URL = "http://127.0.0.1:8000/api.php";

// ================= ІНІЦІАЛІЗАЦІЯ SERVICE WORKER =================
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log("Service Worker registered"))
        .catch(err => console.log(err));
}

// ================= РОБОТА З СЕРВЕРОМ (FETCH) =================
async function sendData(data, serverMethod) {
    const res = await fetch(API_URL, {
        method: serverMethod,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        throw new Error(`HTTP error: ${res.status}`);
    }
    return await res.json();
}

async function fetchStudents() {
    try {
        const res = await fetch(API_URL, { method: "GET" });
        const result = await res.json();
        
        if (result.status === "ok") {
            allStudents = result.data; // Зберігаємо дані в пам'яті
            paginateTable(); // Оновлюємо таблицю
        }
    } catch (err) {
        console.error("Помилка завантаження студентів:", err);
    }
}

// ================= ДОПОМІЖНІ ФУНКЦІЇ =================
function normalizeName(str) {
    return str.trim()
        .replace(/\s+/g, " ")
        .replace(/-+/g, "-")
        .replace(/\s*-\s*/g, "-")
        .replace(/\s*'\s*/g, "'")
        .replace(/'+/g, "'")
        .toLowerCase()
        .replace(/(^|\s|-)\S/g, (char) => char.toUpperCase());
}

function isValidName(str) {
    const regex = /^[A-Za-zА-ЯІЇЄҐа-яіїєґ]+([ \-'][A-Za-zА-ЯІЇЄҐа-яіїєґ]+)*$/;
    return regex.test(str);
}

function validateInput(input, value, message) {
    if (!isValidName(value)) {
        input.setCustomValidity(message);
        input.reportValidity();
        input.style.borderColor = "red";
        return false;
    } else {
        input.setCustomValidity("");
        input.style.borderColor = "black";
        return true;
    }
}

function clearError(input) {
    input.addEventListener("input", () => {
        input.setCustomValidity("");
        input.style.borderColor = "black";
    });
}
["Name", "Surname", "EName", "ESurname"].forEach(id => clearError(document.getElementById(id)));

// ================= УПРАВЛІННЯ МОДАЛЬНИМИ ВІКНАМИ =================
function openModalAdd() {
    AddForm.reset();
    addWindow.classList.add("active");
    overlay.classList.add("active");
}

function closeModalAdd() {
    addWindow.classList.remove("active");
    overlay.classList.remove("active");
}

function openModalWarning(id, fullName) {
    rowToDeleteId = id;
    WarningText.textContent = `Are you sure you want to delete user ${fullName}?`;
    warningWindow.classList.add("active");
    overlay.classList.add("active");
}

function closeModalWarning() {
    rowToDeleteId = null;
    warningWindow.classList.remove("active");
    overlay.classList.remove("active");
}

function openModalEdit(id) {
    rowToEditId = id;
    const student = allStudents.find(s => s.id == id);
    
    if (student) {
        document.querySelector("#EName").value = student.name;
        document.querySelector("#ESurname").value = student.surname;
        document.querySelector("#EGroup").value = student.student_group; // У БД це поле student_group
        document.querySelector("#EBirthday").value = student.birthday;
        document.querySelector("#EGender").value = student.gender;
        
        editWindow.classList.add("active");
        overlay.classList.add("active");
    }
}

function closeModalEdit() {
    rowToEditId = null;
    editWindow.classList.remove("active");
    overlay.classList.remove("active");
}

// Події закриття/відкриття
addBtn.addEventListener("click", openModalAdd);
closeBtnAdd.addEventListener("click", closeModalAdd);
CloseAdd.addEventListener("click", closeModalAdd);
closeBthWarning.addEventListener("click", closeModalWarning);
CloseWarning.addEventListener("click", closeModalWarning);
closeBthEdit.addEventListener("click", closeModalEdit);
CloseEdit.addEventListener("click", closeModalEdit);
overlay.addEventListener("click", () => {
    closeModalAdd(); closeModalWarning(); closeModalEdit();
});

// ================= ОБРОБКА ФОРМ (CRUD) =================

// ДОДАВАННЯ (POST)
AddForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const Nameinput = document.getElementById("Name");
    const Surnameinput = document.getElementById("Surname");
    const Name = normalizeName(Nameinput.value);
    const Surname = normalizeName(Surnameinput.value);

    if (!validateInput(Nameinput, Name, "Введіть ім'я правильно без чисел та спец символів") ||
        !validateInput(Surnameinput, Surname, "Введіть прізвище правильно  без чисел та спец символів")) return;

    const Group = document.getElementById("Group").value;
    const Gender = document.getElementById("Gender").value;
    const Birthday = document.getElementById("Birthday").value;

    const birthDate = new Date(Birthday);
    const age = new Date().getFullYear() - birthDate.getFullYear();
    document.getElementById("Birthday").style.borderColor = "black";
     clearError(document.getElementById("Birthday"));
     if (isNaN(age) || age < 18) {
        document.getElementById("Birthday").style.borderColor = "red";
         document.getElementById("Birthday").setCustomValidity("повинен бути 18+");
         document.getElementById("Birthday").reportValidity();
        return;
    }

    const data = {
        name: Name,
        surname: Surname,
        group: Group, // Відправляємо як group, бо PHP чекає $data['group']
        birthday: Birthday,
        gender: Gender
    };

    try {
        await sendData(data, "POST");
        closeModalAdd();
        await fetchStudents(); // Оновлюємо дані з сервера
    } catch (err) {
        console.error("Помилка:", err);
        alert("Не вдалося додати студента!");
    }
});

// РЕДАГУВАННЯ (PUT)
ItemEditing.addEventListener("submit", async function(event) {
    event.preventDefault();

    const EnameInput = document.getElementById("EName");
    const ESurnameInput = document.getElementById("ESurname");
    const Name = normalizeName(EnameInput.value);
    const Surname = normalizeName(ESurnameInput.value);
    const BirthdayInput =  document.getElementById("EBirthday");

    if (!validateInput(EnameInput, Name, "Невірне ім'я") || 
        !validateInput(ESurnameInput, Surname, "Невірне прізвище")) return;

    let birthdayval = document.getElementById("EBirthday").value;
    let age = new Date().getFullYear() - new Date(birthdayval).getFullYear();

    if (isNaN(age) || age < 18) {
       BirthdayInput.style.borderColor = "red";
       BirthdayInput.setCustomValidity("повинен бути 18+");
        return;
    }

    const data = {
        id: rowToEditId, // Передаємо ID запису в БД
        name: Name,
        surname: Surname,
        group: document.querySelector("#EGroup").value,
        birthday: birthdayval,
        gender: document.querySelector("#EGender").value
    };

    try {
        await sendData(data, "PUT");
        closeModalEdit();
        await fetchStudents(); // Оновлюємо дані з сервера
    } catch (err) {
        console.error("Помилка:", err);
        alert("Не вдалося оновити студента!");
    }
});

// ВИДАЛЕННЯ (DELETE)
ItemDeleting.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!rowToDeleteId) return;

    try{ 
        await sendData({ id: rowToDeleteId }, "DELETE");
        closeModalWarning();
        await fetchStudents(); // Оновлюємо дані з сервера після видалення
    } catch (err) {
        console.error("Помилка:", err);
        alert("Не вдалося видалити студента!");
    }
});

// ================= РЕНДЕР ТАБЛИЦІ ТА ПАГІНАЦІЯ =================
function paginateTable() {
    TableBody.innerHTML = "";
    
    // Створення заголовка
    const headerRow = document.createElement("tr");
    headerRow.innerHTML = `
        <th><input type="checkbox"></th>
        <th>Group</th>
        <th>Name</th>
        <th>Gender</th>
        <th>Birthday</th>
        <th>Status</th>
        <th>Options</th>
    `;
    TableBody.appendChild(headerRow);

    // Розрахунок пагінації
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageStudents = allStudents.slice(start, end);

    pageStudents.forEach(student => {
        let row = document.createElement("tr");
        row.dataset.id = student.id;

        const tdCheckbox = document.createElement("td");
        tdCheckbox.innerHTML = `<input type="checkbox">`;
        row.appendChild(tdCheckbox);

        const fullName = `${student.name} ${student.surname}`;

        // Зверніть увагу, що поле групи з БД приходить як student_group
        const cells = [student.student_group, fullName, student.gender, student.birthday];
        
        cells.forEach(text => {
            const td = document.createElement("td");
            td.textContent = text;
            row.appendChild(td);
        });

        const status = document.createElement("td");
        status.textContent = "offline";
        row.appendChild(status);

        const tdActions = document.createElement("td");
        
        const editBtn = document.createElement("button");
        editBtn.textContent = "✏️";
        editBtn.className = "tableBth";
        editBtn.addEventListener("click", () => openModalEdit(student.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "X";
        deleteBtn.className = "tableBth";
        deleteBtn.addEventListener("click", () => openModalWarning(student.id, fullName));

        tdActions.appendChild(editBtn);
        tdActions.appendChild(deleteBtn);
        row.appendChild(tdActions);

        TableBody.appendChild(row);
    });

    updatePaginationButtons(allStudents.length);
}

function updatePaginationButtons(totalRows) {
    const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;

    // Скидаємо сторінку, якщо після видалення вона стала порожньою
    if (currentPage > totalPages) {
        currentPage = totalPages;
        paginateTable();
        return;
    }

    // Оновлення логіки кнопок (залежить від вашої розмітки HTML)
    // Приклад спрощеної пагінації для 4 кнопок
    for (let i = 1; i <= 4; i++) {
        let btn = document.getElementById(`butbox${i}`);
        if (btn) {
            btn.textContent = i;
            btn.style.display = (i <= totalPages) ? "inline-block" : "none";
            btn.onclick = () => { currentPage = i; paginateTable(); };
        }
    }
}

document.getElementById("prevbutbox").onclick = () => {
    if (currentPage > 1) {
        currentPage--;
        paginateTable();
    }
};

document.getElementById("nextbutbox").onclick = () => {
    const totalPages = Math.ceil(allStudents.length / rowsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        paginateTable();
    }
};

// ================= ЗАПУСК =================
// При завантаженні сторінки одразу отримуємо дані з бази
fetchStudents();