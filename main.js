const TableBody = document.getElementById("Students");
localStorage.setItem("userId", 0);

const addBtn = document.getElementById("Addbth");
const addWindow = document.getElementById("Addwindow");
const warningWindow = document.getElementById("Warningwindow")
const editWindow = document.getElementById("Editwindow");
const overlay = document.getElementById("overlay");
const closeBtn = document.getElementById("closeBtnAdd");
const closeBthEdit = document.getElementById("closeBtnEdit");
const closeBthWarning = document.getElementById("closeBtnWarning")
const StartDel = document.getElementById("StartDelete")
const StartEdit=document.getElementById("StartChange")
const CloseAdd=document.getElementById("CloseAdd")
const CloseWarning=document.getElementById("CloseWarning")
const CloseEdit=document.getElementById("CloseEdit")

//serviceWorker inicialise
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log("Service Worker registered"))
        .catch(err => console.log(err));
}

async function sendData(data ){
    await fetch("http://127.0.0.1:3000/api/user", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
})
.then(res => res.json())
.then(data => {
    console.log("server received:", data);
});
}
const Startdata = {

        action: "Add",
        name: "Ostap",
        surname: "Pankiv",
        group: "PZ-44",
              
        birthday: "2007-08-11",
        gender:"Female"
   }
let userId = Number(localStorage.getItem("userId")) || 0;

localStorage.setItem(userId, JSON.stringify(Startdata));

userId++;
localStorage.setItem("userId", userId);


const  WarningText = document.getElementById("WarningText")
function openModalAdd() {
    addWindow.classList.add("active");
    overlay.classList.add("active");
}

function closeModalAdd() {
    addWindow.classList.remove("active");
    overlay.classList.remove("active");
}
//work with table rows
let rowToDelete = null;
let rowToEdit =null;
let Editedrow =null;

//Open/Close Modals
function openModalWarning(button) {
    const Message="Are you sure you want to delete user ";
    console.log("Deletet but is used")
    rowToDelete  = button.parentNode.parentNode;
    let name ="";
    name=rowToDelete.children[2].textContent;
    WarningText.textContent =Message+ name;

    warningWindow.classList.add("active");
    overlay.classList.add("active");
}

function closeModalWarning() {
    

    warningWindow.classList.remove("active");
    
    overlay.classList.remove("active");
}
function openModalEdit(button) {
     console.log("Edit but is used")
    //1. дастати з таблиці рядок
    rowToEdit = button.parentNode.parentNode;
  
    //2. позаписувати значення в плейсхолдери
    let Plaseholderdata = JSON.parse(localStorage.getItem(rowToEdit.dataset.id));
   
    document.querySelector("#EName").value=normalizeName(Plaseholderdata.name);
      document.querySelector("#ESurname").value=normalizeName(Plaseholderdata.surname);
    document.querySelector("#EGroup").value= Plaseholderdata.group;
  
    document.querySelector("#EBirthday").value=rowToEdit.cells[4].textContent;
    console.log(rowToEdit.cells[4].textContent);
    document.querySelector("#EGender").value=Plaseholderdata.gender;
//4. змінити рядок    
 
    editWindow.classList.add("active");    
    overlay.classList.add("active");
}
function closeModalEdit() {
    

    editWindow.classList.remove("active");    
    overlay.classList.remove("active");
}
// buth for close open modal
addBtn.addEventListener("click" ,openModalAdd)
closeBtn.addEventListener("click" ,closeModalAdd)
closeBthWarning.addEventListener("click" , () =>{
    closeModalWarning
 
})
CloseAdd.addEventListener("click",closeModalAdd)
CloseWarning.addEventListener("click" ,closeModalWarning)
closeBthEdit.addEventListener("click",closeModalEdit)
CloseEdit.addEventListener("click",closeModalEdit)
StartDel.addEventListener("click" ,(event) => { openModalWarning(event.target) })
StartEdit.addEventListener("click",(event) => {openModalEdit(event.target)})

//overley

overlay.addEventListener("click", ()=>{
    closeModalAdd();
     closeModalWarning();
     closeModalEdit()
    });

    // Forms initialise
const ItemDeleting = document.getElementById("WarningForm")
const ItemCreating = document.getElementById("AddForm");
const ItemEditing = document.getElementById("EditForm");
function normalizeName(str) {
    str = str
        .trim()                    // прибирає пробіли з країв
        .replace(/\s+/g, " ")      // кілька пробілів → 1
        .replace(/-+/g, "\-")       // кілька дефісів → 1
        .replace(/\s*-\s*/g, "-")
        .replace(/\s*'\s*/g, "'")
        .replace(/'+/g, "'")    // прибирає пробіли біля дефісу
        .toLowerCase()             // спочатку все в нижній регістр
        .replace(/(^|\s|-)\S/g, (char) => char.toUpperCase()); 
        // велика літера після початку, пробілу або дефісу

    return str;
}
function isValidName(str) {
    const regex = /^[A-Za-zА-ЯІЇЄҐа-яіїєґ]+([ \-'][A-Za-zА-ЯІЇЄҐа-яіїєґ]+)*$/;
    return regex.test(str);
}
function validateInput(input, value, message) {
    if (!isValidName(value)) {
        input.setCustomValidity(message);
        input.reportValidity(); // показує помилку
        input.style.borderColor = "red";
        return false;
    } else {
        input.setCustomValidity("");
        input.style.borderColor = "black";
        return true;
    }
}
// Form act submit
ItemEditing.addEventListener("submit",function(event){
    event.preventDefault();
    const EnameInput = document.getElementById("EName");
   const ESurnameInput = document.getElementById("ESurname");

let Name = normalizeName(EnameInput.value);
let Surname = normalizeName(ESurnameInput.value);
console.log(Name);
console.log(Surname);

let validName = validateInput(EnameInput, Name, "Невірне ім'я");
let validSurname = validateInput(ESurnameInput, Surname, "Невірне прізвище");

if (!validName || !validSurname) return;
    if(rowToEdit){
     
       
     rowToEdit.cells[1].textContent=document.getElementById("EGroup").value.trim();
   
     //rowToEdit.cells[5].textContent=document.getElementById("EStatus").checked?"online":"offline";
    let birthdayInput = document.getElementById("EBirthday");
    let DataVal = document.getElementById("EBirthday").value;
 rowToEdit.cells[2].textContent = normalizeName( rowToEdit.cells[2].textContent)
      


rowToEdit.cells[2].textContent=normalizeName(document.getElementById("EName").value) ;
     rowToEdit.cells[2].textContent+= " " + normalizeName(document.getElementById("ESurname").value);
    let Years18 = new Date(DataVal);
    let Now = new Date();

    let age = Now.getFullYear() - Years18.getFullYear();

  if (isNaN(age) || age < 18) {
       birthdayInput.style.borderColor = "rgb(255, 0, 0)";
    alert("Вік має бути 18+");
    return;
}
   
     rowToEdit.cells[3].textContent =document.getElementById("EGender").value;

    }
      const data = {
        action: "Edit",
        name: normalizeName(document.querySelector("#EName").value),
          surname: normalizeName(document.querySelector("#ESurname").value),
        group: document.querySelector("#EGroup").value,
        //status: document.querySelector("#EStatus").checked? "online":"offline",
        birthday: document.querySelector("#EBirthday").value,
        gender:document.querySelector("#EGender").value
      };
      sendData(data);
        console.log(rowToEdit.dataset.id);
    
    localStorage.setItem(rowToEdit.dataset.id,JSON.stringify(data));

    
    let jsoninfo = JSON.stringify(data);
    console.log(jsoninfo.toString())
    paginateTable();
    closeModalEdit();


})
ItemDeleting.addEventListener("submit", function(event){
    event.preventDefault();

     const data = {
        action: "Delete",
        name: rowToDelete.cells[0].textContent,
        group: rowToDelete.cells[1].textContent,
       // status: rowToDelete.cells[2].checked?"online":"offline",
        birthday:rowToDelete.cells[3].textContent,
        gender:rowToDelete.cells[4].textContent
      };
      sendData(data);
   console.log(rowToDelete.dataset.id);
    
    localStorage.removeItem(rowToDelete.dataset.id);
      if (rowToDelete) {
        rowToDelete.remove();
        rowToDelete = null;
        
    }
    paginateTable();
     closeModalWarning();
})


   


ItemCreating.addEventListener("submit", function(event){
    event.preventDefault();
    

  let Nameinput = document.getElementById("Name");
let Surnameinput = document.getElementById("Surname");

let Name = normalizeName(Nameinput.value);
let Surname = normalizeName(Surnameinput.value);
console.log(Name);
console.log(Surname);
let validName = validateInput(Nameinput, Name, "Введіть ім'я правильно [Ostap]");
let validSurname = validateInput(Surnameinput, Surname, "Введіть прізвище правильно [Pankiv]");

if (!validName || !validSurname) return;
    let Group= document.getElementById("Group").value;
    let Gender = document.getElementById("Gender").value;
    //let Status = document.getElementById("Status").checked ? "online" : "offline";
    let birthdayInput = document.getElementById("Birthday");
    let DataVal = document.getElementById("Birthday").value;
    let Years18 = new Date(DataVal);
  
    let Now = new Date();

    let age = Now.getFullYear() - Years18.getFullYear();
      console.log(age);
      console.log("DataVal:", DataVal);
 
    if (isNaN(age) || age < 18) {
       birthdayInput.style.borderColor = "rgb(255, 0, 0)";
    alert("Вік має бути 18+");
    return;
}
    
    
   
   
    let row = document.createElement("tr");
    const select = document.createElement("input");
    select.type = "checkbox";
    select.checked=false;
  
    let tdbox = document.createElement("td");
     tdbox.appendChild(select);
     row.appendChild(tdbox);
      const cells = [Group,Name,  Gender, DataVal ];
    cells.forEach(text => {
        const td = document.createElement("td");
      
            


          if (text === Name) {
        td.textContent = text + " " + Surname;
    } else {
        td.textContent = text;
    }

        row.appendChild(td);
    });
     
     const Status = document.createElement("td");
     Status.textContent = "ofline";
    row.appendChild(Status);
  
    
    const td = document.createElement("td");

     const ChangeBth = document.createElement("button");
    const deleteBth = document.createElement("button");
    deleteBth.className = "tableBth";
    ChangeBth.className = "tableBth";
    deleteBth.textContent="X";
    ChangeBth.textContent="✏️";


    deleteBth.addEventListener("click", (event) => { openModalWarning(event.target) });
    ChangeBth.addEventListener("click" , (event) => {openModalEdit(event.target)})
    td.appendChild(ChangeBth);
      td.appendChild(deleteBth);
   const data = {
        action: "Add",
        name: normalizeName(document.querySelector("#Name").value),
        surname: normalizeName(document.querySelector("#Surname").value),
        group: document.querySelector("#Group").value,
       // status: document.querySelector("#Status").checked?"online":"offline",
        
        birthday: document.querySelector("#Birthday").value,
        gender:document.querySelector("#Gender").value
   }
      sendData(data);
    let jsoninfo = JSON.stringify(data);
    row.appendChild(td)
    let userid = localStorage.getItem("userId") || 0;
    userid = Number(userid);
     row.dataset.id = String(userid);
     console.log(  row.dataset.id = String(userid));
    localStorage.setItem(userid, JSON.stringify(data));

userid++;
localStorage.setItem("userId", userid);
    TableBody.appendChild(row);
      closeModalAdd();
    paginateTable();
    ItemCreating.reset();
    
});
// кастомна валідація Name EName Surname ESurname 
const nameInput = document.getElementById("Name");
nameInput.addEventListener("invalid", function () {
    
        nameInput.setCustomValidity("Введіть ім'я правильно [Ostap]");
        nameInput.style.borderColor="red";


       
});
nameInput.addEventListener("input", function () {
    nameInput.setCustomValidity(""); 
    nameInput.style.borderColor="black";
})

const SurnameInput = document.getElementById("Surname");
SurnameInput.addEventListener("invalid", function () {
    
        SurnameInput.setCustomValidity("Введіть прізвище правильно [Pankiv]");
        SurnameInput.style.borderColor="red";

       
});
SurnameInput.addEventListener("input", function () {
    SurnameInput.setCustomValidity(""); 
    SurnameInput.style.borderColor="black";
})
const EnameInput = document.getElementById("EName");
EnameInput.addEventListener("invalid", function () {
    
        EnameInput.setCustomValidity("Введіть ім'я правильно  латинецею  [Ostap] ");
        EnameInput.style.borderColor="red";

       
});
EnameInput.addEventListener("input", function () {
    EnameInput.setCustomValidity(""); 
    EnameInput.style.borderColor="black";
})

const ESurnameInput = document.getElementById("ESurname");
ESurnameInput.addEventListener("invalid", function () {
    
        ESurnameInput.setCustomValidity("Введіть прізвище правильно  латинецею  [Pankiv] ");
        ESurnameInput.style.borderColor="red";

       
});
ESurnameInput.addEventListener("input", function () {
    ESurnameInput.setCustomValidity(""); 
    ESurnameInput.style.borderColor="black";
})


let currentPage = 1;
const rowsPerPage = 5;
function loadStudentsFromStorage() {
    TableBody.innerHTML = ""; // очистити таблицю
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
    let students = [];

    // 1. Збираємо всі записи з localStorage
    for (let i = 0; i < localStorage.length; i++) {
        let key = localStorage.key(i);

        if (key === "userId") continue; // пропускаємо службове

        let student = JSON.parse(localStorage.getItem(key));
        if (student) {
            students.push({ id: key, data: student });
        }
    }

    // 2. Сортування (опціонально, щоб порядок був стабільний)
    students.sort((a, b) => Number(a.id) - Number(b.id));

    // 3. Пагінація
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageStudents = students.slice(start, end);

    // 4. Малюємо тільки потрібні рядки
    pageStudents.forEach(item => {
        const student = item.data;

        let row = document.createElement("tr");
        row.dataset.id = item.id;

        // checkbox
        const select = document.createElement("input");
        select.type = "checkbox";

        let tdbox = document.createElement("td");
        tdbox.appendChild(select);
        row.appendChild(tdbox);

        // дані
        const fullName = normalizeName(student.name) + " " + normalizeName(student.surname);

        const cells = [
            student.group,
            fullName,
            student.gender,
            student.birthday
        ];

        cells.forEach(text => {
            const td = document.createElement("td");
            td.textContent = text;
            row.appendChild(td);
        });

        // статус
        const status = document.createElement("td");
        status.textContent = "offline";
        row.appendChild(status);

        // кнопки
        const tdActions = document.createElement("td");

        const editBtn = document.createElement("button");
        const deleteBtn = document.createElement("button");

        editBtn.textContent = "✏️";
        deleteBtn.textContent = "X";

        editBtn.className = "tableBth";
        deleteBtn.className = "tableBth";

        editBtn.addEventListener("click", (e) => openModalEdit(e.target));
        deleteBtn.addEventListener("click", (e) => openModalWarning(e.target));

        tdActions.appendChild(editBtn);
        tdActions.appendChild(deleteBtn);

        row.appendChild(tdActions);

        TableBody.appendChild(row);
    });

    // 5. оновити кнопки
    updatePaginationButtons(students.length);
}

function paginateTable() {
    loadStudentsFromStorage();

}
function updatePaginationButtons(totalRows) {
    const totalPages = Math.ceil(totalRows / rowsPerPage);

    document.getElementById("butbox1").textContent = 1;
    document.getElementById("butbox2").textContent = 2;
    document.getElementById("butbox3").textContent = 3;
    document.getElementById("butbox4").textContent = 4;

   
}
document.getElementById("butbox1").onclick = () => { currentPage = 1; paginateTable(); }
document.getElementById("butbox2").onclick = () => { currentPage = 2; paginateTable(); }
document.getElementById("butbox3").onclick = () => { currentPage = 3; paginateTable(); }
document.getElementById("butbox4").onclick = () => { currentPage = 4; paginateTable(); }

document.getElementById("prevbutbox").onclick = () => {
    if (currentPage > 1) {
        currentPage--;
        paginateTable();
    }
}

document.getElementById("nextbutbox").onclick = () => {
    currentPage++;
    paginateTable();
}
function clearError(input) {
    input.addEventListener("input", () => {
        input.setCustomValidity("");
        input.style.borderColor = "black";
    });
}

clearError(document.getElementById("Name"));
clearError(document.getElementById("Surname"));
clearError(document.getElementById("EName"));
clearError(document.getElementById("ESurname"));
loadStudentsFromStorage();