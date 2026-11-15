const form = document.getElementById('vstpluginsForm');
const ulform = document.getElementById('fileUploadForm');
const TableLayout = document.getElementById('TableLayout');
const tableBody = document.getElementById('vstpluginsTableBody');
const srchResults = document.getElementById('searchTable');
// const tableHeader = document.getElementById('vstpluginsTableHeader');
const gridLayout = document.getElementById('GridLayout');
const saveVst = document.getElementById('SaveVST'); 

// Management Icons...
const btnEdit = document.getElementById("btnEdit");
const deleteIcon = document.getElementById("deleteIcon");
const plusIcon = document.getElementById("plusIcon");
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const formUpload = document.getElementById('fileUploadForm');

let id = 0;
let vstname = "";
let type = "";
let category = "";
let description = "";
let standalone = "";
let vstversion = "";
let folder = "";
let plugincode = "";
let sortDirection = 'ASC';
let tLayout = '';
let token = localStorage.getItem('token'); 
let url = "";

showMngtIcons();

// Fetch and display products
async function loadProducts(orderBy, filterfield, layout, sortDir) {
    tableBody.innerHTML = '';      
    gridLayout.innerHTML = ''; 

    // const tableHeader = document.getElementById('vstpluginsTableHeader');    
    
    // let url = "";
    let filtervalue = "";   
    let n = 0; 
    let cell;
        
    if (sortDir === 'both') {
        if (sortDirection === 'ASC') {
            sortDirection = 'DESC'                         
        } else {
            sortDirection = 'ASC';                
        }  
    } else {
        sortDirection = 'ASC'
    }    

    if (filterfield === undefined || filterfield === '') {
        url = `/api/vstplugins`; // ?orderBy=${orderBy}&sd=${sortDirection}
    } else {
        if (filterfield === 'id') //database column id does not match html id
            filtervalue = document.getElementById('vstID').value;
        else if (filterfield === 'standalone') 
            filtervalue = document.getElementById(filterfield).checked ? '1' : '0';
        else
            filtervalue = document.getElementById(filterfield).value;
        
        url = `/api/vstplugins?filterfield=${filterfield}&filtervalue=${filtervalue}`;
    }      

    let row = document.createElement('tr');  
    let div = document.createElement('div'); 
    div.setAttribute('class', 'GridLayout');   

    const response = await fetch(url);
    const result = await response.json();        
    
    n = result.data.length;     
   
    sortData(result.data, sortDirection, orderBy);   
        
    result.data.forEach(vstplugins => { 

        const displayName = vstplugins.name.replace("_", " ").replace("-"," ");       
        
        if (layout === 'table'){

            TableLayout.style.display = "contents";            
            // TableLayout.style.visibility = "visible";
            gridLayout.style.visibility = "hidden";
            
            row = document.createElement('tr');              
            
            cell = document.createElement('td');
            cell.textContent = vstplugins.id;
            row.appendChild(cell);

            cell = document.createElement('td');
            cell.textContent = vstplugins.name;
            row.appendChild(cell);

            cell = document.createElement('td');
            cell.textContent = vstplugins.type;
            row.appendChild(cell);

            cell = document.createElement('td');
            cell.textContent = vstplugins.category;
            row.appendChild(cell);

            cell = document.createElement('td');
            cell.textContent = vstplugins.folder;
            row.appendChild(cell);

            cell = document.createElement('td');
            cell.textContent = vstplugins.description;
            row.appendChild(cell);

            cell = document.createElement('td');
            cell.innerHTML = `<img class="fit-picture" src="images/${vstplugins.name}.png" onclick="loadROForm(${vstplugins.id})" loaded="lazy"/>`;
            row.appendChild(cell);

            cell = document.createElement('td');
            cell.innerHTML = `<div class="icons">                        
                         <i class="ph-bold ph-download" onclick="installVST('${vstplugins.name}')"></i>
                     </div>`;
            row.appendChild(cell);
            


            // row.innerHTML = `
            //     <td data-cell="id">${vstplugins.id}</td>
            //     <td data-cell="name"><span class="tblTitle" onclick="loadROForm(${vstplugins.id})">${displayName}</span></td>                
            //     <td data-cell="type">${vstplugins.type}</td>                
            //     <td data-cell="category">${vstplugins.category}</td>
            //     <td data-cell="folder">${vstplugins.folder}</td>
            //     <td data-cell="description">${vstplugins.description}</td>                    
            //     <td data-cell="Screenshot">
            //         <img class="fit-picture" src="images\\${vstplugins.name}.png" onclick="loadROForm(${vstplugins.id})" loaded="lazy"/>
            //     </td>
            //     <td data-cell="Actions"> 
            //         <div class="icons">                        
            //             <i class="ph-bold ph-download" onclick="installVST('${vstplugins.name}')"></i>
            //         </div>
            //         <div></div>
            //     </td>`;
            tableBody.appendChild(row); 
            
            
            // reloadApp('#TableLayout');

        } else if (layout === 'grid') { 

            TableLayout.style.display = "none";
            gridLayout.style.visibility = "visible";

            div = document.createElement('div'); 
            div.setAttribute('class', 'GLitems');   
            
            div.innerHTML = `                 
                <div class="img-wrap">
                    <div>
                        <img class="GLImage" src="./images/${vstplugins.name}.png" onClick="loadROForm(${vstplugins.id})" loaded="lazy"/>
                    </div>
                    <div class="popover"><p>${vstplugins.description}</p></div>
                    <br/>
                    <div><span>${vstplugins.id}: ${displayName}</span>                                    
                        
                        <i id="installIcon" class="ph-bold ph-download icons" onclick="installVST('${vstplugins.name}')"></i>
                    </div>
                </div>
                <div></div>`; 
            gridLayout.appendChild(div);
        }
    });        
        
    // reloadApp('#GridLayout');
    LoadMsg(`${n} VST(s) Found`); 
    
}

// Change icon in Table Header...
const thName = document.getElementById('thName');
const iconName = document.getElementById('iconName');   
const thType = document.getElementById('thType');
const iconType = document.getElementById('iconType');
const thCat = document.getElementById('thCat');
const iconCat = document.getElementById('iconCat');   
const thFolder = document.getElementById('thFolder');
const iconFolder = document.getElementById('iconFolder');

thName.addEventListener('click', () => {
    changeIcon(iconName);   
});    

thType.addEventListener('click', () => {
    changeIcon(iconType);   
});  

thCat.addEventListener('click', () => {
    changeIcon(iconCat);   
});    

thFolder.addEventListener('click', () => {
    changeIcon(iconFolder);   
});  

function changeIcon(icon) {               
    
    if (icon.classList.contains("ph-caret-down")) {
        icon.classList.replace("ph-caret-down", "ph-caret-up");         
    } else  {
        icon.classList.replace("ph-caret-up", "ph-caret-down");        
    }   
}

// Add a new product
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    getFormValues();                          
        
    await fetch('/api/vstplugins?orderBy=name', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type, category, description, standalone, vstversion, folder, plugincode })
    });       

    form.reset();
    ActionMsg('VST Added!');     
    loadProducts('name','','grid', 'ASC');  
});

// Update Product
saveVst.addEventListener('click', async (e) => {
    e.preventDefault();
    getFormValues();                         

    await fetch(`/api/vstplugins/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type, category, description, standalone, vstversion, folder, plugincode })
    });    
    
    ActionMsg('VST updated!');                   
    loadROForm(id);
});

//Update a Product - Load the Form
async function loadForm(id) {            
                
    const response = await fetch(`/api/vstplugins/${id}`);
    const result = await response.json();  
    const vstName = result.data[0].name;                                     

    document.getElementById('vstID').value = result.data[0].id;
    document.getElementById('name').value = vstName;
    document.getElementById('type').value = result.data[0].type
    document.getElementById('vstversion').value = result.data[0].vstversion;
    document.getElementById('standalone').checked = result.data[0].standalone === "1" ? true : false;
    document.getElementById('category').value = result.data[0].category;
    document.getElementById('folder').value = result.data[0].folder;
    document.getElementById('plugincode').value = result.data[0].plugincode;
    document.getElementById('description').value = result.data[0].description;

    document.getElementById("form-picture").src = `images\\${vstname}.png`;
    // document.getElementById("form-picture").alt = `images\\${vstName}.png`;    

    switchForms(true, false);
    topOfPage();        
}

async function loadROForm(id) {            
                
    const response = await fetch(`/api/vstplugins/${id}`);
    const result = await response.json();  
    const vstName = result.data[0].name;                                     

    vstname = result.data[0].name;  

    document.getElementById('RO-ID').innerText = result.data[0].id;
    document.getElementById('RO-Name').innerText = vstName;
    document.getElementById('RO-Folder').innerText = result.data[0].folder;
    document.getElementById('RO-Version').innerText = result.data[0].vstversion;
    document.getElementById('RO-Plugincode').innerText = result.data[0].plugincode;
    document.getElementById('RO-Type').innerText = result.data[0].type
    document.getElementById('RO-Standalone').innerText = result.data[0].standalone === "1" ? "Yes" : "No";
    document.getElementById('RO-Category').innerText = result.data[0].category;
    document.getElementById('RO-Description').innerText = result.data[0].description;

    document.getElementById("form-picture").src = `images\\${vstname}.png`;

    document.getElementById("btnEdit").setAttribute("onclick", `loadForm(${id})`); 
    document.getElementById("installIcon").setAttribute("onclick", `installVST('${vstName}')`);
    document.getElementById("deleteIcon").setAttribute("onclick", `deleteProduct(${id})`);    

    switchForms(false, false);
    topOfPage();    
}

function switchForms(editformOn, newVST) {

    const EditForm = document.getElementById("EditForm");
    const ROForm = document.getElementById("ROForm");

    if(editformOn) {
        EditForm.classList.replace("formDiv_off", "formDiv");
        ROForm.classList.replace("RO-Form", "RO-Form_off");        
    } else {
        EditForm.classList.replace("formDiv", "formDiv_off");
        ROForm.classList.replace("RO-Form_off", "RO-Form");
    }   
    
    if(newVST) {
        cleartheForm();
    }
}

// Delete a product         
function deleteProduct(id) { 
    
    const btnDel = document.getElementById("delete-btn");
    const modal = document.getElementById("delModal");
    const btnYes = document.getElementById("btnDelYes");
    const btnNo = document.getElementById("btnDelNo");
    const n = document.getElementById('RO-Name').innerText;
    const delMsg = `Are you sure you want to Delete: ${id}: ${n}?`;
    document.getElementById('delMsg').innerText = delMsg;        

    modal.showModal();
    
    btnNo.addEventListener('click', () => {                
        modal.close();
    }); 

    btnYes.addEventListener('click', () => {           
        fetch(`/api/vstplugins/${id}/${n}`, { method: 'DELETE' });           
        modal.close();
        
        ActionMsg('VST Deleted!');         
        // loadProducts('name','','grid');   
        reloadApp('/');
    });
} 

// Search Database
async function searchDB() {
    srchResults.innerHTML = '';
    const searchTerm = document.getElementById('srchTerm').value;
    const SearchResultsNum = document.getElementById('SearchResultsNum');
    const searchModal = document.getElementById('searchModal');
    const srchBtnClose = document.getElementById('srchBtnClose');

    if (searchTerm === '') {        
        return;
    }

    searchModal.showModal(); 

    srchBtnClose.addEventListener('click', () => {                
        searchModal.close();
    });

    const url = `/search/${searchTerm}`;
    const response = await fetch(url);
    const result = await response.json();
    let x = result.data.length; 
    
    result.data.forEach(srchRes => {
        const row = document.createElement('tr');

        row.innerHTML = `<td data-cell="name"><span onclick="loadSearchRec('${srchRes.name}')" class="tblTitle">${srchRes.name}</span></td>
                        <td data-cell="type">${srchRes.type}</td>
                        <td data-cell="category">${srchRes.category}</td>
                        <td data-cell="folder">${srchRes.folder}</td>
                        `;
        srchResults.appendChild(row);
    });
    const msg = `${x} VST(s) Found`;
    SearchResultsNum.innerText = msg;

    LoadMsg(msg)

}

async function loadSearchRec(n) {
   
    const url = `/api/vstplugins?filterfield=name&filtervalue=${n}`;    
    const response = await fetch(url);
    const result = await response.json();  

    if (result.data.length) {        
        loadROForm(result.data[0].id);
    }
    
}

// Clear the Form
function cleartheForm() {
    form.reset();  
    ActionMsg('');
    document.getElementById("form-picture").src = ``;
    // loadProducts('name','','grid', 'ASC');    
}

function reloadApp(url) {
    window.open(url, "_self"); 
}

function topOfPage() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });     
}

function LoadMsg(msg) {            
    document.getElementById('LoadMsg').innerText=msg;            
}

function ActionMsg(msg) {    
    if (msg === '') {
        document.getElementById('ActionMsg').innerText=``;                
    } else {
        document.getElementById('ActionMsg').innerText=`${msg} :`;            
    }
}

function getFormValues() {

    id = document.getElementById('vstID').value;
    name = document.getElementById('name').value;
    type = document.getElementById('type').value;
    category = document.getElementById('category').value;
    description = document.getElementById('description').value;
    standalone = document.getElementById('standalone').checked ? '1' : '0';
    vstversion = document.getElementById('vstversion').value;
    folder = document.getElementById('folder').value;   
    plugincode = document.getElementById('plugincode').value;        
}

function installVST(name) {

    const src = `./plugins/${name}.vst3`;
    const saSrc = `./plugins/${name}.exe`;
    // const instSA = vstplugins.standalone === '1' ? `<a href="${saSrc}"><button id="btnInstSA${vstplugins.id}" class="formAction">SA</button></a>` : ``;      

    const btnInst = document.getElementById("install-btn");
    const instModal = document.getElementById("instModal");
    const btnInstYes = document.getElementById("btnInstYes");    
    const btnInstNo = document.getElementById("btnInstNo");
    const btnInstSA = document.getElementById("btnInstSA");
    const VSTName = document.getElementById('VSTName');
    VSTName.textContent = name;
    
    const instVST = document.getElementById('instVST');    
    const instSA = document.getElementById('instSA');
    instVST.setAttribute('href', src);
    instSA.setAttribute('href', saSrc);

    instModal.showModal();   

    btnInstYes.addEventListener('click', () => {                
        instModal.close();
    });

    btnInstNo.addEventListener('click', () => {                
        instModal.close();
    });

    if (btnInstSA) {
        btnInstSA.addEventListener('click', () => {                
            instModal.close();
        });
    }
}

function showHelp() {
    
    const helpModal = document.getElementById("helpModal");    
    const btnClose = document.getElementById("btnClose");    

    helpModal.showModal();       

    btnClose.addEventListener('click', () => {                
        helpModal.close();
    });
}

function showLogin() {
    const loginModal = document.getElementById("loginModal");
    const loginForm = document.getElementById("loginForm");
    const btnLoginClose = document.getElementById("btnLoginClose");
    const btnLoginSubmit = document.getElementById("btnLoginSubmit");      
    const errMsg = document.getElementById('errMsg');
    
    loginModal.showModal();
    
    // Close button
    btnLoginClose.addEventListener('click', () => { 
        loginForm.reset();
        errMsg.innerText = '';
        loginModal.close();
    });
    
    // Submit button
    btnLoginSubmit.addEventListener('click', async (e) => { 
        e.preventDefault();
        
        const uname = document.getElementById('uname').value;  
        const password = document.getElementById('pword').value; 

        const url = `/login/${uname}/${password}`;
        
        if(uname === '' || password === '') {
            errMsg.innerText = 'Username or Password fields are empty';
            token = 0;
        } else {
            const response = await fetch(url);            
            const result = await response.json();    
            
            token = result.token;
            errMsg.innerText = result.errMsg;
            localStorage.setItem('token', result.token);
    
            showMngtIcons();            
        }
    });
}

function showLogout() {
    token = 0;
    
    localStorage.removeItem('token');
    showMngtIcons();
    reloadApp('/');    
}

function showMngtIcons() {

    if (token) {
        if (btnEdit.classList.contains('icons-hidden')) {
            btnEdit.classList.replace('icons-hidden','icons');            
        }
        if (deleteIcon.classList.contains('icons-hidden')) {
            deleteIcon.classList.replace('icons-hidden','icons');
        }
        if (plusIcon.classList.contains('icons-hidden')) {
            plusIcon.classList.replace('icons-hidden','icons');
        }
        if (loginBtn.classList.contains('loginBtn')) {
            loginBtn.classList.replace('loginBtn', 'loginBtn-hidden');            
        }        
        if (logoutBtn.classList.contains('loginBtn-hidden')) {
            logoutBtn.classList.replace('loginBtn-hidden', 'loginBtn');
        }
        if (formUpload.classList.contains('fileUpload-hidden')) {
            formUpload.classList.replace('fileUpload-hidden', 'fileUpload');
        }
    } else {
        if (btnEdit.classList.contains('icons')) {
            btnEdit.classList.replace('icons','icons-hidden');            
        }
        if (deleteIcon.classList.contains('icons')) {
            deleteIcon.classList.replace('icons','icons-hidden');
        }
        if (plusIcon.classList.contains('icons')) {
            plusIcon.classList.replace('icons','icons-hidden');
        }
        if (loginBtn.classList.contains('loginBtn-hidden')) {
            loginBtn.classList.replace('loginBtn-hidden', 'loginBtn');            
        }        
        if (logoutBtn.classList.contains('loginBtn')) {
            logoutBtn.classList.replace('loginBtn', 'loginBtn-hidden');
        }
        if (formUpload.classList.contains('fileUpload')) {
            formUpload.classList.replace('fileUpload', 'fileUpload-hidden');
        }
    }
}

function sortData(dataArray, direction, field) {    

    if (field === 'name') {
        if (direction === 'ASC') {
            dataArray.sort((a, b) => a.name.localeCompare(b.name));
        } else if (direction === 'DESC') {
            dataArray.sort((a, b) => b.name.localeCompare(a.name));
        }        
    }

    if (field === 'type') {
        if (direction === 'ASC') {
            dataArray.sort((a, b) => a.type.localeCompare(b.type));
        } else if (direction === 'DESC') {
            dataArray.sort((a, b) => b.type.localeCompare(a.type));
        }
    }

    if (field === 'category') {
        if (direction === 'ASC') {
            dataArray.sort((a, b) => a.category.localeCompare(b.category));
        } else if (direction === 'DESC') {
            dataArray.sort((a, b) => b.category.localeCompare(a.category));
        }
    }

    if (field === 'folder') {
        if (direction === 'ASC') {
            dataArray.sort((a, b) => a.folder.localeCompare(b.folder));
        } else if (direction === 'DESC') {
            dataArray.sort((a, b) => b.folder.localeCompare(a.folder));
        }
    }
    
}

// Initial load of page view
loadProducts('name','','table');