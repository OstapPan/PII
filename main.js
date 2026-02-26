const TableBody = document.getElementById("Students");

const addBtn = document.getElementById("Addbth");
const addWindow = document.getElementById("Addwindow");
const warningWindow = document.getElementById("Warningwindow")
const overlay = document.getElementById("overlay");
const closeBtn = document.getElementById("closeBtnAdd");
const closeBthWarning = document.getElementById("closeBtnWarning")
const StartDel = document.getElementById("StartDelete")
const StartRedact=document.getElementById("StartChange")
const CloseAdd=document.getElementById("CloseAdd")
const CloseWarning=document.getElementById("CloseWarning")

const  WarningText = document.getElementById("WarningText")
function openModalAdd() {
    addWindow.classList.add("active");
    overlay.classList.add("active");
}

function closeModalAdd() {
    addWindow.classList.remove("active");
    overlay.classList.remove("active");
}
let rowToDelete = null;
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

addBtn.addEventListener("click" ,openModalAdd)
closeBtn.addEventListener("click" ,closeModalAdd)
closeBthWarning.addEventListener("click" ,closeModalWarning)
CloseAdd.addEventListener("click",closeModalAdd)
CloseWarning.addEventListener("click" ,closeModalWarning)
StartDel.addEventListener("click" ,(event) => { openModalWarning(event.target) })




overlay.addEventListener("click", ()=>{
    closeModalAdd();
     closeModalWarning();
    });

const ItemDeleting = document.getElementById("WarningForm")
const ItemCreating = document.getElementById("AddForm");
ItemDeleting.addEventListener("submit", function(event){
    event.preventDefault();
     if (rowToDelete) {
        rowToDelete.remove();
        rowToDelete = null;
        
    }
    closeModalWarning();
})
ItemCreating.addEventListener("submit", function(event){
    event.preventDefault();
    let Name = document.getElementById("Name").value;
    let Group= document.getElementById("Group").value;
    let Gender = document.getElementById("Gender").value;
    let Status = document.getElementById("Status").checked ? "on" : "off";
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
    

    deleteBth.addEventListener("click", (event) => { openModalWarning(event.target) });
  
    td.appendChild(ChangeBth);
      td.appendChild(deleteBth);

    row.appendChild(td)
    TableBody.appendChild(row);
      closeModalAdd();

    ItemCreating.reset();
    
});
