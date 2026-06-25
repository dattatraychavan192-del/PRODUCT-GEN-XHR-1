const cl = console.log;

const productForm = document.getElementById("productForm");
const title = document.getElementById("title");
const price = document.getElementById("price");
const description = document.getElementById("description");
const category = document.getElementById("category");
const image = document.getElementById("image");
const addBtnn = document.getElementById("addbt");
const updatBtn = document.getElementById("updatId");
const productContainer = document.getElementById("productContainer");

const spinner = document.getElementById("spinner");

let productArr = [];
let baseUrl = "https://fakestoreapi.com/products";

function snackbar(msg, icon) {
  swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

function makeApiCall(method, apiUrl, body = null, successCB, errorCB) {
  spinner.classList.remove("d-none");
  body = body ? JSON.stringify(body) : null;

  let xhr = new XMLHttpRequest();

  xhr.open(method, apiUrl);
  xhr.setRequestHeader("Content-Type", "application/json");
  xhr.send(body);
  xhr.onload = function () {
    if (xhr.status >= 200 && xhr.status <= 299) {
      let res = JSON.parse(xhr.response);

      if (method === "GET") {
        successCB(res);
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else if (method === "POST") {
        let obj = { ...JSON.parse(body), id: res.id };
        successCB(obj);
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else if (method === "PATCH") {
        successCB(JSON.parse(body));
        $(function () {
          $('[data-toggle="tooltip"]').tooltip();
        });
      } else {
        successCB();
      }
      spinner.classList.add("d-none");
    }
  };
}

makeApiCall("GET", baseUrl, null, creatCard, snackbar);

function creatCard(ele) {
  let result = "";
  ele.forEach((element) => {
    result += `
    <div class = "col-md-4 mt-4" id="${element.id}">
    <div class="card h-100 bg-transparent text-black border-light">
      <div class="card-header" data-toggle="tooltip" data-placement="top" title="${element.title}"><h2>${element.title}</h2></div>
      <div class="card-body text-center">
      <img  src="${element.image}" >
        <h4>${element.price}</h4>
        <span class="bg-success p-2 m-2">${element.category}</span>
        <p class="mt-4">${element.description}</p>
      </div>
      <div class="card-footer d-flex justify-content-between border-danger">
        <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>
        <button class="btn btn-light disableBtn  " onclick="onDelete(this)"><i class="fa-solid text-danger fa-2x fa-trash"></i></button>
          </div>
        </div>
      </div>
    `;
  });
  productContainer.innerHTML = result;
}

function onSubmithandalar(ele) {
  ele.preventDefault();

  let newObj = {
    title: title.value,
    price: price.value,
    category: category.value,
    description: description.value,
    image: image.value,
  };
  productArr.push(newObj);

  let postUrl = baseUrl;

  makeApiCall("POST", postUrl, newObj, creatSinglecart, snackbar);

  function creatSinglecart(newObj) {
    let div = document.createElement("div");
    div.className = "col-md-4 mt-4";
    div.id = newObj.id;

    div.innerHTML = `
    <div class="card h-100 bg-transparent text-black border-light">
      <div class="card-header" data-toggle="tooltip" data-placement="top" title="${newObj.title}"><h2>${newObj.title}</h2></div>
      <div class="card-body text-center">
      <img  src="${newObj.image}" >
        <h4>${newObj.price}</h4>
        <div>${newObj.category}</div>
        <p class="mt-4">${newObj.description}</p>
      </div>
      <div class="card-footer d-flex justify-content-between border-danger">
        <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>
        <button class="btn btn-light disableBtn  " onclick="onDelete(this)"><i class="fa-solid text-danger fa-2x fa-trash"></i></button>
          </div>
        </div>
      </div>
    </div>
    `;

    productContainer.prepend(div);
    productForm.reset();
    snackbar(`New Product add with ID ${newObj.id} successfully`, "success");
  }
}

function onEdit(ele) {
  let editId = ele.closest(".col-md-4").id;
  localStorage.setItem("editId", editId);
  let editUrl = `${baseUrl}/${editId}`;

  makeApiCall("GET", editUrl, null, patchData, snackbar);
}

function patchData(res) {
  let editObj = res;

  title.value = editObj.title;
  price.value = editObj.price;
  category.value = editObj.category;
  description.value = editObj.description;
  image.value = editObj.image;

  addBtnn.classList.add("d-none");
  updatBtn.classList.remove("d-none");

  productForm.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function onUpdateCard() {
  let updateId = localStorage.getItem("editId");

  let updateObj = {
    title: title.value,
    price: price.value,
    category: category.value,
    description: description.value,
    image: image.value,
    id: updateId,
  };

  let updateUrl = `${baseUrl}/${updateId}`;

  makeApiCall("PATCH", updateUrl, updateObj, cardChangeonUI, snackbar);
  snackbar(`Product update with ID ${updateObj.id} successfully`, "success");
}

function cardChangeonUI(updateObj) {
  let updateId = localStorage.getItem("editId");

  let div = document.getElementById(updateId);
  div.className = "col-md-4 mt-4";

  div.innerHTML = `
<div class="card h-100 bg-transparent text-black border-light">
      <div class="card-header" data-toggle="tooltip" data-placement="top" title="${updateObj.title}"><h2>${updateObj.title}</h2></div>
      <div class="card-body text-center">
      <img  src="${updateObj.image}" >
        <h4>${updateObj.price}</h4>
        <div>${updateObj.category}</div>
        <p class="mt-4">${updateObj.description}</p>
      </div>
      <div class="card-footer d-flex justify-content-between border-danger">
        <button class="btn btn-light  "><i class="fa-solid text-info fa-2x fa-pen-to-square" onclick="onEdit(this)"></i></button>
        <button class="btn btn-light disableBtn  " onclick="onDelete(this)"><i class="fa-solid text-danger fa-2x fa-trash"></i></button>
          </div>
        </div>
      </div>
    </div>
`;
  addBtnn.classList.remove("d-none");
  updatBtn.classList.add("d-none");
  div.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });

  productForm.reset();
}

function onDelete(ele) {
  Swal.fire({
    title: "Are you sure?",
    text: "You want to delete it!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      let deleteId = ele.closest(".col-md-4").id;
      localStorage.setItem("deleteId", deleteId);
      let deleteUrl = `${baseUrl}/${deleteId}`;

      makeApiCall("DELETE", deleteUrl, null, removeCard, snackbar);
      snackbar(`Product delete with ID ${deleteId} successfully.`, "success");
    }
  });
}

function removeCard() {
  let deleteId = localStorage.getItem("deleteId");

  document.getElementById(deleteId).remove();
}

productForm.addEventListener("submit", onSubmithandalar);
updatBtn.addEventListener("click", onUpdateCard);
