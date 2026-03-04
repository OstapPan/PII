const TableBody = document.getElementById("Students");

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

let Id= 0;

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
    //2. дістати з рядка значення 
    //     //3. позаписувати значення в плейсхолдери
   
    document.querySelector("#EName").value = rowToEdit.cells[2].textContent;
   
    document.querySelector("#EGroup").value= rowToEdit.cells[1].textContent;
    document.querySelector("#EStatus").value=rowToEdit.cells[5].textContent==="online"? 1:0;
    document.querySelector("#EBirthday").value=rowToEdit.cells[4].textContent;
    console.log(rowToEdit.cells[4].textContent);
    document.querySelector("#EGender").value=rowToEdit.cells[3].textContent;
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
closeBthWarning.addEventListener("click" ,closeModalWarning)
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

// Form act submit
ItemEditing.addEventListener("submit",function(event){
    event.preventDefault();
    if(rowToEdit){
     rowToEdit.cells[2].textContent=document.getElementById("EName").value.trim() ;
     rowToEdit.cells[1].textContent=document.getElementById("EGroup").value.trim();
     console.log(document.getElementById("EName").value.trim());
     console.log(rowToEdit.cells[2].textContent);
     rowToEdit.cells[5].textContent=document.getElementById("EStatus").checked?"online":"offline";
     rowToEdit.cells[4].textContent=document.getElementById("EBirthday").value;
     rowToEdit.cells[3].textContent =document.getElementById("EGender").value;

    }
      const data = {
        name: document.querySelector("#EName").value,
        group: document.querySelector("#EGroup").value,
        status: document.querySelector("#EStatus").value,
        birthday: document.querySelector("#EBirthday").value,
        gender:document.querySelector("#EGender").value
      };
    let jsoninfo = JSON.stringify(data);
    console.log(jsoninfo.toString())
    closeModalEdit();


})
ItemDeleting.addEventListener("submit", function(event){
    event.preventDefault();
     if (rowToDelete) {
        rowToDelete.remove();
        rowToDelete = null;
        
    }
    Id--;
    closeModalWarning();
})

ItemCreating.addEventListener("submit", function(event){
    event.preventDefault();
    
    $("#userId").val(Id);
    let Name = document.getElementById("Name").value;
    let Group= document.getElementById("Group").value;
    let Gender = document.getElementById("Gender").value;
    let Status = document.getElementById("Status").checked ? "online" : "offline";
    let Birthday = document.getElementById("Birthday").value;
    let row = document.createElement("tr");
    const select = document.createElement("input");
    select.type = "checkbox";
    select.checked=false;
  
    let tdbox = document.createElement("td");
     tdbox.appendChild(select);
     row.appendChild(tdbox);
      const cells = [Group,Name,  Gender, Birthday,Status ];
    cells.forEach(text => {
        const td = document.createElement("td");
       
        td.textContent = text;
    

        row.appendChild(td);
    });
    const td = document.createElement("td");

     const ChangeBth = document.createElement("button");
    const deleteBth = document.createElement("button");
    deleteBth.className = "tableBth";
    ChangeBth.className = "tableBth";
    deleteBth.textContent="X";
    ChangeBth.textContent="✏️";
    Id++;

    deleteBth.addEventListener("click", (event) => { openModalWarning(event.target) });
    ChangeBth.addEventListener("click" , (event) => {openModalEdit(event.target)})
    td.appendChild(ChangeBth);
      td.appendChild(deleteBth);
   const data = {
        name: document.querySelector("#Name").value,
        group: document.querySelector("#Group").value,
        status: document.querySelector("#Status").value,
        birthday: document.querySelector("#Birthday").value,
        gender:document.querySelector("#Gender").value
      };
    let jsoninfo = JSON.stringify(data);
    row.appendChild(td)
    TableBody.appendChild(row);
      closeModalAdd();
    
    ItemCreating.reset();
    
});
