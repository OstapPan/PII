const TableBody = document.querySelector("table#Students");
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
let onlineUsers = new Set();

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
            if (TableBody) {
                paginateTable();
            }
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
    if (!input) return;
    input.addEventListener("input", () => {
        input.setCustomValidity("");
        input.style.borderColor = "black";
    });
}
["Name", "Surname", "EName", "ESurname"].forEach(id => clearError(document.getElementById(id)));

function normalizeStatusName(name) {
    return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function isStudentOnline(fullName) {
    return onlineUsers.has(normalizeStatusName(fullName));
}

function updateStatusIndicators() {
    document.querySelectorAll('.status-dot[data-student-name]').forEach(dot => {
        const isOnline = isStudentOnline(dot.dataset.studentName);
        dot.classList.toggle('online', isOnline);
        dot.classList.toggle('offline', !isOnline);
        dot.title = isOnline ? 'online' : 'offline';
        dot.setAttribute('aria-label', isOnline ? 'online' : 'offline');
    });
}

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
if (addBtn) addBtn.addEventListener("click", openModalAdd);
if (closeBtnAdd) closeBtnAdd.addEventListener("click", closeModalAdd);
if (CloseAdd) CloseAdd.addEventListener("click", closeModalAdd);
if (closeBthWarning) closeBthWarning.addEventListener("click", closeModalWarning);
if (CloseWarning) CloseWarning.addEventListener("click", closeModalWarning);
if (closeBthEdit) closeBthEdit.addEventListener("click", closeModalEdit);
if (CloseEdit) CloseEdit.addEventListener("click", closeModalEdit);
if (overlay) overlay.addEventListener("click", () => {
    closeModalAdd(); closeModalWarning(); closeModalEdit();
});

// ================= ОБРОБКА ФОРМ (CRUD) =================

// ДОДАВАННЯ (POST)
if (AddForm) AddForm.addEventListener("submit", async function(event) {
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
if (ItemEditing) ItemEditing.addEventListener("submit", async function(event) {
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
if (ItemDeleting) ItemDeleting.addEventListener("submit", async function(event) {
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
        const statusDot = document.createElement("span");
        const isOnline = isStudentOnline(fullName);
        statusDot.className = `status-dot ${isOnline ? 'online' : 'offline'}`;
        statusDot.dataset.studentName = fullName;
        statusDot.title = isOnline ? "online" : "offline";
        statusDot.setAttribute("aria-label", isOnline ? "online" : "offline");
        status.appendChild(statusDot);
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

const prevPageBtn = document.getElementById("prevbutbox");
if (prevPageBtn) prevPageBtn.onclick = () => {
    if (currentPage > 1) {
        currentPage--;
        paginateTable();
    }
};

const nextPageBtn = document.getElementById("nextbutbox");
if (nextPageBtn) nextPageBtn.onclick = () => {
    const totalPages = Math.ceil(allStudents.length / rowsPerPage);
    if (currentPage < totalPages) {
        currentPage++;
        paginateTable();
    }
};
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.chat-sidebar')) return;
    // 1. Ініціалізація підключення
    // (Перевіряємо, чи підключена бібліотека io)
    if (typeof io === 'undefined') return; 
    
    const socket = io('http://localhost:5502');

    // 2. Отримання імені поточного користувача з шапки
 
    const nameUserElement = document.getElementById('NameUser');
    let currentUser = localStorage.getItem('currentUser');
    
    // Якщо в пам'яті нічого немає, беремо з шапки. Якщо є - оновлюємо ім'я в шапці.
    if (!currentUser) {
        currentUser = nameUserElement ? nameUserElement.innerText.trim() : 'Unknown User';
    } else if (nameUserElement) {
        nameUserElement.innerText = currentUser; 
    }
    // Реєструємо користувача на сервері
    socket.emit('register_user', currentUser);

    socket.on('online_users', (users) => {
        onlineUsers = new Set(users.map(normalizeStatusName));
        updateStatusIndicators();
    });

    // 3. Елементи сторінки чату (якщо ми на сторінці Message.html)
    const chatContainer = document.querySelector('.chat-messages-container');
    const chatInput = document.querySelector('.chat-input');
    const sendBtn = document.querySelector('.send-btn');
    const hoverMessageWrap = document.getElementById('HoverMessage');

    // 4. Відправка повідомлення (якщо ми у вікні чату)
    if (sendBtn && chatInput) {
        // Відправка по кліку на кнопку
        sendBtn.addEventListener('click', sendMessage);
        
        // Відправка по натисканню клавіші Enter
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Шукаємо активний чат у боковій панелі, щоб дізнатися отримувача
        const activeChat = document.querySelector('.chat-item.active .chat-name');
        // Якщо вибрано Admin, відправляємо йому, інакше всім ('all')
        const recipient = activeChat ? activeChat.innerText.trim() : 'all';

        const messageData = {
            to: recipient,
            text: text
        };

        // Відправляємо на сервер
        socket.emit('send_message', messageData);
        
        // Очищаємо інпут
        chatInput.value = '';
    }

    // 5. Отримання повідомлень від сервера
    socket.on('receive_message', (payload) => {
        /* payload: { from: '...', text: '...', timestamp: '...' } */
        const isMine = payload.from === currentUser;

        // --- А. Оновлення головного вікна чату (якщо воно є на сторінці) ---
        if (chatContainer) {
            const messageRow = document.createElement('div');
            messageRow.className = `message-row ${isMine ? 'sent' : 'received'}`;
            
            if (isMine) {
                messageRow.innerHTML = `
                    <div class="msg-bubble sent-bubble">${payload.text}</div>
                    <div class="msg-author">
                        <div class="avatar"></div>
                        <span class="author-name">Me</span>
                    </div>
                `;
            } else {
                messageRow.innerHTML = `
                    <div class="msg-author">
                        <div class="avatar"></div>
                        <span class="author-name">${payload.from}</span>
                    </div>
                    <div class="msg-bubble received-bubble">${payload.text}</div>
                `;
            }
            
            chatContainer.appendChild(messageRow);
            // Скролимо вікно чату вниз
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }

        // --- Б. Оновлення повідомлень у випадаючому списку (дзвіночок) ---
        if (hoverMessageWrap && !isMine) {
            const miniMessage = document.createElement('div');
            miniMessage.className = 'message';
            
            miniMessage.innerHTML = `
                <div class="avatar"></div>
                <div class="bubble">
                    <span><b>${payload.from}:</b> ${payload.text.substring(0, 20)}${payload.text.length > 20 ? '...' : ''}</span>
                </div>
            `;
            
            // Додаємо нове повідомлення на самий верх списку
            hoverMessageWrap.insertBefore(miniMessage, hoverMessageWrap.firstChild);
            
            // Якщо повідомлень більше 4, видаляємо найстаріше, щоб не розтягувати меню
            if (hoverMessageWrap.children.length > 4) {
                hoverMessageWrap.removeChild(hoverMessageWrap.lastChild);
            }
        }
    });

    // 6. Зміна активного чату (для лівої панелі списку чатів)
    const chatItems = document.querySelectorAll('.chat-item');
    chatItems.forEach(item => {
        item.addEventListener('click', function() {
            // Знімаємо клас active з усіх
            chatItems.forEach(el => el.classList.remove('active'));
            // Додаємо на натиснутий
            this.classList.add('active');
            
            // Міняємо заголовок чату
            const chatHeaderTitle = document.querySelector('.chat-header h3');
            const chatName = this.querySelector('.chat-name').innerText;
            if (chatHeaderTitle) {
                chatHeaderTitle.innerText = `Chat room ${chatName}`;
            }
        });
    });
});
document.addEventListener('DOMContentLoaded', async () => {
   if (typeof io === 'undefined') return;
    const socket = io('http://localhost:5502');// 2. Правильне отримання імені поточного користувача з пам'яті
    const nameUserElement = document.getElementById('NameUser');
    let currentUser = localStorage.getItem('currentUser');
    
    // Якщо в пам'яті нічого немає, беремо з шапки. Якщо є - оновлюємо ім'я в шапці.
    if (!currentUser) {
        currentUser = nameUserElement ? nameUserElement.innerText.trim() : 'Unknown User';
    } else if (nameUserElement) {
        nameUserElement.innerText = currentUser; 
    }
    socket.emit('register_user', currentUser);

    const chatContainer = document.querySelector('.chat-messages-container');
    const chatSidebar = document.querySelector('.chat-sidebar');
    const chatInput = document.querySelector('.chat-input');
    const sendBtn = document.querySelector('.send-btn');
    const chatHeaderTitle = document.querySelector('.chat-header h3');

    let activeChatId = null; // Зберігає ім'я студента АБО id групової кімнати
    let isGroupChat = false; 

    // --- 1. ЗАВАНТАЖЕННЯ СПИСКУ СТУДЕНТІВ ---
    await fetchStudents(); // Функція з вашого main.js, яка заповнює масив allStudents

    if (chatSidebar) {
        // Очищаємо список (залишаємо тільки шапку)
        const headerSidebar = chatSidebar.querySelector('.chat-sidebar-header');
        chatSidebar.innerHTML = '';
        chatSidebar.appendChild(headerSidebar);

        // Додаємо кожного студента (окрім себе) як приватний чат
        allStudents.forEach(student => {
            const fullName = `${student.name} ${student.surname}`;
            if (fullName !== currentUser) {
                addChatToSidebar(fullName, fullName, false);
            }
        });
    }

    // --- 2. ВІДПРАВКА ПОВІДОМЛЕНЬ ---
    if (sendBtn && chatInput) {
        sendBtn.addEventListener('click', sendMessage);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text || !activeChatId) return;

        socket.emit('send_message', {
            to: activeChatId,
            text: text,
            isGroup: isGroupChat
        });
        chatInput.value = '';
    }

    // --- 3. ОТРИМАННЯ ПОВІДОМЛЕНЬ ---
    socket.on('receive_message', (payload) => {
        // Показуємо повідомлення, тільки якщо воно стосується відкритого чату
        if (payload.to === activeChatId || (payload.to === currentUser && payload.from === activeChatId)) {
            const isMine = payload.from === currentUser;
            const messageRow = document.createElement('div');
            messageRow.className = `message-row ${isMine ? 'sent' : 'received'}`;
            
            if (isMine) {
                messageRow.innerHTML = `
                    <div class="msg-bubble sent-bubble">${payload.text}</div>
                    <div class="msg-author"><div class="avatar"></div><span class="author-name">Me</span></div>
                `;
            } else {
                messageRow.innerHTML = `
                    <div class="msg-author"><div class="avatar"></div><span class="author-name">${payload.from}</span></div>
                    <div class="msg-bubble received-bubble">${payload.text}</div>
                `;
            }
            chatContainer.appendChild(messageRow);
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    });

    // --- 4. РОБОТА З ГРУПАМИ (МОДАЛЬНІ ВІКНА) ---
    const createGroupBtn = document.querySelector('.new-chat-btn');
    const createGroupWindow = document.getElementById('CreateGroupWindow');
    const groupMembersList = document.getElementById('GroupMembersList');

    if (createGroupBtn) {
        createGroupBtn.addEventListener('click', () => {
            // Наповнюємо список чекбоксів студентів для нової групи
            groupMembersList.innerHTML = '';
            allStudents.forEach(student => {
                const fullName = `${student.name} ${student.surname}`;
                if (fullName !== currentUser) {
                    groupMembersList.innerHTML += `
                        <label style="display:block; margin:5px 0;">
                            <input type="checkbox" value="${fullName}" class="group-member-cb"> ${fullName}
                        </label>`;
                }
            });
            createGroupWindow.classList.add('active');
            document.getElementById('overlay').classList.add('active');
        });
    }

    // Кнопка створення групи
    const submitCreateGroup = document.getElementById('SubmitCreateGroup');
    if (submitCreateGroup) {
        submitCreateGroup.addEventListener('click', () => {
            const roomName = document.getElementById('GroupRoomName').value;
            const checkboxes = document.querySelectorAll('.group-member-cb:checked');
            const members = Array.from(checkboxes).map(cb => cb.value);

            if (roomName && members.length > 0) {
                socket.emit('create_group', { roomName, members });
                createGroupWindow.classList.remove('active');
                document.getElementById('overlay').classList.remove('active');
            } else {
                alert('Введіть назву та виберіть учасників!');
            }
        });
    }

    // Слухаємо додавання нових груп з сервера
    socket.on('room_added', (group) => {
        addChatToSidebar(group.id, group.name, true, group.admin);
    });

    // Оновлення групи (якщо додали когось)
    socket.on('group_updated', (group) => {
        if (activeChatId === group.id) {
            renderChatMembers(group);
        }
    });

    // --- 5. ДОПОМІЖНІ ФУНКЦІЇ UI ---
    function addChatToSidebar(id, displayName, isGroup, adminName = null) {
        if (!chatSidebar) return;
        const chatItem = document.createElement('div');
        chatItem.className = 'chat-item';
        chatItem.innerHTML = `<div class="avatar"></div><span class="chat-name">${displayName} ${isGroup ? '(Group)' : ''}</span>`;
        
        chatItem.addEventListener('click', function() {
            document.querySelectorAll('.chat-item').forEach(el => el.classList.remove('active'));
            this.classList.add('active');
            activeChatId = id;
            isGroupChat = isGroup;
            chatHeaderTitle.innerText = `Chat with ${displayName}`;
            
            // Очищуємо поле повідомлень (спрощений варіант, без завантаження історії)
            chatContainer.querySelectorAll('.message-row').forEach(msg => msg.remove());

            // Якщо це група, малюємо учасників
            const membersSection = document.querySelector('.chat-members-section');
            if (isGroupChat) {
                membersSection.style.display = 'block';
                // Тимчасово показуємо кнопку '+', сервер нам надішле список через group_updated
            } else {
                membersSection.style.display = 'none'; // У приватному чаті немає учасників
            }
        });
        chatSidebar.appendChild(chatItem);
    }

    // Додавання нових учасників у відкритій групі (Модальне вікно)
    const addMemberBtn = document.querySelector('.add-member-btn');
    const addMemberWindow = document.getElementById('AddMemberWindow');
    if (addMemberBtn) {
        addMemberBtn.addEventListener('click', () => {
            const select = document.getElementById('SelectNewMember');
            select.innerHTML = '';
            allStudents.forEach(student => {
                const fullName = `${student.name} ${student.surname}`;
                if (fullName !== currentUser) {
                    select.innerHTML += `<option value="${fullName}">${fullName}</option>`;
                }
            });
            addMemberWindow.classList.add('active');
            document.getElementById('overlay').classList.add('active');
        });
    }

    const submitAddMember = document.getElementById('SubmitAddMember');
    if (submitAddMember) {
        submitAddMember.addEventListener('click', () => {
            const newMember = document.getElementById('SelectNewMember').value;
            if (activeChatId && isGroupChat) {
                socket.emit('add_to_group', { roomId: activeChatId, newMember: newMember });
                addMemberWindow.classList.remove('active');
                document.getElementById('overlay').classList.remove('active');
            }
        });
    }

    // Закриття модальних вікон чату
    document.querySelectorAll('#CloseCreateGroup, #closeBtnCreateGroup, #CloseAddMember, #closeBtnAddMember').forEach(btn => {
        btn.addEventListener('click', () => {
            createGroupWindow.classList.remove('active');
            addMemberWindow.classList.remove('active');
            document.getElementById('overlay').classList.remove('active');
        });
    });
});
// ================= ЗАПУСК =================
// При завантаженні сторінки одразу отримуємо дані з бази
document.addEventListener('DOMContentLoaded', async () => {
    const chatSidebar = document.querySelector('.chat-sidebar');
    const chatContainer = document.querySelector('.chat-messages-container');
    const chatInput = document.querySelector('.chat-input');
    const sendBtn = document.querySelector('.send-btn');
    const chatHeaderTitle = document.querySelector('.chat-header h3');

    if (!chatSidebar || !chatContainer || !chatInput || !sendBtn || typeof io === 'undefined') {
        return;
    }

    const socket = io('http://localhost:5502');
    const currentUser = getCurrentChatUser();
    const groupChatsById = new Map();
    const renderedChats = new Set();
    let activeChatId = null;
    let activeChatIsGroup = false;

    socket.emit('register_user', currentUser);
    await fetchStudents();
    renderPrivateChats();

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') sendMessage();
    });

    document.querySelector('.new-chat-btn')?.addEventListener('click', openCreateGroupWindow);
    document.getElementById('SubmitCreateGroup')?.addEventListener('click', createGroup);
    document.querySelector('.add-member-btn')?.addEventListener('click', openAddMemberWindow);
    document.getElementById('SubmitAddMember')?.addEventListener('click', addMemberToActiveGroup);

    document.querySelectorAll('#CloseCreateGroup, #closeBtnCreateGroup, #CloseAddMember, #closeBtnAddMember').forEach(button => {
        button.addEventListener('click', closeChatModals);
    });

    socket.on('groups_list', (groups) => groups.forEach(upsertGroupChat));
    socket.on('room_added', upsertGroupChat);
    socket.on('group_updated', upsertGroupChat);
    socket.on('chat_error', (message) => alert(message));
    socket.on('online_users', (users) => {
        onlineUsers = new Set(users.map(normalizeStatusName));
        updateStatusIndicators();
    });

    socket.on('messages_loaded', ({ chatId, isGroup, messages, group }) => {
        if (group) groupChatsById.set(group.id, group);
        if (chatId !== activeChatId || Boolean(isGroup) !== activeChatIsGroup) return;

        clearMessages();
        messages.forEach(renderMessage);
        renderMembers();
    });

    socket.on('receive_message', (message) => {
        addNotification(message);

        const privateMatch = !message.isGroup && !activeChatIsGroup &&
            (message.from === activeChatId || message.to === activeChatId);
        const groupMatch = message.isGroup && activeChatIsGroup && message.to === activeChatId;

        if (privateMatch || groupMatch) {
            renderMessage(message);
        }
    });

    function renderPrivateChats() {
        const header = chatSidebar.querySelector('.chat-sidebar-header');
        chatSidebar.innerHTML = '';
        if (header) chatSidebar.appendChild(header);

        getAvailableStudents().forEach(student => {
            if (!isCurrentUser(student.fullName)) {
                addChatToSidebar({
                    id: student.fullName,
                    title: student.fullName,
                    isGroup: false
                });
            }
        });

        document.querySelector('.chat-item')?.click();
    }

    function getAvailableStudents() {
        return allStudents
            .map(student => ({
                id: student.id,
                fullName: getStudentFullName(student)
            }))
            .filter(student => student.fullName);
    }

    function getCurrentChatUser() {
        const params = new URLSearchParams(window.location.search);
        const userFromUrl = params.get('student') || params.get('user');
        const nameUserElement = document.getElementById('NameUser');
        const user = normalizeChatName(userFromUrl || nameUserElement?.innerText || 'Unknown User');

        if (nameUserElement) {
            nameUserElement.textContent = user;
        }

        return user;
    }

    function getStudentFullName(student) {
        return normalizeChatName(`${student.name || ''} ${student.surname || ''}`);
    }

    function normalizeChatName(name) {
        return String(name || '').trim().replace(/\s+/g, ' ');
    }

    function isCurrentUser(studentName) {
        return normalizeChatName(studentName).toLowerCase() === currentUser.toLowerCase();
    }

    function upsertGroupChat(group) {
        if (!group || !group.id) return;

        groupChatsById.set(group.id, group);
        addChatToSidebar({ id: group.id, title: group.name, isGroup: true });

        if (activeChatId === group.id) {
            renderMembers();
        }
    }

    function addChatToSidebar({ id, title, isGroup }) {
        const key = `${isGroup ? 'group' : 'private'}:${id}`;
        if (renderedChats.has(key)) {
            const name = chatSidebar.querySelector(`[data-chat-key="${key}"] .chat-name`);
            if (name) name.textContent = isGroup ? `${title} (group)` : title;
            return;
        }

        renderedChats.add(key);
        const item = document.createElement('div');
        item.className = 'chat-item';
        item.dataset.chatKey = key;
        item.dataset.chatId = id;
        item.dataset.group = String(isGroup);

        const avatar = document.createElement('div');
        avatar.className = 'avatar chat-student-icon';
        const name = document.createElement('span');
        name.className = 'chat-name chat-student-fullname';
        name.textContent = isGroup ? `${title} (group)` : title;

        item.append(avatar, name);
        item.addEventListener('click', () => selectChat(id, title, isGroup));
        chatSidebar.appendChild(item);
    }

    function selectChat(id, title, isGroup) {
        activeChatId = id;
        activeChatIsGroup = isGroup;

        document.querySelectorAll('.chat-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-chat-id="${CSS.escape(id)}"][data-group="${String(isGroup)}"]`)?.classList.add('active');

        chatHeaderTitle.textContent = isGroup ? `Chat room ${title}` : `Chat with ${title}`;
        clearMessages();
        renderMembers();
        socket.emit('load_messages', { chatId: id, isGroup });
    }

    function clearMessages() {
        chatContainer.querySelectorAll('.message-row').forEach(row => row.remove());
    }

    function renderMessage(message) {
        const isMine = message.from === currentUser;
        const row = document.createElement('div');
        row.className = `message-row ${isMine ? 'sent' : 'received'}`;

        const author = document.createElement('div');
        author.className = 'msg-author';
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        const authorName = document.createElement('span');
        authorName.className = 'author-name';
        authorName.textContent = isMine ? currentUser : message.from;
        author.append(avatar, authorName);

        const bubble = document.createElement('div');
        bubble.className = `msg-bubble ${isMine ? 'sent-bubble' : 'received-bubble'}`;
        bubble.textContent = message.text;

        if (isMine) {
            row.append(bubble, author);
        } else {
            row.append(author, bubble);
        }

        chatContainer.appendChild(row);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text || !activeChatId) return;

        socket.emit('send_message', { to: activeChatId, text, isGroup: activeChatIsGroup });
        chatInput.value = '';
    }

    function renderMembers() {
        const section = document.querySelector('.chat-members-section');
        const list = document.querySelector('.chat-members-list');
        const addBtn = document.querySelector('.add-member-btn');

        if (!section || !list || !addBtn) return;

        if (!activeChatIsGroup) {
            section.style.display = 'none';
            return;
        }

        const group = groupChatsById.get(activeChatId);
        section.style.display = 'block';
        list.innerHTML = '';

        const members = Array.from(new Set(group?.members || []));
        list.dataset.memberCount = String(members.length);

        members.forEach(member => {
            const memberWrap = document.createElement('div');
            memberWrap.className = 'chat-member';
            memberWrap.title = member;

            const avatar = document.createElement('div');
            avatar.className = 'avatar member-avatar';

            memberWrap.appendChild(avatar);

            if (member === group?.admin) {
                const role = document.createElement('span');
                role.className = 'member-role';
                role.textContent = 'адмін';
                memberWrap.appendChild(role);
            }

            list.appendChild(memberWrap);
        });

        if (group?.admin === currentUser) {
            addBtn.classList.add('add-member-control');
            addBtn.title = 'Add member';
            list.appendChild(addBtn);
            addBtn.style.display = 'flex';
        } else {
            addBtn.style.display = 'none';
        }
    }

    function openCreateGroupWindow() {
        fillMembersCheckboxes();
        document.getElementById('CreateGroupWindow')?.classList.add('active');
        document.getElementById('overlay')?.classList.add('active');
    }

    function fillMembersCheckboxes() {
        const membersList = document.getElementById('GroupMembersList');
        if (!membersList) return;

        membersList.innerHTML = '';
        getAvailableStudents().forEach(student => {
            if (isCurrentUser(student.fullName)) return;

            const label = document.createElement('label');
            label.className = 'member-option';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.value = student.fullName;
            checkbox.className = 'group-member-cb';
            label.append(checkbox, document.createTextNode(` ${student.fullName}`));
            membersList.appendChild(label);
        });
    }

    function createGroup() {
        const nameInput = document.getElementById('GroupRoomName');
        const roomName = nameInput?.value.trim();
        const members = Array.from(document.querySelectorAll('.group-member-cb:checked')).map(cb => cb.value);

        if (!roomName || members.length === 0) {
            alert('Enter room name and select students.');
            return;
        }

        socket.emit('create_group', { roomName, members });
        if (nameInput) nameInput.value = '';
        closeChatModals();
    }

    function openAddMemberWindow() {
        const group = groupChatsById.get(activeChatId);
        if (!group || group.admin !== currentUser) return;

        const select = document.getElementById('SelectNewMember');
        if (!select) return;

        select.innerHTML = '';
        getAvailableStudents().forEach(student => {
            if (isCurrentUser(student.fullName) || group.members.includes(student.fullName)) return;

            const option = document.createElement('option');
            option.value = student.fullName;
            option.textContent = student.fullName;
            select.appendChild(option);
        });

        document.getElementById('AddMemberWindow')?.classList.add('active');
        document.getElementById('overlay')?.classList.add('active');
    }

    function addMemberToActiveGroup() {
        const newMember = document.getElementById('SelectNewMember')?.value;
        if (activeChatId && activeChatIsGroup && newMember) {
            socket.emit('add_to_group', { roomId: activeChatId, newMember });
        }
        closeChatModals();
    }

    function closeChatModals() {
        document.getElementById('CreateGroupWindow')?.classList.remove('active');
        document.getElementById('AddMemberWindow')?.classList.remove('active');
        document.getElementById('overlay')?.classList.remove('active');
    }

    function addNotification(message) {
        const hoverMessageWrap = document.getElementById('HoverMessage');
        if (!hoverMessageWrap || message.from === currentUser) return;

        const miniMessage = document.createElement('div');
        miniMessage.className = 'message';
        miniMessage.innerHTML = '<div class="avatar"></div><div class="bubble"><span></span></div>';
        miniMessage.querySelector('span').textContent = `${message.from}: ${message.text.slice(0, 30)}`;
        hoverMessageWrap.prepend(miniMessage);

        while (hoverMessageWrap.children.length > 4) {
            hoverMessageWrap.removeChild(hoverMessageWrap.lastChild);
        }
    }
});
document.addEventListener('DOMContentLoaded', () => {
    // --- 1. АВТОРИЗАЦІЯ ЧЕРЕЗ LOCALSTORAGE ---
    // Перевіряємо, чи є збережений користувач (за замовчуванням 'Guest')
    let currentUser = localStorage.getItem('currentUser') || 'Guest';
    
    const nameUserElement = document.getElementById('NameUser');
    const authBtn = document.getElementById('AuthBtn');
    
    // Оновлюємо ім'я в шапці
    if (nameUserElement) {
        nameUserElement.innerText = currentUser;
    }
    
    // Міняємо текст кнопки залежно від того, чи ми авторизовані
    if (authBtn) {
        authBtn.innerText = currentUser === 'Guest' ? 'Log in' : 'Log out';
    }

    // Реєструємо користувача на Socket.IO
    if (typeof io !== 'undefined' && currentUser !== 'Guest') {
        const socket = io();
        socket.emit('register_user', currentUser);
        
        // --- 2. ВІДОБРАЖЕННЯ СТАТУСУ В ТАБЛИЦІ ---
        // Слухаємо оновлення онлайн-користувачів з сервера
        socket.on('online_users', (usersArray) => {
            const onlineUsersSet = new Set(usersArray);
            
            // Якщо ми на сторінці з таблицею (index.html)
            const tableRows = document.querySelectorAll("#Students tr[data-id]");
            tableRows.forEach(row => {
                const nameCell = row.cells[2].innerText.trim(); // Колонка Name
                const statusCell = row.cells[5]; // Колонка Status
                
                if (onlineUsersSet.has(nameCell)) {
                    statusCell.innerText = 'online';
                    statusCell.style.color = '#28a745'; // Зелений колір
                    statusCell.style.fontWeight = 'bold';
                } else {
                    statusCell.innerText = 'offline';
                    statusCell.style.color = '#dc3545'; // Червоний колір
                    statusCell.style.fontWeight = 'normal';
                }
            });
        });
    }

    // --- 3. ЛОГІКА КНОПКИ LOG IN / LOG OUT ---
    const loginWindow = document.getElementById('LoginWindow');
    const overlay = document.getElementById('overlay');

    if (authBtn) {
        authBtn.addEventListener('click', () => {
            if (authBtn.innerText === 'Log out') {
                // Виходимо з акаунту
                localStorage.removeItem('currentUser');
                location.reload(); // Перезавантажуємо сторінку
            } else {
                // Відкриваємо вікно входу
                loginWindow.classList.add('active');
                if (overlay) overlay.classList.add('active');
            }
        });
    }

    // --- 4. ПІДТВЕРДЖЕННЯ ВХОДУ ---
    const submitLogin = document.getElementById('SubmitLogin');
    if (submitLogin) {
        submitLogin.addEventListener('click', () => {
            const fName = document.getElementById('LoginFirstName').value.trim();
            const lName = document.getElementById('LoginLastName').value.trim();
            const fullName = `${fName} ${lName}`;

            // Перевіряємо, чи існує такий студент в базі (allStudents)
            const userExists = allStudents.some(s => `${s.name} ${s.surname}` === fullName);
            
            if (userExists) {
                // Зберігаємо користувача
                localStorage.setItem('currentUser', fullName);
                loginWindow.classList.remove('active');
                if (overlay) overlay.classList.remove('active');
                
                // Перезавантажуємо сторінку, щоб застосувалися зміни для нового користувача
                location.reload(); 
            } else {
                alert('Користувача не знайдено! Перевірте правильність введеного імені та прізвища.');
            }
        });
    }

    // Закриття вікна логіну
    document.querySelectorAll('#CloseLogin, #closeBtnLogin').forEach(btn => {
        btn.addEventListener('click', () => {
            loginWindow.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
        });
    });
});
fetchStudents();
