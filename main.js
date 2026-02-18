
let Name;
let Group;
let Gender;
let Status;
let Birthday;

const TableBody = document.getElementById("Students");
console.log(TableBody); 
const addBtn = document.getElementById("Addbth");
const addWindow = document.getElementById("Addwindow");
const overlay = document.getElementById("overlay");
const closeBtn = document.getElementById("closeBtn");
console.log("Addbth =", addBtn);
function openModal() {
    addWindow.classList.add("active");
    overlay.classList.add("active");
}

function closeModal() {
    addWindow.classList.remove("active");
    overlay.classList.remove("active");
}
function DeleteRow(button){
    const row = button.parentNode.parentNode;
    row.remove();

}

addBtn.addEventListener("click" ,openModal)
closeBtn.addEventListener("click" ,closeModal)
overlay.addEventListener("click", closeModal);

const ItemCreating = document.getElementById("AddForm");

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
    select.id ="someid"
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
    deleteBth.addEventListener("click", (event) => { DeleteRow(event.target); });
  
    td.appendChild(ChangeBth);
      td.appendChild(deleteBth);

    row.appendChild(td)
    TableBody.appendChild(row);
      closeModal();

    ItemCreating.reset();
    
});
